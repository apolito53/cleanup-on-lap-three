import * as T from 'three';
import { group, part, bake, bead, ball, PI, sin, cos, abs, clamp, max } from '../shapes.js';
import { lock, sculpt } from './fur.js';

const cream = 0xfff6df,
  white = 0xfffdf3,
  black = 0x16131c;
const color = (hex) => new T.Color(hex);
const fade = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const line = (x, w, soft) => 1 - fade(w, w + soft, abs(x));
const sides = [-1, 1];

const sable = {
  earAngle: 0.254,
  coat: 0x735346,
  stripe: 0x271d20,
  brow: 0xd2a06a,
  bridge: 0xb7835a,
  muzzle: 0xe6c193,
  mane: 0xaf8159,
  chest: 0x896141,
  ear: 0x3b2826,
  nose: 0xc66f57,
  paw: 0x4c3530,
  leg: 0x9a714e,
  iris: 0xe2f39f,
  rim: 0x678555,
  tilt: 0.115,
  phase: 0.55,
};
const tux = {
  earAngle: 0.406,
  coat: 0x242333,
  stripe: 0x16131d,
  brow: 0x433341,
  bridge: 0x1f1924,
  muzzle: white,
  mane: 0x312a39,
  chest: white,
  ear: 0x19161f,
  nose: 0x272230,
  paw: white,
  leg: 0x282532,
  iris: 0xc6edac,
  rim: 0x518679,
  tilt: -0.026,
  phase: 2.3,
};
const marmalade = {
  coat: 0xe68b36,
  stripe: 0xad4820,
  brow: 0xffd387,
  bridge: 0xed944c,
  muzzle: 0xffe1a6,
  mane: 0xffac48,
  chest: white,
  ear: 0xe48644,
  nose: 0xf48f78,
  paw: white,
  leg: 0xf5a349,
  iris: 0xffdc60,
  rim: 0xc97419,
  tilt: -0.059,
  phase: 1.64,
};

const midnight = {
  short: true,
  pupil: 0.547,
  coat: 0x272431,
  stripe: 0x14121a,
  bridge: 0x2c2632,
  muzzle: 0x38323d,
  nose: 0x15121b,
  paw: 0x24202c,
  leg: 0x211f2b,
  ear: 0x1f1c27,
  iris: 0xe4ee8b,
  rim: 0x7b993e,
  tilt: 0.055,
  phase: 3.8,
};
const biscuit = {
  short: true,
  pupil: 0.256,
  coat: 0xe8b583,
  stripe: 0xb7784a,
  bridge: 0xfce0b9,
  muzzle: 0xffefcf,
  nose: 0xdb756b,
  paw: 0xf6cb96,
  leg: 0xe6ad73,
  ear: 0xf1bc83,
  iris: 0xf4de92,
  rim: 0x998753,
  tilt: -0.012,
  phase: 1.0,
};

const slate = {
  earAngle: 0.274,
  short: true,
  coat: 0x626778,
  stripe: 0x373949,
  bridge: 0x777989,
  muzzle: 0x878492,
  chin: 0x9694a0,
  nose: 0x333545,
  paw: 0x636575,
  leg: 0x565765,
  ear: 0x515260,
  iris: 0xf5ed7a,
  rim: 0x909530,
  pupil: 0.183,
  innerEar: 0x704d65,
  collar: 0xff7819,
  tilt: -0.093,
  phase: 2.115,
};
const silver = {
  earAngle: 0.225,
  short: true,
  coat: 0x978f8d,
  stripe: 0x46414a,
  bridge: 0xcabeae,
  muzzle: 0xf8ead6,
  chin: 0xfff9ec,
  nose: 0x994f43,
  paw: 0x968c86,
  leg: 0x756e70,
  ear: 0x7b706f,
  iris: 0xd9ef78,
  rim: 0x69963f,
  pupil: 0.403,
  innerEar: 0xb77e7d,
  collar: 0x00c5b1,
  tilt: 0.028,
  phase: 2.72,
};
const pearl = {
  short: true,
  coat: 0xb9a699,
  stripe: 0x514954,
  bridge: 0xb19883,
  muzzle: 0xfff4e6,
  chin: 0xfff8eb,
  nose: 0x874737,
  paw: 0x958887,
  leg: 0xb0a299,
  ear: 0x998780,
  innerEar: 0xd99f9c,
  earAngle: 0.442,
  iris: 0x789abc,
  rim: 0x364056,
  pupil: 0.668,
  tilt: -0.088,
  phase: 0.16,
};

const piebald = {
  short: true,
  coat: white,
  stripe: 0x161623,
  bridge: 0xfff6ee,
  muzzle: white,
  chin: white,
  nose: 0xf17088,
  paw: white,
  leg: 0x1b1a24,
  ear: white,
  innerEar: 0xffbac4,
  earAngle: 0.204,
  iris: 0xc5db83,
  rim: 0x707d3e,
  pupil: 0.323,
  tilt: 0.014,
  phase: 1.24,
};

// The same off-centre streak crosses three separate surfaces, in head coordinates.
function blaze(x, y) {
  const bend = 0.007 + 0.059 * fade(0.065, 0.202, -y) + 0.006 * sin(29 * y);
  const mark = 0.032 + 0.014 * cos(38 * (y - 0.066)) + 0.041 * fade(0.068, 0.148, -y);
  return line(x - bend, mark * 0.6, 0.022) * fade(-0.186, -0.103, y) * (1 - fade(0.107, 0.175, y));
}

