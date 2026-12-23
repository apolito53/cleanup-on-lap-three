import * as T from 'three';
import { group, part, bake, ball, bead, box, PI, sin, abs, clamp } from '../shapes.js';
import { lock, sculpt } from './fur.js';

const sides = [-1, 1];
const coffee = 0x3a2926,
  silver = 0xd3cdbe,
  white = 0xfff5df;
const fade = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const color = (hex) => new T.Color(hex);

// The streaks bend over the shoulders and break up into warm flecks.
export function brindle(x, y, z) {
  const wave = 16 * z + 5 * x - 6 * y + 1.3 * sin(y * 6 + 2 * z) + 0.6 * sin(x * 15 + z * 7);
  const stripe =
    0.51 + 0.29 * sin(wave) + 0.15 * sin(1.9 * wave + 4 * y) + 0.11 * sin(43 * z - 11 * y + 7 * x);
  return color(0x241b20).lerp(color(0x805039), fade(0.13, 1.12, stripe));
}

function face(g) {
  sculpt(
    g,
    [0, 0.033, 0],
    [0.53, 0.464, 0.462],
    (v) => {
      const { x, y, z } = v,
        a = abs(x),
        front = fade(0.21, 0.76, z);
      // A broad brow, then a little taper down to his jaw.
      v.x *= 1 - 0.038 * y - 0.09 * y * y;
      v.z *= 1 + 0.22 * x * x;
      const c = brindle(x, y, z).lerp(color(coffee), 0.54 * front);
      const mask = Math.hypot((a - 0.5) / 0.46, (y - 0.005) / 0.76);
      const eye = Math.hypot((a - 0.49) / 0.3, (y - 0.123) / 0.318);
      const frost = 1 - fade(0.55, 1.22, mask + 0.06 * sin(x * 23 + y * 7));
      c.lerp(color(0xdad0bd), front * frost * (0.56 + 0.41 * fade(-0.38, 0.39, y)));
      c.lerp(color(0x25191c), front * (1 - fade(0.91, 1.36, eye)));
      const blaze =
        1 - fade(0.002, 0.26 - 0.22 * fade(-0.05, 0.54, y), abs(x + 0.012 * sin(13 * y)));
      return c.lerp(color(white), front * blaze * (1 - fade(0.24, 0.72, y)));
    },
    60,
  );

  // Silver bridge with a narrow, off-centre flash of white up the forehead.
  sculpt(
    g,
    [0, -0.08, 0.382],
    [0.275, 0.234, 0.249],
    (v) => {
      const { x, y, z } = v;
      v.y -= 0.26 * z;
      v.x *= 1 - 0.24 * y;
      return color(0x857974).lerp(
        color(white),
        0.85 * fade(0.34, 0.89, abs(x)) +
          0.66 * (1 - fade(0.04, 0.48, abs(x))) * fade(-0.15, 0.62, y),
      );
    },
    36,
  );
  sculpt(
    g,
    [0, -0.305, 0.396],
    [0.316, 0.177, 0.274],
    (v) => {
      v.y -= 0.105 * v.z;
      return color(silver).lerp(color(0x554c4c), fade(0.52, 1, v.z));
    },
    32,
  );
  ball(g, 0x21131a, 0, -0.274, 0.547, 0.26, 0.105, 0.152);
  for (const k of sides) {
    sculpt(
      g,
      [k * 0.131, -0.181, 0.508],
      [0.203, 0.169, 0.185],
      (v) => {
        const { x, y, z } = v;
        v.y -= 0.24 * k * x;
        v.y += 0.128 * fade(-0.13, -0.005, k * x) * fade(0.12, 0.61, z);
        v.x += 0.1 * k * y;
        const dust = 0.048 * sin(y * 29 + 12 * x) * sin(z * 33 - x * 5);
        const grey = fade(0.012, 0.72, k * x + 0.12 * y - 0.32 * z + 1.8 * dust);
        return color(0x504041).lerp(color(0xe5dfd2), 0.03 + 0.95 * grey);
      },
      40,
    );
    for (let i = 0; i < 3; i++) {
      const u = 0.177 + i * 0.028,
        h = -0.185 - 0.032 * (i % 2),
        d = 0.685 - 0.009 * i;
      bead(g, 0x342b31, k * u, h, d, 0.008);
      lock(
        g,
        0x514944,
        [k * u, h, d],
        [k * (u + 0.095), h + 0.011 - 0.024 * i, d + 0.035],
        [k * (u + 0.232), h + 0.017 - 0.05 * i, d + 0.022],
        0.0026,
        0.0024,
      );
    }
  }
  // Three uneven lower incisors and the one taller canine on his left.
  for (const [x, y, w, h, angle] of [
    [-0.064, -0.298, 0.029, 0.022, 0.11],
    [-0.01, -0.303, 0.029, 0.026, -0.09],
    [0.042, -0.312, 0.025, 0.02, 0.21],
    [0.102, -0.289, 0.028, 0.046, -0.44],
  ]) {
    sculpt(
      g,
      [x, y, 0.682 - x * x * 1.05],
      [w, h, 0.025],
      (v) => {
        v.x *= 1 + (h > 0.04 ? -0.41 : 0.12) * v.y;
        v.y = Math.sign(v.y) * abs(v.y) ** 0.65;
        return color(0xfff5df);
      },
      16,
    ).rotation.z = angle;
  }
  sculpt(
    g,
    [0, -0.344, 0.581],
    [0.235, 0.067, 0.126],
    (v) => {
      v.y += 0.81 * v.x * v.x - 0.108 * v.x;
      return color(0x241e25).lerp(color(0x5b5050), fade(0.27, 0.86, v.y) * 0.57);
    },
    30,
  );

  const n = group(g, 0, -0.069, 0.661);
  sculpt(
    n,
    [0, 0, 0],
    [0.177, 0.116, 0.119],
    (v) => {
      const { x, y, z } = v;
      v.x *= 1 + 0.179 * y;
      v.y += 0.14 * x * x;
      const nostril = Math.hypot((abs(x) - 0.466) / 0.31, (y + 0.04) / 0.44);
      v.z -=
        fade(0.15, 0.51, z) *
        (0.46 * (1 - fade(0.23, 1.04, nostril)) +
          0.073 * (1 - fade(0.015, 0.08, abs(x))) * (1 - fade(-0.5, 0.38, y)));
      return color(0x1a171e)
        .lerp(color(0x49464c), 0.82 * fade(-0.24, 1, y))
        .lerp(color(0x09080f), fade(0.13, 0.63, z) * (1 - fade(0.73, 1, nostril)));
    },
    46,
  );
  lock(
    n,
    0x89858c,
    [-0.108, 0.075, 0.059],
    [-0.044, 0.1, 0.085],
    [0.012, 0.092, 0.073],
    0.009,
    0.006,
  );
  lock(g, 0x261c21, [0, -0.133, 0.75], [0, -0.18, 0.693], [0, -0.255, 0.665], 0.008, 0.008);
}

