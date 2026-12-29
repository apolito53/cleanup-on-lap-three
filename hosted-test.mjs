// node hosted-test.mjs [https://your-production-domain] [--desktop] [--tour]
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { globalAgent } from 'node:https';
import WebSocket from 'ws';
import { APP_ORIGIN, PUBLIC_ORIGIN, ROOM_PROTOCOL, roomEndpoint } from './src/endpoints.js';

const remote = process.argv.slice(2).find((a) => !a.startsWith('--'));
const tour = process.argv.includes('--tour');
const desktop = !remote || process.argv.includes('--desktop');
const origin = remote ? new URL(remote).origin : PUBLIC_ORIGIN;
assert.ok(origin.startsWith('https://'));
if (desktop) assert.equal(origin, PUBLIC_ORIGIN, 'Desktop rooms use the production host only.');
const server = remote ? null : (await import('./api/race.js')).default;
if (server) {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
}
const endpoint =
  (remote ? origin.replace(/^https/, 'wss') : 'ws://127.0.0.1:' + server.address().port) +
  '/api/race';
const clients = new Set();
async function dial(from = origin, host = new URL(origin).host, url = endpoint) {
  const ws = new WebSocket(url, {
    // Use the configured HTTPS transport for the deployed game, including CI proxies.
    agent: remote ? globalAgent : undefined,
    origin: from,
    headers: { Host: host },
    handshakeTimeout: 15000,
  });
  clients.add(ws);
  ws.on('error', () => {});
  const pending = [];
  ws.on('message', (buf, binary) => {
    pending.push(binary ? buf : JSON.parse(buf.toString()));
    ws.emit('readyPacket');
  });
  ws.read = async (type, check = () => true, timeout = 12000) => {
    const signal = AbortSignal.timeout(timeout);
    while (true) {
      const i = pending.findIndex(
        (m) => m.type === 'error' || ((Buffer.isBuffer(m) ? 'pcm' : m.type) === type && check(m)),
      );
      if (i >= 0) {
        const [m] = pending.splice(i, 1);
        if (m.type === 'error') throw Object.assign(new Error(m.message), { reason: m.reason });
        return m;
      }
      await once(ws, 'readyPacket', { signal });
    }
  };
  ws.post = (type, extra = {}) => ws.send(JSON.stringify({ type, ...extra }));
  await once(ws, 'open');
  return ws;
}
try {
  await assert.rejects(dial('https://other.invalid'), /403/);
  if (!remote) {
    assert.equal(roomEndpoint(APP_ORIGIN, true), 'wss://cleanup-on-lap-three.vercel.app/api/race');
    assert.equal(roomEndpoint('https://preview.example', true), 'wss://preview.example/api/race');
    assert.equal(roomEndpoint('http://192.168.0.2:8053', false), 'ws://192.168.0.2:8053/race');
    assert.equal(roomEndpoint('https://friends.example', false), 'wss://friends.example/race');
    const preview = await dial('https://preview.example', 'preview.example');
    preview.post('create', { version: 3, protocol: ROOM_PROTOCOL });
    const lobby = await preview.read('lobby');
    assert.equal(lobby.lan, 'https://preview.example');
    const older = await dial('https://preview.example', 'preview.example');
    older.post('join', { code: lobby.code, version: 2, protocol: ROOM_PROTOCOL });
    await preview.read('lobby', (m) => m.players.length === 2);
    preview.post('track', { track: 'warehouse' });
    await assert.rejects(preview.read('lobby'), /refresh and rejoin/);
    older.close();
    await preview.read('lobby', (m) => m.players.length === 1);
    const updated = await dial('https://preview.example', 'preview.example');
    updated.post('join', { code: lobby.code, version: 3, protocol: ROOM_PROTOCOL });
    await preview.read('lobby', (m) => m.players.length === 2);
    preview.post('track', { track: 'warehouse' });
    for (const ws of [preview, updated])
      await ws.read('lobby', (m) => m.track === 'warehouse' && m.code === lobby.code);
    preview.post('start');
    const { q } = await preview.read('state');
    assert.equal(q.track, 'warehouse');
    assert.equal(q.rs.filter((r) => r.bot).length, 10);
    assert.deepEqual((await updated.read('state')).q, q);
    updated.close();
    preview.close();
    // A warehouse-capable guest can still play the classic tracks, but
    // everyone must understand the new course before the host can switch.
    const captain = await dial();
    const guestV3 = await dial();
    const current = { version: 4, protocol: ROOM_PROTOCOL };
    captain.post('create', { ...current, track: 'market' });
    const invite = (await captain.read('lobby')).code;
    guestV3.post('join', { version: 3, protocol: ROOM_PROTOCOL, code: invite });
    await captain.read('lobby', (m) => m.track === 'market' && m.players.length === 2);
    captain.post('track', { track: 'safari' });
    await assert.rejects(captain.read('lobby'), /refresh and rejoin/);
    guestV3.close();
    await captain.read('lobby', (m) => m.track === 'market' && m.players.length === 1);
    const guestV4 = await dial();
    guestV4.post('join', { ...current, code: invite });
    await captain.read('lobby', (m) => m.players.length === 2);
    captain.post('track', { track: 'safari' });
    for (const ws of [captain, guestV4])
      await ws.read('lobby', (m) => m.track === 'safari' && m.code === invite);
    const outdated = await dial();
    outdated.post('join', { version: 3, protocol: ROOM_PROTOCOL, code: invite });
    await assert.rejects(outdated.read('lobby'), /refresh/i);
    outdated.close();
    captain.post('start');
    const tourGrid = (await captain.read('state')).q;
    assert.equal(tourGrid.track, 'safari');
    assert.equal(tourGrid.rs.length, 8);
    assert.equal(tourGrid.rs.filter((r) => r.bot).length, 6);
    assert.deepEqual((await guestV4.read('state')).q, tourGrid);
    guestV4.close();
    captain.close();
    console.log('Tour selection, v3 compatibility guard and synchronized eight-cart grid passed.');
    await assert.rejects(dial(APP_ORIGIN, 'preview.example'), /403/);
    await assert.rejects(dial(APP_ORIGIN, undefined, endpoint + '/other'), /403/);
    for (const from of ['null', 'http://tauri.localhost', APP_ORIGIN + ':1234', APP_ORIGIN + '.evil'])
      await assert.rejects(dial(from), /403/);
    const stale = await dial(APP_ORIGIN);
    for (const type of ['create', 'join']) {
      stale.post(type, { version: 2, protocol: ROOM_PROTOCOL + 1 });
      await assert.rejects(stale.read('lobby'), /Update the app/);
    }
    stale.close();
    console.log('Desktop endpoint, preview isolation, LAN routing and protocol checks passed.');
  }
  const host = await dial(desktop ? APP_ORIGIN : origin);
  host.post('create', { name: 'Test host', track: 'pier', version: 2, protocol: ROOM_PROTOCOL });
  const { code, lan } = await host.read('lobby');
  assert.equal(lan, origin);
  assert.match(code, /^[A-Z0-9]{4}$/);
  let guest;
  for (let attempt = 1; attempt <= 5; attempt++) {
    guest = await dial();
    // Exercise an existing browser tab without the protocol field on v1.
    guest.post('join', {
      code, name: 'Test guest', version: 2,
      protocol: ROOM_PROTOCOL === 1 ? undefined : ROOM_PROTOCOL,
    });
    try {
      assert.equal((await guest.read('lobby', (m) => m.players.length === 2)).lan, origin);
      console.log('Hosted room joined on attempt', attempt);
      break;
    } catch (e) {
      guest.close();
      if (attempt === 5 || e.reason !== 'missing') throw e;
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
  }
  assert.equal((await host.read('lobby', (m) => m.players.length === 2)).track, 'pier');
  guest.post('track', { track: 'market' });
  await assert.rejects(guest.read('lobby'), /Only the host/);
  host.post('track', { track: '__proto__' });
  await assert.rejects(host.read('lobby'), /Unknown track/);
  host.post('track', { track: 'frost' });
  for (const ws of [host, guest])
    assert.equal((await ws.read('lobby', (m) => m.track === 'frost')).code, code);
  for (const ws of [host, guest]) ws.post('voice', { enabled: true });
  await host.read('lobby', (m) => m.players.length === 2 && m.players.every((p) => p.voice));
  host.post('start');
  const { id } = await host.read('start');
  const first = await host.read('state');
  assert.deepEqual((await guest.read('state')).q, first.q);
  assert.equal(first.q.rs.length, 6);
  assert.equal(first.q.track, 'frost');
  await guest.read('start');
  host.post('track', { track: 'pier' });
  await assert.rejects(
    host.read('lobby', (m) => m.track === 'pier'),
    /Finish the race/,
  );
  const pcm = Buffer.alloc(640, 1);
  host.send(pcm);
  const audio = await guest.read('pcm');
  assert.equal(audio[0], id);
  assert.deepEqual(audio.subarray(1), pcm);
  const later = await host.read('state', (m) => m.q.t > first.q.t + 0.2);
  assert.deepEqual((await guest.read('state', (m) => m.q.t === later.q.t)).q, later.q);
  console.log('Origin guard, host selection, race lock, shared grid and proximity frame passed.');
  if (tour) {
    for (const id of ['frost', 'pier']) {
      if (id === 'pier') {
        host.post('track', { track: id });
        for (const ws of [host, guest])
          await ws.read('lobby', (m) => m.code === code && m.track === id);
        host.post('start');
        for (const ws of [host, guest]) assert.equal((await ws.read('start')).track, id);
      }
      const finishes = await Promise.all(
        [host, guest].map((ws) => ws.read('state', (m) => m.q.track === id && m.q.end, 130000)),
      );
      assert.deepEqual(finishes[0].q, finishes[1].q);
      for (const ws of [host, guest]) {
        const tape = await ws.read('highlight');
        assert.ok(tape.best.frames.length > 1 && tape.best.frames.every((q) => q.track === id));
        await ws.read('lobby', (m) => m.phase === 'results' && m.track === id);
      }
      host.post('replay');
      for (const ws of [host, guest]) await ws.read('replay');
      console.log(id, 'finish, replay and results in the same room', finishes[0].q.t.toFixed(2));
    }
  }
} finally {
  for (const ws of clients) if (ws.readyState === WebSocket.OPEN) ws.close();
  if (server) server.close();
}