function longhairFace(g, p) {
  const wide = p === sable ? 0.519 : p === tux ? 0.566 : 0.537;
  sculpt(
    g,
    [0, 0, 0],
    [wide, 0.471, 0.471],
    (v) => {
      const { x, y, z } = v;
      v.x *= 1 - 0.108 * y;
      const a = abs(x),
        front = fade(0.19, 0.65, z);
      const wool = 0.012 * sin(35 * x + 21 * y) + 0.006 * cos(71 * y - 14 * x);
      if (p === tux) {
        return color(p.stripe)
          .lerp(color(p.coat), 0.57 + 0.31 * y)
          .lerp(color(white), front * blaze(v.x * wide, y * 0.471));
      }
      const gold = color(p.coat).lerp(color(p.brow), 0.68 * front);
      const eye = Math.hypot((a - 0.397) / 0.36, (y - 0.074) / 0.307);
      gold.lerp(color(p.muzzle), 0.79 * front * (1 - fade(0.96, 1.36, eye)));
      gold.lerp(color(p.bridge), line(a, 0.122, 0.17) * front);
      // Forked M, paired temple strokes and two upswept cheek bars.
      const arch = abs(a - 0.139);
      const fork = line(arch - 0.118 + 0.149 * y + wool, 0.026, 0.081) * fade(0.12, 0.49, y);
      const temples = line(a - 0.281 - 0.23 * y + wool, 0.022, 0.072) * fade(0.25, 0.52, y);
      const bridge = line(x, 0.012, 0.08) * fade(0.27, 0.62, y);
      const sweep = y + 0.356 - 0.44 * a * a + wool;
      const bars =
        max(line(sweep, 0.026, 0.095), line(sweep + 0.239, 0.017, 0.091)) * fade(0.253, 0.575, a);
      const liner =
        line(y - 0.063 - 1.16 * (a - 0.66), 0.02, 0.072) *
        fade(0.48, 0.654, a) *
        (1 - fade(0.71, 0.91, a));
      const back = fade(-0.34, 0.21, -z) * (0.64 + 0.29 * sin(23 * x + 3 * y));
      const pigment = max(
        front * max(fork, temples, bridge, bars, liner),
        back * fade(-0.78, 0.062, y),
      );
      return gold.lerp(color(p.stripe), pigment * (p === sable ? 0.975 : 0.78));
    },
    92,
  );
  const len = p === sable ? 0.182 : p === tux ? 0.155 : 0.14;
  const mz = p === sable ? 0.578 : 0.545;
  sculpt(
    g,
    [0, -0.088, 0.445],
    [0.12, len, mz - 0.443],
    (v) => {
      v.x *= 1 - 0.29 * v.y;
      const x = 0.12 * v.x,
        y = -0.088 + len * v.y;
      if (p === tux) return color(p.bridge).lerp(color(white), blaze(x, y));
      return color(p.stripe).lerp(color(p.bridge), 0.51 + 0.49 * fade(-0.08, 0.86, v.z));
    },
    32,
  );
  ball(g, p === tux ? black : p.stripe, 0, -0.271, 0.413, 0.184, 0.042, 0.069);
  ball(g, p === tux ? p.stripe : cream, 0, -0.314, 0.392, 0.141, 0.064, 0.114);
  for (const k of sides) {
    sculpt(
      g,
      [k * 0.125, -0.212, 0.464],
      [p === sable ? 0.144 : 0.164, 0.107, 0.124],
      (v) => {
        v.y -= 0.147 * k * v.x;
        if (p === tux) return color(p.muzzle);
        const stripe =
          line(v.y + 0.124 * k * v.x - 0.266, 0.047, 0.17) +
          line(v.y + 0.166 * k * v.x + 0.207, 0.048, 0.152);
        return color(p.muzzle).lerp(
          color(p.stripe),
          stripe * fade(-0.43, 0.39, k * v.x) * (p === sable ? 0.89 : 0.38),
        );
      },
      30,
    );
    for (let i = 0; i < 3; i++)
      bead(
        g,
        p === tux ? 0x928785 : p.stripe,
        k * (0.093 + 0.032 * i),
        -0.2 - 0.028 * (i % 2),
        0.588 - 0.004 * i,
        0.009,
      );
    for (let i = 0; i < 4; i++) {
      const y = -0.175 - 0.021 * i;
      lock(
        g,
        p === sable ? cream : white,
        [k * 0.151, y, 0.587],
        [k * (0.4 + 0.048 * i), y + 0.119 - 0.024 * i, 0.601],
        [k * ((p === tux ? 0.825 : 0.762) - 0.036 * i), y + 0.039 - 0.1 * i, 0.374],
        0.005,
        0.004,
      );
    }
    if (p !== marmalade)
      lock(
        g,
        cream,
        [k * 0.313, 0.164, 0.325],
        [k * 0.425, 0.31, 0.439],
        [k * 0.581, 0.265, 0.353],
        0.004,
        0.0035,
      );
  }
  const tip = mz + 0.033;
  const nose = group(g, 0, p === sable ? -0.159 : -0.144, tip);
  for (const i of [0, 1])
    sculpt(
      nose,
      [0, 0.002 * i, 0.013 * i],
      [0.081 - i * 0.011, 0.054 - i * 0.01, 0.04],
      (v) => {
        v.x *= 1 + 0.508 * v.y;
        return i
          ? color(p.nose).lerp(color(p === tux ? 0x67596b : 0xffb995), 0.62 * fade(-0.3, 0.97, v.y))
          : color(p === marmalade ? 0x9c5541 : 0x24171c);
      },
      20,
    );
  for (const k of sides)
    bead(nose, p === marmalade ? 0xaf5548 : black, k * 0.042, 0.001, 0.043, 0.013, 0.009, 0.007);
  lock(g, p.stripe, [0, -0.166, tip + 0.016], [0, -0.209, 0.578], [0, -0.286, 0.548], 0.007, 0.007);
}

