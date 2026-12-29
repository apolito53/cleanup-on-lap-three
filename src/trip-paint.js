// Surface artwork in lane coordinates. One 24-unit repeat per scenery section.
import { rng } from './race.js';
const tau = Math.PI * 2;
function dot(c, color, x, y, a, b = a, angle = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, a, b, angle, 0, tau);
  c.fill();
}
function line(c, color, size, ...points) {
  c.strokeStyle = color;
  c.lineWidth = size;
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.stroke();
}
function rect(c, color, x, y, w, h) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
function noise(c, w, h, count, r, run = 1) {
  for (let i = 0; i < count; i++) {
    rect(c, i % 2 ? '#1122471a' : '#ffffff30', r() * w, r() * h, (1 + r() * 4) * run, 1 + r() * 3);
  }
}
const roads = {
  playground: ['#2792b5', '#6579bc', '#159b99', '#ffbb3c'],
  park: ['#deb78b', '#b27745', '#cda175'],
  stadium: ['#2ba463', '#c27b47', '#278954'],
  safari: ['#f4c879', '#a47755', '#277ca4'],
  candy: ['#ffb2d4', '#733931', '#ffdded'],
  moon: ['#abb0cd', '#9396b2', '#928ccc'],
};
const ground = {
  playground: ['#86c955', '#91d462', '#8bc745'],
  park: ['#86c84b', '#46c0db', '#c39647'],
  stadium: ['#1d893e', '#49a746', '#187545'],
  safari: ['#c7b34d', '#459852', '#15648a'],
  candy: ['#72ddc1', '#c3794a', '#eb9fc9'],
  moon: ['#888ba2', '#79778c', '#686493'],
};
export function backing(c, w, h, id, z) {
  const r = rng(z + 123);
  rect(c, ground[id][z], 0, 0, w, h);
  if (id === 'park' && z === 1) {
    for (let i = 0; i < 135; i++) {
      const x = r() * w,
        y = r() * h;
      line(c, i % 2 ? '#c1fffe77' : '#087cbe44', 2, [x, y], [x + 7, y + 2], [x + 19, y]);
    }
  } else {
    for (let i = 0; i < 60; i++)
      dot(c, i % 2 ? '#23163710' : '#fff7cc18', r() * w, r() * h, 5 + r() * 30, 2 + r() * 11);
    noise(c, w, h, 900, r);
  }
}
export function surface(c, w, h, id, z) {
  const r = rng(5317 + z),
    white = '#fffcf1';
  rect(c, roads[id][z], 0, 0, w, h);
  if (id === 'playground') {
    if (z === 3) {
      // Glossy, moulded plastic slide lanes.
      for (let i = 0; i < 5; i++) {
        const x = (i * w) / 5;
        const gloss = c.createLinearGradient(x, 0, x + w / 5, 0);
        for (const [p, col] of [
          [0, '#65274d66'],
          [0.13, '#ffffff55'],
          [0.18, '#ffffff0a'],
          [0.5, '#fff9c436'],
          [0.86, '#942f7700'],
          [1, '#69235e55'],
        ])
          gloss.addColorStop(p, col);
        rect(c, ['#f83d69', '#ff9031', '#ffda23', '#37daa6', '#39b3fe'][i], x, 0, w / 5 + 1, h);
        rect(c, gloss, x, 0, w / 5, h);
      }
    } else {
      for (let i = 0; i < 2; i++) {
        c.beginPath();
        c.arc(i * w, h / 2, 137, 0, tau);
        c.lineWidth = 12;
        c.strokeStyle = '#ffffff77';
        c.stroke();
        c.fillStyle = i ? '#fa626c' : '#ffad36';
        c.fill();
      }
      // A chalk hopscotch stripe, facing the oncoming pack.
      for (let j = 0; j < 8; j++) {
        const n = j % 3,
          x = w / 2 + (n === 0 ? 0 : n === 1 ? -36 : 36),
          y = 62 + Math.floor((j + 1) / 1.5) * 95;
        c.strokeStyle = '#f8ffdf96';
        c.lineWidth = 4;
        c.strokeRect(x - 36, y - 47, 72, 94);
        c.font = 'bold 44px sans-serif';
        c.textAlign = 'center';
        c.fillStyle = '#fffff9a1';
        c.fillText(String(8 - j), x, y + 16);
      }
    }
  } else if (id === 'park' && z === 1) {
    for (let i = 0; i < 19; i++) {
      const y = (i * h) / 19;
      rect(c, i % 2 ? '#f5b465' : '#e9a55a', 0, y, w, h / 19 - 3);
      rect(c, '#fff7ba', 0, y, w, 2);
      for (const x of [33, 52, w - 33, w - 52]) dot(c, '#85522e', x, y + 12, 3);
      for (let j = 0; j < 12; j++) rect(c, '#89341522', r() * w, y + 4 + r() * 23, r() * 126, 2);
    }
  } else if (id === 'park' || (id === 'safari' && z < 2)) {
    for (let i = 0; i < 180; i++)
      dot(c, i % 2 ? '#79432023' : '#ffecb152', r() * w, r() * h, 3 + r() * 7, 2 + r() * 5);
    for (let i = 0; i < 8; i++) {
      const x = (i % 2 ? 0.72 : 0.28) * w + 28 * Math.sin(i * 2.5),
        y = (i * h) / 8 + 36;
      if (id === 'safari') {
        dot(c, '#7d421d4c', x, y, 15, 12);
        for (let j = -1; j < 2; j++) dot(c, '#7d421d4c', x + j * 13, y - 17 + j * j * 4, 5, 7);
      } else {
        dot(c, z === 2 ? '#de6026' : '#ffff9966', x, y, 14, 6, i);
      }
    }
  } else if (id === 'stadium') {
    if (z !== 1) {
      rect(c, '#00372b30', 0, 0, w, h / 2);
      for (let j = 0; j < 2; j++) {
        rect(c, white, 0, (j * h) / 2, w, 5);
        for (let i = 1; i <= 4; i++)
          for (const x of [55, 195, w - 218, w - 78])
            if (z === 2) rect(c, white, x, (j * h) / 2 + (i * h) / 10, 23, 4);
      }
      if (z === 0) {
        c.strokeStyle = white;
        c.lineWidth = 5;
        c.beginPath();
        c.arc(w / 2, h / 2, 113, 0, tau);
        c.stroke();
        dot(c, white, w / 2, h / 2, 9);
      } else {
        for (const x of [144, w - 144]) {
          c.fillStyle = white;
          c.textAlign = 'center';
          c.font = 'italic 900 64px sans-serif';
          c.fillText('53', x, 194);
        }
      }
    } else {
      for (const k of [-1, 1]) {
        const x = w / 2 + k * 270;
        line(c, white, 6, [x, 0], [x, h]);
        c.save();
        c.translate(x, h / 2);
        c.rotate(Math.PI / 4);
        rect(c, white, -20, -20, 40, 40);
        c.restore();
      }
      for (const y of [0, (3 * h) / 4]) rect(c, '#ae6734', 110, y, w - 220, h / 4);
    }
  } else if (id === 'candy') {
    if (z === 1) {
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          const x = (w * i) / 4,
            y = (h * j) / 4;
          rect(c, '#ad6050', x + 3, y + 3, w / 4 - 6, h / 4 - 6);
          rect(c, '#884132', x + 8, y + 8, w / 4 - 13, h / 4 - 13);
          rect(c, '#9e5341', x + 19, y + 19, w / 4 - 38, h / 4 - 38);
        }
    } else {
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 4; j++) {
          c.fillStyle = ['#ff85ac', '#ffda71', '#7fdfd9', '#bba3ec'][(i + j) % 4];
          c.beginPath();
          c.roundRect((i * w) / 5 + 4, (j * h) / 4 + 4, w / 5 - 8, h / 4 - 8, 24);
          c.fill();
        }
      if (z === 2) rect(c, '#ffeff2b0', 0, 0, w, h);
      for (let i = 0; i < 74; i++) {
        const x = r() * w,
          y = r() * h,
          a = r() * tau;
        line(
          c,
          [white, '#ec4d93', '#fadf51', '#65cec4'][i % 4],
          5,
          [x, y],
          [x + Math.cos(a) * 13, y + Math.sin(a) * 13],
        );
      }
    }
  } else if (id === 'moon') {
    for (let i = 0; i < 34; i++) {
      const x = r() * w,
        y = r() * h,
        a = 4 + r() * 26;
      dot(c, '#dfdfef66', x, y, a, a);
      dot(c, '#3e396158', x, y + 2, a * 0.9, a * 0.87);
      dot(c, '#7b7f9a77', x, y + 5, a * 0.78, a * 0.77);
    }
    for (let i = 0; i < 60; i++)
      for (let x of [130, 201, 439, 510]) rect(c, '#252d592d', x, (h * i) / 60, 14, 4);
    for (const x of [45, w - 61])
      for (let i = 0; i < 6; i++) rect(c, '#9bfdfb', x, (h * i) / 6, 14, 59);
  } else {
    for (let j = 0; j < 4; j++) {
      const y = (j * h) / 4;
      rect(c, '#133459', 0, y, w, 6);
      rect(c, '#6fe4f3', 0, y + 7, w, 3);
      for (let x of [48, w - 48]) dot(c, '#adfaff', x, y + 34, 8);
    }
    for (let i = 0; i < 65; i++)
      dot(c, '#8affee21', r() * w, r() * h, r() * 70, 2 + r() * 13, r() * 2);
  }
  noise(c, w, h, id === 'stadium' ? 9200 : 2350, r);
  for (const x of [16, w - 24]) rect(c, '#fffbf7c7', x, 0, 8, h);
  for (const k of [0, 1]) {
    const grad = c.createLinearGradient(w * k, 0, w * k + (k ? -90 : 90), 0);
    grad.addColorStop(0, '#17103155');
    grad.addColorStop(1, '#16143400');
    rect(c, grad, k ? w - 90 : 0, 0, 90, h);
  }
}

