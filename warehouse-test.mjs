// Fixed-step warehouse checks, including an entire 12-seat race with no bots.
import assert from 'node:assert/strict';
import { course } from './src/courses.js';
import { advance, diff, dt, edge, KEY, L, mod, newRace, objX, snapshot } from './src/race.js';

const road = course('warehouse');
const { length } = road;
assert.equal(road.id, 'warehouse');
assert.equal(road.grid, 12);
assert.equal(road.end, 3 * length);
assert.ok(length > 2 * L && road.edge >= 1.5 * edge);
assert.equal(mod(-1, length), length - 1);
assert.equal(diff(length + 3, length), 3);
assert.equal(diff(-length - 3, length), -3);
const players = Array.from({ length: 12 }, (_, i) => 'Member ' + (i + 1));
const race = newRace(players, 53, undefined, road.id);
const solo = newRace(['Member'], 53, undefined, road.id);
assert.equal(solo.rs.filter((r) => r.bot).length, 11);
assert.equal(race.rs.length, 12);
assert.ok(race.rs.every((r) => !r.bot && Math.abs(r.x) < road.edge));
const lanes = new Set(race.rs.map((r) => r.x));
assert.equal(lanes.size, 6);
for (const x of lanes) {
  const seats = race.rs.filter((r) => r.x === x);
  assert.equal(seats.length, 2);
  assert.ok(seats[0].s - seats[1].s > 2.11);
}
const bags = road.obstacles.filter((o) => o.type === 'gift');
for (const s of new Set(bags.map((o) => o.s)))
  assert.deepEqual(new Set(bags.filter((o) => o.s === s).map((o) => o.x)), lanes);
assert.ok(road.obstacles.every((o) => o.s >= 0 && o.s < length && Math.abs(o.x) <= road.edge));

function encounter(s, x, input = 0, t = 1) {
  const g = newRace(['Member'], 53, 1, road.id);
  g.t = t - dt;
  Object.assign(g.rs[0], { s: s - 1.35, x, v: 26, item: -1 });
  advance(g, [input]);
  return g;
}
// An item should reappear every warehouse lap, never at the supermarket's seam.
const bag = bags.find((o) => o.x > edge);
for (let lap = 0; lap < 3; lap++) {
  const g = encounter(bag.s + lap * length, bag.x);
  assert.ok(g.rs[0].item >= 0 && g.rs[0].x > edge);
}
assert.equal(encounter(bag.s + L, bag.x).rs[0].item, -1);
for (const type of ['lift', 'cleaner']) {
  const o = road.movers.find((m) => m.type === type);
  assert.ok(o.width > edge && o.width <= road.edge && o.rate > 0);
  const t = (Math.PI / 2 + Math.ceil(o.s / (2 * Math.PI)) * 2 * Math.PI - o.s) / o.rate;
  assert.ok(Math.abs(objX(o, t) - o.width) < 1e-6);
  const hit = encounter(o.s + length, o.width, 0, t);
  assert.ok(hit.rs[0].damage && hit.events.some((e) => e.type === 'wham' && e.o === o.id));
  const dodge = encounter(o.s + length, o.width, KEY.HONK, t);
  const panic = snapshot(dodge).panics[o.id];
  assert.ok(panic && Math.abs(objX(o, t + 0.3, panic)) <= road.edge);
  assert.equal(dodge.rs[0].damage, 0);
}

// Vary steering, horn and item timing across all seats. Record actual crossings
// instead of estimating lap time from top speed or including the countdown.
const splits = players.map(() => []),
  inputs = players.map(() => 0);
let serial = 0;
for (let tick = 0; tick < 240 / dt && !race.end; tick++) {
  for (const r of race.rs) {
    const offset = tick + r.id * 13;
    const dx = Math.sin(offset / 80) * 9 - r.x - r.u * 0.15;
    inputs[r.id] =
      (Math.abs(dx) < 0.44 ? 0 : dx > 0 ? KEY.RIGHT : KEY.LEFT) |
      (offset % 133 === 0 ? KEY.ITEM : 0) |
      (offset % 79 === 0 ? KEY.HONK : 0);
  }
  advance(race, inputs);
  for (const e of race.events) {
    if (e.n <= serial) continue;
    serial = e.n;
    if (e.type === 'lap' || e.type === 'finish') splits[e.id].push(e.t);
  }
  assert.ok(race.rs.every((r) => Math.abs(r.x) <= road.edge));
}
assert.ok(race.end && race.rs.every((r) => r.done && r.s >= road.end));
assert.equal(new Set(race.finish).size, players.length);
assert.ok(splits.every((times) => times.length === 3));
const laps = splits.flatMap((times) => times.map((t, i) => t - (times[i - 1] || 0)));
const mean = laps.reduce((a, b) => a + b) / laps.length;
assert.ok(mean >= 52 && mean <= 68, 'Expected roughly a minute per lap, got ' + mean);
console.log(
  'ok warehouse, 12 scripted drivers, 36 laps, mean ' +
    mean.toFixed(1) +
    's, range ' +
    Math.min(...laps).toFixed(1) +
    '–' +
    Math.max(...laps).toFixed(1) +
    's',
);