function eye(pivot, k, p) {
  const round = p === sable || (p.short && p !== slate && p !== pearl);
  const g = group(
    pivot,
    k * (p === tux ? 0.225 : 0.212),
    p === sable ? 0.04 : p === biscuit ? 0.067 : 0.058,
    p.short ? 0.412 : 0.435,
  );
  g.rotation.set(0, k * 0.368, k * (round ? 0.079 : 0.196), 'YXZ');
  const height = p === marmalade || p === slate ? 0.109 : p === pearl ? 0.124 : 0.135;
  const lid = (x, y) =>
    y * (y < 0 ? 0.925 : p === tux ? 0.702 : 0.86) * (1 - (round ? 0.055 : 0.235) * x * x);
  sculpt(
    g,
    [0, 0, 0],
    [0.149, height, 0.082],
    (v) => {
      const { x, y } = v;
      v.y = lid(x, y);
      const d = Math.hypot(x, y);
      const c = color(p.rim).lerp(color(p.iris), 1 - fade(-0.32, 0.854, y));
      c.lerp(color(cream), 0.232 * fade(0.195, 0.826, -y));
      c.lerp(color(p.rim), 0.46 * fade(0.738, 0.841, d));
      return c.lerp(color(p === marmalade ? 0x4b2c25 : 0x120e19), fade(0.825, 0.955, d));
    },
    40,
  );
  sculpt(
    g,
    [0, 0, 0],
    [0.149, height, 0.082],
    (v) => {
      v.x *=
        (p.pupil ?? (p === sable ? 0.456 : p === tux ? 0.277 : 0.22)) *
        (1 - (p === pearl ? 0.031 : 0.384) * v.y * v.y);
      v.x -= k * 0.058;
      v.y = v.y * (p === pearl ? 0.784 : 0.701) + 0.083;
      v.z = Math.sqrt(max(0, 1 - v.x * v.x - v.y * v.y)) + 0.074 * v.z;
      v.y = lid(v.x, v.y);
      return color(0x130f1b);
    },
    22,
  );
  ball(g, white, -0.039, 0.028, 0.083, 0.022, 0.021, 0.013);
  bead(g, 0xffffff, 0.021, 0.041, 0.079, 0.009);
  bead(g, cream, 0.056, -0.044, 0.068, 0.008);
  return bake(g);
}

function ear(pivot, k, p) {
  const g = group(pivot, k * (p === sable ? 0.328 : 0.342), 0.302, -0.045);
  const short = p.short;
  const high =
    p === biscuit || p === silver || p === pearl || p === piebald
      ? 0.319
      : p === midnight || p === slate
        ? 0.294
        : p === sable
          ? 0.298
          : p === tux
            ? 0.258
            : 0.232;
  sculpt(
    g,
    [0, 0.101, 0],
    [0.185, high, 0.126],
    (v) => {
      const { x, y, z } = v;
      v.x *= 1 - (short ? 0.492 : 0.632) * y;
      if (!short) v.y += 0.089 * max(y, 0) ** 5;
      const hollow =
        (1 - fade(0.662, 0.997, Math.hypot(x * 1.316, (y - 0.078) * 1.19))) * fade(-0.02, 0.478, z);
      v.z = z * (1 - 0.369 * y) - hollow * 0.306;
      const skin = color(p === midnight ? 0x462e40 : p === tux ? 0x684450 : 0xc06f68).lerp(
        color(p === midnight ? 0x8f5762 : p === tux ? 0xbb8381 : 0xffceae),
        fade(-0.379, 0.93, y),
      );
      if (p.innerEar) skin.lerp(color(p.innerEar), 0.59);
      const edge = color(p.ear);
      if (p === piebald) {
        // Her right ear is inked from the crown up to a white tip.
        const height = (k < 0 ? 0.39 : -0.65) + 0.218 * x;
        edge.lerp(color(p.stripe), 1 - fade(height, height + 0.092, y));
      }
      return edge.lerp(skin, hollow);
    },
    32,
  );
  if (short) return bake(g);
  const hair = p === tux ? 0x9c8080 : p === marmalade ? cream : 0xe9bc89;
  for (let i = 0; i < 3; i++)
    lock(
      g,
      hair,
      [k * 0.084, -0.008, 0.061],
      [k * 0.133, 0.097, 0.143],
      [k * ((p === sable ? 0.294 : 0.211) - 0.032 * i), 0.092 + 0.054 * i, 0.072],
      0.018 - 0.002 * i,
      0.016,
    );
  if (p === sable)
    lock(
      g,
      p.ear,
      [0, 0.243, 0.003],
      [k * 0.035, 0.38, 0],
      [k * 0.047, 0.49, -0.022],
      0.033,
      0.024,
    );
  return bake(g);
}

