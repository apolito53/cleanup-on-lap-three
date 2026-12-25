// Club 53. All fixed scenery is culled in aisle sections. The only moving
// equipment uses the same actors as Wholesale Warfare.
import * as T from 'three';
import { group, box, bake, ink, PI } from './shapes.js';
import { rng, warehouseSlot } from './race.js';
import { bulkDisplay } from './bulk-displays.js';

const navy = '#112442',
  white = '#fffdf0',
  yellow = '#ffcc20';
const colors = ['#ef3f25', '#00966c', '#ef7212', '#007cc3', '#e33749', '#7544bd'];
const steel = 0x25415d;
const aisle = 24;
const stock = [
  ['POP!', '#ef3e26'],
  ['SPLASH', '#067ace'],
  ['CRUNCH', '#ffa708'],
  ['SPUDS', '#57942f'],
  ['BERRIES', '#a12859'],
  ['JUICY', '#ea681b'],
  ['LIME', '#0a9472'],
  ['WHEAT', '#bc7f46'],
  ['MILK', '#3ca4eb'],
  ['COOL', '#1262a3'],
  ['FRESH', '#168aa2'],
  ['ICE', '#9e73cd'],
  ['MEGA', '#6942ad'],
  ['SOFT', '#26a39b'],
  ['CLUB 53', '#d82e31'],
  ['BULK', '#285484'],
];
const labels = [
  ['TWO TONS', '53.00'],
  ['BANANAS', '0.53'],
  ['CEREAL', '8.99'],
  ['ICE CREAM', '5.99'],
  ['ICE • 1 TON', '17.99'],
  ['96 ROLLS', '19.99'],
  ['CHICKEN', '4.99'],
  ['300 CANS', '29.99'],
  ['NO PARKING', 'DOCK 1'],
  ['HORN ZONE', 'DOCK 2'],
  ['HOT DOG', '1.50'],
  ['LAST CALL', '99¢'],
  ['NO BRAKES', 'EXIT'],
];
// A full bay is reserved for each sculpture. The same combo welcomes the
// starting grid and marks the downhill turn into the food court.
const endcaps = [
  [1, 1, 0],
  [7, -1, 5],
  [13, 1, 2],
  [30, -1, 1],
  [37, 1, 3],
  [43, -1, 4],
  [61, -1, 0],
  [68, 1, 5],
  [74, -1, 2],
];
function fill(c, color, x, y, w, h) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
function type(c, message, color, x, y, size, width, italic = false) {
  c.textBaseline = 'middle';
  c.textAlign = 'center';
  c.font = (italic ? 'italic ' : '') + '1000 ' + size + 'px Arial,sans-serif';
  c.fillStyle = color;
  c.fillText(message, x, y, width);
}

function concrete(c, w, h, cold, dock) {
  const rand = rng(117);
  fill(c, cold ? '#acd4e6' : dock ? '#949faa' : '#bcc6cf', 0, 0, w, h);
  for (let i = 0; i < 29000; i++) {
    const d = 1 + rand() * 2;
    fill(c, rand() < 0.5 ? '#23315113' : '#ffffff35', rand() * w, rand() * h, d, d);
  }
  for (let y = 0; y < h; y += h / 3) {
    fill(c, '#12284542', 0, y, w, 2);
    fill(c, '#ffffff65', 0, y + 2, w, 1);
  }
  for (let x = 0; x < w; x += w / 4) {
    fill(c, '#19375536', x, 0, 2, h);
    fill(c, '#ffffff5a', x + 2, 0, 1, h);
  }
  // Fluorescent pools and tire scuffs on the sealed slab.
  for (const x of [0.29, 0.71]) {
    for (const y of [0.25, 0.75]) {
      const light = c.createRadialGradient(w * x, h * y, 0, w * x, h * y, h * 0.34);
      light.addColorStop(0, '#ffffff77');
      light.addColorStop(1, '#ffffff00');
      fill(c, light, 0, 0, w, h);
    }
  }
  for (let j = 0; j < 11; j++) {
    const x = 140 + rand() * (w - 280),
      y = rand() * h;
    c.strokeStyle = '#14234011';
    c.lineWidth = 5;
    for (const dx of [-21, 21]) {
      c.beginPath();
      c.moveTo(x + dx, y);
      c.quadraticCurveTo(x + dx + 6, y + 62, x + dx + 38, y + 129);
      c.stroke();
    }
  }
  for (let side = 0; side < 2; side++) {
    c.save();
    if (side) {
      c.translate(w, 0);
      c.scale(-1, 1);
    }
    const shade = c.createLinearGradient(0, 0, 175, 0);
    shade.addColorStop(0, '#142036c9');
    shade.addColorStop(1, '#19264200');
    fill(c, shade, 0, 0, 175, h);
    fill(c, cold ? '#3ef1ff' : yellow, 26, 0, 10, h);
    fill(c, navy, 38, 0, 4, h);
    fill(c, cold ? '#c4f9fd' : yellow, 45, 0, 4, h);
    for (let y = 0; y < h; y += h / 4) {
      fill(c, '#ffffffb0', w / 3, y, 5, 68);
      if (dock) {
        fill(c, '#fac422', 49, y, 70, 45);
        fill(c, navy, 49, y + 45, 70, 45);
      }
    }
    c.restore();
  }
}

