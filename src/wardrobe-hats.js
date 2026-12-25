import {
  ball,
  bead,
  box,
  cyl,
  cone,
  bar,
  group,
  PI,
  sin,
  cos,
  sides,
  ink,
  gold,
  lemon,
  orange,
  red,
  lime,
  green,
  mint,
  blue,
  sky,
  pink,
  blush,
  grape,
  violet,
  cream,
  snow,
  black,
  steel,
  silver,
  brown,
  tan,
  ring,
  tube,
  star,
  flower,
  bow,
  lock,
  cut,
  fries,
} from './wardrobe-kit.js';

function band(g, c, y = 0.012, r = 0.292, h = 0.114) {
  cone(g, c, 0, y, 0, r, h, r * 0.94);
}
function gem(g, c, y = 0.035, z = 0.306, r = 0.057) {
  ball(g, gold, 0, y, z, r * 1.4, r * 1.4, 0.037);
  ball(g, c, 0, y, z + 0.027, r, r, 0.025);
  bead(g, snow, -0.012, y + 0.019, z + 0.047, r * 0.28);
}
function pair(g, x, y, z, r) {
  for (const k of sides) {
    ball(g, black, k * x, y, z, r, r * 1.19, r * 0.82);
    bead(g, snow, k * x - r * 0.25, y + r * 0.36, z + r * 0.72, r * 0.3);
  }
}
function bulbs(g, n, r, fn) {
  for (let i = 0; i < n; i++) {
    const pivot = group(g);
    pivot.rotation.y = (i * 2 * PI) / n;
    fn(group(pivot, 0, 0, r), i);
  }
}
function burger(g) {
  ball(g, 0xf9a340, 0, 0.029, 0, 0.36, 0.107, 0.358);
  cyl(g, 0x74311f, 0, 0.12, 0, 0.344, 0.094);
  box(g, gold, 0, 0.166, 0, 0.568, 0.038, 0.568).rotation.y = 0.42;
  cyl(g, 0x733320, 0, 0.222, 0, 0.353, 0.077);
  cyl(g, 0xee301d, 0, 0.273, 0, 0.343, 0.048);
  bulbs(
    g,
    14,
    0.274,
    (p, i) =>
      (bead(p, i % 2 ? lime : 0x6abb21, 0, 0.312, 0, 0.116, 0.043, 0.115).rotation.z =
        sin(i * 4) * 0.32),
  );
  ball(g, 0xff9f2c, 0, 0.38, 0, 0.364, 0.164, 0.364);
  for (let i = 0; i < 18; i++) {
    const a = i * 2.4,
      r = 0.316 * Math.sqrt(i / 18);
    bead(
      g,
      cream,
      r * cos(a),
      0.379 + 0.165 * Math.sqrt(1 - (r * r) / 0.132),
      r * sin(a),
      0.02,
      0.009,
      0.011,
    ).rotation.y = a;
  }
}
function crown(g) {
  band(g, gold, 0.056, 0.305, 0.182);
  ring(g, lemon, 0, -0.006, 0, 0.296, 0.018, true);
  ring(g, lemon, 0, 0.143, 0, 0.287, 0.018, true);
  bulbs(g, 7, 0.275, (p, i) => {
    const h = i ? 0.328 : 0.39;
    cut(
      p,
      gold,
      0,
      0.122,
      0,
      [
        [-0.122, 0],
        [0, h - 0.122],
        [0.122, 0],
      ],
      0.065,
    );
    ball(p, lemon, 0, h, 0, 0.041);
    gem(p, [pink, mint, violet][i % 3], 0.079, 0.026, 0.047);
  });
}
function chef(g) {
  band(g, snow, 0.111, 0.263, 0.315);
  ring(g, red, 0, 0.013, 0, 0.255, 0.021, true);
  bulbs(g, 7, 0.207, (p) => ball(p, snow, 0, 0.305, 0, 0.169, 0.18, 0.149));
  ball(g, snow, 0, 0.389, 0, 0.246, 0.159, 0.25);
}
function wizard(g) {
  ball(g, grape, 0, 0, 0, 0.546, 0.068, 0.471);
  ring(g, gold, 0, 0.001, 0, 0.533, 0.012, true).scale.y = 0.865;
  cone(g, violet, 0, 0.255, 0, 0.316, 0.496, 0.097);
  cone(g, violet, 0.081, 0.539, 0, 0.111, 0.268, 0.013).rotation.z = -0.815;
  ball(g, gold, 0.181, 0.631, 0, 0.049);
  band(g, grape, 0.091, 0.302, 0.091);
  gem(g, mint, 0.091, 0.297);
  bulbs(
    g,
    5,
    0.169,
    (p, i) => (star(p, lemon, 0, 0.327, 0.006, i % 2 ? 0.038 : 0.061).rotation.x = -0.39),
  );
}
function coneHat(g) {
  box(g, orange, 0, 0.004, 0, 0.604, 0.084, 0.594).rotation.y = 0.19;
  cone(g, orange, 0, 0.323, 0, 0.248, 0.582, 0.042);
  for (let i = 0; i < 2; i++)
    cone(g, snow, 0, 0.181 + i * 0.199, 0, 0.222 - i * 0.072, 0.093, 0.187 - i * 0.072);
}
function cowboy(g) {
  const brim = ball(g, tan, 0, -0.012, 0, 0.622, 0.063, 0.484);
  const p = brim.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + 2.5 * p.getX(i) ** 4);
  brim.geometry.computeVertexNormals();
  cone(g, tan, 0, 0.142, 0, 0.332, 0.331, 0.262);
  for (const k of sides) ball(g, tan, k * 0.111, 0.295, 0, 0.149, 0.073, 0.244);
  band(g, brown, 0.096, 0.331, 0.091);
  star(g, gold, 0, 0.108, 0.339, 0.102);
}
function frog(g) {
  ball(g, lime, 0, 0.09, 0, 0.372, 0.236, 0.321);
  for (const k of sides) {
    ball(g, lime, k * 0.166, 0.278, 0.072, 0.135);
    ball(g, cream, k * 0.166, 0.291, 0.149, 0.095);
    bead(g, pink, k * 0.212, 0.075, 0.247, 0.058, 0.025, 0.021);
  }
  pair(g, 0.162, 0.295, 0.227, 0.049);
  tube(
    g,
    green,
    [
      [-0.126, 0.106, 0.301],
      [0, 0.063, 0.315],
      [0.126, 0.106, 0.301],
    ],
    0.012,
  );
}
function top(g) {
  cyl(g, black, 0, 0.005, 0, 0.382, 0.057);
  cone(g, black, 0, 0.241, 0, 0.231, 0.453, 0.28);
  band(g, red, 0.108, 0.261, 0.106);
  ring(g, ink, 0, 0.462, 0, 0.276, 0.019, true);
  gem(g, sky, 0.11, 0.254, 0.038);
}
function banana(g) {
  band(g, green, 0.001, 0.182, 0.077);
  for (let i = 0; i < 4; i++) {
    const p = group(g);
    p.rotation.y = ((i + 0.5) * PI) / 2;
    lock(p, lemon, [0, 0, 0], [0.261, 0.117, 0.268], [0.421, -0.103, 0.296], 0.097, 0.059);
    bead(p, brown, 0.417, -0.099, 0.296, 0.029);
  }
  tube(
    g,
    lemon,
    [
      [0, 0.034, 0],
      [0.013, 0.191, 0],
      [0.121, 0.319, 0],
      [0.171, 0.389, 0],
    ],
    0.078,
  );
  bar(g, tan, [0.155, 0.351, 0], [0.211, 0.448, 0], 0.041);
  bead(g, brown, 0.207, 0.446, 0, 0.044);
}
function propeller(g) {
  ball(g, red, 0, 0.028, 0, 0.352, 0.201, 0.346);
  ball(g, blue, 0, 0.028, 0, 0.359, 0.207, 0.177);
  ball(g, gold, 0, 0.028, 0, 0.159, 0.21, 0.354);
  ball(g, blue, 0, -0.017, 0.289, 0.271, 0.039, 0.208);
  cyl(g, ink, 0, 0.324, 0, 0.021, 0.198);
  const b = group(g, 0, 0.412, 0);
  b.name = 'rotor';
  b.rotation.order = 'ZYX';
  b.rotation.z = 0.17;
  for (const k of sides) ball(b, lemon, 0.239 * k, 0, 0, 0.259, 0.038, 0.082).rotation.x = 0.44;
  ball(b, red, 0, 0, 0, 0.073);
}
function duck(g) {
  ball(g, gold, 0, 0.073, 0, 0.313, 0.16, 0.302);
  ball(g, lemon, 0, 0.246, 0.099, 0.207);
  ball(g, orange, 0, 0.217, 0.281, 0.123, 0.043, 0.093);
  pair(g, 0.091, 0.269, 0.279, 0.03);
  for (const k of sides) ball(g, lemon, k * 0.256, 0.102, -0.047, 0.086, 0.081, 0.162).rotation.x = 0.29;
  cone(g, lemon, 0, 0.18, -0.246, 0.091, 0.208).rotation.x = -0.498;
}
function horns(g) {
  tube(
    g,
    red,
    [
      [-0.361, -0.123, 0.146],
      [-0.191, 0.019, 0.196],
      [0, 0.031, 0.217],
      [0.191, 0.019, 0.196],
      [0.361, -0.123, 0.146],
    ],
    0.038,
  );
  for (const k of sides) {
    cone(g, red, k * 0.292, 0.023, 0.197, 0.118, 0.268, 0.078).rotation.z = -k * 0.409;
    cone(g, red, k * 0.322, 0.242, 0.197, 0.082, 0.24).rotation.z = 0.175 * k;
  }
}
function party(g) {
  cone(g, pink, 0, 0.267, 0, 0.262, 0.607, 0.01);
  for (let i = 0; i < 3; i++)
    cone(g, [mint, lemon, sky][i], 0, 0.066 + i * 0.164, 0, 0.25 - i * 0.068, 0.064, 0.222 - i * 0.068);
  ball(g, lemon, 0, 0.579, 0, 0.082);
  ring(g, blush, 0, -0.006, 0, 0.254, 0.037, true);
}
function pirate(g) {
  ball(g, ink, 0, 0.078, 0, 0.389, 0.228, 0.319);
  band(g, red, 0.009, 0.33, 0.102);
  for (const k of sides) {
    const panel = group(g, 0, 0, k * 0.28);
    panel.rotation.y = k > 0 ? 0 : PI;
    const edge = [
      [-0.514, 0.113],
      [-0.32, 0.173],
      [-0.131, 0.337],
      [0.131, 0.337],
      [0.32, 0.173],
      [0.514, 0.113],
      [0.329, -0.012],
      [-0.329, -0.012],
    ];
    cut(panel, gold, 0, 0, 0, edge, 0.048);
    cut(panel, black, 0, 0.003, 0.021, edge, 0.048).scale.set(0.93, 0.932, 1);
    for (const j of sides)
      bar(panel, cream, [-0.145 * j, 0.131, 0.072], [0.145 * j, 0.026, 0.072], 0.014);
    ball(panel, snow, 0, 0.205, 0.074, 0.102, 0.082, 0.023);
    box(panel, snow, 0, 0.139, 0.078, 0.119, 0.059, 0.038);
    pair(panel, 0.04, 0.209, 0.103, 0.022);
  }
}
function halo(g) {
  ring(g, gold, 0, 0.267, 0, 0.409, 0.046, true).rotation.x += 0.13;
  ring(g, lemon, 0, 0.272, 0, 0.445, 0.013, true).rotation.x += 0.13;
  star(g, lemon, 0.406, 0.299, 0.072, 0.069);
  star(g, lemon, -0.292, 0.189, 0.315, 0.041);
}
function viking(g) {
  ball(g, steel, 0, 0, 0, 0.397, 0.309, 0.392);
  band(g, gold, 0.02, 0.417, 0.105);
  ring(g, gold, 0, 0.012, 0, 0.397, 0.028).scale.y = 0.76;
  bulbs(g, 12, 0.415, (p) => bead(p, silver, 0, 0.026, 0, 0.025));
  for (const k of sides) {
    bar(g, gold, [k * 0.281, 0.118, 0.127], [k * 0.399, 0.151, 0.133], 0.131);
    cone(g, cream, k * 0.476, 0.192, 0.137, 0.123, 0.234, 0.086).rotation.z = -k * 1.011;
    cone(g, cream, k * 0.593, 0.32, 0.137, 0.096, 0.224, 0.041).rotation.z = -k * 0.21;
    cone(g, cream, k * 0.59, 0.477, 0.137, 0.05, 0.133).rotation.z = k * 0.443;
  }
}
function egg(g) {
  bulbs(g, 9, 0.213, (p, i) => ball(p, snow, 0, 0.018, 0, 0.194, 0.054, 0.142 + 0.067 * sin(i * 8)));
  ball(g, snow, 0, 0.022, 0, 0.323, 0.062, 0.303);
  ball(g, gold, 0, 0.103, 0.024, 0.188, 0.127, 0.177);
  ball(g, lemon, -0.061, 0.167, 0.142, 0.046, 0.019, 0.018);
}
function ufo(g) {
  ball(g, blue, 0, 0.082, 0, 0.473, 0.113, 0.473);
  ball(g, mint, 0, 0.129, 0, 0.241, 0.238, 0.241);
  pair(g, 0.103, 0.261, 0.197, 0.042);
  ring(g, steel, 0, 0.117, 0, 0.371, 0.033, true);
  const lights = group(g);
  lights.name = 'rotor';
  bulbs(lights, 14, 0.464, (p, i) => bead(p, i % 2 ? pink : lemon, 0, 0.082, 0, 0.039));
}
function wreath(g) {
  ring(g, green, 0, -0.053, 0, 0.353, 0.04, true);
  bulbs(
    g,
    11,
    0.357,
    (p, i) =>
      (flower(p, [pink, cream, orange, blush, violet][i % 5], 0, -0.012, 0, 0.125).rotation.x = -0.412),
  );
}
function santa(g) {
  cone(g, red, 0, 0.164, 0, 0.345, 0.437, 0.156).rotation.z = -0.24;
  ball(g, red, 0.089, 0.342, 0, 0.146, 0.13, 0.146);
  cone(g, red, 0.232, 0.354, 0, 0.12, 0.34, 0.038).rotation.z = -1.811;
  ball(g, snow, 0.396, 0.272, 0, 0.121);
  bulbs(g, 16, 0.325, (p) => bead(p, snow, 0, -0.004, 0, 0.093, 0.087, 0.083));
}
function cactus(g) {
  cone(g, tan, 0, 0.098, 0, 0.148, 0.231, 0.199);
  band(g, orange, 0.204, 0.22, 0.066);
  cyl(g, brown, 0, 0.235, 0, 0.189, 0.02);
  ball(g, green, 0, 0.383, 0, 0.106, 0.234, 0.111);
  for (const k of sides) {
    const y = k > 0 ? 0.5 : 0.43;
    tube(
      g,
      green,
      [
        [k * 0.064, 0.337, 0],
        [k * 0.192, 0.363, 0],
        [k * 0.205, y, 0],
      ],
      0.049,
    );
    ball(g, green, k * 0.205, y, 0, 0.049);
  }
  pair(g, 0.049, 0.436, 0.097, 0.019);
  flower(g, pink, -0.073, 0.573, 0.061, 0.071);
}
function beanie(g) {
  ball(g, blue, 0, 0.027, 0, 0.359, 0.282, 0.358);
  band(g, sky, 0.022, 0.391, 0.139);
  ring(g, snow, 0, 0.026, 0, 0.391, 0.015, true);
  bulbs(g, 17, 0.275, (p) => (bead(p, sky, 0, 0.147, 0, 0.017, 0.141, 0.027).rotation.x = -0.8));
  ball(g, snow, 0, 0.314, 0, 0.118);
  cut(
    g,
    cream,
    0,
    0.021,
    0.392,
    [
      [-0.077, -0.047],
      [-0.077, 0.046],
      [0.077, 0.046],
      [0.077, -0.047],
    ],
    0.012,
  );
  star(g, red, 0, 0.022, 0.411, 0.04);
}
function shark(g) {
  ball(g, blue, 0, 0.061, 0, 0.362, 0.17, 0.347);
  cut(
    g,
    blue,
    0,
    0.154,
    0,
    [
      [-0.151, 0],
      [0.086, 0.175],
      [0.254, 0.237],
      [0.219, 0.138],
      [0.221, 0],
    ],
    0.083,
  ).rotation.y = 1.19;
  ball(g, cream, 0, 0.018, 0.264, 0.256, 0.069, 0.108);
  ball(g, red, 0, 0.028, 0.297, 0.179, 0.046, 0.08);
  for (let i = -2; i <= 2; i++)
    cone(g, snow, i * 0.061, 0.029, 0.368 - i * i * 0.004, 0.022, 0.064).rotation.x = PI;
  pair(g, 0.161, 0.127, 0.292, 0.034);
  for (const k of sides) ball(g, blue, k * 0.355, 0.074, 0, 0.176, 0.045, 0.121).rotation.z = -k * 0.296;
}
function cake(g) {
  band(g, blush, 0.111, 0.326, 0.282);
  cyl(g, snow, 0, 0.253, 0, 0.324, 0.049);
  ring(g, pink, 0, 0.049, 0, 0.322, 0.022, true);
  bulbs(g, 13, 0.301, (p, i) => bead(p, snow, 0, 0.252, 0, 0.071, i % 2 ? 0.066 : 0.099, 0.049));
  for (let i = -1; i <= 1; i++) {
    const y = 0.368 + 0.069 * (i === 0);
    cyl(g, [mint, pink, blue][i + 1], i * 0.161, y, 0, 0.027, (y - 0.265) * 2);
    ball(g, orange, i * 0.161, y * 2 - 0.219, 0, 0.042, 0.072, 0.039);
    ball(g, lemon, i * 0.161, y * 2 - 0.23, 0.027, 0.023, 0.044, 0.019);
  }
}
function toast(g) {
  const bread = group(g);
  bread.rotation.z = 0.216;
  for (const [c, w, z] of [
    [tan, 1, 0.114],
    [0xffd48a, 0.879, 0.125],
  ]) {
    const face = group(bread, 0, 0.178, 0);
    face.scale.set(w, w, 1);
    box(face, c, 0, 0, 0, 0.411, 0.397, z);
    for (const k of sides) ball(face, c, k * 0.089, 0.159, 0, 0.175, 0.146, z * 0.589);
  }
  pair(bread, 0.091, 0.209, 0.068, 0.026);
  tube(
    bread,
    brown,
    [
      [-0.049, 0.142, 0.068],
      [0, 0.111, 0.07],
      [0.049, 0.142, 0.068],
    ],
    0.01,
  );
  box(bread, lemon, 0.02, 0.215, -0.077, 0.162, 0.136, 0.032).rotation.z = 0.215;
}
function graduate(g) {
  band(g, black, 0.071, 0.28, 0.204);
  box(g, ink, 0, 0.189, 0, 0.746, 0.06, 0.746).rotation.y = PI / 4;
  bead(g, gold, 0, 0.236, 0, 0.049);
  tube(
    g,
    gold,
    [
      [0, 0.235, 0],
      [0.34, 0.246, 0],
      [0.531, 0.207, 0],
      [0.521, 0.038, 0],
    ],
    0.018,
  );
  cone(g, gold, 0.521, -0.03, 0, 0.061, 0.178, 0.021);
}
function hardhat(g) {
  ball(g, gold, 0, 0.022, 0, 0.415, 0.299, 0.398);
  ball(g, gold, 0, -0.003, 0.06, 0.461, 0.055, 0.494);
  for (let i = -1; i <= 1; i++) ball(g, gold, i * 0.118, 0.083, 0, 0.04, 0.268 - 0.032 * (i * i), 0.352);
  box(g, orange, 0, 0.164, 0.338, 0.161, 0.048, 0.039);
  box(g, orange, 0, 0.164, 0.339, 0.047, 0.159, 0.039);
}
function sprout(g) {
  tube(
    g,
    green,
    [
      [0, -0.024, 0],
      [0.031, 0.162, 0],
      [0, 0.308, 0],
    ],
    0.031,
  );
  for (const k of sides) {
    const h = k > 0 ? 0.401 : 0.301;
    ball(g, k > 0 ? lime : green, k * 0.174, h, 0, 0.23, 0.083, 0.095).rotation.z = 0.492;
    bar(g, lemon, [k * 0.024, h - k * 0.083, 0.069], [k * 0.252, h + k * 0.039, 0.076], 0.009);
  }
}
function mushroom(g) {
  band(g, cream, 0.116, 0.186, 0.229);
  ball(g, red, 0, 0.224, 0, 0.43, 0.233, 0.424);
  ring(g, cream, 0, 0.126, 0, 0.367, 0.037, true);
  bulbs(
    g,
    8,
    0.381,
    (p, i) => (ball(p, cream, 0, 0.279, 0, 0.062 + (i % 2) * 0.032, 0.076, 0.036).rotation.x = -0.36),
  );
  ball(g, cream, 0, 0.433, 0, 0.13, 0.03, 0.13);
  pair(g, 0.064, 0.047, 0.17, 0.022);
}
function satellite(g) {
  band(g, black, 0.021, 0.238, 0.096);
  const dish = group(g, 0, 0.139, 0);
  dish.rotation.z = -0.549;
  cone(dish, silver, 0, 0.078, 0, 0.11, 0.205, 0.38);
  ring(dish, steel, 0, 0.179, 0, 0.377, 0.019, true);
  cyl(dish, ink, 0, 0.297, 0, 0.02, 0.252);
  ball(dish, red, 0, 0.401, 0, 0.063);
}
function pizza(g) {
  band(g, tan, 0.029, 0.395, 0.132);
  cyl(g, gold, 0, 0.106, 0, 0.389, 0.065);
  ring(g, 0xe28835, 0, 0.141, 0, 0.359, 0.042, true);
  bulbs(g, 7, 0.249, (p, i) => {
    cyl(p, red, 0, 0.159, 0, 0.08, 0.041);
    bead(p, gold, 0, 0.079, 0.138, 0.055, i % 2 ? 0.042 : 0.105, 0.025);
  });
  cyl(g, red, 0, 0.159, 0, 0.093, 0.041);
}
function brain(g) {
  for (const k of sides) {
    ball(g, pink, k * 0.137, 0.109, 0, 0.192, 0.199, 0.31);
    for (let i = -2; i <= 2; i++) {
      const p = group(g, k * 0.139, 0.065, i * 0.116);
      p.rotation.x = i * 0.331;
      tube(
        p,
        blush,
        [
          [-k * 0.082, 0.184, 0],
          [k * 0.019, 0.222, 0.021],
          [k * 0.135, 0.152, -0.011],
          [k * 0.159, 0.061, 0],
        ],
        0.054,
      );
    }
  }
}
function mohawk(g) {
  const crest = group(g);
  crest.rotation.y = 0.259;
  for (let i = -3; i <= 3; i++) {
    const spike = cone(
      crest,
      [pink, orange, lemon, lime, sky, blue, violet][i + 3],
      0,
      0.203 - i * i * 0.017,
      i * 0.157,
      0.118,
      0.579 - 0.016 * i * i,
    );
    spike.rotation.x = 0.173 * i;
    spike.scale.z = 1.33;
  }
}
function antlers(g) {
  for (const k of sides) {
    tube(
      g,
      tan,
      [
        [k * 0.19, -0.093, 0.135],
        [k * 0.291, 0.133, 0.168],
        [k * 0.513, 0.267, 0.141],
        [k * 0.571, 0.428, 0.112],
      ],
      0.047,
    );
    ball(g, tan, k * 0.571, 0.428, 0.112, 0.047);
    for (let j = 0; j < 2; j++) {
      const x = k * (0.319 + j * 0.136),
        y = 0.163 + j * 0.089;
      bar(g, tan, [x, y, 0.156], [x - k * 0.041, y + 0.207, 0.138], 0.032);
      ball(g, tan, x - k * 0.041, y + 0.207, 0.138, 0.032);
    }
    ball(g, red, k * 0.212, -0.017, 0.185, 0.083);
    bead(g, green, k * 0.303, 0.038, 0.171, 0.114, 0.047, 0.062).rotation.z = k * 0.5;
  }
}
export const hats = {
  burger,
  crown,
  chef,
  wizard,
  cone: coneHat,
  cowboy,
  frog,
  top,
  banana,
  propeller,
  duck,
  horns,
  party,
  pirate,
  halo,
  viking,
  egg,
  ufo,
  flower: wreath,
  santa,
  cactus,
  bow: (g) => bow(g, red, pink, 0, 0.121, 0.099, 1.18),
  beanie,
  shark,
  cake,
  toast,
  graduate,
  hardhat,
  sprout,
  mushroom,
  satellite,
  pizza,
  brain,
  mohawk,
  antlers,
  fries: (g) => fries(g, 0, 0, 0, 1),
};