function ruff(g, coat, p) {
  const long = p === sable;
  const w = long ? 0.672 : p === tux ? 0.64 : 0.599;
  const h = long ? 0.492 : 0.379;
  sculpt(
    g,
    [0, long ? -0.218 : -0.152, -0.028],
    [w, h, 0.425],
    (v) => {
      const { x, y, z } = v,
        a = Math.atan2(x, z) + 0.12 * y;
      const waves = (0.051 * cos(12 * a) + 0.022 * sin(21 * a)) * (1 - y * y);
      v.x *= 1 + waves - 0.146 * y;
      v.y += waves * 0.672 + abs(x) * 0.064;
      v.z *= 1 + waves - 0.066 * max(0, z);
      const c = color(p.coat).lerp(color(p.mane), fade(-0.68, 0.84, z) + 0.044 * sin(12 * a));
      if (long)
        return c.lerp(
          color(p.muzzle),
          0.45 * fade(0.13, 0.883, z - y * 0.625) + 0.072 * cos(19 * a),
        );
      return c.lerp(color(p.chest), fade(0.55, 0.84, z - y * 0.781 + 0.053 * cos(14 * a)));
    },
    48,
  );
  for (const k of sides) {
    for (let i = 0; i < (long ? 4 : 2); i++) {
      const j = i / (long ? 3 : 1);
      const shade = color(p.mane)
        .lerp(color(p.chest), j * 0.88)
        .getHex();
      const start = k * (0.275 - 0.17 * j);
      lock(
        g,
        shade,
        [start, 0.231 - 0.434 * j, 0.066 + 0.119 * j],
        [k * (w + 0.037 - 0.186 * j), 0.082 - 0.484 * j, 0.198 + 0.089 * j],
        [k * (w + 0.024 - 0.247 * j), -0.187 - (long ? 0.543 : 0.333) * j, 0.081 + 0.157 * j],
        0.095 + 0.029 * j,
        0.137,
      );
    }
  }
  sculpt(
    coat,
    [0, 0.244, -0.046],
    [long ? 0.467 : 0.409, 0.484, 0.361],
    (v) => {
      v.x *= 1 + 0.171 * v.y;
      return color(p.coat).lerp(color(p.chest), fade(0.394, 0.556, -v.z));
    },
    32,
  );
  if (long)
    for (let i = -1; i <= 1; i++)
      lock(
        g,
        i ? 0xc5925e : 0x99704a,
        [i * 0.146, -0.304, 0.203],
        [i * 0.241, -0.513, 0.37],
        [i * 0.132, -0.844 + 0.052 * abs(i), 0.181],
        0.139,
        0.106,
      );
}

function brush(hip, p) {
  const g = group(hip, 0, 0.023, 0.145);
  const dir = p === marmalade ? -1 : 1;
  sculpt(
    g,
    [0, 0, 0],
    [1, 1, 1],
    (v) => {
      const { x, y, z } = v,
        t = (1 + y) / 2,
        width = p === sable ? 0.209 : p === tux ? 0.185 : 0.236;
      const s = width * (0.91 + 0.32 * t) * (1 + 0.066 * cos(Math.atan2(x, z) * 9 + 5 * t));
      const a = 1.937 * t * t - 0.32;
      v.x = 1.534 * t * (1 - 0.368 * t) - sin(a) * x * s;
      v.y = (p === tux ? 0.731 : 0.621) * t * t * t - 0.14 * t + cos(a) * x * s;
      v.z = 0.462 * sin(2.621 * t) - z * s;
      const band = 0.5 + 0.5 * cos(31 * t + z * 0.69);
      if (p === tux) return color(p.coat).lerp(color(p.stripe), 0.75 * t);
      const c = color(p.coat).lerp(color(p.stripe), fade(0.385, 0.79, band) * 0.78);
      return c.lerp(color(p === marmalade ? white : p.stripe), fade(0.722, 0.824, t));
    },
    42,
  );
  g.scale.x = dir;
  return g;
}

// Tags are built out of geometry, with no text or identifying information.
function pendant(pivot, p) {
  const g = group(
    pivot,
    p === sable ? 0.136 : p === tux ? 0.026 : -0.132,
    p === sable ? -0.42 : -0.38,
    0.423,
  );
  part(g, new T.TorusGeometry(0.039, 0.009, 6, 14), 0xdadada, 0, -0.03, 0);
  if (p === sable) {
    ball(g, 0x99e7ed, 0, -0.118, 0, 0.088, 0.061, 0.023);
    for (const k of sides)
      ball(g, 0x86c6db, 0.082, -0.118 + k * 0.016, 0, 0.052, 0.022, 0.017).rotation.z = k * 0.6;
    bead(g, 0x1f333c, -0.045, -0.107, 0.021, 0.011);
  } else if (p === tux) {
    const gem = part(g, new T.OctahedronGeometry(1), 0x2eb992, 0, -0.145, 0, 0.078, 0.11, 0.031);
    const { position: q, color: c } = gem.geometry.attributes;
    for (let i = 0; i < c.count; i++) {
      const col = color(0x38e597).lerp(color(0xb78cfd), 0.5 + 0.48 * q.getY(i));
      c.setXYZ(i, col.r, col.g, col.b);
    }
    gem.geometry.setIndex(Array.from({ length: q.count }, (_, i) => i));
  } else {
    ball(g, 0xdb3241, 0.052, -0.101, -0.02, 0.055, 0.074, 0.013);
    for (let j = 0; j < 5; j++) {
      const a = (2 * PI * j) / 5;
      const point = group(g, 0, -0.146, 0);
      point.rotation.z = -a;
      sculpt(
        point,
        [0, 0.058, 0],
        [0.041, 0.057, 0.019],
        (v) => {
          v.x *= 1 - 0.776 * v.y;
          return color(0x067257);
        },
        12,
      );
    }
    bead(g, 0x8fdbb2, 0, -0.146, 0.025, 0.013);
  }
  return bake(g);
}

