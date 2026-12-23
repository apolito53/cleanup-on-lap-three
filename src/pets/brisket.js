import * as T from 'three';
import { group, bake, part, ball, bead, box, PI, sin, abs, clamp } from '../shapes.js';
import { lock, bandana, glassEye, snoot } from './fur.js';

const tan = 0xd59c61,
  ruff = 0xffedcf,
  caramel = 0xeabe80,
  sable = 0x76503d;
const charcoal = 0x392f32,
  dark = 0x231924,
  mask = 0x51413d;
function chest(coat) {
  ball(coat, sable, 0, 0, 0, 0.291, 0.244, 0.276);
  ball(coat, tan, 0, 0.209, -0.08, 0.352, 0.372, 0.31);
  ball(coat, 0x896555, 0, 0.231, 0.082, 0.268, 0.334, 0.172);
  ball(coat, ruff, 0, 0.269, -0.297, 0.23, 0.266, 0.138);
  for (let k of [-1, 1]) {
    lock(
      coat,
      caramel,
      [k * 0.207, 0.44, -0.274],
      [k * 0.317, 0.326, -0.16],
      [k * 0.236, 0.106, -0.172],
      0.114,
      0.119,
    );
    lock(
      coat,
      ruff,
      [k * 0.126, 0.412, -0.309],
      [k * 0.147, 0.243, -0.363],
      [k * 0.048, 0.068, -0.363],
      0.087,
      0.072,
    );
    lock(
      coat,
      sable,
      [k * 0.036, 0.435, 0.164],
      [k * 0.198, 0.273, 0.24],
      [k * 0.178, 0.048, 0.128],
      0.088,
      0.054,
    );
    lock(
      coat,
      0x685040,
      [0, 0.434, 0.166],
      [k * 0.022, 0.284, 0.251],
      [k * 0.096, 0.132, 0.202],
      0.053,
      0.037,
    );
  }
  // Silver bone tag
  part(coat, new T.TorusGeometry(0.047, 0.009, 5, 13), 0xfff8ee, 0, 0.365, -0.448);
  box(coat, 0xcceaff, 0, 0.288, -0.455, 0.186, 0.068, 0.018);
  for (let x of [-0.092, 0.092])
    for (let y of [-0.032, 0.032]) bead(coat, 0xe2f7ff, x, 0.288 + y, -0.455, 0.039, 0.039, 0.014);
}
function plume(hip) {
  const tail = group(hip, 0, 0.026, 0.182);
  const shape = group(tail);
  shape.rotation.y = -PI / 2;
  lock(shape, sable, [0, 0, 0], [0.386, 0.022, 0], [0.538, 0.431, 0], 0.106, 0.11);
  lock(shape, tan, [0.168, 0.094, 0], [0.664, 0.122, 0], [0.414, 0.637, 0], 0.137, 0.143);
  lock(shape, caramel, [0.467, 0.289, 0], [0.664, 0.693, 0], [0.13, 0.626, 0], 0.177, 0.164);
  for (let k of [-1, 1]) {
    lock(
      shape,
      0xffe3ad,
      [0.523, 0.21, k * 0.015],
      [0.546, 0.651, k * 0.256],
      [0.114, 0.488, k * 0.29],
      0.122,
      0.101,
    );
    lock(
      shape,
      ruff,
      [0.48, 0.281, k * 0.063],
      [0.604, 0.766, k * 0.165],
      [0.042, 0.521, k * 0.132],
      0.12,
      0.104,
    );
    lock(
      shape,
      0xffefd0,
      [0.409, 0.273, k * 0.101],
      [0.516, 0.546, k * 0.226],
      [0.226, 0.412, k * 0.313],
      0.089,
      0.073,
    );
  }
  lock(shape, ruff, [0.545, 0.35, 0], [0.528, 0.892, 0], [0.137, 0.676, 0.053], 0.118, 0.145);
  return bake(tail);
}
function makeTongue(pivot) {
  const tongue = group(pivot, 0, -0.215, 0.551);
  // A spoon-shaped tip with an inset groove, hinged just inside the lower jaw.
  const geo = new T.SphereGeometry(1, 20, 16);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      f = (1 - p.getY(i)) * 0.5;
    const y = -0.291 * f + 0.043 * f * f + 0.044 * z - 0.016 * Math.exp(-x * x * 89) * z * z;
    p.setXYZ(i, 0.137 * x + 0.066 * f * f, y, 0.037 + 0.19 * f + 0.045 * z);
  }
  geo.computeVertexNormals();
  const partTongue = part(tongue, geo, 0xff8298, 0, 0, 0);
  const color = partTongue.geometry.attributes.color;
  for (let i = 0; i < p.count; i++) {
    const f = p.getY(i);
    const crease = 0.18 * Math.exp(-((p.getX(i) - 0.044 * f * f) ** 2) * 2233);
    const red = 0.65 + clamp(-f * 2, 0, 0.35) - crease;
    color.setXYZ(i, red, red * 0.196, red * 0.298);
  }
  return bake(tongue);
}
export function brisket(hip, coat) {
  chest(coat);
  const knot = bandana(hip, coat, 0x009c87, 0x74fae3, -1);
  const tail = plume(hip),
    head = group(hip),
    pivot = group(head);
  pivot.rotation.y = PI;
  const fur = group(pivot),
    eyes = [],
    ears = [];
  ball(fur, tan, 0, 0.05, 0, 0.498, 0.46, 0.438);
  ball(fur, caramel, 0, -0.078, 0.118, 0.476, 0.366, 0.353);
  ball(fur, sable, 0, 0.08, -0.165, 0.448, 0.398, 0.304);
  ball(fur, ruff, 0, -0.262, 0.006, 0.407, 0.238, 0.323);
  for (let k of [-1, 1]) {
    const ear = group(pivot, k * 0.346, 0.299, -0.053);
    // Silky triangular folds, swept out to the sides.
    lock(
      ear,
      sable,
      [-k * 0.08, 0.01, -0.023],
      [k * 0.334, 0.043, -0.076],
      [k * 0.272, -0.497, -0.019],
      0.174,
      0.192,
    );
    lock(
      ear,
      charcoal,
      [k * 0.037, -0.016, 0.068],
      [k * 0.251, -0.01, 0.143],
      [k * 0.212, -0.36, 0.137],
      0.112,
      0.077,
    );
    lock(
      ear,
      0xa67652,
      [-k * 0.04, 0.012, 0.084],
      [k * 0.28, 0.043, 0.176],
      [k * 0.309, -0.351, 0.12],
      0.103,
      0.062,
    );
    lock(
      ear,
      caramel,
      [-k * 0.061, 0.049, 0.057],
      [k * 0.14, 0.197, 0.137],
      [k * 0.405, -0.076, 0.031],
      0.071,
      0.104,
    );
    lock(
      ear,
      tan,
      [-k * 0.066, 0.025, -0.061],
      [k * 0.317, 0.177, -0.143],
      [k * 0.382, -0.194, -0.043],
      0.084,
      0.127,
    );
    lock(
      ear,
      mask,
      [k * 0.048, -0.014, -0.057],
      [k * 0.244, -0.013, -0.26],
      [k * 0.314, -0.389, -0.132],
      0.106,
      0.072,
    );
    ears.push({ k, ear: bake(ear) });
    lock(
      fur,
      caramel,
      [k * 0.057, 0.413, 0.126],
      [k * 0.254, 0.506, 0.114],
      [k * 0.457, 0.26, 0.029],
      0.084,
      0.089,
    );
    // Brindled guard hairs and white throat ruff.
    lock(
      fur,
      0x91694e,
      [k * 0.03, 0.414, -0.097],
      [k * 0.235, 0.386, -0.35],
      [k * 0.346, 0.12, -0.285],
      0.101,
      0.069,
    );
    lock(
      fur,
      mask,
      [k * 0.046, 0.27, -0.314],
      [k * 0.114, 0.129, -0.552],
      [k * 0.216, -0.149, -0.353],
      0.073,
      0.068,
    );
    lock(
      fur,
      0xb18459,
      [k * 0.312, 0.144, -0.163],
      [k * 0.513, 0.008, -0.136],
      [k * 0.404, -0.253, -0.172],
      0.109,
      0.114,
    );
    lock(
      fur,
      caramel,
      [k * 0.286, 0.035, 0.19],
      [k * 0.508, -0.147, 0.21],
      [k * 0.37, -0.332, 0.091],
      0.103,
      0.112,
    );
    lock(
      fur,
      ruff,
      [k * 0.216, -0.265, 0.172],
      [k * 0.38, -0.391, 0.04],
      [k * 0.291, -0.453, -0.087],
      0.102,
      0.145,
    );
    lock(
      fur,
      0xffd79b,
      [k * 0.273, -0.098, 0.233],
      [k * 0.47, -0.182, 0.119],
      [k * 0.444, -0.335, 0.012],
      0.072,
      0.12,
    );
    lock(
      fur,
      0x996853,
      [k * 0.276, 0.012, 0.352],
      [k * 0.364, 0.023, 0.343],
      [k * 0.454, -0.088, 0.234],
      0.031,
      0.034,
    );
    lock(
      fur,
      0xb58760,
      [k * 0.304, -0.052, 0.334],
      [k * 0.359, -0.014, 0.332],
      [k * 0.44, -0.15, 0.22],
      0.03,
      0.033,
    );
    // Dark eye liner and the fine black centre marking between the brows.
    ball(fur, sable, k * 0.212, 0.051, 0.358, 0.185, 0.171, 0.083).rotation.z = k * 0.21;
    ball(fur, charcoal, k * 0.21, 0.047, 0.391, 0.145, 0.133, 0.065);
    lock(
      fur,
      charcoal,
      [k * 0.197, 0.042, 0.427],
      [k * 0.327, 0.072, 0.433],
      [k * 0.406, 0.121, 0.309],
      0.028,
      0.029,
    );
    eyes.push(glassEye(pivot, k, 0.205, 0.065, 0.403, 0x995534));
    lock(
      fur,
      0x855a46,
      [k * 0.031, 0.028, 0.443],
      [k * 0.148, 0.224, 0.421],
      [k * 0.095, 0.329, 0.351],
      0.042,
      0.036,
    );
    lock(
      fur,
      caramel,
      [k * 0.134, 0.186, 0.424],
      [k * 0.224, 0.314, 0.385],
      [k * 0.389, 0.214, 0.22],
      0.057,
      0.043,
    );
  }
  lock(fur, sable, [0, 0.008, 0.44], [-0.012, 0.146, 0.454], [0.009, 0.351, 0.344], 0.029, 0.031);
  ball(fur, mask, 0, -0.042, 0.422, 0.148, 0.158, 0.078);
  ball(fur, charcoal, 0, -0.258, 0.366, 0.275, 0.18, 0.209);
  ball(fur, dark, 0, -0.241, 0.438, 0.265, 0.162, 0.184);
  ball(fur, 0x652338, 0, -0.289, 0.487, 0.198, 0.094, 0.156);
  for (let k of [-1, 1]) {
    lock(
      fur,
      dark,
      [0, -0.269, 0.531],
      [k * 0.279, -0.247, 0.492],
      [k * 0.34, -0.086, 0.324],
      0.077,
      0.087,
    );
    bead(fur, ruff, k * 0.167, -0.26, 0.552, 0.022, 0.034, 0.034).rotation.z = -k * 0.43;
    ball(fur, mask, k * 0.102, -0.13, 0.467, 0.173, 0.126, 0.141).rotation.z = k * 0.278;
    for (let i = 0; i < 3; i++)
      bead(fur, dark, k * (0.132 + 0.032 * i), -0.145 - 0.026 * (i % 2), 0.607 - 0.009 * i, 0.0085);
  }
  ball(fur, charcoal, 0, -0.073, 0.502, 0.176, 0.138, 0.129);
  snoot(fur, -0.074, 0.611, 0.907);
  bake(fur);
  const tongue = makeTongue(pivot);
  return {
    head,
    sleeve: tan,
    paw: 0xe5bf8d,
    fur: 0xae805b,
    animate(t, speed, tilt, lift) {
      head.position.y += 0.154 + 0.013 * sin(t * 7.9);
      head.rotation.z += -0.045 + 0.056 * sin(t * 3.15) - 0.12 * tilt;
      head.rotation.x += 0.095 + 0.082 * tilt;
      const blink = clamp((abs(((t + 3) % 3.42) - 1.71) - 0.014) * 14, 0.08, 1);
      for (const eye of eyes) eye.scale.y = blink * (0.915 + 0.055 * sin(t * 4));
      for (const { k, ear } of ears) {
        ear.rotation.z =
          k *
          (0.046 + speed * (0.34 + 0.13 * sin(t * 19 + k)) + 0.42 * lift + 0.038 * sin(t * 5 + k));
        ear.rotation.x = speed * (0.46 + 0.173 * sin(t * 15 + k)) + 0.35 * lift;
      }
      knot.rotation.z = -0.1 * sin(7 * t) - 0.32 * speed;
      knot.rotation.x = 0.19 * sin(15 * t) * speed;
      tongue.rotation.x = 0.15 * sin(t * 10.3) + speed * 0.29 * sin(t * 23);
      tongue.rotation.z = -0.23 + 0.1 * sin(7 * t) - speed * 0.24;
      tail.rotation.y = 0.87 + 0.49 * sin(t * 7.9);
      tail.rotation.x = -0.098 + 0.114 * sin(t * 9.9) + 0.21 * speed;
    },
  };
}
