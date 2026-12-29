import { course, courses } from './src/courses.js';
// Headless regressions for the same fixed-step simulation used by local and LAN play.
import assert from 'node:assert/strict';
import {
  newRace,
  advance,
  rank,
  snapshot,
  near,
  at,
  diff,
  L,
  END,
  edge,
  KEY,
  obstacles,
  objX,
  panicTime,
} from './src/race.js';
import { awards } from './src/awards.js';
import { tint } from './src/hud.js';
import { rig, pose, setFrame, cartTemplate, releaseRig } from './src/cast.js';
import { catalog, slots, cartSlots, driverSlots, cleanLook } from './src/looks.js';
import { specials, lookHash, readLink, randomLook } from './src/specials.js';
import { makeCart } from './src/garage.js';
import { wardrobeParts } from './src/wardrobe.js';
import { pets, localSeed, characters, character } from './src/rivals.js';
import { stickSample } from './src/steering.js';

const step = (g, n, mask = []) => {
  for (let i = 0; i < n; i++) advance(g, mask);
};
const filed = (n) => Array.from({ length: n }, (_, i) => 'P' + (i + 1));
function lineup(n = 2) {
  const g = newRace(filed(n), 123, n);
  g.t = 0;
  return g;
}
function check(name, fn) {
  fn();
  console.log('ok', name);
}
check('joystick ignores vertical pulls, has a quiet centre and clamps to the rim', () => {
  for (let dx of [-8, 0, 8]) {
    const sample = stickSample(dx, 100, 40);
    assert.equal(sample.code, 0);
    assert.equal(sample.strength, 0);
    assert.ok(Math.hypot(sample.x, sample.y) <= 40.00001);
  }
  assert.deepEqual(stickSample(-80, 55, 40), { x: -40, y: 0, code: KEY.LEFT, strength: 1 });
  assert.equal(stickSample(24, 35, 40).strength, 0.5);
  assert.equal(stickSample(24, 0, 40).code, KEY.RIGHT);
  assert.equal(stickSample(80, -40, 40).strength, 1);
});
check('fractional steering scales lateral speed, keeps drift direction and leaves other seats alone', () => {
  const half = lineup(), full = lineup(), straight = lineup();
  for (const g of [half, full, straight]) g.rs[0].v = 15;
  const masks = [KEY.LEFT | KEY.DRIFT, KEY.RIGHT];
  advance(half, masks, [0.5]);
  advance(full, masks);
  advance(straight, [KEY.DRIFT, KEY.RIGHT]);
  const [a, b] = half.rs;
  assert.equal(a.turn, full.rs[0].turn / 2);
  assert.equal(b.turn, full.rs[1].turn);
  assert.equal(a.driftSign, -1);
  assert.equal(a.drift, true);
  assert.ok(a.u > full.rs[0].u && a.u < straight.rs[0].u);
  const before = a.turn;
  advance(half, [0, 0]);
  assert.equal(a.last, 0);
  assert.ok(Math.abs(a.turn) < Math.abs(before));
});
check('countdown and track seam stay continuous', () => {
  const g = newRace(['P1', 'P2']);
  let orig = snapshot(g);
  step(g, 180, [KEY.ITEM, KEY.GRAB]);
  assert.deepEqual(g.rs, orig.rs);
  assert.deepEqual(g.events, []);
  assert.deepEqual(at(-5), at(L - 5));
  assert.equal(diff(L + 2), 2);
  assert.equal(diff(-L - 2), -2);
});
check('goose bounces back to sender even after a closer rival appears', () => {
  let g = lineup(3),
    [giver, victim, third] = g.rs;
  third.s = 24;
  advance(g, [KEY.ITEM]);
  assert.equal(victim.sender, 0);
  assert.equal(giver.geese, 1);
  assert.ok(victim.bird > 3);
  advance(g, [0, KEY.HONK]);
  assert.equal(giver.bird, 0, 'short cooldown on the receiving end');
  step(g, 36);
  third.s = victim.s + 0.1;
  advance(g, [0, KEY.HONK]);
  assert.equal(victim.bird, 0);
  assert.ok(giver.bird > 2);
  assert.equal(giver.sender, 1);
  assert.equal(victim.geese, 0, 'a return is not a new bird');
  assert.equal(third.bird, 0);
  assert.equal(g.events.at(-1).type, 'pass');
  step(g, 36);
  victim.s += 96;
  third.s += 96;
  advance(g, [KEY.HONK]);
  assert.equal(giver.bird, 0, 'the horn still shoos the bird when alone');
});
check('grab has a windup, steals on contact, and misses a dodging rival', () => {
  const g = lineup(),
    [a, b] = g.rs;
  assert.equal(near(g, a), b);
  advance(g, [KEY.GRAB]);
  step(g, 10);
  assert.equal(a.steals, 0);
  assert.equal(b.item, 1);
  step(g, 12);
  assert.equal(a.steals, 1);
  assert.equal(a.item, 1);
  assert.equal(b.item, 0);
  assert.ok(b.spin);
  assert.ok(a.boost);
  const miss = lineup();
  advance(miss, [KEY.GRAB]);
  miss.rs[1].x = 7;
  step(miss, 25);
  assert.equal(miss.rs[0].steals, 0);
  assert.ok(miss.events.some((e) => e.type === 'miss'));
});
check('all eight items activate once per press, with no long-distance harassment', () => {
  const effects = ['bird', 'lock', 'pull', 'wrong', 'chute', 'mag', 'bees', 'shot'];
  for (let i = 0; i < 8; i++) {
    let g = lineup(),
      [a, b] = g.rs;
    a.item = i;
    b.s = a.s + 4;
    advance(g, [KEY.ITEM]);
    assert.ok((a[effects[i]] || b[effects[i]]) > 0, effects[i]);
    a.item = i;
    advance(g, [KEY.ITEM]);
    assert.equal(a.item, i);
    assert.equal(a.uses, 1);
  }
  let g = lineup(),
    [a, b] = g.rs;
  b.s = 90;
  advance(g, [KEY.ITEM]);
  assert.equal(b.bird, 0);
  assert.ok(a.boost > 0);
});
check('a fully charged drift rewards its release', () => {
  let g = lineup(1),
    a = g.rs[0];
  a.v = 24;
  step(g, 22, [KEY.RIGHT | KEY.DRIFT]);
  assert.ok(a.charge > 0.37);
  advance(g);
  assert.ok(a.boost > 0);
  assert.equal(a.charge, 0);
});
check('a late airborne trick lands cleanly and a finish in the air still settles', () => {
  const g = lineup(2),
    [a, b] = g.rs;
  a.s = 15;
  b.s = -4;
  Object.assign(a, { y: 2.6, vy: 1.25, air: 1 });
  advance(g, [KEY.DRIFT]);
  assert.ok(a.stunt);
  let max = 0;
  for (let i = 0; i < 65; i++) {
    advance(g);
    max = Math.max(max, a.flip);
  }
  assert.ok(max > 0.92);
  assert.equal(a.style, 1);
  assert.equal(a.y, 0);
  Object.assign(a, { s: END - 0.04, v: 34, item: 7 });
  advance(g, [KEY.ITEM]);
  assert.ok(a.done && a.y > 0);
  step(g, 80);
  assert.equal(a.air, 0);
  assert.equal(a.y, 0);
});
check('a wreck lasts all three laps and a later tap does not repeat an old spin', () => {
  const g = lineup(1),
    p = g.rs[0],
    stack = obstacles.find((o) => o.type === 'stack');
  for (let lap = 0; lap < 3; lap++) {
    Object.assign(p, { s: stack.s + lap * L - 0.5, x: stack.x, v: 23, spin: 1 });
    advance(g);
    assert.equal(p.smash, 1);
    assert.equal(p.damage, 48);
    assert.ok(g.broken[stack.id]);
    if (!lap) assert.equal(p.spin, 0);
  }
});
check('photo finish is sorted by subframe crossing time, independent of array order', () => {
  const g = lineup(3),
    [a, b, c] = g.rs;
  for (let p of [a, b, c]) p.v = 30;
  a.s = END - 0.38;
  b.s = END - 0.1;
  c.s = END - 0.25;
  advance(g);
  assert.deepEqual(g.finish, [1, 2, 0]);
  assert.deepEqual(
    rank(g).map((p) => p.id),
    g.finish,
  );
  const old = snapshot(g);
  advance(g);
  assert.deepEqual(snapshot(g), old);
});
function complete(players, seed) {
  const g = newRace(filed(players), seed);
  let grabs = 0,
    laps = 0;
  for (let i = 0; i < 9000 && !g.end; i++) {
    const input = Array.from({ length: players }, (_, n) => {
      let j = i + 29 * n;
      return (
        (Math.sin(j * 0.044) > 0 ? KEY.RIGHT : KEY.LEFT) |
        KEY.GRAB |
        (j % 50 > 5 ? KEY.DRIFT : 0) |
        (j % 37 === 1 ? KEY.HONK : 0) |
        (j % 19 === 0 ? KEY.ITEM : 0)
      );
    });
    const prev = g.serial;
    advance(g, input);
    for (let j = g.events.length - 1; j >= 0 && g.events[j].n > prev; j--) {
      const e = g.events[j];
      if (e.id === 0 && e.type === 'grab') grabs++;
      if (e.id === 0 && e.type === 'lap') laps++;
    }
    for (const p of g.rs) {
      assert.ok(Number.isFinite(p.s + p.v + p.y + p.vy + p.u));
      assert.ok(Math.abs(p.x) <= edge);
      assert.ok(p.y >= 0);
    }
  }
  assert.ok(g.end > 35 && g.end < 140);
  assert.equal(laps, 2);
  assert.ok(grabs > 0);
  assert.equal(g.finish.length, new Set(g.finish).size);
  for (const [i, id] of g.finish.entries()) assert.equal(g.rs[id].place, i + 1);
  for (const p of g.rs.slice(0, players)) assert.ok(p.done > 0);
  assert.ok(g.events.length <= 40);
  return snapshot(g);
}
check('fixed-seed solo is deterministic and the player can win', () => {
  const g = complete(1, 739);
  assert.deepEqual(complete(1, 739), g);
  assert.ok([g, complete(1, 1478), complete(1, 2217)].some((g) => g.rs[0].place === 1));
});
check('split-screen pair and twelve-player pileup complete all three laps', () => {
  complete(2, 851);
  complete(12, 65536);
});

