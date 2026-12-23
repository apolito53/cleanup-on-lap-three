// node hosted-test.mjs [https://your-production-domain]
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { globalAgent } from 'node:https';
import WebSocket from 'ws';

const remote = process.argv[2];
const origin = remote ? new URL(remote).origin : 'https://race.example';
assert.ok(origin.startsWith('https://'));
const server = remote ? null : (await import('./api/race.js')).default;
if (server) {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
}
const endpoint = (remote ? origin.replace(/^https/, 'wss') :
  'ws://127.0.0.1:' + server.address().port) + '/api/race';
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
  ws.read = async (type, check = () => true) => {
    const signal = AbortSignal.timeout(8000);
    while (true) {
      const i = pending.findIndex(m => m.type === 'error' ||
        ((Buffer.isBuffer(m) ? 'pcm' : m.type) === type && check(m)));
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
  host.post('create', { name: 'Test host' });
  const { code, lan } = await host.read('lobby');
  assert.equal(lan, origin);
  assert.match(code, /^[A-Z0-9]{4}$/);
  let guest;
  for (let attempt = 1; attempt <= 5; attempt++) {
    guest = await dial();
    guest.post('join', { code, name: 'Test guest' });
    try {
      await guest.read('lobby', m => m.players.length === 2);
      console.log('Hosted room joined on attempt', attempt);
      break;
    } catch (e) {
      guest.close();
      if (attempt === 5 || e.reason !== 'missing') throw e;
      await new Promise(resolve => setTimeout(resolve, 300));
    }
  }
  await host.read('lobby', m => m.players.length === 2);
  for (const ws of [host, guest]) ws.post('voice', { enabled: true });
  await host.read('lobby', m => m.players.length === 2 && m.players.every(p => p.voice));
  host.post('start');
  const { id } = await host.read('start');
  const first = await host.read('state');
  assert.deepEqual((await guest.read('state')).q, first.q);
  assert.equal(first.q.rs.length, 6);
  const pcm = Buffer.alloc(640, 1);
  host.send(pcm);
  const audio = await guest.read('pcm');
  assert.equal(audio[0], id);
  assert.deepEqual(audio.subarray(1), pcm);
  const later = await host.read('state', m => m.q.t > first.q.t + 0.2);
  assert.deepEqual((await guest.read('state', m => m.q.t === later.q.t)).q, later.q);
  console.log('Origin guard, invite, shared grid, live simulation and proximity frame passed.');
} finally {
  for (const ws of clients) if (ws.readyState === WebSocket.OPEN) ws.close();
  if (server) server.close();
}
