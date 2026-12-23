import * as T from 'three';
import { group, part, bake, ball, bead, PI, sin, cos, abs, max, clamp } from '../shapes.js';
import { lock, glassEye, sculpt } from './fur.js';

const chestnut = 0xad542b,
  honey = 0xd28a48,
  cream = 0xffebc9,
  mahogany = 0x763b28,
  cocoa = 0x502b25;
const color = (hex) => new T.Color(hex);
const fade = (a, b, x) => T.MathUtils.smoothstep(x, a, b);

function face(g) {
  sculpt(
    g,
    [0, 0.052, 0],
    [0.486, 0.441, 0.449],
    (v) => {
      const { x, y, z } = v;
      v.x *= 1 - 0.08 * y;
      const a = abs(x),
        front = fade(0.42, 0.875, z);
      const ridge = fade(0.135, 0.65, y) * (1 - fade(0.04, 0.134, a));
      const mask = Math.hypot((a - 0.497) / 0.42, (y - 0.056) / 0.41);
      const c = color(chestnut).lerp(color(honey), 0.81 * fade(-0.64, 0.8, z));
      c.lerp(color(cocoa), 0.48 * ridge * front);
      return c.lerp(color(0x371f1c), fade(0.34, 0.722, z) * (1 - fade(0.82, 1.29, mask)));
    },
    54,
  );
  for (const k of [-1, 1]) {
    ball(g, 0xb76738, 0.226 * k, -0.153, 0.156, 0.23, 0.265, 0.264);
    lock(
      g,
      cocoa,
      [k * 0.135, 0.225, 0.381],
      [k * 0.216, 0.309, 0.344],
      [k * 0.352, 0.205, 0.272],
      0.032,
      0.037,
    );
  }
  // Slope from the brow to the long russet snout, pale streak just above the nose.
  sculpt(
    g,
    [0, -0.113, 0.407],
    [0.272, 0.253, 0.422],
    (v) => {
      const { x, y, z } = v;
      v.y -= 0.43 * z;
      v.x *= 1 - 0.13 * z;
      const light =
        fade(0.064, 0.383, z) * fade(0.34, 0.795, y) * (1 - fade(0.02, 0.127, abs(x + 0.07)));
      const c = color(chestnut).lerp(color(honey), fade(-0.6, 0.54, y));
      c.lerp(color(0xe9bf88), light * 0.91);
      return c.lerp(color(0x5c4135), fade(0.432, 1, z) * 0.88);
    },
    42,
  );
  ball(g, cream, 0, -0.336, 0.466, 0.256, 0.129, 0.243);
  ball(g, 0x291b20, 0, -0.301, 0.515, 0.294, 0.126, 0.264);
  for (const k of [-1, 1]) {
    sculpt(
      g,
      [0.121 * k, -0.246, 0.58],
      [0.18, 0.164, 0.207],
      (v) => {
        v.y += 0.28 * k * v.x;
        return color(honey).lerp(color(0x59392f), 0.917 * fade(-0.862, 0.93, v.z));
      },
      26,
    );
    for (let j = 0; j < 3; j++)
      bead(g, 0x36232a, k * (0.149 + 0.045 * j), -0.234 + 0.017 * j, 0.779 - 0.021 * j, 0.009);
    lock(
      g,
      0x3b2626,
      [k * 0.195, -0.354, 0.713],
      [k * 0.303, -0.313, 0.69],
      [k * 0.312, -0.203, 0.477],
      0.011,
      0.014,
    );
  }
  // A softly flattened, charcoal nose with a central notch.
  const n = group(g, 0, -0.155, 0.791);
  sculpt(
    n,
    [0, 0, 0],
    [0.199, 0.14, 0.116],
    (v) => {
      v.x *= 1 + 0.278 * v.y;
      return color(0x17131c).lerp(color(0x4b4241), fade(0.025, 1, v.y));
    },
    32,
  );
  for (const k of [-1, 1])
    ball(n, 0x0e0b11, k * 0.091, -0.016, 0.095, 0.048, 0.034, 0.025).rotation.z = k * 0.32;
  ball(n, 0x817675, -0.041, 0.079, 0.088, 0.054, 0.012, 0.008);
  lock(g, 0x20171b, [0, -0.199, 0.894], [0, -0.274, 0.821], [0, -0.391, 0.702], 0.011, 0.007);
}

// Her right ear folds down against the cheek. The crown and hanging
// triangle share one surface, with the upper part seated inside the temple.
function foldedEar(pivot) {
  const g = group(pivot, -0.345, 0.23, -0.082);
  sculpt(
    g,
    [0, 0, 0],
    [1, 1, 1],
    (v) => {
      const { x, y, z } = v;
      const t = (1 - y) / 2;
      const roll = Math.exp(-((x - 0.21) ** 2) * 11) * fade(0.1, 0.65, z);
      v.x = -0.045 - 0.348 * t + 0.112 * t * t + x * (0.224 - 0.032 * t - 0.032 * t * t);
      v.y = 0.18 - 0.594 * t + x * (0.01 - 0.158 * t);
      v.z = 0.166 + 0.12 * t + z * (0.214 - 0.115 * t) - 0.089 * roll;
      const c = color(mahogany).lerp(color(0xb46136), 0.8 * fade(0.1, 1, y));
      c.lerp(color(0xbe684c), 0.56 * fade(0.1, 0.95, z));
      return c.lerp(color(cocoa), 0.91 * roll * fade(-0.55, 0.4, y));
    },
    38,
  );
  return bake(g);
}

