// Scenery and crossing props for the three sports fields and the wildlife tour.
import { CylinderGeometry } from 'three';
import {
  group,
  part,
  box,
  bead,
  ball,
  bar,
  cyl,
  cone,
  bake,
  ink,
  milk,
  PI,
  sin,
  cos,
} from './shapes.js';

const signs = [-1, 1];
const gold = 0xffbe18,
  red = 0xf2304e,
  navy = 0x122654;
const teams = [
  [0x0077ef, 0x34c0fc, 0xffd535],
  [0xc81c40, 0xff5436, 0xffecb0],
  [0x652eaf, 0xba65ff, gold],
];

// Each stand, animal or school of fish is a single draw. Reuse the buffers all
// along the course. Only the copy gets a local transform for the animation.
const models = new Map();
function stamp(parent, key, draw, x = 0, y = 0, z = 0, angle = 0, scale = 1) {
  if (!models.has(key)) {
    const g = group();
    draw(g);
    models.set(key, bake(g, false).children[0]);
  }
  const mesh = models.get(key).clone();
  mesh.position.set(x, y, z);
  mesh.rotation.y = angle;
  mesh.scale.setScalar(scale);
  parent.add(mesh);
  return mesh;
}

function eyes(g, dx, y, z, r, tilt = 0) {
  for (const k of signs) {
    bead(g, milk, k * dx, y, z, r, r * 1.17, r * 0.74);
    bead(g, ink, k * (dx - r * 0.12), y, z + 0.45 * r, r * 0.66, r * 0.89, r * 0.47);
    bead(g, 0xffffff, k * (dx - r * 0.26), y + r * 0.38, z + r * 0.85, 0.2 * r);
    if (tilt)
      box(g, ink, k * dx, y + r * 1.06, z + r * 0.4, r * 1.82, r * 0.31, r * 0.28).rotation.z =
        k * tilt;
  }
}