// Short, close coats have a continuous cheek-to-jaw silhouette. Milo's pale
// tabby bars continue around his neck, while Theo has only a soft warm sheen.
function shorthair(g, coat, p) {
  const dark = p === midnight;
  sculpt(
    g,
    [0, 0, 0],
    [dark ? 0.555 : 0.509, 0.468, 0.45],
    (v) => {
      const { x, y, z } = v,
        a = abs(x),
        front = fade(0.09, 0.77, z);
      v.x *= 1 - 0.189 * y * y - 0.021 * y;
      if (dark)
        return color(p.stripe)
          .lerp(color(p.coat), fade(-0.71, 0.88, y + 0.27 * z))
          .lerp(color(0x574049), 0.21 * front * fade(0.08, 0.52, -y));
      const cream = color(p.coat).lerp(
        color(p.bridge),
        front * (0.42 + 0.54 * fade(0.03, 0.69, -y)),
      );
      const fork = line(a - 0.13 + 0.167 * y, 0.016, 0.091) * fade(0.191, 0.614, y);
      const streak = line(a - 0.239 - 0.18 * y, 0.046, 0.065) * fade(0.235, 0.528, y);
      const jaw = y + 0.285 - 0.404 * a * a;
      const bars =
        max(line(jaw, 0.023, 0.076), line(jaw + 0.204, 0.024, 0.094)) * fade(0.39, 0.74, a);
      return cream.lerp(color(p.stripe), 0.63 * max(fork, streak, bars));
    },
    56,
  );
  sculpt(
    coat,
    [0, 0.25, -0.048],
    [dark ? 0.532 : 0.37, dark ? 0.555 : 0.51, dark ? 0.464 : 0.322],
    (v) => {
      const { y, z } = v;
      v.x *= 1 - 0.224 * y;
      if (dark) return color(p.stripe).lerp(color(p.coat), fade(-0.56, 0.91, y));
      const band = 0.5 + 0.5 * cos(28 * y + 2.67 * z);
      return color(p.coat).lerp(color(p.stripe), fade(0.61, 0.924, band) * 0.4);
    },
    38,
  );
  muzzle(g, p);
}

function muzzle(g, p) {
  const dark = p === midnight || p === slate;
  const tabby = p === silver || p === pearl;
  sculpt(g, [0, -0.024, 0.403], [0.118, 0.197, 0.12], (v) => {
    v.x *= 1 - 0.394 * v.y;
    return color(p.bridge).lerp(color(p.coat), fade(0.1, 0.643, v.y));
  });
  if (p === piebald) {
    sculpt(
      g,
      [0, -0.279, 0.37],
      [0.178, 0.104, 0.112],
      ({ x, y, z }) => {
        const spot = Math.hypot((x + 0.065 + 0.068 * y) / 0.289, (y + 0.363) / 0.342);
        return color(white).lerp(color(p.stripe), (1 - fade(0.76, 1.1, spot)) * fade(0.29, 0.6, z));
      },
      42,
    );
  } else ball(g, p.chin ?? (dark ? 0x241d2b : 0xffdfba), 0, -0.279, 0.37, 0.178, 0.104, 0.112);
  for (const k of sides) {
    ball(g, p.muzzle, k * 0.115, -0.184, 0.429, 0.147, 0.105, 0.129);
    lock(
      g,
      dark ? 0x100e17 : 0x8f5349,
      [0.001 * k, -0.159, 0.561],
      [k * 0.032, -0.297, 0.498],
      [k * 0.171, -0.27, 0.461],
      0.01,
      0.01,
    );
    for (let j = 0; j < 4; j++) {
      const y = -0.162 - j * 0.024;
      lock(
        g,
        p === midnight ? 0x544858 : p === slate ? 0xd1d1d9 : white,
        [k * 0.14, y, 0.55],
        [k * 0.392, y + 0.064 - 0.011 * j, 0.594],
        [k * ((dark ? 0.63 : 0.731) - 0.04 * j), y + 0.057 - 0.088 * j, 0.396],
        0.004,
        0.004,
      );
    }
    for (let j = 0; j < 3; j++)
      bead(
        g,
        tabby || p === slate ? p.stripe : dark ? black : 0xc7825b,
        k * (0.088 + j * 0.036),
        -0.181 - 0.027 * (j % 2),
        0.556,
        0.008,
      );
  }
  sculpt(g, [0, -0.118, 0.535], [0.081, 0.062, 0.046], (v) => {
    v.x *= 1 + 0.45 * v.y;
    return color(p.nose).lerp(
      color(p === slate ? 0x585665 : tabby ? 0xdf9080 : dark ? 0x433946 : 0xffb1a2),
      fade(-0.076, 0.82, v.y),
    );
  });
  for (const k of sides)
    bead(
      g,
      dark ? 0x0c0810 : tabby ? 0x49252a : 0xa14640,
      k * 0.043,
      -0.118,
      0.571,
      0.013,
      0.011,
      0.007,
    );
}

