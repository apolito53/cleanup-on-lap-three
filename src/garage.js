import * as T from 'three';
import {
  colors,
  ink as navy,
  rubber,
  milk,
  steel as silver,
  sin,
  PI,
  abs,
  group,
  part,
  ball,
  bead,
  box,
  cyl,
  cone,
  bar,
  bake,
} from './shapes.js';
import { garageList } from './garage-list.js';

const sides = [-1, 1];
const gold = 0xffba14,
  pop = 0xf42f50,
  blush = 0xff81ab,
  pool = 0x24def4,
  leaf = 0x8ac433,
  grape = 0x894adf,
  cocoa = 0x692e24,
  cream = 0xffde96;
const { cos } = Math;
const ring = (g, c, x, y, z, r, t) => part(g, new T.TorusGeometry(r, t, 6, 20), c, x, y, z);
const orbit = (n, f) => {
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * PI) / n;
    f(cos(a), sin(a), a, i);
  }
};

function enamel(id, p) {
  return {
    C: p ? Number.parseInt(p.color.slice(1), 16) : colors[id % colors.length],
    trim: p?.trim ?? pool,
    stripe: p?.stripe ?? milk,
    base: p?.base ?? navy,
  };
}

// The previews use exactly the same builders, with the mount pulled to the origin.
export function makeSample(slot, id) {
  const g = group(),
    { C, trim, stripe, base } = enamel(0);
  if (slot === 'wheels') wheelStyle(g, id, C, trim, stripe);
  else if (slot === 'cargo') cargoStyle(g, id, C, trim);
  else if (slot === 'spoiler') wingStyle(g, id, C, trim, stripe, base);
  else return makeCart(0, { [slot]: id });
  return g;
}

export function makeCart(id, look = {}) {
  const palette = garageList.paint.find((p) => p.id === look.paint);
  const { C, trim, stripe, base } = enamel(id, palette);
  const steel = palette ? C : silver;
  const ink = palette ? base : navy;
  const frame = group(),
    red = palette ? trim : 0xe92724;
  box(frame, ink, 0, 0.29, 0.15, 1.16, 0.12, 2.12);
  box(frame, steel, 0, 0.37, 0.18, 1.12, 0.058, 2.06);
  box(frame, rubber, 0, 0.42, 0.85, 1.27, 0.05, 0.66);
  for (let i = 0; i <= 9; i++)
    bar(frame, steel, [-0.52 + i * 0.116, 0.52, -1.04], [-0.52 + i * 0.116, 0.52, 0.39], 0.017);
  for (let k of [-1, 1]) {
    bar(frame, steel, [k * 0.57, 0.25, 0.88], [k * 0.65, 1.4, 0.53], 0.049);
    bar(frame, ink, [k * 0.49, 0.23, -0.79], [k * 0.49, 0.23, 0.86], 0.045);
    if (!look.basket)
      for (let i = 0; i <= 5; i++) {
        let f = i / 5,
          x = k * (0.52 + 0.1 * f),
          y = 0.53 + f * 0.73;
        bar(frame, steel, [x, y, -1.02 - 0.15 * f], [x, y, 0.41 + f * 0.11], i % 5 ? 0.015 : 0.035);
        bar(
          frame,
          i === 5 && palette ? trim : i === 5 ? C : steel,
          [-abs(x), y, k < 0 ? -1.02 - 0.15 * f : 0.41 + f * 0.11],
          [abs(x), y, k < 0 ? -1.02 - 0.15 * f : 0.41 + f * 0.11],
          i % 5 ? 0.014 : 0.034,
        );
      }
    if (!look.basket)
      for (let i = 0; i <= 11; i++) {
        let f = i / 11;
        bar(
          frame,
          steel,
          [k * 0.52, 0.52, -1.02 + 1.43 * f],
          [k * 0.62, 1.26, -1.17 + 1.69 * f],
          i % 11 ? 0.016 : 0.03,
        );
        bar(
          frame,
          steel,
          [-0.52 + f * 1.04, 0.52, k < 0 ? -1.02 : 0.41],
          [-0.62 + f * 1.24, 1.26, k < 0 ? -1.17 : 0.52],
          0.015,
        );
      }
    if (!look.basket) box(frame, red, k * 0.595, 1.225, -1.14, 0.13, 0.098, 0.15);
    for (let z of [-0.82, look.wheels ? 1.078 : 0.83]) {
      box(frame, steel, k * 0.535, 0.23, z, 0.18, 0.21, 0.12);
      if (look.wheels) {
        const wheel = group(frame, k * 0.697, 0.237, z);
        wheel.rotation.y = k > 0 ? 0 : PI;
        wheelStyle(wheel, look.wheels, C, trim, stripe);
      } else
        for (let [x, R, w, c] of [
          [0.54, 0.192, 0.163, rubber],
          [0.63, 0.117, 0.027, steel],
          [0.653, 0.072, 0.028, C],
        ]) {
          cyl(frame, c, k * x, 0.19, z, R, w).rotation.z = PI / 2;
        }
    }
    // Fire extinguisher jet pods
    for (let [z, R, L, c] of [
      [0.28, 0.175, 1.02, ink],
      [0.23, 0.184, 0.76, C],
      [-0.24, 0.146, 0.16, steel],
      [0.58, 0.19, 0.079, palette ? trim : steel],
      [0.75, 0.21, 0.15, palette ? stripe : steel],
      [0.84, 0.172, 0.05, ink],
      [0.87, 0.123, 0.045, 0xff4d12],
      [0.9, 0.076, 0.02, 0xffcc45],
    ]) {
      cyl(frame, c, k * 0.732, 0.46, z, R, L).rotation.x = PI / 2;
    }
    for (let i = 0; i < 5; i++)
      box(frame, i % 2 ? stripe : ink, k * 0.916, 0.46, 0.035 + i * 0.09, 0.015, 0.115, 0.086);
  }
  bar(frame, red, [-0.77, 1.4, 0.54], [0.77, 1.4, 0.54], 0.068);
  if (look.basket) shell(frame, look.basket, C, trim, stripe, base);
  else {
    box(frame, C, 0, 0.93, -1.13, 0.64, 0.34, 0.084);
    for (let k of [-1, 1])
      box(frame, milk, k * 0.09, 0.94, -1.19, 0.24, 0.072, 0.03).rotation.z = -k * 0.62;
  }
  if (palette) {
    // Paint is visible even from the chase camera behind the driver.
    box(frame, C, 0, 0.322, 1.214, 1.18, 0.155, 0.045);
    for (let k of sides) {
      box(frame, trim, k * 0.479, 0.328, 1.242, 0.177, 0.073, 0.017);
      box(frame, stripe, k * 0.079, 0.328, 1.242, 0.056, 0.154, 0.017).rotation.z = 0.26;
      if (!look.basket) {
        box(frame, C, k * 0.582, 0.886, -0.307, 0.052, 0.32, 1.6).rotation.z = -k * 0.133;
        for (let j = -1; j <= 1; j++)
          box(
            frame,
            j ? trim : stripe,
            k * 0.621,
            0.89,
            -0.376 + j * 0.19,
            0.02,
            0.327,
            0.095,
          ).rotation.set(-0.48, 0, -k * 0.133, 'ZXY');
      }
    }
  }
  if (look.spoiler) {
    for (const k of sides) bar(frame, base, [k * 0.48, 0.3, 1.1], [k * 0.54, 0.716, 1.565], 0.043);
    wingStyle(group(frame, 0, 0.716, 1.565), look.spoiler, C, trim, stripe, base);
  }
  // During a goose attack hide the parcel by shortening this one draw call.
  let emptyCount = 0;
  if (look.cargo) {
    frame.traverse((o) => {
      if (o.isMesh) emptyCount += o.geometry.index.count;
    });
    cyl(frame, base, 0.15, 0.727, -0.615, 0.094, 0.413);
    cyl(frame, C, 0.15, 1.008, -0.615, 0.181, 0.193);
    const load = group(frame, 0.15, 1.324, -0.615);
    load.rotation.y = -0.121;
    cargoStyle(load, look.cargo, C, trim);
  }
  bake(frame);
  const mesh = frame.children[0].removeFromParent();
  if (emptyCount) mesh.geometry.userData.emptyCount = emptyCount;
  return mesh;
}

