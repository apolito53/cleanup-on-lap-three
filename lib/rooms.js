import { course, hasCourse } from '../src/courses.js';
import { ROOM_PROTOCOL } from '../src/endpoints.js';
import { sameLook } from '../src/looks.js';
import { randomInt } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { WebSocketServer, WebSocket } from 'ws';
import { character } from '../src/rivals.js';
import { advance, dt, KEY, newRace, raceLook, snapshot } from '../src/race.js';
import { Replay } from '../src/replay.js';

// One authoritative simulation and voice relay for both deployment targets.
export function attachRooms(http, { allowRequest, inviteOrigin = (ws) => ws.origin }) {
  // Offer compression to browsers that request it. Each snapshot is independent.
  // ws applies maxPayload to incoming messages, including decompressed data.
  const sockets = new WebSocketServer({
    noServer: true,
    maxPayload: 1024,
    perMessageDeflate: {
      serverNoContextTakeover: true,
      clientNoContextTakeover: true,
      threshold: 1024,
      zlibDeflateOptions: { level: 2, memLevel: 7 },
      concurrencyLimit: 6,
    },
  });
  http.on('upgrade', (req, socket, head) => {
    socket.on('error', () => socket.destroy());
    if (!allowRequest(req) || sockets.clients.size >= 96) {
      return socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
    }
    sockets.handleUpgrade(req, socket, head, (ws) => sockets.emit('connection', ws, req));
  });

  const rooms = new Map();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  function freshCode() {
    let code;
    do {
      code = Array.from({ length: 4 }, () => alphabet[randomInt(alphabet.length)]).join('');
    } while (rooms.has(code));
    return code;
  }
  function send(ws, msg, compress = false) {
    if (ws.readyState !== WebSocket.OPEN) return;
    // A stalled browser must not keep queuing an entire race in memory.
    if (ws.bufferedAmount > 2 * 1024 * 1024) return ws.terminate();
    ws.send(typeof msg === 'string' ? msg : JSON.stringify(msg), { compress });
  }
  const error = (ws, message) => send(ws, { type: 'error', message });
  function lobby(room) {
    if (!room.members.length) return;
    const host = room.members[0].lobbyId;
    const players = room.members.map((ws) => ({
      id: ws.lobbyId,
      name: ws.racerName,
      driver: ws.driver,
      look: ws.look,
      voice: ws.voice,
    }));
    for (const ws of room.members) {
      const lan = inviteOrigin(ws);
      send(ws, {
        type: 'lobby',
        code: room.code,
        phase: room.phase,
        track: room.track,
        players,
        host,
        id: ws.lobbyId,
        lan,
      });
    }
  }
  function voiceStatus(room) {
    if (!room.race) return lobby(room);
    const players = room.members.map((p) => ({ id: p.raceId, name: p.racerName, voice: p.voice }));
    const packet = JSON.stringify({ type: 'voice', players });
    for (const p of room.members) send(p, packet);
  }
  // PCM16 little endian, mono, 16 kHz. Only live proximity audio crosses this
  // path. It is never placed in game events, replay frames, or a recording.
  function voiceFrame(ws, pcm, now) {
    const room = ws.room,
      race = room?.race;
    if (!race || !ws.voice || pcm.length !== 640 || race.end) return;
    ws.audioCredit = Math.min(6, ws.audioCredit + (now - ws.audioTime) * 0.051);
    ws.audioTime = now;
    if (ws.audioCredit < 1) return;
    ws.audioCredit--;
    const a = race.rs[ws.raceId];
    let packet;
    for (const target of room.members) {
      if (
        target === ws ||
        !target.voice ||
        target.readyState !== WebSocket.OPEN ||
        target.bufferedAmount > 32 * 1024
      )
        continue;
      const b = race.rs[target.raceId];
      if ((a.s - b.s) ** 2 + (a.x - b.x) ** 2 + (a.y - b.y) ** 2 > 35 * 35) continue;
      if (!packet) {
        packet = Buffer.alloc(641);
        packet[0] = ws.raceId;
        pcm.copy(packet, 1);
      }
      target.send(packet, { binary: true, compress: false });
    }
  }
  function leave(ws) {
    const room = ws.room;
    if (!room) return;
    ws.room = null;
    ws.voice = false;
    room.members.splice(room.members.indexOf(ws), 1);
    if (!room.members.length) {
      rooms.delete(room.code);
      return;
    }
    if (room.race) {
      const r = room.race.rs[ws.raceId];
      r.bot = true;
      room.race.humans--;
      // The race leaderboard keeps the original car indices. Lobby IDs only
      // matter again after the finish, when the first remaining member hosts.
    }
    voiceStatus(room);
  }
  function supports(ws, track) {
    if (course(track).zones) return ws.trips;
    return track === 'warehouse' ? ws.bulk : track === 'market' || ws.multiTrack;
  }
  function joinRoom(ws, msg) {
    if (ws.room) return error(ws, 'Leave your current room first.');
    // Older browsers and LAN clients sent no protocol field on version 1.
    if ((msg.protocol === undefined ? 1 : msg.protocol) !== ROOM_PROTOCOL)
      return error(ws, 'Game versions differ. Update the app or refresh the browser before joining.');
    let room;
    // v2 browsers know the three original courses, but would silently render
    // a warehouse race as the supermarket with the wrong lap and wall limits.
    ws.trips = msg.version === 4;
    ws.bulk = ws.trips || msg.version === 3 || msg.track === 'warehouse';
    ws.multiTrack = ws.bulk || msg.version === 2 || hasCourse(msg.track);
    if (msg.type === 'create') {
      if (hasCourse(msg.track) && !supports(ws, msg.track))
        return error(ws, 'Refresh the game to get the new tracks.');
      if (rooms.size >= 24) return error(ws, 'All rooms are busy. Try again shortly.');
      room = {
        code: freshCode(),
        track: hasCourse(msg.track) ? msg.track : 'market',
        members: [],
        nextId: 0,
        phase: 'lobby',
        race: null,
      };
      rooms.set(room.code, room);
    } else {
      const code = typeof msg.code === 'string' ? msg.code.replace(/\s/g, '').toUpperCase() : '';
      room = rooms.get(code);
      if (!room)
        return send(ws, {
          type: 'error',
          reason: 'missing',
          message: 'Room not found. Check the code or ask for a fresh invite.',
        });
      if (!supports(ws, room.track))
        return error(ws, 'Refresh the game to get the new tracks.');
      if (room.race) return error(ws, 'That race has started. Try again after the finish.');
      if (room.members.length >= 12) return error(ws, 'All 12 carts are taken.');
    }
    const raw = typeof msg.name === 'string' ? msg.name : '';
    const cleaned = raw
      .replace(/[^\p{L}\p{M}\p{N} ._-]/gu, '')
      .trim()
      .replace(/ +/g, ' ');
    const base = Array.from(cleaned).slice(0, 16).join('') || 'Racer';
    let name = base;
    for (
      let n = 2;
      room.members.some((s) => s.racerName.toLowerCase() === name.toLowerCase());
      n++
    ) {
      const suffix = ' ' + n;
      name =
        Array.from(base)
          .slice(0, 16 - suffix.length)
          .join('') + suffix;
    }
    ws.racerName = name;
    ws.driver = character(msg.driver).id;
    ws.look = raceLook(msg.look);
    ws.lobbyId = room.nextId++;
    ws.room = room;
    room.members.push(ws);
    lobby(room);
  }
  function highlight(room) {
    const { best, history } = room.tape;
    if (!best?.frames?.length) return;
    const first = best.frames[0],
      last = best.frames.at(-1);
    // Sample close to 20 Hz, keeping the decisive instant and both endpoints.
    const frames = [];
    let next = first.t;
    for (const q of best.frames) {
      if (q.t + 1e-6 >= next || q.t === best.at || q === last) {
        frames.push(q);
        while (next <= q.t + 1e-6) next += 0.05;
      }
    }
    const events = history.filter((e) => e.t >= first.t - 1.5 && e.t <= last.t);
    const packet = JSON.stringify({ type: 'highlight', best: { ...best, frames }, events });
    for (const ws of room.members) send(ws, packet, true);
  }
  function broadcast(room) {
    const q = snapshot(room.race, room.lastSerial);
    room.lastSerial = q.serial;
    const data = JSON.stringify({ type: 'state', q });
    for (const ws of room.members) send(ws, data, true);
  }
  function start(ws) {
    const room = ws.room;
    if (room.members[0] !== ws) return error(ws, 'Only the host can start the race.');
    if (room.race) return;
    if (room.members.length < 2) return error(ws, 'Invite one more racer before starting.');
    // Cosmetics never affect simulation. Send them once by race ID so the
    // 20 Hz state stream and replay stay the same size as in older clients.
    const looks = room.members.map((p) => p.look);
    room.race = newRace(
      room.members.map((p) => p.racerName),
      randomInt(0x100000000),
      Math.max(course(room.track).grid, room.members.length),
      room.track,
      room.members.map((p) => p.driver),
    );
    room.phase = 'racing';
    startTicker();
    room.tape = new Replay();
    room.humans = room.members.map((_, i) => i);
    room.replayedAt = 0;
    room.tapeSerial = 0;
    room.nextTick = performance.now() + dt * 1000;
    room.lastSerial = room.ticks = 0;
    room.inputs = new Uint8Array(room.race.rs.length);
    room.strengths = new Float32Array(room.race.rs.length).fill(1);
    room.members.forEach((p, id) => {
      p.raceId = id;
      p.mask = p.pressed = 0;
      send(p, { type: 'start', id, track: room.track, looks });
    });
    voiceStatus(room);
    broadcast(room);
  }
  function receive(ws, data, binary) {
    const now = performance.now();
    ws.credit = Math.min(200, ws.credit + (now - ws.refill) * 0.18);
    ws.refill = now;
    if (ws.credit < 1) return ws.close(1008, 'Unexpected input stream');
    ws.credit--;
    if (binary) return voiceFrame(ws, data, now);
    let msg;
    try {
      msg = JSON.parse(data.toString());
    } catch {
      return error(ws, 'Invalid message.');
    }
    if (!msg || typeof msg !== 'object') return;
    // Protect the room control path separately from 60 Hz input and voice traffic.
    if (msg.type !== 'input') {
      ws.controlCredit = Math.min(12, ws.controlCredit + (now - ws.controlTime) * 0.004);
      ws.controlTime = now;
      if (ws.controlCredit < 1) return ws.close(1008, 'Too many room requests');
      ws.controlCredit--;
    }
    if (msg.type === 'create' || msg.type === 'join') return joinRoom(ws, msg);
    if (msg.type === 'leave') return leave(ws);
    if (!ws.room) return;
    if (msg.type === 'driver') {
      if (ws.room.race) return;
      const driver = character(msg.driver).id;
      const look = raceLook(msg.look);
      if (driver !== ws.driver || !sameLook(look, ws.look)) {
        ws.driver = driver;
        ws.look = look;
        lobby(ws.room);
      }
      return;
    }
    if (msg.type === 'track') {
      const room = ws.room;
      if (room.members[0] !== ws) return error(ws, 'Only the host can change tracks.');
      if (room.race) return error(ws, 'Finish the race before changing tracks.');
      if (!hasCourse(msg.track)) return error(ws, 'Unknown track.');
      if (room.members.some((p) => !supports(p, msg.track)))
        return error(ws, 'A racer has the old game open. Ask them to refresh and rejoin.');
      room.track = msg.track;
      return lobby(room);
    }
    if (msg.type === 'start') return start(ws);
    if (msg.type === 'voice') {
      if (typeof msg.enabled !== 'boolean' || ws.voice === msg.enabled) return;
      ws.voice = msg.enabled;
      return voiceStatus(ws.room);
    }
    if (msg.type === 'replay') {
      const room = ws.room;
      if (room.members[0] !== ws || room.phase !== 'results')
        return error(ws, 'The host can replay the highlight after the race.');
      if (room.replayedAt && now - room.replayedAt < 1000) return;
      room.replayedAt = now;
      for (const peer of room.members) send(peer, { type: 'replay' });
      return;
    }
    if (
      msg.type === 'input' &&
      ws.room.race &&
      Number.isInteger(msg.mask) &&
      msg.mask >= 0 &&
      msg.mask <= 127
    ) {
      // Keep action taps between ticks, but always use the latest steering sample.
      // Older clients and digital controls omit strength and turn at full power.
      const strength = msg.strength === undefined ? 1 : msg.strength;
      if (!Number.isFinite(strength) || strength < 0 || strength > 1) return;
      ws.room.strengths[ws.raceId] = strength;
      ws.pressed |= msg.mask & ~ws.mask & ~(KEY.LEFT | KEY.RIGHT);
      ws.mask = msg.mask;
    }
  }
  sockets.on('connection', (ws, req) => {
    ws.origin = req.headers.origin;
    ws.local = ['localhost', '127.0.0.1'].includes(req.headers.host.split(':')[0]);
    ws.live = true;
    ws.credit = 200;
    ws.refill = ws.controlTime = ws.audioTime = performance.now();
    ws.voice = false;
    ws.audioCredit = 6;
    ws.controlCredit = 12;
    ws.on('pong', () => {
      ws.live = true;
    });
    ws.on('error', () => ws.terminate());
    ws.on('close', () => leave(ws));
    ws.on('message', (data, binary) => {
      try {
        receive(ws, data, binary);
      } catch {
        error(ws, 'The host could not handle that request. Try rejoining.');
      }
    });
  });
  const heartbeat = setInterval(() => {
    for (const ws of sockets.clients) {
      if (!ws.live) {
        ws.terminate();
        continue;
      }
      ws.live = false;
      if (ws.readyState === WebSocket.OPEN) ws.ping();
    }
  }, 12000).unref();

  function stepRoom(room, now) {
    if (!room.race || now < room.nextTick) return;
    // Catch up short scheduling stalls, never fast-forward through laptop sleep.
    room.nextTick = Math.max(room.nextTick, now - 150);
    while (room.nextTick <= now) {
      for (const p of room.members) {
        room.inputs[p.raceId] = p.mask | p.pressed;
        p.pressed = 0;
      }
      advance(room.race, room.inputs, room.strengths);
      const newEvents = room.race.events.filter((e) => e.n > room.tapeSerial);
      room.tapeSerial = room.race.serial;
      room.tape.record(room.race, newEvents, room.humans);
      if (room.race.end) highlight(room);
      room.nextTick += dt * 1000;
      if (++room.ticks % 3 === 0 || room.race.end) broadcast(room);
      if (room.race.end) {
        room.race = room.tape = null;
        room.phase = 'results';
        lobby(room);
        break;
      }
    }
  }
  // No simulation timer runs while all the carts are in the lobby.
  let ticker;
  function startTicker() {
    if (!ticker) ticker = setInterval(tick, 8).unref();
  }
  function tick() {
    const now = performance.now();
    let active = false;
    for (const room of rooms.values()) {
      if (!room.race) continue;
      active = true;
      try {
        stepRoom(room, now);
      } catch (e) {
        console.error('Room simulation stopped:', e.message);
        room.race = room.tape = null;
        room.phase = 'lobby';
        for (const p of room.members)
          error(p, 'Race interrupted. The host can restart from the room.');
        lobby(room);
      }
    }
    if (!active) {
      clearInterval(ticker);
      ticker = undefined;
    }
  }
  http.on('close', () => {
    clearInterval(heartbeat);
    clearInterval(ticker);
    for (const ws of sockets.clients) ws.terminate();
  });
}