// Leena's darker points fade out at the jaw. The two pale brows open
// into narrow, swept crescents that follow the slant of her eyes.
function lynxPoint(g, coat, p) {
  sculpt(
    g,
    [0, 0, 0],
    [0.512, 0.473, 0.452],
    (v) => {
      const { x, y, z } = v,
        a = abs(x);
      v.x *= 1 + 0.047 * y - 0.187 * y * y;
      const front = fade(0.04, 0.69, z);
      const point = color(p.coat).lerp(color(0x786d6d), fade(-0.72, 0.82, z + 0.2 * y));
      point.lerp(color(p.chin), fade(0.18, 0.82, -y + 0.37 * z));
      const dx = a - 0.4,
        dy = y - 0.127 - 0.226 * dx;
      const orbit = Math.hypot(dx / 0.31, dy / (dy < 0 ? 0.268 : 0.223));
      const brow = line(a - 0.165 - 0.209 * y, 0.047, 0.13) * fade(0.72, 0.96, z + 0.05 * y);
      point.lerp(color(0x605563), front * fade(0.64, 1.19, orbit) * line(dy, 0.16, 0.33));
      point.lerp(color(cream), 0.89 * front * max(1 - fade(0.85, 1.174, orbit), brow));
      point.lerp(color(p.bridge), front * line(a, 0.057, 0.164) * line(y, 0.159, 0.37));
      const fork = line(abs(a - 0.124) - 0.147 + 0.173 * y, 0.018, 0.078);
      const temple = line(a - 0.232 - 0.253 * y, 0.009, 0.078);
      const bars = max(temple, fork, line(a, 0.013, 0.058)) * fade(0.24, 0.573, y);
      const cheek = y + 0.452 - 0.51 * a * a;
      const sweep = max(line(cheek, 0.014, 0.104), line(cheek + 0.18, 0.008, 0.108));
      return point.lerp(
        color(p.stripe),
        fade(-0.48, 0.45, z) * max(0.88 * bars, 0.325 * sweep * fade(0.38, 0.75, a)),
      );
    },
    88,
  );
  muzzle(g, p);
  sculpt(
    coat,
    [0, 0.227, -0.048],
    [0.419, 0.536, 0.381],
    (v) => {
      v.x *= 1 - 0.148 * v.y;
      return color(0x938482)
        .lerp(color(0xe4d0b7), fade(-0.96, 0.46, -v.z))
        .lerp(color(p.chin), fade(0.33, 0.84, -v.z + v.y * 0.192));
    },
    40,
  );
}

// Olive's black cap sweeps lower over her right temple. The white notch
// between her ears continues down the nape and separates the saddle spots.
function patches(g, coat, p) {
  sculpt(
    g,
    [0, 0, 0],
    [0.499, 0.475, 0.449],
    (v) => {
      const { x, y, z } = v;
      v.x *= 1 + 0.108 * y - 0.218 * y * y;
      const edge =
        0.653 + 0.182 * x - 0.443 * x * x + 0.031 * sin(11 * x + z) + 0.023 * cos(26 * x - 4 * y);
      const cap = fade(edge - 0.052, edge + 0.026, y - 0.562 * Math.min(0, z));
      const notch = fade(-0.19, 0.29, -z) * line(x + 0.06 + 0.37 * z, 0.092, 0.083);
      return color(white).lerp(color(p.stripe), cap * (1 - notch) * fade(-0.368, -0.164, y));
    },
    92,
  );
  muzzle(g, p);
  sculpt(
    coat,
    [0, 0.242, -0.048],
    [0.378, 0.54, 0.333],
    (v) => {
      const { x, y, z } = v;
      v.x *= 1 - 0.198 * y;
      const edge = 0.183 + 0.36 * y + 0.075 * cos(9 * y + 4 * x) + 0.045 * sin(12 * x - 3 * y);
      const saddle = fade(edge - 0.083, edge + 0.054, z);
      const gap = line(y + 0.323 + 0.16 * x + 0.066 * sin(7 * x), 0.034, 0.1);
      const spot = 1 - fade(0.21, 0.32, Math.hypot(x + 0.72, y - 0.394));
      return color(white).lerp(
        color(p.stripe),
        max(saddle * (1 - gap), spot * fade(-0.16, 0.28, z)),
      );
    },
    60,
  );
}

function blackTail(hip) {
  const tail = group(hip, 0, 0.034, 0.179);
  const points = [
    [0, 0, 0],
    [-0.341, 0.068, 0.29],
    [-0.781, 0.323, 0.386],
    [-0.946, 0.778, 0.329],
    [-0.918, 1.139, 0.286],
    [-0.792, 1.215, 0.236],
    [-0.706, 1.11, 0.192],
  ];
  const curve = new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v)));
  part(tail, new T.TubeGeometry(curve, 60, 0.08, 12, false), piebald.stripe, 0, 0, 0);
  ball(tail, piebald.stripe, ...points.at(-1), 0.08);
  return bake(tail);
}