function ceiling(c, w, h) {
  fill(c, '#798fa5', 0, 0, w, h);
  for (let x = 0; x < w; x += 16) {
    fill(c, '#aec3cc', x, 0, 8, h);
    fill(c, '#576c83', x + 8, 0, 2, h);
  }
  for (let x of [100, 410, 720]) {
    fill(c, '#30485d', x - 6, 0, 216, h);
    const light = c.createLinearGradient(x, 0, x + 204, 0);
    light.addColorStop(0, '#9ecbe0');
    light.addColorStop(0.5, '#f2ffff');
    light.addColorStop(1, '#a9d7f6');
    fill(c, light, x, 0, 204, h);
    for (let i = 1; i < 4; i++) fill(c, '#8aabbd', x + 51 * i, 0, 3, h);
  }
  for (let y = 0; y < h; y += h / 4) fill(c, '#40526f', 0, y, w, 9);
}

function packaging(c, w, h, index) {
  const [label, color] = stock[index];
  fill(c, '#2b2d44', 0, 0, w, h);
  const nx = index % 2 ? 3 : 2,
    ny = index % 3 ? 3 : 2;
  const a = w / nx,
    b = h / ny;
  for (let y = 0; y < h - 1; y += b) {
    for (let x = 0; x < w - 1; x += a) {
      fill(c, color, x, y, a - 2, b - 3);
      fill(c, '#ffffff49', x, y, a - 1, 6);
      fill(c, white, x, y + 0.76 * b, a - 2, 0.11 * b);
      fill(c, '#00032d30', x, y + 0.9 * b, a - 2, 0.1 * b);
      if (index % 2 === 0) {
        c.beginPath();
        c.ellipse(x + a * 0.5, y + b * 0.44, a * 0.45, b * 0.26, -0.08, 0, PI * 2);
        c.fillStyle = white;
        c.fill();
      }
      type(c, label, index % 2 ? white : navy, x + a / 2, y + b * 0.46, b * 0.31, a * 0.8, true);
    }
  }
  const shade = c.createLinearGradient(0, 0, 0, h);
  shade.addColorStop(0, '#09182999');
  shade.addColorStop(0.29, '#00000000');
  shade.addColorStop(0.86, '#ffffff12');
  shade.addColorStop(1, '#00001842');
  fill(c, shade, 0, 0, w, h);
}

function placards(paint, name, index, color) {
  return paint(1024, 192, (c, w, h) => {
    fill(c, navy, 0, 0, w, h);
    fill(c, color, 6, 6, w - 12, h - 12);
    fill(c, white, 10, 10, w - 20, 6);
    fill(c, yellow, 10, h - 16, w - 20, 6);
    if (index === 0) {
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < 4; j++)
          for (const x of [18, 766])
            fill(c, (i + j) % 2 ? navy : white, x + i * 40, 16 + j * 40, 40, 40);
      type(c, name, navy, 514, 108, 126, 456, true);
      type(c, name, white, 510, 100, 126, 456, true);
    } else {
      fill(c, white, 13, 12, 154, h - 24);
      type(c, String(100 + index), navy, 90, 102, 84, 131);
      type(c, name, navy, 533, 107, 100, 660, true);
      type(c, name, white, 530, 101, 100, 660, true);
      fill(c, navy, w - 140, 16, 128, h - 32);
      type(c, 'CLUB', white, 948, 58, 37, 103, true);
      type(c, '53', yellow, 946, 126, 96, 104, true);
    }
  });
}

