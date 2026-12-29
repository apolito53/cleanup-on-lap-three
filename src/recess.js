// A block from school to the park. Build each toy or tree only once, and
// keep the moving parts on their own pivots so replays can wind them back.
import * as T from 'three';
import {
  group,
  box,
  bead,
  ball,
  cyl,
  cone,
  bar,
  part,
  bake,
  ink,
  milk,
  PI,
  sin,
  cos,
} from './shapes.js';

const red = 0xff314e,
  gold = 0xffc21f,
  pool = 0x08bfc7,
  blue = 0x2761eb,
  lilac = 0xaf64e7;
const wood = 0x97482c,
  tan = 0xf8ae58,
  peach = 0xff6533,
  glass = 0x174e89;
const rainbow = [red, peach, gold, 0x2cc781, blue, lilac];
const tau = 2 * PI;
const both = [-1, 1];
const cache = new Map();
function place(g, build, x = 0, z = 0, angle = 0, scale = 1) {
  if (!cache.has(build)) {
    const model = group();
    build(model);
    cache.set(build, bake(model, false).children[0]);
  }
  const m = cache.get(build).clone();
  g.add(m);
  m.position.set(x, 0, z);
  m.rotation.y = angle;
  m.scale.setScalar(scale);
  return m;
}

// Use a shallow two-tone footprint to keep the base planted on sloping banks.
function patch(g, radius, c, zScale = 1) {
  cone(g, c, 0, -0.24, 0, radius, 0.8, radius * 0.85).scale.z = zScale;
}
function hoop(g, color, x, y, z, r, tube) {
  return part(g, new T.TorusGeometry(r, tube, 6, 16), color, x, y, z);
}
function segment(g, c, top, bottom, height, y, n, i) {
  return part(
    g,
    new T.CylinderGeometry(top, bottom, height, 3, 1, false, (i * tau) / n, tau / n),
    c,
    0,
    y,
    0,
  );
}
function pennant(g, c, x, y, z, s) {
  cyl(g, ink, x, y + 1.2 * s, z, 0.06 * s, 2.4 * s);
  bead(g, gold, x, y + 2.4 * s, z, 0.14 * s);
  cone(g, c, x + 0.93 * s, y + 1.74 * s, z, 0.57 * s, 1.85 * s).rotation.z = -PI / 2;
}
function grove(g, leaves) {
  for (let i = 0; i < 3; i++) {
    const tree = group(g, i === 1 ? 3 : 0, 0, (i - 1) * 6.6);
    tree.scale.setScalar([0.79, 1.2, 0.96][i]);
    patch(tree, 3.4, 0x388c4e);
    cone(tree, wood, 0, 2.7, 0, 0.68, 6.5, 0.32);
    bar(tree, wood, [0, 2.6, 0], [-1.6, 5, 0.2], 0.23);
    bead(tree, leaves[i], 0, 6.6, 0, 3.43, 3.76, 3.5);
    bead(tree, leaves[(i + 1) % 3], -1.55, 5.72, 0.31, 2.52, 2.68, 2.6);
    bead(tree, leaves[i], 0.33, 8.82, 0.14, 2.45, 2.45, 2.5);
  }
}
const greens = (g) => grove(g, [0x26b86f, 0x8eda38, 0x289656]);
const orchard = (g) => grove(g, [0xff9d21, 0xfa5120, 0xffce3b]);

