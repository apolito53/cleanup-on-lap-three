// Edible skylines and the very small inhabitants of the lunar circuit.
import * as T from 'three';
import {
  group,
  box,
  cone,
  part,
  ball,
  bead,
  bar,
  cyl,
  bake,
  ink,
  milk,
  steel,
  vec,
  PI,
  sin,
  cos,
} from './shapes.js';

const pink = 0xff3166,
  blush = 0xff97cc,
  violet = 0x9646fc,
  gold = 0xffba1c;
const mint = 0x21dfbc,
  cyan = 0x33eaff,
  lime = 0xaff344,
  red = 0xf74040;
const cocoa = 0x652c32,
  fudge = 0x99432e,
  caramel = 0xe48037,
  biscuit = 0xffce74;
const jam = [pink, mint, violet, gold];
const white = 0xf7fbff,
  navy = 0x313869,
  lunar = 0x7976a6,
  dark = 0x3f3b6c;
const signs = [-1, 1];
const disc = new T.CylinderGeometry(1, 1, 1, 22);
const tau = 2 * PI;

function place(g, x, y, z, yaw, size = 1) {
  const p = group(g, x, y, z);
  p.rotation.y = yaw;
  p.scale.setScalar(size);
  return p;
}
function coin(g, color, x, y, z, radius, depth) {
  part(g, disc, color, x, y, z, radius, depth, radius).rotation.x = PI / 2;
}
function stripe(g, color, height, x, y, z, radius) {
  cyl(g, milk, x, y, z, radius, height);
  const step = height / 5;
  for (let n = -2; n <= 2; n++) cyl(g, color, x, y + n * step, z, radius * 1.025, step * 0.55);
}
function berries(g, count, color, radius, y, size) {
  for (let n = 0; n < count; n++) {
    const a = (tau * n) / count;
    bead(g, color, radius * cos(a), y, radius * sin(a), size);
  }
}