import { Replay, sample } from './src/replay.js';
check('the first goose exchange, smash and mop hit are reproducible in the highlight reel', () => {
  const world = newRace(['You'], 5),
    tape = new Replay();
  let serial = 0;
  while (world.t < 6.5) {
    const t = world.t,
      mask =
        (t >= 0.28 && t < 0.48 ? KEY.ITEM : 0) |
        (t >= 1.075 && t < 1.44 ? KEY.GRAB : 0) |
        (t > 1.4 && t < 1.9 ? KEY.RIGHT | KEY.DRIFT : 0) |
        (t >= 3 && t < 3.3 ? KEY.HONK : 0);
    advance(world, [mask]);
    const events = world.events.filter((e) => e.n > serial);
    serial = world.serial;
    tape.record(world, events, [0]);
  }
  assert.equal(tape.best.title, 'RETURN TO SENDER!');
  assert.equal(tape.history.filter((e) => e.type === 'pass').length, 3);
  assert.ok(tape.history.some((e) => e.id === 0 && e.type === 'wham' && e.label === 'MOPPED!'));
  assert.ok(tape.history.some((e) => e.id === 0 && e.type === 'smash'));
  const before = sample(tape.best.frames, tape.best.at - 0.04),
    after = sample(tape.best.frames, tape.best.at + 0.06);
  assert.ok(before.rs[0].bird > 0 && after.rs[0].bird === 0 && after.rs[1].bird > 0);
  assert.ok(sample(tape.best.frames, 3.54).rs[0].spill < 0.29);
  assert.ok(tape.best.frames.at(-1).t - tape.best.frames[0].t > 3.16);
});