// The clock always says three o'clock.
function school(g) {
  box(g, 0xbe4e32, 0, 3.6, 0, 17, 8.3, 5.6);
  box(g, ink, 0, 7.88, 0, 17.6, 0.46, 6.28);
  box(g, milk, 0, 7.44, 0, 17.44, 0.45, 5.91);
  for (const k of both) {
    for (let j = 0; j < 3; j++) {
      const x = k * (3.4 + j * 1.93);
      for (const y of [2.15, 5.58]) {
        box(g, milk, x, y, 2.88, 1.68, 2.52, 0.18);
        box(g, glass, x, y, 3, 1.43, 2.32, 0.13);
        box(g, 0x57bbfc, x, y + 0.67, 3.09, 1.41, 0.71, 0.07);
        box(g, tan, x, y - 1.26, 3, 1.88, 0.23, 0.57);
      }
    }
  }
  box(g, 0xe67539, 0, 5.18, 2.24, 4.72, 11.2, 4.99);
  box(g, milk, 0, 10.58, 2.24, 5.18, 0.55, 5.28);
  part(g, new T.CylinderGeometry(0, 4.3, 3.55, 4), ink, 0, 12.5, 2.24).rotation.y = PI / 4;
  pennant(g, red, 0, 14, 2.24, 1.35);
  cyl(g, ink, 0, 8.1, 4.79, 1.88, 0.34).rotation.x = PI / 2;
  cyl(g, milk, 0, 8.1, 4.99, 1.68, 0.12).rotation.x = PI / 2;
  box(g, ink, 0, 8.71, 5.09, 0.17, 1.22, 0.14);
  box(g, ink, 0.51, 8.1, 5.09, 1.15, 0.18, 0.14);
  bead(g, red, 0, 8.1, 5.19, 0.19);
  for (const k of both) {
    box(g, blue, k * 0.87, 2, 4.83, 1.71, 4.46, 0.35);
    box(g, glass, k * 0.87, 2.82, 5.02, 1.32, 1.63, 0.14);
    box(g, milk, k * 0.34, 1.6, 5.08, 0.12, 0.84, 0.19);
  }
  box(g, gold, 0, 4.62, 5.19, 5.45, 0.48, 2.4);
}
function bus(g) {
  box(g, ink, 0, 0.98, 0, 3.36, 0.62, 10.4);
  box(g, gold, 0, 2.8, -0.7, 3.57, 3.54, 9.92);
  box(g, gold, 0, 4.68, -0.7, 3.65, 0.32, 10.2);
  box(g, gold, 0, 1.91, 4.92, 3.51, 1.6, 1.62);
  box(g, ink, 0, 1.08, 5.81, 3.97, 0.36, 0.44);
  box(g, ink, 0, 2, 5.74, 1.96, 1.18, 0.13);
  for (let i = 0; i < 4; i++) box(g, 0x8ab0c1, 0, 1.61 + i * 0.24, 5.84, 1.66, 0.079, 0.1);
  for (const k of both) {
    box(g, glass, k * 0.84, 3.49, 4.31, 1.56, 1.32, 0.09);
    box(g, ink, k * 1.79, 1.63, -0.67, 0.11, 0.24, 9.94);
    box(g, ink, k * 1.79, 2.53, -0.67, 0.11, 0.16, 9.94);
    for (let j = 0; j < 7; j++) box(g, glass, k * 1.8, 3.51, j * 1.37 - 4.82, 0.12, 1.47, 1.18);
    for (const z of [-3.31, 3.2]) {
      cyl(g, ink, k * 1.7, 0.85, z, 0.9, 0.46).rotation.z = PI / 2;
      cyl(g, milk, k * 1.96, 0.85, z, 0.42, 0.13).rotation.z = PI / 2;
    }
    bead(g, milk, k * 1.4, 2.04, 5.77, 0.27);
    for (const x of [1.13, 1.52]) bead(g, red, k * x, 4.58, 4.39, 0.16);
    box(g, ink, k * 2.06, 3.66, 4.33, 0.4, 0.67, 0.28);
  }
}
function fort(g) {
  patch(g, 5.2, 0xf2b259, 1.6);
  box(g, blue, 0, 4.94, -2, 4.6, 0.53, 4.7);
  for (const k of both) {
    for (const z of [-4, 0]) cyl(g, pool, k * 1.89, 4.44, z, 0.22, 9.2);
    bar(g, gold, [k * 1.89, 7, -4], [k * 1.89, 7, 0], 0.22);
    for (let j = 0; j < 4; j++) cyl(g, gold, k * 1.89, 6.01, -3.51 + j, 0.102, 1.89);
    bar(g, blue, [k * 1.4, 0, -6.35], [k * 1.4, 5.43, -4], 0.17);
  }
  for (let j = 0; j < 6; j++)
    box(g, rainbow[j], 0, 0.56 + 0.83 * j, -6.07 + j * 0.36, 2.89, 0.25, 0.66);
  for (let j = 0; j < 8; j++)
    segment(g, j % 2 ? red : peach, 0.1, 3.91, 3.53, 10.31, 8, j).position.z = -2;
  pennant(g, gold, 0, 11.88, -2, 1.07);
  // A little concave runout at the bottom of the slide.
  const points = [
    [5.14, 0],
    [5, 1.2],
    [1.04, 5.62],
    [0.58, 6.6],
    [0.55, 7.88],
  ];
  for (let i = 1; i < points.length; i++) {
    const [y, z] = points[i - 1],
      [b, d] = points[i];
    const slide = group(g, 0, (y + b) / 2, (z + d) / 2);
    slide.rotation.x = Math.atan2(y - b, d - z);
    const length = Math.hypot(y - b, d - z) + 0.12;
    box(slide, gold, 0, 0, 0, 3.17, 0.24, length);
    for (const k of both) box(slide, red, k * 1.49, 0.23, 0, 0.36, 0.64, length + 0.24);
  }
}
function rings(g) {
  patch(g, 4.41, 0x38c4cc, 1.27);
  for (const k of both) {
    for (const s of both) {
      cyl(g, blue, k * 2.64, 2.55, 4.24 * s, 0.24, 5.43);
      bead(g, gold, k * 2.64, 5.34, 4.24 * s, 0.38);
    }
    bar(g, red, [k * 2.64, 5.07, -4.3], [k * 2.64, 5.07, 4.3], 0.23);
    for (let j = 0; j < 5; j++) box(g, gold, 0, 0.8 + j * 0.81, 4.24 * k, 5.29, 0.2, 0.25);
  }
  for (let j = 0; j < 6; j++) {
    const z = (j - 2.5) * 1.37;
    bar(g, rainbow[j], [-2.64, 5.07, z], [2.64, 5.07, z], 0.19);
    cyl(g, ink, 0, 4.48, z, 0.072, 1.2);
    hoop(g, rainbow[j], 0, 3.52, z, 0.45, 0.102).rotation.y = 1.21;
  }
}
function spinner(g) {
  cyl(g, gold, 0, 0, 0, 6.79, 0.43);
  cyl(g, blue, 0, 0.44, 0, 6.9, 0.77);
  for (let i = 0; i < 6; i++) {
    segment(g, rainbow[i], 7.02, 7.02, 0.67, 1.15, 6, i);
    const rail = group(g);
    rail.rotation.y = (i * tau) / 6;
    bar(rail, milk, [0, 3.22, 0], [0, 3.22, 6.3], 0.156);
    for (const z of [2.2, 6.29]) {
      cyl(rail, milk, 0, 2.32, z, 0.153, 1.8);
      bead(rail, gold, 0, 3.22, z, 0.26);
    }
    box(rail, ink, 2.34, 1.92, 4.05, 2.34, 0.82, 1.49).rotation.y = PI / 6;
    box(rail, rainbow[i], 2.34, 2.33, 4.05, 2.58, 0.27, 1.68).rotation.y = PI / 6;
    if (i % 2 === 0) {
      const rider = group(rail, 2.34, 2.44, 4.05);
      rider.rotation.y = (PI * 2) / 3;
      rider.scale.setScalar(0.8);
      duck(rider);
    }
  }
  cyl(g, gold, 0, 3.69, 0, 0.44, 4.79);
  for (let j = 0; j < 8; j++) segment(g, j % 2 ? red : milk, 0.14, 3.55, 1.62, 6.45, 8, j);
  pennant(g, pool, 0, 7.18, 0, 1);
}