// Axle points along +X. A small offset between layers keeps the badge legible
// on mobile depth buffers. The colour of a hub follows the enamel where possible.
const wheelDisc = new T.CylinderGeometry(1, 1, 1, 20);
function wheelStyle(g, id, C, trim, stripe) {
  const disc = (c, r, x, w = 0.022) =>
    (part(g, wheelDisc, c, x, 0, 0, r, w, r).rotation.z = PI / 2);
  const rim = (c, r, t, x = 0.116) => (ring(g, c, x, 0, 0, r, t).rotation.y = PI / 2);
  const spoke = (c, a, r, x, w, l) =>
    (box(g, c, x, cos(a) * r, sin(a) * r, 0.022, l, w).rotation.x = a);
  if (id === 'dice') {
    box(g, pop, 0, 0, 0, 0.215, 0.455, 0.455);
    for (const k of sides)
      for (const j of sides) {
        bead(g, milk, 0.106, k * 0.12, j * 0.12, 0.02, 0.048, 0.048);
        bead(g, milk, 0, k * 0.12, j * 0.227, 0.04, 0.04, 0.013);
      }
    bead(g, milk, 0.11, 0, 0, 0.021, 0.048, 0.048);
    return;
  }
  if (id === 'donut') {
    rim(0xd88037, 0.159, 0.081, 0);
    rim(blush, 0.161, 0.067, 0.049);
    disc(cocoa, 0.09, 0.036);
    orbit(10, (y, z, a, i) =>
      spoke([pool, cream, milk, grape][i % 4], a, 0.161, 0.113, 0.046, 0.018),
    );
    return;
  }
  const tire = {
    cookie: cocoa,
    watermelon: 0x168252,
    citrus: 0xff9f13,
    pizza: 0xc66713,
    peppermint: pop,
    gear: navy,
    daisy: 0xdb3586,
    eye: 0x713cb1,
  };
  disc(tire[id] ?? rubber, 0.238, 0, 0.203);
  switch (id) {
    case 'rally':
      orbit(
        12,
        (y, z, a) => (box(g, rubber, 0, y * 0.232, z * 0.232, 0.215, 0.027, 0.069).rotation.x = a),
      );
      disc(silver, 0.172, 0.106);
      disc(navy, 0.143, 0.12);
      disc(C, 0.068, 0.146);
      orbit(5, (y, z, a) => spoke(stripe, a, 0.106, 0.13, 0.035, 0.074));
      break;
    case 'citrus':
      disc(0xffdb23, 0.219, 0.11);
      rim(milk, 0.184, 0.013, 0.118);
      orbit(8, (y, z, a) => spoke(milk, a, 0.091, 0.125, 0.014, 0.185));
      break;
    case 'pizza':
      disc(pop, 0.205, 0.102);
      disc(0xffd13b, 0.184, 0.114);
      orbit(5, (y, z) => bead(g, 0xd82c25, 0.132, 0.116 * y, 0.116 * z, 0.012, 0.043, 0.043));
      bead(g, 0xd82c25, 0.132, 0, 0, 0.012, 0.043, 0.043);
      break;
    case 'vinyl':
      rim(0x46536f, 0.186, 0.006, 0.105);
      rim(0x46536f, 0.147, 0.005, 0.105);
      disc(pop, 0.107, 0.112);
      disc(milk, 0.048, 0.122);
      disc(rubber, 0.025, 0.135);
      break;
    case 'daisy':
      orbit(
        8,
        (y, z, a) =>
          (bead(g, milk, 0.104, y * 0.128, z * 0.128, 0.049, 0.085, 0.051).rotation.x = a),
      );
      bead(g, gold, 0.12, 0, 0, 0.063, 0.094, 0.094);
      break;
    case 'peppermint':
      disc(milk, 0.228, 0.107);
      orbit(
        8,
        (y, z, a) =>
          (part(g, new T.CircleGeometry(0.228, 3, a, 0.397), pop, 0.122, 0, 0).rotation.y = PI / 2),
      );
      disc(pop, 0.06, 0.125);
      break;
    case 'gear':
      disc(0x60423a, 0.204, 0.105);
      orbit(9, (y, z, a) => spoke(cream, a, 0.188, 0.118, 0.056, 0.083));
      rim(gold, 0.131, 0.04, 0.116);
      disc(silver, 0.055, 0.126);
      break;
    case 'cookie':
      disc(0xe59754, 0.211, 0.11);
      orbit(7, (y, z, a, i) =>
        bead(g, cocoa, 0.118, y * 0.137, z * 0.137, 0.015, 0.026 + i * 0.002, 0.032),
      );
      disc(cocoa, 0.041, 0.123);
      break;
    case 'watermelon':
      disc(0xb8fb77, 0.207, 0.105);
      disc(pop, 0.177, 0.117);
      orbit(6, (y, z, a) => spoke(navy, a, 0.108, 0.126, 0.027, 0.048));
      break;
    case 'eye':
      bead(g, milk, 0.103, 0, 0, 0.065, 0.21, 0.21);
      bead(g, pool, 0.156, 0.017, -0.034, 0.035, 0.133, 0.133);
      bead(g, navy, 0.184, 0.017, -0.034, 0.02, 0.08, 0.08);
      bead(g, milk, 0.202, 0.061, -0.069, 0.011, 0.027, 0.027);
      break;
    case 'whitewall':
      disc(milk, 0.203, 0.103);
      disc(C, 0.137, 0.112);
      rim(silver, 0.088, 0.018, 0.129);
      disc(stripe, 0.065, 0.123);
      break;
    case 'hazard':
      disc(gold, 0.194, 0.109);
      orbit(8, (y, z, a) => spoke(rubber, a, 0.147, 0.12, 0.046, 0.104));
      disc(rubber, 0.094, 0.128);
      disc(trim, 0.059, 0.147);
      break;
    case 'star':
      disc(0x42237d, 0.208, 0.105);
      orbit(
        5,
        (y, z, a) => (cone(g, gold, 0.126, y * 0.112, z * 0.112, 0.065, 0.175).rotation.x = a),
      );
      disc(cream, 0.074, 0.182);
      break;
    case 'neon':
      disc(0x5c20b2, 0.204, 0.11);
      rim(pool, 0.196, 0.019, 0.118);
      rim(0xff36cb, 0.114, 0.017, 0.121);
      disc(pool, 0.051, 0.127);
      break;
  }
}

