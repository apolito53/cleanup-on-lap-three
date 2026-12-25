import * as T from 'three';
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
  sculpt,
} from './wardrobe-kit.js';

function trim(g, c, y, r = 0.4, t = 0.026) {
  const edge = ring(g, c, 0, y, 0, r, t, true);
  edge.scale.y = 0.91;
  return edge;
}
function button(g, c, x, y, z, r = 0.028) {
  return bead(g, c, x, y, z, r, r, 0.016);
}
function badge(g, c, symbol, r = 0.13) {
  ball(g, c, 0, 0.217, -0.381, r, r, 0.033);
  star(g, symbol, 0, 0.217, -0.417, r * 0.797);
}
function lapels(g, c) {
  for (const k of sides) {
    const p = cut(
      g,
      c,
      0,
      0,
      0.378,
      [
        [0.013, 0.124],
        [0.18, 0.334],
        [0.117, 0.338],
        [0.178, 0.421],
        [0.115, 0.454],
      ],
      0.027,
    );
    p.rotation.y = k > 0 ? 0.273 : PI - 0.273;
  }
}
function tie(g, c) {
  cut(
    g,
    c,
    0,
    0.132,
    0.402,
    [
      [-0.021, 0.162],
      [-0.046, 0.011],
      [0, -0.027],
      [0.046, 0.011],
      [0.021, 0.162],
    ],
    0.019,
  );
  bead(g, c, 0, 0.327, 0.411, 0.054, 0.053, 0.031);
}
function stripes(y, n) {
  return Math.floor(y * n + 0.5) % 2 === 0;
}
function plate(g, c, trimColor) {
  for (const k of sides) {
    const p = group(g, k * 0.347, 0.326, 0);
    p.rotation.z = -k * 0.227;
    ball(p, c, 0, 0, 0, 0.151, 0.137, 0.228);
    ring(p, trimColor, 0, -0.025, 0, 0.147, 0.023, true).scale.y = 1.56;
  }
}
function cape(g, c, trimColor) {
  const fabric = group(g, 0, 0.368, -0.281);
  fabric.rotation.x = 0.649;
  cut(
    fabric,
    c,
    0,
    0,
    0,
    [
      [-0.266, 0],
      [0.266, 0],
      [0.469, -0.514],
      [0.192, -0.476],
      [0, -0.541],
      [-0.2, -0.49],
      [-0.469, -0.514],
    ],
    0.039,
  );
  star(fabric, trimColor, 0, -0.272, -0.032, 0.159);
}
function dots(g, c, r) {
  for (let j = 0; j < 8; j++) {
    const a = (j * PI) / 4;
    const b = group(g, 0, 0.203, 0);
    b.rotation.y = a;
    const d = button(b, c, 0, 0, 0.393 + 0.034 * Math.abs(sin(a)), r);
    d.scale.z = 0.023;
  }
}
// Paint a continuous curved jacket in local coordinates. Shoulder width and
// belly depth are measured independently so Steve and Theo keep their builds.
function shirt(main, sleeve, forearm, print, sew) {
  return (g, { pet, width, depth }) => {
    const bulky = pet === 'steve';
    g.position.z = bulky ? 0.041 : -0.074;
    g.rotation.y = PI;
    g.scale.set(width / 0.41, bulky ? 1.14 : 1, depth / 0.38);
    if (bulky) g.position.y = -0.071;
    g.userData = { sleeve, forearm };
    const palette = new Map();
    sculpt(
      g,
      [0, 0.201, 0],
      [0.41, 0.486, 0.38],
      (v) => {
        const c = print?.(v.x, v.y, v.z) ?? main;
        if (!palette.has(c)) palette.set(c, new T.Color(c));
        const f = 1 + 0.233 * v.y * v.y;
        v.x *= f;
        v.z *= f;
        return palette.get(c);
      },
      42,
    );
    sew(g);
  };
}
const suitPrint = (x, y, z) => (z > 0.35 && Math.abs(x) < 0.373 * (y + 0.173) ? snow : null);
const checked = (x, y, z) =>
  Math.abs(y) < 0.383 && Math.floor(y * 5 + 2) % 2 === Math.floor((Math.atan2(x, z) + PI) * 5) % 2;
