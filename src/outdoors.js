// Two excursions through the loading dock. Everything here is made in-engine.
import * as T from 'three';
import {
  group,
  box,
  cone,
  cyl,
  ball,
  bead,
  bar,
  part,
  bake,
  ink,
  milk,
  PI,
  sin,
  cos,
} from './cast.js';
import { rng, L } from './race.js';
const snow = 0xf6ffff,
  cyan = 0x38eeff,
  mango = 0xffb423,
  pink = 0xff4169;
const sweets = [0xff538d, 0x41e2c4, 0xffc035, 0x9458db, 0x239ae5];
const tau = PI * 2;

export function mascot(g, kind) {
  if (kind === 'penguin') {
    // Belly-first, flippers out, very little braking authority.
    ball(g, ink, 0, 0.62, 0, 0.81, 0.62, 1.27);
    ball(g, milk, 0, 0.51, 0.36, 0.74, 0.5, 1.03);
    ball(g, ink, 0, 1.04, 0.87, 0.72, 0.73, 0.68);
    ball(g, pink, 0, 0.9, 0.46, 0.86, 0.17, 0.68);
    box(g, pink, 0.17, 1.08, -0.34, 0.38, 0.081, 1.56).rotation.y = -0.24;
    for (let k of [-1, 1]) {
      ball(g, ink, k * 0.94, 0.6, 0.04, 0.65, 0.16, 0.33).rotation.z = k * 0.26;
      ball(g, mango, k * 0.34, 0.42, -1.19, 0.26, 0.146, 0.41);
      ball(g, milk, k * 0.27, 1.1, 1.38, 0.32, 0.41, 0.16);
      ball(g, ink, k * 0.25, 1.18, 1.524, 0.108, 0.15, 0.042);
      bead(g, snow, k * 0.25 + 0.025, 1.239, 1.56, 0.032);
    }
    ball(g, 0xff8414, 0, 0.945, 1.618, 0.321, 0.113, 0.212);
    cone(g, 0x36e1d1, 0, 1.694, 0.84, 0.565, 0.42, 0.31);
    cyl(g, 0xffea9b, 0, 1.551, 0.84, 0.613, 0.13);
    ball(g, pink, 0.03, 1.954, 0.86, 0.186);
  } else if (kind === 'duck') {
    const butter = 0xffce0a;
    ball(g, butter, 0, 1, 0, 1.47, 0.93, 1.51);
    ball(g, butter, 0, 2.12, 0.46, 1.111, 1.12, 1.062);
    ball(g, 0xff7809, 0, 1.943, 1.472, 0.8, 0.274, 0.53);
    ball(g, 0xa54305, 0, 1.879, 1.53, 0.725, 0.094, 0.499);
    ball(g, 0xff8714, 0, 1.799, 1.504, 0.71, 0.14, 0.45);
    ball(g, 0xffe539, 0, 1.34, -1.254, 0.54, 0.37, 0.693).rotation.x = 0.55;
    for (let k of [-1, 1]) {
      ball(g, 0xffb012, k * 1.15, 1.08, -0.12, 0.441, 0.54, 1.036).rotation.x = 0.28;
      ball(g, ink, k * 0.475, 2.397, 1.354, 0.16, 0.215, 0.098);
      ball(g, snow, k * 0.475 + 0.032, 2.462, 1.44, 0.063);
      ball(g, 0xff7857, k * 0.72, 2.14, 1.23, 0.188, 0.089, 0.084);
    }
    const cap = group(g, 0.13, 3.114, 0.38);
    cap.rotation.z = -0.24;
    cyl(cap, ink, 0, 0, 0, 0.542, 0.21);
    cone(cap, milk, 0, 0.21, 0, 0.53, 0.234, 0.716);
    ball(cap, ink, 0, -0.01, 0.35, 0.45, 0.057, 0.474);
    bead(cap, mango, 0, 0.08, 0.551, 0.092);
  } else if (kind === 'crab') {
    const shell = 0xfc391c;
    ball(g, shell, 0, 0.74, 0, 0.97, 0.656, 0.71);
    ball(g, 0xff9951, 0, 0.51, 0.21, 0.82, 0.411, 0.557);
    for (const k of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        bar(
          g,
          0xf22616,
          [0.51 * k, 0.67, 0.47 - j * 0.48],
          [k * (1.06 + j * 0.08), 0.51, 0.63 - j * 0.61],
          0.119,
        );
        bar(
          g,
          shell,
          [k * (1.06 + j * 0.08), 0.51, 0.63 - j * 0.61],
          [k * (1.28 + j * 0.09), 0.054, 0.71 - j * 0.66],
          0.103,
        );
      }
      bar(g, shell, [0.65 * k, 0.93, 0], [1.32 * k, 1.41, 0.23], 0.151);
      ball(g, shell, 1.405 * k, 1.51, 0.25, 0.453, 0.383, 0.38);
      for (let d of [-1, 1])
        ball(g, shell, k * 1.4 + d * 0.253, 1.79, 0.26, 0.168, 0.358, 0.295).rotation.z = -d * 0.34;
      bar(g, shell, [k * 0.27, 1.03, 0.22], [k * 0.333, 1.549, 0.383], 0.12);
      ball(g, snow, k * 0.333, 1.495, 0.383, 0.265);
      ball(g, ink, k * 0.315, 1.53, 0.608, 0.114, 0.156, 0.075);
      box(g, ink, k * 0.41, 1.749, 0.57, 0.467, 0.081, 0.091).rotation.z = k * 0.452;
    }
    box(g, ink, 0, 0.852, 0.699, 0.502, 0.078, 0.092);
  }
}
export function display(g, id) {
  if (id === 'frost') {
    // Iced fish in a stack of breakable blocks.
    for (let j = 0; j < 3; j++) {
      const b = group(g, 0, 0.406 + j * 0.812, 0);
      b.rotation.y = j * 0.121;
      box(b, [0x20aadc, 0x45ceef, 0x77fafe][j], 0, 0, 0, 2.5 - j * 0.39, 0.789, 1.44);
      box(b, snow, 0, 0.342, 0, 2.56 - j * 0.39, 0.106, 1.47);
      ball(b, 0x1673bf, 0, -0.035, 0.721, 0.513, 0.211, 0.061);
      cone(b, 0x1563ab, -0.495, -0.022, 0.721, 0.202, 0.31).rotation.z = -PI / 2;
      bead(b, milk, 0.274, 0.013, 0.78, 0.076);
    }
  } else {
    for (let i = -1; i <= 1; i++) {
      const t = group(g, i * 0.731, 0, 0);
      t.scale.setScalar(i === 0 ? 1.18 : 0.84);
      t.rotation.z = -i * 0.181;
      cone(t, 0xe0943f, 0, 0.7, 0, 0.155, 1.38, 0.529);
      cyl(t, 0xffbf61, 0, 1.23, 0, 0.55, 0.189);
      for (let j = 0; j < 2; j++)
        ball(t, sweets[(3 + i + j) % 5], 0, 1.627 + j * 0.644, 0, 0.53 - j * 0.071);
      ball(t, 0xf6163a, 0.05, 2.771, 0, 0.175);
    }
  }
}