// A replacement shell sits on the original rails, with an open well for the
// contents. Its nose is -Z. The handle and rear step stay put for paw contacts.
function shell(g, id, C, trim, stripe, base) {
  const palette = {
    tub: [milk, pool],
    dumpster: [0x23795a, 0x263940],
    toast: [silver, navy],
    pirate: [0x8d4127, gold],
    cab: [0xffba08, rubber],
    shark: [0x4494c9, milk],
    cardboard: [0xd89456, 0xffd390],
    picnic: [0xc37739, milk],
    cow: [milk, rubber],
    sundae: [0xe39b47, cream],
    crate: [0xd49251, 0x8d4423],
    royal: [0x963585, gold],
    hotrod: [rubber, C],
    train: [C, navy],
    ufo: [silver, grape],
  };
  const [body, lip] = palette[id] ?? [C, trim];
  // Open, tapered metal tray, matching the original slant at both ends.
  const panel = (x, y, z, w, h, l, c) => {
    const m = box(g, c, x, y, z, w, h, l),
      geometry = m.geometry;
    const pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const f = (pos.getY(i) * h + y - 0.53) / 0.73;
      pos.setX(i, ((pos.getX(i) * w + x) * (0.868 + 0.132 * f) - x) / w);
      pos.setZ(i, ((pos.getZ(i) * l + z + 0.325) * (0.851 + 0.149 * f) - 0.305 - 0.02 * f - z) / l);
    }
    geometry.computeVertexNormals();
  };
  for (const k of sides) {
    for (const [y, h, c] of [
      [0.88, 0.695, body],
      [1.233, 0.085, lip],
      [0.538, 0.065, lip],
    ]) {
      const w = c === lip ? 0.091 : 0.053;
      panel(k * 0.616, y, -0.325, w, h, 1.69, c);
      panel(0, y, -0.325 + k * 0.845, 1.25, h, w, c);
    }
  }
  // Local trim plane. X is longitudinal (on the sides) or lateral (on the nose).
  const nose = group(g, 0, 0.88, -1.13);
  nose.rotation.x = -0.17;
  function badge(c, x, y, w, h, l = 0.029, z = -0.029) {
    return box(nose, c, x, y, z, w, h, l);
  }
  const lamps = (c, r = 0.092, x = 0.428) => {
    for (const k of sides) {
      cyl(nose, base, k * x, 0, -0.045, r + 0.024, 0.062).rotation.x = PI / 2;
      cyl(nose, c, k * x, 0, -0.087, r, 0.039).rotation.x = PI / 2;
    }
  };
  switch (id) {
    case 'racer':
      for (const k of sides) badge(stripe, k * 0.099, 0, 0.135, 0.621);
      lamps(cream);
      badge(base, 0, -0.135, 0.47, 0.114, 0.045, -0.065);
      break;
    case 'tub':
      bar(g, gold, [0, 1.26, 0.19], [0, 1.43, 0.19], 0.045);
      bar(g, gold, [0, 1.43, 0.19], [0, 1.43, 0.027], 0.044);
      bar(g, gold, [0, 1.46, 0.027], [0, 1.354, 0.027], 0.04);
      for (let i = 0; i < 6; i++)
        ball(
          g,
          i % 3 ? milk : 0xa2f9ff,
          -0.396 + i * 0.159,
          1.227,
          -1.118,
          0.099 + 0.039 * sin(i * 4),
        );
      break;
    case 'dumpster':
      badge(gold, 0, 0, 0.954, 0.289);
      for (let i = -2; i <= 2; i++)
        badge(navy, i * 0.178, 0, 0.071, 0.304, 0.02, -0.058).rotation.z = -0.403;
      for (let i = -3; i <= 3; i++) box(g, 0x182b33, i * 0.16, 1.299, 0.271, 0.145, 0.076, 0.513);
      break;
    case 'toast':
      for (let i = -2; i <= 2; i++) badge(rubber, i * 0.141, -0.108, 0.055, 0.207);
      badge(rubber, 0, 0.199, 0.749, 0.095);
      badge(pop, 0, 0.199, 0.51, 0.066, 0.028, -0.047);
      break;
    case 'pirate':
      badge(navy, 0, 0, 0.684, 0.558);
      for (const k of sides) {
        bar(nose, milk, [-0.254, k * 0.181, -0.06], [0.254, -k * 0.181, -0.06], 0.03);
        for (const j of sides) bead(nose, milk, k * 0.254, j * 0.181, -0.06, 0.047);
      }
      ball(nose, milk, 0, 0.026, -0.063, 0.155, 0.133, 0.049);
      badge(milk, 0, -0.099, 0.18, 0.085, 0.042, -0.078);
      for (const k of sides) bead(nose, navy, k * 0.068, 0.032, -0.11, 0.04, 0.048, 0.018);
      break;
    case 'cab':
      lamps(milk);
      badge(rubber, 0, -0.046, 0.469, 0.214);
      for (let i = -2; i <= 2; i++) badge(silver, i * 0.082, -0.048, 0.029, 0.193, 0.018, -0.049);
      box(g, milk, 0, 0.548, -1.139, 1.331, 0.122, 0.131);
      break;
    case 'shark':
      ball(nose, navy, 0, -0.062, 0, 0.527, 0.263, 0.141);
      ball(nose, pop, 0, -0.133, -0.068, 0.436, 0.148, 0.085);
      for (let i = -3; i <= 3; i++) {
        const y = 0.097 - i * i * 0.009;
        cone(nose, milk, i * 0.124, y, -0.127, 0.069, 0.14).rotation.z = PI;
        cone(nose, milk, i * 0.115, -0.194 + i * i * 0.008, -0.121, 0.063, 0.125);
      }
      break;
    case 'train':
      cyl(nose, navy, 0, 0, -0.063, 0.31, 0.194).rotation.x = PI / 2;
      cyl(nose, gold, 0, 0, -0.166, 0.217, 0.057).rotation.x = PI / 2;
      cyl(nose, milk, 0, 0, -0.204, 0.142, 0.041).rotation.x = PI / 2;
      for (let i = -4; i <= 4; i++)
        box(g, pop, i * 0.139, 0.449, -1.267, 0.074, 0.385, 0.092).rotation.x = 0.572;
      box(g, base, 0, 0.29, -1.364, 1.282, 0.061, 0.091);
      break;
    case 'cardboard':
      badge(lip, 0.036, 0, 0.257, 0.693);
      badge(milk, -0.204, 0.033, 0.455, 0.298, 0.018, -0.056);
      for (let i = 0; i < 7; i++)
        badge(navy, -0.36 + i * 0.051, 0.021, i % 2 ? 0.012 : 0.028, 0.151, 0.022, -0.073);
      break;
    case 'picnic':
      for (let k of sides) {
        box(g, cocoa, k * 0.425, 0.916, -1.14, 0.088, 0.725, 0.084).rotation.x = -0.17;
        ball(nose, pop, k * 0.133, 0, -0.089, 0.186, 0.142, 0.068).rotation.z = k * 0.32;
      }
      bead(nose, gold, 0, 0, -0.13, 0.077);
      break;
    case 'royal':
      badge(lip, 0, 0, 0.41, 0.41, 0.042).rotation.z = PI / 4;
      badge(pool, 0, 0, 0.255, 0.255, 0.061, -0.055).rotation.z = PI / 4;
      for (const k of sides) {
        bead(nose, gold, k * 0.443, 0, -0.054, 0.088);
        ball(g, gold, k * 0.621, 1.305, -1.188, 0.093);
      }
      break;
    case 'cow':
      ball(nose, blush, 0, -0.088, -0.053, 0.378, 0.189, 0.135);
      for (const k of sides) {
        bead(nose, 0x762644, k * 0.127, -0.081, -0.183, 0.043, 0.068, 0.015);
        bead(nose, rubber, k * 0.255, 0.159, -0.049, 0.057, 0.074, 0.05);
        bead(nose, milk, k * 0.24, 0.176, -0.096, 0.014);
        cone(nose, cream, k * 0.505, 0.381, 0, 0.099, 0.286).rotation.z = -k * 0.437;
      }
      break;
    case 'sundae':
      for (let i = -3; i <= 3; i++)
        ball(
          nose,
          i % 2 ? blush : milk,
          i * 0.158,
          0.268,
          -0.02,
          0.111,
          0.143 + sin(i * 2) * 0.06,
          0.08,
        );
      break;
    case 'ufo':
      ball(g, 0x54467e, 0, 0.776, -0.325, 0.915, 0.189, 1.159);
      ball(g, silver, 0, 0.816, -0.325, 0.86, 0.196, 1.103);
      orbit(16, (x, z, a, i) =>
        bead(g, i % 2 ? pool : 0xe3fd70, x * 0.901, 0.791, -0.325 + z * 1.143, 0.069),
      );
      break;
    case 'crate':
      badge(lip, 0, 0, 0.086, 0.962).rotation.z = 1.053;
      badge(gold, 0, 0, 0.425, 0.29, 0.031, -0.068);
      for (let i = -1; i <= 1; i++)
        bead(nose, leaf, i * 0.096, 0.022, -0.104, 0.063, 0.1, 0.029).rotation.z = -i * 0.42;
      break;
    case 'hotrod':
      lamps(cream, 0.104);
      badge(silver, 0, 0, 0.473, 0.569);
      for (let i = -2; i <= 2; i++) badge(rubber, i * 0.084, 0, 0.038, 0.485, 0.021, -0.056);
      box(g, C, 0, 0.536, -1.127, 1.29, 0.092, 0.095);
      break;
  }
  for (const k of sides) {
    const side = group(g, k * 0.621, 0.88, -0.316);
    side.rotation.z = -k * 0.111;
    const strip = (c, z, y, l, h, w = 0.033, x = 0.006) => box(side, c, k * x, y, z, w, h, l);
    switch (id) {
      case 'racer':
        strip(base, 0, 0, 1.547, 0.322);
        for (let i = -2; i <= 2; i++)
          strip(i % 2 ? trim : stripe, i * 0.172, 0, 0.113, 0.322, 0.02, 0.033).rotation.x = 0.41;
        break;
      case 'tub':
        for (let i = 0; i < 5; i++)
          bead(
            side,
            i % 2 ? pool : 0xafdefb,
            k * 0.005,
            0.154 * sin(i * 5),
            -0.551 + 0.274 * i,
            0.049,
            0.092,
            0.092,
          );
        break;
      case 'dumpster':
        for (let i = -2; i <= 2; i++) strip(0x205949, i * 0.257, 0, 0.052, 0.601, 0.05);
        strip(lip, 0, 0.205, 1.674, 0.056, 0.074);
        break;
      case 'toast':
        strip(navy, 0.019, 0, 0.074, 0.471);
        strip(pop, 0.019, 0.063, 0.275, 0.072, 0.148, 0.041);
        for (const j of sides) bead(side, rubber, k * 0.055, 0, j * 0.465, 0.073, 0.103, 0.103);
        break;
      case 'pirate':
        for (let j = -1; j <= 1; j++) {
          cyl(side, cream, k * 0.023, 0, j * 0.43, 0.145, 0.06).rotation.z = PI / 2;
          cyl(side, navy, k * 0.054, 0, j * 0.43, 0.099, 0.044).rotation.z = PI / 2;
        }
        break;
      case 'cab':
        for (let i = 0; i < 10; i++)
          for (let j = 0; j < 2; j++)
            strip((i + j) % 2 ? milk : navy, -0.685 + i * 0.152, 0.075 - j * 0.15, 0.152, 0.15);
        break;
      case 'shark':
        bead(side, navy, k * 0.041, 0.109, -0.548, 0.056, 0.092, 0.092);
        bead(side, milk, k * 0.093, 0.14, -0.574, 0.011, 0.025, 0.025);
        for (let j = 0; j < 3; j++)
          strip(navy, -0.305 + j * 0.119, 0.023, 0.054, 0.289).rotation.x = -0.26;
        cone(side, body, k * 0.143, 0.02, 0.415, 0.148, 0.496).rotation.z = -k * 1.16;
        break;
      case 'train':
        strip(gold, 0, 0.011, 1.571, 0.071);
        cyl(g, rubber, k * 0.53, 1.329, -0.993, 0.094, 0.245);
        cone(g, rubber, k * 0.53, 1.468, -0.993, 0.098, 0.136, 0.154);
        break;
      case 'cardboard':
        strip(lip, 0.414, 0, 0.239, 0.688);
        for (const z of [-0.559, -0.308]) {
          strip(cocoa, z, -0.029, 0.052, 0.308);
          cone(side, cocoa, k * 0.013, 0.152, z, 0.119, 0.152);
        }
        break;
      case 'picnic':
        for (let i = -2; i <= 2; i++) strip(0xe89c58, i * 0.276, -0.092, 0.183, 0.452);
        for (let i = 0; i < 8; i++)
          strip(i % 2 ? milk : pop, -0.697 + 0.199 * i, 0.217, 0.198, 0.179, 0.055, 0.039);
        break;
      case 'royal':
        strip(lip, 0, 0, 1.498, 0.055);
        for (let j = -1; j <= 1; j++)
          strip(gold, j * 0.38, 0, 0.243, 0.243, 0.057).rotation.x = 0.785;
        break;
      case 'cow':
        for (let j = -1; j <= 1; j++)
          ball(
            side,
            rubber,
            k * 0.005,
            -0.113 * cos(4 * j),
            j * 0.5,
            0.031,
            0.19,
            0.232,
          ).rotation.x = j * 0.47;
        break;
      case 'sundae':
        for (let i = -3; i <= 3; i++) {
          for (const j of sides)
            strip(0xb66a29, i * 0.19, -0.022, 0.02, 0.582).rotation.x = j * 0.42;
          bead(side, i % 2 ? blush : milk, k * 0.024, 0.319, i * 0.232, 0.098, 0.137, 0.151);
        }
        break;
      case 'crate':
        for (const j of sides) {
          strip(lip, j * 0.652, 0, 0.092, 0.662, 0.039);
          strip(lip, 0, 0, 1.415, 0.083, 0.039, 0.017).rotation.x = j * 0.414;
        }
        break;
      case 'hotrod':
        for (const j of [-1, 0, 1]) {
          const len = j ? 0.899 : 1.306;
          cone(side, C, k * 0.031, j * 0.142, -0.71 + 0.5 * len, 0.101, len).rotation.x = 1.57;
          bead(side, gold, k * 0.096, j * 0.142, -0.538, 0.04, 0.048, 0.181);
        }
        break;
    }
  }
}

