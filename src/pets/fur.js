import * as T from 'three';
import { group, part, bake, ball, bead, PI, sin, cos, max, vec } from '../shapes.js';
// Shape a unit sphere and bake a coat colour for each vertex in one pass.
export function sculpt(g, where, scale, paint, steps = 24) {
  const mesh = part(
    g,
    new T.SphereGeometry(1, steps, Math.ceil(steps * 0.65)),
    0xffffff,
    ...where,
    ...scale,
  );
  const { position: p, color: c } = mesh.geometry.attributes;
  const v = vec();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const col = paint(v);
    p.setXYZ(i, v.x, v.y, v.z);
    c.setXYZ(i, col.r, col.g, col.b);
  }
  mesh.geometry.computeVertexNormals();
  return mesh;
}

// Rounded, tapered locks. The three points trace a curve from the roots to the tip.
// Use an elliptical section so the silhouette reads even when viewed from behind.
export function lock(g, color, a, b, c, width, depth) {
  const pos = [],
    idx = [],
    uv = [];
  const rings = 9,
    steps = 10;
  for (let i = 0; i <= rings; i++) {
    const t = i / rings,
      u = 1 - t;
    const [x, y, z] = a.map((v, k) => v * u * u + 2 * b[k] * u * t + c[k] * t * t);
    const dx = u * (b[0] - a[0]) + t * (c[0] - b[0]),
      dy = u * (b[1] - a[1]) + t * (c[1] - b[1]);
    const len = Math.hypot(dx, dy) || 1;
    const profile = max(0.002, sin(PI * t) ** 0.59) * (1.28 - 0.74 * t);
    for (let j = 0; j < steps; j++) {
      const ang = (2 * PI * j) / steps,
        v = width * profile * cos(ang);
      pos.push(x - (v * dy) / len, y + (v * dx) / len, z + depth * profile * sin(ang));
      uv.push(j / steps, t);
      if (i < rings) {
        const k = i * steps + j,
          n = i * steps + ((j + 1) % steps);
        idx.push(k, n, k + steps, k + steps, n, n + steps);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setIndex(idx);
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  return part(g, geo, color, 0, 0, 0);
}

export function bandana(hip, coat, main, trim, side) {
  for (let [y, r, s, c] of [
    [0.399, 0.33, 0.064, main],
    [0.38, 0.389, 0.013, trim],
    [0.437, 0.378, 0.012, trim],
  ]) {
    part(coat, new T.TorusGeometry(r, s, 8, 26), c, 0, y, -0.076, 1, 0.91, 1).rotation.x = PI / 2;
  }
  const knot = group(hip, side * 0.296, 0.403, 0.139);
  ball(knot, main, 0, 0, 0, 0.111, 0.089, 0.099);
  for (let k of [-1, 1]) {
    const streamer = group(knot);
    streamer.rotation.z = side * k * 0.39;
    const flap = lock(
      streamer,
      main,
      [0, 0, 0],
      [side * 0.239, 0.066, k * 0.051 + 0.246],
      [side * 0.47, -0.048, 0.438],
      0.095,
      0.044,
    );
    const { color, uv } = flap.geometry.attributes;
    const stripe = new T.Color(trim);
    for (let i = 0; i < color.count; i++) {
      const t = uv.getY(i);
      if (t > 0.54 && t < 0.59) color.setXYZ(i, stripe.r, stripe.g, stripe.b);
    }
  }
  return bake(knot);
}

export function glassEye(parent, k, x, y, z, iris) {
  const eye = group(parent, k * x, y, z);
  eye.rotation.y = k * 0.274;
  ball(eye, 0x211724, 0, 0, 0, 0.141, 0.129, 0.073);
  ball(eye, 0xffdeb8, k * 0.001, -0.01, 0.012, 0.128, 0.111, 0.074);
  ball(eye, 0x301c1c, -k * 0.009, 0.003, 0.031, 0.117, 0.117, 0.074);
  ball(eye, iris, -k * 0.01, -0.01, 0.041, 0.103, 0.101, 0.072);
  ball(eye, 0x140f1b, -k * 0.012, 0.011, 0.063, 0.093, 0.098, 0.064);
  ball(eye, 0xffffff, -0.044, 0.052, 0.118, 0.027, 0.028, 0.014);
  bead(eye, 0xfff6db, 0.045, -0.04, 0.106, 0.012);
  return bake(eye);
}
export function snoot(fur, y, z, size) {
  const g = group(fur, 0, y, z);
  g.scale.setScalar(size);
  const black = 0x201c27;
  ball(g, black, 0, 0, 0, 0.143, 0.098, 0.099);
  ball(g, black, 0, -0.037, 0.004, 0.102, 0.062, 0.078);
  for (let k of [-1, 1]) {
    ball(g, 0x0a0710, 0.073 * k, -0.008, 0.079, 0.04, 0.032, 0.012).rotation.set(
      0.12,
      k * 0.462,
      -k * 0.58,
    );
  }
  ball(g, 0x756975, -0.034, 0.06, 0.077, 0.044, 0.011, 0.009).rotation.z = 0.16;
}