const patch = new CylinderGeometry(0.362, 0.362, 0.065, 5);
function soccer(g) {
  const b = group(g, 0, 1.16);
  ball(b, 0xfffef1, 0, 0, 0, 1.16);
  // Twelve black panels, centred on the vertices of an icosahedron.
  for (const k of signs) {
    part(b, patch, ink, 0, k * 1.124, 0);
    for (let j = 0; j < 5; j++) {
      const p = group(b);
      p.rotation.y = ((2 * j + (k === 1 ? 0 : 1)) * PI) / 5;
      const q = group(p);
      q.rotation.x = Math.acos(k / Math.sqrt(5));
      part(q, patch, ink, 0, 1.124, 0).rotation.y = PI;
    }
  }
}
function baseball(g) {
  const b = group(g, 0, 1.16);
  ball(b, milk, 0, 0, 0, 1.16);
  for (const k of signs) {
    const seam = group(b);
    seam.rotation.z = k * 0.98;
    for (let j = 0; j < 22; j++) {
      const p = group(seam);
      p.rotation.x = (PI * 2 * j) / 22;
      box(p, red, 0, k * 0.7, 0.91, 0.091, 0.128, 0.122).rotation.x = -k * 0.74;
      box(p, 0xc62b36, 0, k * 0.7, 0.91, 0.265, 0.05, 0.08).rotation.z = k * 0.48;
    }
  }
  b.rotation.z = 0.26;
}
function football(g) {
  const b = group(g, 0, 1.16);
  b.rotation.y = 1.29;
  ball(b, 0xb94421, 0, 0, 0, 1, 1.01, 1.51);
  for (const k of signs) {
    cone(b, milk, 0, 0, k * 0.94, 0.878, 0.177, 0.76).rotation.x = k * PI * 0.5;
  }
  const top = group(b);
  top.rotation.z = 0.92;
  box(top, 0x6f2c16, 0, 0.98, 0, 0.47, 0.076, 1.02);
  box(top, milk, 0, 1.03, 0, 0.088, 0.062, 0.93);
  for (let j = -2; j <= 2; j++) box(top, milk, 0, 1.055, j * 0.177, 0.347, 0.068, 0.082);
}
function tortoise(g) {
  const green = 0x98d733;
  bead(g, 0xffbd2e, 0, 0.7, -0.18, 1.18, 0.44, 1.19);
  bead(g, 0x00836b, 0, 0.96, -0.18, 1.16, 0.85, 1.15);
  bead(g, 0x64c934, 0, 1.54, -0.22, 0.74, 0.35, 0.73);
  for (const k of signs)
    for (const j of signs) {
      bead(g, green, k * 0.75, 0.32, j * 0.74 - 0.1, 0.36, 0.32, 0.45);
      bead(g, 0x55ab2f, k * 0.93, 1.07, j * 0.51 - 0.18, 0.27, 0.37, 0.38);
    }
  ball(g, green, 0, 1, 0.92, 0.75, 0.7, 0.65);
  eyes(g, 0.36, 1.22, 1.38, 0.204);
  bead(g, 0xfff2ae, 0, 0.85, 1.49, 0.51, 0.25, 0.145);
  bead(g, 0x633b21, 0, 0.83, 1.628, 0.14, 0.046, 0.03);
}
function parrot(g) {
  for (const k of signs) {
    bead(g, 0x0a47ab, 0.16 * k, 0.52, -0.64, 0.17, 0.75, 0.18).rotation.x = 0.76;
    bead(g, gold, 0.22 * k, 0.53, 0.28, 0.17, 0.13, 0.23);
    const wing = group(g, k * 0.42, 1.31);
    wing.rotation.z = k * 0.56;
    for (let j = 0; j < 3; j++)
      bead(wing, [0x0086ef, gold, red][j], k * (0.81 - j * 0.24), 0, 0, 0.56, 0.16, 0.42);
  }
  ball(g, red, 0, 1.1, 0, 0.57, 0.78, 0.54);
  bead(g, 0xff8c1a, 0, 1, 0.33, 0.5, 0.52, 0.29);
  ball(g, red, 0, 1.83, 0.14, 0.78, 0.68, 0.67);
  for (const k of signs) bead(g, milk, k * 0.31, 1.84, 0.62, 0.354, 0.356, 0.189);
  eyes(g, 0.314, 1.92, 0.755, 0.18);
  bead(g, ink, 0, 1.58, 0.86, 0.28, 0.32, 0.32);
  bead(g, gold, 0, 1.72, 0.96, 0.34, 0.23, 0.34);
  for (const k of signs) bead(g, red, k * 0.13, 2.46, -0.11, 0.13, 0.3, 0.12).rotation.x = -0.58;
}
function puffer(g) {
  const b = group(g, 0, 1.29);
  ball(b, 0xff9820, 0, 0, 0, 1.11, 1.14, 1.09);
  ball(b, 0xffefac, 0, -0.42, 0.16, 1.016, 0.72, 0.97);
  for (let j = 0; j < 11; j++) {
    const p = group(b);
    p.rotation.z = (2 * PI * j) / 11;
    cone(p, 0xffcf28, 0, 1.15, 0, 0.19, 0.49, 0.035);
    bead(p, 0xe05320, 0, 0.91, 0.59, 0.093);
  }
  for (const k of signs) bead(b, red, 1.15 * k, 0, -0.24, 0.44, 0.43, 0.21).rotation.z = k * 0.58;
  eyes(b, 0.446, 0.235, 0.91, 0.268, 0.29);
  bead(b, 0xff5364, 0, -0.18, 1.11, 0.28, 0.217, 0.16);
  bead(b, 0x7e2d4b, 0, -0.18, 1.249, 0.15, 0.117, 0.036);
}

export function prop(g, id, kind) {
  if (kind === 'stack') {
    if (id === 'stadium') {
      // Three knock-down practice cones.
      for (let j = -1; j <= 1; j++) {
        const base = group(g, j * 0.87, 0, j ? 0.22 : -0.16);
        base.scale.setScalar(j ? 0.86 : 1.28);
        box(base, ink, 0, 0.09, 0, 1, 0.18, 1);
        cone(base, 0xff4b11, 0, 0.89, 0, 0.481, 1.49, 0.09);
        for (const n of [0, 1])
          cone(base, milk, 0, 0.68 + n * 0.51, 0, 0.38 - n * 0.133, 0.21, 0.326 - n * 0.133);
      }
    } else {
      // A precariously balanced delivery of bananas.
      for (let j = 0; j < 3; j++) {
        const b = group(g, j === 2 ? 0 : j * 1.24 - 0.62, j === 2 ? 1.4 : 0.47);
        b.rotation.y = 0.35 - j * 0.29;
        box(b, 0x984822, 0, 0, 0, 1.15, 0.88, 1.07);
        for (const y of [-0.31, 0, 0.31]) box(b, 0xe99735, 0, y, 0, 1.21, 0.243, 1.14);
        for (const k of signs) box(b, 0xffc259, k * 0.48, 0, 0, 0.196, 0.94, 1.18);
        for (const k of [-1, 0, 1])
          bead(b, 0xffe527, k * 0.19, 0.54, 0, 0.128, 0.4, 0.15).rotation.z = -k * 0.38;
        box(b, 0x1eaa77, 0, 0, 0.59, 0.55, 0.407, 0.046);
        bead(b, gold, 0, -0.035, 0.643, 0.192, 0.092, 0.033);
      }
    }
    return;
  }
  ({ soccer, baseball, football, tortoise, parrot, puffer })[kind](g);
}

