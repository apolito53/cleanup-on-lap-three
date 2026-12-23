// Private LAN or trusted HTTPS proxy host. Bundle with esbuild --bundle --platform=node --format=cjs.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { networkInterfaces } from 'node:os';
import { attachRooms } from './lib/rooms.js';
import { startTunnel } from './friends.js';

// Opt in to exactly one browser origin. Never infer trust from forwarded headers.
const friends = process.argv.includes('--friends');
const configured = friends ? 'https://pending.invalid' : process.env.PUBLIC_ORIGIN || '';
let publicOrigin = '',
  publicHost = '';
if (configured) {
  try {
    const url = new URL(configured);
    if (url.protocol !== 'https:' || (configured !== url.origin && configured !== url.origin + '/'))
      throw new Error('Expected origin only');
    publicOrigin = url.origin;
    publicHost = url.host;
  } catch {
    console.error('PUBLIC_ORIGIN must be an exact HTTPS origin such as https://race.example.com');
    process.exit(1);
  }
}
const bind = friends
  ? '127.0.0.1'
  : process.env.BIND_ADDRESS || (publicOrigin ? '127.0.0.1' : '0.0.0.0');

const file = 'Cleanup-on-Lap-Three.html';
const directory = typeof __dirname === 'string' ? __dirname : process.cwd();
const port = friends ? 0 : Number(process.env.PORT ?? 8053);
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  console.error('PORT must be an integer from 0 to 65535.');
  process.exit(1);
}
let page;
try {
  page = readFileSync(join(directory, file));
} catch {
  console.error(
    'Keep ' + file + ' and serve.cjs together. Extract the folder first, then run node serve.cjs.',
  );
  process.exit(1);
}
const compressed = gzipSync(page, { level: 4 });
let listOfHosts = {};
try {
  if (!publicOrigin) listOfHosts = networkInterfaces();
} catch {
  console.warn('Cannot enumerate network adapters. Using loopback only.');
}
const interfaces = Object.entries(listOfHosts)
  .flatMap(([name, list]) =>
    list
      .filter((a) => !a.internal && (a.family === 'IPv4' || a.family === 4))
      .map((a) => ({ name, address: a.address })),
  )
  .filter((a) => /^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.|169\.254\.)/.test(a.address))
  .sort(
    (a, b) =>
      Number(/docker|veth|virtual|^br-/i.test(a.name)) -
      Number(/docker|veth|virtual|^br-/i.test(b.name)),
  );
const lanHosts = [...new Set(interfaces.map((a) => a.address))];
const hosts = new Set(['localhost', '127.0.0.1', ...lanHosts]);
let actualPort;
function validHost(req) {
  const raw = req.headers.host;
  if (publicOrigin) return raw === publicHost;
  if (!raw || !/^[a-z0-9.]+(:[0-9]+)?$/i.test(raw)) return false;
  const [ip, p] = raw.toLowerCase().split(':');
  return hosts.has(ip) && Number(p || 80) === actualPort;
}
const address = (ip) => 'http://' + ip + ':' + actualPort;
const http = createServer((req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Permissions-Policy', 'camera=(), geolocation=(), microphone=(self)');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Cache-Control', 'no-store');
  if (!validHost(req)) return res.writeHead(403).end();
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405).end();
  const path = req.url.split('?')[0];
  if (path === '/healthz') return res.writeHead(204).end();
  if (path === '/favicon.ico') return res.writeHead(204).end();
  if (path !== '/' && path !== '/' + file) return res.writeHead(404).end();
  const gzip = /\bgzip\b/.test(req.headers['accept-encoding'] || '');
  const data = gzip ? compressed : page;
  if (gzip) res.setHeader('Content-Encoding', 'gzip');
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Length': data.length,
    Vary: 'Accept-Encoding',
  });
  res.end(req.method === 'GET' ? data : undefined);
});
attachRooms(http, {
  allowRequest(req) {
    return validHost(req) && req.url === '/race' &&
      req.headers.origin === (publicOrigin || 'http://' + req.headers.host);
  },
  inviteOrigin(ws) {
    return publicOrigin || (ws.local ? (lanHosts[0] ? address(lanHosts[0]) : '') : ws.origin);
  },
});

http.on('error', (e) => {
  console.error(
    e.code === 'EADDRINUSE'
      ? 'Port ' + port + ' is busy. Stop the other host or set PORT to a free port.'
      : e.message,
  );
  process.exit(1);
});
http.listen(port, bind, () => {
  actualPort = http.address().port;
  if (friends) {
    startTunnel(actualPort, (origin) => {
      publicOrigin = origin;
      publicHost = new URL(origin).host;
    });
    return;
  }
  if (publicOrigin) {
    console.log('Cleanup on Lap Three! HTTPS proxy origin ' + publicOrigin);
    console.log('Private HTTP upstream ' + address(bind));
    return;
  }
  console.log('Cleanup on Lap Three!\nOn this computer: ' + address('localhost'));
  for (const ip of lanHosts) console.log('On your local network: ' + address(ip));
  if (!lanHosts.length)
    console.log(
      'No private IPv4 address found. Connect to your local network and restart to invite others.',
    );
  console.log('Select Race room. Keep this window open until everyone finishes. Press Ctrl+C to stop.');
});
