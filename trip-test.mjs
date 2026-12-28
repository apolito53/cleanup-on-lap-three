// Exercise full human-sized fields, including both intermediate gates and the
// finish. All times below come from the simulation clock after the countdown.
import assert from 'node:assert/strict';
import { course, patrols } from './src/courses.js';
import { advance, dt, KEY, newRace, objX, overhead, snapshot } from './src/race.js';

const circuits = ['playground', 'park', 'moon'];
const tours = ['stadium', 'safari', 'candy'];
const players = Array.from({ length: 12 }, (_, i) => 'Guest ' + (i + 1));

function encounter(road, o, t, mask = 0, x = objX(o, t)) {
  const game = newRace(['Guest'], 53, 1, road.id);
  game.t = t - dt;
  Object.assign(game.rs[0], { s: o.s - (o.type === 'ramp' ? 0.7 : 1.35), x, v: 26 });
  advance(game, [mask]);
  return game;
}

// Sample each moving obstacle at the middle of its sweep. A well-timed horn
// must leave a replayable escape. A hit on a springy obstacle should launch us.
function checkRoute(road) {
  const { id, length, split, end, edge, zones } = road;
  assert.equal(Boolean(road.tour), tours.includes(id));
  assert.equal(end, 3 * split);
  assert.equal(end, road.tour ? length : 3 * length);
  assert.equal(new Set(zones).size, 3);
  assert.equal(newRace(['Guest'], 53, undefined, id).rs.length, road.grid);
  for (const [i, o] of road.obstacles.entries()) {
    assert.equal(o.id, i);
    assert.ok(o.s >= 0 && o.s < length && Math.abs(o.x) <= edge && o.r > 0);
  }
  for (let j = 0; j < 3; j++) {
    const start = (length * j) / 3;
    const inZone = (o) => o.s >= start && o.s < start + length / 3;
    assert.ok(road.obstacles.some((o) => inZone(o) && o.type === 'gift'));
    assert.ok(road.movers.some(inZone));
    if (road.tour) {
      const gate = road.at(start);
      const first = road.at(0);
      if (j) assert.ok(Math.hypot(gate.x - first.x, gate.z - first.z) > edge * 2);
      assert.ok(road.movers.some((o) => inZone(o) && o.type === road.hazards[j]));
    }
  }
  for (const type of new Set(road.hazards)) {
    const o = road.movers.find((o) => o.type === type);
    assert.ok(o, id + ' missing ' + type);
    const turn = 2 * Math.PI;
    const rate = o.rate ?? patrols[o.type].rate;
    const t = ((1 + Math.ceil(o.s / turn)) * turn - o.s) / rate;
    const hit = encounter(road, o, t);
    assert.ok(
      hit.events.some((e) => e.type === 'wham' && e.o === o.id),
      type,
    );
    if (type === 'jelly' || type === 'puffer') assert.ok(hit.rs[0].air && hit.rs[0].vy > 0);
    const dodge = encounter(road, o, t, KEY.HONK);
    const panic = snapshot(dodge).panics[o.id];
    assert.ok(panic && Math.abs(objX(o, t + 0.3, panic)) <= edge);
    assert.equal(dodge.rs[0].damage, 0);
    if (type === 'swing') {
      const peak = t + Math.PI / (2 * rate);
      assert.equal(overhead(o, t), false);
      assert.equal(overhead(o, peak), true);
      const safe = encounter(road, o, peak, KEY.HONK);
      assert.equal(safe.rs[0].damage, 0);
      assert.equal(safe.panics[o.id], undefined);
      // Honk just inside the seat's path on the way up. The evasive move
      // must stay within the chains' reach so the angle remains defined.
      const rising = t + 0.48 / rate;
      const evasion = encounter(road, o, rising, KEY.HONK, objX(o, rising) - 0.1);
      const escape = evasion.panics[o.id];
      assert.ok(escape && Math.abs(objX(o, rising + 0.3, escape)) <= 8);
    }
  }
}
function run(road) {
  const game = newRace(players, 53, undefined, road.id);
  assert.equal(game.rs.length, players.length);
  assert.ok(game.rs.every((r) => !r.bot));
  const crossings = players.map(() => []);
  const inputs = players.map(() => 0);
  let serial = 0;
  for (let tick = 0; tick < 150 / dt && !game.end; tick++) {
    for (const r of game.rs) {
      const offset = tick + r.id * 13;
      const dx = Math.sin(offset / 80) * road.edge * 0.73 - r.x - r.u * 0.15;
      inputs[r.id] =
        (Math.abs(dx) < 0.44 ? 0 : dx > 0 ? KEY.RIGHT : KEY.LEFT) |
        (offset % 133 === 0 ? KEY.ITEM : 0) |
        (offset % 79 === 0 ? KEY.HONK : 0);
    }
    advance(game, inputs);
    for (const r of game.rs) {
      assert.ok(Number.isFinite(r.x + r.y + r.s + r.u + r.v + r.vy));
      assert.ok(Math.abs(r.x) <= road.edge && r.y >= 0);
    }
    for (const e of game.events) {
      if (e.n <= serial) continue;
      serial = e.n;
      if (e.type === 'lap' || e.type === 'finish') crossings[e.id].push(e);
    }
  }
  assert.ok(game.end && game.rs.every((r) => r.done && r.s >= road.end));
  assert.equal(new Set(game.finish).size, players.length);
  assert.equal(snapshot(game).track, road.id);
  const labels = road.tour
    ? road.zones.slice(1).map((s) => s.toUpperCase())
    : ['LAP 2', 'FINAL LAP!'];
  const times = crossings.flatMap((events) => {
    assert.deepEqual(
      events.map((e) => e.type),
      ['lap', 'lap', 'finish'],
      road.id,
    );
    assert.deepEqual(
      events.slice(0, 2).map((e) => e.label),
      labels,
    );
    return events.map((e, i) => {
      assert.ok(Math.abs(e.s - (i + 1) * road.split) < 2);
      return e.t - (events[i - 1]?.t ?? 0);
    });
  });
  const mean = times.reduce((a, b) => a + b) / times.length;
  assert.ok(Math.min(...times) > 15 && Math.max(...times) < 50);
  const unit = road.tour ? 'leg' : 'lap';
  console.log(
    'ok ' +
      road.name +
      ', 12 drivers, mean ' +
      unit +
      ' ' +
      mean.toFixed(1) +
      's, range ' +
      Math.min(...times).toFixed(1) +
      '–' +
      Math.max(...times).toFixed(1) +
      's, mean race ' +
      (mean * 3).toFixed(1) +
      's',
  );
}