// Render steel, lighting and pallets in one instanced draw per section.
// Box dimensions below are measured in world units along the local tangent.
const unit = new T.BoxGeometry();
const matte = new T.MeshLambertMaterial();
function structure(g, put) {
  const transforms = [],
    tints = [];
  const obj = new T.Object3D();
  function beam(s, x, y, w, h, d, color, roll = 0) {
    put(obj, s, x, y);
    obj.rotation.z = roll;
    obj.scale.set(w, h, d);
    obj.updateMatrix();
    transforms.push(obj.matrix.clone());
    tints.push(color);
  }
  function finish() {
    const mesh = new T.InstancedMesh(unit, matte, transforms.length);
    const tint = new T.Color();
    transforms.forEach((m, i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, tint.set(tints[i]));
    });
    g.add(mesh);
  }
  return { beam, finish };
}

// One texture atlas and a single draw for all printed carton fronts in a bay.
function stockFaces(g, material, at) {
  const positions = [],
    coords = [],
    indices = [];
  function face(s, x, y, width, height, tile) {
    const i = positions.length / 3;
    const p = at(s, x, y);
    for (const v of [0, 1])
      for (const u of [0, 1]) {
        const d = Math.sign(x) * (u - 0.5) * width;
        positions.push(
          p.x + d * Math.sin(p.yaw),
          p.y + (v - 0.5) * height,
          p.z + d * Math.cos(p.yaw),
        );
        coords.push(
          ((tile % 4) + 0.004 + u * 0.992) / 4,
          1 - (Math.floor(tile / 4) + 0.996 - v * 0.992) / 4,
        );
      }
    indices.push(i, i + 1, i + 2, i + 2, i + 1, i + 3);
  }
  function finish() {
    if (!indices.length) return;
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new T.Float32BufferAttribute(coords, 2));
    geometry.setIndex(indices);
    g.add(new T.Mesh(geometry, material));
  }
  return { face, finish };
}

