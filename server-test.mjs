// node server-test.mjs [path to bundled host] [--quick [--bandwidth]]
import { pets } from './src/rivals.js';
import { advance, newRace, snapshot } from './src/race.js';
import { Replay, roomLooks, sample } from './src/replay.js';
import { catalog } from './src/looks.js';
import { request } from 'node:http';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import WebSocket from 'ws';

const equipped = Object.fromEntries(
  Object.entries(catalog).map(([slot, items]) => [slot, items[0].id]),
);
const business = { hat: 'crown', outfit: 'suit' };
function testLooks() {
  const args = [['P1', 'P2'], 117, 6, 'market', ['steve', 'steve']];
  const choices = [{ ...equipped }, { ...business }, { ...business }];
  const game = newRace(...args, choices);
  const stock = newRace(...args);
  choices[0].hat = 'changed after start';
  const tape = new Replay();
  for (let i = 0; i < 350; i++) {
    advance(game);
    advance(stock);
    tape.record(game, [], [0, 1]);
  }
  const frame = snapshot(game);
  for (const q of [frame, sample(tape.best.frames, 1.35)]) {
    assert.deepEqual(q.rs[0].look, equipped);
    assert.deepEqual(q.rs[1].look, business);
    assert.ok(q.rs.slice(2).every((r) => !r.look));
  }
  for (const r of frame.rs) delete r.look;
  assert.deepEqual(frame, snapshot(stock), 'Cosmetics never change physics, luck or rival picks');
  assert.deepEqual(roomLooks()(frame), snapshot(stock), 'A legacy start has no cosmetics');
  console.log(
    'Separate split-screen looks, local highlight playback and unchanged physics passed.',
  );
}

const file =
  process.argv.slice(2).find((s) => !s.startsWith('--')) ||
  fileURLToPath(new URL('./serve.cjs', import.meta.url));