for (const id of [...circuits, ...tours]) {
  const road = course(id);
  assert.equal(road.id, id);
  checkRoute(road);
  run(road);
}

// A collision at the gate can push the front cart across it or push the rear
// cart back over it. Either way the next zone should be announced exactly once.
for (const [front, rear, id] of [
  [-0.48, -2, 0],
  [0.89, -0.4, 1],
]) {
  const road = course('stadium');
  const g = newRace(['Front', 'Rear'], 53, 2, road.id);
  g.t = 25;
  g.rs.forEach((r, i) => {
    const offset = i ? rear : front;
    Object.assign(r, { x: 0, s: road.split + offset, v: 25, leg: Number(offset > 0) });
  });
  advance(g);
  assert.equal(g.rs[id].s < road.split, id === 1);
  assert.equal(snapshot(g).rs[id].leg, 1);
  for (let i = 0; i < 3; i++) advance(g);
  assert.ok(g.rs[id].s >= road.split);
  assert.equal(g.events.filter((e) => e.id === id && e.type === 'lap').length, 1);
}

for (const [start, end, height] of course('playground').slides) {
  const { at } = course('playground');
  assert.ok(at(start + (end - start) * 0.25).dy > 0);
  assert.ok(at(start + (end - start) * 0.75).dy < 0);
  assert.ok(Math.abs(at((start + end) / 2).y - at(start).y - height) < 0.01);
}
function jump(id) {
  const road = course(id);
  const game = encounter(road, road.ramps[0], 1);
  const r = game.rs[0];
  assert.ok(r.air);
  for (let i = 0; i < 3 / dt && r.air; i++) advance(game);
  assert.ok(!r.air && r.y === 0);
  return r.airtime;
}
const normal = jump('park'),
  lunar = jump('moon');
assert.ok(lunar > normal * 1.4);
console.log(
  'ok slide profile and ramp hang time, park ' +
    normal.toFixed(2) +
    's, moon ' +
    lunar.toFixed(2) +
    's',
);