// Terraces face the infield (-X), scoreboards and pitch markers face the driver.
function stand(g, zone) {
  const [color, trim, secondary] = teams[zone];
  const crowd = [red, gold, milk, color, trim, secondary, 0x37cca2, 0x1b95f2];
  const random = (i) => (Math.imul(i * 13241 + 34732, 16807) >>> 8) % 13;
  box(g, navy, 9, 3.7, 0, 4, 10, 23.82);
  for (let row = 0; row < 5; row++) {
    const x = row * 1.44 + 0.58,
      y = 2 + row * 1.32;
    box(g, color, x, (y - 0.8) / 2, 0, 1.54, y + 0.8, 23.75);
    box(g, 0x233a5c, x, y, 0, 1.58, 0.29, 23.81);
    for (let i = -7; i <= 7; i++) {
      if (i === -4 || i === 4) continue;
      const n = random(i + 7 + row * 15);
      const z = i * 1.51 + (row % 2) * 0.33;
      box(g, crowd[(n + row) % crowd.length], x, y + 0.61, z, 0.86, 0.9, 1.05);
      box(g, [0xe9ad71, 0xbd713d, 0xffd095][n % 3], x - 0.11, y + 1.28, z, 0.65, 0.58, 0.62);
      box(g, n > 6 ? trim : ink, x - 0.17, y + 1.61, z, 0.87, 0.19, 0.71);
      if (n === 3 || n === 10)
        for (const k of signs)
          box(g, secondary, x, y + 1.05, z + k * 0.67, 0.29, 1.23, 0.26).rotation.x = k * 0.45;
    }
  }
  for (const k of signs) {
    box(g, ink, 9, 9.5, 9 * k, 0.55, 6.3, 0.51);
    box(g, secondary, -0.31, 0.96, k * 8.4, 0.2, 1.52, 6.9);
    box(g, trim, -0.31, 0.96, k * 2.2, 0.2, 1.52, 5.35);
    box(g, milk, 6.9, 13, k * 7.1, 0.11, 4.6, 0.11);
    box(g, k === 1 ? secondary : color, 6.9, 14.43, k * 7.1 - 1.46, 0.115, 1.7, 2.9);
  }
  box(g, ink, 6, 11.32, 0, 9, 0.44, 23.85);
  box(g, trim, 5.92, 11.62, 0, 9.28, 0.28, 23.92);
  box(g, milk, 1.34, 11.35, 0, 0.13, 0.26, 23.7);
}
function floodlights(g) {
  cyl(g, ink, 0, 8.25, 0, 0.27, 18);
  for (const k of signs) bar(g, navy, [0, 13.5, 0], [k * 2.4, 16.6, 0], 0.115);
  const top = group(g, 0, 17.2);
  top.rotation.x = 0.32;
  box(top, navy, 0, 0, 0, 6.7, 3.31, 0.61);
  for (let i = -3; i < 3; i++) {
    for (let j = -1; j <= 1; j++) {
      box(top, 0xfffcce, i + 0.5, j, 0.34, 0.83, 0.83, 0.15);
      box(top, 0xffffff, i + 0.5, j, 0.44, 0.66, 0.66, 0.1);
    }
  }
}
function goal(g) {
  for (const k of signs) {
    cyl(g, milk, k * 4.4, 2.12, 0, 0.138, 4.74);
    bar(g, milk, [k * 4.4, 4.41, 0], [k * 4.4, 0, -2.28], 0.09);
  }
  for (let j = -6; j <= 6; j++) {
    const x = (j * 4.4) / 7;
    bar(g, 0xf1ffff, [x, 4.41, -0.1], [x, 0, -2.28], 0.035);
  }
  for (let j = 0; j < 8; j++)
    box(g, milk, 0, (4.41 * j) / 8, -2.28 + (2.18 * j) / 8, 8.85, 0.064, 0.085);
  box(g, milk, 0, 4.41, 0, 9.03, 0.265, 0.265);
  for (const k of signs) box(g, red, k * 4.4, 0.58, 0, 0.29, 1.15, 0.29);
}
function uprights(g) {
  const yellow = 0xffd519;
  cyl(g, yellow, 0, 2.6, -1, 0.24, 6.12);
  cyl(g, 0x6726b7, 0, 1.33, -1, 0.53, 3.23);
  cyl(g, gold, 0, 2.37, -1, 0.535, 0.33);
  bar(g, yellow, [0, 5.55, -1], [0, 5.55, 0], 0.22);
  bar(g, yellow, [-4.65, 5.55, 0], [4.65, 5.55, 0], 0.19);
  for (const k of signs) {
    cyl(g, yellow, k * 4.55, 10, 0, 0.179, 9.19);
    box(g, 0xff4216, k * 4.55 + 0.65, 14.51, 0, 1.56, 0.28, 0.091);
    box(g, 0xff5513, k * 4.55, 0.58, 0, 0.36, 1.4, 0.36);
  }
}
function dugout(g) {
  box(g, 0x0a644f, 3.2, 2.08, 0, 0.4, 6, 13);
  box(g, 0x107d68, 0.32, 4.95, 0, 6.37, 0.47, 13.42);
  box(g, red, -2.93, 4.79, 0, 0.24, 0.88, 13.74);
  box(g, milk, -3.06, 4.42, 0, 0.17, 0.17, 13.81);
  for (const k of signs) {
    box(g, 0x086858, 1.13, 1.91, k * 6.36, 4.4, 5.92, 0.27);
    cyl(g, milk, -2.23, 2, k * 6.38, 0.11, 5.4);
    box(g, 0xd67b38, 1.96, 0.88, k * 2.82, 1.13, 0.32, 5.4);
    for (let i = 0; i < 4; i++) cyl(g, ink, 1.76, 0.46, k * (0.6 + i * 1.43), 0.13, 1.25);
  }
  for (let i = 0; i < 3; i++)
    cone(g, 0xfca956, -0.47, 1.33, i * 0.59 - 5, 0.23, 2.88, 0.11).rotation.z = -0.32;
  cyl(g, 0xff620f, -0.61, 1.03, 4.54, 0.77, 2.1);
  cyl(g, milk, -0.61, 2.14, 4.54, 0.85, 0.34);
}
function pennant(g, zone) {
  const [color, trim, accent] = teams[zone];
  cyl(g, zone === 1 ? gold : milk, 0, 4.5, 0, 0.136, 10.5);
  for (let j = 0; j < 6; j++) {
    const r = group(g, 0, 8.61, -0.46 - j * 0.86);
    r.rotation.y = 0.23;
    box(r, j < 3 ? color : accent, 0, 0, 0, 0.18, 2.39 - j * 0.366, 0.93);
  }
  cyl(g, trim, 0, 1.29, 0, 0.28, 2.83);
}
function scoreboard(g, zone) {
  const [color, trim, accent] = teams[zone];
  for (const k of signs) box(g, ink, k * 3.07, 2.9, 0, 0.62, 7, 0.67);
  box(g, color, 0, 7.46, 0, 11.2, 6.5, 0.7);
  box(g, navy, 0, 7.36, 0.38, 10.81, 5.69, 0.31);
  for (const k of signs) {
    box(g, k === -1 ? trim : accent, k * 2.84, 9.55, 0.57, 4.61, 0.57, 0.23);
    box(g, gold, 0, 7.26 + k * 0.61, 0.58, 0.35, 0.39, 0.16);
    for (const h of signs) {
      box(g, 0xffed55, k * 2.63, 7.21 + h * 1.46, 0.61, 1.85, 0.305, 0.21);
      box(g, 0xffed55, k * 2.63 + h * 1.07, 7.21, 0.61, 0.34, 2.7, 0.21);
    }
  }
  // The league crest on top changes with the playing surface.
  const crest = group(g, 0, 10.03);
  crest.scale.setScalar(1.89);
  [soccer, baseball, football][zone](crest);
}
function sports(g, zone, n) {
  if (zone === 1 && n % 3 !== 0) {
    stamp(
      g,
      'outfield',
      (p) => {
        box(p, 0x086451, 0, 2, 0, 0.94, 5.95, 23.82);
        box(p, 0xffd425, 0, 4.89, 0, 1.02, 0.37, 23.84);
        for (let j = -5; j <= 5; j++) box(p, 0x0e745a, -0.49, 2.15, j * 2.13, 0.057, 4.6, 1.95);
      },
      9.5,
    );
  }
  if (n % 4 !== 1) stamp(g, 'stand' + zone, (p) => stand(p, zone), 10);
  if (n % 4 === 0) stamp(g, 'lights', floodlights, 6.2, 0, -7.5, -0.91);
  if (n % 6 === 1) {
    stamp(g, 'score' + zone, (p) => scoreboard(p, zone), 4, 0, 0, -0.77);
  } else if (n % 3 === 0 || n % 6 === 5) {
    if (zone === 1) stamp(g, 'bench', dugout, 1.29);
    else stamp(g, zone === 0 ? 'net' : 'posts', zone === 0 ? goal : uprights, 2.48, 0, 0, -0.88);
  } else {
    stamp(g, 'flag' + zone, (p) => pennant(p, zone), 0, 0, -6.5, 0.49);
    stamp(
      g,
      'podium' + zone,
      (p) => {
        cyl(p, navy, 0, 0.93, 0, 2.18, 2.75);
        cyl(p, teams[zone][1], 0, 2.13, 0, 2.2, 0.47);
        const b = group(p, 0, 2.2);
        b.scale.setScalar(2.41);
        [soccer, baseball, football][zone](b);
      },
      0.72,
      0,
      3,
      -0.77,
    );
  }
}