function eye(parent, k) {
  const e = group(parent, k * 0.269, 0.095, 0.404);
  e.rotation.y = 0.254 * k;
  ball(e, 0x221922, 0, 0, 0, 0.13, 0.129, 0.067);
  ball(e, 0x42201b, -0.003 * k, -0.004, 0.021, 0.115, 0.116, 0.071);
  sculpt(
    e,
    [-0.007 * k, 0.001, 0.043],
    [0.105, 0.105, 0.062],
    (v) => color(0x4e251c).lerp(color(0xb45b2e), fade(-0.18, 0.97, -v.y)),
    28,
  );
  part(e, new T.SphereGeometry(1, 32, 22), 0x160f19, -0.018 * k, 0.009, 0.065, 0.084, 0.085, 0.056);
  ball(e, 0x534b53, -0.01 - 0.016 * k, 0.049, 0.108, 0.044, 0.029, 0.009);
  ball(e, 0xfffdf2, -0.025 - 0.016 * k, 0.048, 0.117, 0.023, 0.024, 0.009);
  bead(e, 0xffedcf, 0.041 - 0.013 * k, -0.044, 0.101, 0.011);
  return bake(e);
}

// Soft rose ears with a folded rim. The right tip turns down a bit farther.
function ear(parent, k) {
  const g = group(parent, k * 0.37, 0.199, -0.074);
  sculpt(
    g,
    [0, 0, 0],
    [1, 1, 1],
    (v) => {
      const { x, y, z } = v;
      const t = (1 + y) / 2,
        arch = sin(PI * t),
        w = x * (1.46 - 1.14 * t);
      v.x = k * (0.419 * t - 0.027) + 0.026 * x;
      v.y = 0.116 * arch - (k < 0 ? 0.165 : 0.1) * t - 0.163 * k * w;
      v.z =
        0.144 * arch - 0.065 * t + 0.059 * z + 0.079 * w * w - 0.046 * arch * fade(0.3, 0.99, z);
      return color(0x281d20)
        .lerp(color(0x855651), 0.82 * fade(0.53, 0.93, z) * arch)
        .lerp(color(0x4b3026), 0.35 * t);
    },
    32,
  );
  lock(
    g,
    coffee,
    [0, 0.02, 0],
    [k * 0.146, 0.338, 0.228],
    [k * 0.392, k < 0 ? -0.162 : -0.097, -0.06],
    0.075,
    0.081,
  );
  return bake(g);
}