function duck(g) {
  bead(g, gold, 0, 0.59, 0, 1.02, 0.79, 1.23);
  bead(g, 0xffdd2e, 0, 1.55, 0.56, 0.94, 0.94, 0.86);
  bead(g, peach, 0, 1.35, 1.38, 0.51, 0.19, 0.44);
  for (const k of both) {
    bead(g, ink, 0.33 * k, 1.71, 1.32, 0.11, 0.17, 0.09);
    bead(g, 0xffea68, 0.79 * k, 0.63, -0.03, 0.34, 0.52, 0.75);
  }
}
function pond(g) {
  patch(g, 5.95, 0x42af51);
  for (const [x, z, h] of [
    [-2.41, -1.81, 4.1],
    [-2.3, 0, 3.11],
    [-1.6, -0.72, 5.2],
  ]) {
    cyl(g, 0x529a33, x, h / 2, z, 0.09, h);
    cyl(g, wood, x, h, z, 0.25, 1.43);
    for (const k of both)
      cone(g, 0x8ec920, x + 0.43 * k, 1.18, z, 0.34, 2.39).rotation.z = -k * 0.41;
  }
  bead(g, 0x29a250, 1, 0.7, -0.2, 3.18, 1.94, 3.35);
  bead(g, 0x82d137, 2, 0.69, 2.95, 2.02, 1.68, 2.02);
  bead(g, 0x99c3c8, -2.4, 0.41, 2.24, 1.63, 1, 1.81);
  for (const k of both) {
    cyl(g, 0x198e82, -3.19, 0.105, k * 4.54, 1.48, 0.17);
    for (let j = 0; j < 6; j++) {
      const p = group(g, -3.19, 0.43, k * 4.54);
      p.rotation.y = (j * tau) / 6;
      bead(p, 0xff87a5, 0, 0, 0.38, 0.24, 0.48, 0.28).rotation.x = 0.81;
    }
    bead(g, gold, -3.19, 0.54, k * 4.54, 0.25);
  }
}
function dock(g) {
  for (let j = 0; j < 10; j++) box(g, j % 2 ? tan : 0xe58e45, j * 0.92, 0.56, 0, 0.87, 0.55, 5.9);
  for (const k of both)
    for (const x of [0, 4, 8]) {
      cyl(g, wood, x, 0.53, k * 2.75, 0.37, 3.05);
      cyl(g, milk, x, 2.15, k * 2.75, 0.41, 0.3);
    }
  const ring = group(g, 1.99, 1.36, 2.99);
  hoop(ring, peach, 0, 0, 0, 1.07, 0.34);
  for (let j = 0; j < 4; j++) {
    const stripe = group(ring);
    stripe.rotation.z = ((j + 0.5) * PI) / 2;
    cyl(stripe, milk, 1.04, 0, 0, 0.37, 0.52);
  }
  pennant(g, red, 7, 0.72, -1.93, 1.86);
}
function sail(g) {
  const hull = cone(g, red, 0, 0.23, 0, 0.98, 0.94, 1.53);
  hull.scale.z = 2.72;
  cyl(g, milk, 0, 0.72, 0, 1.61, 0.21).scale.z = 2.76;
  cyl(g, ink, 0, 4.73, 0, 0.105, 8);
  for (let i = 0; i < 3; i++) {
    const panel = part(
      g,
      new T.CylinderGeometry((2 - i) * 0.55, (3 - i) * 0.55, 2.16, 4),
      [pool, milk, blue][i],
      0,
      2.36 + i * 2.16,
      (2.5 - i) * 0.55,
    );
    panel.scale.x = 0.08;
  }
  pennant(g, gold, 0, 7, 0, 1.21);
}
function picnic(g) {
  patch(g, 4.35, 0x5da32e);
  box(g, milk, 0, 0.2, 0, 5.1, 0.1, 5.1);
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++) if ((i + j) % 2 === 0) box(g, red, i, 0.26, j, 1, 0.04, 1);
  cyl(g, milk, 0, 2.9, 0, 0.14, 5.79);
  for (let j = 0; j < 12; j++) {
    const c = j % 2 ? milk : red;
    segment(g, c, 0.18, 4.19, 1.41, 5.36, 12, j);
    segment(g, c, 4.19, 4.21, 0.51, 4.4, 12, j);
  }
  bead(g, gold, 0, 6.28, 0, 0.34);
  const basket = group(g, -0.69, 0.28, 1.41);
  box(basket, tan, 0, 0.66, 0, 2.5, 1.32, 1.56);
  for (let i = 0; i < 3; i++) box(basket, wood, 0, 0.13 + i * 0.54, 0, 2.6, 0.15, 1.64);
  hoop(basket, wood, 0, 1.21, 0, 1, 0.15);
  bead(basket, red, -0.6, 1.45, 0.2, 0.55);
  bead(basket, gold, 0.43, 1.72, 0, 0.45, 0.97, 0.47).rotation.z = -0.57;
}
function bouquet(g) {
  for (let j = 0; j < 3; j++) {
    const flower = group(g, 0, 0, (j - 1) * 2.32);
    flower.scale.setScalar(j === 1 ? 1 : 0.77);
    flower.rotation.y = -0.89 + j * 0.15;
    cyl(flower, 0x208256, 0, 1, 0, 0.072, 2.26);
    for (let i = 0; i < 6; i++) {
      const p = group(flower, 0, 2.1, 0);
      p.rotation.z = (i * tau) / 6;
      bead(p, [milk, red, gold][j], 0, 0.56, 0, 0.3, 0.57, 0.18);
    }
    bead(flower, [gold, milk, wood][j], 0, 2.1, 0.06, 0.43);
  }
}
function mill(g) {
  patch(g, 5.34, 0xb36831);
  cone(g, 0xffe7bd, 0, 4.38, 0, 3.75, 9.12, 2.21);
  cone(g, red, 0, 10.6, 0, 3.17, 3.63);
  box(g, wood, 0, 1.52, 3.48, 2.11, 3.11, 0.41);
  bead(g, gold, -0.75, 1.6, 3.69, 0.19);
  cyl(g, ink, 0, 7.51, 2.73, 0.43, 2.26).rotation.x = PI / 2;
  for (const k of both) box(g, glass, k * 1.42, 5.55, 2.41, 0.77, 1.34, 0.43).rotation.y = k * 0.59;
}
function sails(g) {
  for (let i = 0; i < 4; i++) {
    const arm = group(g);
    arm.rotation.z = (i * PI) / 2;
    box(arm, wood, 0, 3.32, 0, 0.29, 6.72, 0.32);
    box(arm, milk, 0.88, 4.41, 0, 1.46, 4.43, 0.16);
    for (let j = 0; j < 5; j++) box(arm, tan, 0.86, 2.21 + 1.08 * j, 0, 1.74, 0.107, 0.23);
  }
  cyl(g, wood, 0, 0, 0, 0.68, 0.75).rotation.x = PI / 2;
  bead(g, gold, 0, 0, 0.35, 0.47);
}
function pines(g) {
  for (const [x, z, h] of [
    [0, -4.41, 0.82],
    [2.5, 1, 1.13],
    [0, 5.8, 0.69],
  ]) {
    const pine = group(g, x, 0, z);
    pine.scale.setScalar(h);
    cyl(pine, wood, 0, 1, 0, 0.69, 3.46);
    for (let j = 0; j < 3; j++)
      cone(pine, [0x0c6b5a, 0x148870, 0x29b472][j], 0, 4.5 + j * 3.01, 0, 3.84 - j * 0.65, 6.33);
  }
}
function fungi(g) {
  for (const [x, z, size] of [
    [-0.29, -2, 0.7],
    [1.17, 0, 1.38],
    [0, 2.21, 0.91],
  ]) {
    const m = group(g, x, 0, z);
    m.scale.setScalar(size);
    cone(m, milk, 0, 0.7, 0, 0.55, 1.91, 0.29);
    bead(m, red, 0, 1.69, 0, 1.31, 0.76, 1.35);
    for (let j = 0; j < 6; j++)
      bead(m, milk, 0.9 * sin((j * tau) / 6), 2.11, 0.9 * cos((j * tau) / 6), 0.2, 0.19, 0.2);
  }
}