// Candy scenery. A raised spiral catches a different rim light on every bend.
function lolly(g, c) {
  stripe(g, blush, 8.6, 0, 3.4, 0, 0.23);
  coin(g, c, 0, 7.2, 0, 2.62, 0.73);
  coin(g, milk, 0, 7.2, 0, 2.38, 0.82);
  const path = [];
  for (let j = 0; j <= 48; j++) {
    const a = (5.75 * PI * j) / 48,
      r = 0.093 + j * 0.047;
    path.push(vec(r * cos(a), 7.2 + r * sin(a), 0.4));
  }
  part(g, new T.TubeGeometry(new T.CatmullRomCurve3(path), 56, 5 / 24, 5), c, 0, 0, 0);
  for (const k of signs) {
    bead(g, c, k * 0.67, 4.28, 0.13, 0.75, 0.51, 0.33).rotation.z = k * 0.34;
    box(g, c, k * 0.44, 3.71, 0, 0.36, 1.17, 0.14).rotation.z = k * 0.57;
  }
  bead(g, gold, 0, 4.17, 0.38, 0.39);
}
function arch(g, c) {
  for (const k of signs) stripe(g, c, 5.8, 4.55 * k, 2.45, 0, 0.91);
  const band = new T.TorusGeometry(4.55, 0.91, 8, 3, PI / 12);
  for (let n = 0; n < 12; n++) {
    part(g, band, n % 2 ? milk : c, 0, 5.35, 0).rotation.z = (PI * n) / 12;
  }
}
function gumdrop(g, x, z, c, r) {
  cone(g, c, x, 0.27 * r, z, r, 1.04 * r, 0.8 * r);
  bead(g, c, x, 0.78 * r, z, r * 0.8, r * 0.63, r * 0.8);
  bead(g, milk, x - 0.39 * r, 1.11 * r, z + 0.51 * r, 0.14 * r);
}
function lawn(g, v) {
  bead(g, 0x62d695, 10, -1.7, 1, 10.6, 5 + v, 9.8);
  if (v !== 2) arch(place(g, 10, 1.5, -1, -0.78, v ? 0.94 : 1.36), v ? violet : red);
  else for (const k of signs) gumdrop(g, 11, 4 * k, k > 0 ? gold : blush, k > 0 ? 5.1 : 7.2);
  const p = place(g, 2, 0, -2, -0.57, 1.14 + v * 0.08);
  p.rotation.z = v % 2 ? -0.11 : 0.085;
  lolly(p, jam[v]);
  if (v % 2) lolly(place(g, 2.6, -0.1, 4, -0.83, 0.67), pink);
  for (let n = 0; n < 4; n++)
    gumdrop(g, 0.1 + (n % 2), n * 4.5 - 6.5, jam[(v + n + 1) % 4], 1.44 - n * 0.15);
}
function chocolate(g, c) {
  // A foil jacket with a torn top edge, leaving two rows of squares exposed.
  box(g, cocoa, 0, 5, 0, 6.4, 11, 0.9);
  for (let a = -1; a <= 1; a++)
    for (let j = 0; j < 3; j++) {
      const x = a * 2.08,
        y = 9.42 - j * 2.08;
      box(g, fudge, x, y, 0.44, 1.92, 1.92, 0.58);
      box(g, 0xba633b, x, y + 0.73, 0.735, 1.5, 0.16, 0.1);
    }
  box(g, c, 0, 2.22, 0, 6.72, 5.8, 1.62);
  box(g, biscuit, 0, 4.9, 0, 6.81, 0.48, 1.68);
  for (let n = -2; n <= 2; n++)
    box(g, milk, 1.23 * n, 5.38, 0.84, 1.21, 1.21, 0.19).rotation.z = PI / 4;
  coin(g, gold, 0, 2.8, 0.86, 1.47, 0.15);
  coin(g, milk, 0, 2.8, 0.97, 1.09, 0.15);
  bead(g, red, 0, 2.68, 1.13, 0.65, 0.67, 0.31);
  for (const k of signs) {
    bead(g, 0x158f47, k * 0.27, 3.27, 1.28, 0.5, 0.18, 0.15).rotation.z = 0.48 * k;
    bead(g, gold, k * 0.26, 2.76, 1.425, 0.067, 0.104, 0.05);
  }
  bead(g, gold, 0, 2.41, 1.425, 0.067, 0.104, 0.05);
}
function cookie(g) {
  coin(g, caramel, 0, 2.29, 0, 2.65, 0.83);
  coin(g, biscuit, 0, 2.29, 0.2, 2.5, 0.67);
  for (let n = 0; n < 10; n++) {
    const a = 2.4 * n,
      r = Math.sqrt(n) * 0.702;
    bead(g, n % 3 ? cocoa : fudge, r * sin(a), 2.29 + r * cos(a), 0.55, 0.31, 0.36, 0.2);
  }
}
function canyon(g, v) {
  const mesa = place(g, 11, -2, -1, -0.21, 1 + (v % 3) * 0.32);
  for (let layer = 0; layer < 4; layer++) {
    const r = 6.72 - layer * 0.73,
      y = 2.82 * layer;
    cone(mesa, layer % 2 ? cocoa : fudge, 0, y, 0, r, 2.86, r - 0.72);
    cyl(mesa, layer === 3 ? caramel : biscuit, 0, y + 1.39, 0, r - 0.49, 0.44);
  }
  if (v !== 2) {
    const bar = place(g, 3.6, 0, v % 2 ? 4 : -3, -0.72, 1 + v * 0.1);
    bar.rotation.z = v === 1 ? 0.1 : -0.2;
    chocolate(bar, [pink, violet, mint, red][v]);
  }
  cookie(place(g, 1.8, 0, v % 2 ? -3 : 3.7, -0.53, v === 2 ? 1.7 : 0.86));
  for (let j = 0; j < 3; j++)
    bead(g, j === 1 ? milk : cocoa, 0, 0.34, 6.22 - j * 6.14, 1.48, 1.18, 1.53);
}
function cake(g, c) {
  // Shortbread windows, buttercream cornices, cherry finial.
  cyl(g, biscuit, 0, 3.24, 0, 2.3, 8.18);
  for (const y of [1.85, 4.6, 6.81]) {
    cyl(g, c, 0, y, 0, 2.35, 0.67);
    cyl(g, milk, 0, y + 0.15, 0, 2.47, 0.32);
  }
  for (let j = -1; j <= 1; j++) {
    const p = place(g, 0, 0, 0, j * 1.2);
    box(p, cocoa, 0, 3.32, 2.219, 0.79, 1.27, 0.26);
    coin(p, cocoa, 0, 3.96, 2.219, 0.39, 0.26);
    box(p, gold, 0, 3.42, 2.371, 0.18, 1.32, 0.1);
    box(p, gold, 0, 3.42, 2.371, 0.76, 0.14, 0.1);
  }
  cone(g, c, 0, 9.32, 0, 2.91, 4.54);
  berries(g, 10, milk, 2.35, 7.04, 0.77);
  cyl(g, milk, 0, 9.06, 0, 1.91, 0.27);
  cyl(g, milk, 0, 10.2, 0, 1.22, 0.2);
  bead(g, red, 0, 11.76, 0, 0.85);
  bar(g, 0x33854b, [0, 12.39, 0], [0.45, 13.1, 0], 0.12);
}
function heights(g, v) {
  const color = [pink, violet, mint, pink][v];
  bead(g, blush, 9, -2, 0, 9.3, 5.3, 9.5);
  if (v !== 2) cake(place(g, 9.2, 0, -2.1, -0.46, v % 2 ? 1.56 : 1.18), color);
  cake(place(g, 2.82, 0, 3.39, -0.7, v === 2 ? 1.25 : 0.81), v % 2 ? pink : violet);
  const b = place(g, 2.3, 0, -4.27, -0.7, 1.3);
  for (let j = 0; j < 3; j++) {
    cyl(b, jam[(j + v) % 4], 0, j * 1.3 + 0.28, 0, 1.84, 1.39);
    cyl(b, milk, 0, j * 1.3 + 0.31, 0, 1.92, 0.29);
  }
  for (let j = -2; j <= 2; j++)
    bead(g, milk, 0.54, 0.03, j * 3.07, 1.59, 1.73 - Math.abs(j) * 0.32, 1.95);
}