export function buddyTag(parent) {
  const tag = group(parent);
  part(tag, new T.TorusGeometry(0.039, 0.009, 8, 18), 0xe0e2e6, 0, -0.031, 0);
  const blue = 0x1953c9;
  box(tag, blue, 0, -0.117, 0, 0.154, 0.086, 0.031);
  for (const k of sides)
    for (const j of sides) ball(tag, blue, k * 0.071, -0.117 + j * 0.035, 0, 0.041, 0.043, 0.021);
  return bake(tag);
}

export function buddy(hip, coat) {
  const head = group(hip),
    pivot = group(head),
    fur = group(pivot);
  pivot.rotation.y = PI;
  face(fur);
  bake(fur);
  const ears = sides.map((k) => ear(pivot, k)),
    eyes = sides.map((k) => eye(pivot, k));
  sculpt(
    coat,
    [0, 0.266, -0.086],
    [0.396, 0.457, 0.347],
    (v) => {
      const { x, y, z } = v;
      v.x *= 1 + 0.09 * y;
      const edge = abs(x + 0.064 * sin(8 * y)) + 0.41 * abs(y - 0.28) - 0.123 * sin(y * 6 + 0.6);
      const bib = fade(0.22, 0.51, -z) * (1 - fade(0.51, 0.65, edge));
      return brindle(x, y, z).lerp(color(white), bib);
    },
    44,
  );
  ball(coat, coffee, 0, 0.543, -0.116, 0.287, 0.264, 0.27);
  part(coat, new T.TorusGeometry(0.322, 0.051, 10, 34), 0xf78a24, 0, 0.489, -0.106).rotation.x =
    PI / 2;
  const tag = buddyTag(hip);
  tag.position.set(-0.086, 0.478, -0.456);
  const tail = group(hip, 0, 0.048, 0.174);
  lock(tail, coffee, [0, 0, 0], [0.353, -0.26, 0.54], [0.656, 0.275, 0.52], 0.066, 0.076);
  return {
    head,
    fur: coffee,
    sleeve: 0x543629,
    paw: coffee,
    forepaw: (k) => (k === 1 ? white : coffee),
    toe: 0xdbd2bf,
    animate(t, speed, tilt, lift) {
      head.position.y += 0.141;
      head.rotation.x += 0.13 + 0.066 * tilt;
      head.rotation.z += 0.092 + 0.06 * sin(2.32 * t) + 0.124 * tilt;
      const blink = clamp(10 * abs(((t + 7.31) % 3.52) - 2.59), 0.055, 1);
      for (let i = 0; i < 2; i++) {
        const k = sides[i];
        ears[i].rotation.z =
          k *
          (0.043 * sin(t * 3.2 + i * 0.35) + speed * 0.12 * sin(10 * t + i * 0.4) + 0.19 * lift);
        ears[i].rotation.y = k * (0.13 + 0.44 * speed + 0.21 * lift);
        eyes[i].scale.y = blink;
      }
      tail.rotation.y = -0.38 + 0.59 * sin(8.8 * t);
      tag.rotation.z = 0.113 + 0.097 * sin(5.8 * t) + 0.39 * tilt;
      tag.rotation.x = 0.17 + 0.06 * sin(9 * t);
    },
  };
}
