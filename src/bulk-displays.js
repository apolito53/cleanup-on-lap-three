// Oversized endcaps for Club 53. The front of each display faces local +Z.
import * as T from 'three';
import {
  bake,
  ball,
  bar,
  bead,
  box,
  cone,
  cyl,
  group,
  ink,
  milk,
  part,
  PI,
  sin,
  cos,
  steel,
  vec,
} from './shapes.js';

const gold = 0xffc224,
  red = 0xf52e36,
  leaf = 0x22c777,
  blue = 0x1477f8;
const sides = [-1, 1];
const ring = new T.TorusGeometry(1, 0.28, 6, 14);
function pipe(g, color, points, radius) {
  const curve = new T.CatmullRomCurve3(points.map((p) => vec(...p)));
  part(g, new T.TubeGeometry(curve, points.length * 3, radius, 6), color, 0, 0, 0);
}

// Keep printed artwork separate so the sculpture and its plinth bake to a single draw.
function print(g, w, h, x, y, z, draw) {
  const page = document.createElement('canvas');
  page.width = Math.round(w * 68);
  page.height = Math.round(h * 68);
  const c = page.getContext('2d');
  c.scale(page.width / w, page.height / h);
  c.translate(w / 2, h / 2);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  draw(c, w, h);
  const map = new T.CanvasTexture(page);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }));
  m.position.set(x, y, z);
  g.add(m);
  return m;
}
function lettering(c, text, y, size, width, color) {
  c.font = 'italic 1000 ' + size * 100 + 'px Arial,sans-serif';
  c.save();
  c.scale(0.01, 0.01);
  c.strokeStyle = '#172342';
  c.lineWidth = size * 18;
  c.strokeText(text, 0, y * 100, width * 100);
  c.fillStyle = color;
  c.fillText(text, 0, y * 100, width * 100);
  c.restore();
}

function combo(g) {
  const drink = group(g, 3.23, 0, -0.85);
  cone(drink, red, 0, 2.63, 0, 1.46, 5.26, 2.01);
  for (const y of [0.36, 4.79]) cone(drink, milk, 0, y, 0, 1.46 + y * 0.105, 0.24, 1.5 + y * 0.105);
  cyl(drink, milk, 0, 5.32, 0, 2.1, 0.22);
  cyl(drink, milk, 0, 5.51, 0, 1.87, 0.19);
  bar(drink, red, [0, 5.5, 0], [0.51, 7.22, 0], 0.19);
  bar(drink, red, [0.43, 7.12, 0], [1.69, 7.59, 0], 0.19);
  for (const y of [0.47, 1.06])
    bar(drink, milk, [y * 0.3, 5.5 + y, 0], [y * 0.3 + 0.08, 5.77 + y, 0], 0.2);
  ball(drink, milk, 0, 2.89, 1.66, 1.22, 1.3, 0.226);
  for (const k of sides)
    box(drink, red, -k * 0.16, 2.89 - k * 0.42, 1.89, 0.49, 1.27, 0.1).rotation.z = -0.59;

  const dog = group(g, -1.34, 2.29, 0.46);
  dog.rotation.set(0.76, 0, 0.31, 'ZXY');
  for (const k of sides) {
    const bun = group(dog, 0, -0.25, 0.96 * k);
    bar(bun, 0xff9d39, [-2.63, 0, 0], [2.63, 0, 0], 0.98);
    for (const end of sides) ball(bun, 0xff9d39, 2.63 * end, 0, 0, 0.98);
    for (let j = -3; j <= 3; j++)
      bead(bun, 0xffdf96, 0.82 * j, 0.92, 0.2 * sin(j * 2), 0.17, 0.09, 0.1).rotation.y = j;
  }
  bar(dog, 0xd63820, [-3.64, 0.62, 0], [3.64, 0.62, 0], 0.71);
  for (const k of sides) ball(dog, 0xd63820, k * 3.64, 0.62, 0, 0.71);
  const mustard = [];
  for (let i = 0; i < 14; i++) mustard.push([(i - 6.5) * 0.51, 1.28, i % 2 ? 0.33 : -0.33]);
  pipe(dog, 0xffdc01, mustard, 0.147);
}