function wingEar(pivot) {
  const g = group(pivot, 0.345, 0.23, -0.082);
  sculpt(
    g,
    [0, 0, 0],
    [1, 1, 1],
    (v) => {
      const { x, y, z } = v;
      const t = (y + 1) / 2,
        w = 1 - 0.46 * t;
      const across = x * w,
        arch = sin(PI * t);
      v.x = 0.614 * t + across * 0.082;
      v.y = 0.103 * arch - 0.087 * t - across * 0.277;
      v.z = 0.142 * arch + 0.134 * t + z * (0.067 + 0.029 * w) + 0.076 * across * across;
      const c = color(mahogany).lerp(color(0x9a512e), 0.66 * arch);
      return c.lerp(color(0xcf8062), 0.64 * fade(-0.078, 0.741, z) * arch);
    },
    38,
  );
  lock(g, 0x92502e, [0, -0.044, 0], [0.112, 0.177, 0.111], [0.363, 0.103, 0.162], 0.087, 0.086);
  return bake(g);
}

export function mira(hip, coat) {
  const head = group(hip),
    pivot = group(head),
    fur = group(pivot);
  pivot.rotation.y = PI;
  face(fur);
  bake(fur);
  const sides = [-1, 1];
  const ears = [foldedEar(pivot), wingEar(pivot)];
  const eyes = sides.map((k) => glassEye(pivot, k, 0.235, 0.083, 0.376, 0x60331f));
  for (const e of eyes) e.scale.setScalar(0.889);
  sculpt(
    coat,
    [0, 0.261, -0.092],
    [0.361, 0.46, 0.327],
    (v) => {
      v.x *= 1 - 0.123 * v.y;
      const patch =
        fade(0.238, 0.39, -v.z) *
        fade(-0.44, -0.12, v.y) *
        (1 - fade(0.542, 0.673, abs(v.x + 0.047 * sin(6 * v.y)) + 0.262 * v.y));
      return color(chestnut).lerp(color(cream), patch);
    },
    36,
  );
  ball(coat, chestnut, 0, 0.525, -0.114, 0.293, 0.261, 0.268);
  part(coat, new T.TorusGeometry(0.31, 0.052, 10, 30), 0x145442, 0, 0.462, -0.103).rotation.x =
    PI / 2;
  const tag = group(hip, -0.144, 0.54, -0.408);
  part(tag, new T.TorusGeometry(0.04, 0.009, 6, 14), 0xefebda, 0, -0.03, 0);
  ball(tag, 0xdecfc3, 0, -0.132, 0, 0.087, 0.1, 0.024);
  ball(tag, 0xc42138, 0, -0.132, -0.013, 0.079, 0.092, 0.021);
  bead(tag, cream, 0, -0.134, -0.036, 0.033, 0.026, 0.004);
  for (let k = -1; k <= 1; k++)
    bead(tag, cream, k * 0.032, -0.101 + 0.014 * (1 - abs(k)), -0.035, 0.011, 0.012, 0.004);
  bake(tag);
  const tail = group(hip, 0, 0.011, 0.158);
  lock(tail, chestnut, [0, 0.022, 0], [0.493, -0.192, 0.761], [0.816, 0.618, 0.355], 0.072, 0.079);
  return {
    head,
    fur: chestnut,
    sleeve: chestnut,
    paw: 0xd6884d,
    animate(t, speed, tilt, lift) {
      head.position.y += 0.102;
      head.rotation.z -= 0.116 + 0.045 * sin(2.47 * t) + 0.12 * tilt;
      head.rotation.x += 0.124 + 0.086 * tilt;
      for (let i = 0; i < 2; i++) {
        const flap = sin(t * 9.1 + 0.56 * i);
        const flutter = 0.046 * sin(3.42 * t) + 0.174 * speed * flap + 0.276 * lift;
        const sweep = 0.12 + 0.5 * speed + 0.17 * lift;
        // Lift the hanging tip away from the cheek and limit its backswing.
        ears[i].rotation.z = i === 0 ? 0.56 * flutter : flutter;
        ears[i].rotation.y = i === 0 ? -0.65 * sweep : sweep;
        eyes[i].scale.y = 0.889 * clamp(10 * abs(((t + 9.6) % 3.69) - 1.87), 0.062, 1);
      }
      tail.rotation.y = -0.364 + 0.53 * sin(t * 7.135);
      tag.rotation.z = 0.143 * sin(t * 5) + 0.484 * tilt;
    },
  };
}
