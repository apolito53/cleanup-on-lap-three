// node hosted-test.mjs [https://your-production-domain] [--tour]
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { globalAgent } from 'node:https';
import WebSocket from 'ws';

const remote = process.argv.slice(2).find((a) => !a.startsWith('--'));
const tour = process.argv.includes('--tour');
const origin = remote ? new URL(remote).origin : 'https://race.example';
assert.ok(origin.startsWith('https://'));
const server = remote ? null : (await import('./api/race.js')).default;
if (server) {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
}
const endpoint =
  (remote ? origin.replace(/^https/, 'wss') : 'ws://127.0.0.1:' + server.address().port) +
  '/api/race';
const clients = new Set();
async function dial(from = origin) {
  const ws = new WebSocket(endpoint, {
    // Use the configured HTTPS transport for the deployed game, including CI proxies.
    agent: remote ? globalAgent : undefined,
    origin: from,
    headers: { Host: new URL(origin).host },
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
  const host = await dial();
  host.post('create', { name: 'Test host', track: 'pier', version: 2 });
  const { code, lan } = await host.read('lobby');
  assert.equal(lan, origin);
  assert.match(code, /^[A-Z0-9]{4}$/);
  let guest;
  for (let attempt = 1; attempt <= 5; attempt++) {
    guest = await dial();
    guest.post('join', { code, name: 'Test guest', version: 2 });
    try {
      await guest.read('lobby', (m) => m.players.length === 2);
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