function paper(g) {
  // The rolls lie on their sides so the cardboard cores read even at track speed.
  for (let row = 0; row < 4; row++) {
    for (let j = 0; j < 4 - row; j++) {
      const roll = group(g, (2 * j - 3 + row) * 1.04, 1.09 + row * 1.86, 0.09 * sin(j + row));
      roll.rotation.x = PI / 2;
      cyl(roll, 0xe0efff, 0, 0, 0, 1.09, 3.35);
      cyl(roll, milk, 0, 1.68, 0, 1.05, 0.08);
      cyl(roll, 0xae7844, 0, 1.74, 0, 0.41, 0.07);
      cyl(roll, 0x4d3540, 0, 1.79, 0, 0.32, 0.06);
      if (j === 0 || j === 3 - row) {
        const side = j === 0 ? -1 : 1;
        box(roll, milk, side * 1.065, 0, 0.42, 0.061, 3.33, 0.9);
        box(roll, 0xc7ddee, side * 1.09, 0, 0.8, 0.042, 3.34, 0.056);
      }
    }
  }
  // A pair of giant unspooling streamers.
  for (const k of sides) {
    let x = k * 1.02,
      y = 6.92;
    for (let i = 0; i < 9; i++) {
      const angle = -k * (0.79 + 0.56 * sin(i * 1.22));
      const dx = 0.66 * k * cos(angle),
        dy = 0.66 * k * sin(angle);
      box(g, i % 2 ? milk : 0xe7f8ff, x + dx / 2, y + dy / 2, -0.14, 0.69, 0.059, 1.72).rotation.z =
        angle;
      x += dx;
      y += dy;
    }
  }
}

const loops = ['#ff3d5a', '#7bed28', '#ffcb2f', '#1daeff', '#b67aff'];
function cereal(g, labels) {
  const packs = [
    [-3.47, -0.83, -0.4, 6.6, '#f3325c', 'BRAKE', 'FLAKES'],
    [3.47, -0.83, 0.4, 6.6, '#1482ec', 'SKID', 'BITS'],
    [0, 1.16, 0, 7.64, '#8145da', 'WHEEL', 'O’S'],
  ];
  for (const [x, z, yaw, h, color, upper, lower] of packs) {
    const pack = group(g, x, h / 2, z);
    pack.rotation.y = yaw;
    box(pack, color, 0, 0, 0, 4.24, h, 1.5);
    box(pack, gold, 0, h / 2 - 0.25, 0, 4.29, 0.35, 1.52);
    box(pack, milk, 0, -1.19, 0, 4.27, 2.63, 0.99);
    // Nutrition panels on the narrow edges visible as the driver passes.
    for (let j = 0; j < 8; j++)
      box(pack, ink, 0, -0.14 - 0.29 * j, 0, 4.29, j % 4 ? 0.065 : 0.16, 0.84);
    print(labels, 4.24, h, x + sin(yaw) * 0.77, h / 2, z + cos(yaw) * 0.77, (c, w, h) => {
      c.fillStyle = color;
      c.fillRect(-w / 2, -h / 2, w, h);
      c.save();
      c.translate(0, 1.28);
      for (let i = 0; i < 16; i++) {
        c.rotate(PI / 8);
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(6, 0);
        c.lineTo(6, 1.23);
        c.fillStyle = '#ffffff24';
        c.fill();
      }
      c.restore();
      c.fillStyle = '#ffd528';
      c.fillRect(-w / 2, -h / 2, w, 0.57);
      lettering(c, 'PRIZE INSIDE!', -h / 2 + 0.32, 0.45, 3.6, '#fff');
      c.rotate(-0.12);
      lettering(c, upper, -h / 2 + 1.44, 1.12, 3.71, '#fff');
      lettering(c, lower, -h / 2 + 2.48, 1.24, 3.78, '#ffdd22');
      c.rotate(0.12);
      c.fillStyle = '#fdfcf5';
      c.beginPath();
      c.arc(0, h / 2 - 1.87, 1.64, 0, PI);
      c.fill();
      c.fillStyle = '#203764';
      c.beginPath();
      c.ellipse(0, h / 2 - 1.87, 1.64, 0.45, 0, 0, 2 * PI);
      c.fill();
      c.lineWidth = 0.22;
      for (let i = 0; i < 15; i++) {
        c.strokeStyle = loops[i % loops.length];
        c.beginPath();
        c.arc(1.32 * sin(4.51 * i), h / 2 - 1.82 - i * 0.062, 0.245, 0, 2 * PI);
        c.stroke();
      }
    }).rotation.y = yaw;
  }
  for (let i = 0; i < 5; i++) {
    const hoop = part(g, ring, loops[i], (i - 2) * 1.58, 0.65 + 0.17 * sin(i * 3), 2.22);
    hoop.scale.setScalar(0.63);
    hoop.rotation.set(0.5, 0.6 * cos(i * 3), 0);
  }
}