check('a half-second horn dodge is visible, shared, and expires on both patrols', () => {
  for (const [kind, bill] of [
    ['cleaner', 89],
    ['lift', 220],
  ]) {
    const o = obstacles.find((p) => p.type === kind);
    function approach(distance) {
      const g = lineup(1);
      g.t = 0.12;
      const v = 26.65;
      Object.assign(g.rs[0], {
        s: o.s - distance,
        v,
        x: Math.max(-7.8, Math.min(7.8, objX(o, g.t + distance / v))),
      });
      advance(g, [KEY.HONK]);
      return g;
    }
    const g = approach(12);
    step(g, 20);
    const p = g.rs[0],
      e = g.panics[o.id];
    assert.ok(e && e.type === 'panic' && e.o === o.id && e.id === p.id);
    assert.ok(p.boost && p.dodges === 1 && !p.damage && !p.warn);
    assert.ok(g.events.every((e) => e.type !== 'wham'));
    const wire = JSON.parse(JSON.stringify(snapshot(g, g.serial)));
    assert.equal(wire.events.length, 0);
    assert.equal(objX(o, e.t, e), e.x);
    assert.equal(objX(o, e.t + 0.29, wire.panics[o.id]), e.x + 4.4 * e.dir);
    assert.ok(Math.abs(objX(o, e.t + 0.29, e)) <= edge);
    assert.equal(objX(o, e.t + panicTime + 0.001, e), objX(o, e.t + panicTime + 0.001));
    step(g, 78);
    assert.ok(!g.panics[o.id]);
    assert.equal(p.dodges, 1);
    // Holding the key or mashing again during cooldown does not extend the skill window.
    const early = approach(17);
    step(early, 25);
    step(early, 17, [KEY.HONK]);
    assert.ok(!early.rs[0].dodges);
    assert.equal(early.rs[0].damage, bill);
    assert.ok(early.events.some((e) => e.type === 'wham'));
    const clear = approach(10);
    clear.rs[0].x = kind === 'lift' ? -6 : 6;
    step(clear, 26);
    assert.ok(!clear.rs[0].dodges && !clear.rs[0].damage);
  }
});