export const outfits = {
  suit: shirt(0x303655, 0x303655, silver, suitPrint, (g) => {
    lapels(g, 0x505e86);
    tie(g, red);
    for (const y of [0.071, -0.007]) button(g, gold, 0, y, 0.371 - y * y);
    trim(g, ink, 0.012, 0.393, 0.022);
    for (const k of sides) {
      tube(
        g,
        steel,
        [
          [k * 0.209, 0.391, -0.316],
          [k * 0.2, 0.231, -0.335],
          [k * 0.176, 0.027, -0.337],
        ],
        0.009,
      );
    }
    box(g, steel, 0, 0.262, -0.386, 0.197, 0.091, 0.015);
    box(g, cream, 0, 0.263, -0.396, 0.179, 0.074, 0.012);
    for (const i of [0, 1]) box(g, ink, 0, 0.28 - 0.03 * i, -0.406, 0.146 - i * 0.043, 0.011, 0.009);
  }),
  tux: shirt(black, black, snow, suitPrint, (g) => {
    lapels(g, ink);
    bow(g, red, pink, 0, 0.31, 0.402, 0.473);
    for (const y of [0.226, 0.169]) button(g, black, 0, y, 0.384, 0.014);
    trim(g, red, 0.012, 0.391, 0.034);
    for (const k of sides) {
      tube(
        g,
        0x555669,
        [
          [k * 0.218, 0.336, -0.312],
          [k * 0.171, 0.206, -0.351],
          [k * 0.123, 0.038, -0.354],
        ],
        0.011,
      );
      cut(
        g,
        ink,
        0,
        0,
        -0.357,
        [
          [k * 0.159, 0.017],
          [k * 0.01, 0.017],
          [k * 0.129, -0.221],
        ],
        0.041,
      );
      button(g, gold, k * 0.082, 0.034, -0.388, 0.026);
    }
  }),
  bee: shirt(
    gold,
    black,
    gold,
    (x, y) => (stripes(y, 3.5) ? black : null),
    (g) => {
      trim(g, gold, 0.394, 0.396, 0.047);
      for (const k of sides)
        ball(g, silver, k * 0.182, 0.26, -0.387, 0.122, 0.212, 0.044).rotation.z = -k * 0.51;
    },
  ),
  chef: shirt(
    snow,
    snow,
    red,
    (x, y) => (Math.abs(y + 0.373) < 0.069 ? red : null),
    (g) => {
      trim(g, red, 0.417, 0.385, 0.037);
      for (const k of sides)
        for (const y of [0.117, 0.206, 0.293]) button(g, black, k * 0.101, y, 0.377, 0.024);
      bow(g, red, orange, 0, 0.062, -0.383, 0.43);
    },
  ),
  pajamas: shirt(
    0x81a4f5,
    sky,
    blush,
    (x, y, z) => (Math.abs(x) < 0.058 && z > 0 ? snow : null),
    (g) => {
      for (const y of [0.108, 0.204, 0.301]) button(g, blue, 0, y, 0.387);
      trim(g, blush, 0.417, 0.382, 0.045);
      for (const k of sides) {
        star(g, lemon, k * 0.151, 0.158, -0.359, 0.068).rotation.y = -k * 0.39;
        star(g, snow, k * 0.092, 0.319, -0.367, 0.044);
      }
      star(g, cream, 0, 0.233, -0.389, 0.084);
    },
  ),
  pirate: shirt(
    cream,
    red,
    cream,
    (x, y) => (stripes(y, 4.4) ? red : null),
    (g) => {
      trim(g, brown, 0.04, 0.4, 0.049);
      for (const k of sides) box(g, gold, 0, 0.046, k * 0.413, 0.136, 0.092, 0.027);
      tube(
        g,
        brown,
        [
          [-0.245, 0.391, -0.28],
          [-0.133, 0.314, -0.353],
          [0, 0.231, -0.38],
          [0.132, 0.141, -0.361],
          [0.235, 0.069, -0.304],
        ],
        0.041,
      );
      box(g, gold, 0, 0.236, -0.417, 0.093, 0.102, 0.017).rotation.z = -0.611;
    },
  ),
  royal: shirt(grape, grape, gold, null, (g) => {
    cape(g, red, gold);
    plate(g, gold, lemon);
    trim(g, cream, 0.408, 0.389, 0.064);
    for (let i = 0; i < 14; i++) {
      const a = (2 * PI * i) / 14;
      bead(g, black, 0.446 * sin(a), 0.396, 0.411 * cos(a), 0.014, 0.028, 0.014);
    }
    for (const y of [0.109, 0.21, 0.304]) button(g, gold, 0, y, 0.381, 0.039);
  }),
  hero: shirt(
    blue,
    blue,
    red,
    (x, y) => (y < -0.438 ? red : null),
    (g) => {
      cape(g, red, lemon);
      trim(g, gold, 0.013, 0.39, 0.048);
      star(g, lemon, 0, 0.231, 0.397, 0.146);
    },
  ),
  safety: shirt(
    orange,
    lemon,
    ink,
    (x, y) => (Math.abs(y + 0.187) < 0.1 || Math.abs(Math.abs(x) - 0.5) < 0.152 ? lemon : null),
    (g) => {
      trim(g, ink, 0.013, 0.387);
      box(g, ink, 0, 0.189, -0.389, 0.253, 0.126, 0.015);
      for (let i = 0; i < 3; i++)
        box(g, lemon, 0.077 * (i - 1), 0.19, -0.401, 0.034, 0.097, 0.015).rotation.z = 0.334;
      bar(g, ink, [0, 0.408, 0.354], [0, 0.003, 0.376], 0.018);
    },
  ),
  knight: shirt(
    steel,
    steel,
    silver,
    (x, y) => (Math.abs(y + 0.163) < 0.046 ? ink : null),
    (g) => {
      plate(g, silver, gold);
      trim(g, ink, 0.052, 0.393, 0.039);
      trim(g, gold, 0.427, 0.374);
      for (const k of sides) {
        for (let i = 0; i < 3; i++) button(g, gold, 0.142 * k, 0.144 + 0.078 * i, 0.365, 0.018);
        tube(
          g,
          silver,
          [
            [0.236 * k, 0.336, -0.295],
            [0.139 * k, 0.271, -0.36],
            [0, 0.192, -0.397],
          ],
          0.021,
        );
      }
      badge(g, blue, gold, 0.117);
    },
  ),
  hoodie: shirt(
    violet,
    violet,
    grape,
    (x, y, z) => (Math.abs(x) < 0.39 && z > 0 && y < 0.001 ? grape : null),
    (g) => {
      ball(g, grape, 0, 0.319, -0.29, 0.344, 0.21, 0.142);
      trim(g, grape, 0.025, 0.389, 0.039);
      for (const k of sides) {
        bar(g, cream, [k * 0.137, 0.409, 0.312], [k * 0.096, 0.184, 0.394], 0.012);
        bead(g, lemon, k * 0.096, 0.184, 0.394, 0.024);
      }
      star(g, mint, 0, 0.305, -0.439, 0.087);
    },
  ),
  sailor: shirt(
    snow,
    snow,
    blue,
    (x, y) => (Math.abs(y + 0.286) < 0.061 || Math.abs(y + 0.079) < 0.061 ? blue : null),
    (g) => {
      trim(g, blue, 0.368, 0.391, 0.049);
      tie(g, red);
      cut(g, blue, 0, 0.188, -0.384, [
        [-0.177, 0.211],
        [0.177, 0.211],
        [0.177, 0.022],
        [0, -0.049],
        [-0.177, 0.022],
      ]);
      star(g, snow, 0, 0.278, -0.411, 0.067);
    },
  ),
  santa: shirt(
    red,
    red,
    snow,
    (x, y, z) => (Math.abs(x) < 0.102 && z > 0 ? snow : null),
    (g) => {
      trim(g, snow, 0.395, 0.39, 0.049);
      trim(g, black, 0.074, 0.404, 0.055);
      trim(g, snow, -0.052, 0.359, 0.044);
      for (const k of sides) {
        box(g, gold, 0, 0.074, k * 0.413, 0.156, 0.114, 0.034);
        box(g, black, 0, 0.074, k * 0.433, 0.092, 0.064, 0.021);
      }
      for (const y of [0.195, 0.285]) button(g, black, 0, y, 0.383, 0.022);
    },
  ),
  wizard: shirt(grape, grape, violet, null, (g) => {
    trim(g, gold, 0.033, 0.394, 0.026);
    trim(g, violet, 0.388, 0.379, 0.057);
    for (let i = 0; i < 9; i++) {
      const x = 0.346 * sin(2.4 * i),
        z = 0.379 * cos(2.4 * i),
        a = 2.4 * i;
      star(g, lemon, x * 1.17, 0.244 + 0.096 * sin(i * 4), z, a > 4 ? 0.05 : 0.079).rotation.y = a;
    }
  }),
  clown: shirt(
    lemon,
    sky,
    pink,
    (x, y, z) => (x > 0 ? pink : null),
    (g) => {
      trim(g, snow, 0.402, 0.396, 0.065);
      dots(g, mint, 0.057);
      for (let i = 0; i < 3; i++) ball(g, [red, blue, orange][i], 0, 0.096 + i * 0.119, 0.399, 0.061);
      bow(g, blue, red, 0, 0.305, -0.384, 0.682);
    },
  ),
  racer: shirt(
    red,
    red,
    black,
    (x, y, z) => (checked(x, y, z) ? snow : Math.abs(y) < 0.38 ? black : null),
    (g) => {
      trim(g, black, 0.013, 0.382);
      trim(g, black, 0.403, 0.383);
      badge(g, black, gold, 0.153);
    },
  ),
  disco: shirt(
    pink,
    violet,
    sky,
    (x, y, z) => [violet, pink, sky, mint, lemon][Math.floor(y * 6 + 6) % 5],
    (g) => {
      lapels(g, snow);
      trim(g, gold, 0.059, 0.396, 0.033);
      dots(g, snow, 0.026);
      star(g, lemon, 0, 0.229, -0.392, 0.132);
    },
  ),
  overalls: shirt(
    blue,
    red,
    red,
    (x, y) => (y > 0.115 && Math.abs(Math.abs(x) - 0.443) > 0.114 ? red : null),
    (g) => {
      for (const k of sides) for (const z of sides) button(g, gold, k * 0.174, 0.24, z * 0.353, 0.04);
      box(g, 0x5588f1, 0, 0.147, -0.381, 0.205, 0.138, 0.036);
      box(g, silver, 0, 0.22, -0.401, 0.211, 0.019, 0.014);
      star(g, lemon, 0, 0.148, -0.405, 0.049);
    },
  ),
  formal: shirt(pink, blush, cream, null, (g) => {
    cone(g, pink, 0, 0.012, 0, 0.547, 0.225, 0.341);
    trim(g, blush, -0.095, 0.536, 0.045).scale.y = 1;
    trim(g, gold, 0.127, 0.407, 0.022);
    bow(g, blush, cream, 0, 0.126, -0.403, 0.675);
    flower(g, cream, 0.139, 0.306, 0.362, 0.091);
  }),
  skeleton: shirt(black, black, snow, null, (g) => {
    for (const k of sides) {
      box(g, snow, 0, 0.21, k * 0.382, 0.041, 0.354, 0.032);
      for (const s of sides)
        for (let j = 0; j < 3; j++) {
          const y = 0.135 + j * 0.087;
          tube(
            g,
            snow,
            [
              [0, y, 0.381 * k],
              [0.126 * s, y - 0.026, 0.369 * k],
              [s * (0.176 + j * 0.03), y + 0.015, k * (0.346 - j * 0.024)],
            ],
            0.024,
          );
        }
    }
  }),
};