function roast(g) {
  // A deli tray with parsley, tomatoes, a whole roast and three curls of steam.
  for (const [r, y, h, color] of [
    [4.6, 0.32, 0.64, ink],
    [5.08, 0.72, 0.27, steel],
  ]) {
    cyl(g, color, 0, y, 0, r, h).scale.z = r * 0.54;
  }
  for (let i = 0; i < 19; i++) {
    const angle = (i * PI * 2) / 19;
    const herb = bead(
      g,
      i % 2 ? 0x39b44c : 0x9ed32e,
      4.01 * cos(angle),
      1,
      2.15 * sin(angle),
      0.8,
      0.49,
      0.56,
    );
    herb.rotation.z = sin(i) * 0.67;
    if (i % 3 === 0) bead(g, red, 4.16 * cos(angle), 1.45, 2.24 * sin(angle), 0.42);
  }
  ball(g, 0xd85d12, 0, 2.92, -0.42, 3.57, 2.46, 2.31);
  for (const k of sides) {
    const leg = group(g, k * 2.41, 2.35, 1.29);
    leg.rotation.z = -k * 0.91;
    bar(leg, milk, [0, 0.99, 0], [0, 2.98, 0], 0.36);
    for (const end of sides) ball(leg, milk, end * 0.31, 3, 0, 0.49);
    ball(leg, 0xe5741c, 0, 0, 0, 1.23, 1.75, 1.16);
    cone(leg, 0xe5741c, 0, 1.36, 0, 0.88, 1.4, 0.45);
    ball(leg, 0xffac49, -0.25, 0.49, 1.09, 0.44, 0.19, 0.066);
    for (let i = 0; i < 3; i++)
      bead(
        g,
        0x974312,
        k * (0.68 + i * 0.47),
        4.05 - i * 0.13,
        1.54 - 0.09 * i,
        0.093,
        0.24,
        0.08,
      ).rotation.z = -0.53;
  }
  for (let i = -1; i <= 1; i++) {
    const tip = i ? 7.04 : 7.72;
    pipe(
      g,
      milk,
      [
        [i * 1.6, 5.29, 0],
        [i * 1.66 + 0.3, 5.93, 0],
        [i * 1.62 - 0.12, tip - 0.54, 0],
        [i * 1.57 + 0.11, tip, 0],
      ],
      0.143,
    );
  }
}

function tins(g) {
  for (let i = 0; i < 3; i++) {
    const can = group(g, [0, -2.38, 2.38][i], i ? 1.91 : 5.72, 0);
    cyl(can, [0x00a896, 0x903cbb, 0x0986ee][i], 0, 0, 0, 2.17, 3.66);
    for (const k of sides) {
      cyl(can, steel, 0, 1.81 * k, 0, 2.23, 0.19);
      cyl(can, milk, 0, 1.51 * k, 0, 2.19, 0.12);
      cyl(can, gold, 0, 1.32 * k, 0, 2.19, 0.14);
    }
    ball(can, milk, 0, 0, 2.11, 1.49, 1.43, 0.22);
    if (i === 0) {
      ball(can, gold, 0, -0.24, 2.33, 0.82, 0.97, 0.34);
      for (let j = -2; j <= 2; j++)
        bead(can, leaf, j * 0.26, 0.78, 2.41, 0.24, 0.77, 0.18).rotation.z = -j * 0.52;
      for (const k of sides)
        for (let j = -1; j <= 1; j++)
          box(can, 0xef7e10, j * 0.37, -0.27, 2.66, 0.081, 1.08, 0.064).rotation.z = k * 0.53;
    } else if (i === 1) {
      for (const k of sides) {
        bar(can, 0x42872c, [0, 0.94, 2.43], [k * 0.57, -0.34, 2.43], 0.083);
        ball(can, red, k * 0.56, -0.37, 2.43, 0.61, 0.61, 0.41);
        bead(can, milk, k * 0.56 - 0.15, -0.13, 2.79, 0.14);
      }
      bead(can, leaf, 0.36, 0.92, 2.48, 0.57, 0.23, 0.11).rotation.z = 0.37;
    } else {
      ball(can, 0xff8515, 0, -0.16, 2.37, 1.04, 0.99, 0.44);
      bead(can, 0xffdd56, -0.45, 0.23, 2.72, 0.31, 0.16, 0.1).rotation.z = 0.64;
      bead(can, leaf, 0.3, 0.85, 2.46, 0.69, 0.28, 0.12).rotation.z = 0.53;
    }
  }
}