// A panorama centered on the camera so both halves of split screen have a horizon.
function sky(base, frost, paint, rand) {
  const texture = paint(3072, 1024, (c, w, h) => {
    const grad = c.createLinearGradient(0, 120, 0, 580);
    const colors = frost
      ? ['#10133f', '#28337d', '#494bc2', '#7b7fec', '#bdefff']
      : ['#055eae', '#17a5e2', '#6ee0f3', '#ffe39b', '#ff856f'];
    colors.forEach((v, i) => grad.addColorStop(i / 4, v));
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);
    if (frost) {
      c.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 3; j++) {
        for (let x = 0; x < w; x += 2) {
          const u = (tau * x) / w,
            y = 367 + 38 * j + 34 * sin(u * 5 + j * 1.3) + 18 * sin(u * 9 + j);
          const d = 136 + 49 * cos(u * 14 + j) + 21 * sin(u * 36);
          const ray = c.createLinearGradient(0, y - d, 0, y + 18);
          ray.addColorStop(0, '#00eaff00');
          ray.addColorStop(0.75, j === 1 ? '#a655ff44' : '#16ffc347');
          ray.addColorStop(0.9, j === 1 ? '#9228ff7a' : '#17ffab80');
          ray.addColorStop(1, '#08ecff00');
          c.fillStyle = ray;
          c.fillRect(x, y - d, 2, d + 18);
        }
      }
      c.fillStyle = 'white';
      for (let i = 0; i < 1900; i++) {
        const x = rand() * w,
          y = rand() * 470,
          r = 0.5 + rand() * 2;
        c.globalAlpha = 0.3 + rand() * 0.7;
        c.fillRect(x, y, r, r);
        if (i % 23 === 0) {
          c.fillRect(x - 3, y, 8, 1.4);
          c.fillRect(x, y - 3, 1.4, 8);
        }
      }
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
    } else {
      for (let i = 0; i < 54; i++) {
        const x = rand() * w,
          y = 285 + rand() * 206;
        c.fillStyle = i % 2 ? '#fff8eb98' : '#fff1dcab';
        for (let k = -2; k <= 2; k++) {
          c.beginPath();
          c.ellipse(
            x + k * 20,
            y,
            20 + rand() * 28,
            7 + (2 - Math.abs(k)) * rand() * 12,
            0,
            0,
            tau,
          );
          c.fill();
        }
      }
    }
    const x = w * 0.72,
      y = frost ? 376 : 456,
      r = frost ? 36 : 63;
    const halo = c.createRadialGradient(x, y, 0, x, y, r * 2.6);
    halo.addColorStop(0, '#fffdcaba');
    halo.addColorStop(1, '#fff6c000');
    c.fillStyle = halo;
    c.fillRect(x - 3 * r, y - 3 * r, 6 * r, 6 * r);
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fillStyle = frost ? '#e1fbff' : '#fffbc4';
    c.fill();
    for (let j = 0; j < 2; j++) {
      c.fillStyle = frost ? ['#737fdb', '#4e6cbd'][j] : ['#eb9d87', '#ce8488'][j];
      c.beginPath();
      c.moveTo(0, 612);
      for (let k = 0; k <= 90; k++) {
        c.lineTo(
          (k * w) / 90,
          520 - (k % 2 ? 0.38 : 1) * (frost ? 45 + rand() * 52 : 12 + rand() * 21) + j * 25,
        );
      }
      c.lineTo(w, 612);
      c.fill();
    }
  });
  const m = new T.ShaderMaterial({
    uniforms: { panorama: { value: texture } },
    vertexShader: `varying vec3 dir;
      void main(){dir=position; vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position=clip.xyww;}`,
    fragmentShader: `uniform sampler2D panorama; varying vec3 dir;
      void main(){vec3 n=normalize(dir);
        vec2 uv=vec2(atan(n.z,n.x)/6.2831853+.5, asin(clamp(n.y,-1.,1.))/3.14159265+.5);
        gl_FragColor=texture2D(panorama,uv);
        #include <colorspace_fragment>
      }`,
    side: T.BackSide,
    depthWrite: false,
  });
  const dome = new T.Mesh(new T.SphereGeometry(1, 38, 22), m);
  dome.frustumCulled = false;
  dome.renderOrder = -10;
  base.add(dome);
}