check('the player who actually rams another cart gets the collision credit', () => {
  for (let initiator of [0, 1]) {
    const g = lineup();
    const r = g.rs[initiator],
      other = g.rs[1 - initiator];
    r.x = 0;
    r.u = 15;
    other.x = 1.67;
    advance(g);
    assert.equal(r.collisions, 1);
    assert.equal(other.collisions, 0);
    assert.equal(g.events.at(-1).id, r.id);
    const chase = lineup();
    Object.assign(chase.rs[initiator], { s: -2.27, x: 0, v: 33 });
    Object.assign(chase.rs[1 - initiator], { s: 0, x: 0, v: 14 });
    advance(chase);
    assert.equal(chase.rs[initiator].collisions, 1);
    assert.equal(chase.rs[1 - initiator].collisions, 0);
  }
});
check('a single airborne record persists across shorter flights and the finish', () => {
  const g = lineup(1),
    r = g.rs[0];
  r.item = 7;
  advance(g, [KEY.ITEM]);
  step(g, 88);
  assert.ok(r.airtime > 1.16 && r.airtime < 1.25);
  const record = r.airtime;
  Object.assign(r, { y: 0.1, vy: 3, air: 1 });
  step(g, 26);
  assert.equal(r.airtime, record);
});
check(
  'awards survive the network, prioritize friends, credit ties and drop empty categories',
  () => {
    const g = newRace(['P1', 'P2'], 25);
    const [a, b, bot] = g.rs;
    assert.deepEqual(awards(g), []);
    Object.assign(a, { place: 2, done: 62 });
    Object.assign(b, { place: 1, done: 61 });
    Object.assign(bot, {
      place: 3,
      done: 64,
      damage: 3000,
      collisions: 40,
      steals: 99,
      airtime: 6,
      geese: 50,
    });
    assert.deepEqual(
      awards(g).map((x) => x.title),
      ['Employee of the Month'],
    );
    Object.assign(a, { damage: 48, collisions: 1, steals: 3, airtime: 0.95 });
    Object.assign(b, { damage: 89, collisions: 2, steals: 3, airtime: 1.2, geese: 1 });
    const cards = awards(g);
    assert.deepEqual(
      cards.map((x) => x.id),
      [0, 1, 1, 1, 1, 1],
    );
    assert.equal(cards[0].value, '$48');
    assert.ok(cards[2].value.includes('tie'));
    assert.equal(cards[3].value, '1 goose');
    assert.equal(cards[5].value, '$89');
    assert.deepEqual(awards(JSON.parse(JSON.stringify(snapshot(g)))), cards);
    const solo = newRace(['Solo'], 7);
    solo.rs[0].steals = solo.rs[1].steals = 1;
    assert.equal(awards(solo).find((a) => a.title === 'Petty Theft').id, 0);
  },
);

