import * as T from 'three';
import { group, part, ball, bead, bake, vec, sin, abs, PI, clamp } from './shapes.js';
import { sculpt, lock } from './pets/fur.js';

const coal = 0x292332,
  silver = 0x807e8e,
  cream = 0xfff1d7,
  pink = 0xff988e;
const fade = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const tint = (hex) => new T.Color(hex);

function face(g) {
  // The white wedge runs from between the ears to the point of the nose.
  sculpt(
    g,
    [0, 0.06, -0.031],
    [0.558, 0.47, 0.49],
    (v) => {
      const { x, y, z } = v;
      const a = abs(x);
      v.x *= 1 - 0.204 * y - 0.195 * z;
      v.z += 0.106 * y;
      const mask = fade(0.014, 0.246, z + 0.129 - 0.575 * y - 0.397 * a + 0.035 * sin(21 * x));
      const c = tint(0x353340)
        .lerp(tint(0x999399), fade(-1, 1, y))
        .lerp(tint(cream), mask);
      const ring = Math.hypot((a - 0.563) / 0.286, (y - 0.022) / 0.371);
      c.lerp(tint(0x55444b), 1 * fade(0.44, 0.71, z) * (1 - fade(0.583, 1.24, ring)));
      const blush = Math.hypot((a - 0.716) / 0.236, (y + 0.254) / 0.152);
      return c.lerp(tint(0xff9987), 0.89 * fade(0.355, 0.53, z) * (1 - fade(0.14, 1, blush)));
    },
    56,
  );
  for (const k of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const y = 0.004 - 0.12 * i;
      lock(
        g,
        [0xffefd4, 0xf9e2c5][i],
        [k * 0.244, y + 0.039, 0.115],
        [k * (0.501 - i * 0.04), y - 0.15, 0.191],
        [k * (0.661 - 0.072 * i), y + 0.087 - 0.074 * i, 0.111],
        0.112,
        0.15,
      );
    }
  }
  // A little open smile below the pointed muzzle, with two tiny canines.
  ball(g, 0xedd7c2, 0, -0.2, 0.467, 0.217, 0.124, 0.212);
  ball(g, 0x3b1f2c, 0, -0.172, 0.54, 0.224, 0.125, 0.192);
  ball(g, 0xee7585, 0, -0.246, 0.632, 0.103, 0.043, 0.086);
  for (const k of [-1, 1]) {
    sculpt(
      g,
      [k * 0.135, -0.204, 0.666],
      [0.039, 0.052, 0.043],
      (v) => {
        v.x *= 1 + 0.58 * v.y;
        v.z *= 1 + 0.58 * v.y;
        return tint(0xfffcf0);
      },
      16,
    );
  }
  sculpt(
    g,
    [0, -0.06, 0.366],
    [0.313, 0.205, 0.542],
    (v) => {
      const { y, z } = v;
      v.x *= 1 - 0.606 * z;
      v.y = y * (1 - 0.391 * z) - 0.107 * z;
      return tint(0xe3cbb7).lerp(tint(0xfff6df), fade(-0.89, 0.13, y));
    },
    44,
  );
  for (const k of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const a = -0.044 - i * 0.046;
      lock(
        g,
        0x533941,
        [k * 0.105, a, 0.652],
        [k * 0.457, a + 0.021 - i * 0.064, 0.659],
        [k * (0.698 - i * 0.024), a + 0.008 - 0.099 * i, 0.492],
        0.0048,
        0.0044,
      );
      bead(g, 0x956853, k * (0.154 + 0.022 * (i % 2)), a - 0.008, 0.658 - 0.039 * (i % 2), 0.011);
    }
  }
  for (let i = 0; i < 3; i++) {
    const x = -0.164 + i * 0.103;
    lock(
      g,
      i === 1 ? 0x85818d : 0x77727f,
      [x, 0.428, 0.042],
      [x - 0.039, 0.57 + i * 0.008, 0.12],
      [x + 0.146, 0.546 + 0.079 * (i % 2), 0.098],
      0.072,
      0.073,
    );
  }
  bake(g);
}

function ear(pivot, k) {
  const g = group(pivot, k * 0.358, 0.327, -0.072);
  // Flared, dark ears with a thin shell-pink edge and a cupped inner surface.
  sculpt(
    g,
    [k * 0.056, 0.083, 0],
    [0.174, 0.225, 0.078],
    (v) => {
      const { x, y, z } = v;
      v.x = x * (1 + 0.225 * y) + k * 0.26 * y;
      v.z = z - 0.429 * fade(0.33, 1, z) - k * x * 0.529;
      const c = tint(coal).lerp(tint(0xf7aa9f), fade(0.619, 0.704, y - 0.17 * k * x));
      return c.lerp(tint(0x98575b), fade(0.597, 0.71, z) * (0.272 + 0.49 * fade(-0.4, 0.93, y)));
    },
    32,
  );
  ball(g, 0x483443, -k * 0.06, 0.005, 0.056, 0.073, 0.079, 0.038);
  return bake(g);
}