function pickets(g) {
  for (const y of [0.52, 1.44]) box(g, 0x276a75, 0, y, 0, 0.17, 0.17, 9.4);
  for (let i = 0; i < 9; i++) {
    box(g, rainbow[i % 6], -0.19, 0.91, i - 4, 0.23, 2.44, 0.77);
    cyl(g, rainbow[i % 6], -0.19, 2.13, i - 4, 0.38, 0.23).rotation.z = PI / 2;
  }
}
function woodland(g, j, animate) {
  if (j % 6 === 1) {
    const pivot = group(g, 5.1, 0, 1.1);
    pivot.rotation.y = -0.83;
    place(pivot, mill);
    const turbine = place(pivot, sails, 0, 3.68);
    turbine.position.y = 7.51;
    animate((t) => {
      turbine.rotation.z = j + t * 0.82;
    });
  } else {
    place(g, j % 3 === 0 ? pines : orchard, 4.3 + (j % 3), 0, 0, 1 + (j % 4) * 0.08);
    place(g, j % 2 === 0 ? orchard : pines, 11, 1, 0.12, 1.2 + (j % 3) * 0.13);
  }
  place(g, j % 3 === 2 ? bouquet : fungi, -0.48, j % 2 ? -3.9 : 3.9);
}
function lakeside(g, j, animate) {
  if (j % 3 === 0) place(g, dock, 0.44, -1);
  else {
    place(g, pond, 4, -3.2, -0.25);
    place(g, j % 2 ? greens : pines, 9, -3.1, 0.23, 0.79);
  }
  if (j % 4 === 0 || j % 4 === 1) {
    const boat = place(g, sail, 5.61, 5.99, -0.39);
    animate((t) => {
      boat.rotation.z = 0.09 * sin(t * 1.57 + j);
      boat.position.y = 0.13 * sin(t * 2.74 + j);
    });
  } else {
    // A procession of ducklings passes the dock.
    for (let i = 0; i < 3; i++) {
      const bird = place(g, duck, 2.16 + i * 1.91, 7 - i * 1.56, -0.66, i ? 0.63 : 1.19);
      animate((t) => {
        bird.position.y = 0.13 * sin(2.83 * t + j + i);
        bird.position.z = 7 - i * 1.56 + 0.75 * sin(t + j);
        bird.rotation.y = -0.66 + 0.17 * cos(2.7 * t + j + i);
      });
    }
  }
}
function schoolyard(g, i, k, j, animate) {
  if ((i === 6 && k === 1) || (i === 27 && k === -1)) {
    const wheel = place(g, spinner, 7.45, 5.1, 0, 1.1);
    animate((t) => {
      wheel.rotation.y = 1.29 * t;
    });
    return;
  }
  // Give the roundabouts some room on the inside of the two hairpins.
  if ((k === 1 && [4, 5, 7].includes(i)) || (k === -1 && [25, 26, 28].includes(i))) {
    place(g, pickets, -0.72, 0, 0, 0.64);
    return;
  }
  if ((k === -1 && (i === 1 || i === 20)) || (k === 1 && i === 33)) {
    // Preserve the clock face on the left side of the course too.
    place(g, school, 8.37, 0, -1.11).scale.x = k;
    place(g, pickets, 0.031, -6);
    place(g, pickets, 0.031, 6);
    return;
  }
  const toy = i === 1 ? fort : [bus, rings, fort, greens, rings, pickets, fort][j % 7];
  place(g, greens, 9 + (j % 4), 0, 0.11, 1 + (j % 5) * 0.078);
  if (toy === fort) place(g, fort, 4.19, -0.9, -0.41);
  else if (toy === bus) place(g, bus, 1, 0, -0.21);
  else if (toy === rings) place(g, rings, 2.22, -0.44, -0.24);
  else if (toy === greens) place(g, greens, 2, 0);
  else place(g, pickets, -0.8, 0);
  if (toy !== fort) place(g, j % 3 === 0 ? bouquet : pickets, 0.73, 6.49, 0, 0.76);
}