check('a honk, a getaway and an immediate mop crash share one tape in the right order', () => {
  const g = newRace(['You'], 160),
    rp = new Replay();
  let serial = 0;
  while (g.t < 9) {
    const t = g.t;
    advance(g, [
      (t > 1 && t < 1.72 ? 16 : 0) |
        (t > 1.61 && t < 2.14 ? 9 : 0) |
        (t > 5.21 && t < 5.32 ? 64 : 0),
    ]);
    rp.record(
      g,
      g.events.filter((e) => e.n > serial),
      [0],
    );
    serial = g.serial;
  }
  const { title, payoff, setup, at, frames } = rp.best;
  assert.equal(title, 'FORKLIFT FRIGHT!');
  assert.equal(payoff, 'THE MOP DISAGREES.');
  assert.ok(at - setup > 0.65 && at - setup < 0.85);
  assert.ok(frames[0].t < setup - 1.74 && frames.at(-1).t > at + 1.4);
  assert.ok(frames.every((v, i) => i === 0 || v.t > frames[i - 1].t));
});

check('the only finisher can win a trophy and immediately lose it to HR', () => {
  const g = newRace(['Snax', 'Snack Tax', 'Last Place'], 11);
  Object.assign(g.rs[0], { done: 71.22, place: 4, damage: 1356 });
  g.rs[1].damage = 1149;
  g.rs[2].damage = 1060;
  const [employee, liability] = awards(g);
  assert.equal(employee.id, liability.id);
  assert.match(employee.detail, /Only one/);
  assert.match(liability.detail, /trophy back/);
});

check('each route closes and fits the minimap, including the starting grid', () => {
  assert.equal(new Set(courses.map((c) => c.id)).size, 10);
  for (const road of courses) {
    assert.deepEqual(road.at(-3.25), road.at(road.length - 3.25));
    assert.equal(road.obstacles.length, new Set(road.obstacles.map((o) => o.id)).size);
    for (let i = 0; i < road.length; i++) {
      const a = road.at(i);
      assert.ok(Math.abs(a.k) * road.edge < 0.8);
      for (const x of [-road.edge, road.edge])
        assert.ok(road.project(road.at(i, x)).every((v) => v >= 0 && v <= 1));
    }
  }
});

check('blue ice holds lateral speed and drifting recovers steering', () => {
  const slide = (s, mask) => {
    const g = newRace(['Test'], 32, 1, 'frost');
    g.t = 0;
    Object.assign(g.rs[0], { s, x: 0, v: 25, u: 8 });
    advance(g, [mask]);
    return g.rs[0];
  };
  const slick = slide(62, KEY.LEFT);
  assert.equal(slick.ice, true);
  assert.equal(slide(40, KEY.LEFT).ice, false);
  assert.ok(slide(62, KEY.LEFT | KEY.DRIFT).u < slick.u);
});

check('a duck launches a cart into a scoring flip, a timely honk diverts a penguin', () => {
  const encounter = (id, type, honk) => {
    const road = course(id),
      g = newRace(['Trip'], 53, 1, id);
    const o = road.movers.find((o) => o.type === type);
    g.t = 1;
    Object.assign(g.rs[0], { s: o.s - 1.37, x: objX(o, 1 + 1 / 60), v: 27 });
    advance(g, [honk ? KEY.HONK : 0]);
    return g;
  };
  const launch = encounter('pier', 'duck', false);
  assert.ok(launch.rs[0].air && launch.rs[0].vy > 10);
  step(launch, 77, [KEY.DRIFT]);
  assert.ok(launch.rs[0].style && launch.rs[0].boost);
  const scare = encounter('frost', 'penguin', true);
  assert.ok(Object.values(scare.panics).some((e) => e.kind === 'penguin'));
  assert.equal(scare.rs[0].damage, 0);
});

check('concurrent courses finish independently with route-aware snapshots', () => {
  const games = courses.map((c) => newRace(filed(2), 117, c.grid, c.id));
  for (let step = 0; step < 60 * 250 && games.some((g) => !g.end); step++) {
    for (const game of games) advance(game);
  }
  games.forEach((g, i) => {
    assert.equal(snapshot(g).track, courses[i].id);
    assert.ok(g.end && g.end < (g.track === 'warehouse' ? 240 : 110) && g.rs[0].done && g.rs[1].done);
    assert.ok(g.rs.every((r) => Number.isFinite(r.s + r.x + r.v)));
  });
});