// Low centre section clears the wagging tail and leaves the road visible.
// Both struts meet the underside at ±.54, directly behind the running board.
function wingStyle(g, id, C, trim, stripe, base) {
  const spar = (c = base, w = 1.858, h = 0.085) => box(g, c, 0, 0, 0, w, h, 0.144);
  const mount = (k, x = 0.87, y = 0) => group(g, k * x, y, 0);
  switch (id) {
    case 'wing': {
      box(g, base, 0, -0.037, 0, 2.391, 0.088, 0.303).rotation.x = -0.249;
      box(g, C, 0, 0.034, 0, 2.395, 0.084, 0.327).rotation.x = -0.249;
      box(g, trim, 0, 0.076, 0.166, 2.427, 0.061, 0.047);
      // Tall twin end plates and an extra wing because one clearly isn't enough.
      box(g, base, 0, 0.229, -0.093, 2.404, 0.065, 0.167).rotation.x = -0.31;
      box(g, C, 0, 0.267, -0.076, 2.406, 0.045, 0.181).rotation.x = -0.31;
      for (const k of sides)
        for (let j = 0; j < 4; j++)
          box(g, stripe, k * (0.59 + j * 0.136), 0.282, 0.013, 0.073, 0.089, 0.036).rotation.z =
            -0.321;
      for (const k of sides) {
        box(g, base, k * 1.186, 0.05, 0.013, 0.078, 0.46, 0.446).rotation.x = -0.282;
        box(g, C, k * 1.229, 0.05, 0.013, 0.039, 0.35, 0.369).rotation.x = -0.282;
        box(g, trim, k * 1.189, 0.268, -0.051, 0.135, 0.049, 0.502).rotation.x = -0.282;
      }
      break;
    }
    case 'bow':
      spar(0xae1449);
      for (const k of sides) {
        const b = mount(k, 0.787, 0.075);
        b.rotation.z = k * 0.26;
        ball(b, pop, 0, 0, 0, 0.449, 0.288, 0.143);
        ball(b, 0xb81048, -k * 0.02, -0.019, 0.089, 0.324, 0.191, 0.071);
        box(g, pop, k * 0.361, -0.059, 0.05, 0.238, 0.556, 0.069).rotation.z = k * 0.668;
        box(g, blush, k * 0.43, -0.154, 0.091, 0.242, 0.071, 0.025).rotation.z = k * 0.668;
        ball(g, pop, k * 0.317, 0.017, 0.051, 0.23, 0.159, 0.108);
      }
      ball(g, gold, 0, 0.026, 0.08, 0.205, 0.217, 0.153);
      break;
    case 'wings':
      spar(gold, 1.416);
      for (const k of sides) {
        for (let i = 0; i < 4; i++) {
          const x = 0.767 + 0.119 * cos(i * 0.59);
          ball(
            g,
            i % 2 ? 0xdcdbff : milk,
            k * x,
            0.068 + i * 0.118,
            i * 0.039,
            0.365 + 0.041 * i,
            0.118,
            0.077,
          ).rotation.z = k * (0.037 + i * 0.202);
        }
        bead(g, cream, k * 0.569, 0.117, 0.152, 0.274, 0.172, 0.061).rotation.z = k * 0.32;
      }
      ring(g, gold, 0, 0.059, 0.042, 0.178, 0.046);
      break;
    case 'bat':
      spar(0x561b81, 1.42);
      for (const k of sides) {
        const w = mount(k, 0.483, 0.017);
        const shape = new T.Shape();
        shape.moveTo(0, 0);
        shape.quadraticCurveTo(0.076 * k, 0.411, 0.44 * k, 0.59);
        shape.quadraticCurveTo(0.686 * k, 0.41, 0.81 * k, 0.016);
        // The three scallops point back to the high joint.
        shape.quadraticCurveTo(0.594 * k, 0.191, 0.536 * k, -0.073);
        shape.quadraticCurveTo(0.341 * k, 0.117, 0.278 * k, -0.126);
        shape.quadraticCurveTo(0.136 * k, 0.043, 0, 0);
        const membrane = new T.ExtrudeGeometry(shape, {
          depth: 0.06,
          bevelEnabled: false,
          curveSegments: 5,
        });
        // bake() merges indexed geometry.
        membrane.setIndex(Array.from({ length: membrane.attributes.position.count }, (_, i) => i));
        part(w, membrane, grape, 0, 0, -0.025);
        for (const z of [-0.032, 0.04]) {
          for (const [x, y] of [
            [0.536, -0.073],
            [0.278, -0.126],
          ])
            bar(w, 0x420d65, [k * 0.44, 0.59, z], [k * x, y, z], 0.014);
          for (const [x, y, x2, y2] of [
            [0, 0, 0.174, 0.345],
            [0.174, 0.345, 0.44, 0.59],
            [0.44, 0.59, 0.665, 0.312],
            [0.665, 0.312, 0.81, 0.016],
          ])
            bar(w, 0x421165, [k * x, y, z], [k * x2, y2, z], 0.022);
        }
        bead(w, 0xf63764, k * 0.44, 0.598, 0, 0.067);
      }
      break;
    case 'fins':
      spar(C, 2.049);
      for (const k of sides) {
        const w = mount(k, 0.947, 0.204);
        w.rotation.z = -k * 0.368;
        cone(w, base, 0, 0.071, 0, 0.193, 0.851).scale.x = 0.43;
        cone(w, C, 0, 0.126, 0, 0.17, 0.717).scale.x = 0.564;
        bar(w, trim, [0, -0.207, 0.142], [0, 0.467, 0], 0.035);
        ball(w, pop, 0, -0.206, 0.134, 0.082, 0.082, 0.103);
      }
      break;
    case 'pencils':
      spar(0xeab423, 1.819);
      for (const k of sides) {
        const p = mount(k, 0.939, 0.151);
        p.rotation.z = -k * 0.46;
        cyl(p, 0xff9e00, 0, 0.024, 0, 0.109, 0.532);
        cyl(p, silver, 0, -0.24, 0, 0.112, 0.089);
        cyl(p, blush, 0, -0.336, 0, 0.105, 0.112);
        cone(p, cream, 0, 0.379, 0, 0.11, 0.189, 0.039);
        cone(p, rubber, 0, 0.511, 0, 0.04, 0.09);
      }
      for (let i = -5; i <= 5; i++)
        box(g, cocoa, i * 0.118, 0, 0.077, 0.024, i % 2 ? 0.073 : 0.044, 0.024);
      break;
    case 'baguette':
      ball(g, 0xd47d20, 0, 0.011, 0, 1.22, 0.168, 0.177);
      ball(g, 0xffab47, 0, 0.058, 0.02, 1.188, 0.157, 0.159);
      for (let i = -3; i <= 3; i++)
        ball(
          g,
          cream,
          i * 0.263,
          0.113,
          0.108 - i * i * 0.004,
          0.053,
          0.139 - 0.006 * i * i,
          0.067,
        ).rotation.z = -0.564;
      break;
    case 'flowers':
      spar(0x379b63, 1.936);
      for (let i = -2; i <= 2; i++) {
        const x = i * 0.464,
          y = i * i * 0.082;
        const b = group(g, x, y, 0);
        if (i) bar(g, leaf, [x * 0.886, 0, 0], [x, y, 0], 0.029);
        orbit(
          6,
          (u, v, a, j) =>
            (bead(
              b,
              i % 2 ? blush : milk,
              u * 0.139,
              v * 0.139,
              0.047,
              0.103,
              0.067,
              0.056,
            ).rotation.z = a),
        );
        bead(b, gold, 0, 0, 0.087, 0.105, 0.105, 0.073);
      }
      break;
    case 'swords':
      spar(cocoa, 1.591);
      for (const k of sides) {
        const a = mount(k, 0.861, 0.201);
        a.rotation.z = -k * 0.548;
        cyl(a, cocoa, 0, -0.289, 0, 0.061, 0.282);
        bead(a, gold, 0, -0.447, 0, 0.087);
        box(a, gold, 0, -0.143, 0, 0.406, 0.079, 0.094);
        box(a, silver, 0, 0.149, 0, 0.147, 0.542, 0.065);
        box(a, milk, -k * 0.048, 0.149, 0.034, 0.046, 0.532, 0.025);
        cone(a, milk, 0, 0.482, 0, 0.09, 0.156).scale.z = 0.445;
      }
      break;
    case 'sushi':
      box(g, navy, 0, 0, 0, 2.21, 0.096, 0.436);
      box(g, pop, 0, 0.024, 0.205, 2.218, 0.06, 0.045);
      for (let i = -2; i <= 2; i++) {
        const a = group(g, i * 0.432, 0.147, 0);
        ball(a, milk, 0, 0, 0, 0.193, 0.1, 0.15);
        ball(a, i % 2 ? gold : 0xff6745, 0, 0.089, 0, 0.206, 0.061, 0.168);
        box(a, 0x122e35, 0, 0.029, 0, 0.103, 0.218, 0.334);
      }
      break;
    case 'pickle':
      ball(g, 0x589725, 0, 0.012, 0, 1.104, 0.206, 0.189);
      for (const k of sides)
        ball(g, 0x589725, k * 0.891, 0.038, 0, 0.272, 0.123, 0.119).rotation.z = k * 0.173;
      for (let i = -5; i <= 5; i++)
        bead(g, leaf, i * 0.166, 0.014 + 0.081 * sin(i * 4), 0.166 - i * i * 0.002, 0.045);
      break;
    case 'horns':
      spar(cocoa, 1.386, 0.165);
      for (const k of sides) {
        cone(g, cream, k * 0.808, 0.044, 0, 0.151, 0.504, 0.106).rotation.z = -k * 1.326;
        bead(g, cream, k * 1.047, 0.096, 0, 0.112);
        cone(g, milk, k * 1.126, 0.319, 0, 0.111, 0.495).rotation.z = -k * 0.333;
        box(g, gold, k * 0.515, 0, 0, 0.11, 0.22, 0.193);
      }
      break;
    case 'pops':
      spar(cream, 2.019);
      for (const k of sides)
        for (let i = 0; i < 2; i++) {
          const p = mount(k, 0.581 + 0.414 * i, 0.148);
          p.rotation.z = -k * 0.143;
          bar(p, cream, [0, -0.308, 0], [0, 0.172, 0], 0.055);
          const icing = (i === 0) === k < 0 ? pool : pop;
          box(p, icing, 0, 0.175, 0, 0.295, 0.424, 0.127);
          ball(p, icing, 0, 0.387, 0, 0.15, 0.139, 0.066);
          box(p, milk, 0, 0.065, 0, 0.296, 0.102, 0.131);
          box(p, milk, 0.062, 0.306, 0.069, 0.027, 0.197, 0.015);
        }
      break;
    case 'jets':
      spar(base, 2.036);
      for (const k of sides) {
        const p = mount(k, 0.992, 0.126);
        p.rotation.x = PI / 2;
        cone(p, C, 0, 0, 0, 0.17, 0.471, 0.227);
        cone(p, trim, 0, 0.198, 0, 0.228, 0.124, 0.261);
        cyl(p, navy, 0, 0.273, 0, 0.202, 0.051);
        cyl(p, 0xff5e1b, 0, 0.31, 0, 0.158, 0.047);
        cyl(p, cream, 0, 0.342, 0, 0.087, 0.041);
        cone(p, base, 0, -0.388, 0, 0.032, 0.334, 0.174);
      }
      break;
    case 'bowling':
      spar(navy, 2.405);
      for (const k of sides)
        for (let i = 0; i < 2; i++) {
          const p = mount(k, 0.634 + i * 0.365, 0);
          p.rotation.z = k * (0.104 - i * 0.269);
          ball(p, milk, 0, 0.17, 0, 0.148, 0.198, 0.132);
          cyl(p, milk, 0, 0.371, 0, 0.074, 0.191);
          for (const y of [0.337, 0.417]) cyl(p, pop, 0, y, 0, 0.083, 0.046);
          bead(p, milk, 0, 0.512, 0, 0.096, 0.113, 0.096);
        }
      ball(g, grape, 0, 0.107, 0.015, 0.248);
      orbit(3, (x, y) => bead(g, navy, 0.075 * x, 0.138 + 0.075 * y, 0.244, 0.038));
      break;
    case 'bone':
      cyl(g, milk, 0, 0, 0, 0.128, 1.974).rotation.z = PI / 2;
      for (const k of sides)
        for (const j of sides) ball(g, milk, k * 1.001, j * 0.113, 0, 0.212, 0.174, 0.163);
      break;
    case 'rainbow':
      spar(grape, 1.931);
      for (const k of sides) {
        for (const [i, c] of [pop, gold, leaf, pool, grape].entries()) {
          const arc = part(
            g,
            new T.TorusGeometry(0.454 - i * 0.058, 0.034, 5, 16, PI),
            c,
            k * 0.725,
            0.063,
            0,
          );
          arc.scale.y = 1.137;
        }
        for (const x of [0.276, 1.167]) {
          bead(g, milk, k * x, 0.038, 0.015, 0.163, 0.138, 0.117);
          bead(g, milk, k * x - k * 0.089, 0.096, 0.011, 0.095, 0.111, 0.096);
        }
      }
      break;
    case 'corn':
      spar(leaf);
      cyl(g, 0xff9911, 0, 0.027, 0, 0.184, 1.878).rotation.z = PI / 2;
      for (let i = -6; i <= 6; i++)
        for (let j = -1; j <= 1; j++)
          bead(
            g,
            (i + j) % 4 ? gold : cream,
            i * 0.132,
            0.031 + j * 0.119,
            0.161 - 0.049 * j * j,
            0.077,
            0.087,
            0.063,
          );
      for (const k of sides) {
        ball(g, leaf, k * 0.998, -0.025, 0.043, 0.263, 0.126, 0.132).rotation.z = k * 0.398;
        ball(g, 0x57b448, k * 0.79, -0.113, 0.103, 0.39, 0.095, 0.106).rotation.z = k * 0.19;
      }
      break;
  }
}