function rockets(g) {
  box(g, ink, 0, 0.024, 0, 0.46, 0.32, 0.13);
  for (const k of sides) {
    const p = group(g, k * 0.239, 0.02, 0.092);
    p.rotation.z = -k * 0.09;
    cyl(p, silver, 0, 0, 0, 0.129, 0.457);
    cone(p, red, 0, 0.316, 0, 0.137, 0.188);
    cone(p, black, 0, -0.249, 0, 0.146, 0.108, 0.091);
    ring(p, red, 0, -0.127, 0, 0.123, 0.023, true);
    ring(p, steel, 0, 0.208, 0, 0.123, 0.023, true);
    star(p, blue, 0, 0.042, 0.131, 0.089);
    cone(p, orange, 0, -0.414, 0, 0.107, 0.24).rotation.x = PI;
    cone(p, lemon, 0, -0.383, 0.045, 0.074, 0.177).rotation.x = PI;
  }
}
function angel(g) {
  for (const k of sides) {
    const p = group(g, k * 0.071, 0.042, 0.059);
    ball(p, cream, k * 0.204, 0.078, 0, 0.313, 0.139, 0.089).rotation.z = k * 0.419;
    for (let i = 0; i < 5; i++) {
      const a = 0.44 - i * 0.165;
      lock(
        p,
        i % 2 ? snow : 0xe6e9ff,
        [0, 0, 0],
        [k * 0.54, a * 0.516, 0.036],
        [k * (0.927 - 0.067 * i), a + 0.101, 0.019],
        0.104,
        0.062,
      );
    }
    for (let i = 0; i < 3; i++)
      lock(
        p,
        snow,
        [0, 0.018, 0.013],
        [k * 0.313, 0.196 - i * 0.114, 0.107],
        [k * (0.614 - 0.052 * i), 0.271 - 0.129 * i, 0.061],
        0.078,
        0.041,
      );
    star(p, gold, k * 0.15, 0.047, 0.122, 0.081);
  }
}
function butterfly(g) {
  for (const k of sides)
    for (const j of sides) {
      const p = group(g, k * (j === 1 ? 0.452 : 0.403), j * 0.19, 0.076);
      p.rotation.z = k * j * 0.587;
      const r = j === 1 ? 0.554 : 0.408;
      ball(p, ink, 0, 0, 0, r, 0.219, 0.063);
      for (const a of sides) {
        ball(p, j === 1 ? violet : pink, 0, 0, a * 0.028, r * 0.889, 0.181, 0.051);
        ball(p, blush, k * 0.15, 0, a * 0.06, 0.121, 0.099, 0.027);
        ball(p, grape, k * 0.15, 0, a * 0.069, 0.081, 0.069, 0.024);
        bead(p, snow, k * 0.127, 0.021, a * 0.09, 0.024);
        bead(p, mint, -k * 0.107, 0.043, a * 0.075, 0.074, 0.052, 0.016);
        bead(p, mint, -k * 0.119, -0.077, a * 0.075, 0.043, 0.034, 0.016);
      }
    }
  ball(g, black, 0, 0, 0.068, 0.068, 0.225, 0.077);
}
function pack(g) {
  ball(g, blue, 0, 0.035, 0.073, 0.307, 0.298, 0.17);
  box(g, blue, 0, 0.004, 0.058, 0.501, 0.426, 0.239);
  tube(
    g,
    brown,
    [
      [-0.099, 0.291, 0.026],
      [0, 0.392, 0.018],
      [0.099, 0.291, 0.026],
    ],
    0.024,
  );
  for (const k of sides) {
    bead(g, orange, k * 0.266, -0.067, 0.087, 0.077, 0.142, 0.087);
    box(g, sky, k * 0.134, 0.133, 0.176, 0.053, 0.191, 0.062);
    box(g, gold, k * 0.134, 0.152, 0.215, 0.074, 0.056, 0.026);
  }
  ball(g, sky, 0, -0.064, 0.185, 0.222, 0.136, 0.124);
  box(g, ink, 0, 0.002, 0.291, 0.28, 0.024, 0.014);
  box(g, gold, 0.097, -0.029, 0.311, 0.027, 0.074, 0.017).rotation.z = 0.294;
  star(g, lemon, 0, -0.08, 0.313, 0.073);
}
function turtle(g) {
  ball(g, cream, 0, 0, 0.051, 0.417, 0.37, 0.164);
  ball(g, green, 0, 0, 0.089, 0.389, 0.347, 0.242);
  ring(g, lime, 0, 0, 0.154, 0.346, 0.024).scale.y = 0.9;
  const edge = Array.from({ length: 6 }, (_, i) => [
    0.161 * sin((i * PI) / 3),
    0.144 * cos((i * PI) / 3),
  ]);
  cut(g, lime, 0, 0, 0.314, edge, 0.027);
  for (let i = 0; i < 6; i++) {
    const a = (PI * i) / 3;
    bar(
      g,
      lime,
      [0.151 * sin(a), 0.136 * cos(a), 0.316],
      [0.308 * sin(a), 0.282 * cos(a), 0.225],
      0.018,
    );
  }
}
function windup(g) {
  bar(g, ink, [0, 0, -0.019], [0, 0, 0.155], 0.116);
  bar(g, gold, [0, 0, 0.096], [0, 0.145, 0.489], 0.051);
  const key = group(g, 0, 0.146, 0.476);
  key.name = 'rotor';
  for (const k of sides) {
    ring(key, gold, 0.151 * k, 0, 0, 0.163, 0.044);
    ring(key, lemon, 0.151 * k, 0, 0.025, 0.172, 0.014);
  }
}
function devil(g) {
  const membrane = [
    [0.059, 0.102],
    [0.347, 0.34],
    [0.668, 0.362],
    [0.929, 0.171],
    [0.971, -0.041],
    [0.81, 0.001],
    [0.682, -0.042],
    [0.621, -0.163],
    [0.489, -0.063],
    [0.358, -0.079],
    [0.274, -0.207],
    [0.173, -0.096],
    [0.051, -0.078],
  ];
  for (const k of sides) {
    cut(
      g,
      grape,
      0,
      0.048,
      0.091,
      membrane.map(([x, y]) => [k * x, y]),
      0.039,
      0.014,
    );
    tube(
      g,
      black,
      [
        [k * 0.052, 0.064, 0.112],
        [k * 0.461, 0.401, 0.104],
        [k * 0.759, 0.361, 0.099],
        [k * 0.971, 0.011, 0.111],
      ],
      0.033,
    );
    for (const i of [0.293, 0.617])
      tube(
        g,
        black,
        [
          [k * 0.516, 0.377, 0.117],
          [k * i, 0.107, 0.121],
          [k * i, -0.104, 0.121],
        ],
        0.023,
      );
    cone(g, cream, k * 0.468, 0.439, 0.104, 0.042, 0.134);
  }
}
function flowers(g) {
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.126,
      y = 0.166 + 0.095 * cos(i * 4.4);
    bar(g, green, [0, -0.216, 0.104], [x, y, 0.174], 0.018);
    flower(g, [red, pink, lemon, snow, orange, blush, violet][i + 3], x, y, 0.162, 0.116);
  }
  cone(g, tan, 0, -0.093, 0.134, 0.064, 0.302, 0.209);
  bow(g, pink, blush, 0, -0.088, 0.268, 0.471);
}
function scuba(g) {
  for (const k of sides) {
    const p = group(g, k * 0.142, 0.017, 0.074);
    cyl(p, gold, 0, 0, 0, 0.134, 0.492);
    ball(p, gold, 0, 0.236, 0, 0.134, 0.093, 0.134);
    cyl(p, ink, 0, -0.232, 0, 0.136, 0.066);
    cyl(p, steel, 0, 0.346, 0, 0.047, 0.077);
    box(p, red, 0, 0.383, 0, 0.149, 0.033, 0.048);
    tube(
      p,
      ink,
      [
        [0, 0.346, 0.046],
        [k * 0.231, 0.24, 0.086],
        [k * 0.254, 0.026, 0.067],
        [k * 0.094, -0.096, 0],
      ],
      0.021,
    );
  }
  box(g, ink, 0, -0.076, 0.212, 0.542, 0.094, 0.042);
  box(g, silver, 0, -0.076, 0.238, 0.136, 0.071, 0.012);
}
function gift(g) {
  for (const k of sides)
    cut(
      g,
      red,
      k * 0.146,
      -0.102,
      0.082,
      [
        [-0.069, 0.201],
        [0.059, 0.193],
        [0.072, -0.22],
        [0, -0.15],
        [-0.074, -0.211],
      ],
      0.041,
    ).rotation.z = k * 0.481;
  bow(g, red, blush, 0, 0.066, 0.161, 1.299);
}
function swords(g) {
  for (const k of sides) {
    const p = group(g, 0, 0, 0.109 + k * 0.041);
    p.rotation.z = k * 0.921;
    cut(
      p,
      silver,
      0,
      0,
      0,
      [
        [-0.058, 0.362],
        [0.058, 0.362],
        [0.058, -0.55],
        [0, -0.711],
        [-0.058, -0.55],
      ],
      0.036,
    );
    box(p, steel, 0, -0.083, 0.022, 0.017, 0.902, 0.017);
    box(p, gold, 0, 0.361, 0, 0.339, 0.067, 0.089);
    cyl(p, brown, 0, 0.504, 0, 0.049, 0.26);
    for (let j = 0; j < 3; j++) cyl(p, black, 0, 0.443 + 0.059 * j, 0, 0.052, 0.027);
    ball(p, gold, 0, 0.66, 0, 0.067);
    button(p, red, 0, 0.357, 0.049, 0.039);
  }
}
export const backs = {
  rockets,
  angel,
  butterfly,
  pack,
  turtle,
  windup,
  devil,
  flowers,
  scuba,
  bow: gift,
  swords,
  fries: (g) => fries(g, 0, -0.244, 0.126, 1.034),
};