const server = spawn(process.execPath, [file], {
  env: { ...process.env, PUBLIC_ORIGIN: '', BIND_ADDRESS: '127.0.0.1', PORT: '0' },
  stdio: ['ignore', 'pipe', 'inherit'],
});
const clients = [];
let base;
function waitFor(ws, predicate, timeout = 5000) {
  const i = ws.log.findIndex(predicate);
  if (i >= 0) return Promise.resolve(ws.log.splice(i, 1)[0]);
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () =>
        reject(new Error('Timed out waiting for ' + predicate + ' (' + ws.log.at(-1)?.type + ')')),
      timeout,
    );
    function check(msg) {
      if (!predicate(msg)) return;
      clearTimeout(timer);
      ws.off('packet', check);
      ws.log.splice(ws.log.indexOf(msg), 1);
      resolve(msg);
    }
    ws.on('packet', check);
  });
}
// Count actual server frames after the HTTP upgrade, before ws inflates them.
// A loopback TCP read can contain several frames or a fraction of one.
function measureFrames(ws, deflate) {
  const frames = [];
  ws.on('upgrade', (res) => {
    const ext = res.headers['sec-websocket-extensions'] || '';
    if (deflate) {
      assert.match(ext, /server_no_context_takeover/);
      assert.match(ext, /client_no_context_takeover/);
    } else assert.equal(ext, '');
    let pending = Buffer.alloc(0);
    res.socket.prependListener('data', (chunk) => {
      pending = pending.length ? Buffer.concat([pending, chunk]) : chunk;
      while (pending.length >= 2) {
        const type = pending[0] & 15,
          length = pending[1] & 127;
        const header = length === 127 ? 10 : length === 126 ? 4 : 2;
        if (pending.length < header) break;
        const bytes =
          header +
          (length === 127
            ? Number(pending.readBigUInt64BE(2))
            : length === 126
              ? pending.readUInt16BE(2)
              : length);
        if (pending.length < bytes) break;
        if (type === 1 || type === 2) frames.push({ compressed: !!(pending[0] & 64), bytes });
        pending = pending.subarray(bytes);
      }
    });
  });
  return frames;
}
async function open(deflate = true) {
  const ws = new WebSocket(base.replace('http:', 'ws:') + '/race', {
    origin: base,
    perMessageDeflate: deflate,
  });
  const wire = measureFrames(ws, deflate);
  ws.samples = [];
  clients.push(ws);
  ws.log = [];
  ws.frames = 0;
  ws.serial = 0;
  ws.voice = [];
  ws.on('message', (data, binary) => {
    const frame = wire.shift();
    assert.ok(frame, 'Missing server frame');
    if (binary) {
      assert.equal(frame.compressed, false);
      assert.equal(data.length, 641);
      ws.voice.push(data);
      return;
    }
    const msg = JSON.parse(data);
    assert.equal(frame.compressed, deflate && ['state', 'highlight'].includes(msg.type));
    if (msg.type === 'state' && msg.q.rs.length === 12 && msg.q.t >= 0.2 && msg.q.t < 2.2)
      ws.samples.push({ time: msg.q.t, json: data.length, bytes: frame.bytes });
    if (msg.type === 'highlight') {
      ws.highlight = msg;
      ws.highlightSize = frame.bytes;
    }
    if (msg.type === 'state' && msg.q.end) assert.equal(ws.previous, 'highlight');
    ws.previous = msg.type;
    if (msg.type === 'state') {
      ws.frames++;
      for (const e of msg.q.events) assert.equal(e.n, ++ws.serial);
      assert.equal(msg.q.serial, ws.serial);
    }
    if (msg.type === 'start') ws.serial = 0;
    ws.log.push(msg);
    ws.emit('packet', msg);
    if (msg.type === 'state' && !msg.q.end && ws.log.length > 50) ws.log.shift();
  });
  await once(ws, 'open');
  ws.ask = (type, fields = {}) => ws.send(JSON.stringify({ type, ...fields }));
  return ws;
}
async function testOrigin() {
  const origin = 'https://race.example.invalid:9443';
  const proxy = spawn(process.execPath, [file], {
    env: { ...process.env, PORT: '0', BIND_ADDRESS: '127.0.0.1', PUBLIC_ORIGIN: origin },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  try {
    const url = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Proxy host did not start')), 5000);
      proxy.stdout.on('data', (chunk) => {
        const addr = chunk.toString().match(/127\.0\.0\.1:([0-9]+)/);
        if (addr) {
          clearTimeout(timer);
          resolve('http://' + addr[0]);
        }
      });
      proxy.once('exit', (code) => {
        clearTimeout(timer);
        reject(new Error('Proxy host exited ' + code));
      });
    });
    assert.equal((await fetch(url)).status, 403);
    const headers = { Host: new URL(origin).host };
    const health = await new Promise((resolve, reject) => {
      request(url + '/healthz', { headers }, (res) => {
        res.resume();
        resolve(res.statusCode);
      })
        .on('error', reject)
        .end();
    });
    assert.equal(health, 204);
    const endpoint = url.replace('http:', 'ws:') + '/race';
    const wrong = new WebSocket(endpoint, { headers, origin: 'https://race.example.invalid' });
    assert.match((await once(wrong, 'error'))[0].message, /403/);
    const ok = new WebSocket(endpoint, { headers, origin });
    clients.push(ok);
    await once(ok, 'open');
    ok.send(JSON.stringify({ type: 'create', name: 'Tomato' }));
    assert.equal(JSON.parse((await once(ok, 'message'))[0]).lan, origin);
    ok.terminate();
    console.log(
      'Local proxy simulation passed for strict HTTP host, WS origin and configured HTTPS invite.',
    );
  } finally {
    proxy.kill();
  }
}
try {
  testLooks();
  await testOrigin();
  base = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Host not listening')), 5000);
    server.stdout.on('data', (data) => {
      const found = data.toString().match(/localhost:([0-9]+)/);
      if (found) {
        clearTimeout(timer);
        resolve('http://127.0.0.1:' + found[1]);
      }
    });
    server.once('exit', (code) => {
      clearTimeout(timer);
      reject(new Error('Host exited ' + code));
    });
  });
  const res = await fetch(base);
  assert.equal(res.status, 200);
  assert.match(await res.text(), /Cleanup on Lap Three/i);
  assert.equal((await fetch(base + '/server.js')).status, 404);
  const foreign = new WebSocket(base.replace('http:', 'ws:') + '/race', {
    origin: 'https://not-the-host.invalid',
  });
  const [rejection] = await once(foreign, 'error');
  assert.match(rejection.message, /403/);
  // The incoming size limit applies even to a frame that packs into a few bytes.
  const oversized = await open();
  const closed = once(oversized, 'close', { signal: AbortSignal.timeout(3000) });
  oversized.send(' '.repeat(1025), { compress: true });
  assert.ok([1009, 1006].includes((await closed)[0]));
  const a = await open(),
    b = await open();
  a.ask('create', {
    name: '<Pep>',
    driver: 'unknown',
    look: { ...business, face: ['shades'], back: 'constructor', speed: 99, paint: '<img>' },
  });
  const { code, players } = await waitFor(a, (m) => m.type === 'lobby');
  assert.deepEqual(players[0].look, business);
  assert.match(code, /^[A-Z2-9]{4}$/);
  a.ask('start');
  await waitFor(a, (m) => m.type === 'error');
  b.ask('join', { name: 'Cheese', code: 'BAD!' });
  await waitFor(b, (m) => m.type === 'error');
  b.ask('join', { name: 'Pep', code: code.toLowerCase(), driver: 'steve' });
  const lobby = await waitFor(b, (m) => m.type === 'lobby' && m.players.length === 2);
  assert.deepEqual(
    lobby.players.map((p) => p.name),
    ['Pep', 'Pep 2'],
  );
  assert.deepEqual(
    lobby.players.map((p) => p.driver),
    ['bob', 'steve'],
  );
  assert.equal(lobby.players[1].look, undefined);
  a.ask('driver', { driver: 'beavis', look: { hat: '__proto__' } });
  const stock = await waitFor(b, (m) => m.type === 'lobby' && m.players[0].driver === 'beavis');
  assert.equal(stock.players[0].look, undefined);
  // Change clothes without changing drivers.
  a.ask('driver', { driver: 'beavis', look: equipped });
  const changed = await waitFor(
    b,
    (m) => m.type === 'lobby' && m.players[0].look?.hat === equipped.hat,
  );
  assert.deepEqual(changed.players[0].look, equipped);
  assert.notEqual(lobby.host, lobby.id);
  assert.ok(lobby.players.every((p) => p.voice === false));
  b.ask('voice', { enabled: true });
  await waitFor(a, (m) => m.type === 'lobby' && m.players[1]?.voice);
  b.ask('start');
  await waitFor(b, (m) => m.type === 'error');
  a.ask('start');
  const hostStart = await waitFor(a, (m) => m.type === 'start');
  const guestStart = await waitFor(b, (m) => m.type === 'start');
  assert.equal(hostStart.id, 0);
  assert.equal(guestStart.id, 1);
  assert.deepEqual(hostStart.looks, [equipped, null]);
  assert.deepEqual(guestStart.looks, hostStart.looks);
  const dress = roomLooks(guestStart.looks);
  b.ask('driver', { driver: 'milo', look: business }); // Cannot swap during a race.
  const c = await open();
  c.ask('join', { code });
  await waitFor(c, (m) => m.type === 'error');
  const frame = Buffer.alloc(640, 53);
  await waitFor(a, (m) => m.type === 'voice' && m.players[1]?.voice && !m.players[0].voice);
  a.send(frame);
  b.send(frame);
  await waitFor(a, (m) => m.type === 'state' && m.q.t > -2.9);
  assert.equal(a.voice.length + b.voice.length, 0);
  a.ask('voice', { enabled: true });
  await waitFor(b, (m) => m.type === 'voice' && m.players.every((p) => p.voice));
  a.send(Buffer.alloc(639));
  a.send(frame);
  b.send(frame);
  await waitFor(b, (m) => m.type === 'state' && m.q.t > -2.5);
  assert.deepEqual(b.voice, [Buffer.concat([Buffer.from([0]), frame])]);
  assert.deepEqual(a.voice, [Buffer.concat([Buffer.from([1]), frame])]);
  for (let i = 0; i < 15; i++) a.send(frame);
  await waitFor(b, (m) => m.type === 'state' && m.q.t > -2.2);
  assert.ok(b.voice.length >= 2 && b.voice.length <= 10);
  b.ask('voice', { enabled: false });
  await waitFor(a, (m) => m.type === 'voice' && !m.players[1]?.voice);
  const before = b.voice.length;
  a.send(frame);
  await waitFor(b, (m) => m.type === 'state' && m.q.t > -2);
  assert.equal(b.voice.length, before);
  console.log(
    'Two-way voice opt-in, strict PCM format, sender ID, rate limit and mid-race opt-out passed.',
  );
  a.ask('input', { mask: 64 });
  b.ask('input', { mask: 32 });
  const state = await waitFor(a, (m) => m.type === 'state' && m.q.t > 0.1, 10000);
  const other = await waitFor(b, (m) => m.type === 'state' && m.q.t === state.q.t);
  assert.deepEqual(state.q, other.q);
  assert.ok(state.q.rs.every((r) => !Object.hasOwn(r, 'look')));
  assert.deepEqual(dress(other.q).rs[0].look, equipped);
  assert.equal(other.q.rs[1].look, undefined);
  assert.equal(state.q.rs.length, 6);
  assert.deepEqual(
    state.q.rs.slice(0, 2).map((r) => r.driver),
    ['beavis', 'steve'],
  );
  assert.ok(!state.q.rs.some((r) => r.pet === 'beavis'));
  const rivals = state.q.rs.filter((r) => r.pet);
  assert.equal(rivals.length, 4);
  assert.equal(new Set(rivals.map((r) => r.pet)).size, 4);
  for (const rival of rivals) assert.equal(rival.name, pets.find((p) => p.id === rival.pet)?.name);
  assert.ok(state.q.rs.every((r) => !r.pet || r.bot));
  assert.equal(state.q.rs[1].uses, 1);
  assert.equal(state.q.rs[0].honks, 1);
  assert.ok(a.frames > 55);
  // A partial steering packet must not carry over into the next digital input.
  a.ask('input', { mask: 2, strength: 0.25 });
  a.ask('input', { mask: 1, strength: 2 });
  a.ask('input', { mask: 1, strength: '0.5' });
  const quarter = await waitFor(b, (m) => m.type === 'state' && m.q.rs[0].turn > 0.23);
  assert.ok(quarter.q.rs[0].turn <= 0.25);
  assert.equal(quarter.q.rs[0].last, 2);
  a.ask('input', { mask: 2 });
  await waitFor(b, (m) => m.type === 'state' && m.q.rs[0].turn > 0.9);
  a.ask('input', { mask: 0 });
  await waitFor(b, (m) => m.type === 'state' && m.q.t > quarter.q.t && !m.q.rs[0].last);
  console.log('Partial steering, input bounds, digital fallback and neutral release passed.');
  a.close();
  const handoff = await waitFor(b, (m) => m.type === 'state' && m.q.rs[0].bot);
  assert.deepEqual(dress(handoff.q).rs[0].look, equipped);
  console.log(
    'HTTP, origin guard, room ownership, names, two-client start, inputs, shared state, late-join rejection and bot handoff passed.',
  );
  c.ask('create', { name: 'Third', driver: 'olive', look: business, version: 3, track: 'warehouse' });
  const alt = await waitFor(c, (m) => m.type === 'lobby');
  assert.equal(alt.track, 'warehouse');
  const legacy = await open();
  legacy.ask('join', { code: alt.code, version: 2 });
  assert.match((await waitFor(legacy, (m) => m.type === 'error')).message, /refresh/i);
  legacy.close();
  const others = [];
  for (let i = 0; i < 11; i++) {
    const p = await open(i !== 10);
    others.push(p);
    p.ask('join', { code: alt.code, version: 3, driver: i === 10 ? 'leena' : undefined, look: equipped });
    await waitFor(p, (m) => m.type === 'lobby' && m.players.length === i + 2);
  }
  const spare = await open();
  spare.ask('join', { code: alt.code, version: 3 });
  assert.match((await waitFor(spare, (m) => m.type === 'error')).message, /12 carts/);
  c.ask('start');
  const grid = (await waitFor(others[10], (m) => m.type === 'start')).looks;
  assert.deepEqual(grid, [business, ...Array(11).fill(equipped)]);
  const dressPack = roomLooks(grid);
  const pack = await waitFor(others[10], (m) => m.type === 'state');
  assert.equal(pack.q.track, 'warehouse');
  assert.deepEqual(dressPack(pack.q).rs[11].look, equipped);
  assert.equal(pack.q.rs.length, 12);
  assert.equal(new Set(pack.q.rs.map((r) => r.x)).size, 6);
  assert.ok(pack.q.rs.every((r) => !r.bot));
  assert.equal(pack.q.rs[0].driver, 'olive');
  assert.equal(pack.q.rs[11].driver, 'leena');
  const spectator = others.pop();
  if (!process.argv.includes('--quick') || process.argv.includes('--bandwidth')) {
    const racers = [c, ...others, spectator];
    for (const [i, p] of racers.entries())
      p.ask('input', { mask: [17, 32, 10, 0, 16, 2, 8, 33, 64, 1, 34, 4][i] });
    await Promise.all(
      [c, spectator].map((p) => waitFor(p, (m) => m.type === 'state' && m.q.t >= 2.2, 10000)),
    );
    assert.ok(c.samples.length >= 39);
    assert.deepEqual(
      c.samples.map((s) => [s.time, s.json]),
      spectator.samples.map((s) => [s.time, s.json]),
    );
    const mean = (p, key) =>
      Math.round(p.samples.reduce((sum, s) => sum + s[key], 0) / p.samples.length);
    const raw = mean(spectator, 'bytes'),
      deflated = mean(c, 'bytes');
    assert.ok(deflated < raw * 0.65);
    console.log(
      '12 live carts,',
      c.samples.length,
      'matched state messages:',
      mean(c, 'json'),
      'mean JSON bytes,',
      raw,
      'wire bytes uncompressed,',
      deflated,
      'wire bytes compressed,',
      Math.round((1 - deflated / raw) * 100) + '% saved.',
    );
    c.ask('input', { mask: 0 });
  }
  for (const p of others) p.close();
  spectator.ask('input', { mask: 4 });
  if (!process.argv.includes('--quick')) {
    c.ask('voice', { enabled: true });
    spectator.ask('voice', { enabled: true });
    await waitFor(
      spectator,
      (m) => m.type === 'voice' && m.players.length === 2 && m.players.every((p) => p.voice),
    );
    await waitFor(spectator, (m) => m.type === 'state' && m.q.rs[0].s - m.q.rs[11].s > 40, 18000);
    c.send(frame);
    await waitFor(spectator, (m) => m.type === 'state' && m.q.rs[0].s - m.q.rs[11].s > 48, 5000);
    assert.equal(spectator.voice.length, 0);
    spectator.ask('input', { mask: 0 });
    console.log('Far-away cart did not receive proximity audio.');
  }
  console.log('Isolated second room, 12-human grid and full-room rejection passed.');
  if (!process.argv.includes('--quick')) {
    const finish = await waitFor(b, (m) => m.type === 'state' && m.q.end, 185000);
    assert.ok(finish.q.rs[1].done && finish.q.rs[1].place);
    const results = await waitFor(b, (m) => m.type === 'lobby' && m.phase === 'results');
    assert.equal(results.id, results.host);
    const final2 = await waitFor(c, (m) => m.type === 'state' && m.q.end, 330000);
    assert.equal(final2.q.track, 'warehouse');
    assert.ok(final2.q.rs[0].done && final2.q.rs[11].done);
    await waitFor(spectator, (m) => m.type === 'state' && m.q.end, 5000);
    assert.equal(final2.q.rs.length, 12);
    assert.deepEqual(c.highlight, spectator.highlight);
    assert.ok(c.highlightSize < spectator.highlightSize * 0.65);
    console.log(
      '12-cart replay:',
      spectator.highlightSize,
      'uncompressed bytes,',
      c.highlightSize,
      'compressed.',
    );
    const { best, events } = c.highlight;
    assert.ok(best.frames.length > 2 && best.frames.length < 75);
    assert.ok(best.frames.some((q) => q.t === best.at));
    assert.ok(best.frames.every((q) => q.track === 'warehouse' && q.rs[0].driver === 'olive'));
    assert.ok(best.frames.every((q) => q.rs[11].driver === 'leena'));
    assert.ok(best.frames.every((q) => q.rs.every((r) => !Object.hasOwn(r, 'look'))));
    best.frames.forEach(dressPack);
    const moment = sample(best.frames, best.at);
    assert.deepEqual(moment.rs[0].look, business);
    assert.deepEqual(moment.rs[11].look, equipped);
    assert.ok(events.every((e) => e.t >= best.frames[0].t - 1.5 && e.t <= best.frames.at(-1).t));
    spectator.ask('replay');
    await waitFor(spectator, (m) => m.type === 'error');
    c.ask('replay');
    await waitFor(c, (m) => m.type === 'replay');
    await waitFor(spectator, (m) => m.type === 'replay');
    c.send(frame);
    c.ask('leave');
    await waitFor(
      spectator,
      (m) => m.type === 'lobby' && m.phase === 'results' && m.players.length === 1,
    );
    assert.equal(spectator.voice.length, 0);
    console.log('Shared authoritative highlight, host-only group replay and voice stop passed.');
    spare.ask('join', { code });
    await waitFor(spare, (m) => m.type === 'lobby' && m.players.length === 2);
    b.ask('start');
    assert.equal((await waitFor(b, (m) => m.type === 'start')).id, 0);
    const rematch = await waitFor(spare, (m) => m.type === 'start');
    assert.equal(rematch.id, 1);
    assert.deepEqual(rematch.looks, [null, null]);
    const restart = await waitFor(spare, (m) => m.type === 'state');
    assert.ok(restart.q.t < -3 && !restart.q.end);
    assert.deepEqual(restart.q.rs.map((r) => r.driver).slice(0, 2), ['steve', 'bob']);
    console.log(
      'Finish, reliable event sequence, host migration, results join and rematch passed after',
      b.frames,
      'packets.',
    );
  }
} finally {
  for (const ws of clients) ws.terminate();
  server.kill();
}