// Potato has faint forehead bars and a solid blue-grey coat. Beavis has
// pale eyeliner, a dark tabby M and a pair of stripes that wrap the cheeks.
function greyShorthair(g, coat, p) {
  const tabby = p === silver;
  sculpt(
    g,
    [0, 0, 0],
    [tabby ? 0.509 : 0.544, 0.464, 0.449],
    (v) => {
      const { x, y, z } = v,
        a = abs(x);
      v.x *= 1 - 0.077 * y - (tabby ? 0.153 : 0.102) * y * y;
      const front = fade(0.2, 0.86, z);
      const eye = Math.hypot((a - 0.406) / 0.33, (y - 0.115) / 0.29);
      const c = color(p.stripe).lerp(color(p.coat), 0.58 + 0.39 * fade(-0.69, 0.66, y + 0.26 * z));
      c.lerp(color(p.bridge), front * line(a, 0.092, 0.19) * 0.86);
      c.lerp(color(p.chin), fade(0.71, 1.1, z - y * 0.76) * (tabby ? 0.91 : 0.36));
      c.lerp(
        color(tabby ? cream : p.stripe),
        front * (1 - fade(0.93, 1.33, eye)) * (tabby ? 0.84 : 0.68),
      );
      const fork = line(abs(a - 0.131) - 0.17 + 0.188 * y, 0.025, 0.075);
      const side = line(a - 0.254 - 0.23 * y, 0.012, 0.09);
      const brow =
        max(fork, side, line(a, 0.009, 0.074)) * fade(0.245, 0.562, y) * fade(-0.36, 0.44, z);
      const slash = y + 0.36 - 0.46 * a * a;
      const bars =
        max(line(slash, 0.006, 0.09), line(slash + 0.212, 0.017, 0.107)) *
        fade(0.391, 0.725, a) *
        fade(0.16, 0.55, z);
      const liner = line(y - 0.1 - 0.68 * (a - 0.681), 0.015, 0.07) * fade(0.53, 0.663, a) * front;
      const nape =
        (1 - front) *
        fade(0.16, 0.51, -z) *
        fade(-0.82, 0.45, y) *
        (0.51 + 0.49 * cos(23 * x + 2.9 * y));
      return c.lerp(color(p.stripe), max(brow, bars, liner, nape) * (tabby ? 0.91 : 0.34));
    },
    76,
  );
  muzzle(g, p);
  sculpt(
    coat,
    [0, 0.238, -0.042],
    [tabby ? 0.391 : 0.456, 0.542, tabby ? 0.36 : 0.417],
    (v) => {
      const { x, y, z } = v;
      v.x *= 1 - 0.18 * y;
      const back = color(p.stripe).lerp(color(p.coat), 0.65 + 0.28 * y);
      if (!tabby) return back.lerp(color(p.bridge), fade(0.25, 1, -z) * 0.31);
      const band = 0.5 + 0.5 * cos(22 * y + 0.94 * z + 2.57 * x * x);
      back.lerp(color(p.stripe), 0.59 * fade(0.64, 0.945, band));
      return back.lerp(color(p.chin), 0.8 * fade(0.59, 1, -z));
    },
    42,
  );
  const collar = group(coat, 0, 0.529, -0.113);
  collar.rotation.x = PI / 2 + 0.1;
  const radius = tabby ? 0.347 : 0.392;
  part(collar, new T.TorusGeometry(radius, 0.035, 10, 40), p.collar, 0, 0, 0, 1, 1.039, 1.35);
  part(collar, new T.TorusGeometry(radius, 0.012, 6, 40), 0x273345, 0, 0, 0.037, 1, 1.039, 1);
}

// A low, loose curl for Potato and a high question-mark hook for Beavis.
// Use distance down the curve for the rings so they stay even in the bend.
function hookedTail(hip, p) {
  const tabby = p === silver;
  const tail = group(hip, 0, 0.029, 0.177);
  const points =
    p === pearl
      ? [
          [0, 0, 0],
          [0.217, 0.025, 0.272],
          [0.667, 0.146, 0.436],
          [0.932, 0.354, 0.391],
          [1.037, 0.619, 0.265],
          [1.101, 0.698, 0.127],
        ]
      : tabby
        ? [
            [0, 0, 0],
            [0.38, 0.058, 0.32],
            [0.751, 0.343, 0.36],
            [0.917, 0.826, 0.353],
            [0.935, 1.05, 0.32],
            [0.805, 1.147, 0.31],
            [0.713, 1.071, 0.3],
          ]
        : [
            [0, 0, 0],
            [-0.23, -0.104, 0.31],
            [-0.674, -0.186, 0.409],
            [-0.923, -0.07, 0.328],
            [-1.045, 0.251, 0.186],
            [-0.953, 0.401, 0.132],
          ];
  const arc = new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v)));
  const r = tabby ? 0.084 : 0.094;
  const m = part(tail, new T.TubeGeometry(arc, 62, r, 10, false), p.coat, 0, 0, 0);
  const { color: c, uv } = m.geometry.attributes;
  for (let i = 0; i < c.count; i++) {
    const t = uv.getX(i);
    const band = fade(0.39, 0.74, 0.5 + 0.5 * cos(14 * PI * t + 0.38));
    const col = color(p.coat).lerp(
      color(p.stripe),
      p === pearl
        ? 0.3 * band * (1 - t) + fade(0.025, 0.84, t)
        : tabby
          ? max(band * 0.91, fade(0.918, 0.947, t))
          : 0.37 * t,
    );
    c.setXYZ(i, col.r, col.g, col.b);
  }
  ball(tail, p === slate ? p.coat : p.stripe, ...points.at(-1), r);
  return bake(tail);
}