function floorArt(c, w, h, frost, rand) {
  c.fillStyle = frost ? '#507dae' : '#854643';
  c.fillRect(0, 0, w, h);
  const n = frost ? 4 : 18;
  for (let i = 0; i < n; i++) {
    let y = (h * i) / n;
    const cols = frost
      ? ['#bddafa', '#cbe9fe', '#c4e3fd']
      : ['#ecaa68', '#eeb771', '#f1b974', '#eda967', '#f5c480'];
    c.fillStyle = cols[Math.floor(rand() * cols.length)];
    c.fillRect(0, y + 1, w, h / n - 2);
    c.fillStyle = '#fff7eb69';
    c.fillRect(0, y + 1, w, frost ? 4 : 3);
    if (!frost)
      for (let j = 0; j < 4; j++) {
        const x = (w * (j + 0.5 * (i % 2))) / 4;
        c.fillStyle = '#573f3b83';
        c.fillRect(x, y, 3, h / n);
        for (const off of [-11, 11]) {
          c.beginPath();
          c.arc(x + off, y + (h / n) * 0.5, 3.8, 0, tau);
          c.fill();
        }
      }
  }
  for (let j = 0; j < 1200; j++) {
    c.fillStyle = j % 2 ? '#fff4c52e' : frost ? '#78a6d93f' : '#9d4d1c20';
    c.fillRect(
      rand() * w,
      rand() * h,
      frost ? 1 + rand() * 4 : rand() * 152,
      frost ? rand() * 46 : 1 + rand() * 3,
    );
  }
  for (const x of [58, w - 82]) {
    c.fillStyle = frost ? '#307aca' : '#f56545';
    c.fillRect(x, 0, 24, h);
    c.fillStyle = '#fffddf';
    c.fillRect(x + 6, 0, 12, h);
  }
  for (let i = 0; i < 7; i++) {
    c.fillStyle = '#fffcec8a';
    c.fillRect(w * 0.5 - 4, (i * h) / 7, 8, h / 13);
  }
}
function iceArt(c, w, h) {
  const grad = c.createLinearGradient(0, 0, w, 0);
  ['#edffff', '#34ddea', '#12a0df', '#57e9ff', '#2399df', '#3cddfe', '#f6ffff'].forEach((v, i) =>
    grad.addColorStop(i / 6, v),
  );
  c.fillStyle = grad;
  c.fillRect(0, 0, w, h);
  for (let j = -6; j < 50; j++) {
    c.strokeStyle = j % 4 ? '#eefcff39' : '#efffff64';
    c.lineWidth = j % 3 ? 3 : 16;
    c.beginPath();
    c.moveTo(j * 26, 0);
    c.lineTo(j * 26 - 136, h);
    c.stroke();
  }
  for (let x of [w * 0.24, w * 0.5, w * 0.76]) {
    c.save();
    c.translate(x, h * 0.5);
    c.lineWidth = 10;
    c.lineCap = 'round';
    c.strokeStyle = '#efffff';
    for (let k = 0; k < 6; k++) {
      c.rotate(PI / 3);
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, 92);
      c.moveTo(-28, 70);
      c.lineTo(0, 47);
      c.lineTo(28, 70);
      c.stroke();
    }
    c.restore();
  }
}