// Little pilots and roadside spectators share a soft, two-antenna silhouette.
function face(g, y, z, r) {
  for (const k of signs) {
    bead(g, ink, k * 0.39 * r, y, z, r * 0.18, r * 0.244, r * 0.125).rotation.z = -k * 0.21;
    bead(g, white, k * 0.39 * r - 0.047 * r, y + 0.09 * r, z + 0.104 * r, 0.055 * r);
    bead(g, pink, k * 0.63 * r, y - 0.19 * r, z - 0.124 * r, 0.121 * r, 0.067 * r, 0.059 * r);
  }
  bead(g, ink, 0, y - 0.186 * r, z + 0.051 * r, 0.124 * r, 0.102 * r, 0.05 * r);
}
function pilot(g, c) {
  ball(g, c, 0, 0.67, 0, 0.94, 0.77, 0.81);
  for (const k of signs) {
    bar(g, c, [k * 0.37, 1.15, 0], [k * 0.61, 1.67, 0], 0.06);
    bead(g, gold, k * 0.61, 1.67, 0, 0.162);
    bead(g, c, k * 0.98, 0.61, 0.05, 0.23, 0.11, 0.17).rotation.z = k * 0.47;
    bead(g, c, k * 0.62, 0.1, 0.74, 0.22, 0.16, 0.27);
  }
  face(g, 0.69, 0.76, 1);
}
function saucer(g) {
  bead(g, cyan, 0, 0.43, 0, 0.81, 0.37, 0.81);
  cone(g, navy, 0, 0.74, 0, 0.62, 0.53, 1.46);
  cyl(g, violet, 0, 1.08, 0, 1.47, 0.23);
  cone(g, white, 0, 1.31, 0, 1.49, 0.29, 1.04);
  berries(g, 10, gold, 1.395, 1.016, 0.166);
  pilot(place(g, 0, 1.35, 0, 0, 0.94), lime);
}
function rover(g) {
  box(g, navy, 0, 0.69, 0, 1.96, 0.57, 2.28);
  box(g, gold, 0, 0.94, 0, 2.16, 0.49, 2.41);
  box(g, milk, 0, 1.14, -0.02, 2.29, 0.17, 2.54);
  for (const k of signs) {
    for (const z of [-0.82, 0.84]) {
      cyl(g, ink, k * 1.16, 0.54, z, 0.54, 0.62).rotation.z = PI / 2;
      cyl(g, steel, k * 1.49, 0.54, z, 0.32, 0.11).rotation.z = PI / 2;
    }
    coin(g, cyan, k * 0.74, 0.85, 1.24, 0.18, 0.12);
  }
  cyl(g, ink, -0.76, 2.08, -0.91, 0.045, 2.33);
  bead(g, red, -0.76, 3.27, -0.91, 0.135);
  pilot(place(g, 0, 1.25, 0.09, 0), mint);
}
function rocket(g) {
  cyl(g, dark, 0, -0.34, 0, 4.44, 2.25);
  cyl(g, gold, 0, 0.82, 0, 4.34, 0.17);
  cone(g, ink, 0, 1.89, 0, 1.34, 1.96, 0.91);
  cone(g, red, 0, 2.76, 0, 1.37, 1.24, 2.08);
  cone(g, milk, 0, 7.13, 0, 2.08, 7.61, 2.41);
  cone(g, red, 0, 12.69, 0, 2.42, 3.64, 0.14);
  cyl(g, red, 0, 5.76, 0, 2.25, 0.58);
  cyl(g, gold, 0, 10.64, 0, 2.47, 0.34);
  coin(g, navy, 0, 8.18, 2.22, 1.32, 0.53);
  coin(g, cyan, 0, 8.18, 2.52, 0.99, 0.18);
  bead(g, white, -0.37, 8.56, 2.63, 0.18, 0.36, 0.1).rotation.z = -0.75;
  for (const k of signs) {
    box(g, red, k * 2.79, 3.12, 0, 1.31, 4.66, 1.33).rotation.z = k * 0.39;
    cyl(g, ink, k * 3.51, 1.19, 0, 0.86, 0.62);
  }
}
function explorer(g) {
  box(g, navy, 0, 1.52, -0.48, 1.58, 1.52, 0.8);
  ball(g, white, 0, 1.53, 0, 0.76, 0.88, 0.67);
  box(g, ink, 0, 1.45, 0.59, 0.73, 0.52, 0.18);
  box(g, cyan, 0, 1.54, 0.693, 0.55, 0.109, 0.05);
  for (const k of signs) {
    cyl(g, white, k * 0.36, 0.67, 0, 0.31, 0.92);
    box(g, navy, k * 0.36, 0.22, 0.11, 0.57, 0.44, 0.89);
    const top = k > 0 ? 2.58 : 1.12;
    bar(g, white, [k * 0.53, 1.82, 0], [k * 1.18, top, 0.14], 0.239);
    bead(g, gold, k * 1.18, top, 0.14, 0.314);
    bead(g, red, k * 0.96, 2.73, 0, 0.22, 0.38, 0.32);
  }
  cyl(g, red, 0, 2.06, 0, 0.73, 0.19);
  ball(g, white, 0, 2.84, 0, 1, 0.97, 0.98);
  ball(g, ink, 0, 2.85, 0.54, 0.916, 0.72, 0.64);
  ball(g, gold, 0, 2.83, 0.66, 0.795, 0.59, 0.57);
  bead(g, white, -0.32, 3.1, 1.13, 0.29, 0.092, 0.089).rotation.z = 0.33;
}
function dish(g) {
  cone(g, steel, 0, 0, 0, 1.1, 1.58, 3.32);
  cyl(g, navy, 0, 0.83, 0, 3.41, 0.22);
  cyl(g, white, 0, 0.99, 0, 3.22, 0.15);
  for (let j = 0; j < 4; j++)
    bar(g, ink, [cos((j * PI) / 2) * 2.8, 1, sin((j * PI) / 2) * 2.8], [0, 3.3, 0], 0.091);
  bead(g, red, 0, 3.44, 0, 0.52);
}
function base(g, v) {
  if (v % 2 === 0) rocket(place(g, 5.92, 0, 1.88, -0.69, v ? 0.9 : 1.24));
  else {
    cone(g, navy, 9, 1.11, -2, 7.55, 4.84, 6.1);
    bead(g, white, 9, 3.64, -2, 6.52, 5.07, 6.52);
    cyl(g, cyan, 9, 3.47, -2, 6.98, 0.89);
    cyl(g, gold, 9, 7.75, -2, 4.13, 0.39);
    cyl(g, ink, 9, 9.94, -2, 0.23, 4.61);
    bead(g, red, 9, 12.25, -2, 0.51);
  }
  if (v === 0 || v === 3) explorer(place(g, 0.52, -0.04, -4.8, -0.74, 1.92));
  else {
    const mast = place(g, 2.4, 0, 5.27, -0.49);
    cone(mast, steel, 0, 1, 0, 1.08, 4.1, 0.65);
    const panel = group(mast, 0, 3.73);
    panel.rotation.x = -0.49;
    box(panel, white, 0, 0, 0, 7.47, 3.82, 0.32);
    for (let j = -2; j <= 2; j++)
      for (const k of signs)
        box(panel, j % 2 ? 0x32449e : 0x28387e, j * 1.42, k * 0.912, 0.21, 1.31, 1.64, 0.17);
  }
  if (v === 1) cone(g, steel, 3.76, 2.75, -3.49, 1.29, 7.5, 0.48);
}
function crystals(g, c) {
  for (let j = -1; j <= 1; j++) {
    const p = group(g, 0, 0, j * 0.82);
    p.rotation.x = j * 0.42;
    const h = j ? 2.31 : 4.61;
    cone(p, j < 0 ? violet : c, 0, h / 2 - 0.44, 0, 0.91, h, 0.68);
    cone(p, j < 0 ? blush : white, 0, h - 0.09, 0, 0.7, 0.82);
  }
}
function craters(g, v) {
  bead(g, lunar, 12, -4, -2, 7.47, v % 2 ? 10 : 14, 8.42);
  cone(g, dark, 5.86, -0.04, 2.13, 6.51, 2.58, 4.95);
  cone(g, lunar, 5.86, 1.23, 2.13, 5.12, 0.88, 4.37);
  cyl(g, ink, 5.86, 1.69, 2.13, 3.86, 0.12);
  if (v === 3) explorer(place(g, 2.21, -0.07, -4.3, -0.74, 1.83));
  else crystals(place(g, 1, 0, -4.86, -0.41, 1.31), v % 2 ? cyan : mint);
  for (let n = 0; n < 5; n++)
    bead(
      g,
      n % 2 ? dark : lunar,
      0.51,
      0.145,
      6.11 - n * 3.22,
      0.64 + n * 0.24,
      0.57 + n * 0.37,
      1.4,
    );
}
function colony(g, v) {
  const c = [violet, 0x2565ff, pink, 0x19a39f][v];
  cone(g, navy, 8, 2.13, -2.31, 3.12, 6.84, 1.54);
  cyl(g, cyan, 8, 4.56, -2.31, 2.29, 0.73);
  const hut = group(g, 8, 5.4, -2.31);
  hut.scale.setScalar(1 + 0.142 * v);
  cone(hut, steel, 0, 0.81, 0, 1.85, 1.6, 5.91);
  cyl(hut, c, 0, 1.85, 0, 6.02, 0.65);
  berries(hut, 12, gold, 5.82, 1.93, 0.51);
  bead(hut, c, 0, 2.04, 0, 4.73, 3.66, 4.73);
  cyl(hut, cyan, 0, 3.29, 0, 4.49, 0.79);
  bar(hut, gold, [0, 5.61, 0], [0, 7.48, 0], 0.1);
  bead(hut, lime, 0, 7.48, 0, 0.66);
  for (const k of signs) {
    const shroom = place(g, k > 0 ? 1.85 : 0.77, -0.2, k * 5.95, 0, k > 0 ? 1.42 : 0.83);
    cone(shroom, mint, 0, 1.71, 0, 0.68, 4.1, 0.24);
    bead(shroom, c, 0, 3.52, 0, 1.84, 1.44, 1.84);
    cyl(shroom, cyan, 0, 3.19, 0, 1.94, 0.29);
  }
  pilot(place(g, 0.86, 0, -1.56, -0.7, 2.05), v % 2 ? mint : lime);
}