function bunch(g) {
  // Fan out five curved bananas from the same stalk.
  for (let i = -2; i <= 2; i++) {
    const t = i / 2,
      z = 1.4 - Math.abs(i) * 1.26,
      x = 4.74 * t + 0.38;
    const path = [
      [0, 6.5, z * 0.43],
      [t * 0.8, 5.6, z * 0.64],
      [t * 1.87, 2.62, z],
      [t * 3.47, 1.02, z],
      [x, 1.95 + t * t * 1.08, z],
    ];
    if (!i) {
      path[2][0] -= 1.1;
      path[3][0] -= 0.93;
      path[4][0] += 0.97;
      path[4][1] -= 0.85;
    }
    const curve = new T.CatmullRomCurve3(path.map((p) => vec(...p)));
    const tube = new T.TubeGeometry(curve, 20, 0.89, 8);
    const pos = tube.attributes.position;
    for (let j = 0; j <= 20; j++) {
      const center = curve.getPointAt(j / 20);
      const radius = Math.min(1, 0.35 + 0.15 * j, 0.33 + 0.19 * (20 - j));
      for (let k = 0; k < 9; k++) {
        const n = j * 9 + k;
        const v = vec()
          .fromBufferAttribute(pos, n)
          .lerp(center, 1 - radius);
        pos.setXYZ(n, v.x, v.y, v.z);
      }
    }
    tube.computeVertexNormals();
    part(g, tube, [gold, 0xffdf24, 0xffcc02, 0xffeb3b, 0xffae18][i + 2], 0, 0, 0);
    const tip = curve.getPoint(1);
    bar(g, 0x553124, tip.toArray(), tip.addScaledVector(curve.getTangent(1), 0.33).toArray(), 0.3);
  }
  bar(g, 0x8aca29, [0, 5.99, 0], [0.48, 7.39, 0], 0.88);
  bar(g, 0x57341e, [0.46, 7.31, 0], [0.57, 7.56, 0], 0.86);
  // Sunglasses and a grin for the front banana.
  for (const k of sides) {
    ball(g, ink, -0.79 + k * 0.55, 3.76, 2.13, 0.58, 0.47, 0.16);
    box(g, 0x6fdaff, -0.88 + k * 0.55, 3.87, 2.28, 0.13, 0.43, 0.05).rotation.z = -0.48;
  }
  box(g, ink, -0.79, 4.11, 2.19, 2.44, 0.17, 0.15);
  pipe(
    g,
    ink,
    [
      [-1.36, 3.11, 2.23],
      [-1.14, 2.94, 2.24],
      [-0.76, 3.02, 2.24],
    ],
    0.073,
  );
}

// The course places these by index in this order.
const endcaps = [
  [combo, red, '$1.50 FOREVER'],
  [paper, 0x21b3fa, 'ON A ROLL'],
  [cereal, 0xb83cec, 'FAMILY SIZE'],
  [roast, 0xff6822, 'FOWL PLAY'],
  [tins, leaf, 'YES WE CAN'],
  [bunch, blue, 'SLIP HAZARD'],
];
const templates = new Map();
export function bulkDisplay(index) {
  if (!templates.has(index)) {
    const [build, accent, title] = endcaps[index];
    const root = group(),
      model = group(root);
    box(model, ink, 0, 1, 0, 11.55, 2, 5.75);
    box(model, accent, 0, 1.02, 0, 11.71, 1.68, 5.83);
    box(model, milk, 0, 2, 0, 11.8, 0.18, 5.93);
    for (const k of sides) {
      for (let i = 0; i < 3; i++)
        box(model, gold, k * 5.32, 0.5 + i * 0.53, 2.92, 0.44, 0.28, 0.097);
      for (let i = -3; i <= 3; i++)
        box(model, milk, k * 5.86, 1.02, i * 0.73, 0.075, 1.55, 0.27).rotation.x = 0.4;
    }
    build(group(model, 0, 2.09, 0), group(root, 0, 2.09, 0));
    bake(model);
    print(root, 9.75, 1.62, 0, 1.03, 2.94, (c, w, h) => {
      c.fillStyle = '#' + accent.toString(16).padStart(6, '0');
      c.fillRect(-w / 2, -h / 2, w, h);
      lettering(c, title, 0.08, 1.38, w - 0.25, '#fff');
    });
    templates.set(index, root);
  }
  return templates.get(index).clone();
}