const brown = 0x834129,
  banana = 0xffba1c,
  sun = 0xffdf63;
function giraffe(g) {
  for (const k of signs) {
    for (const j of signs) {
      const x = k * 0.78,
        z = j * 1.2 - 0.55;
      cyl(g, banana, x, 1.69, z, 0.3, 3.6);
      cyl(g, brown, x, 0.15, z, 0.34, 0.59);
      cyl(g, 0xf9e39e, x, 0.83, z, 0.31, 0.86);
    }
  }
  bead(g, banana, 0, 3.66, -0.53, 1.34, 1.44, 2.29);
  for (const k of signs) {
    for (let i = 0; i < 5; i++)
      bead(
        g,
        brown,
        k * (1.31 - (i - 2) ** 2 * 0.074),
        3.54 + 0.36 * sin(i * 5),
        i * 0.68 - 1.9,
        0.12,
        0.36,
        0.28,
      );
  }
  const neck = group(g, 0, 4.14, 0.6);
  neck.rotation.x = 0.22;
  cone(neck, banana, 0, 2.4, 0, 0.81, 5.12, 0.62);
  for (let i = 0; i < 6; i++) {
    bead(neck, brown, 0, 0.57 + 0.8 * i, -0.624, 0.42, 0.51, 0.32);
    for (const k of signs) {
      const angle = 0.52 + 0.35 * sin(i * 4.12 + k);
      bead(
        neck,
        brown,
        k * cos(angle) * (0.745 - 0.025 * i),
        0.7 + i * 0.76,
        sin(angle) * 0.69,
        0.2,
        0.38,
        0.28,
      );
    }
  }
  const h = group(neck, 0, 4.89);
  h.rotation.x = 0.08;
  ball(h, banana, 0, 0, 0.35, 1.27, 1.37, 1.34);
  ball(h, 0xffd880, 0, -0.47, 1.32, 1.16, 0.83, 1.04);
  eyes(h, 0.68, 0.4, 1.31, 0.319);
  for (const k of signs) {
    bead(h, brown, k * 0.55, -0.29, 2.177, 0.126, 0.181, 0.107);
    cyl(h, sun, k * 0.53, 1.37, 0.12, 0.147, 0.91);
    bead(h, brown, k * 0.53, 1.93, 0.12, 0.272);
    bead(h, banana, k * 1.24, 0.85, 0.24, 0.75, 0.376, 0.3).rotation.z = k * 0.55;
    bead(h, 0xee713f, k * 1.29, 0.84, 0.39, 0.531, 0.244, 0.165).rotation.z = k * 0.55;
  }
  bar(g, banana, [0, 4.02, -2], [0, 2.68, -3.19], 0.128);
  bead(g, brown, 0, 2.58, -3.18, 0.22, 0.39, 0.23);
}

