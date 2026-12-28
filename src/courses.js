// Courses share distance units and cart handling. Their
// geometry and hazards are read-only during play so concurrent rooms can race different routes.
import { CatmullRomCurve3, Vector3 } from 'three';
import { warehouse, bulkLayout, bulkLanes } from './warehouse-route.js';
import { trips, tripDefinition, tripPatrols } from './trips.js';
export const L = 648;
const { floor } = Math;
function spline(points, length, slides) {
  const curve = new CatmullRomCurve3(
    points.map((p) => new Vector3(...p)),
    true,
  );
  curve.arcLengthDivisions = Math.max(1600, length * 2);
  const scale = length / curve.getLength();
  const path = Array.from({ length: length + 1 }, (_, i) => {
    let p = curve.getPointAt(i / length).multiplyScalar(scale),
      d = curve.getTangentAt(i / length);
    // The whole playground lane climbs and dives. Sample the same smooth
    // profile for the carts, track mesh, rails, camera and height-dependent speed.
    if (slides) for (const [start, end, height] of slides) {
      if (i < start || i > end) continue;
      const t = (i-start)/(end-start);
      p.y += height * (1-Math.cos(2*Math.PI*t)) / 2;
      d.y = height*Math.PI*Math.sin(2*Math.PI*t)/(end-start);
    }
    return { x: p.x, y: p.y, z: p.z, u: -d.z, v: d.x, dy: d.y };
  });
  for (let i = 0; i <= length; i++) {
    const a = path[(i + length - 2) % length],
      b = path[(i + 2) % length];
    path[i].k = (b.v * a.u - a.v * b.u) * 0.25;
  }
  return function at(s, x = 0, h = 0) {
    s = ((s % length) + length) % length;
    const j = floor(s),
      f = s - j,
      a = path[j],
      b = path[j + 1],
      u = a.u + (b.u - a.u) * f,
      v = a.v + (b.v - a.v) * f;
    return {
      x: a.x + (b.x - a.x) * f + u * x,
      y: a.y + (b.y - a.y) * f + h,
      z: a.z + (b.z - a.z) * f + v * x,
      yaw: -Math.atan2(v, u),
      dy: a.dy + (b.dy - a.dy) * f,
      k: a.k + (b.k - a.k) * f,
    };
  };
}
const marketRoute = [
  [0, 0, 0],
  [0, 0, -48],
  [20, 1, -83],
  [75, 2, -89],
  [115, 3, -116],
  [157, 3, -111],
  [176, 1, -83],
  [166, 0, -54],
  [112, 0, -34],
  [101, 0, 0],
  [136, 0, 45],
  [125, 1, 79],
  [89, 4, 81],
  [46, 2, 57],
  [9, 0, 43],
];
const signs = [
  [0, 'CHECKOUT', 0],
  [84, 'PRODUCE', 1],
  [165, 'BAKERY', 2],
  [248, 'FROZEN FOODS', 3],
  [324, 'BULK DEALS', 4],
  [405, 'PET SUPPLIES', 5],
  [490, 'DAIRY', 3],
  [569, 'LAST CHANCE', 2],
];
const gates = [26, 112, 204, 287, 369, 456, 543, 616];
const obstacles = [];
function add(s, x, type, r) {
  obstacles.push({ s, x, type, r, id: obstacles.length });
}
gates.forEach((s) => [-6, -2, 2, 6].forEach((x) => add(s, x, 'gift', 1.57)));
for (let [s, x] of [
  [57, 3.5],
  [139, -3.8],
  [234, 4],
  [307, -1],
  [394, 4.8],
  [505, -3],
  [589, 3.2],
])
  add(s, x, 'ramp', 2.08);
for (let [s, x] of [
  [45, -3],
  [92, 6],
  [172, -2],
  [255, -5],
  [346, 4],
  [425, -4.5],
  [475, 5.9],
  [536, 3],
  [605, -5],
])
  add(s, x, 'zip', 1.88);
for (let [s, x] of [
  [52, -6],
  [69, -1],
  [100, 3],
  [128, -0.1],
  [151, 5],
  [188, -5],
  [221, -3],
  [279, 5.3],
  [310, 5],
  [340, -4],
  [359, 1],
  [414, -4],
  [447, 4],
  [487, -5.5],
  [515, 3],
  [564, -2],
  [603, 0.4],
  [633, 6],
])
  add(s, x, 'stack', 1.64);
