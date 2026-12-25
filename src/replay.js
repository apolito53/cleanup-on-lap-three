import { patrols } from './courses.js';
import { snapshot, raceLook } from './race.js';

// WebSockets deliver start before any states. Use the same immutable grid
// for live frames and the security camera, even after a player disconnects.
// Older hosts omit the grid and every racer keeps the original appearance.
export function roomLooks(list) {
  const grid = Array.isArray(list) ? list.slice(0, 12).map(raceLook) : [];
  return (frame) => {
    for (const r of frame.rs) {
      const look = grid[r.id];
      if (look) r.look = look;
    }
    return frame;
  };
}

const channels = [
  's',
  'x',
  'u',
  'v',
  'y',
  'vy',
  'turn',
  'bank',
  'slam',
  'spill',
  'reach',
  'impact',
  'flip',
  'charge',
  'boost',
  'land',
];
// Interpolation is shared between the recorded tape and the room's frame buffer.
// Action clocks that restart jump at the event, never wind backwards.
export function blend(a, b, f) {
  if (!b || f <= 0) return a;
  if (f >= 1) return b;
  let v = { ...a, t: a.t + (b.t - a.t) * f };
  v.rs = a.rs.map((r, i) => {
    let p = b.rs[i],
      out = { ...r };
    for (let k of channels) {
      if ((k === 'slam' || k === 'spill' || k === 'reach' || k === 'flip') && p[k] < r[k]) continue;
      out[k] = r[k] + (p[k] - r[k]) * f;
    }
    return out;
  });
  return v;
}
export function sample(tape, time) {
  if (!tape.length) return;
  let i = tape.findIndex((q) => q.t > time);
  if (i === 0) return tape[0];
  if (i < 0) return tape[tape.length - 1];
  let a = tape[i - 1],
    b = tape[i];
  return blend(a, b, (time - a.t) / (b.t - a.t));
}
export class Replay {
  constructor() {
    this.buffer = [];
    this.history = [];
    this.best = null;
    this.dodges = new Map();
  }
  record(g, events, ids) {
    if (g.t < 0) return;
    let a = this.buffer,
      now = g.t;
    if (!a.length || now - a.at(-1).t > 0.032 || events.length || g.end) {
      const frame = snapshot(g, g.serial);
      a.push(frame);
      if (this.best && now <= this.best.at + 1.49) this.best.frames.push(frame);
      while (a.length && now - a[0].t > 1.85) a.shift();
    }
    for (let e of events) {
      this.history.push(e);
      let involved = ids.includes(e.id) || ids.includes(e.to);
      if (!involved || e.type === 'finish' || e.type === 'lap' || e.score < 3) continue;
      let combo = this.history.filter(
        (p) =>
          e.t - p.t < 1.03 &&
          p.score >= 5 &&
          [p.id, p.to].some((i) => i === e.id || (i >= 0 && i === e.to)),
      ).length;
      let points =
        e.score +
        Math.min(combo, 4) * 1.45 +
        (e.t > 2 ? 1 : 0) +
        (e.type === 'pass' ? 2 : 0) +
        (e.type === 'wham' ? 1.1 : 0);
      // Keep the setup to a slapstick double hit. The normal rolling buffer
      // would lose the approach to the first machine by the second collision.
      const recentDodge = this.dodges.get(e.id);
      if (e.type === 'panic') this.dodges.set(e.id, { event: e, frames: a.slice() });
      if (e.type === 'wham' && recentDodge && e.t - recentDodge.event.t < 1.06) {
        const { event, frames } = recentDodge;
        this.dodges.delete(e.id);
        const score = points + 8;
        if (!this.best || score > this.best.score) {
          this.best = {
            frames: frames.concat(a.filter((q) => q.t > event.t)),
            at: e.t,
            setup: event.t,
            dir: event.dir,
            type: 'panic',
            score,
            title: event.label,
            payoff: patrols[e.kind]?.payoff ?? e.label,
            other: -1,
            by: e.id,
            id: e.id,
          };
        }
        continue;
      }
      if (!this.best || points > this.best.score) {
        this.best = {
          frames: a.slice(),
          at: e.t,
          title: e.label,
          type: e.type,
          dir: e.dir,
          score: points,
          other: e.to,
          by: e.id,
          id:
            e.to >= 0 && ['pass', 'goose', 'chute', 'bees', 'lock'].includes(e.type) ? e.to : e.id,
        };
      }
    }
    if (!this.best && g.t > 2)
      this.best = {
        frames: a.slice(),
        at: now,
        title: 'Cleanup on lap three',
        score: 0,
        id: ids[0],
      };
  }
}