function elephant(g) {
  const grey = 0x798cc1,
    soft = 0x99aadd;
  for (const k of signs) {
    for (const j of signs) {
      const x = k * 1.33,
        z = j * 1.46 - 0.89;
      cyl(g, grey, x, 1.24, z, 0.81, 3.09);
      for (let i = -1; i <= 1; i++) bead(g, soft, x + i * 0.39, 0.24, z + 0.64, 0.18, 0.29, 0.21);
    }
  }
  ball(g, grey, 0, 3.2, -0.89, 2.31, 2.33, 3.21);
  for (const k of signs) {
    bead(g, grey, k * 2, 4.26, 1.38, 1.81, 2.42, 0.57).rotation.z = -k * 0.32;
    bead(g, 0xf39a98, k * 2.1, 4.36, 1.58, 1.42, 1.87, 0.54).rotation.z = -k * 0.34;
    cone(g, milk, k * 0.98, 2.83, 3.53, 0.31, 1.32, 0.053).rotation.x = 1.22;
  }
  ball(g, soft, 0, 4.25, 1.74, 2.04, 2.08, 1.95);
  eyes(g, 0.95, 4.52, 3.41, 0.455);
  // A trumpeting trunk turns up at the tip.
  const trunk = [
    [0, 4, 3.3],
    [0, 2.44, 3.93],
    [0, 2.01, 4.8],
    [0, 2.55, 5.71],
    [0, 3.4, 5.92],
  ];
  for (let i = 1; i < trunk.length; i++) {
    const r = 0.64 - i * 0.075;
    bar(g, soft, trunk[i - 1], trunk[i], r);
    bead(g, soft, ...trunk[i], r);
  }
  cyl(g, grey, 0, 3.4, 5.92, 0.494, 0.26);
  cyl(g, ink, 0, 3.54, 5.92, 0.26, 0.05);
}