for (let s of [80, 183, 266, 378, 552]) add(s, 0, 'cleaner', 1.56);
for (let s of [158, 330, 480, 624]) add(s, 0, 'lift', 2);

// Each moving prop has one deterministic patrol for physics, HUD and replay.
export const patrols = {
  ...tripPatrols,
  cleaner: {
    rate: 1.49,
    width: 6.8,
    radius: 1.56,
    panic: 'MOP IN RETREAT!',
    hit: 'MOPPED!',
    payoff: 'THE MOP DISAGREES.',
  },
  lift: {
    rate: 0.87,
    width: 8.2,
    radius: 2,
    panic: 'FORKLIFT FRIGHT!',
    hit: 'FORKLIFT CERTIFIED',
    payoff: 'MEET THE FORKLIFT.',
  },
  penguin: {
    rate: 1.64,
    width: 7.6,
    radius: 1.65,
    panic: 'FLIGHT SCHOOL!',
    hit: 'BELLY FLOPPED!',
    payoff: 'THE SECOND ONE DIDN’T.',
  },
  crab: {
    rate: 1.36,
    width: 7.1,
    radius: 1.76,
    panic: 'SHELL SHOCK!',
    hit: 'CLAWS FOR CONCERN!',
    payoff: 'CLAWS FOR CONCERN.',
  },
  duck: {
    rate: 0.97,
    width: 7.9,
    radius: 2.19,
    panic: 'DUCK AND COVER!',
    hit: 'DUCK, DUCK, ORBIT!',
    payoff: 'MEET THE LAUNCH DUCK.',
  },
};
function layout(rows, lanes = [-6, -2, 2, 6]) {
  const result = [];
  for (const [type, positions] of Object.entries(rows)) {
    const r = patrols[type]?.radius ?? { gift: 1.57, ramp: 2.08, zip: 1.88, stack: 1.64 }[type];
    for (const pos of positions) {
      const [s, x] = Array.isArray(pos) ? pos : [pos, 0];
      for (const lane of type === 'gift' ? lanes : [x])
        result.push({ s, x: lane, type, r, id: result.length });
    }
  }
  return result;
}
const definitions = [
  {
    id: 'market',
    name: 'Wholesale Warfare',
    accent: '#ffcc22',
    tag: 'Supermarket',
    tip: 'Honk to scare the forklifts. Steal a rival’s groceries on your way out.',
    points: marketRoute,
    signs,
    obstacles,
    smash: 'PRICE DROP!',
    wall: 'SHELF LIFE!',
  },
  {
    id: 'frost',
    name: 'Freezer Burn',
    accent: '#6ef5ff',
    tag: 'Ice run',
    tip: 'Drift to grip the blue ice. Honk to teach a penguin how to fly.',
    points: [
      [0, 2, 0],
      [0, 2, -42],
      [-27, 6, -81],
      [-17, 11, -119],
      [25, 14, -128],
      [64, 8, -91],
      [96, 1, -99],
      [123, 1, -147],
      [165, 5, -149],
      [188, 9, -109],
      [175, 10, -55],
      [141, 6, -9],
      [90, 1, 31],
      [47, 2, 55],
      [11, 2, 42],
    ],
    signs: [
      [0, 'COLD STORAGE', 3],
      [72, 'MIND THE ICE', 5],
      [166, 'FISH STICKS', 3],
      [250, 'SLUSH FUND', 4],
      [338, 'FLIGHT SCHOOL', 2],
      [442, 'SNOW REFUNDS', 5],
      [548, 'THIN ICE', 3],
    ],
    ice: [
      [59, 102],
      [186, 231],
      [284, 340],
      [412, 466],
      [546, 605],
    ],
    obstacles: layout({
      gift: [24, 111, 195, 269, 367, 441, 526, 616],
      ramp: [
        [48, -4.5],
        [151, 4],
        [258, -2],
        [325, 4],
        [398, -4],
        [492, 2.5],
        [581, -3],
      ],
      zip: [
        [42, 3.4],
        [82, -3.6],
        [127, 5],
        [206, -4],
        [245, 4],
        [294, -4.5],
        [354, 2],
        [432, -5],
        [465, 3.5],
        [514, -4],
        [565, 4],
        [607, -5.4],
      ],
      stack: [
        [56, -0.3],
        [88, 4.3],
        [102, -5],
        [140, 2.2],
        [176, -3.6],
        [193, 5],
        [233, 0.3],
        [264, 4],
        [303, 2],
        [345, -4.7],
        [385, -1.2],
        [427, 2.5],
        [480, -2],
        [498, 5.4],
        [545, -4],
        [574, 0.2],
        [604, 5.6],
        [632, -3.2],
      ],
      penguin: [71, 121, 161, 179, 222, 283, 311, 361, 382, 438, 456, 513, 558, 594, 626],
    }),
    smash: 'FLASH FROZEN!',
    wall: 'BRAIN FREEZE!',
  },
  {
    id: 'pier',
    name: 'Pier Pressure',
    accent: '#ff9268',
    tag: 'Boardwalk',
    tip: 'Hit a rubber duck to get launched. Hold drift in the air to flip for a boost.',
    points: [
      [0, 0, 0],
      [0, 0, -60],
      [24, 2, -96],
      [78, 5, -104],
      [154, 1, -101],
      [207, 1, -112],
      [239, 3, -81],
      [228, 6, -40],
      [185, 2, -26],
      [121, 1, -48],
      [89, 4, -26],
      [92, 7, 28],
      [61, 3, 57],
      [15, 0, 44],
    ],
    signs: [
      [0, 'PIER PRESSURE', 4],
      [84, 'SPLASH ZONE', 3],
      [179, 'FUNNEL CAKES', 2],
      [277, 'DUCK RENTAL', 4],
      [374, 'THE BIG DIP', 5],
      [476, 'FREE CRABS', 0],
      [564, 'NO DIVING', 3],
    ],
    obstacles: layout({
      gift: [25, 104, 188, 268, 347, 427, 516, 608],
      ramp: [
        [61, 4.8],
        [135, -4.5],
        [214, 3.8],
        [306, -5],
        [375, 4],
        [460, -4],
        [549, 3.8],
        [600, -4],
      ],
      zip: [
        [41, -4],
        [97, 5.9],
        [127, 2.4],
        [166, -4.5],
        [202, -4],
        [247, 4.5],
        [287, -3],
        [342, 4],
        [410, -5],
        [449, 3],
        [488, -4],
        [535, -2],
        [586, 5],
        [632, 2],
      ],
      stack: [
        [50, 3],
        [94, -4],
        [119, 0.5],
        [154, 4],
        [182, 5],
        [208, 0.2],
        [231, -4],
        [256, -0.6],
        [291, 4],
        [336, -3.5],
        [364, -4],
        [404, 1],
        [447, -5],
        [474, 5],
        [499, 1.8],
        [540, 4.4],
        [574, 0.4],
        [619, -5.6],
      ],
      crab: [80, 142, 221, 261, 332, 383, 434, 506, 591],
      duck: [54, 159, 240, 298, 391, 476, 562, 626],
    }),
    smash: 'SOFT SERVED!',
    wall: 'BOARD MEETING!',
  },
  {
    ...warehouse,
    obstacles: layout(bulkLayout, bulkLanes).map((o) => {
      if (o.type === 'lift') return { ...o, width: 13.5, rate: 0.67 };
      if (o.type === 'cleaner') return { ...o, width: 12.8, rate: 0.99 };
      return o;
    }),
  },
  ...trips.map((trip,i)=>tripDefinition(trip,i,layout)),
];
export const courses = definitions.map(({ points, ...data }, i) => {
  const { length = L, edge = 8, grid = 6 } = data;
  const at = spline(points, length, data.slides);
  const samples = Math.max(160, Math.ceil(length / 5));
  const path = Array.from({ length: samples }, (_, j) => at((j * length) / samples));
  const xs = path.map((p) => p.x),
    zs = path.map((p) => p.z);
  const loX = Math.min(...xs) - (edge + 2),
    loZ = Math.min(...zs) - (edge + 2);
  const width = Math.max(...xs) - loX + edge + 2,
    height = Math.max(...zs) - loZ + edge + 2;
  const project = (p) => [(p.x - loX) / width, (p.z - loZ) / height];
  return {
    ...data,
    index: i,
    edge,
    grid,
    length,
    end: data.tour ? length : 3 * length,
    split: data.tour ? length / 3 : length,
    at,
    project,
    outline: path.map(project),
    ramps: data.obstacles.filter((o) => o.type === 'ramp'),
    movers: data.obstacles.filter((o) => patrols[o.type]),
  };
});
const byId = new Map(courses.map((c) => [c.id, c]));
export const hasCourse = (id) => byId.has(id);
export const course = (id) => byId.get(id) ?? courses[0];