function pine(g) {
  cyl(g, 0x55324a, 0, 0.94, 0, 0.25, 2.08);
  for (let i = 0; i < 3; i++) {
    cone(g, 0x157087, 0, 2.53 + i * 1.37, 0, 2.07 - i * 0.4, 3.28);
    cone(g, snow, 0, 2.94 + i * 1.37, 0, 1.88 - i * 0.36, 2.92);
  }
}
function coneHead(g) {
  ball(g, snow, 0, 1.11, 0, 1.32);
  ball(g, snow, 0, 2.72, 0, 0.918);
  cyl(g, pink, 0, 2.05, 0, 0.96, 0.33);
  for (const d of [-1, 1]) {
    bar(g, 0x532f3d, [d * 0.91, 1.31, 0], [d * 1.99, 2.51, 0.13], 0.078);
    bead(g, ink, 0.29 * d, 2.92, 0.86, 0.11);
    bead(g, ink, 0, 1.26 + d * 0.25, 1.279, 0.077);
  }
  cone(g, 0xff692d, 0, 2.6, 1.18, 0.171, 1.13).rotation.x = PI / 2;
  const hat = group(g, 0.092, 3.48, 0);
  hat.rotation.z = -0.183;
  box(hat, 0xff5b1e, 0, 0, 0, 1.49, 0.13, 1.49);
  cone(hat, 0xfe5918, 0, 0.82, 0, 0.646, 1.66, 0.116);
  cone(hat, snow, 0, 0.8, 0, 0.46, 0.354, 0.35);
}
function palm(g) {
  bar(g, 0x864032, [0, -1, 0], [0.47, 3, 0], 0.44);
  bar(g, 0xab5945, [0.47, 3, 0], [1.53, 6.8, 0], 0.337);
  for (let i = 0; i < 8; i++) {
    const b = group(g, 1.53, 6.66, 0);
    b.rotation.y = (tau * i) / 8;
    const color = [0x12a675, 0x37cb62, 0x8bdd3f][i % 3];
    const y = i % 2 === 0 ? 0.3 : 1.04;
    bead(b, color, 1.19, y * 0.53, 0, 1.71, 0.237, 0.664).rotation.z = y * 0.44;
    bead(b, color, 3.1, y - 0.51, 0, 1.184, 0.159, 0.51).rotation.z = -0.63;
    if (i % 3 === 0) bead(b, 0x9c4b22, 0.5, -0.41, 0, 0.457);
  }
}
function booth(g, col) {
  box(g, 0x833745, 0, 1.68, 0, 6.75, 3.45, 3.21);
  for (let j = -4; j <= 4; j++) {
    const c = j % 2 ? col : milk;
    box(g, c, j * 0.75, 0.73, 1.66, 0.748, 1.48, 0.169);
    box(g, c, j * 0.84, 3.63, 1.04, 0.844, 0.29, 3.41).rotation.x = 0.27;
    bead(g, c, j * 0.84, 3.164, 2.654, 0.423, 0.35, 0.2);
    if (j % 2 === 0) bead(g, 0xffe34c, j * 0.742, 2.738, 1.72, 0.148);
  }
  box(g, ink, 0, 2.32, 1.612, 6.2, 1.72, 0.09);
  box(g, milk, 0, 1.51, 1.72, 6.91, 0.188, 0.58);
  for (let i = -2; i <= 2; i++) {
    cyl(g, sweets[i + 2], i, 1.95, 1.88, 0.232, 0.64);
    box(g, milk, i, 2.32, 1.88, 0.49, 0.09, 0.49);
  }
}
function lighthouse(g) {
  for (let j = 0; j < 7; j++)
    cone(g, j % 2 ? 0xff4336 : milk, 0, 2 + j * 3.2, 0, 4.2 - 0.31 * j, 3.21, 3.89 - 0.31 * j);
  cyl(g, ink, 0, 22.83, 0, 3.53, 0.56);
  cyl(g, 0xfff59b, 0, 24.43, 0, 2.05, 3.37);
  for (let i = 0; i < 8; i++)
    cyl(g, ink, 2 * cos((i * tau) / 8), 24.51, 2 * sin((i * tau) / 8), 0.115, 3.26);
  cone(g, 0xff3045, 0, 27.56, 0, 3.65, 3.02, 0.4);
  bead(g, mango, 0, 29.29, 0, 0.64);
}
function ferris(base, x, z, rot) {
  const center = group(base, x, 18, z);
  center.rotation.y = rot;
  const legs = group(center);
  for (let k of [-1, 1]) {
    for (let d of [-1, 1]) bar(legs, 0x2d4574, [0, 0, 2 * k], [d * 9, -22, 4 * k], 0.47);
    cyl(legs, mango, 0, 0, k * 1.9, 2.26, 0.88).rotation.x = PI / 2;
  }
  bake(legs, false);
  const wheel = group(center),
    cars = [];
  for (let r of [12.1, 15.4]) part(wheel, new T.TorusGeometry(r, 0.246, 6, 64), 0xeb3d64, 0, 0, 0);
  for (let j = 0; j < 16; j++) {
    const a = (j * tau) / 16;
    bar(wheel, milk, [0, 0, 0], [15.36 * cos(a), 15.36 * sin(a), 0], 0.142);
    const cabin = group(center);
    box(cabin, sweets[j % 5], 0, -1.49, 0, 2.94, 1.56, 3.52);
    box(cabin, 0x192e63, 0, -0.22, 0, 2.72, 1.19, 3.13);
    box(cabin, milk, 0, 0.4, 0, 2.99, 0.2, 3.65);
    bake(cabin, false);
    cars.push(cabin);
    for (let h = 0; h < 4; h++) {
      const t = a + (h * tau) / 64;
      bead(wheel, h % 2 ? 0xfffc8a : milk, 15.39 * cos(t), 15.39 * sin(t), 0, 0.35);
    }
  }
  bake(wheel, false);
  return (t) => {
    wheel.rotation.z = t * 0.23;
    cars.forEach((c, i) => {
      const a = (i * tau) / cars.length + wheel.rotation.z;
      c.position.set(15.4 * cos(a), 15.4 * sin(a), 0);
    });
  };
}
function overhead(g, put, s, ice) {
  const b = put(group(g), s);
  for (let k of [-1, 1]) {
    if (ice) {
      cone(b, 0x67bafa, k * 10.56, 4.41, 0, 2.06, 11.8, 1.06).rotation.z = 0.115 * k;
      bar(b, 0x83dffd, [k * 9.64, 7.52, 0], [k * 4.67, 11.76, 0], 1.27);
    } else {
      cyl(b, 0x4e3459, k * 9.09, 5.24, 0, 0.137, 10.45);
      bead(b, mango, k * 9.09, 10.53, 0, 0.364);
    }
  }
  if (ice) {
    box(b, 0x94ddff, 0, 11.38, 0, 12.88, 2.45, 2.87);
    box(b, snow, 0, 12.64, 0, 13.19, 0.58, 3.13);
    for (let i = -6; i <= 6; i++)
      cone(b, 0x99edff, i, 9.89, 0, 0.036, 1.22 + 1.43 * sin(i + 2) ** 2, 0.64);
  } else {
    for (let i = -8; i <= 8; i++) {
      const y = 9 + i * i * 0.018;
      bar(b, ink, [i - 0.51, y - 0.018 * i, 0], [i + 0.51, y + 0.018 * i, 0], 0.047);
      const c = sweets[(i + 8) % 5];
      const flag = cone(b, c, i, y - 0.54, 0, 0.026, 1.074, 0.5);
      flag.scale.z = 0.1;
      bead(b, 0xfffca2, i + 0.51, y - 0.074, 0.03, 0.126);
    }
  }
}

