// Run with node friends-test.mjs on Linux or macOS. This never starts a real tunnel.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
  existsSync,
  rmSync,
  symlinkSync,
} from 'node:fs';
import { get } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import WebSocket from 'ws';

if (process.platform === 'win32') {
  console.log('Run this POSIX signal test in WSL, Linux or macOS.');
  process.exit(0);
}

const dir = mkdtempSync(join(tmpdir(), 'cleanup-friends-'));
const bin = join(dir, 'bin'),
  empty = join(dir, 'empty');
const domain = 'pretzels-on-wheels.trycloudflare.com';
const origin = 'https://' + domain;
const participants = ['host@example.invalid', 'racer@example.invalid'];
let active;
const read = (name) => readFileSync(join(dir, name), 'utf8');
const write = (name, value) => writeFileSync(join(dir, name), value);
async function until(predicate, message) {
  const end = Date.now() + 6000;
  while (!predicate()) {
    if (Date.now() > end) throw new Error(message + '\n' + active?.output);
    await delay(15);
  }
}
function launch(path, ...args) {
  // Pass an absolute Node executable and an isolated PATH. Do not inherit
  // the user's CLI settings, tunnel credentials or runtime preload hooks.
  const child = spawn(
    process.execPath,
    ['--require', './probe.cjs', 'serve.cjs', '--friends', ...args],
    {
      cwd: dir,
      env: {
        PATH: path,
        HOME: dir,
        PORT: 'invalid',
        BIND_ADDRESS: '192.0.2.53',
        PUBLIC_ORIGIN: 'invalid',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  );
  active = child;
  child.output = '';
  for (const s of [child.stdout, child.stderr])
    s.on('data', (data) => {
      child.output += data;
    });
  return child;
}
function status(local, host) {
  return new Promise((resolve, reject) => {
    const req = get(local, { headers: { Host: host }, agent: false }, (res) => {
      res.resume();
      resolve(res.statusCode);
    });
    req.on('error', reject);
    req.setTimeout(2000, () => req.destroy(new Error('HTTP timeout')));
  });
}
async function stopped(child, code) {
  await until(() => child.exitCode !== null || child.signalCode !== null, 'Host did not exit');
  assert.equal(child.exitCode, code, child.output);
}
try {
  mkdirSync(bin);
  mkdirSync(empty);
  // The probe records the actual bound socket and prevents an unexpected
  // non-loopback bind, even if the launcher's address handling regresses.
  write(
    'probe.cjs',
    `
    const {Server}=require('node:http'), fs=require('node:fs');
    const listen=Server.prototype.listen;
    Server.prototype.listen=function(port,host,...rest) {
      if (host!=='127.0.0.1'||port!==0) throw new Error('Expected an ephemeral loopback socket');
      this.once('listening',()=>fs.writeFileSync('bound.json',JSON.stringify(this.address())));
      return listen.call(this,port,host,...rest);
    };
  `,
  );
  write('Cleanup-on-Lap-Three.html', '<!doctype html><title>Cleanup on Lap Three!</title>');
  await build({
    entryPoints: [fileURLToPath(new URL('./server.js', import.meta.url))],
    bundle: true,
    platform: 'node',
    target: 'node18',
    format: 'cjs',
    minify: true,
    outfile: join(dir, 'serve.cjs'),
  });
  symlinkSync(process.execPath, join(bin, 'node'));
  writeFileSync(
    join(bin, 'cloudflared'),
    `#!/usr/bin/env node
    const fs=require('node:fs');
    process.on('SIGTERM',()=>{fs.writeFileSync('stop.txt','SIGTERM');process.exit(0)});
    fs.writeFileSync('args.json',JSON.stringify(process.argv.slice(2)));
    // Give the test a chance to inspect the upstream before a URL exists.
    const tick=setInterval(()=>{
      if (!fs.existsSync('release.txt')) return;
      clearInterval(tick);
      console.error('2026-12-22T17:00:00Z INF Requesting new quick Tunnel on https://api.trycloudflare.com');
      console.error('2026-12-22T17:00:00Z INF +--------------------------------------------------------------------------------------------+');
      console.error('2026-12-22T17:00:00Z INF |  Your quick Tunnel has been created! Visit it at (it may take some time to be reachable):  |');
      process.stderr.write('2026-12-22T17:00:00Z INF |  https://pretzels-on-');
      setTimeout(()=>process.stderr.write('wheels.trycloudflare.com                                              |\\r\\n'),10);
    },15);
    setTimeout(()=>process.exit(2),18000);
  `,
    { mode: 0o700 },
  );

  const child = launch(bin, ...participants);
  await until(() => existsSync(join(dir, 'args.json')), 'Stub was never invoked');
  const bound = JSON.parse(read('bound.json'));
  assert.equal(bound.address, '127.0.0.1');
  assert.ok(bound.port > 0);
  const local = 'http://127.0.0.1:' + bound.port;
  assert.deepEqual(JSON.parse(read('args.json')), [
    'tunnel',
    '--url',
    local,
    ...participants.flatMap((p) => ['--allowed-mail', p]),
  ]);
  assert.equal(await status(local, domain), 403);
  write('release.txt', 'ready');
  await until(() => child.output.includes('Open ' + origin + '/'), 'Banner was not parsed');
  assert.ok(!child.output.includes('Open https://api.trycloudflare.com'));
  assert.equal(await status(local, domain), 200);
  assert.equal(await status(local, 'other.example.invalid'), 403);
  const endpoint = local.replace('http:', 'ws:') + '/race';
  const connect = (host, origin) =>
    new WebSocket(endpoint, { origin, headers: { Host: host }, handshakeTimeout: 2500 });
  for (const [host, source] of [
    ['other.example.invalid', origin],
    [domain, 'https://other.example.invalid'],
  ]) {
    const socket = connect(host, source);
    const [err] = await once(socket, 'error', { signal: AbortSignal.timeout(3500) });
    assert.match(err.message, /403/);
  }
  const ws = connect(domain, origin);
  await once(ws, 'open');
  const lobbyPacket = once(ws, 'message', { signal: AbortSignal.timeout(3500) });
  ws.send(JSON.stringify({ type: 'create', name: 'Racer' }));
  const lobby = JSON.parse((await lobbyPacket)[0]);
  assert.equal(lobby.type, 'lobby');
  assert.equal(lobby.lan, origin);
  assert.match(lobby.code, /^[A-HJ-NP-Z2-9]{4}$/);
  ws.terminate();
  child.kill('SIGINT');
  await stopped(child, 0);
  assert.equal(read('stop.txt'), 'SIGTERM');
  await assert.rejects(status(local, domain), { code: 'ECONNREFUSED' });
  console.log(
    'Loopback bind, email flags, split banner, HTTP and WebSocket checks, invite and Ctrl+C cleanup passed.',
  );
  const missing = launch(empty);
  await stopped(missing, 1);
  assert.match(missing.output, /Install cloudflared/);
  assert.ok(!missing.output.includes('Open https://'));
  console.log(
    'Missing cloudflared exits promptly with installation guidance. No network tunnel opened.',
  );
} finally {
  if (active && active.exitCode === null && active.signalCode === null) {
    active.kill('SIGTERM');
    await until(
      () => active.exitCode !== null || active.signalCode !== null,
      'Test host remained open',
    ).catch(() => active.kill('SIGKILL'));
  }
  rmSync(dir, { recursive: true, force: true });
}
