import { characters } from './rivals.js';
import { catalog, sameLook } from './looks.js';
import { specials } from './specials.js';

// A square, local-only souvenir. Draw the same posed model the player just assembled.
export function racingCard(c, look, portrait) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1200;
  const g = canvas.getContext('2d');
  const ink = '#061632',
    gold = '#ffdb2d',
    white = '#fffdf4';
  const paint = catalog.paint.findIndex((p) => p.id === look.paint);
  const preset = specials.find((s) => sameLook(s.look, look));
  const item = ['basket', 'hat', 'outfit', 'cargo', 'wheels', 'face', 'back', 'spoiler', 'paint']
    .map((k) => catalog[k].find((x) => x.id === look[k]))
    .find(Boolean);
  const name = preset?.name || item?.name || 'Fresh off the lot';
  const hue = (paint * 47 + characters.indexOf(c) * 11 + 208) % 360;

  function poly(fill, ...pts) {
    g.beginPath();
    for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  }
  function title(label, x, y, size, w, color, line = 0) {
    g.save();
    g.translate(x, y);
    g.transform(1, 0, -0.16, 1, 0, 0);
    g.font = size + 'px Race';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    label = label.toUpperCase();
    if (line) {
      g.lineWidth = line;
      g.strokeStyle = ink;
      g.strokeText(label, 0, 9, w);
      g.strokeText(label, 0, 0, w);
    }
    g.fillStyle = color;
    g.fillText(label, 0, 0, w);
    g.restore();
  }
  function checks(x, y, w, step) {
    g.save();
    g.translate(x, y);
    g.transform(1, 0, -0.2, 1, 0, 0);
    g.fillStyle = '#406598';
    for (let i = 0; i < w; i++) g.fillRect(i * step, (i % 2) * step, step, step);
    g.restore();
  }
  const gradient = g.createRadialGradient(660, 560, 10, 600, 600, 775);
  gradient.addColorStop(0, white);
  gradient.addColorStop(0.38, `hsl(${hue} 98% 80%)`);
  gradient.addColorStop(0.78, `hsl(${hue + 25} 92% 58%)`);
  gradient.addColorStop(1, `hsl(${hue + 45} 94% 32%)`);
  g.fillStyle = gradient;
  g.fillRect(0, 0, 1200, 1200);
  g.save();
  g.translate(635, 570);
  for (let i = 0; i < 24; i++) {
    poly('#ffffff28', 0, 0, 1000, -64, 1000, 64);
    g.rotate(Math.PI / 12);
  }
  g.restore();
  g.fillStyle = '#00164d28';
  g.beginPath();
  for (let y = 70; y < 1160; y += 15)
    for (let x = 0; x < 1210; x += 15) {
      const r = Math.max(0, Math.hypot(x - 635, y - 570) / 143 - 1.72);
      if (r) {
        g.moveTo(x + r, y);
        g.arc(x, y, r, 0, Math.PI * 2);
      }
    }
  g.fill();
  for (const [x, y, size] of [
    [144, 351, 44],
    [210, 300, 18],
    [993, 227, 37],
    [1087, 335, 18],
    [100, 889, 26],
    [1083, 888, 38],
    [1031, 926, 16],
  ]) {
    poly(
      white,
      x - size * 0.83,
      y,
      x - size * 0.18,
      y - size * 0.17,
      x,
      y - size * 1.15,
      x + size * 0.18,
      y - size * 0.17,
      x + size * 0.83,
      y,
      x + size * 0.18,
      y + size * 0.17,
      x,
      y + size * 1.15,
      x - size * 0.18,
      y + size * 0.17,
    );
  }
  g.fillStyle = ink;
  g.fillRect(0, 0, 1200, 88);
  checks(-16, 14, 13, 30);
  checks(840, 14, 14, 30);
  title('Cleanup on Lap Three!', 600, 43, 52, 434, gold);
  g.fillStyle = gold;
  g.fillRect(0, 88, 1200, 7);
  g.save();
  g.translate(600, 192);
  g.rotate(-0.06);
  title(c.name, 0, 0, 173, 912, white, 23);
  g.restore();
  g.save();
  g.translate(575, 909);
  g.scale(1, 0.21);
  const floor = g.createRadialGradient(0, 0, 0, 0, 0, 455);
  floor.addColorStop(0, '#000e39bb');
  floor.addColorStop(1, '#08102f00');
  g.fillStyle = floor;
  g.fillRect(-455, -455, 910, 910);
  g.restore();
  g.shadowOffsetY = 12;
  g.shadowColor = '#08153377';
  g.drawImage(portrait, 49, 213, 1102, 827);
  g.shadowOffsetY = 0;
  g.shadowColor = 'transparent';
  g.save();
  g.translate(600, 1107);
  g.rotate(-0.058);
  g.fillStyle = gold;
  g.fillRect(-700, -94, 1400, 290);
  g.fillStyle = ink;
  g.fillRect(-700, -84, 1400, 290);
  checks(-648, -47, 6, 44);
  checks(412, -47, 7, 44);
  title(name, -42, -4, 111, 738, white);
  g.restore();
  const number = String(characters.indexOf(c) + 1).padStart(2, '0');
  poly(ink, 924, 971, 1147, 958, 1110, 1145, 884, 1157);
  poly(gold, 934, 983, 1132, 971, 1100, 1133, 900, 1144);
  title('#' + number, 1013, 1051, 108, 174, ink);
  return canvas;
}