export function side(parent, id, zone, i, k, animate) {
  // Mirror entire baked meshes, leaving local +Z facing the oncoming racers.
  const g = group(parent);
  g.scale.x = k;
  const j = i + (k === 1 ? (id === 'park' ? 5 : 3) : 0);
  if (id === 'playground') schoolyard(g, i, k, j, animate);
  else if (zone === 1) lakeside(g, j, animate);
  else if (zone === 2) woodland(g, j, animate);
  else {
    place(g, j % 3 === 2 ? pines : greens, 8.46 + (j % 3), 0, 0.08, 1.15 + (j % 4) * 0.069);
    if (j % 3 === 2) place(g, greens, 2.7, -1, 0, 0.81);
    else place(g, picnic, 1.3, -1.9, -0.34, 0.94);
    place(g, bouquet, -0.33, 5.74, 0, 0.76 + (j % 4) * 0.095);
  }
}

function angryGoose(g) {
  // A serious bird with a very strong opinion about sharing the path.
  ball(g, milk, 0, 0.78, -0.19, 0.91, 0.69, 1.11);
  bead(g, milk, 0, 1.83, 0.36, 0.39, 1.12, 0.42);
  ball(g, milk, 0, 2.62, 0.51, 0.71, 0.68, 0.68);
  bead(g, peach, 0, 2.45, 1.15, 0.51, 0.24, 0.48);
  bead(g, 0xe54412, 0, 2.34, 1.19, 0.44, 0.16, 0.42);
  for (const k of both) {
    bead(g, peach, k * 0.46, 0.13, 0.29, 0.32, 0.15, 0.48);
    bead(g, ink, k * 0.29, 2.73, 1.09, 0.11, 0.15, 0.09);
    bead(g, milk, k * 0.27, 2.78, 1.15, 0.04);
    box(g, ink, k * 0.31, 2.91, 1.07, 0.48, 0.13, 0.12).rotation.z = k * 0.41;
    const wing = group(g, k * 0.52, 0.92, -0.2);
    wing.rotation.z = k * 0.71;
    bead(wing, 0xe6ecff, k * 0.44, 0, 0, 0.74, 0.33, 0.66);
    for (let j = 0; j < 3; j++)
      bead(wing, milk, k * (1 - j * 0.13), 0.09, 0.32 - j * 0.42, 0.63, 0.19, 0.27);
  }
}
function pile(g, school) {
  if (school) {
    for (let i = 0; i < 6; i++) {
      const level = i < 3 ? 0 : i < 5 ? 1 : 2;
      const block = group(g, [0, -1, 1, 0.5, -0.5, 0][i] * 0.96, 0.47 + level * 0.94);
      box(block, rainbow[i], 0, 0, 0, 0.93, 0.93, 0.96);
      box(block, milk, 0, 0, 0.49, 0.74, 0.74, 0.05);
      if (i % 2) bead(block, rainbow[i], 0, 0, 0.53, 0.28, 0.28, 0.06);
      else box(block, rainbow[i], 0, 0, 0.53, 0.41, 0.41, 0.06).rotation.z = PI / 4;
    }
  } else {
    // Stacked picnic coolers with recessed handles and little snap latches.
    for (let j = 0; j < 3; j++) {
      const cooler = group(g, 0, 0.39 + j * 0.79);
      cooler.rotation.y = -0.28 + j * 0.32;
      const w = 2.44 - j * 0.38;
      box(cooler, [blue, red, pool][j], 0, 0, 0, w, 0.76, 1.37);
      box(cooler, milk, 0, 0.28, 0, w + 0.08, 0.22, 1.49);
      box(cooler, ink, 0, 0.13, 0.81, 0.38, 0.36, 0.16);
      for (const k of both) box(cooler, ink, (k * w) / 2, 0, 0, 0.24, 0.25, 0.75);
    }
  }
}
export function prop(g, id, kind) {
  if (kind === 'stack') pile(g, id === 'playground');
  if (kind === 'kickball') {
    const b = group(g, 0, 1.15);
    ball(b, red, 0, 0, 0, 1.15);
    for (const k of both) hoop(b, gold, 0, k * 0.25, 0, 1.105, 0.081).rotation.x = PI / 2;
    for (const k of both) cyl(b, milk, 0, k * 1.079, 0, 0.43, 0.078);
  }
  if (kind === 'frisbee') {
    cone(g, peach, 0, 0.18, 0, 1.26, 0.36, 0.96);
    cyl(g, gold, 0, 0.26, 0, 1.16, 0.09);
    cyl(g, milk, 0, 0.37, 0, 0.84, 0.05);
    for (let j = 0; j < 3; j++) {
      const ring = group(g);
      ring.rotation.y = (j * tau) / 3;
      box(ring, red, 0, 0.41, 0.37, 0.24, 0.09, 0.81);
    }
  }
  if (kind === 'goose') angryGoose(g);
}