check('all driver slots work for players, independent of pet opponents', () => {
  assert.deepEqual(
    characters.map((c) => c.id),
    ['bob', 'steve', ...pets.map((p) => p.id)],
  );
  assert.equal(new Set(characters.map((c) => c.id)).size, characters.length);
  assert.deepEqual(characters.slice(15, 17), [
    { id: 'leena', name: 'Leena' },
    { id: 'olive', name: 'Olive' },
  ]);
  assert.equal(character('__proto__').id, 'bob');
  assert.equal(character(['steve']).id, 'bob');
  for (const { id } of characters) {
    const g = newRace(['You'], 9, 6, 'pier', [id]);
    const expected = newRace(['You'], 9, 6, 'pier');
    assert.equal(g.rs[0].driver, id);
    assert.ok(!g.rs[0].bot && !g.rs[0].pet);
    assert.ok(g.rs.slice(1).every((r) => r.bot && r.pet && r.pet !== id));
    for (let i = 0; i < 430; i++) {
      advance(g);
      advance(expected);
    }
    assert.deepEqual({ ...g.rs[0], driver: 'bob' }, expected.rs[0]);
  }
  const pair = newRace(['P1', 'P2'], 2, 6, 'market', ['steve', 'steve']);
  assert.deepEqual(
    pair.rs.slice(0, 2).map((r) => r.driver),
    ['steve', 'steve'],
  );
  // Both humans occupy consecutive pet slots across the end of the roster.
  const choices = [pets.at(-1).id, 'gravy'];
  const grid = newRace(['P1', 'P2'], pets.length - 1, 6, 'frost', choices);
  assert.deepEqual(
    grid.rs.slice(2).map((r) => r.pet),
    ['brisket', 'maxwell', 'remi', 'moose'],
  );
  const tape = new Replay();
  grid.t = 0;
  for (let i = 0; i < 170; i++) {
    advance(grid);
    tape.record(grid, [], [0, 1]);
  }
  for (const q of [snapshot(grid), ...tape.buffer, ...tape.best.frames]) {
    assert.deepEqual(
      q.rs.slice(0, 2).map((r) => r.driver),
      choices,
    );
  }
});

check('pets occupy only open CPU seats, keep unique names and survive tape playback', () => {
  for (const count of [1, 2, 3, 4, 5, 6, 12]) {
    const g = newRace(filed(count), 41);
    const locals = g.rs.slice(0, count),
      bots = g.rs.slice(count);
    assert.ok(locals.every((r) => !r.pet && !r.bot));
    assert.ok(bots.every((r) => r.bot));
    const roster = bots.filter((r) => r.pet).map((r) => r.pet);
    assert.equal(roster.length, Math.min(pets.length, bots.length));
    assert.equal(new Set(roster).size, roster.length);
    if (bots.length >= pets.length)
      assert.deepEqual(new Set(roster), new Set(pets.map((pet) => pet.id)));
    assert.deepEqual(newRace(filed(count), 41).rs, g.rs);
    const tape = new Replay();
    g.t = 0;
    for (let i = 0; i < 170; i++) {
      advance(g);
      tape.record(g, [], [0]);
    }
    assert.ok(bots.every((r) => r.s > 0));
    for (const q of [snapshot(g), ...tape.buffer, ...tape.best.frames]) {
      assert.deepEqual(
        q.rs.filter((r) => r.pet).map((r) => r.pet),
        roster,
      );
    }
  }
  assert.notEqual(newRace(filed(5), 42).rs[5].pet, newRace(filed(5), 41).rs[5].pet);
  for (const [seed, pet] of pets.entries()) {
    assert.equal(newRace(['You'], seed).rs[1].pet, pet.id);
    assert.equal(newRace(filed(5), seed).rs[5].name, pet.name);
  }
  const collision = newRace(
    ['Gravy', 'gravy 2', 'BRISKET', 'Maxwell', 'remi', 'MR. PEPPER'],
    0,
    12,
  ).rs;
  assert.equal(new Set(collision.map((r) => r.name.toLowerCase())).size, collision.length);
  assert.equal(collision[0].pet, undefined);
  assert.deepEqual(
    collision.slice(6).map((r) => r.pet),
    pets.slice(0, 6).map((p) => p.id),
  );
  assert.deepEqual(
    collision.slice(6).map((r) => r.name),
    ['Gravy 3', 'Brisket 2', 'Maxwell 2', 'Remi 2', 'Moose', 'Mira'],
  );
  assert.equal(newRace(['MR. PEPPER'], 6).rs[1].name, 'Mr. Pepper 2');
});