function curledTail(hip, p) {
  const tail = group(hip, 0, 0.028, 0.238);
  const dark = p === midnight;
  sculpt(
    tail,
    [0, 0, 0],
    [1, 1, 1],
    (v) => {
      const { x, y, z } = v,
        t = (1 + y) / 2,
        a = t * 3.58 - 0.789;
      const radius = (dark ? 0.108 : 0.083) * Math.min(1, 1.6 * Math.sqrt(1 - y * y));
      const u = x * radius,
        forward = z * radius;
      v.x = 0.54 * (sin(a) + 0.71) - sin(a) * u;
      v.y = 0.495 * (0.704 - cos(a)) + cos(a) * u;
      v.z = 0.297 * sin(2.61 * t) - forward;
      const stripe = 0.5 + 0.5 * cos(44 * t);
      return color(p.coat).lerp(color(p.stripe), 0.77 * fade(0.363, 0.785, stripe));
    },
    44,
  );
  tail.scale.x = dark ? 1 : -1;
  return tail;
}

function feline(hip, coat, p) {
  const head = group(hip),
    pivot = group(head),
    fur = group(pivot);
  pivot.rotation.y = PI;
  const short = p.short;
  const grey = p === slate || p === silver || p === pearl;
  const earAngle = p.earAngle ?? (short ? 0.157 : 0.328);
  if (p === pearl) lynxPoint(fur, coat, p);
  else if (p === piebald) patches(fur, coat, p);
  else if (grey) greyShorthair(fur, coat, p);
  else if (short) shorthair(fur, coat, p);
  else {
    ruff(fur, coat, p);
    longhairFace(fur, p);
  }
  const eyes = sides.map((k) => eye(pivot, k, p)),
    ears = sides.map((k) => ear(pivot, k, p));
  bake(fur);
  const tail =
      p === piebald
        ? blackTail(hip)
        : grey
          ? hookedTail(hip, p)
          : short
            ? curledTail(hip, p)
            : brush(hip, p),
    tag = short ? null : pendant(pivot, p);
  return {
    head,
    fur: p.leg,
    sleeve: p === piebald ? white : p.leg,
    forearm: p === piebald ? (k) => (k < 0 ? p.stripe : white) : undefined,
    paw: p === pearl ? p.chin : p.paw,
    forepaw: p === pearl ? () => p.paw : undefined,
    cuff: short ? null : p === marmalade ? p.leg : p.stripe,
    animate(t, speed, tilt, lift) {
      const u = t + p.phase;
      head.position.y +=
        p === sable ? 0.186 : p === biscuit ? 0.18 : p === midnight ? 0.088 : 0.147;
      head.rotation.x += 0.063 + 0.091 * tilt;
      head.rotation.z += p.tilt + 0.053 * sin(2.103 * u) + 0.147 * tilt;
      // The lids settle first, then the ears turn out and the chin drifts down.
      const rest = p === pearl ? (1 - fade(0.04, 0.64, speed)) * (1 - tilt) : 0;
      const doze = (delay) => rest * fade(0.125, 0.967, cos(1.32 * (u - 3.42 - delay)));
      const blink =
        p === pearl
          ? 1 - 0.57 * doze(0) - 0.39 * fade(0.974, 1, cos(1.32 * (u - 3.548)))
          : clamp((abs(((u + 8) % 4.427) - 2.58) - 0.024) * 10, 0.048, 1);
      if (p === pearl) {
        head.rotation.x += 0.069 - 0.158 * doze(0.175);
        head.rotation.z += 0.142 * doze(0.26);
      }
      if (p === piebald) {
        // A curious double take, then chin up again.
        const peek = fade(0.17, 0.91, cos(1.62 * u)) * (1 - 0.71 * speed);
        head.rotation.z -= 0.306 * peek;
        head.rotation.x += 0.115 * peek;
      }
      for (let i = 0; i < 2; i++) {
        eyes[i].scale.y = blink;
        const k = sides[i],
          twitch = max(0, cos(3.05 * u + 0.97 * k)) ** 22;
        ears[i].rotation.z = -k * (earAngle + 0.168 * twitch + 0.118 * speed + 0.11 * lift);
        ears[i].rotation.x = 0.25 * speed + 0.14 * lift;
        if (p === pearl) {
          ears[i].rotation.z -= k * (0.73 * doze(0.09 + k * 0.049) + 0.305 * speed);
          ears[i].rotation.x += 0.37 * speed;
        }
      }
      tail.rotation.z =
        (p === silver || p === piebald ? 0.42 : 1) * (0.212 * sin(3.18 * u) + 0.293 * lift);
      tail.rotation.y = 0.18 * sin(2.7 * u);
      if (tag) tag.rotation.z = 0.139 * sin(4 * u) + 0.377 * tilt;
    },
  };
}
export const moose = (hip, coat) => feline(hip, coat, sable);
export const pepper = (hip, coat) => feline(hip, coat, tux);
export const gaara = (hip, coat) => feline(hip, coat, marmalade);
export const theo = (hip, coat) => feline(hip, coat, midnight);
export const milo = (hip, coat) => feline(hip, coat, biscuit);
export const potato = (hip, coat) => feline(hip, coat, slate);
export const beavis = (hip, coat) => feline(hip, coat, silver);
export const leena = (hip, coat) => feline(hip, coat, pearl);
export const olive = (hip, coat) => feline(hip, coat, piebald);