function donut(g) {
  const ring = new T.TorusGeometry(1.33, 0.64, 9, 20);
  part(g, ring, caramel, 0, 0, 0);
  part(g, ring, pink, 0, 0, 0.31, 1.02, 1.02, 0.77);
  for (let n = 0; n < 12; n++) {
    const a = (tau * n) / 12;
    box(
      g,
      [mint, milk, gold][n % 3],
      sin(a) * 1.31,
      cos(a) * 1.31,
      0.821,
      0.41,
      0.14,
      0.105,
    ).rotation.z = a * 1.5;
  }
}

// Each roadside diorama is a single shared mesh. The optional second mesh
// moves on the race clock, so spectators see the same flybys in a replay.
const templates = new Map();
function model(key, make) {
  if (!templates.has(key)) {
    const root = group();
    make(root);
    templates.set(key, bake(root, false).children[0]);
  }
  return templates.get(key).clone();
}
const sweetZones = [lawn, canyon, heights],
  moonZones = [base, craters, colony];
export function side(g, id, zone, i, k, animate) {
  const candy = id === 'candy';
  const layout = candy ? sweetZones[zone] : moonZones[zone];
  const v = (i + (k === 1 ? 0 : 3) + Math.floor(i / 4)) % 4;
  const root = group(g);
  root.scale.x = k;
  const terrain = model(id + '-' + zone + '-' + v, (p) => layout(p, v));
  terrain.scale.y = 0.98 + 0.13 * cos(i * 2.71 + k);
  root.add(terrain);
  const phase = i * 1.7 + k;
  if (!candy && zone === 0 && v === 1) {
    const antenna = model('dish', dish);
    root.add(antenna);
    antenna.position.set(3.76, 6.49 * terrain.scale.y, -3.49);
    animate((t) => antenna.rotation.set(0.83, -0.82 + 0.57 * sin(phase + t), 0, 'YXZ'));
  } else if (!candy && zone !== 0 && v % 2 === 0) {
    const ufo = model('saucer', saucer);
    root.add(ufo);
    ufo.scale.setScalar(1.56);
    animate((t) => {
      ufo.position.set(2.22, 5.5 + 1.18 * sin(phase + t * 1.98), 2 + 2.36 * cos(t + phase));
      ufo.rotation.set(0, -0.66 + 0.25 * cos(t + phase), 0.22 * sin(t * 2.3 + phase));
    });
  } else if (candy && v === 2) {
    const pastry = model('donut', donut);
    root.add(pastry);
    animate((t) => {
      pastry.position.set(0.54, 6.91 + 0.67 * sin(t + phase), zone === 0 ? 4.21 : -4.64);
      pastry.rotation.set(0, -0.73, t + phase);
    });
  }
}
function jelly(g) {
  // The wobbly crown and little feet read from the chase camera at speed.
  ball(g, mint, 0, 1.21, 0, 1.29, 1.36, 1.03);
  bead(g, mint, 0, 0.62, 0, 1.49, 0.58, 1.21);
  for (const k of signs) {
    bead(g, lime, k * 0.71, 0.28, 0.73, 0.61, 0.28, 0.54);
    bead(g, mint, k * 0.76, 2.16, 0, 0.41, 0.66, 0.4).rotation.z = -k * 0.29;
    cone(g, gold, k * 0.34, 2.72, 0.39, 0.221, 0.46);
  }
  cyl(g, gold, 0, 2.47, 0.39, 0.54, 0.23);
  cone(g, gold, 0, 2.83, 0.39, 0.23, 0.62);
  bead(g, pink, 0, 3.13, 0.39, 0.124);
  face(g, 1.47, 0.968, 1.17);
}
function gumball(g) {
  const colors = [pink, milk, violet, milk, mint, milk, gold, milk, red, milk];
  const lobes = colors.length;
  const stripe = new T.SphereGeometry(1.23, 4, 14, 0, tau / lobes);
  for (let n = 0; n < lobes; n++) {
    const wedge = part(g, stripe, colors[n], 0, 1.23, 0);
    wedge.rotation.set(PI / 2 - 0.24, (n * tau) / lobes, 0);
  }
  bead(g, milk, -0.49, 1.83, 0.94, 0.203, 0.29, 0.086).rotation.z = -0.5;
}
export function prop(g, id, kind) {
  if (kind === 'stack') {
    if (id === 'candy') {
      for (let j = 0; j < 3; j++) {
        const treat = place(g, j === 2 ? 0 : 1.36 * j - 0.68, j === 2 ? 1.64 : 0.54, 0, 0);
        treat.rotation.z = (j - 1) * 0.11;
        for (const k of signs) bead(treat, jam[j], 0, 0.21 * k, 0, 0.69, 0.35, 0.69);
        cyl(treat, milk, 0, 0, 0, 0.658, 0.22);
      }
    } else {
      for (let j = 0; j < 3; j++) {
        const cell = group(g, j === 2 ? 0 : 1.31 * j - 0.655, j === 2 ? 1.76 : 0.59);
        box(cell, navy, 0, 0, 0, 1.26, 1.13, 1.2);
        for (const k of signs) box(cell, gold, 0, k * 0.41, 0, 1.31, 0.23, 1.24);
        box(cell, cyan, 0, 0, 0.6, 0.69, 0.26, 0.1);
      }
    }
    return;
  }
  ({ gumball, jelly, alien: saucer, rover })[kind](g);
}
