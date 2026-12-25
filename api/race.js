import { createServer } from 'node:http';
import { attachRooms } from '../lib/rooms.js';
import { hostedOrigin, ROOM_PROTOCOL } from '../src/endpoints.js';

// Vercel owns the listener. Ordinary HTTP requests just check reachability.
const server = createServer((req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end();
  res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify({ game: 'Cleanup on Lap Three', transport: 'websocket', protocol: ROOM_PROTOCOL }));
});

attachRooms(server, {
  allowRequest(req) {
    const host = req.headers.host;
    return Boolean(host) && req.url.split('?')[0] === '/api/race' &&
      hostedOrigin(req.headers.origin) === 'https://' + host;
  },
  inviteOrigin(ws) {
    return hostedOrigin(ws.origin);
  },
});

export default server;
