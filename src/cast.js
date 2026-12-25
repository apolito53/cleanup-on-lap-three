import * as T from 'three';
import {
  colors,
  ink,
  rubber,
  milk,
  steel,
  sin,
  PI,
  abs,
  max,
  min,
  clamp,
  mix,
  vec,
  group,
  part,
  ball,
  bead,
  box,
  cyl,
  cone,
  link,
  bar,
  bake,
} from './shapes.js';
import { gravy } from './pets/gravy.js';
import { brisket } from './pets/brisket.js';
import { maxwell, remi } from './pets/cats.js';
import { buddy } from './pets/buddy.js';
import { moose, pepper, gaara, theo, milo, potato, beavis, leena, olive } from './pets/felines.js';
import { steve } from './steve.js';
import { mira } from './pets/mira.js';
export * from './shapes.js';

const drivers = {
  gravy,
  brisket,
  maxwell,
  remi,
  moose,
  mira,
  pepper,
  gaara,
  theo,
  milo,
  buddy,
  potato,
  beavis,
  leena,
  olive,
  steve,
};
// Only the paint depends on the grid slot. Share the baked geometry across
// the gallery, the race and every rematch, independently of the pet riding it.
const frames = new Map();
export function cartTemplate(id) {
  const C = colors[id % colors.length];
  if (frames.has(C)) return frames.get(C);
  const frame = group(),
    red = 0xe92724;
  box(frame, ink, 0, 0.29, 0.15, 1.16, 0.12, 2.12);
  box(frame, steel, 0, 0.37, 0.18, 1.12, 0.058, 2.06);
  box(frame, rubber, 0, 0.42, 0.85, 1.27, 0.05, 0.66);
  for (let i = 0; i <= 9; i++)
    bar(frame, steel, [-0.52 + i * 0.116, 0.52, -1.04], [-0.52 + i * 0.116, 0.52, 0.39], 0.017);
  for (let k of [-1, 1]) {
    bar(frame, steel, [k * 0.57, 0.25, 0.88], [k * 0.65, 1.4, 0.53], 0.049);
    bar(frame, ink, [k * 0.49, 0.23, -0.79], [k * 0.49, 0.23, 0.86], 0.045);
    for (let i = 0; i <= 5; i++) {
      let f = i / 5,
        x = k * (0.52 + 0.1 * f),
        y = 0.53 + f * 0.73;
      bar(frame, steel, [x, y, -1.02 - 0.15 * f], [x, y, 0.41 + f * 0.11], i % 5 ? 0.015 : 0.035);
      bar(
        frame,
        i === 5 ? C : steel,
        [-abs(x), y, k < 0 ? -1.02 - 0.15 * f : 0.41 + f * 0.11],
        [abs(x), y, k < 0 ? -1.02 - 0.15 * f : 0.41 + f * 0.11],
        i % 5 ? 0.014 : 0.034,
      );
    }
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
    box(frame, red, k * 0.595, 1.225, -1.14, 0.13, 0.098, 0.15);
    for (let z of [-0.82, 0.83]) {
      box(frame, steel, k * 0.535, 0.23, z, 0.18, 0.21, 0.12);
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
      [0.58, 0.19, 0.079, steel],
      [0.75, 0.21, 0.15, steel],
      [0.84, 0.172, 0.05, ink],
      [0.87, 0.123, 0.045, 0xff4d12],
      [0.9, 0.076, 0.02, 0xffcc45],
    ]) {
      cyl(frame, c, k * 0.732, 0.46, z, R, L).rotation.x = PI / 2;
    }
    for (let i = 0; i < 5; i++)
      box(frame, i % 2 ? milk : ink, k * 0.916, 0.46, 0.035 + i * 0.09, 0.015, 0.115, 0.086);
  }
  bar(frame, red, [-0.77, 1.4, 0.54], [0.77, 1.4, 0.54], 0.068);
  box(frame, C, 0, 0.93, -1.13, 0.64, 0.34, 0.084);
  for (let k of [-1, 1])
    box(frame, milk, k * 0.09, 0.94, -1.19, 0.24, 0.072, 0.03).rotation.z = -k * 0.62;
  bake(frame);
  const mesh = frame.children[0].removeFromParent();
  frames.set(C, mesh);
  return mesh;
}
export function goose(parent) {
  const g = group(parent),
    body = group(g),
    wings = [];
  ball(body, milk, 0, 0, 0, 0.29, 0.3, 0.39);
  bar(body, milk, [0, 0.04, -0.19], [0, 0.54, -0.26], 0.125);
  ball(body, milk, 0, 0.54, -0.26, 0.21, 0.2, 0.24);
  for (let k of [-1, 1]) {
    ball(body, ink, k * 0.15, 0.57, -0.402, 0.043, 0.052, 0.041);
    bar(body, rubber, [k * 0.09, 0.61, -0.45], [k * 0.185, 0.68, -0.365], 0.026);
    ball(body, 0xff961f, k * 0.156, -0.23, -0.145, 0.14, 0.055, 0.18);
    let w = group(g, k * 0.2, 0.08, 0);
    ball(w, milk, 0.185 * k, 0.03, 0, 0.27, 0.09, 0.19);
    for (let j = 0; j < 4; j++)
      ball(
        w,
        j % 2 ? 0xfffdf4 : 0xe1e8f4,
        k * (0.38 - j * 0.033),
        0,
        -0.095 + 0.09 * j,
        0.27 - j * 0.012,
        0.056,
        0.075,
      ).rotation.y = k * 0.39;
    bake(w);
    wings.push(w);
  }
  ball(body, 0xff870d, 0, 0.515, -0.535, 0.135, 0.061, 0.169);
  ball(body, 0xff6506, 0, 0.424, -0.527, 0.12, 0.032, 0.143).rotation.x = -0.24;
  bake(body);
  return {
    g,
    wings,
    flap(t) {
      wings[0].rotation.z = -(0.5 + sin(t * 17) * 0.81);
      wings[1].rotation.z = -wings[0].rotation.z;
    },
  };
}
function face(parent, C) {
  const h = group(parent),
    gray = 0x747789,
    black = 0x272438;
  ball(h, gray, 0, 0.006, 0, 0.502, 0.432, 0.49);
  ball(h, milk, 0, -0.148, -0.248, 0.512, 0.247, 0.35);
  for (let k of [-1, 1]) {
    cone(h, milk, k * 0.435, -0.16, -0.265, 0.103, 0.306).rotation.z = -k * 1.12;
    ball(h, black, k * 0.245, -0.045, -0.398, 0.265, 0.173, 0.173).rotation.z = -k * 0.315;
    ball(h, milk, k * 0.196, -0.01, -0.542, 0.119, 0.146, 0.074);
    ball(h, 0x492536, k * 0.185, -0.014, -0.593, 0.081, 0.106, 0.039);
    ball(h, 0x131028, k * 0.186, -0.014, -0.612, 0.061, 0.089, 0.034);
    ball(h, 0xffffff, k * 0.183 + 0.023, 0.026, -0.645, 0.022);
    ball(h, black, k * 0.39, 0.351, 0.026, 0.13, 0.204, 0.12).rotation.z = -k * 0.55;
    ball(h, 0xf39c7c, k * 0.405, 0.384, -0.04, 0.077, 0.116, 0.068).rotation.z = -k * 0.55;
    cyl(h, ink, k * 0.505, -0.05, 0.035, 0.136, 0.097).rotation.z = PI * 0.5;
    cyl(h, C, k * 0.554, -0.05, 0.035, 0.092, 0.039).rotation.z = PI * 0.5;
  }
  ball(h, black, 0, -0.241, -0.538, 0.093, 0.076, 0.072);
  ball(h, 0xff7067, 0, -0.264, -0.585, 0.064, 0.043, 0.031);
  ball(h, milk, 0, -0.136, -0.559, 0.189, 0.091, 0.112);
  ball(h, rubber, 0, -0.091, -0.642, 0.087, 0.061, 0.06);
  // Riding helmet, broad stripe and rubber rim
  const cap = new T.SphereGeometry(0.565, 32, 16, 0, 2 * PI, 0, 1.5);
  part(h, cap, C, 0, 0.071, 0.018, 1, 0.84, 1);
  for (let a of [0, PI])
    part(
      h,
      new T.SphereGeometry(0.571, 5, 12, PI / 2 - 0.154 + a, 0.308, 0, 1.49),
      milk,
      0,
      0.071,
      0.018,
      1,
      0.84,
      1,
    );
  part(h, new T.TorusGeometry(0.546, 0.033, 7, 30), rubber, 0, 0.117, 0.018).rotation.x = PI / 2;
  ball(h, C, 0, 0.136, -0.404, 0.506, 0.058, 0.24);
  for (let i = 0; i < 3; i++)
    box(h, ink, (i - 1) * 0.099, 0.212, 0.558, 0.051, 0.067, 0.02).rotation.z = 0.35;
  return bake(h);
}
export function rig(parent, id = 0, pet) {
  const root = group(parent),
    body = group(root, 0, 0.35, 0),
    lean = group(body, 0, -0.35, 0),
    C = colors[id % colors.length];
  const frame = cartTemplate(id).clone();
  lean.add(frame);
  let hip = group(lean),
    coat = group(hip),
    animal = Object.hasOwn(drivers, pet) ? drivers[pet](hip, coat) : null,
    head = animal?.head ?? face(hip, C),
    sleeve = animal?.sleeve ?? C;
  if (!animal) {
    ball(coat, 0x373347, 0, 0, 0, 0.317, 0.23, 0.292);
    ball(coat, C, 0, 0.204, -0.092, 0.357, 0.35, 0.297);
    ball(coat, ink, 0, 0.419, -0.139, 0.312, 0.081, 0.248);
    for (let i = -2; i <= 2; i++)
      for (let j = 0; j < 2; j++)
        box(
          coat,
          (i + j) % 2 ? ink : milk,
          i * 0.079,
          0.188 + j * 0.072,
          0.207 - 0.009 * i * i,
          0.082,
          0.074,
          0.022,
        );
  }
  bake(coat);
  let limbs = [],
    tail = [],
    jets = [];
  for (let k of [-1, 1]) {
    let leg = cyl(lean, animal?.fur ?? 0x35354a, 0, 0, 0, 1, 1),
      shin = cyl(lean, animal?.fur ?? ink, 0, 0, 0, 1, 1);
    let knee = bead(lean, animal?.fur ?? 0x35354a, 0, 0, 0, 0.115),
      upper = cyl(lean, sleeve, 0, 0, 0, 1, 1),
      arm = cyl(lean, animal?.forearm?.(k) ?? sleeve, 0, 0, 0, 1, 1),
      elbow = ball(lean, sleeve, 0, 0, 0, 0.125),
      hand = group(lean);
    const paw = animal?.forepaw?.(k) ?? animal?.paw ?? rubber;
    ball(hand, paw, 0, 0, 0, 0.133, 0.135, 0.124);
    if (animal) {
      for (let j = -1; j <= 1; j++) bead(hand, paw, j * 0.072, 0.01, -0.088, 0.052, 0.085, 0.064);
    }
    if (animal?.toe && k < 0)
      for (const j of [-1, 0, 1])
        bead(hand, animal.toe, j * 0.072, -0.017, -0.129, 0.038, 0.04, 0.03);
    if (animal?.cuff) ball(hand, animal.cuff, 0, 0.061, 0.035, 0.135, 0.096, 0.113);
    bake(hand);
    let boot = group(lean, k * 0.257, 0.512, 0.879 + 0.032 * k);
    ball(boot, animal?.paw ?? ink, 0, 0.016, -0.025, 0.15, 0.104, 0.207);
    if (animal) {
      for (let j = -1; j <= 1; j++)
        bead(boot, animal.toe ?? animal.paw, j * 0.078, 0, -0.168, 0.058, 0.08, 0.076);
    } else box(boot, milk, 0, -0.045, -0.022, 0.24, 0.053, 0.335);
    if (animal?.cuff) ball(boot, animal.cuff, 0, 0.06, 0.017, 0.142, 0.09, 0.14);
    bake(boot);
    limbs.push({ k, boot, leg, shin, knee, upper, arm, elbow, hand });
    let fire = group(lean, k * 0.732, 0.46, 0.898);
    cone(fire, 0xff6b0e, 0, 0, 0.315, 0.139, 0.69).rotation.x = PI / 2;
    cone(fire, 0xffed83, 0, 0, 0.283, 0.109, 0.62).rotation.x = PI / 2;
    bake(fire);
    jets.push(fire);
  }
  if (!animal)
    for (let i = 0; i < 8; i++)
      tail.push(
        ball(
          lean,
          i < 7 && Math.floor(i / 1.47) % 2 == 0 ? 0x9090a0 : 0x282840,
          0,
          0,
          0,
          0.125 + 0.067 * sin(i * 0.447),
          0.129 + 0.062 * sin(i * 0.447),
          0.159,
        ),
      );
  const bird = goose(lean);
  bird.g.position.set(0, 0.858, -0.4);
  return { root, body, lean, frame, hip, head, limbs, tail, jets, bird, animal, pet };
}
// Normalized independent action phases. Preparation, weight shift, extension, snatch, recoil and recovery.
function beat(t, points) {
  for (let i = 1; i < points.length; i++) {
    const [at, a] = points[i - 1],
      [end, b] = points[i];
    if (t < end) {
      let x = clamp((t - at) / (end - at), 0, 1);
      return mix(a, b, x * x * (3 - 2 * x));
    }
  }
  return points[points.length - 1][1];
}
export const reachTime = 1.02,
  slamTime = 1.14;