function monkey(g) {
  const sand = 0xffbe74;
  for (const k of signs) {
    bead(g, brown, k * 1.62, 3.89, 0, 0.77);
    bead(g, sand, k * 1.65, 3.88, 0.32, 0.54);
    bead(g, brown, k * 0.8, 0.83, 0.34, 0.61, 0.64, 0.97);
    bead(g, sand, k * 0.82, 0.69, 0.98, 0.48, 0.57, 0.51);
    const hand = [k * 1.71, 3.28 + 1.4 * k, -0.57];
    bar(g, brown, [k * 0.7, 2.13, 0], [k * 2.02, 2.66, -0.6], 0.42);
    bar(g, brown, [k * 2.02, 2.66, -0.6], hand, 0.39);
    bead(g, sand, ...hand, 0.46);
  }
  ball(g, brown, 0, 1.85, 0, 1.18, 1.54, 1.16);
  bead(g, sand, 0, 1.91, 0.66, 0.88, 1.03, 0.56);
  ball(g, brown, 0, 4.08, 0.2, 1.79, 1.55, 1.58);
  for (const k of signs) bead(g, sand, k * 0.56, 4.04, 1.23, 0.94, 0.99, 0.65);
  bead(g, sand, 0, 3.56, 1.61, 1.06, 0.79, 0.57);
  eyes(g, 0.58, 4.21, 1.73, 0.344);
  bead(g, ink, 0, 3.71, 2.12, 0.24, 0.146, 0.137);
  bead(g, brown, 0, 3.24, 2.07, 0.3, 0.14, 0.13);
  const fruit = group(g, 1.74, 5.08, -0.36);
  for (let i = 0; i < 3; i++)
    bead(fruit, gold, i * 0.43, i * (i - 2) * 0.244, 0, 0.36, 0.22, 0.23).rotation.z =
      (i - 1) * 0.79;
}
function trees(g, jungle) {
  const greens = jungle
    ? [0x065452, 0x008d5d, 0x17b466, 0x74d52a]
    : [0x5e7340, 0x7b9127, 0xa1af22, 0xc2ce37];
  for (let i = 0; i < 3; i++) {
    const p = group(g, [5.9, 0, 4.1][i], 0, (i - 1) * 7.6);
    p.scale.setScalar([1.25, 0.83, 1.03][i]);
    if (jungle) {
      cone(p, 0x80402a, 0, 5.24, 0, 1.28, 12.8, 0.51);
      for (let j = 0; j < 7; j++) {
        const leaf = group(p, 0, 11.36 + 0.48 * cos(j * 2.7));
        leaf.rotation.y = j * 0.9;
        bead(leaf, greens[(j + 1) % 4], 0, 0.24, 2.89, 1.87, 0.55, 4.24).rotation.x = sin(j) * 0.29;
      }
      for (const k of signs) bead(p, 0x873516, k * 0.67, 10.37, 0.65, 0.64);
    } else {
      cone(p, 0x663b23, 0, 2.38, 0, 0.71, 6.51, 0.43);
      for (const k of signs) {
        bar(p, 0x663b23, [0, 3.75, 0], [k * 3.09, 6.61, k * 0.6], 0.36);
        bead(p, greens[k + 1], k * 3, 6.55, k * 0.42, 4.17, 1.35, 4.28);
      }
      bead(p, greens[3], -0.28, 7.53, -0.11, 5.34, 1.48, 3.93);
    }
  }
}
function thicket(g, jungle) {
  const dark = jungle ? 0x038c52 : 0xe9992c;
  const bright = jungle ? 0x88db2e : 0xffd451;
  for (let j = -2; j <= 2; j++) {
    const tuft = group(g, 0.54 * cos(7 * j), 0, j * 4.2);
    tuft.scale.setScalar(1.1 + sin(8 * j + 3.91) * 0.27);
    for (let i = -1; i <= 1; i++)
      cone(tuft, (i + j) % 2 ? dark : bright, i * 0.66, 0.72, 0, 0.52, 2.37, 0.018).rotation.z =
        -i * 0.49;
    if (jungle && j % 2 === 0) {
      for (let i = 0; i < 5; i++)
        bead(tuft, 0xff3551, cos(i * 1.26) * 0.5, 1.55 + 0.5 * sin(i * 1.26), 0.1, 0.32);
      bead(tuft, gold, 0, 1.52, 0.31, 0.36);
    }
  }
}
function cascade(g) {
  for (let i = -2; i <= 2; i++)
    bead(g, i % 2 ? 0x347973 : 0x225665, 4.5, 2.7, i * 3, 3.62, 6.1 - 0.81 * Math.abs(i), 4.56);
  for (let i = -3; i <= 3; i++) {
    const h = 7.97 - i * i * 0.22;
    box(g, i % 2 ? 0x2fefff : 0x1fb9dc, 0.66, 0.5 * h, i, 1.94, h, 1.11);
    box(g, 0xbdfaf1, -0.32, h * 0.61, i, 0.09, 0.46 * h, 0.3);
    bead(g, 0xdefff4, -0.74, 0.43, i * 1.01, 1.41, 0.92, 1.36);
  }
}
function land(g, jungle, n, animate) {
  stamp(
    g,
    'grove' + jungle,
    (p) => trees(p, jungle),
    10 + 2 * sin(n),
    0,
    0,
    0,
    1 + 0.13 * cos(n * 4),
  );
  stamp(g, 'tufts' + jungle, (p) => thicket(p, jungle), 0.59, 0, 0, 0, 0.84 + 0.15 * sin(n));
  if (jungle && n % 4 === 0) stamp(g, 'cascade', cascade, 3.1);
  else if (n % 3 === 1) {
    const a = stamp(g, 'elephant', elephant, 3.42, 0, 0, -0.78);
    const b = stamp(g, 'elephant', elephant, 2.69, 0, -5.3, -0.88, 0.56);
    animate((t) => {
      a.rotation.y = -0.78 + 0.139 * sin(t * 1.2 + n);
      b.rotation.y = -0.88 + 0.233 * sin(t * 2.8 + n);
    });
  } else if (!jungle) {
    const s = n % 3 ? 0.82 : 1.14;
    stamp(g, 'giraffe', giraffe, 2.39, 0, -1.2, -0.91, s);
    if (n % 2 === 0) stamp(g, 'giraffe', giraffe, 3.71, 0, 4.08, -1.02, 0.69);
  } else {
    const branch = stamp(
      g,
      'bough',
      (p) => {
        cyl(p, 0x773c20, 0, 1.69, 0, 1.37, 4.93);
        cyl(p, 0xe19540, 0, 4.16, 0, 1.24, 0.06);
      },
      2.7,
    );
    const pal = stamp(g, 'monkey', monkey, 2.7, branch.position.y + 3.97, 0, -0.93, 1.23);
    animate((t) => {
      pal.rotation.z = 0.101 * sin(t * 3.8 + n);
    });
  }
}

