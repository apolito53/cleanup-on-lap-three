import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const colors = [
  0xff6b10, 0x00cdec, 0xbf63ff, 0xb2e225, 0xff3968, 0xffc521, 0x3571fc, 0xe752ba, 0x08b381,
  0xe63217, 0x7785a9, 0x86efac, 0xff9d3c, 0x17e4bb, 0x9651ed, 0x35de85,
];
export const ink = 0x172342,
  rubber = 0x172032,
  milk = 0xfffbeb,
  steel = 0xa4bed2;
export const { sin, cos, PI, abs, max, min } = Math,
  clamp = (v, a, b) => Math.max(a, Math.min(v, b)),
  mix = (a, b, f) => a + (b - a) * f;
export const vec = (...p) => new T.Vector3(...p);
const matte = new T.MeshPhongMaterial({ vertexColors: true, shininess: 21, specular: 0x19191b });
const plain = new T.MeshLambertMaterial({ vertexColors: true });
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  if (parent) parent.add(g);
  g.position.set(x, y, z);
  return g;
}
const cube = new T.BoxGeometry(),
  oval = new T.SphereGeometry(1, 14, 10),
  pipe = new T.CylinderGeometry(1, 1, 1, 10),
  block = new T.SphereGeometry(1, 8, 6);
function shade(geo, c) {
  let col = new T.Color(c),
    n = geo.attributes.position.count,
    a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) col.toArray(a, i * 3);
  geo.setAttribute('color', new T.BufferAttribute(a, 3));
  return geo;
}
export function part(g, geo, c, x, y, z, w = 1, h = 1, l = 1) {
  let m = new T.Mesh(shade(geo.clone(), c), matte);
  m.position.set(x, y, z);
  m.scale.set(w, h, l);
  g.add(m);
  return m;
}
export const ball = (g, c, x, y, z, w, h = w, l = w) => part(g, oval, c, x, y, z, w, h, l),
  bead = (g, c, x, y, z, w, h = w, l = w) => part(g, block, c, x, y, z, w, h, l),
  box = (g, c, x, y, z, w, h, l) => part(g, cube, c, x, y, z, w, h, l),
  cyl = (g, c, x, y, z, r, h) => part(g, pipe, c, x, y, z, r, h, r),
  cone = (g, c, x, y, z, r, h, r2 = 0) => part(g, new T.CylinderGeometry(r2, r, h, 12), c, x, y, z);
export function link(m, a, b, r) {
  const d = b.clone().sub(a);
  m.position.copy(a).lerp(b, 0.5);
  m.scale.set(r, d.length(), r);
  m.quaternion.setFromUnitVectors(vec(0, 1, 0), d.normalize());
  return m;
}
export const bar = (g, c, a, b, r) => link(cyl(g, c, 0, 0, 0, 1, 1), vec(...a), vec(...b), r);
export function bake(g, lit = true) {
  const parts = [];
  g.updateWorldMatrix(true, true);
  const back = g.matrixWorld.clone().invert();
  g.traverse((o) => {
    if (!o.isMesh) return;
    let a = o.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(back, o.matrixWorld));
    parts.push(a);
  });
  if (!parts.length) return g;
  const joined = mergeGeometries(parts);
  g.clear();
  g.add(new T.Mesh(joined, lit ? matte : plain));
  joined.computeBoundingSphere();
  return g;
}
export function lights(s) {
  s.add(new T.HemisphereLight(0xfffcff, 0xa2bbe5, 1.92));
  let sun = new T.DirectionalLight(0xfff2d9, 2.05);
  sun.position.set(8, 16, 7);
  s.add(sun);
  let rim = new T.DirectionalLight(0xc1efff, 1.53);
  rim.position.set(-4, 5, -10);
  s.add(rim);
}
