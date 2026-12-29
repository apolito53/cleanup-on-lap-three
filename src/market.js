import * as T from 'three';
import {
  group,
  box,
  cyl,
  cone,
  bar,
  bead,
  ball,
  ink,
  steel,
  milk,
  rubber,
  bake,
  vec,
  clamp,
  PI,
  cos,
  sin,
} from './cast.js';
import { rng, diff, objX } from './race.js';
import { patrols } from './courses.js';
import { tripWorld, tripProp, rigProp, moveProp } from './trip-world.js';
import { warehouseHall } from './warehouse.js';
import { outdoors, mascot, display } from './outdoors.js';
const rand = rng(53),
  pick = (a) => a[Math.floor(rand() * a.length)];
const hot = ['#ff5820', '#30c077', '#ff982a', '#00a7d5', '#d83845', '#905ed5'];
export function paint(w, h, draw) {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  const c = el.getContext('2d');
  draw(c, w, h);
  const tx = new T.CanvasTexture(el);
  tx.colorSpace = T.SRGBColorSpace;
  tx.wrapT = tx.wrapS = T.RepeatWrapping;
  tx.anisotropy = 4;
  return tx;
}
function rect(c, col, x, y, w, h) {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
}
function checker(c, x, y, n, m, t) {
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++)
      rect(c, (i + j) % 2 ? '#101834' : '#ffffff', x + i * t, y + j * t, t + 1, t + 1);
}
function title(c, txt, x, y, size, max, fill = '#fff', stroke = '#17223d', line = 6) {
  c.save();
  c.fillStyle = fill;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = 'italic 1000 ' + size + 'px Arial,sans-serif';
  c.lineWidth = line;
  c.lineJoin = 'round';
  c.strokeStyle = stroke;
  if (line) c.strokeText(txt, x, y + 2, max);
  c.fillText(txt, x, y, max);
  c.restore();
}
function place(at, g, s, x = 0, h = 0, dir = 0) {
  let p = at(s, x, h);
  g.position.set(p.x, p.y, p.z);
  g.rotation.set(p.dy, p.yaw + dir, 0, 'YXZ');
  return g;
}
const flat = new T.PlaneGeometry();
function placard(g, tx, x, y, z, w, h, rot = 0) {
  let m = new T.Mesh(
    flat,
    new T.MeshBasicMaterial({ map: tx, side: T.DoubleSide, transparent: false, alphaTest: 0.38 }),
  );
  m.position.set(x, y, z);
  m.rotation.y = rot;
  m.scale.set(w, h, 1);
  g.add(m);
  // A sign read from either direction needs two printed faces.
  m.material.side = T.FrontSide;
  const reverse = m.clone();
  reverse.rotation.y += PI;
  g.add(reverse);
  return m;
}
function tiles(c, w, h) {
  rect(c, '#bed7e4', 0, 0, w, h);
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 8; j++) {
      let x = (i * w) / 12,
        y = (j * h) / 8;
      rect(c, (i + j) % 2 ? '#e5edf2' : '#f5f7f7', x, y, w / 12 - 2, h / 8 - 2);
      rect(c, '#b9cfdd', x, y, 1, h / 8);
      rect(c, '#b9cfdd', x, y, w / 12, 1);
    }
  for (let k of [-1, 1]) {
    c.save();
    if (k < 0) {
      c.translate(w, 0);
      c.scale(-1, 1);
    }
    let glow = c.createLinearGradient(0, 0, w * 0.38, 0);
    glow.addColorStop(0, '#154163aa');
    glow.addColorStop(0.36, '#5492bc46');
    glow.addColorStop(1, '#68b9f500');
    rect(c, glow, 0, 0, w * 0.38, h);
    for (let i = 0; i < 130; i++)
      rect(
        c,
        pick(['#b2403215', '#ed98051f', '#155b9416', '#1c38781b']),
        rand() * w * 0.14,
        rand() * h,
        rand() * w * 0.11,
        2 + rand() * 5,
      );
    rect(c, '#172d54', w * 0.048, 0, w * 0.023, h);
    rect(c, '#fab928', w * 0.076, 0, w * 0.012, h);
    for (let i = 0; i < 12; i++) rect(c, '#ffe064', w * 0.049, (i * h) / 12, w * 0.02, h / 24);
    rect(c, '#41b3ce', w * 0.092, 0, w * 0.003, h);
    for (let i = 0; i < 4; i++) rect(c, '#62a8c486', w * 0.357, (i * h) / 4, w * 0.006, h / 8);
    c.restore();
  }
}
function shelf(c, w, h, t) {
  rect(c, '#273d57', 0, 0, w, h);
  const packs = [
    '#e83e50',
    '#ff8f29',
    '#fcce49',
    '#54c8bb',
    '#50aa56',
    '#57afeb',
    '#2161aa',
    '#9e4785',
    '#ff5226',
    '#f8e8bc',
  ];
  for (let j = 0; j < 6; j++) {
    let top = 235 * j,
      sz = 0,
      x = 0;
    for (let i = 0; i < 9; i++) {
      let color =
          t === 3
            ? pick(['#43beff', '#f2f6fb', '#0098bc', '#4ebedf'])
            : i % 5
              ? pick(packs)
              : hot[t],
        accent = pick(['#fff8ca', '#fbfcff', '#ffee9d']),
        mode = Math.floor(rand() * 4);
      let n = 2 + Math.floor(rand() * 3),
        hh = 100 + rand() * 80;
      if (j === 0) n = 1;
      sz = 228 / n;
      for (let a = 0; a < n; a++) {
        x = i * 228 + a * sz;
        let y = top + 210 - hh;
        if (j === 0) {
          rect(c, '#be8c5d', x, top + 18, sz - 4, 181);
          rect(c, '#f5c38c', x + sz * 0.45, top + 18, sz * 0.14, 178);
          rect(c, '#ffedd1', x + sz * 0.12, top + 94, sz * 0.29, 50);
          continue;
        }
        if (mode === 2) {
          rect(c, color, x + sz * 0.18, y - 19, sz * 0.55, 34);
          rect(c, accent, x + sz * 0.26, y - 23, sz * 0.42, 12);
        }
        rect(c, color, x, y, sz - 4, hh);
        rect(c, accent, x, y + hh * 0.15, sz - 4, 8);
        if (mode < 2) {
          c.beginPath();
          c.ellipse(x + sz * 0.45, y + hh * 0.45, sz * 0.343, hh * 0.199, 0, 0, PI * 2);
          c.fillStyle = accent;
          c.fill();
          rect(c, color, x + sz * 0.23, y + hh * 0.424, sz * 0.45, 8);
        } else rect(c, accent, x + sz * 0.128, y + hh * 0.43, sz * 0.67, hh * 0.34);
        rect(c, '#22284746', x + sz * 0.76, y, sz * 0.24, hh);
        rect(c, '#ffffff4c', x + 3, y + 2, sz * 0.09, hh * 0.98);
        for (let k = 0; k < 2; k++)
          rect(c, '#ffffffac', x + sz * 0.12, y + hh * 0.8 + k * 7, sz * 0.46, 3);
      }
    }
    let shade = c.createLinearGradient(0, top, 0, top + 220);
    shade.addColorStop(0, '#192843bf');
    shade.addColorStop(0.5, '#26314a05');
    shade.addColorStop(1, '#10284d55');
    rect(c, shade, 0, top, w, 219);
    rect(c, '#f7fbef', 0, top + 202, w, 8);
    rect(c, j % 3 === 2 ? hot[t] : '#ee662a', 0, top + 210, w, 17);
    rect(c, '#613942', 0, top + 227, w, 7);
    for (let j = 0; j < 12; j++) {
      rect(c, '#fffdec', j * 175 + 42, top + 208, 56, 17);
      rect(c, '#434058', j * 175 + 47, top + 212, 22, 6);
    }
  }
  for (let x of [0, 1005, 2014]) {
    rect(c, '#13304a', x, 0, 36, h);
    rect(c, '#2286a6', x, 0, 23, h);
    rect(c, '#75bec6', x, 0, 6, h);
  }
  const shade = c.createLinearGradient(0, h - 115, 0, h);
  shade.addColorStop(0, '#08234900');
  shade.addColorStop(1, '#051538bb');
  rect(c, shade, 0, h - 115, w, 115);
}
function ribbon(at, g, start, length, steps, fn, material, repeat = 1) {
  let p = [],
    uv = [],
    idx = [];
  for (let i = 0; i <= steps; i++) {
    let t = i / steps,
      s = start + t * length;
    for (let j of [0, 1]) {
      const [x, h] = fn(j, t);
      let v = at(s, x, h);
      p.push(v.x, v.y, v.z);
      uv.push(j, (1 - t) * repeat);
    }
    if (i < steps) {
      let n = 2 * i;
      idx.push(n, n + 1, n + 3, n + 3, n + 2, n);
    }
  }
  let geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  let m = new T.Mesh(geo, material);
  g.add(m);
  return m;
}
const board = (map) => new T.MeshBasicMaterial({ map, side: T.DoubleSide });
function archTexture(name, col) {
  return paint(1024, 172, (c, w, h) => {
    rect(c, '#12203c', 0, 0, w, h);
    rect(c, hot[col], 0, 8, w, h - 19);
    rect(c, '#ffffff', 0, 9, w, 6);
    rect(c, '#ffdd43', 0, h - 18, w, 7);
    checker(c, 0, 16, 3, 4, 34);
    checker(c, w - 102, 16, 3, 4, 34);
    title(c, name, 512, 89, 116, 775, 'white', '#1b223f', 13);
  });
}
function sticker(t, col) {
  return paint(384, 256, (c, w, h) => {
    rect(c, '#fffefa', 0, 0, w, h);
    rect(c, hot[col], 9, 8, w - 18, h - 16);
    title(c, t, 192, h / 2, 88, 326, '#fff5a9', '#182444', 11);
    rect(c, '#fffdce', 48, 207, w - 96, 6);
    rect(c, '#fffdce', 48, 42, w - 96, 6);
  });
}
function floorLabel(strip, g, s, x, w, l, mt, h = 0.03, rise = 0) {
  return strip(g, s - l, l, 6, (j, t) => [x + (j - 0.5) * w, h + rise * t], mt);
}
export function market(scn, road) {
  const { at, obstacles, signs, length, edge } = road;
  const put = place.bind(null, at),
    strip = ribbon.bind(null, at);
  const bulk = road.id === 'warehouse';
  const trip = !!road.zones;
  const outside = trip || road.id === 'frost' || road.id === 'pier';
  let ambient, camera;

  const base = group(scn),
    pieces = [],
    arches = [],
    props = [];
  const curb = board(
    paint(64, 128, (c, w, h) => {
      rect(c, '#fcf9f1', 0, 0, w, h);
      rect(c, '#ed492e', 0, 0, w, 64);
      rect(c, '#223453', 0, 0, 13, h);
      rect(c, '#ffffff66', 53, 0, 11, h);
    }),
  );
  const zip = board(
    paint(384, 512, (c, w, h) => {
      rect(c, '#009fae', 0, 0, w, h);
      for (let y = 0; y < h; y += 128) {
        c.fillStyle = '#b0fffb';
        c.beginPath();
        c.moveTo(15, y + 74);
        c.lineTo(192, y + 12);
        c.lineTo(369, y + 74);
        c.lineTo(369, y + 122);
        c.lineTo(192, y + 65);
        c.lineTo(15, y + 122);
        c.fill();
      }
      for (let x of [0, 373]) rect(c, '#00ffeb', x, 0, 11, h);
    }),
  );
  const ramp = board(
    paint(384, 416, (c, w, h) => {
      rect(c, '#f04c1e', 0, 0, w, h);
      checker(c, 0, 0, 16, 2, 24);
      for (let y = 48; y < h; y += 118) {
        c.fillStyle = '#ffdf4a';
        c.beginPath();
        c.moveTo(27, y + 73);
        c.lineTo(192, y + 13);
        c.lineTo(357, y + 73);
        c.lineTo(357, y + 118);
        c.lineTo(192, y + 60);
        c.lineTo(27, y + 118);
        c.fill();
      }
      for (let x of [0, 372]) rect(c, '#fffcbb', x, 0, 12, h);
    }),
  );
  const share = board(paint(1024, 128, (c, w, h) => checker(c, 0, 0, 16, 2, 64)));
  if (bulk) share.map.repeat.x = 2;
  floorLabel(strip, base, 0.87, 0, edge * 2 + 1.6, 1.91, share);
  const chev = paint(256, 180, (c, w, h) => {
    rect(c, '#162545', 0, 0, w, h);
    for (let x of [0, 80, 160]) {
      c.fillStyle = '#ffda3c';
      c.beginPath();
      c.moveTo(x + 79, 14);
      c.lineTo(x + 26, 14);
      c.lineTo(x, 90);
      c.lineTo(x + 26, 166);
      c.lineTo(x + 79, 166);
      c.lineTo(x + 51, 90);
      c.fill();
    }
  });
  function turnSigns(g, s) {
    const k = at(s + 9).k;
    if (Math.abs(k) > (bulk ? 0.012 : 0.017)) {
      for (let v of [4, 10, 16]) {
        let sign = put(group(g), s + v, -Math.sign(k) * (edge + 0.45), 1.74);
        let a = placard(sign, chev, 0, 0, 0, 3.06, 1.8, -Math.sign(k) * 1.02);
        if (k > 0) {
          a.scale.x *= -1;
          sign.children[1].scale.x *= -1;
        }
      }
    }
  }
  if (trip) {
    camera = tripWorld({ base,road,pieces,paint,put,strip,turnSigns,board });
  } else if (bulk) {
    warehouseHall({ base, road, pieces, arches, paint, board, put, strip, placard, turnSigns });
  } else if (outside) {
    ambient = outdoors({ base, road, pieces, paint, board, put, strip, turnSigns });
  } else {
    let tx = paint(1536, 1024, tiles);
    let floor = new T.MeshPhongMaterial({
      map: tx,
      side: T.DoubleSide,
      color: 0xc9d1d9,
      specular: 0x718b9b,
      shininess: 22,
    });
    let topmat = board(
      paint(1024, 512, (c, w, h) => {
        rect(c, '#70aec9', 0, 0, w, h);
        for (let i = 0; i < 10; i++) {
          rect(c, i < 3 || i > 6 ? '#86b1c7' : '#b1e8f8', i * 102, 0, 99, h);
          rect(c, '#a9d0db', i * 102, 0, 5, h);
        }
        rect(c, '#d4f6ff', 368, 0, 288, h);
        rect(c, '#b4dcea', 507, 0, 10, h);
        rect(c, '#41799e', 0, 0, w, 9);
      }),
    );
    const shelves = hot.map((_, j) => {
      let mt = paint(2048, 1410, (...p) => shelf(...p, j));
      mt.center.set(0.5, 0.5);
      mt.rotation = Math.PI / 2;
      return board(mt);
    });
    const ads = ['2 for 1', 'FRESH!', 'HOT!', 'ICE ICE', '99¢', 'WOOF!', 'MOO!', 'OOPS!'];
    // Shopfront chunks follow the track so even the inside hairpins stay flush.
    for (let i = 0; i < 36; i++) {
      let s = i * 18,
        g = group(base),
        steelwork = group(g),
        idx = signs.findLastIndex(([k]) => k <= s + 8),
        col = signs[idx][2];
      pieces.push({ g, s: s + 9 });
      strip(g, s, 18, 15, (j) => [j ? 9.7 : -9.7, 0], floor, 1.5);
      strip(g, s, 18, 10, (j) => [j ? 12 : -12, 10.2], topmat, 2);
      for (let k of [-1, 1]) {
        const shelfGeo = strip(g, s, 18, 12, (j) => [k * 9.126, j ? 9.96 : 0.21], shelves[col], 1);
        // Unroll the side of the aisle once along each shelf.
        let uv = shelfGeo.geometry.attributes.uv;
        for (let j = 0; j < uv.count; j++) uv.setXY(j, j % 2, 1 - Math.floor(j / 2) / 12);
        strip(g, s, 18, 12, (j) => [8.69 * k, 0.46 * j], curb, 6);
        strip(g, s, 18, 12, (j) => [(8.69 + 0.51 * j) * k, 0.46], curb, 6);
        for (let v of [0, 9]) {
          const b = put(group(steelwork), s + v, k * 8.99);
          box(b, 0x2b6081, 0, 5, 0, 0.32, 10, 0.26);
          box(b, 0xffb112, -k * 0.033, 1.014, 0, 0.35, 1.24, 0.31);
        }
        if (i % 2 === 0) {
          let b = put(group(g), s + 5, k * 7.05, 6.58);
          placard(b, sticker(ads[idx], col), 0, 0, 0, 3.15, 2.1, -k * 0.42);
          let m = put(group(steelwork), s + 5, k * 7.05, 7.53);
          box(m, 0x3a5574, 0, 1.22, 0, 0.061, 2.57, 0.061);
        }
      }
      for (let v of [0, 6, 12]) {
        let b = put(group(steelwork), s + v);
        box(b, 0x2e6383, 0, 9.94, 0, 19.3, 0.27, 0.19);
        for (let k of [-1, 1]) {
          bar(b, 0x45809d, [k * 8.9, 7.43, 0], [k * 6.25, 9.99, 0], 0.092);
          let lamp = put(group(steelwork), s + v + 2.8, k * 4.25, 9.19);
          box(lamp, 0x6999a8, 0, 0, 0, 0.88, 0.2, 4.79);
          box(lamp, 0xffffff, 0, -0.113, 0, 0.811, 0.14, 4.6);
          for (let z of [-1.8, 1.8]) box(lamp, ink, 0, 0.45, z, 0.037, 0.81, 0.037);
        }
      }
      turnSigns(g, s);
      bake(steelwork, false);
    }
  }
  // Club 53 builds its own overhead aisle markers with the roof trusses.
  const standardSigns = bulk ? [] : signs;
  for (let [i, [s, name, col]] of standardSigns.entries()) {
    let z = put(group(base), s),
      steelwork = group(z),
      w = i ? 12.95 : edge * 2 + .9;
    arches.push({ s, g: z });
    if (!outside)
      for (let k of [-1, 1]) {
        box(steelwork, ink, k * 5.1, 8.15, 0, 0.115, 3.69, 0.098);
        if (!i) {
          box(steelwork, 0xfe511b, k * 8.31, 3.1, 0, 0.49, 6.2, 0.68);
          box(steelwork, ink, k * 8.31, 3.1, 0.34, 0.19, 6.2, 0.03);
        }
      }
    const height = outside ? 8.35 : 6.59;
    if (outside) {
      for (const k of [-1, 1]) {
        box(steelwork, ink, k * (edge + 0.94), 4.06, 0, 0.34, 8.7, 0.35);
        box(
          steelwork,
          road.id === 'frost' ? 0x17dcff : 0xff5353,
          k * (edge + 0.94),
          4.16,
          0.14,
          0.19,
          8.35,
          0.17,
        );
        bar(steelwork, ink, [k * (edge + 0.94), 5.9, 0], [k * 6.3, 8.35, 0], 0.12);
        bead(steelwork, 0xffe256, k * (edge + 0.94), 8.76, 0, 0.4);
      }
      box(steelwork, ink, 0, height, 0, edge*2+2, 0.22, 0.24);
      for (let k = -7; k <= 7; k++)
        bead(steelwork, k % 2 ? 0xffff95 : 0xff8654, (k * w) / 15, height + 1.16, 0, 0.115);
    }
    box(steelwork, 0x192341, 0, height, 0, w, 2.29, 0.261);
    bake(steelwork, false);
    placard(z, archTexture(name, col), 0, height, 0.143, w, 2.29);
  }
  const gift = paint(192, 192, (c, w, h) => {
    rect(c, '#fff29d', 0, 0, w, h);
    rect(c, '#ff881c', 7, 7, 178, 178);
    rect(c, '#ffc81a', 10, 10, 172, 149);
    title(c, '?', 95, 103, 164, 159, '#fff', '#b92e19', 13);
  });
  const starBox = new T.BoxGeometry(1.24, 1.23, 1.08),
    starM = board(gift);
  // Comic alarm over the actual moving vehicle, visible to the whole grid.
  const alarmMap = paint(176, 176, (c) => {
    c.translate(88, 88);
    c.lineJoin = 'round';
    c.beginPath();
    for (let i = 0; i < 26; i++) {
      const a = (i * PI) / 13,
        r = i % 2 === 0 ? 79 : 56;
      c.lineTo(r * cos(a), r * sin(a));
    }
    c.closePath();
    c.strokeStyle = '#111a37';
    c.lineWidth = 10;
    c.stroke();
    c.fillStyle = '#ffdb1b';
    c.fill();
    c.rotate(-0.15);
    title(c, '!', 0, 3, 125, 112, '#ff4827', '#101531', 10);
  });
  const alarmMat = new T.SpriteMaterial({ map: alarmMap, transparent: true, depthWrite: false });
  const templates = {};
  for (let kind of new Set(obstacles.map((o) => o.type))) {
    if (kind === 'zip' || kind === 'ramp') continue;
    let g = group();
    if (trip && kind !== 'gift') tripProp(g, road.id, kind);
    else if (outside && kind === 'stack') display(g, road.id);
    else if (outside && kind !== 'gift') mascot(g, kind);
    else if (kind === 'stack') {
      box(g, 0xe1a973, 0, 0.159, 0, 2.4, 0.3, 1.28);
      box(g, 0xffdb42, 0, 0.27, 0, 2.46, 0.156, 1.37);
      for (let j = 0; j < 4; j++)
        for (let k = 0; k < 4 - j; k++) {
          let x = (k - 1.5 + j * 0.5) * 0.572,
            y = 0.609 + 0.541 * j;
          cyl(g, 0xe33927, x, y, 0, 0.286, 0.532);
          cyl(g, milk, x, y, 0, 0.289, 0.229);
          cyl(g, 0xceecff, x, y + 0.251, 0, 0.293, 0.048);
          bead(g, 0xf53b1a, x, y, 0.279, 0.117, 0.109, 0.035);
          bead(g, 0x198739, x + 0.04, y + 0.105, 0.288, 0.06, 0.031, 0.043);
        }
    }
    if (kind === 'cleaner') {
      for (let [C, y, w, h] of [
        [ink, 0.21, 1.01, 0.33],
        [0x068598, 0.56, 1, 0.57],
        [0x40ede8, 0.86, 0.964, 0.17],
        [0xffffff, 0.98, 0.86, 0.14],
      ])
        cyl(g, C, 0, y, 0, w, h);
      for (let k of [-1, 1]) {
        cyl(g, ink, k * 0.73, 0.137, 0.56, 0.573, 0.17);
        box(g, ink, k * 0.267, 0.666, 0.94, 0.342, 0.129, 0.065).rotation.z = 0.33 * k;
      }
      cyl(g, 0xf82916, 0, 1.11, 0.149, 0.13, 0.171);
    }
    if (kind === 'lift') {
      box(g, 0xffb119, 0, 0.895, 0, 2.61, 1.18, 1.63);
      box(g, ink, 0, 1.445, 0, 2.68, 0.133, 1.7);
      box(g, 0xffb119, -0.91, 1.8, 0, 0.7, 1.04, 1.56);
      box(g, ink, -0.41, 1.59, 0, 0.32, 0.51, 0.8);
      for (let k of [-1, 1]) {
        for (let x of [-0.85, 0.85]) {
          cyl(g, ink, x, 0.41, k * 0.825, 0.448, 0.29).rotation.x = PI / 2;
          cyl(g, steel, x, 0.409, k * 0.974, 0.262, 0.05).rotation.x = PI / 2;
        }
        box(g, ink, 1.18, 1.84, k * 0.66, 0.198, 3.48, 0.16);
        box(g, ink, -0.81, 2.13, k * 0.66, 0.119, 2.11, 0.122);
        box(g, steel, 2.16, 0.461, k * 0.66, 2.07, 0.139, 0.163);
      }
      box(g, 0xffb119, 0, 3.12, 0, 2.25, 0.17, 1.71);
      cyl(g, 0xff5213, -0.55, 3.32, 0, 0.144, 0.31);
      // Small and totally unqualified bird at the wheel
      ball(g, milk, 0.21, 1.89, 0, 0.386, 0.47, 0.411);
      ball(g, milk, 0.28, 2.422, 0, 0.346);
      ball(g, 0xff7900, 0.427, 2.4, 0.268, 0.291, 0.077, 0.228);
      for (let k of [-1, 1]) bead(g, ink, 0.24 + k * 0.155, 2.49, 0.276, 0.055);
    }
    if (kind === 'gift') {
      bar(g, 0xffdb58, [-0.29, 0.51, 0], [-0.29, 0.94, 0], 0.062);
      bar(g, 0xffdb58, [0.29, 0.51, 0], [0.29, 0.94, 0], 0.062);
      bar(g, 0xffdb58, [-0.289, 0.94, 0], [0.289, 0.94, 0], 0.062);
    }
    bake(g, false);
    if (kind === 'gift') g.add(new T.Mesh(starBox, starM));
    else if (trip) rigProp(g,kind);
    templates[kind] = g;
  }
  for (let o of obstacles) {
    if (o.type === 'zip' || o.type === 'ramp') {
      let jump = o.type === 'ramp';
      floorLabel(
        strip,
        base,
        o.s,
        o.x,
        jump ? 4.18 : 3.8,
        jump ? 4.35 : 5.8,
        jump ? ramp : zip,
        0.046,
        jump ? 0.73 : 0,
      );
      if (jump) {
        let b = put(group(base), o.s, o.x, 0.367);
        box(b, 0xc64318, 0, 0, 0, 4.15, 0.74, 0.13);
      }
      continue;
    }
    let g = templates[o.type].clone();
    base.add(g);
    put(g, o.s, o.x);
    let alarm;
    if (patrols[o.type]) {
      alarm = new T.Sprite(alarmMat);
      alarm.visible = false;
      base.add(alarm);
    }
    props.push({ g, o, alarm });
  }
  return {
    props,
    camera,
    arches,
    put,
    road,
    update(q, views, replay = false, events = []) {
      ambient?.(q);
      for (let p of pieces) {
        p.g.visible = views.some(
          (r) => Math.abs(diff(p.s - r.s - (replay ? -24 : 25), length)) < (bulk || trip ? 106 : 79),
        );
        if (p.g.visible && p.motion) for (const move of p.motion) move(q.t);
      }
      for (let { o, g, alarm } of props) {
        if (alarm) alarm.visible = false;
        g.visible =
          !q.broken[o.id] &&
          views.some((r) => Math.abs(diff(o.s - r.s - (replay ? -10 : 29), length)) < 55);
        if (!g.visible) continue;
        if (o.type === 'gift')
          put(g, o.s, o.x, 1.17 + 0.156 * sin(q.t * 4.2 + o.id), q.t * 1.78 + o.id * 0.186);
        if (patrols[o.type]) {
          const hit = q.panics?.[o.id],
            lift = o.type === 'lift';
          const t = hit ? q.t - hit.t : 2;
          const x = objX(o, q.t, hit);
          const dir = cos(q.t * (o.rate ?? patrols[o.type].rate) + o.s);
          const reverse = lift && dir < 0;
          // Pop to the side, hit the floor on one wheel, then settle.
          const arc = (start, length) => {
            const u = clamp((t - start) / length, 0, 1);
            return 4 * u * (1 - u);
          };
          const jump = arc(0, 0.335),
            bounce = arc(0.335, 0.186);
          const y = (lift ? 1.48 : 2.07) * jump + 0.28 * bounce;
          put(g, o.s, x, y, reverse ? PI : 0);
          if (o.type === 'swing') {
            // A horn sends the seat up the same arc while the anchors stay put.
            put(g,o.s,x);
            moveProp(g,o.type,q.t,o.s,x,dir);
            continue;
          }
          if (trip) moveProp(g,o.type,q.t,o.s,x,dir);
          else if (o.type === 'penguin') {
            g.rotation.y += dir * 1.04;
            g.rotation.z += 0.14 * sin(q.t * 8 + o.s);
            g.position.y += 0.08 + 0.1 * Math.abs(sin(q.t * 6 + o.s));
          } else if (o.type === 'crab') {
            g.position.y += 0.16 * Math.abs(sin(q.t * 10 + o.s));
            g.rotation.z += 0.12 * sin(q.t * 10 + o.s);
          } else if (o.type === 'duck') {
            g.rotation.y += dir * 0.86;
            g.rotation.z += 0.11 * sin(q.t * 4 + o.s);
            const popped = events.some(
              (e) => e.o === o.id && e.type === 'wham' && q.t >= e.t && q.t - e.t < 0.26,
            );
            g.scale.y = popped ? 0.68 : 1 + 0.04 * sin(q.t * 7 + o.s);
          }
          if (t >= 0 && t < 0.79) {
            g.rotation.z = hit.dir * (reverse ? -1 : 1) * (0.53 * jump - 0.27 * bounce);
            g.rotation.y +=
              hit.dir *
              (lift ? 0.42 * jump - 0.2 * bounce : PI * 2 * (1 - (1 - clamp(t / 0.48, 0, 1)) ** 2));
            const size = 1.87 * clamp((0.72 - t) * 6, 0, 1) * (0.75 + 0.4 * arc(0, 0.21));
            alarm.visible = size > 0.01;
            const p = at(o.s, x, y + (lift ? 4.44 : o.type === 'duck' ? 3.95 : 2.64));
            alarm.position.set(p.x, p.y, p.z);
            alarm.scale.setScalar(size);
          }
        }
      }
    },
  };
}
