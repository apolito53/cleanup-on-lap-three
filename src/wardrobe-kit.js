import * as T from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { ball, bead, box, cyl, cone, group, bar, part, PI, sin, cos, ink } from './shapes.js';
export { ball, bead, box, cyl, cone, group, bar, part, PI, sin, cos, ink };
export { lock, sculpt } from './pets/fur.js';

export const gold = 0xffbd18,
  lemon = 0xffeb4f,
  orange = 0xff6813,
  red = 0xe71d38,
  lime = 0x9cdd29,
  green = 0x179361,
  mint = 0x29eed0,
  blue = 0x2860cb,
  sky = 0x4fc8ff,
  pink = 0xff458d,
  blush = 0xffabcc,
  grape = 0x6132a4,
  violet = 0x9945df,
  cream = 0xfff7dc,
  snow = 0xfffdff,
  black = 0x18152b,
  steel = 0x7989ac,
  silver = 0xd2e5f7,
  brown = 0x6c2a1d,
  tan = 0xbe6527,
  sides = [-1, 1];
export function ring(g, c, x, y, z, r, w, flat = false) {
  const m = part(g, new T.TorusGeometry(r, w, 6, 24), c, x, y, z);
  if (flat) m.rotation.x = PI / 2;
  return m;
}
export function tube(g, c, coords, r, closed = false) {
  const arc = new T.CatmullRomCurve3(
    coords.map((p) => new T.Vector3(...p)),
    closed,
  );
  return part(g, new T.TubeGeometry(arc, coords.length * 4, r, 6, closed), c, 0, 0, 0);
}
// Bevel cutouts at a fixed size before positioning. All shapes must carry an
// index, normals and UVs to be batched into the same mesh as the fur.
export function cut(g, c, x, y, z, points, depth = 0.03, bevel = 0.007) {
  const path = new T.Shape(points.map((p) => new T.Vector2(...p)));
  const geo = new T.ExtrudeGeometry(path, {
    depth,
    bevelEnabled: !!bevel,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 1,
  });
  return part(g, mergeVertices(geo), c, x, y, z - depth / 2);
}
export function star(g, c, x, y, z, radius, depth = 0.02) {
  return cut(
    g,
    c,
    x,
    y,
    z,
    Array.from({ length: 10 }, (_, i) => {
      const a = (i * PI) / 5,
        r = i % 2 ? radius * 0.49 : radius;
      return [r * sin(a), r * cos(a)];
    }),
    depth,
    0.003,
  );
}
export function bow(g, c, trim, x, y, z, scale) {
  const b = group(g, x, y, z);
  b.scale.setScalar(scale);
  for (const k of sides) {
    const loop = group(b);
    loop.rotation.z = k * 0.13;
    cone(loop, c, k * 0.18, 0, 0, 0.167, 0.305, 0.067).rotation.z = (k * PI) / 2;
    ball(loop, trim, k * 0.324, 0, 0, 0.041, 0.164, 0.164);
    ball(loop, c, k * 0.345, 0, 0, 0.025, 0.127, 0.127);
    bead(loop, trim, k * 0.165, 0.033, 0.116, 0.071, 0.013, 0.008).rotation.z = k * 0.28;
  }
  ball(b, trim, 0, 0, 0, 0.097, 0.116, 0.123);
  return b;
}
export function flower(g, c, x, y, z, r) {
  const f = group(g, x, y, z);
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3;
    bead(f, c, r * 0.61 * sin(a), r * 0.61 * cos(a), 0, r * 0.29, r * 0.48, r * 0.22).rotation.z = -a;
  }
  bead(f, gold, 0, 0, r * 0.18, r * 0.43, r * 0.43, r * 0.29);
  return f;
}
export function fries(g, x, y, z, r) {
  const pack = group(g, x, y, z);
  pack.scale.set(r, r, r * 0.64);
  cone(pack, red, 0, 0.128, 0, 0.227, 0.333, 0.29);
  ring(pack, gold, 0, 0.285, 0, 0.29, 0.016, true);
  for (let j = -1; j <= 1; j++)
    for (let i = -2; i <= 2; i++) {
      const h = 0.22 + 0.111 * (0.5 + 0.5 * sin(i * 4 + j * 3));
      const chip = box(
        pack,
        (i + j) % 2 ? gold : 0xffdd5f,
        i * 0.103,
        0.269 + h / 2,
        j * 0.112,
        0.078,
        h,
        0.088,
      );
      chip.rotation.set(j * 0.29, i * 0.44, -i * 0.157);
    }
  for (const k of sides) star(pack, cream, 0, 0.131, k * 0.272, 0.112);
}