// A wrapping background on a camera-centred cylinder, so each split screen
// gets its own horizon even if the racers are a whole habitat apart.
export const horizons = {
  moon: ['#0a0921', '#161335', '#534d78'],
  stadium: ['#214693', '#3b9ed9', '#ffdb9c'],
  park: ['#028acd', '#50c4fc', '#ffe3af'],
  playground: ['#1b79cf', '#59cafa', '#c9f3ff'],
  candy: ['#9c48db', '#f189bc', '#ffdfcd'],
  safari: ['#268cca', '#72d8ef', '#ffdfa6'],
  aquarium: ['#063266', '#217eb0', '#59d7de'],
};
export function panorama(c, w, h, id) {
  const r = rng(995),
    [top, mid, low] = horizons[id],
    grad = c.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, top);
  grad.addColorStop(0.36, mid);
  grad.addColorStop(0.513, low);
  grad.addColorStop(1, top);
  rect(c, grad, 0, 0, w, h);
  if (id === 'moon') {
    for (let i = 0; i < 1440; i++)
      dot(c, i % 3 ? '#c8d9ff99' : 'white', r() * w, r() * h * 0.57, r() ** 6 * 1.4 + 0.36);
    // Earth: a blue crescent of atmosphere, irregular continents and cloud bands.
    const x = 0.445 * w,
      y = 0.359 * h;
    c.save();
    c.translate(x, y);
    c.scale(1, 1.45);
    c.shadowColor = '#6bdcff';
    c.shadowBlur = 18;
    dot(c, '#95ecff', 0, 0, 56);
    c.shadowBlur = 0;
    dot(c, '#226bd0', 0, 0, 54);
    c.clip();
    for (const [a, b, size] of [
      [-30, -24, 20],
      [15, 19, 16],
      [32, -20, 22],
      [-13, 43, 14],
    ]) {
      for (let j = 0; j < 40; j++) {
        dot(
          c,
          j % 3 ? '#5ad1a5' : '#98d386',
          a + (r() - 0.5) * size * 1.7,
          b + (r() - 0.5) * size * 1.8,
          2 + r() * 7,
          4 + r() * 6,
        );
      }
    }
    for (let i = 0; i < 60; i++)
      dot(c, '#f4fcffa9', r() * 110 - 55, r() * 110 - 55, 4 + r() * 15, 1 + r() * 2, -0.26);
    const shade = c.createRadialGradient(-30, -23, 3, -25, -20, 79);
    shade.addColorStop(0, '#b3ffff33');
    shade.addColorStop(0.66, '#0043b122');
    shade.addColorStop(1, '#020733ed');
    dot(c, shade, 0, 0, 55);
    c.restore();
    for (let i = 0; i < 67; i++) dot(c, '#8582a9', r() * w, 0.54 * h, 32 + r() * 78, 10 + r() * 42);
  } else if (id === 'aquarium') {
    for (let i = 0; i < 90; i++) {
      c.save();
      c.translate(r() * w, h * 0.5);
      c.rotate(0.32);
      rect(c, '#94f9f611', 0, -h * 0.4, 8 + r() * 21, h * 0.46);
      c.restore();
    }
    for (let i = 0; i < 230; i++) {
      dot(c, '#a2fcfc22', r() * w, r() * h * 0.7, 1 + r() * 4);
      c.lineWidth = 0.7;
      c.strokeStyle = '#e8ffff66';
      c.stroke();
    }
  } else {
    for (let i = 0; i < 30; i++) {
      const x = r() * w,
        y = (0.29 + r() * 0.153) * h;
      for (let j = 0; j < 7; j++)
        dot(c, '#fffafaaf', x + j * 9, y - r() * 6, 10 + r() * 18, 5 + r() * 13);
    }
    for (let i = 0; i < 110; i++) {
      const y = 0.56 * h;
      dot(c, id === 'candy' ? '#e6a3da' : '#78b4ba', r() * w, y, 33 + r() * 66, 50 + r() * 41);
    }
    for (let i = 0; i < 90; i++)
      dot(
        c,
        id === 'candy' ? '#a780cb' : '#57a39b',
        r() * w,
        0.554 * h,
        22 + r() * 40,
        31 + r() * 28,
      );
  }
}