// Small passengers and oversized groceries all face the direction of travel.
function cargoStyle(g, id, C, trim) {
  const eyes = (y, z, x = 0.106, r = 0.04) => {
    for (const k of sides) {
      ball(g, navy, k * x, y, z, r, r * 1.31, r);
      bead(g, milk, k * x + 0.009, y + r * 0.493, z - r * 0.814, r * 0.357);
    }
  };
  const smile = (y, z, w = 0.075) => {
    part(g, new T.TorusGeometry(w, 0.012, 6, 10, PI), navy, 0, y, z).rotation.z = PI;
  };
  const stalk = (x, y, z, c, s = 1) => {
    const a = group(g, x, y, z);
    a.scale.setScalar(s);
    orbit(
      6,
      (u, v, t) => (bead(a, c, u * 0.066, v * 0.066, 0, 0.051, 0.037, 0.041).rotation.z = t),
    );
    bead(a, gold, 0, 0, -0.041, 0.053);
  };
  switch (id) {
    case 'duck':
      ball(g, 0xffc30c, 0, -0.106, 0, 0.323, 0.247, 0.346);
      ball(g, 0xffd213, 0, 0.148, -0.075, 0.223, 0.216, 0.215);
      for (const k of sides)
        ball(g, gold, k * 0.246, -0.092, 0.035, 0.109, 0.147, 0.219).rotation.x = -0.28;
      eyes(0.181, -0.254, 0.116, 0.036);
      ball(g, 0xff6c05, 0, 0.083, -0.294, 0.153, 0.059, 0.116);
      ball(g, 0xff9121, 0, 0.111, -0.296, 0.176, 0.056, 0.128);
      break;
    case 'burger':
      for (let i = 0; i < 3; i++) {
        cyl(g, cocoa, 0, -0.161 + i * 0.123, 0, 0.312, 0.086);
        box(g, gold, 0, -0.112 + i * 0.123, 0, 0.516, 0.034, 0.516).rotation.y = 0.312 + i * 0.762;
      }
      cyl(g, pop, 0, 0.157, 0, 0.293, 0.053);
      orbit(
        8,
        (x, z, a, i) =>
          (bead(g, leaf, x * 0.232, 0.181, z * 0.232, 0.118, 0.04, 0.137).rotation.y = -a),
      );
      ball(g, 0xe78b32, 0, -0.236, 0, 0.332, 0.127, 0.325);
      ball(g, 0xffa644, 0, 0.221, 0, 0.332, 0.145, 0.333);
      orbit(
        9,
        (x, z, a, i) =>
          (bead(g, milk, x * 0.191, 0.329, z * 0.191, 0.016, 0.019, 0.036).rotation.y = a),
      );
      break;
    case 'alien':
      ball(g, leaf, 0, 0.089, 0, 0.293, 0.258, 0.272);
      ball(g, grape, 0, -0.204, 0, 0.26, 0.198, 0.223);
      ring(g, pool, 0, -0.12, 0, 0.206, 0.041).rotation.x = PI / 2;
      for (const k of sides) {
        ball(g, navy, k * 0.13, 0.091, -0.227, 0.078, 0.122, 0.04).rotation.z = -k * 0.43;
        bead(g, milk, k * 0.118, 0.131, -0.26, 0.024);
        bar(g, leaf, [k * 0.136, 0.287, 0], [k * 0.211, 0.416, 0], 0.022);
        bead(g, pool, k * 0.211, 0.416, 0, 0.052);
      }
      smile(-0.017, -0.242, 0.056);
      break;
    case 'fries':
      for (let j = -1; j <= 1; j++)
        for (let i = -2; i <= 2; i++) {
          const h = 0.423 + sin(j + i * 2) * 0.08;
          box(
            g,
            j % 2 ? gold : 0xffd24d,
            i * 0.119,
            h * 0.5 - 0.083,
            j * 0.107,
            0.082,
            h,
            0.092,
          ).rotation.z = -i * 0.103;
        }
      box(g, pop, 0, -0.114, 0, 0.612, 0.434, 0.376);
      box(g, 0xdd193b, 0, -0.069, -0.193, 0.605, 0.221, 0.031);
      cyl(g, gold, 0, -0.069, -0.215, 0.152, 0.029).rotation.x = PI / 2;
      eyes(-0.04, -0.233, 0.063, 0.026);
      smile(-0.081, -0.234, 0.057);
      break;
    case 'frog':
      ball(g, 0x47bd59, 0, -0.071, 0, 0.313, 0.272, 0.254);
      ball(g, cream, 0, -0.116, -0.161, 0.243, 0.164, 0.086);
      for (const k of sides) {
        ball(g, 0x47bd59, k * 0.146, 0.123, -0.062, 0.147);
        ball(g, milk, k * 0.146, 0.126, -0.117, 0.115);
        bead(g, leaf, k * 0.228, -0.148, -0.191, 0.098, 0.079, 0.097);
      }
      eyes(0.133, -0.217, 0.146, 0.056);
      smile(0.012, -0.256, 0.078);
      cyl(g, gold, 0, 0.248, 0, 0.135, 0.088);
      for (let i = -1; i <= 1; i++)
        cone(g, gold, i * 0.093, 0.344, 0, 0.057, 0.13).rotation.z = -i * 0.32;
      bead(g, pop, 0, 0.283, -0.117, 0.037);
      break;
    case 'tissue':
      for (let i = -1; i <= 1; i++) {
        const y = i ? -0.123 : 0.146,
          x = i * 0.191,
          z = i === 0 ? 0.05 : 0;
        cyl(g, milk, x, y, z, 0.189, 0.277);
        cyl(g, 0x8b5a3b, x, y + 0.144, z, 0.072, 0.021);
        cyl(g, cocoa, x, y + 0.155, z, 0.058, 0.011);
      }
      box(g, 0xe7ebff, 0.091, 0.024, -0.143, 0.203, 0.474, 0.023).rotation.z = 0.085;
      break;
    case 'cone':
      cone(g, 0xe88f26, 0, -0.165, 0, 0.124, 0.385, 0.233);
      for (let i = 0; i < 3; i++) {
        const r = 0.172 + 0.027 * i;
        cone(g, cream, 0, -0.214 + 0.091 * i, 0, r, 0.028, r + 0.008);
        ball(
          g,
          [blush, milk, 0xff8ebc][i],
          0,
          0.061 + 0.111 * i,
          0,
          0.264 - i * 0.061,
          0.128,
          0.264 - i * 0.061,
        );
      }
      cone(g, milk, 0, 0.389, 0, 0.101, 0.168).rotation.z = 0.316;
      break;
    case 'gnome':
      ball(g, 0x306ae9, 0, -0.194, 0, 0.236, 0.208, 0.221);
      ball(g, 0xffb184, 0, 0.007, -0.018, 0.195, 0.2, 0.189);
      ball(g, milk, 0, -0.083, -0.088, 0.231, 0.211, 0.176);
      cone(g, pop, 0, 0.273, 0, 0.261, 0.448).rotation.z = -0.127;
      cyl(g, 0xbb082c, 0, 0.089, 0, 0.25, 0.065);
      for (const k of sides) bead(g, 0xffb184, k * 0.226, -0.121, -0.049, 0.078);
      ball(g, 0xff9a6c, 0, 0.025, -0.23, 0.108, 0.093, 0.086);
      break;
    case 'pumpkin':
      orbit(10, (x, z, a, i) =>
        ball(g, i % 2 ? 0xff7517 : 0xff9215, x * 0.183, -0.017, z * 0.183, 0.147, 0.277, 0.143),
      );
      cyl(g, 0x61762b, 0, 0.294, 0, 0.058, 0.191).rotation.z = -0.212;
      for (const k of sides) cone(g, navy, k * 0.114, 0.025, -0.281, 0.071, 0.143).scale.z = 0.4;
      ball(g, navy, 0, -0.106, -0.292, 0.196, 0.059, 0.031);
      for (const k of sides)
        box(g, 0xff8917, k * 0.073, -0.105 + k * 0.031, -0.317, 0.05, 0.05, 0.018);
      break;
    case 'bouquet':
      cone(g, 0xfca3b5, 0, -0.086, 0, 0.101, 0.443, 0.247);
      cyl(g, pop, 0, -0.079, 0, 0.191, 0.068);
      for (let i = -1; i <= 1; i++) {
        for (const j of sides) {
          const x = i * 0.214 + j * 0.028,
            y = 0.189 + j * 0.097,
            z = j * 0.103;
          bar(g, leaf, [0, -0.041, 0], [x, y, z], 0.021);
          stalk(x, y, z, [0xff5967, grape, milk][i + 1], 1.143);
        }
      }
      break;
    case 'robot':
      box(g, silver, 0, -0.167, 0, 0.374, 0.334, 0.379);
      box(g, C, 0, 0.113, 0, 0.548, 0.336, 0.45);
      box(g, navy, 0, 0.119, -0.221, 0.476, 0.251, 0.044);
      bar(g, silver, [0, 0.274, 0], [0.077, 0.422, 0], 0.023);
      bead(g, pop, 0.077, 0.422, 0, 0.061);
      for (const k of sides) {
        box(g, trim, k * 0.114, 0.131, -0.249, 0.079, 0.112, 0.031);
        cyl(g, gold, k * 0.284, 0.111, 0, 0.078, 0.069).rotation.z = PI / 2;
      }
      break;
    case 'plunger':
      cyl(g, 0xd89a54, 0, 0.096, 0, 0.042, 0.622);
      cone(g, pop, 0, 0.279, 0, 0.084, 0.182, 0.227);
      cyl(g, 0xbb1831, 0, 0.371, 0, 0.26, 0.057);
      cyl(g, 0x772132, 0, 0.407, 0, 0.218, 0.026);
      cyl(g, pool, 0, -0.181, 0, 0.178, 0.243);
      ring(g, milk, 0, -0.047, 0, 0.161, 0.024).rotation.x = PI / 2;
      break;
    case 'egg':
      ball(g, milk, 0, -0.011, 0, 0.245, 0.355, 0.236);
      for (const k of sides) bead(g, blush, k * 0.154, -0.002, -0.181, 0.049, 0.033, 0.02);
      eyes(0.048, -0.21);
      smile(-0.024, -0.239, 0.061);
      ball(g, 0xff8b23, 0, 0.263, 0, 0.103, 0.126, 0.099);
      bead(g, gold, 0, 0.365, -0.077, 0.113, 0.106, 0.117);
      bead(g, 0xff5017, 0, 0.331, -0.181, 0.062, 0.025, 0.047);
      for (const k of sides) bead(g, navy, k * 0.051, 0.388, -0.177, 0.016);
      break;
    case 'shroom':
      cone(g, cream, 0, -0.107, 0, 0.199, 0.337, 0.151);
      ball(g, pop, 0, 0.141, 0, 0.336, 0.218, 0.323);
      orbit(6, (x, z) => bead(g, milk, x * 0.281, 0.176, z * 0.263, 0.061, 0.078, 0.076));
      bead(g, milk, 0, 0.333, 0, 0.116, 0.035, 0.124);
      eyes(-0.083, -0.159, 0.081, 0.038);
      break;
    case 'pineapple':
      ball(g, gold, 0, -0.054, 0, 0.256, 0.316, 0.25);
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++)
          box(
            g,
            cream,
            i * 0.136,
            -0.029 + j * 0.118,
            -0.248 + i * i * 0.041 + j * j * 0.019,
            0.057,
            0.057,
            0.032,
          ).rotation.z = 0.785;
      orbit(6, (x, z, a, i) => {
        const p = group(g);
        p.rotation.y = -a;
        cone(p, i % 2 ? leaf : 0x308442, 0.106, 0.301, 0, 0.069, 0.367).rotation.z = -0.636;
      });
      cone(g, leaf, 0, 0.357, 0, 0.084, 0.32);
      break;
    case 'tea':
      cone(g, 0xf7c888, 0, -0.047, 0, 0.178, 0.459, 0.217);
      cyl(g, milk, 0, 0.188, 0, 0.247, 0.062);
      cyl(g, blush, 0, 0.227, 0, 0.211, 0.024);
      cyl(g, 0x4b2838, 0.046, 0.318, 0, 0.041, 0.338).rotation.z = -0.32;
      orbit(11, (x, z, a, i) =>
        bead(g, cocoa, x * 0.176, -0.183 + 0.049 * (i % 2), z * 0.176, 0.045),
      );
      eyes(0.048, -0.183, 0.096);
      smile(0.009, -0.212, 0.059);
      break;
    case 'pig':
      ball(g, blush, 0, -0.006, 0, 0.308, 0.256, 0.278);
      for (const k of sides)
        cone(g, blush, k * 0.171, 0.203, 0, 0.122, 0.219).rotation.z = -k * 0.331;
      ball(g, 0xf74a84, 0, -0.026, -0.267, 0.131, 0.087, 0.067);
      for (const k of sides) bead(g, 0x732342, k * 0.044, -0.022, -0.327, 0.019, 0.026, 0.017);
      eyes(0.073, -0.246, 0.132, 0.036);
      cyl(g, gold, 0, 0.283, 0, 0.131, 0.047).rotation.x = PI / 2;
      cyl(g, cream, 0, 0.283, -0.026, 0.093, 0.018).rotation.x = PI / 2;
      break;
    case 'cactus':
      cone(g, 0xcd6a3d, 0, -0.179, 0, 0.133, 0.271, 0.193);
      cyl(g, 0xff9452, 0, -0.053, 0, 0.214, 0.064);
      cyl(g, 0x3baf60, 0, 0.118, 0, 0.112, 0.342);
      ball(g, 0x3baf60, 0, 0.287, 0, 0.112);
      for (const k of sides) {
        const y = 0.082 + 0.037 * k;
        bar(g, 0x3baf60, [0, y, 0], [k * 0.217, y, 0], 0.064);
        bead(g, 0x3baf60, k * 0.217, y, 0, 0.064);
        bar(g, 0x3baf60, [k * 0.217, y, 0], [k * 0.217, y + 0.123, 0], 0.064);
        bead(g, 0x3baf60, k * 0.217, y + 0.123, 0, 0.064);
      }
      stalk(0.103, 0.357, -0.041, 0xff316a, 0.712);
      eyes(0.221, -0.101, 0.053, 0.024);
      smile(0.161, -0.113, 0.037);
      break;
    case 'cake':
      for (let i = 0; i <= 1; i++) {
        cyl(g, i ? blush : cream, 0, i * 0.196 - 0.107, 0, 0.307 - i * 0.094, 0.197);
        cyl(g, milk, 0, i * 0.196 - 0.036, 0, 0.315 - i * 0.094, 0.071);
        orbit(8, (x, z, a, j) =>
          bead(
            g,
            j % 2 ? pop : milk,
            x * (0.27 - i * 0.092),
            i * 0.196,
            z * (0.27 - i * 0.092),
            0.046,
          ),
        );
      }
      cyl(g, pool, 0, 0.274, 0, 0.038, 0.19);
      bead(g, gold, 0, 0.414, 0, 0.047, 0.096, 0.046);
      break;
    case 'octopus':
      ball(g, grape, 0, 0.059, 0, 0.265, 0.272, 0.259);
      orbit(8, (x, z, a, i) => {
        bar(g, grape, [0, -0.136, 0], [x * 0.276, -0.169, z * 0.272], 0.078);
        bead(g, grape, x * 0.276, -0.145, z * 0.272, 0.077, 0.078, 0.077);
      });
      eyes(0.063, -0.233, 0.122, 0.049);
      ring(g, blush, 0, -0.026, -0.249, 0.049, 0.019);
      break;
    case 'bomb':
      ball(g, navy, 0, -0.047, 0, 0.281);
      cyl(g, silver, 0, 0.246, 0, 0.094, 0.099);
      bar(g, cocoa, [0, 0.281, 0], [0.169, 0.372, 0], 0.028);
      orbit(
        6,
        (x, y, a) =>
          (box(g, gold, 0.169 + x * 0.075, 0.372 + y * 0.075, 0, 0.097, 0.023, 0.03).rotation.z =
            a),
      );
      bead(g, pop, 0.169, 0.372, 0, 0.066);
      bead(g, silver, 0.131, 0.051, -0.211, 0.044, 0.079, 0.021).rotation.z = 0.313;
      break;
    case 'poop':
      for (let i = 0; i <= 2; i++)
        ball(
          g,
          0x915032,
          0.019 * cos(i * 3),
          i * 0.147 - 0.133,
          0,
          0.33 - 0.07 * i,
          0.145 - i * 0.011,
          0.292 - 0.065 * i,
        );
      cone(g, 0x915032, 0, 0.286, 0, 0.114, 0.207).rotation.z = -0.433;
      for (let k of sides) ball(g, milk, k * 0.103, 0.037, -0.216, 0.075, 0.096, 0.045);
      eyes(0.032, -0.255, 0.104, 0.034);
      smile(-0.092, -0.304, 0.072);
      break;
    case 'gold':
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 3 - j; i++) {
          const x = (i - 1 + j * 0.5) * 0.221,
            y = -0.134 + j * 0.141;
          box(g, 0xf6a509, x, y, 0, 0.21, 0.134, 0.498);
          box(g, cream, x, y + 0.043, 0, 0.179, 0.053, 0.474);
        }
      break;
    case 'fish':
      ball(g, 0xff7731, 0, 0.013, 0, 0.241, 0.241, 0.343);
      for (const k of sides) {
        ball(g, 0xffac33, k * 0.235, -0.011, 0.056, 0.123, 0.051, 0.114).rotation.z = k * 0.29;
        bead(g, 0xff5921, 0, k * 0.091, 0.307, 0.067, 0.145, 0.109).rotation.x = k * 0.554;
        ball(g, milk, k * 0.132, 0.084, -0.236, 0.089);
      }
      cone(g, 0xe22d10, 0, 0.216, 0.043, 0.117, 0.229).rotation.x = 0.39;
      eyes(0.093, -0.309, 0.135, 0.037);
      ring(g, blush, 0, -0.044, -0.341, 0.061, 0.028);
      break;
  }
}
