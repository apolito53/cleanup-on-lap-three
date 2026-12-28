// Track coordinates: s is distance round the aisle, x is right of its center.
import { course, courses, L, patrols } from './courses.js';
import { bulkLanes } from './warehouse-route.js';
import { character, petSlots } from './rivals.js';
import { cleanLook } from './looks.js';
export { L };
export const { at, signs, obstacles } = course();
export const gates = obstacles.filter((o) => o.type === 'gift' && o.x === -6).map((o) => o.s);
export const END = L * 3,
  edge = 8,
  dt = 1 / 60;
const { sin, cos, PI, abs, min, max, sign, exp, floor } = Math;
export const mod = (s, length = L) => ((s % length) + length) % length,
  diff = (s, length = L) => mod(s + length / 2, length) - length / 2,
  clamp = (x, l, h) => max(l, min(x, h));
// Index each short section once across all rooms. Include the previous metre for
// contact and the next 32 for bot targeting, wrapping at the actual finish line.
const section = 16, lookAhead = 32;
const sectors = courses.map((road) =>
  Array.from({ length: Math.ceil(road.length / section) }, (_, i) =>
    road.obstacles.filter((o) => {
      const gap = diff(o.s - i * section, road.length);
      return gap >= -1 && gap <= section + lookAhead;
    }),
  ),
);
const nearby = (road, s) => sectors[road.index][floor(mod(s, road.length) / section)];
export const items = [
  'Goose',
  'Wheel lock',
  'Plunger',
  'Extinguisher',
  'Parachute',
  'Magnet',
  'Beehive',
  'Overnight',
];
export const details = [
  'A very personal attack',
  'Give them the bad wheel',
  'Reel in the next cart',
  'Boost. Steering optional.',
  'Slow a rival down',
  'Pull the pack into a pile',
  'Send in the bees',
  'Express air delivery',
];
export const botNames = [
  'Pickle',
  'Greg',
  'Crumbs',
  'Beans',
  'Mrs. Beef',
  'Randy',
  'Tax Fraud',
  'Deli Mike',
  'Waffles',
  'Spork',
  'Mittens',
  'Forklift Phil',
];
export const panicTime = 1.15;
function patrol(o, t) {
  // A chain eight units long sweeps through an arc, with a slower turn at each end.
  if (o.type === 'swing') return 8 * sin(1.17 * sin(t * patrols.swing.rate + o.s));
  const motion = patrols[o.type];
  return motion ? sin(t * (o.rate ?? motion.rate) + o.s) * (o.width ?? motion.width) : o.x;
}
export const swingHeight = (x) => 9.1 - Math.sqrt(max(0, 64 - x * x));
export const overhead = (o, t) => o.type === 'swing' && swingHeight(patrol(o, t)) > 2.65;
// The authoritative event carries the starting point and escape direction.
// Both a replay sample and a late network snapshot can reconstruct the same hop.
export function objX(o, t, panic) {
  const x = patrol(o, t);
  if (!panic || panic.o !== o.id) return x;
  const age = t - panic.t;
  if (age < 0 || age >= panicTime) return x;
  const out = 1 - (1 - min(1, age / 0.19)) ** 3;
  const back = clamp((age - 0.46) / (panicTime - 0.46), 0, 1);
  const side = panic.x + 4.4 * panic.dir * out;
  return side + (x - side) * back * back * (3 - 2 * back);
}
const damp = (a, b, d) => a + (b - a) * (1 - exp(-dt * d));
export function rng(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
// Put players in the middle pair before filling the outer lanes.
const startingLanes = [...bulkLanes].sort((a, b) => abs(a) - abs(b));
export function warehouseSlot(id) {
  const row = floor(id / startingLanes.length),
    col = id % startingLanes.length;
  return { x: startingLanes[col], s: -row * 4.5 - (2 - floor(col / 2)) * 1.2 };
}
// A race owns its equipment for its entire lifetime, including the replay.
// Shallow snapshots can safely share these immutable, validated IDs.
export function raceLook(value) {
  if (!value) return;
  const look = cleanLook(value);
  if (Object.keys(look).length) return Object.freeze(look);
}
export function newRace(
  names = ['You'],
  seed = 31415,
  n,
  track = 'market',
  choices = [],
  looks = [],
) {
  const road = course(track);
  n ??= max(road.grid, names.length);
  const rnd = rng(seed),
    drivers = names.map((_, i) => character(choices[i]).id),
    rivals = petSlots(n - names.length, seed, drivers),
    rs = [];
  const taken = new Set(names.map((name) => name.toLowerCase()));
  for (let id = 0; id < n; id++) {
    const human = id < names.length,
      look = human && raceLook(looks[id]),
      slot = id - names.length,
      pet = rivals[slot],
      row = floor(id / 4),
      col = id % 4;
    let name = names[id];
    if (!human) {
      const base = pet?.name ?? botNames[(slot - rivals.length) % botNames.length];
      name = base;
      for (let suffix = 2; taken.has(name.toLowerCase()); suffix++) name = base + ' ' + suffix;
      taken.add(name.toLowerCase());
    }
    rs.push({
      id,
      name,
      ...(human ? { driver: drivers[id] } : pet && { pet: pet.id }),
      ...(look && { look }),
      bot: !human,
      ...(road.id === 'warehouse'
        ? warehouseSlot(id)
        : { x: [-1.2, 1.2, -4.1, 4.1][col], s: -row * 3.4 - (col > 1 ? 0 : 2.5) }),
      v: 0,
      u: 0,
      y: 0,
      vy: 0,
      turn: 0,
      bank: 0,
      charge: 0,
      boost: 0,
      slam: 3,
      spill: 3,
      reach: 3,
      side: 1,
      flail: 0,
      spin: 0,
      item: id % 8,
      lock: 0,
      bees: 0,
      bird: 0,
      sender: -1,
      chute: 0,
      pull: 0,
      mag: 0,
      rope: -1,
      shot: 0,
      inv: 0,
      draft: 0,
      grab: 0,
      grabCD: 0,
      steals: 0,
      damage: 0,
      collisions: 0,
      geese: 0,
      flight: 0,
      airtime: 0,
      dodges: 0,
      warn: 0,
      rearm: 0,
      wall: 0,
      smash: 0,
      honk: 0,
      honks: 0,
      impact: 0,
      air: 0,
      flip: 0,
      land: 0,
      uses: 0,
      leg: 0,
      done: 0,
      place: 0,
      zip: 0,
      ramp: 0,
      drift: false,
      driftSign: 0,
      aim: 0,
      nextAim: 0,
      grabTarget: -1,
      last: 0,
      bias: rnd(),
      giftCD: 0,
      wrong: 0,
      pass: 0,
      style: 0,
      clouts: 0,
      stunt: false,
    });
  }
  return {
    rs,
    track: road.id,
    t: -3.18,
    seed,
    rand: rnd,
    broken: {},
    panics: {},
    events: [],
    serial: 0,
    finish: [],
    end: 0,
    humans: names.length,
  };
}
export function rank(race) {
  return [...race.rs].sort((a, b) =>
    a.place || b.place ? (a.place || 99) - (b.place || 99) : b.s - a.s,
  );
}
export function send(g, type, r, label = '', score = 0, to = -1, x = r.x, s = r.s) {
  const e = { n: ++g.serial, type, t: g.t, id: r.id, label, score, to, x, s };
  g.events.push(e);
  if (g.events.length > 40) g.events.shift();
  return e;
}
export function near(g, a) {
  let best = null,
    d = 100;
  for (let b of g.rs)
    if (a !== b && !b.done && abs(a.y - b.y) < 1.65) {
      let dx = b.x - a.x,
        ds = b.s - a.s,
        dist = Math.hypot(dx, ds);
      if (dist < d && abs(dx) < 3.65 && abs(ds) < 3.08) {
        best = b;
        d = dist;
      }
    }
  return best;
}
function target(g, a) {
  return g.rs
    .filter((b) => a !== b && !b.done && abs(a.s - b.s) < 43)
    .sort(
      (b, c) =>
        Math.abs(b.s - a.s) * (b.s >= a.s ? 1 : 2.5) - Math.abs(c.s - a.s) * (c.s >= a.s ? 1 : 2.5),
    )[0];
}
// A new bump should never replay the spin from an earlier collision.
function jolt(r, spin = 0) {
  r.slam = 0;
  r.spin = spin;
}
function smack(r, loss, kick, spin = 0.0) {
  if (r.done || r.inv > 0.13) return;
  if (spin) r.spill = 0;
  jolt(r, spin);
  r.impact = 0.47;
  r.inv = 0.8;
  r.u = clamp(r.u + kick, -18, 18);
  r.v = max(6, r.v * loss);
  r.boost *= 0.45;
  if (spin && !r.air) {
    r.vy = 4.65;
    r.y = 0.015;
  }
}
function use(g, r) {
  let it = r.item;
  if (it < 0) return;
  let b = target(g, r),
    D = b ? sign(b.x - r.x) || 1 : 1;
  const fallback = !b && ![3, 5, 7].includes(it);
  if (fallback) it = 3;
  r.item = -1;
  r.uses++;
  switch (it) {
    case 0:
      r.geese++;
      b.bird = 3.25;
      b.sender = r.id;
      jolt(b);
      b.honk = b.pass = 0.52;
      send(g, 'goose', r, 'GOOSE DELIVERY!', 9, b.id);
      break;
    case 1:
      b.lock = 3.4;
      send(g, 'lock', r, 'THAT ONE WHEEL', 7, b.id);
      break;
    case 2:
      if (b.s >= r.s) {
        r.rope = b.id;
        r.pull = 0.84;
        r.boost = 1.45;
        b.v *= 0.73;
        jolt(b);
      } else {
        r.boost = 1.2;
        b.u = -D * 14;
        b.v *= 0.81;
        jolt(b);
        b.rope = r.id;
        b.pull = 0.45;
      }
      send(g, 'plunger', r, 'SUCTION CUP!', 7, b.id);
      break;
    case 3:
      r.boost = 2.03;
      r.wrong = 1.65;
      send(g, 'boost', r, fallback ? 'NO TARGET? TURBO!' : 'NO BRAKES!', 4);
      break;
    case 4:
      b.chute = 2.65;
      send(g, 'chute', r, 'SPECIAL DELIVERY', 8, b.id);
      break;
    case 5:
      r.mag = 2.4;
      r.boost = 0.82;
      send(g, 'magnet', r, 'GROUP HUG!', 7);
      break;
    case 6:
      b.bees = 3.15;
      send(g, 'bees', r, 'UNBEELIEVABLE', 7, b.id);
      break;
    case 7:
      r.y = max(r.y, 0.01);
      r.vy = 12;
      r.air = 1;
      r.shot = 1.29;
      r.boost = 1.88;
      r.stunt = true;
      r.flip = 0.001;
      send(g, 'boost', r, 'NEXT-DAY SHIPPING', 8);
      break;
  }
}
function grab(g, r) {
  r.grab = 0;
  r.reach = 0;
  r.grabCD = 1.26;
  let b = near(g, r);
  r.side = b ? sign(b.x - r.x) || 1 : sign(r.turn) || 1;
  r.grabTarget = b ? b.id : -1;
}
function snatch(g, r) {
  let b = g.rs[r.grabTarget];
  if (!b || b.done || abs(r.s - b.s) > 5.3 || abs(r.x - b.x) > 4.5 || abs(r.y - b.y) > 2.2) {
    send(g, 'miss', r, 'AIRBALL', 0);
    return;
  }
  let had = b.item !== -1;
  if (had) {
    [r.item, b.item] = [b.item, r.item];
    r.steals++;
  }
  let way = sign(b.x - r.x) || r.side;
  b.inv = 0;
  smack(b, 0.86, way * 14.9, way);
  b.clouts++;
  r.u -= way * 3.2;
  r.boost = max(0.52, r.boost);
  send(
    g,
    'grab',
    r,
    had ? 'YOINK! ' + items[r.item].toUpperCase() : 'CLEANUP!',
    10,
    b.id,
    b.x,
    b.s,
  );
}
export const KEY = { LEFT: 1, RIGHT: 2, BRAKE: 4, DRIFT: 8, GRAB: 16, ITEM: 32, HONK: 64 };
function botInput(g, r, road) {
  let mask = 0,
    b = near(g, r);
  if (g.t > r.nextAim) {
    r.nextAim = g.t + 0.42 + g.rand() * 0.74;
    // Keep a cart's margin at either wall while using the extra passing lanes.
    const limit = road.edge - 1.35,
      spread = 9 * (road.edge / edge);
    let o;
    for (const candidate of nearby(road, r.s)) {
      const ahead = mod(candidate.s - r.s, road.length);
      if (ahead <= 6 || ahead >= lookAhead || g.broken[candidate.id]) continue;
      if (!['ramp', 'zip', 'gift'].includes(candidate.type)) continue;
      if (!o || abs(candidate.x - r.x) < abs(o.x - r.x)) o = candidate;
    }
    r.aim = clamp(
      b && r.grabCD < 0.25 && g.rand() < 0.4
        ? b.x + (b.x > r.x ? -1.72 : 1.72)
        : o && g.rand() < 0.48
          ? o.x
          : r.x * 0.45 + (g.rand() - 0.5) * spread,
      -limit,
      limit,
    );
  }
  let dx = r.aim - r.x - r.u * 0.15;
  mask |= abs(dx) < 0.44 ? 0 : dx > 0 ? 2 : 1;
  if (g.t > 1.18 && b && r.grabCD <= 0 && g.rand() < (b.bot ? 0.022 : 0.011)) mask |= 16;
  if (g.t > 1.7 && r.item !== -1 && g.rand() < 0.0048) mask |= 32;
  if ((r.bird && g.rand() < 0.006) || g.rand() < 0.00026) mask |= 64;
  if (abs(road.at(r.s + 3).k) > 0.018 && r.bias > 0.33 && abs(dx) > 0.25) mask |= 8;
  return mask;
}
const timers = [
  'boost',
  'lock',
  'bees',
  'bird',
  'chute',
  'mag',
  'pull',
  'shot',
  'inv',
  'grab',
  'grabCD',
  'wall',
  'honk',
  'warn',
  'rearm',
  'impact',
  'zip',
  'ramp',
  'giftCD',
  'wrong',
  'land',
  'pass',
];
// A horn saves the whole pack only when its driver is on a collision course.
// Lead the impact by up to 220 ms so the hop is visible before the cart passes.
function scatter(g, r, o, gap, speed, edge) {
  if (r.warn <= 1e-9 || r.inv || gap < -0.42) return false;
  const eta = max(0, gap - 1.13) / max(1, speed);
  if (eta > 0.22 || eta >= r.warn) return false;
  if (overhead(o, g.t + eta)) return false;
  const x = patrol(o, g.t);
  const forecast = clamp(r.x + r.u * eta, -edge, edge);
  if (abs(forecast - patrol(o, g.t + eta)) > o.r) return false;
  let dir = sign(x - r.x) || 1;
  // The swing's chains cannot reach the outermost lanes, even in a panic.
  const limit = o.type === 'swing' ? patrols.swing.width : edge;
  if (abs(x + dir * 4.4) > limit) dir *= -1;
  r.warn = 0;
  r.dodges++;
  r.boost = max(0.84, r.boost);
  const label = patrols[o.type].panic;
  const e = send(g, 'panic', r, label, 10, -1, x, o.s);
  e.kind = o.type;
  e.o = o.id;
  e.dir = dir;
  g.panics[o.id] = e;
  return true;
}
function fly(g, r, gravity = 19.8) {
  if (r.air && !r.done) {
    r.flight++;
    r.airtime = max(r.airtime, r.flight * dt);
  }
  if (r.air || r.y > 0) {
    r.vy -= gravity * dt;
    r.y += r.vy * dt;
    if (r.stunt) {
      // A last-second trick should complete before the wheels plant.
      const left = (r.vy + Math.sqrt(max(0, r.vy * r.vy + 2 * gravity * r.y))) / gravity;
      r.flip = min(1, r.flip + dt * max(1 / 0.69, (1 - r.flip) / max(dt, left)));
    }
    if (r.y <= 0) {
      if (!r.done && r.stunt && r.flip > 0.81) {
        r.boost = max(r.boost, 1.01);
        r.style++;
        send(g, 'land', r, 'STUCK IT!', 5);
      }
      r.y = 0;
      r.vy = 0;
      r.air = 0;
      r.flight = 0;
      r.flip = 0;
      r.land = 0.34;
      r.stunt = false;
    }
  }
}
// A bump can push a cart forward across a gate, or back over a gate it just
// reached. Remember each intermediate crossing once, including in replays.
function checkGate(g, r, road) {
  const leg = floor(r.s / road.split);
  if (leg <= r.leg || leg >= 3) return;
  r.leg = leg;
  const label = road.tour ? road.zones[leg].toUpperCase() : leg === 1 ? 'LAP 2' : 'FINAL LAP!';
  send(g, 'lap', r, label, 4);
}
function drive(g, r, road, input, leader, strength = 1) {
  const { length, edge, end } = road,
    old = r.s;
  r.spill += dt;
  for (let k of timers) r[k] = max(0, r[k] - dt);
  if (r.done) {
    fly(g, r, road.gravity);
    r.drift = false;
    r.charge = r.draft = 0;
    r.v = damp(r.v, 0, 3);
    r.s += dt * r.v;
    r.u *= 0.92;
    r.turn *= 0.93;
    r.bank *= 0.91;
    r.slam += dt;
    r.reach += dt;
    return;
  }
  let press = input & ~r.last;
  r.last = input;
  let f = road.at(r.s),
    turn = ((input & KEY.RIGHT ? 1 : 0) - (input & KEY.LEFT ? 1 : 0)) * strength,
    drift = !!(input & 8);
  if (press & 64 && r.honk <= 0) {
    r.honk = 0.38;
    r.honks++;
    const sender = g.rs[r.sender];
    // Ping-pong the bird back to its owner while they are within earshot.
    let b = sender && !sender.done && abs(r.s - sender.s) < 43 ? sender : target(g, r);
    if (r.bird > 0 && b && r.pass <= 0) {
      r.bird = 0;
      r.sender = -1;
      b.bird = 2.74;
      b.sender = r.id;
      b.pass = 0.52;
      jolt(b);
      send(g, 'pass', r, b === sender ? 'RETURN TO SENDER!' : 'PASS THE GOOSE!', 11, b.id);
    } else if (r.bird && !r.pass && !b) {
      r.bird = 0;
      r.sender = -1;
      send(g, 'honk', r, 'SHOO!', 5);
    } else {
      // Goose returns use the horn themselves. Repeated beeps still make noise,
      // but the machines need a moment to forget what scared them.
      if (!r.rearm) {
        r.warn = 0.5;
        r.rearm = 1.25;
      }
      send(g, 'honk', r, 'HONK!', 2);
    }
  }
  if (press & 32) use(g, r);
  if (press & 16) r.grab = 0.29;
  if ((r.grab > 0 || (input & 16 && near(g, r))) && !r.grabCD) grab(g, r);
  if (r.reach < 0.35 && r.reach + dt >= 0.35) snatch(g, r);
  r.reach += dt;
  r.slam += dt;
  if (r.air && (press & 24 || drift) && !r.stunt && r.vy > 1) {
    r.stunt = true;
    r.flip = 0.001;
    send(g, 'trick', r, 'HANDLEBARS OPTIONAL', 5);
  }
  if (!r.air && drift && (turn || r.charge > 0) && r.v > 8) {
    if (turn && !r.drift) r.driftSign = sign(turn);
    r.charge = min(1.55, r.charge + dt * (turn ? 1.48 : 0.71));
    r.drift = true;
  } else if (r.drift) {
    if (r.charge > 0.37) {
      r.boost = max(r.boost, 0.29 + 0.65 * r.charge);
      send(g, 'boost', r, r.charge > 1.26 ? 'TURBO DRIFT!' : 'DRIFT!', 3);
    }
    r.drift = false;
    r.charge = 0;
  }
  let draft = g.rs.some(
    (b) => b !== r && !b.done && b.s - r.s > 1.8 && b.s - r.s < 10 && abs(b.x - r.x) < 1.62,
  );
  r.draft = damp(r.draft, draft ? 1 : 0, 4.5);
  let gap = max(0, leader - r.s);
  const extra = min(4, gap * 0.13),
    fast = (r.bot ? 24.2 + r.bias * 1.45 : 26.65) + extra;
  let top = fast + 13.4 * min(1, r.boost * 3) + r.draft * 3.96;
  if (road.slides) top += max(-3.5, -f.dy * 38);
  if (r.bot && g.pace != null) {
    // Recover a runaway pack on the long straights. Fade the assist by the finish.
    const behind = g.pace - r.s;
    top -= clamp((-behind - 5) * 0.14, 0, 6);
    top += clamp((behind - 5) * 0.31, 0, 10.2) * clamp((end - g.pace) / 105, 0, 1);
  }
  if (r.pull) {
    let b = g.rs[r.rope];
    if (b) {
      top += clamp((b.s - r.s) * 1.22, 0, 15);
      r.u += clamp(b.x - r.x, -3, 3) * dt * 8;
    }
  }
  if (r.shot) top += 9;
  if (r.lock) top *= 0.89;
  if (r.chute) top *= 0.65;
  if (r.bees) top *= 0.92;
  if (r.bird) top *= 0.87;
  if (input & 4) top *= 0.38;
  r.v = damp(r.v, top, input & 4 ? 5 : r.boost ? 4.2 : r.v < 12 ? 1.95 : 1.39);
  r.turn = damp(r.turn, turn, 10);
  let jitter =
    (r.lock ? sin(g.t * 13) * 6 : 0) +
    (r.bees ? sin(g.t * 9) * 3.9 : 0) +
    (r.bird ? sin(g.t * 6) * 4.8 : 0) +
    (r.wrong ? sin(g.t * 9.3) * 4.3 : 0);
  // Frost lanes keep lateral momentum. Holding a drift cuts into the ice.
  const here = mod(r.s, length);
  const ice = !r.air && road.ice?.some(([start, end]) => here >= start && here < end);
  if (ice && !r.ice) send(g, 'ice', r, 'ICE! DRIFT TO GRIP', 2);
  if (road.ice) r.ice = !!ice;
  let targetV =
    turn * (r.air ? 8.3 : r.drift ? 11.82 : 11) +
    jitter -
    clamp(f.k * r.v * r.v * (r.drift ? 0.071 : ice ? 0.22 : 0.139), -5.2, 5.2);
  r.u = damp(r.u, targetV, r.air ? 3.8 : r.drift ? 5.7 : r.impact ? 2.26 : ice ? 1.48 : 8.1);
  r.bank = damp(r.bank, clamp(r.u / 12 + f.k * 10, -1, 1), 7);
  r.x += dt * r.u;
  if (abs(r.x) > edge) {
    let w = sign(r.x);
    r.x = edge * w;
    if (abs(r.u) > 5.8 && !r.wall) {
      r.v *= 0.78;
      jolt(r);
      r.wall = 0.67;
      r.impact = 0.23;
      r.damage += 17;
      send(g, 'wall', r, road.wall, 3);
    }
    r.u = -w * max(3, abs(r.u) * 0.66);
  }
  const travel = (dt * r.v) / clamp(1 - f.k * r.x, 0.82, 1.2);
  r.s += travel;
  fly(g, r, road.gravity);
  if (!r.air && r.y < 0.65) {
    // Only a honk can interact with objects beyond the contact distance.
    const range = 1.13 + (r.warn ? 0.22 * max(1, travel / dt) : 0);
    for (const o of range <= lookAhead ? nearby(road, r.s) : road.obstacles) {
      const gap = diff(o.s - r.s, length);
      if (gap < -0.42 || gap > range) continue;
      if (patrols[o.type]) {
        if (g.panics[o.id] || scatter(g, r, o, gap, travel / dt, edge)) continue;
      }
      const x = objX(o, g.t);
      if (
        overhead(o, g.t) ||
        g.broken[o.id] ||
        abs(r.x - x) > o.r ||
        gap > (o.type === 'ramp' ? 0.45 : 1.13)
      )
        continue;
      if (o.type === 'gift' && !r.giftCD && r.item < 0) {
        r.item = floor(g.rand() * 8);
        r.giftCD = 0.42;
        send(g, 'gift', r, items[r.item].toUpperCase(), 1);
      } else if (o.type === 'zip' && !r.zip) {
        r.boost = max(1.12, r.boost);
        r.zip = 0.61;
        send(g, 'boost', r, 'EXPRESS LANE!', 3);
      } else if (o.type === 'ramp' && !r.ramp) {
        r.vy = 9.32;
        r.y = 0.61;
        r.air = 1;
        r.ramp = 1.14;
        r.boost = max(r.boost, 0.59);
        send(g, 'jump', r, 'LIFTOFF!', 4);
      } else if (o.type === 'stack') {
        g.broken[o.id] = true;
        r.smash++;
        r.damage += 48;
        jolt(r);
        if (r.v > 20) r.spill = 0;
        if (!r.boost) r.v *= 0.815;
        send(g, 'smash', r, road.smash, 8, -1, o.x, o.s);
      } else if (patrols[o.type] && !r.inv) {
        const d = sign(r.x - x) || 1;
        if (o.type === 'duck' || o.type === 'jelly' || o.type === 'puffer') {
          // Bounce off these obstacles with enough airtime to chain a flip.
          r.air = 1;
          r.inv = 0.45;
          r.vy = 11.45;
          r.y = 0.27;
          r.u = d * 5.5;
          r.boost = max(0.42, r.boost);
          r.damage += 53;
          jolt(r);
        } else {
          r.damage += o.type === 'lift' ? 220 : 89;
          smack(r, o.type === 'penguin' ? 0.72 : 0.569, 14 * d, d);
        }
        const hit = send(g, 'wham', r, patrols[o.type].hit, 9, -1, x, o.s);
        hit.kind = o.type;
        hit.o = o.id;
      }
    }
  }
  if (r.s >= end) {
    r.done = g.t - dt * clamp((r.s - end) / max(0.001, r.s - old), 0, 1);
    g.finish.push(r.id);
    r.place = g.finish.length;
    send(g, 'finish', r, 'CHECKED OUT!', 6);
  } else checkGate(g, r, road);
}
export function advance(g, masks = [], strengths) {
  if (g.end) return;
  g.t += dt;
  if (g.t < 0) return;
  for (const id in g.panics) {
    if (g.t - g.panics[id].t >= panicTime) delete g.panics[id];
  }
  const road = course(g.track),
    { edge } = road,
    first = max(...g.rs.filter((r) => !r.done).map((r) => r.s));
  let crossings = g.finish.length;
  const players = g.rs.filter((r) => !r.bot && !r.done);
  g.pace = players.length ? max(...players.map((r) => r.s)) : null;
  for (const r of g.rs) {
    if (r.bot) drive(g, r, road, botInput(g, r, road), first);
    else drive(g, r, road, masks[r.id] || 0, first, strengths?.[r.id]);
  }
  if (g.finish.length > crossings + 1) {
    const sorted = g.finish.splice(crossings).sort((a, b) => g.rs[a].done - g.rs[b].done);
    for (let i of sorted) g.rs[i].place = g.finish.push(i);
  }
  for (let a of g.rs)
    for (let b of g.rs) {
      if (a === b || a.done || b.done) continue;
      let x = b.x - a.x,
        s = b.s - a.s;
      if (a.mag && Math.hypot(x, s) < 21) {
        b.u -= clamp(x, -3, 3) * dt * 11;
        b.v -= clamp(s, -6, 6) * dt * 2.95;
      }
      if (a.id >= b.id || abs(a.y - b.y) > 1.29 || abs(x) > 1.63 || abs(s) > 2.11) continue;
      let dx = 1.63 - abs(x),
        ds = 2.11 - abs(s);
      if (dx < ds) {
        let dir = sign(x) || 1,
          imp = (a.u - b.u) * dir;
        // Credit the cart moving into the other one fastest, regardless of slot.
        const initiator = a.u * dir >= -b.u * dir ? a : b;
        a.x = clamp(a.x - dir * dx * 0.5, -edge, edge);
        b.x = clamp(b.x + dir * dx * 0.5, -edge, edge);
        if (imp > 0) {
          a.u -= dir * imp * 0.73;
          b.u += dir * imp * 0.73;
        }
        if (imp > 10 && !a.impact && !b.impact) {
          a.impact = b.impact = 0.18;
          jolt(a);
          jolt(b);
          initiator.collisions++;
          send(g, 'bump', initiator, 'BUMP!', 4, initiator === a ? b.id : a.id);
        }
      } else {
        let [rear, front] = s >= 0 ? [a, b] : [b, a],
          hit = rear.v - front.v;
        rear.s -= ds * 0.82;
        front.s += ds * 0.18;
        checkGate(g, front, road);
        if (hit > 0) {
          rear.v -= hit * 0.49;
          front.v += hit * 0.53;
        }
        if (hit > 6 && !front.inv) {
          jolt(front);
          jolt(rear);
          front.u += (sign(front.x - rear.x) || 1) * 8;
          front.inv = 0.36;
          rear.collisions++;
          send(g, 'bump', rear, 'EXPRESS CHECKOUT!', 6, front.id);
        }
      }
    }
  const humans = g.rs.filter((r) => !r.bot),
    timeScale = road.split / L;
  if (
    g.finish.length === g.rs.length ||
    (humans.length &&
      humans.every((r) => r.done) &&
      g.t - max(...humans.map((r) => r.done)) > 1.18) ||
    g.t > 170 * timeScale ||
    (g.finish.length && g.t - g.rs[g.finish[0]].done > 30 * timeScale)
  )
    g.end = g.t;
}
export function snapshot(g, from = 0) {
  return {
    track: g.track,
    t: g.t,
    rs: g.rs.map((r) => ({ ...r })),
    events: g.events.filter((e) => e.n > from),
    serial: g.serial,
    broken: { ...g.broken },
    panics: { ...g.panics },
    end: g.end,
  };
}