function reef(g, warm) {
  const coral = warm ? 0xff5c79 : 0x9d60fe;
  const tips = warm ? 0xffbc45 : 0x14ffce;
  for (let i = -2; i <= 2; i++) {
    const p = group(g, 0.74 * sin(i * 4.54), 0, i * 4.34);
    bead(p, i % 2 ? 0x2a529b : 0x14568b, 1.4, 0.02, 0, 3.24, 1.94 + sin(i), 2.75);
    if (i % 2 === 0) {
      for (let j = -1; j <= 1; j++) {
        const h = 2.27 + 2.61 * cos(i * 3.09 + j);
        const pipe = group(p, 0, h / 2, j * 0.95);
        pipe.rotation.x = j * 0.21;
        cyl(pipe, coral, 0, 0, 0, 0.52, h);
        cyl(pipe, tips, 0, h / 2, 0, 0.65, 0.48);
        cyl(pipe, navy, 0, h / 2 + 0.243, 0, 0.39, 0.05);
      }
    } else {
      for (let j = -2; j <= 2; j++) {
        const leaf = group(p);
        leaf.rotation.x = j * 0.37;
        bead(leaf, j % 2 ? 0x06a990 : 0x42ffad, 0, 2.22, 0, 0.42, 2.92, 0.78);
      }
    }
  }
}
function clownfish(g) {
  ball(g, 0xff5e1b, 0, 0, 0, 2.46, 1.56, 0.97);
  for (const k of signs) {
    for (const j of [0, 1]) {
      const band = group(g, k * 0.98);
      band.scale.z = 0.626;
      cone(
        band,
        j ? milk : navy,
        0,
        0,
        0,
        1.65 + j * 0.026,
        0.59 - j * 0.18,
        1.38 + j * 0.072,
      ).rotation.z = (-k * PI) / 2;
    }
    bead(g, 0xffac14, -0.49, k * 1.25, 0, 1.12, 0.61, 0.21);
    bead(g, 0xff5c17, 2.5, k * 0.58, 0, 0.55, 1.04, 0.17).rotation.z = -k * 0.53;
    bead(g, 0xff9c18, 0.17, -0.2, k * 0.96, 0.77, 0.59, 0.32);
    bead(g, milk, -1.65, 0.32, k * 0.673, 0.35);
    bead(g, ink, -1.73, 0.35, k * 0.896, 0.226);
  }
}
function shark(g) {
  const blue = 0x3488c4;
  ball(g, blue, 0, 0, 0, 4.24, 1.68, 1.46);
  ball(g, 0xb4faff, -0.11, -0.62, 0, 3.94, 1.08, 1.31);
  cone(g, blue, 4.04, 0, 0, 1.35, 3.87, 0.37).rotation.z = -PI / 2;
  cone(g, blue, 0.28, 2.05, 0, 0.99, 2.8, 0.07).rotation.z = -0.37;
  for (const k of signs) {
    cone(g, blue, 6.41, k * 0.94, 0, 0.84, 3.46, 0.04).rotation.z = k > 0 ? -0.53 : PI + 0.53;
    bead(g, blue, 0.31, -0.54, k * 2, 1.02, 0.28, 2.18).rotation.y = k * 0.39;
    bead(g, milk, -2.88, 0.37, k * 0.99, 0.52);
    bead(g, ink, -3.07, 0.38, k * 1.33, 0.311);
    for (let i = 0; i < 3; i++)
      box(g, navy, i * 0.33 - 1.54, 0.21, k * (1.33 + i * 0.043), 0.13, 0.67, 0.13).rotation.z =
        0.19;
  }
  bead(g, navy, -3.73, -0.43, 0, 0.521, 0.18, 0.66);
}
function jelly(g) {
  bead(g, 0xff7ac8, 0, 0, 0, 1.79, 1.36, 1.79);
  cyl(g, 0xffcfed, 0, -0.58, 0, 1.74, 0.29);
  for (let i = 0; i < 6; i++) {
    const tendril = group(g, 1.09 * cos(i * 1.05), -0.61, 1.09 * sin(i * 1.05));
    const h = 2.2 + 0.71 * sin(i * 2);
    tendril.rotation.z = 0.16 * cos(i);
    bead(tendril, 0xc670ff, 0, -h / 2, 0, 0.21, h / 2, 0.21);
    bead(tendril, 0xffbfdf, 0, -h, 0, 0.24);
  }
  eyes(g, 0.63, 0.03, 1.55, 0.247);
}
function aquarium(g, n, animate) {
  stamp(g, 'reef' + (n % 2), (p) => reef(p, n % 2), 0.76, 0, 0, 0, 0.9 + 0.13 * cos(n));
  const sharkBay = n % 4 === 0;
  const fish = sharkBay
    ? stamp(g, 'shark', shark, 3, 7, 0, -PI / 2, 1.31)
    : stamp(g, 'fish', clownfish, 2, 7, 0, -PI / 2, 1.28);
  const pal =
    n % 3
      ? stamp(g, 'fish', clownfish, 0.55, 4, -5, -PI / 2, 0.61)
      : stamp(g, 'jelly', jelly, 0.63, 5, -6.75, -0.88, 0.91);
  animate((t) => {
    fish.position.z = 1.78 * sin(t + n);
    fish.position.y = 7.52 + 0.81 * sin(t * 1.59 + n) + 1.45 * sin(n * 2.14);
    fish.rotation.y = 0.91 + 0.16 * sin(t * 2.35);
    pal.position.y = 5.06 + 0.93 * sin(t * 2.1 + n);
    pal.rotation.z = 0.11 * sin(t * 2 + n);
  });
}

export function side(parent, id, zone, i, k, animate) {
  const g = group(parent);
  g.scale.x = k;
  const n = (i % 36) + (k === 1 ? 4 : 0);
  if (id === 'stadium') sports(g, zone, n);
  else if (zone === 2) aquarium(g, n, animate);
  else land(g, zone === 1, n, animate);
}