export function outdoors({ base, road, pieces, paint, board, put, strip, turnSigns }) {
  const frost = road.id === 'frost',
    rand = rng(frost ? 680 : 331);
  sky(base, frost, paint, rand);
  const floor = new T.MeshPhongMaterial({
    map: paint(1024, 1024, (c, w, h) => floorArt(c, w, h, frost, rand)),
    side: T.DoubleSide,
    shininess: frost ? 21 : 3,
    specular: frost ? 0x56788a : 0x190d09,
    color: frost ? 0xbfcfff : 0xded6d5,
  });
  const curb = board(
    paint(128, 256, (c, w, h) => {
      c.fillStyle = frost ? '#6046d9' : '#ec3b49';
      c.fillRect(0, 0, w, h);
      c.fillStyle = frost ? '#5cfff5' : '#fffed6';
      c.fillRect(0, 0, w, h / 2);
    }),
  );
  const beam = new T.MeshBasicMaterial({ color: frost ? 0x335aa4 : 0x933956, side: T.DoubleSide });
  const rail = new T.MeshBasicMaterial({ color: frost ? 0xa5ffff : 0xffbc25, side: T.DoubleSide });
  const horizon = paint(512, 512, (c, w, h) => {
    c.fillStyle = frost ? '#6981cf' : '#13bacd';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 380; i++) {
      c.fillStyle = i % 4 ? '#b7ffff55' : '#ffffffba';
      c.fillRect(w * rand(), h * rand(), rand() * 38 + 2, 1 + rand() * 3);
    }
  });
  horizon.repeat.set(28, 28);
  const sea = new T.Mesh(new T.PlaneGeometry(950, 950), board(horizon));
  sea.rotation.x = -PI / 2;
  sea.position.y = -3.6;
  base.add(sea);
  const distant = group(base),
    updates = [];
  if (frost) {
    const ice = board(paint(1024, 512, iceArt));
    for (const [from, to] of road.ice)
      strip(base, from, to - from, to - from, (j) => [j ? 8.67 : -8.67, 0.019], ice, 4);
    for (let i = 0; i < 38; i++) {
      const p = road.at((i * L) / 38, -(47 + rand() * 18));
      const h = 24 + rand() * 32;
      cone(distant, 0x3385c5, p.x, h / 2 - 8, p.z, 15 + rand() * 14, h);
      cone(distant, 0xc2e2ff, p.x, h * 0.78 - 7, p.z, 12.1, h * 0.465);
    }
    // Snow is deterministic in race time, including slow-motion playback.
    const dots = new T.BufferGeometry(),
      p = [];
    for (let j = 0; j < 9600; j++) p.push(rand() * 340 - 94, rand() * 54 - 1, rand() * 316 - 206);
    dots.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    const flakes = new T.Points(
      dots,
      new T.PointsMaterial({
        color: 0xffffff,
        size: 0.144,
        opacity: 0.9,
        transparent: true,
        depthWrite: false,
      }),
    );
    base.add(flakes);
    updates.push((t) => {
      flakes.position.set(3 * sin(0.7 * t), -(((t + 6) * 2.41) % 20), 0);
    });
  } else {
    updates.push(ferris(base, -26, -102, 0.37));
    updates.push(ferris(base, 218, 18, -0.69));
    for (const [x, z] of [
      [132, -138],
      [43, 87],
      [109, -11],
    ]) {
      const b = group(distant, x, -4, z);
      bead(b, 0xe5a65b, 0, 0, 0, 9, 3.9, 9);
      lighthouse(b);
    }
  }
  bake(distant, false);
  for (let i = 0; i < 36; i++) {
    const s = i * 18,
      chunk = group(base),
      g = group(chunk);
    pieces.push({ g: chunk, s: s + 9 });
    strip(chunk, s, 18, 18, (j) => [j ? 9.37 : -9.37, 0], floor);
    turnSigns(chunk, s);
    for (const k of [-1, 1]) {
      strip(chunk, s, 18, 18, (j) => [8.71 * k, j * 0.56], curb, 5);
      strip(chunk, s, 18, 18, (j) => [(8.71 + 0.65 * j) * k, 0.56], curb, 5);
      strip(chunk, s, 18, 18, (j) => [9.32 * k, j * -0.77], beam);
      strip(chunk, s, 18, 18, (j) => [8.88 * k, 1.13 + j * 0.12], rail);
      for (let v = 0; v < 18; v += 4.5) {
        const b = put(group(g), s + v, k * 9.064);
        box(b, frost ? 0x373a85 : 0x663751, 0, 0.73, 0, 0.425, 1.622, 0.394);
        box(b, frost ? cyan : milk, 0, 1.51, 0, 0.466, 0.23, 0.427);
        box(b, 0x254479, 0, -6.4, 0, 0.54, 13.2, 0.636);
      }
      const tall = put(group(g), s + 3, k * 9.56);
      cyl(tall, frost ? 0x363777 : 0x393358, 0, 2.45, 0, 0.128, 5);
      cyl(tall, frost ? pink : mango, 0, 3.82, 0, 0.159, 1.21);
      bead(tall, 0xfff590, 0, 5.13, 0, 0.376, 0.55, 0.376);
      cone(tall, frost ? 0x4b437f : 0xff5264, 0, 5.72, 0, 0.52, 0.377);
      const place = (at, offset) => {
        const o = put(group(g), s + at, k * offset, -0.54);
        o.rotation.x = 0;
        return o;
      };
      if (frost) {
        const shelf = place(9, 17.3);
        bead(shelf, 0x4898d6, 0, -8.8, 0, 9.1, 11.59, 15.34);
        bead(shelf, 0xd1edff, 0, 0.24, 0, 8.5, 2.06, 14.22);
        for (let j = 0; j < 4; j++) {
          const rise = 4 + rand() * (i % 7 === 4 ? 3 : 12);
          const b = place(rand() * 17, 15.6 + rand() * 7.7);
          cone(
            b,
            [0x4499ff, 0x8081f8, 0x55d5ff, 0x77f1ff][j],
            0,
            rise * 0.4,
            0,
            1.99 + rand() * 1.3,
            rise,
            0.25,
          ).rotation.z = k * 0.214;
        }
        const b = place(7, 12.36);
        b.position.y += 1.68;
        if ((i + k + 2) % 6 === 0) {
          coneHead(b);
          b.rotation.y += k * -0.75;
        } else {
          pine(b);
          b.scale.setScalar(0.57 + rand() * 0.81);
        }
      } else {
        const p = place(8, 16);
        p.rotation.y += k * -1.3;
        if ((i + (k === 1 ? 2 : 0)) % 4 === 1) {
          box(p, 0x673958, 0, -3, 0, 10, 6, 7);
          booth(p, sweets[i % 5]);
        } else if (i % 3 !== 1) {
          const sand = place(8, 16.5);
          bead(sand, 0xffd28b, 0, -5, 0, 6.6, 5.78, 8.6);
          palm(p);
          p.scale.setScalar(0.84 + rand() * 0.68);
          if (i % 3 === 2) {
            const b = place(13, 14);
            mascot(b, 'crab');
            b.rotation.y += k * -0.61;
          }
        }
      }
    }
    if (frost ? (i >= 6 && i <= 8) || (i >= 22 && i <= 24) || i === 33 : i % 3 === 1) {
      overhead(g, put, s + 4, frost);
      if (frost) overhead(g, put, s + 13, true);
    }
    bake(g, false);
  }
  return (q) => {
    horizon.offset.x = sin(q.t * 0.36) * 0.041;
    for (const update of updates) update(q.t);
  };
}
