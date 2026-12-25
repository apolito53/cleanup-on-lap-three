import {
  ball,
  bead,
  box,
  bar,
  group,
  sides,
  sin,
  cos,
  PI,
  ink,
  gold,
  lemon,
  red,
  green,
  mint,
  blue,
  sky,
  pink,
  blush,
  violet,
  snow,
  black,
  steel,
  silver,
  brown,
  ring,
  tube,
  star,
  lock,
  cut,
} from './wardrobe-kit.js';

function glasses(frame, decorate, monocle = false) {
  return (g, fit) => {
    const { x, y, z } = fit;
    if (!monocle)
      bar(g, frame, [-x + 0.13, y + 0.023, z + 0.035], [x - 0.13, y + 0.023, z + 0.035], 0.018);
    for (const k of monocle ? [1] : sides) {
      const side = group(g, k * x, y, z);
      side.rotation.y = k * 0.26;
      if (!monocle) {
        const p = k * (x + 0.17);
        bar(g, frame, [p, y + 0.031, z - 0.052], [k * 0.491, y + 0.055, 0.171], 0.018);
        bar(g, frame, [k * 0.491, y + 0.055, 0.171], [k * 0.436, y + 0.025, 0.074], 0.018);
      }
      decorate(side, k, fit);
    }
  };
}
function shine(p, c = sky) {
  for (const j of [0, 1])
    box(p, c, -0.077 + j * 0.055, 0.027, 0.057, j ? 0.019 : 0.047, 0.123, 0.009).rotation.z = -0.55;
}
function shades(p, k) {
  const edge = [
    [-0.19, 0.105],
    [0.197, 0.105],
    [0.197, 0.034],
    [0.164, 0.034],
    [0.164, -0.053],
    [0.116, -0.053],
    [0.116, -0.102],
    [-0.082, -0.102],
    [-0.082, -0.057],
    [-0.133, -0.057],
    [-0.133, 0.002],
    [-0.19, 0.002],
  ];
  cut(
    p,
    black,
    0,
    0,
    0.01,
    edge.map(([x, y]) => [k * x, y]),
    0.048,
  );
  for (let j = 0; j < 3; j++)
    for (let h = 0; h < 2; h++)
      box(p, snow, -0.101 + j * 0.047 + h * 0.099, 0.068 - j * 0.044, 0.046, 0.048, 0.046, 0.007);
}
function monocle(p) {
  ring(p, gold, 0, 0, 0, 0.168, 0.018);
  ring(p, lemon, 0, 0, 0.015, 0.164, 0.006);
  tube(
    p,
    gold,
    [
      [0.125, -0.111, 0],
      [0.175, -0.302, -0.046],
      [0.186, -0.409, -0.23],
      [0.146, -0.308, -0.36],
    ],
    0.008,
  );
  for (let j = 0; j < 5; j++)
    bead(p, lemon, 0.142 + 0.01 * j, -0.164 - j * 0.045, -0.012 - j * 0.018, 0.013);
  bead(p, snow, -0.102, 0.115, 0.018, 0.037, 0.009, 0.01).rotation.z = 0.56;
}
function heart(p) {
  const curve = Array.from({ length: 24 }, (_, i) => {
    const a = (i * PI) / 12;
    return [
      0.0119 * 16 * sin(a) ** 3,
      0.0119 * (13 * cos(a) - 5 * cos(a * 2) - 2 * cos(a * 3) - cos(a * 4)) + 0.011,
    ];
  });
  cut(p, pink, 0, 0, 0, curve, 0.047);
  cut(p, 0xb11955, 0, 0, 0.032, curve, 0.023).scale.set(0.8, 0.78, 1);
  bead(p, blush, -0.083, 0.082, 0.059, 0.044, 0.017, 0.008).rotation.z = 0.43;
}
function nose(g, { nose, tip }) {
  ball(g, red, 0, nose, tip - 0.016, 0.158, 0.143, 0.149);
  ball(g, blush, -0.043, nose + 0.063, tip + 0.112, 0.041, 0.023, 0.012).rotation.z = 0.47;
}
function patch(p, k, { x, y, z }) {
  ball(p, black, 0, 0, 0, 0.189, 0.155, 0.042);
  tube(
    p,
    black,
    [
      [0.143, 0, -0.016],
      [0.284, -0.062, -0.323],
      [0.201, -0.052, -0.562],
    ],
    0.026,
  );
  tube(
    p,
    black,
    [
      [-0.11, 0.064, 0],
      [-x, 0.174, 0.025],
      [-x - 0.248, 0.23, 0.261 - z],
      [-x - 0.411, 0.213, -z],
    ],
    0.027,
  );
  for (const s of sides) bar(p, silver, [-0.084, 0.053 * s, 0.044], [0.084, -0.053 * s, 0.044], 0.016);
}
function stache(g, { nose, tip, pet }) {
  const v = group(g, 0, nose - (pet === 'mira' ? 0.106 : 0.062), tip + 0.008);
  for (const k of sides) {
    lock(
      v,
      black,
      [-k * 0.027, -0.008, 0],
      [k * 0.137, 0.041, 0.044],
      [k * 0.28, -0.054, -0.023],
      0.073,
      0.063,
    );
    tube(
      v,
      black,
      [
        [k * 0.127, -0.023, 0.015],
        [k * 0.261, -0.06, -0.018],
        [k * 0.345, -0.016, -0.031],
        [k * 0.337, 0.058, -0.028],
      ],
      0.023,
    );
    bead(v, black, k * 0.334, 0.056, -0.029, 0.026);
  }
}
function movie(p, k) {
  box(p, snow, 0, 0, 0, 0.377, 0.279, 0.045);
  box(p, k > 0 ? blue : red, 0, 0, 0.031, 0.311, 0.222, 0.02);
  shine(p, k > 0 ? sky : blush);
}
function spark(p) {
  star(p, gold, 0, 0.013, 0, 0.232, 0.063);
  star(p, violet, 0, 0.013, 0.04, 0.165);
  star(p, lemon, -0.042, 0.039, 0.062, 0.046);
}
function sporty(p, k) {
  const edge = [
    [-0.215, 0.063],
    [0.23, 0.129],
    [0.146, -0.063],
    [-0.091, -0.097],
  ];
  cut(
    p,
    mint,
    0,
    0,
    0.003,
    edge.map(([x, y]) => [k * x, y]),
    0.059,
  );
  cut(
    p,
    ink,
    0,
    0,
    0.031,
    edge.map(([x, y]) => [k * x, y]),
    0.023,
  ).scale.set(0.876, 0.768, 1);
  box(p, sky, 0, 0.024, 0.053, 0.257, 0.024, 0.009).rotation.z = k * 0.166;
  box(p, violet, 0, -0.017, 0.053, 0.209, 0.018, 0.009).rotation.z = k * 0.166;
}
function rouge(g, { x, y, z }) {
  for (const k of sides) {
    const p = group(g, k * (x + 0.077), y - 0.18, z - 0.135);
    p.rotation.y = k * 0.539;
    ball(p, pink, 0, 0, 0, 0.108, 0.052, 0.061);
    for (const j of [-1, 0, 1])
      box(p, blush, j * 0.048, 0, 0.059 - j * j * 0.005, 0.014, 0.042, 0.006).rotation.z = -0.38;
  }
}
function brows(g, { x, y, z }) {
  for (const k of sides) {
    const side = group(g, k * x, y + 0.138, z - 0.066);
    side.rotation.y = 0.383 * k;
    lock(
      side,
      black,
      [-k * 0.157, -0.026, 0],
      [-k * 0.027, 0.077, 0.018],
      [k * 0.207, 0.097, -0.085],
      0.064,
      0.049,
    );
    bead(side, black, -k * 0.105, 0.004, 0.004, 0.046, 0.047, 0.045);
  }
}
function disguise(g, fit) {
  glasses(brown, (p) => ring(p, black, 0, 0, 0.013, 0.161, 0.025))(g, fit);
  ball(g, 0xff9462, 0, fit.nose, fit.tip + 0.009, 0.126, 0.128, 0.11);
  stache(g, fit);
}
function goggles(p) {
  ring(p, blue, 0, 0, 0.002, 0.164, 0.041);
  ring(p, mint, 0, 0, 0.034, 0.168, 0.026);
  ball(p, sky, 0, 0, 0.031, 0.157, 0.157, 0.022);
  shine(p, snow);
}
function robot(p) {
  ring(p, black, 0, 0, 0.013, 0.146, 0.043);
  ring(p, steel, 0, 0, 0.036, 0.146, 0.031);
  ring(p, red, 0, 0, 0.036, 0.079, 0.019);
  ball(p, ink, 0, 0, 0.011, 0.151, 0.151, 0.026);
  ball(p, red, 0, 0, 0.029, 0.068, 0.068, 0.039);
  bead(p, snow, -0.011, 0.017, 0.066, 0.016);
  tube(
    p,
    black,
    [
      [0.14, 0.059, 0],
      [0.281, 0, -0.143],
      [0.277, -0.016, -0.316],
    ],
    0.037,
  );
}
function night(p) {
  bar(p, black, [0, 0, 0], [0, 0, 0.159], 0.168);
  ring(p, green, 0, 0, 0.15, 0.142, 0.029);
  ball(p, mint, 0, 0, 0.159, 0.12, 0.12, 0.031);
  bead(p, snow, -0.041, 0.046, 0.19, 0.024);
}
export const faces = {
  shades: glasses(black, shades),
  gold: glasses(gold, monocle, true),
  hearts: glasses(pink, heart),
  nose,
  professor: glasses(black, (p) => ring(p, black, 0, 0, 0.005, 0.174, 0.023)),
  pirate: glasses(black, patch, true),
  stache,
  threeD: glasses(snow, movie),
  stars: glasses(gold, spark),
  sporty: glasses(mint, sporty),
  blush: rouge,
  brows,
  disguise,
  goggles: glasses(blue, goggles),
  robot: glasses(ink, robot, true),
  night: glasses(black, night),
};