export function warehouseHall({
  base,
  road,
  pieces,
  arches,
  paint,
  board,
  put,
  strip,
  placard,
  turnSigns,
}) {
  const { edge, length, signs, at } = road;
  const rand = rng(5317);
  const slabs = [0, 1, 2].map(
    (k) =>
      new T.MeshPhongMaterial({
        map: paint(1024, 768, (c, w, h) => concrete(c, w, h, k === 1, k === 2)),
        side: T.DoubleSide,
        color: 0xcad0d9,
        specular: 0x60707b,
        shininess: 34,
      }),
  );
  const roof = board(paint(1024, 512, ceiling));
  const racks = board(
    paint(1536, 1024, (c) => {
      for (let i = 0; i < stock.length; i++) {
        c.save();
        c.translate((i % 4) * 384, Math.floor(i / 4) * 256);
        packaging(c, 384, 256, i);
        c.restore();
      }
    }),
  );
  const buffer = board(
    paint(64, 128, (c, w, h) => {
      fill(c, navy, 0, 0, w, h);
      fill(c, yellow, 0, 0, w, 64);
      fill(c, '#ffffff77', 52, 0, 7, h);
    }),
  );
  const prices = labels.map(([item, price]) =>
    paint(320, 232, (c, w, h) => {
      fill(c, navy, 0, 0, w, h);
      fill(c, white, 5, 5, w - 10, h - 10);
      fill(c, '#e12824', 10, 10, w - 20, 41);
      type(c, 'MEMBER SPECIAL', white, 160, 32, 27, 290, true);
      type(c, item, navy, 160, 85, 46, 282);
      type(c, price, '#101929', 157, 169, 107, 275);
    }),
  );
  const backdrop = new T.MeshBasicMaterial({ color: 0x263b54, side: T.DoubleSide });
  const coldWall = board(
    paint(512, 512, (c, w, h) => {
      const glass = c.createLinearGradient(0, 0, w, h);
      glass.addColorStop(0, '#3771a1');
      glass.addColorStop(0.42, '#77dff5');
      glass.addColorStop(0.44, '#badfeb');
      glass.addColorStop(0.85, '#235583');
      fill(c, glass, 0, 0, w, h);
      for (let i = 0; i < 4; i++) {
        fill(c, '#b9f7ff88', 0, i * 128, w, 10);
        fill(c, '#ffffff', 0, i * 128 + 2, w, 2);
      }
    }),
  );
  const dockWall = board(
    paint(256, 256, (c, w, h) => {
      fill(c, '#98a7b4', 0, 0, w, h);
      for (let j = 0; j < h; j += 16) {
        fill(c, '#526b82', 0, j, w, 5);
        fill(c, '#e4e6ee', 0, j + 4, w, 2);
      }
      for (const x of [0, w - 14]) fill(c, navy, x, 0, 14, h);
    }),
  );
  for (let start = 0; start < length; start += aisle) {
    const n = start / aisle,
      mid = start + aisle / 2;
    const section = signs.findLastIndex(([s]) => s <= mid);
    const cold = section === 3 || section === 4;
    const dock = section === 8 || section === 9;
    const theme = cold ? 1 : dock ? 2 : 0;
    const g = group(base);
    const { beam, finish } = structure(g, put);
    const cartons = stockFaces(g, racks, at);
    pieces.push({ s: mid, g });
    strip(g, start, aisle, 24, (j) => [(2 * j - 1) * (edge + 1.52), 0], slabs[theme]);
    strip(g, start, aisle, 12, (j) => [(2 * j - 1) * 25, 18.3], roof);
    for (const side of [-1, 1]) {
      const wall = edge + 0.89;
      strip(g, start, aisle, 16, (j) => [side * wall, 0.54 * j], buffer, 6);
      strip(g, start, aisle, 16, (j) => [side * (wall + 0.64 * j), 0.54], buffer, 6);
      const endcap = endcaps.find(([slot, k]) => slot === n && side === k);
      const gate = dock && (n + side) % 3 !== 0;
      const depth = endcap ? 29 : gate ? 17.4 : 20.2;
      strip(g, start, aisle, 12, (j) => [side * depth, j ? 18.4 : -1], backdrop);
      if (endcap) {
        // Widen the aisle right back to the endcap and close both returns.
        strip(g, start, aisle, 12, (j) => [side * (14 + j * 16), -0.09], slabs[0]);
        strip(g, start, aisle, 12, (j) => [side * (21 + j * 9), 18.1], roof);
        for (const s of [start, start + aisle]) beam(s, side * 24, 8.83, 11.6, 19.1, 0.36, steel);
        const display = bulkDisplay(endcap[2]);
        g.add(display);
        // Offset the first combo so the rack doesn't hide it from the grid.
        if (n === 1) put(display, mid + 3.3, side * 21.95, 0, -side * 0.73);
        else put(display, mid, side * 22.2, 0, -side * 0.84);
        beam(mid, side * 22, 11.65, 11.8, 0.28, 0.46, 0xffca17);
      } else {
        const beamColor = cold ? 0x5cdaff : 0xff5c0c;
        if (gate || cold) {
          const shutter = strip(
            g,
            start,
            aisle,
            16,
            (j) => [side * 17.23, j ? (gate ? 12 : 6.52) : 0],
            gate ? dockWall : coldWall,
          );
          const uv = shutter.geometry.attributes.uv;
          for (let i = 0; i < uv.count; i++) uv.setXY(i, (Math.floor(i / 2) / 16) * 3, i % 2);
        }
        for (let s = start; s < start + aisle; s += 8) {
          beam(s, side * 16.19, 7.5, 0.49, 15, 0.44, cold ? 0x0579ab : steel);
          beam(s, side * 16.19, 1.27, 0.68, 2.54, 0.68, 0xffb50b);
          if (gate) {
            beam(s + 4, side * 16.3, 12, 0.7, 0.6, 8.3, beamColor);
            beam(s + 4, side * 16.22, 9.8, 0.46, 0.42, 3, 0xffb916);
            beam(s + 4, side * 16.22, 6, 0.5, 1.6, 4.4, steel);
            beam(s + 4, side * 15.93, 6, 0.14, 1.22, 3.96, 0x72bfdf);
            continue;
          }
          for (let layer = cold ? 2 : 0; layer < 4; layer++) {
            const bottom = layer * 3.5 + 0.47;
            for (const delta of [2, 6]) {
              const d = s + delta;
              // The outside of each curve needs longer pallets than the inside.
              const span = 4 * (1 - side * at(d).k * 16.6);
              const width = span - 0.27;
              const index =
                (cold
                  ? 8
                  : dock
                    ? 12
                    : section === 1
                      ? 4
                      : section === 5
                        ? 12
                        : ((n + layer + (side + 1)) % 4) * 4) + Math.floor(rand() * 4);
              const h = 2.15 + rand() * 0.65;
              beam(d, side * 16.49, bottom, 1.17, 0.35, span + 0.22, beamColor);
              beam(d, side * 17.86, bottom + 0.29, 3.44, 0.22, width, 0xd5954a);
              beam(d, side * 17.92, bottom + 0.4 + h / 2, 3.28, h, width, stock[index][1]);
              cartons.face(d, side * 16.24, bottom + 0.4 + h / 2, width, h, index);
            }
          }
        }
      }
    }

    // Open-web roof trusses, luminous strips and fire suppression mains.
    for (const s of [start, mid]) {
      for (const y of [15.82, 18.02]) beam(s, 0, y, 43, 0.26, 0.38, steel);
      for (let i = -5; i < 5; i++)
        beam(s, i * 4 + 2, 16.92, 4.52, 0.16, 0.2, 0x405573, i % 2 ? 0.49 : -0.49);
      for (const k of [-1, 1]) {
        beam(s, k * 16.4, 14.73, 0.59, 2.69, 0.64, steel);
        beam(s + 6, k * 6.7, 14.69, 1.36, 0.34, 8, steel);
        beam(s + 6, k * 6.7, 14.45, 1.27, 0.19, 7.85, cold ? 0x9ffaff : 0xfffee4);
        for (const d of [3, 9]) beam(s + d, k * 6.7, 15.79, 0.072, 2.2, 0.09, steel);
        for (const d of [3, 9]) {
          const span = 6 * (1 - k * at(s + d).k * 10);
          beam(s + d, k * 10, 15.33, 0.21, 0.2, span + 0.34, 0xe22f24);
        }
      }
    }
    if (n % 2 === 0) {
      const side = n % 4 === 0 ? 1 : -1;
      const s = start + 9;
      const tag = put(group(g), s, side * 12.68, 7.64, -side * 0.54);
      placard(tag, prices[section], 0, 0, 0, 4.28, 3.1);
      beam(s, side * 12.68, 12.52, 0.072, 6.74, 0.072, ink);
    }
    turnSigns(g, start + 3);
    cartons.finish();
    finish();
  }

  for (const [i, [s, name, col]] of signs.entries()) {
    const g = put(group(base), s),
      frame = group(g);
    const w = i ? 18.5 : 29.8,
      h = i ? 3.47 : 4.75,
      y = i ? 9.48 : 9.14;
    arches.push({ s, g });
    for (const k of [-1, 1]) {
      box(frame, steel, k * w * 0.34, 13, 0, 0.16, 6.5, 0.22);
      if (!i) {
        box(frame, ink, k * 15.4, 5.73, 0, 1.34, 11.46, 1.2);
        box(frame, 0xff4a14, k * 15.36, 5.6, 0.61, 1.08, 11.19, 0.15);
        for (let j = 0; j < 5; j++)
          box(frame, 0xffde20, k * 15.36, j * 1.13 + 1, 0.71, 1, 0.52, 0.09);
      }
    }
    box(frame, ink, 0, y, 0, w + 0.22, h + 0.21, 0.57);
    bake(frame, false);
    placard(g, placards(paint, name, i, colors[col]), 0, y, 0.3, w, h);
  }
  const grid = board(
    paint(256, 256, (c, w, h) => {
      for (const x of [0, w - 10]) fill(c, white, x, 0, 10, h);
      fill(c, white, 0, h - 10, w, 10);
    }),
  );
  grid.alphaTest = 0.45;
  for (let i = 0; i < road.grid; i++) {
    const { s, x } = warehouseSlot(i);
    strip(base, s - 1.48, 2.96, 4, (j) => [x + (j - 0.5) * 2.59, 0.016], grid);
  }
}