function eye(pivot, k) {
  const g = group(pivot, k * 0.269, 0.082, 0.349);
  g.rotation.y = k * 0.535;
  ball(g, 0x442f37, 0, 0, 0, 0.116, 0.123, 0.084);
  ball(g, 0x1a1320, 0, 0.007, 0.017, 0.111, 0.112, 0.085);
  ball(g, 0x090a17, 0, 0.011, 0.032, 0.106, 0.101, 0.078);
  ball(g, 0xffffff, -0.037, 0.05, 0.102, 0.031, 0.031, 0.015);
  bead(g, 0xffe0bb, 0.042, -0.03, 0.099, 0.014);
  return bake(g);
}

function nose(pivot) {
  const g = group(pivot, 0, -0.066, 0.89);
  sculpt(
    g,
    [0, 0, 0],
    [0.119, 0.088, 0.092],
    (v) => {
      v.x *= 1 + 0.26 * v.y;
      return tint(0xc73761).lerp(tint(0xff9093), fade(-0.98, 0.61, v.y));
    },
    28,
  );
  for (const k of [-1, 1]) {
    ball(g, 0x972c46, k * 0.064, -0.006, 0.071, 0.023, 0.012, 0.012).rotation.z = k * 0.43;
  }
  ball(g, 0xffcebb, -0.025, 0.046, 0.077, 0.029, 0.009, 0.009);
  return bake(g);
}

function curl(hip) {
  const tail = group(hip, 0.049, 0.031, 0.35);
  const path = new T.CatmullRomCurve3([
    vec(0, 0, 0),
    vec(0.177, -0.068, 0.29),
    vec(0.553, -0.067, 0.383),
    vec(0.846, 0.094, 0.314),
    vec(0.94, 0.365, 0.235),
    vec(0.823, 0.527, 0.22),
    vec(0.661, 0.47, 0.242),
    vec(0.651, 0.36, 0.284),
  ]);
  // Taper the continuous tube in its local frame, from a furry base to a bare tip.
  const segments = 44,
    geo = new T.TubeGeometry(path, segments, 1, 10);
  const p = geo.attributes.position,
    uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const t = uv.getX(i);
    const v = vec()
      .fromBufferAttribute(p, i)
      .lerp(path.getPointAt(t), 1 - (0.094 - 0.064 * t));
    p.setXYZ(i, v.x, v.y, v.z);
  }
  const mesh = part(tail, geo, pink, 0, 0, 0);
  const colors = mesh.geometry.attributes.color;
  for (let i = 0; i < p.count; i++) {
    const t = uv.getX(i);
    const c = tint(0x423747)
      .lerp(tint(pink), fade(0.193, 0.291, t))
      .multiplyScalar(1 - 0.106 * (Math.round(t * segments) % 2));
    colors.setXYZ(i, c.r, c.g, c.b);
  }
  ball(tail, pink, ...path.getPointAt(1).toArray(), 0.03);
  return bake(tail);
}

export function steve(hip, coat) {
  const head = group(hip),
    pivot = group(head);
  pivot.rotation.y = PI;
  face(group(pivot));
  const eyes = [-1, 1].map((k) => eye(pivot, k)),
    ears = [-1, 1].map((k) => ear(pivot, k)),
    sniffer = nose(pivot);
  const tail = curl(hip);
  sculpt(
    coat,
    [0, 0.156, 0.019],
    [0.675, 0.577, 0.537],
    (v) => {
      const { x, y, z } = v;
      v.x *= 1 - 0.174 * y;
      v.z = z * (1 - 0.145 * y) + 0.07 - 0.109 * y;
      const bib = fade(0.391, 0.534, -z + 0.24 * y + 0.027 * sin(29 * x));
      return tint(0x474456)
        .lerp(tint(silver), fade(-1, 0.5, y))
        .lerp(tint(0xe8ded0), bib);
    },
    40,
  );
  for (const k of [-1, 1]) {
    ball(coat, 0x595865, k * 0.387, -0.09, 0.14, 0.261, 0.236, 0.313);
  }
  return {
    head,
    fur: coal,
    sleeve: coal,
    paw: pink,
    cuff: coal,
    animate(t, speed, tilt, lift) {
      const sniff = 0.5 + 0.5 * sin(18 * t);
      head.position.y += 0.135 + 0.015 * sin(3.54 * t);
      head.rotation.x += 0.101 + 0.037 * sin(3.54 * t) + 0.095 * tilt;
      head.rotation.z += 0.077 * sin(2.68 * t);
      sniffer.position.y = -0.068 + 0.017 * sniff;
      sniffer.scale.setScalar(0.971 + 0.081 * sniff);
      const blink = clamp(12 * abs(((t + 10) % 3.65) - 1.765), 0.045, 1);
      for (let i = 0; i < 2; i++) {
        eyes[i].scale.y = blink;
        ears[i].rotation.x = -0.34 * speed + 0.062 * sin(t * 7 + i) + 0.23 * lift;
        ears[i].rotation.z = (2 * i - 1) * (0.046 * sin(t * 4.63 + i) - 0.18 * tilt);
      }
      tail.rotation.y = 0.247 * sin(t * 3.28) + 0.28 * speed;
      tail.rotation.z = 0.158 * sin(t * 4.35) + 0.067 * speed + 0.39 * lift;
    },
  };
}