check(
  'Buddy starts beside the player from his gallery link with his white paw on the right',
  () => {
    for (const random of [0, 0.94, 1 - Number.EPSILON]) {
      const seed = localSeed('buddy', random);
      assert.equal(seed, seed >>> 0);
      const [player, buddy] = newRace(['You'], seed, 12).rs;
      assert.ok(buddy.bot);
      assert.equal(buddy.pet, 'buddy');
      assert.equal(buddy.s, player.s);
      assert.equal(buddy.x, -player.x);
      assert.equal(localSeed('unknown', random), localSeed(undefined, random));
    }
    const a = rig(null, 1, 'buddy');
    const red = (k) =>
      a.limbs.find((l) => l.k === k).hand.children[0].geometry.attributes.color.getX(0);
    assert.ok(red(1) > 0.9 && red(-1) < 0.1);
  },
);

check('every gallery link seats its pet beside you and keeps the field legible', () => {
  for (const { id } of pets) {
    const { rs } = newRace(['You'], localSeed(id, 0.9), pets.length + 1);
    assert.equal(rs[1].pet, id);
    assert.equal(rs[1].s, rs[0].s);
    assert.equal(new Set(rs.slice(1).map((r) => r.pet)).size, pets.length);
    const paint = rs.map((_, i) => tint(i));
    assert.ok(paint.every((c) => /^#[0-9a-f]{6}$/.test(c)));
    assert.equal(new Set(paint).size, rs.length);
  }
});

check('the full pet field races on every course and keeps its identities through checkout', () => {
  const roster = new Set(pets.map((p) => p.id));
  for (const road of courses) {
    const g = newRace(['You'], 4, pets.length + 1, road.id);
    assert.equal(g.rs.length, roster.size + 1);
    assert.equal(g.rs[0].bot, false);
    assert.ok(g.rs.slice(1).every((r) => r.bot));
    for (let i = 0; i < 60 * (road.id === 'warehouse' ? 260 : 130) && !g.end; i++) advance(g);
    assert.ok(g.end && g.rs[0].done);
    const rivals = snapshot(g).rs.slice(1);
    assert.deepEqual(new Set(rivals.map((r) => r.pet)), roster);
    assert.ok(rivals.every((r) => Number.isFinite(r.x + r.s + r.v) && r.s > 0));
  }
});

check('Steve and all pets keep their grip through the countdown and grabs', () => {
  assert.ok(!rig(null, 1).animal);
  assert.ok(!rig(null, 1, 'unknown').animal);
  const models = new Set();
  for (const { id } of characters.slice(1)) {
    const cart = rig(null, 1, id);
    assert.ok(cart.animal);
    const meshes = [];
    cart.head.traverse((node) => {
      if (node.isMesh) {
        const points = node.geometry.attributes.position.array;
        assert.ok(points.every(Number.isFinite));
        meshes.push(points.join(','));
      }
    });
    assert.ok(meshes.length);
    models.add(meshes.join('|'));
    for (const side of [-1, 1]) {
      for (const [t, args] of [
        [-2, { glance: side }],
        [0.96, { reach: 0.4, speed: 0.9, side }],
        [1.3, { speed: 1, spill: 0.32, slam: 0.32 }],
        [2.5, { air: 1, goosed: 2, flail: -1 }],
      ]) {
        pose(cart, t, args);
        cart.root.updateMatrixWorld();
        cart.root.traverse((part) => assert.ok(part.matrixWorld.elements.every(Number.isFinite)));
        const planted = cart.limbs.find((limb) => limb.k !== side);
        assert.deepEqual(planted.hand.position.toArray(), [-side * 0.463, 1.421, 0.543]);
      }
    }
  }
  assert.equal(models.size, characters.length - 1);
});

check('cart frames share only immutable geometry and retain their grid colours', () => {
  const a = rig(null, 1, 'milo'),
    b = rig(null, 1, 'theo'),
    other = rig(null, 3, 'milo');
  assert.notEqual(a.frame, b.frame);
  assert.equal(a.frame.geometry, b.frame.geometry);
  assert.notEqual(a.frame.geometry, other.frame.geometry);
  assert.equal(a.frame.parent, a.lean);
  assert.equal(b.frame.parent, b.lean);
});

check('garage IDs are unique per slot and every special shares a valid driver and look', () => {
  assert.equal(slots.length, cartSlots.length + driverSlots.length);
  for (const slot of slots) {
    const items = catalog[slot];
    assert.ok(
      items.length && items.every(({ name, id }) => name.trim() && /^[\w-]+$/.test(id)),
      slot,
    );
    assert.equal(new Set(items.map((item) => item.id)).size, items.length, slot);
  }
  assert.equal(new Set(specials.map((s) => s.name)).size, specials.length);
  assert.equal(new Set(specials.map((s) => lookHash(s.pet, s.look))).size, specials.length);
  for (const { name, pet, look } of specials) {
    const driver = characters.find((c) => c.id === pet);
    assert.ok(driver && name.trim() && Object.keys(look).length, name);
    assert.deepEqual(readLink(lookHash(pet, look), characters), { driver, look }, name);
  }
});

check('garage links and saves accept only known items in their own slots', () => {
  for (const n of [0, 1 - Number.EPSILON]) {
    const look = randomLook(() => n);
    assert.deepEqual(Object.keys(look), slots);
    assert.deepEqual(readLink(lookHash('steve', look), characters).look, look);
  }
  const junk = Object.assign(Object.create({ hat: 'burger' }), {
    cargo: 'duck',
    wheels: 'laser',
    paint: ['laser'],
    outfit: 42,
    speed: 99,
  });
  assert.deepEqual(cleanLook(junk), { cargo: 'duck' });
  for (const invalid of [null, 42, 'duck', [{ cargo: 'duck' }]])
    assert.deepEqual(cleanLook(invalid), {});
  assert.equal(readLink('#garage/unknown?cargo=duck', characters), undefined);
  const link = '#garage/olive?paint=laser&hat=%3Cb%3E&cargo=duck&speed=99&back=toString';
  assert.deepEqual(readLink(link, characters), {
    driver: character('olive'),
    look: { paint: 'laser', cargo: 'duck' },
  });
});

check('every wearable and cart part produces finite geometry', () => {
  function inspect(model, label) {
    let vertices = 0;
    model.updateMatrixWorld();
    model.traverse((part) => {
      assert.ok(part.matrixWorld.elements.every(Number.isFinite), label);
      if (!part.isMesh) return;
      const { attributes, index } = part.geometry;
      for (const attr of Object.values(attributes))
        assert.ok(attr.array.every(Number.isFinite), label);
      if (index)
        assert.ok(
          index.array.every((n) => n < attributes.position.count),
          label,
        );
      vertices += attributes.position.count;
      part.geometry.dispose();
    });
    assert.ok(vertices > 0, label);
  }
  for (const slot of driverSlots) {
    for (const { id } of catalog[slot]) {
      const part = wardrobeParts({ pet: 'beavis', look: { [slot]: id } })[slot];
      assert.ok(part, slot + '/' + id);
      inspect(part, slot + '/' + id);
    }
  }
  // Cycle slots together to cover every item without constructing the Cartesian product.
  const count = Math.max(...cartSlots.map((key) => catalog[key].length));
  for (let i = 0; i < count; i++) {
    const look = Object.fromEntries(
      cartSlots.map((k) => [k, catalog[k][i % catalog[k].length].id]),
    );
    const frame = makeCart(0, look);
    assert.ok(frame.isMesh && !frame.children.length);
    inspect(frame, JSON.stringify(look));
  }
});

check(
  'a goose borrows only its own cargo or hat slot and returning to stock restores the frame',
  () => {
    const look = {
      cargo: 'duck',
      hat: 'propeller',
      face: 'shades',
      outfit: 'suit',
      back: 'windup',
    };
    const a = rig(null, 0, 'steve', look),
      b = rig(null, 0, 'steve', look);
    const geo = a.frame.geometry,
      count = geo.userData.emptyCount;
    assert.equal(count, cartTemplate(0).geometry.index.count);
    assert.ok(count < geo.index.count);
    for (const goosed of [1, 2, 0]) {
      pose(a, 2 - goosed / 10, { goosed, speed: 1, turn: 0.7 });
      assert.equal(geo.drawRange.count, goosed === 1 ? count : Infinity);
      assert.equal(b.frame.geometry.drawRange.count, Infinity);
      const partial = [];
      a.head.traverse((o) => {
        if (o.isMesh && o.geometry.drawRange.count < o.geometry.index.count)
          partial.push(o.geometry);
      });
      assert.equal(partial.length, goosed === 2 ? 1 : 0);
      if (partial.length) assert.ok(partial[0].drawRange.count > 0, 'glasses stay on');
      a.root.updateMatrixWorld();
      a.root.traverse((part) => assert.ok(part.matrixWorld.elements.every(Number.isFinite)));
    }
    setFrame(a, 1, {});
    assert.equal(a.frame.geometry, cartTemplate(1).geometry);
    releaseRig(a);
    releaseRig(b);
  },
);
