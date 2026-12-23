import * as T from 'three';
import { group, bake, part, ball, bead, cyl, PI, sin, cos, abs, max, clamp } from '../shapes.js';

import { lock, bandana, glassEye, snoot } from './fur.js';
const cream = 0xffedcf,
  milk = 0xfff6e3,
  honey = 0xe7c8a5,
  biscuit = 0x97847d;
const coal = 0x130f1a,
  cocoa = 0x5e4034,
  wool = 0x1c603e;

function sweater(g) {
  ball(g, 0x143a30, 0, 0, 0, 0.31, 0.23, 0.28);
  ball(g, wool, 0, 0.215, -0.084, 0.363, 0.38, 0.31);
  for (let [height, radius, thickness, color] of [
    [0.09, 0.338, 0.026, 0x154932],
    [0.13, 0.35, 0.018, cream],
    [0.167, 0.354, 0.014, cream],
    [0.389, 0.327, 0.036, 0x297653],
    [0.444, 0.312, 0.04, 0x1a4935],
    [0.476, 0.32, 0.04, 0x302536],
  ]) {
    part(
      g,
      new T.TorusGeometry(radius, thickness, 6, 28),
      color,
      0,
      height,
      -0.084,
      1,
      0.87,
      1,
    ).rotation.x = PI / 2;
  }
  for (let i = 0; i < 16; i++) {
    const a = (i * PI) / 8;
    for (let side of [-1, 1]) {
      const stitch = group(g, 0.362 * sin(a), 0.279, 0.307 * cos(a) - 0.084);
      stitch.rotation.y = a;
      bead(stitch, 0xe6ebce, side * 0.018, 0, 0, 0.013, 0.038, 0.009).rotation.z = -side * 0.55;
    }
  }
  part(g, new T.TorusGeometry(0.047, 0.01, 6, 12), 0xe1e9ee, 0, 0.413, -0.41);
  cyl(g, 0xffba2a, 0, 0.337, -0.415, 0.075, 0.025).rotation.x = PI / 2;
  bead(g, 0x4e3223, 0, 0.323, -0.434, 0.028, 0.021, 0.01);
  for (let i = -1; i <= 1; i++)
    bead(g, 0x4e3223, 0.024 * i, 0.349 + (1 - abs(i)) * 0.011, -0.434, 0.01, 0.014, 0.008);
}
function curl(hip) {
  const tail = group(hip, 0.02, 0.026, 0.15);
  const curl = group(tail);
  curl.rotation.y = -PI / 2;
  lock(curl, 0x9e8780, [0, 0, 0], [0.302, 0.007, 0], [0.41, 0.329, 0], 0.111, 0.115);
  lock(curl, honey, [0.18, 0.083, 0], [0.586, 0.328, 0], [0.169, 0.49, 0], 0.144, 0.125);
  lock(curl, milk, [0.424, 0.18, 0], [0.431, 0.596, 0], [0.083, 0.433, 0], 0.117, 0.126);
  for (let k of [-1, 1]) {
    lock(
      curl,
      cream,
      [0.382, 0.156, k * 0.018],
      [0.414, 0.508, k * 0.143],
      [0.064, 0.302, k * 0.095],
      0.114,
      0.081,
    );
  }
  return bake(tail);
}
export function gravy(hip, coat) {
  sweater(coat);
  const tail = curl(hip);
  const knot = bandana(hip, coat, 0xff5713, 0xffce52, 1);
  // Work in portrait coordinates. From the front the big tooth is on the right.
  const head = group(hip),
    pivot = group(head),
    fur = group(pivot);
  pivot.rotation.y = PI;
  const eyes = [],
    ears = [];
  ball(fur, cream, 0, 0.032, 0, 0.567, 0.503, 0.478);
  ball(fur, honey, 0, -0.198, 0.01, 0.504, 0.298, 0.418);
  for (let k of [-1, 1]) {
    // Drop ears pivot at the roots. Layer the short inner coat beneath the fringe.
    const ear = group(pivot, k * 0.458, 0.262, -0.061);
    ball(ear, biscuit, k * 0.082, -0.297, 0, 0.168, 0.297, 0.236).rotation.z = -0.125 * k;
    lock(
      ear,
      0x95807a,
      [-k * 0.022, -0.015, 0.125],
      [k * 0.255, -0.283, 0.215],
      [k * 0.072, -0.622, 0.085],
      0.144,
      0.123,
    );
    lock(
      ear,
      honey,
      [-k * 0.059, 0.059, 0.114],
      [k * 0.146, -0.128, 0.248],
      [k * 0.073, -0.492, 0.192],
      0.106,
      0.075,
    );
    lock(
      ear,
      cream,
      [-k * 0.101, 0.077, -0.022],
      [k * 0.263, -0.027, 0.072],
      [k * 0.286, -0.324, -0.049],
      0.097,
      0.184,
    );
    lock(
      ear,
      0x917e76,
      [0, 0, -0.122],
      [k * 0.279, -0.213, -0.206],
      [k * 0.149, -0.547, -0.217],
      0.133,
      0.119,
    );
    lock(
      ear,
      honey,
      [-k * 0.055, 0.031, -0.195],
      [k * 0.05, -0.318, -0.249],
      [k * 0.006, -0.623, -0.167],
      0.112,
      0.121,
    );
    lock(
      ear,
      0xb69981,
      [-k * 0.014, 0.017, -0.04],
      [k * 0.414, -0.212, -0.132],
      [k * 0.155, -0.572, 0.036],
      0.073,
      0.117,
    );
    lock(
      ear,
      honey,
      [-k * 0.088, 0.082, 0.01],
      [k * 0.137, 0.058, 0.057],
      [k * 0.343, -0.136, -0.074],
      0.063,
      0.099,
    );
    ears.push({ k, ear: bake(ear) });
    // Rounded cheeks and a soft jawline, continued around the nape.
    ball(fur, cream, k * 0.301, -0.087, 0.214, 0.245, 0.304, 0.235);
    lock(
      fur,
      cream,
      [k * 0.367, 0.14, 0.239],
      [k * 0.607, -0.17, 0.248],
      [k * 0.42, -0.368, 0.182],
      0.129,
      0.136,
    );
    lock(
      fur,
      honey,
      [k * 0.294, -0.102, 0.29],
      [k * 0.461, -0.324, 0.317],
      [k * 0.265, -0.48, 0.173],
      0.126,
      0.123,
    );
    lock(
      fur,
      cream,
      [k * 0.316, 0.223, -0.219],
      [k * 0.523, -0.173, -0.25],
      [k * 0.277, -0.386, -0.184],
      0.143,
      0.14,
    );
    lock(
      fur,
      milk,
      [k * 0.039, 0.393, -0.164],
      [k * 0.3, 0.304, -0.465],
      [k * 0.413, 0.044, -0.284],
      0.124,
      0.105,
    );
    lock(
      fur,
      cream,
      [k * 0.034, 0.148, -0.34],
      [k * 0.255, -0.092, -0.48],
      [k * 0.228, -0.394, -0.21],
      0.157,
      0.101,
    );
    // Dark tear patches frame the shiny dark brown eyes.
    ball(fur, 0xc09a75, k * 0.224, 0.045, 0.389, 0.209, 0.187, 0.092).rotation.z = k * 0.24;
    ball(fur, cocoa, k * 0.226, 0.035, 0.44, 0.166, 0.149, 0.064).rotation.z = k * 0.19;
    eyes.push(glassEye(pivot, k, 0.23, 0.04, 0.464, 0x744432));
    // Centre part and low sweeping eyebrows.
    lock(
      fur,
      honey,
      [k * 0.056, 0.113, 0.423],
      [k * 0.222, 0.344, 0.456],
      [k * 0.43, 0.109, 0.308],
      0.084,
      0.067,
    );
    lock(
      fur,
      milk,
      [k * 0.027, 0.14, 0.439],
      [k * 0.081, 0.432, 0.403],
      [k * 0.426, 0.232, 0.265],
      0.118,
      0.114,
    );
    lock(
      fur,
      cream,
      [k * 0.048, 0.21, 0.335],
      [k * 0.182, 0.56, 0.266],
      [k * 0.542, 0.195, 0.099],
      0.157,
      0.132,
    );
    lock(
      fur,
      milk,
      [k * 0.041, 0.102, 0.484],
      [k * 0.221, 0.292, 0.548],
      [k * 0.476, 0.121, 0.33],
      0.079,
      0.081,
    );
    lock(
      fur,
      cream,
      [k * 0.342, 0.272, 0.19],
      [k * 0.533, 0.35, 0.089],
      [k * 0.643, 0.265, 0.076],
      0.064,
      0.098,
    );
  }
  // The cowlick is intentionally off centre.
  lock(
    fur,
    cream,
    [-0.17, 0.348, 0.171],
    [-0.095, 0.646, 0.004],
    [0.227, 0.588, -0.151],
    0.117,
    0.163,
  );
  lock(fur, milk, [-0.102, 0.34, 0.294], [-0.044, 0.594, 0.175], [0.33, 0.49, 0.054], 0.106, 0.118);
  lock(fur, milk, [-0.113, 0.3, 0.204], [-0.22, 0.56, 0.142], [-0.384, 0.449, 0.018], 0.085, 0.125);
  // Short muzzle, beard, and one extremely conspicuous bottom canine.
  ball(fur, cream, 0, -0.139, 0.446, 0.342, 0.215, 0.15);
  ball(fur, 0xa58f80, 0, -0.296, 0.381, 0.246, 0.181, 0.165);
  for (let k of [-1, 1]) {
    lock(
      fur,
      honey,
      [k * 0.179, -0.238, 0.477],
      [k * 0.268, -0.41, 0.392],
      [k * 0.152, -0.506, 0.293],
      0.096,
      0.112,
    );
    lock(
      fur,
      0xdbc6ad,
      [k * 0.06, -0.3, 0.52],
      [k * 0.152, -0.431, 0.482],
      [k * 0.046, -0.528, 0.33],
      0.087,
      0.083,
    );
    ball(fur, 0xc5ad97, k * 0.142, -0.157, 0.493, 0.175, 0.113, 0.127).rotation.z = -k * 0.43;
    lock(
      fur,
      cream,
      [k * 0.071, -0.066, 0.538],
      [k * 0.328, -0.094, 0.538],
      [k * 0.431, -0.301, 0.375],
      0.091,
      0.092,
    );
    lock(
      fur,
      0xe4cfb6,
      [k * 0.205, -0.174, 0.515],
      [k * 0.4, -0.222, 0.457],
      [k * 0.409, -0.405, 0.303],
      0.084,
      0.081,
    );
    lock(
      fur,
      0xead7bc,
      [k * 0.145, -0.225, 0.56],
      [k * 0.303, -0.278, 0.485],
      [k * 0.273, -0.455, 0.278],
      0.069,
      0.082,
    );
    lock(
      fur,
      0x9b8a80,
      [k * 0.022, -0.311, 0.561],
      [k * 0.036, -0.399, 0.574],
      [k * 0.089, -0.449, 0.42],
      0.057,
      0.053,
    );
    lock(
      fur,
      0xe6d6c3,
      [k * 0.104, -0.125, 0.555],
      [k * 0.311, -0.169, 0.54],
      [k * 0.342, -0.387, 0.387],
      0.082,
      0.076,
    );
  }
  lock(
    fur,
    0xc1ab9c,
    [0.009, -0.31, 0.503],
    [-0.014, -0.457, 0.534],
    [0.013, -0.499, 0.342],
    0.056,
    0.069,
  );
  ball(fur, 0x48353b, 0, -0.228, 0.547, 0.211, 0.121, 0.091);
  ball(fur, coal, 0, -0.257, 0.574, 0.194, 0.091, 0.089);
  ball(fur, 0x362e38, 0, -0.328, 0.551, 0.19, 0.069, 0.095);
  for (const [x, y, w, h, angle] of [
    [-0.135, -0.263, 0.021, 0.03, 0.31],
    [-0.095, -0.25, 0.023, 0.037, -0.21],
    [-0.049, -0.246, 0.024, 0.04, 0.16],
    [0, -0.241, 0.026, 0.045, 0.02],
    [0.05, -0.247, 0.023, 0.04, -0.23],
    [0.093, -0.261, 0.02, 0.03, 0.1],
  ]) {
    ball(
      fur,
      milk,
      x * 0.91,
      y - 0.009,
      0.66 - x * x * 1.32,
      w * 0.94,
      h * 0.87,
      0.022,
    ).rotation.z = angle;
  }
  lock(
    fur,
    milk,
    [0.105, -0.308, 0.639],
    [0.144, -0.251, 0.649],
    [0.169, -0.197, 0.626],
    0.031,
    0.028,
  );
  ball(fur, 0x302530, -0.006, -0.305, 0.607, 0.17, 0.036, 0.062).rotation.z = -0.032;
  snoot(fur, -0.098, 0.597, 1);
  for (let k of [-1, 1])
    for (let i = 0; i < 3; i++)
      bead(
        fur,
        0x89685a,
        k * (0.163 + 0.032 * i),
        -0.145 - 0.023 * (i % 2),
        0.618 - 0.007 * i,
        0.009,
      );
  bake(fur);
  return {
    head,
    sleeve: wool,
    paw: milk,
    fur: cream,
    animate(t, speed, tilt, lift) {
      tail.rotation.y = -0.65 + 0.64 * sin(t * 10);
      tail.rotation.x = -0.05 + 0.098 * sin(t * 8.63) + 0.12 * speed;
      knot.rotation.z = 0.12 * sin(6 * t) + speed * 0.39;
      knot.rotation.x = 0.19 * sin(15 * t) * speed;
      const blink = clamp((abs(((t + 1.55) % 3.87) - 1.93) - 0.014) * 13, 0.06, 1);
      for (const eye of eyes) eye.scale.y = blink * (1 + tilt * 0.087);
      for (const { k, ear } of ears) {
        ear.rotation.z =
          k * (0.022 + speed * (0.14 + 0.105 * sin(18 * t + k)) + 0.28 * lift + 0.115 * tilt);
        ear.rotation.x = speed * (0.34 + 0.12 * sin(14 * t + k)) + 0.32 * lift;
      }
      head.position.y += 0.161;
      head.rotation.x += 0.075 + 0.105 * tilt;
      head.rotation.z += 0.058 * sin(t * 2.8) + 0.165 * tilt;
    },
  };
}