export function pose(
  r,
  t,
  {
    turn = 0,
    bank = 0,
    launch = 0,
    reach = 2,
    side = 1,
    slam = 2,
    power = 0,
    speed = 0,
    air = 0,
    hop = 0,
    goosed = 0,
    jet = false,
    flail = 0,
    spill = 2,
    glance = 0,
  } = {},
) {
  let a = beat(reach, [
    [0, 0],
    [0.13, -0.206],
    [0.325, 1],
    [0.495, 0.98],
    [0.71, -0.28],
    [0.91, 0.064],
    [1.02, 0],
  ]);
  let b = beat(reach, [
    [0, 0],
    [0.166, -0.1],
    [0.36, 1],
    [0.473, 1],
    [0.625, 0.29],
    [0.8, 0],
  ]);
  let w = beat(slam, [
    [0, 0],
    [0.155, 1],
    [0.29, 0.8],
    [0.49, -0.41],
    [0.68, 0.133],
    [0.85, -0.065],
    [1.14, 0],
  ]);
  let lag = beat(slam, [
    [0, 0],
    [0.21, 1],
    [0.34, 0.89],
    [0.545, -0.35],
    [0.779, 0.096],
    [0.97, 0],
  ]);
  let headDelay = beat(reach, [
    [0, 0],
    [0.193, 0.21],
    [0.386, 1],
    [0.52, 1],
    [0.765, -0.24],
    [1.02, 0],
  ]);
  // On a hard stop the handle catches the hands first. The hips rotate over
  // the grip, shoes follow, and the knees absorb the return to the footboard.
  let lift = beat(spill, [
    [0, 0],
    [0.065, 0.05],
    [0.244, 1],
    [0.338, 0.99],
    [0.54, 0.52],
    [0.73, 0],
    [0.803, -0.095],
    [1.045, 0],
  ]);
  let bootKick = beat(spill, [
    [0, 0],
    [0.09, 0.012],
    [0.28, 0.82],
    [0.38, 1],
    [0.49, 0.88],
    [0.71, 0],
    [1.04, 0],
  ]);
  let over = Math.max(0, lift);
  let bounce = sin(t * 16) * speed * 0.013 + sin(t * 5) * 0.009;
  r.body.rotation.set(
    0.042 * power + launch - 0.091 * w,
    turn * -0.21,
    -bank * 0.13 - 0.051 * a * side,
  );
  r.body.position.y = 0.35 + min(0, bounce) - abs(bank) * 0.017 - 0.05 * hop;
  r.hip.position.set(
    turn * 0.112 + side * a * 0.217,
    0.962 - 0.055 * abs(turn) - 0.118 * hop - 0.075 * abs(a) + bounce - 0.085 * w,
    0.983 + 0.076 * power - 0.196 * w + 0.078 * air,
  );
  r.hip.rotation.set(
    -0.09 - 0.145 * speed - 0.49 * w + 0.16 * air,
    -side * a * 0.39 - turn * 0.146,
    -turn * 0.234 - side * a * 0.32 + flail * 0.246,
  );
  r.hip.position.y += 0.922 * lift;
  r.hip.position.z += 0.045 * over;
  r.hip.rotation.x = mix(r.hip.rotation.x, -1.595, over);
  let h = r.head;
  h.position.set(0, 0.784 - 0.057 * lag, -0.151 - 0.046 * lag);
  h.rotation.set(
    0.029 + 0.071 * speed + 0.056 * sin(t * 4) - lag * 0.32 - 0.09 * power,
    -turn * 0.25 - side * headDelay * 0.579 + 0.366 * flail,
    turn * 0.11 + 0.087 * headDelay * side - 0.213 * flail,
  );
  const peek = glance * (1 - over);
  if (r.animal) {
    // The shoulders lead the look back. Keep the paws anchored on the handle.
    r.hip.rotation.y += peek * 0.64;
    h.rotation.y += peek * 1.48;
    r.animal.animate(t, speed, abs(peek), max(air, over));
  }
  r.hip.updateMatrix();
  for (let { k, boot, leg, knee, shin, upper, elbow, arm, hand } of r.limbs) {
    boot.position.set(
      k * (0.257 + 0.163 * bootKick),
      0.512 + bootKick * (1.48 + 0.176 * k * sin(23 * spill)),
      0.879 + 0.032 * k + 0.62 * bootKick + 0.275 * sin(bootKick * PI),
    );
    boot.rotation.x = -1.03 * bootKick;
    boot.rotation.z = k * bootKick * 0.21;
    let F = boot.position,
      L = vec(k * 0.181, 0, 0).applyMatrix4(r.hip.matrix),
      K = knee.position.copy(F).lerp(L, 0.49);
    K.y -= 0.1 * over;
    K.z -= 0.125 + 0.082 * hop + 0.082 * abs(a) + 0.036 * w;
    K.x += 0.095 * k + 0.042 * turn;
    link(leg, L, K, 0.117);
    link(shin, K, F, 0.103);
    let S = vec(0.297 * k, 0.329, -0.115).applyMatrix4(r.hip.matrix),
      H = hand.position.set(k * 0.463, 1.421, 0.543);
    if (k === side) {
      H.x += b * k * 1.071;
      H.y += b * 0.031 + 0.29 * sin(max(0, b) * PI);
      H.z += 0.105 * b;
    }
    let E = elbow.position.copy(H).lerp(S, 0.47);
    E.x += k * (0.115 + max(0, w) * 0.109);
    E.y -= 0.137 + 0.05 * hop;
    E.z += 0.05 + 0.117 * w;
    link(upper, S, E, 0.12);
    link(arm, E, H, 0.109);
  }
  let p0 = vec(0.052, 0.031, 0.2).applyMatrix4(r.hip.matrix);
  r.tail.forEach((seg, i) => {
    const f = i / 7,
      delay = t - f * 0.17;
    const sway = -0.88 + 0.211 * sin(delay * 5.3) + turn * 0.539 + flail * 0.318 - side * a * 0.25;
    seg.position.set(
      p0.x + f * sway,
      p0.y + f * (0.256 + sin(delay * 4) * 0.129 + 0.32 * air) + 0.2 * f * f + 0.17 * w * f,
      p0.z + 0.54 * f - 0.34 * f ** 2,
    );
  });
  r.jets.forEach((j, i) => {
    j.visible = jet || speed > 0.36;
    j.scale.z = (jet ? 1.56 : 0.218) * (0.95 + 0.22 * sin(t * 51 + i));
  });
  r.bird.g.visible = goosed > 0;
  if (goosed) {
    r.bird.g.position.set(
      0,
      goosed > 1 ? 2.45 + 0.035 * sin(t * 18) : 0.875,
      goosed > 1 ? 0.67 : -0.39,
    );
    r.bird.g.rotation.y = goosed > 1 ? PI + 0.31 * sin(6 * t) : 0.35;
    r.bird.flap(t);
  }
}
