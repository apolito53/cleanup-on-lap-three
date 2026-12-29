import { Vector3 } from 'three';
import { colors, PI, clamp, abs, min, max, sin, cos } from './cast.js';
import { near, rank, diff, items, objX, overhead } from './race.js';
import { course } from './courses.js';
const ink = '#081635',
  white = '#fffdf2',
  gold = '#ffce1c',
  blue = '#51f3fe',
  orange = '#ff6c17',
  rose = '#ff4162';
export const tint = (i) => '#' + colors[i % colors.length].toString(16).padStart(6, '0');
export function clock(seconds) {
  let s = max(0, seconds);
  return (
    Math.floor(s / 60) +
    ':' +
    String(Math.floor(s) % 60).padStart(2, '0') +
    '.' +
    String(Math.floor(s * 100) % 100).padStart(2, '0')
  );
}
export const ordinal = (i) => i + (['', 'st', 'nd', 'rd'][i] || 'th');
const victims = {
  grab: 'ROBBED!',
  goose: 'GOOSE ON BOARD!',
  pass: 'HOT POTATO!',
  bees: 'THE BEES!',
  lock: 'WONKY WHEEL!',
  chute: 'PARACHUTED!',
  plunger: 'PLUNGED!',
};
function danger(g, r) {
  if (r.inv || r.air || r.rearm || r.v < 4) return false;
  const { length, movers } = course(g.track);
  return movers.some((o) => {
    if (g.panics?.[o.id]) return false;
    const eta = (diff(o.s - r.s, length) - 1.13) / r.v;
    if (eta < 0 || eta > 0.56 || overhead(o, g.t + eta)) return false;
    const x = objX(o, g.t + eta);
    return abs(x - r.x - r.u * eta * 0.78) < o.r + 0.43;
  });
}
const known = [
  'ice',
  'panic',
  'grab',
  'goose',
  'pass',
  'bump',
  'wham',
  'smash',
  'land',
  'wall',
  'lap',
  'plunger',
  'magnet',
  'bees',
  'lock',
  'chute',
  'boost',
  'jump',
  'finish',
  'trick',
  'honk',
];
const pad = (c, x, y, w, h, r, f, s, sw = 2) => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = f;
  c.fill();
  if (s) {
    c.lineWidth = sw;
    c.strokeStyle = s;
    c.stroke();
  }
};
function write(
  c,
  txt,
  x,
  y,
  sz,
  col = white,
  st = 0,
  align = 'center',
  font = 'Race',
  width = 2000,
) {
  c.font = sz + 'px ' + font + ',sans-serif';
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  if (st) {
    c.strokeStyle = ink;
    c.lineWidth = st;
    c.strokeText(txt, x, y, width);
  }
  c.fillStyle = col;
  c.fillText(txt, x, y, width);
}
function disc(c, x, y, r, col, s = 0) {
  c.beginPath();
  c.arc(x, y, r, 0, PI * 2);
  c.fillStyle = col;
  c.fill();
  if (s) {
    c.lineWidth = s;
    c.strokeStyle = ink;
    c.stroke();
  }
}
function line(c, x, y, x2, y2, w, col) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x2, y2);
  c.lineWidth = w;
  c.strokeStyle = col;
  c.lineCap = 'round';
  c.stroke();
}
function mark(c, it, x, y, size) {
  c.save();
  c.translate(x, y);
  c.scale(size / 64, size / 64);
  c.rotate(-0.14);
  if (it === 0) {
    line(c, -10, 17, -6, -9, 12, white);
    disc(c, -5, -12, 12, white);
    disc(c, -2, -13, 2.9, ink);
    line(c, -7, -19, 2, -16, 3, ink);
    line(c, 5, -9, 18, -10, 6, orange);
    line(c, 6, -6, 15, -3, 5, orange);
    pad(c, -24, 7, 33, 16, 10, white);
    line(c, -21, 13, -10, 16, 4, '#b7dae7');
  } else if (it === 1) {
    disc(c, -2, 1, 22, ink, 1);
    disc(c, -2, 1, 13, white);
    disc(c, -2, 1, 7, rose, 2);
    for (let i of [-1, 1]) line(c, 16 * i, -10, 25 * i, -20, 4, orange);
  } else if (it === 2) {
    line(c, 15, -18, -7, 9, 7, ink);
    line(c, 15, -18, -7, 9, 4, '#ffb569');
    disc(c, -7, 8, 12, rose, 2);
    line(c, -19, 2, 2, 22, 9, ink);
    line(c, -19, 2, 2, 22, 5, rose);
  } else if (it === 3) {
    line(c, -2, 1, -2, -21, 5, ink);
    line(c, -3, -20, 12, -19, 6, ink);
    line(c, -1, -14, -16, -9, 6, ink);
    pad(c, -12, -13, 24, 35, 8, '#ff3021', ink, 3);
    pad(c, -11, -3, 22, 13, 2, white);
    line(c, -4, 2, 5, 2, 3, rose);
  } else if (it === 4) {
    for (let i of [-20, 0, 20]) line(c, i, -5, 0, 20, 2, ink);
    c.beginPath();
    c.arc(0, -2, 22, PI, 0);
    c.fillStyle = rose;
    c.fill();
    c.stroke();
    line(c, 0, -19, 0, -4, 9, white);
    disc(c, 0, 17, 5, gold, 2);
  } else if (it === 5) {
    c.beginPath();
    c.arc(0, 4, 15, 0, PI);
    c.lineWidth = 11;
    c.strokeStyle = rose;
    c.stroke();
    for (let i of [-15, 15]) {
      line(c, i, 5, i, -11, 11, rose);
      pad(c, i - 6, -21, 12, 11, 2, white, ink);
    }
  } else if (it === 6) {
    disc(c, -10, -12, 10, white, 2);
    disc(c, 7, -14, 10, white, 2);
    pad(c, -22, -6, 44, 24, 15, gold, 3);
    line(c, -10, -3, -10, 15, 5, ink);
    line(c, -1, -3, -1, 15, 5, ink);
    disc(c, 12, 4, 3, ink);
  } else if (it === 7) {
    pad(c, -19, -18, 37, 36, 4, '#fa9237', ink, 3);
    pad(c, -6, -17, 11, 16, 1, gold);
    line(c, -12, 8, 2, 8, 4, white);
  } else {
    write(c, '?', 0, 1, 53, white, 4);
  }
  c.restore();
}
function chip(c, x, y, w, h, fill, stroke = ink, sw = 3) {
  c.save();
  c.translate(x, y);
  c.transform(1, 0, -0.12, 1, 0, 0);
  pad(c, 0, 3, w, h, 9, ink);
  pad(c, 0, 0, w, h, 9, fill, stroke, sw);
  c.restore();
}
function sign(c, x, y, txt, col, width = 320) {
  const fw = min(width, txt.length * 12.3 + 31);
  chip(c, x - fw / 2 + 2, y - 16, fw, 33, col);
  write(c, txt, x, y, 23, ink, 0, 'center', 'Race', fw - 18);
}
function speedlines(c, w, h, t, amt) {
  c.save();
  c.globalAlpha = 0.27 * amt;
  c.translate(w * 0.5, h * 0.38);
  for (let i = 0; i < 31; i++) {
    let a = i * 1.385,
      d = 0.38 + ((i * 0.717 + t * 1.44) % 1) * 0.45;
    line(
      c,
      w * cos(a) * d,
      h * sin(a) * d,
      w * cos(a) * (d + 0.126),
      h * sin(a) * (d + 0.126),
      (i % 4) + 1,
      i % 3 ? white : gold,
    );
  }
  c.restore();
}
function tags(c, q, r, cam, w, h, target) {
  const { at, length } = course(q.track);
  let a = new Vector3();
  for (let b of q.rs) {
    if (b === r) continue;
    let d = diff(b.s - r.s, length);
    if (d < -0.9 || d > 24) continue;
    const tall = b.pet || (b.driver && b.driver !== 'bob');
    let p = at(b.s, b.x, (tall ? 2.86 : 2.55) + b.y + (b.bird ? 0.74 : 0));
    a.set(p.x, p.y, p.z).project(cam);
    let x = (a.x + 1) * w * 0.5,
      y = (1 - a.y) * h * 0.5;
    if (x < 22 || x > w - 22 || y < 83 || y > h * 0.79 || (d < 2 && abs(x - w * 0.5) < 63))
      continue;
    let aim = q.t >= 0 && b === target && r.grabCD <= 0.03;
    let txt = aim ? 'GRAB!' : b.name;
    let bar = min(124, 14 + txt.length * 8.6);
    pad(
      c,
      x - bar * 0.5,
      y - 23,
      bar,
      20,
      5,
      aim ? gold : '#0c1d39e3',
      aim ? ink : tint(b.id),
      1.8,
    );
    write(
      c,
      txt,
      x,
      y - 12,
      aim ? 17 : 13,
      aim ? ink : white,
      0,
      'center',
      aim ? 'Race' : 'UI',
      bar - 6,
    );
    c.beginPath();
    c.moveTo(x - 5, y - 2);
    c.lineTo(x + 5, y - 2);
    c.lineTo(x, y + 4);
    c.fillStyle = aim ? gold : tint(b.id);
    c.fill();
  }
}
function map(c, g, r, x, y, w, h) {
  const { at, outline, project, tour, split } = course(g.track);
  const plot = ([u, v]) => [x + w * u, y + h * v];
  c.save();
  c.lineJoin = 'round';
  c.beginPath();
  for (let p of outline) c.lineTo(...plot(p));
  c.closePath();
  c.lineWidth = 10;
  c.strokeStyle = '#0a153dc5';
  c.stroke();
  c.lineWidth = 4;
  c.strokeStyle = '#f8ffffab';
  c.stroke();
  if (tour) {
    for (let i=1;i<=3;i++) {
      let [u,v] = plot(project(at(i*split)));
      disc(c, u, v, i===3 ? 6 : 4, i===3 ? white : gold, 1.6);
    }
  }
  for (let b of [...g.rs.filter((a) => a !== r), r]) {
    let [u, v] = plot(project(at(b.s, b.x)));
    if (b === r) disc(c, u, v, 8.7, white, 2);
    disc(c, u, v, b === r ? 5.8 : 4.9, tint(b.id), 1.2);
  }
  c.restore();
}
export class HUD {
  constructor(canvas) {
    this.el = canvas;
    this.c = canvas.getContext('2d');
    this.ratio = 1;
  }
  resize(w, h) {
    let d = min(window.devicePixelRatio || 1, 1.6);
    if (this.el.width !== Math.round(w * d) || this.el.height !== Math.round(h * d)) {
      this.el.width = Math.round(w * d);
      this.el.height = Math.round(h * d);
      this.ratio = d;
    }
  }
  show(g, ids, boxes, cams, events, replay, touch, pads, net, spectator = null) {
    let c = this.c,
      N = ids.length;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, this.el.width, this.el.height);
    let standings = rank(g);
    ids.forEach((id, i) => {
      let { x, y, a, b } = boxes[i],
        s = this.el.width,
        d = this.el.height,
        W = s * a,
        H = d * b;
      let sc = min(max(min(W / 920, H / 571), min(W / 582, H / 726)), H / 405, W / 414);
      const w = W / sc,
        h = H / sc,
        small = w < 743,
        pair = N === 2,
        k = pair && i === 1,
        padMode = pads[i],
        ctrl = touch && !pair,
        edge = (!i && pair) || replay ? 16 : 16 + (45 * this.ratio) / sc;
      c.save();
      c.translate(x * s, y * d);
      c.scale(sc, sc);
      c.beginPath();
      c.rect(0, 0, w, h);
      c.clip();
      let r = g.rs[id],
        t = g.t,
        n = standings.indexOf(r) + 1,
        road = course(g.track),
        lap = clamp(1 + max(r.leg ?? 0, Math.floor(r.s / road.split)), 1, 3),
        target = spectator ? null : near(g, r);
      if (replay) {
        let tick = t * 3;
        for (let j = 0; j < h; j += 4) {
          rect(c, 0, j, w, 1, '#03142a21');
        }
        rect(c, 0, 0, w, 52, '#081635c9');
        disc(c, 25, 24, 7, sin(tick * 4) > 0.07 ? rose : '#9a2348');
        write(
          c,
          'LOSS PREVENTION   /   CAM ' + String(id + 1).padStart(2, '0'),
          43,
          27,
          22,
          white,
          0,
          'left',
          'Race',
          w * 0.51,
        );
        write(c, '0.5×    ' + clock(t), w - 17, 27, 18, white, 0, 'right', 'UI', w * 0.36);
        const suspect = g.rs[replay.by] || r,
          other = g.rs[replay.other];
        const names = suspect.name + (other ? '  →  ' + other.name : '');
        if (w >= 780) write(c, names, w * 0.56, 27, 19, gold, 0, 'center', 'UI', w * 0.315);
        else {
          const tagWidth = clamp(names.length * 10 + 37, 94, w * 0.68);
          pad(c, (w - tagWidth) / 2, 54, tagWidth, 30, 6, ink);
          write(c, names, w / 2, 69, 17, gold, 0, 'center', 'UI', tagWidth - 16);
        }
        write(
          c,
          (replay.payoff && t >= replay.at ? replay.payoff : replay.title).toUpperCase(),
          w * 0.5,
          h * 0.83,
          min(w * 0.072, 59),
          gold,
          9,
          'center',
          'Race',
          w * 0.82,
        );
        c.restore();
        return;
      }
      if (r.boost) speedlines(c, w, h, t, clamp(r.boost * 3, 0, 1));
      tags(c, g, r, cams[i], w, h, target);
      let mode = ctrl ? '' : padMode ? '' : k ? 'P2' : 'P1',
        prefix = pair ? mode + '    ' : '';
      chip(c, 19, 17, small ? 121 : 151, 56, '#101e3eeb', white, 2);
      write(c, String(n), 41, 44, 51, gold, 0, 'center', 'Race', 40);
      write(c, ordinal(n).slice(String(n).length).toUpperCase(), 63, 38, 17, gold);
      write(
        c,
        (small ? '' : road.tour ? 'LEG ' : 'LAP ') + lap + '/3',
        small ? 106 : 121,
        45,
        26,
        white,
        0,
        'center',
        'Race',
        small ? 40 : 71,
      );
      if (pair) {
        chip(c, 15, 81, 50, 26, tint(id));
        write(c, 'P' + (i + 1), 39, 94, 19, ink);
      }
      if (!small) write(c, clock(t), 20, 97, 18, white, 4, 'left', 'UI');
      if (road.tour && !spectator) {
        const y = small ? (pair ? 117 : 86) : 124;
        const width = small ? 122 : 151;
        chip(c, 18, y-10, width, 32, '#0a1839de');
        write(c, road.zones[lap-1].toUpperCase(), 18 + width/2, y+1, 18, white, 0, 'center', 'Race', width-10);
        const segment = (width-16)/3;
        for (let i=0;i<3;i++) {
          const x=24+i*(segment+2);
          rect(c,x,y+14,segment,4,'#36507d');
          rect(c,x,y+14,segment*clamp(r.s/road.split-i,0,1),4,gold);
        }
      }
      const ix = w - edge - (small ? 129 : 176);
      chip(c, ix, 17, small ? 128 : 175, 57, r.item < 0 ? '#223555df' : '#112443f5', white, 2);
      disc(c, ix + 24, 45, 23, r.item < 0 ? '#506278' : gold, 2);
      mark(c, r.item, ix + 24, 45, 50);
      write(
        c,
        r.item < 0 ? 'EMPTY' : items[r.item].toUpperCase(),
        ix + 54,
        36,
        21,
        white,
        0,
        'left',
        'Race',
        small ? 66 : 110,
      );
      write(
        c,
        spectator
          ? 'ON CAMERA'
          : r.item < 0
            ? 'GET A BAG'
            : ctrl
              ? 'TAP ITEM'
              : (padMode ? 'X' : k ? 'J' : 'Q') + '  USE',
        ix + 54,
        57,
        14,
        r.item < 0 ? blue : gold,
        0,
        'left',
        'UI',
        small ? 64 : 103,
      );
      if (!ctrl) {
        map(c, g, r, w - 123, h - 132, 103, 110);
        write(c, String(Math.round(r.v * 2.237)), 21, h - 47, 58, white, 8, 'left', 'Race');
        write(
          c,
          'MPH',
          21 + (r.v * 2.237 >= 100 ? 83 : r.v * 2.237 >= 10 ? 56 : 32),
          h - 34,
          20,
          gold,
          4,
          'left',
        );
      }
      let meterX = ctrl ? w / 2 - 74 : 17,
        meterY = ctrl ? h * 0.813 : h - 24;
      if (!ctrl || r.drift || r.boost) {
        pad(c, meterX, meterY, 149, 12, 6, ink, white, 1.3);
        let value = r.drift ? r.charge / 1.55 : r.boost ? min(1, r.boost) : r.v / 44;
        if (value > 0.01)
          pad(
            c,
            meterX + 2,
            meterY + 2,
            145 * min(1, value),
            8,
            4,
            r.drift ? (value > 0.79 ? rose : blue) : r.boost ? gold : tint(id),
          );
      }
      let recent = [...events]
        .reverse()
        .filter(
          (e) =>
            e.t <= t && t - e.t < 1.36 && (e.id === id || e.to === id) && known.includes(e.type),
        );
      recent.sort((a, b) => b.score - (t - b.t) * 4 - (a.score - (t - a.t) * 4));
      let e = recent[0],
        msg = e && ((e.to === id && victims[e.type]) || e.label);
      if (t > 0.58 && e && !r.done && msg) {
        c.save();
        c.translate(w * 0.5, small ? h * 0.22 : h * 0.201);
        c.rotate(-0.059);
        const f = clamp(1.35 - (t - e.t), 0, 0.24) / 0.24;
        c.globalAlpha = f;
        write(
          c,
          msg,
          0,
          0,
          (small ? 38 : 44) + 6 * sin(min(1, (t - e.t) * 5) * PI),
          e.to === id ? '#ff8a56' : gold,
          7,
          'center',
          'Race',
          w * 0.68,
        );
        c.restore();
      }
      if (t < 0.575) {
        let txt = t < 0 ? String(min(3, Math.ceil(-t))) : 'GO!',
          f = t < 0 ? -t % 1 : 1 - t;
        write(
          c,
          txt,
          w / 2,
          h * 0.395,
          clamp(h * 0.206, 70, 148) * (0.9 + 0.18 * f),
          t < 0 ? white : gold,
          13,
        );
        // Let the camera pass under the Club 53 lettering before the title appears.
        if (t < 0 && (g.track !== 'warehouse' || t >= -1.4))
          sign(
            c,
            w / 2,
            h * 0.204,
            course(g.track).name.toUpperCase(),
            course(g.track).accent,
            min(w * 0.61, 267),
          );
      }
      if (spectator) {
        const name = r.name.toUpperCase();
        sign(c, w / 2, h * 0.81, 'LIVE   •   ' + name, blue, min(w * 0.78, 350));
        write(
          c,
          'You finished ' + ordinal(spectator.place) + '   /   ' + clock(spectator.done),
          w / 2,
          h * 0.81 - 36,
          17,
          white,
          5,
          'center',
          'UI',
          w * 0.69,
        );
      } else if (!r.done) {
        let prompt = r.bird
          ? r.pass
            ? 'GOOSE ON BOARD'
            : (ctrl ? 'TAP HONK' : padMode ? 'Y' : k ? 'I' : 'W') + ' TO PASS THE GOOSE'
          : r.lock
            ? 'THAT ONE BAD WHEEL'
            : r.chute
              ? 'DRAG CHUTE'
              : r.bees
                ? 'BEE ATTACK'
                : r.mag
                  ? 'MAGNET ACTIVE'
                  : r.air && !r.stunt
                    ? 'DRIFT TO FLIP!'
                    : r.charge > 0.37
                      ? 'RELEASE TO BOOST'
                      : r.draft > 0.75
                        ? 'SLIPSTREAM'
                        : '';
        const inPath = !r.bird && danger(g, r);
        if (inPath) prompt = (ctrl ? 'TAP HONK' : padMode ? 'Y' : k ? 'I' : 'W') + '  •  SCARE IT!';
        if (!prompt && target && r.grabCD <= 0 && t > 0.42)
          prompt =
            (ctrl ? 'TAP GRAB' : padMode ? 'B' : k ? 'K' : 'E') +
            '  •  GRAB ' +
            target.name.toUpperCase();
        if (prompt && t > 0)
          sign(
            c,
            w / 2,
            h * (ctrl ? 0.755 : 0.843),
            prompt,
            r.bird || inPath ? gold : blue,
            min(w * 0.62, 307),
          );
        if (!ctrl) {
          let text = padMode
            ? 'STICK  Steer    A  Drift    B  Grab    X  Item    Y  Honk'
            : k
              ? '← →  Steer   Shift  Drift   K  Grab   J  Item   I  Honk'
              : 'A D  Steer   Space  Drift   E  Grab   Q  Item   W  Honk';
          if (small && t > 0)
            text = padMode
              ? 'A Drift    B Grab    X Item    Y Honk'
              : k
                ? 'Shift Drift   K Grab   J Item   I Honk'
                : 'Space Drift   E Grab   Q Item   W Honk';
          let ww = min(w - (small ? 198 : 326), small ? 300 : 428);
          if (w < 500) ww = w * 0.57;
          let yy = small ? h - 82 : h - 26;
          if (!small || t <= 0 || h > 610) {
            pad(c, w / 2 - ww / 2, yy - 14, ww, 29, 14, '#071835db');
            write(c, text, w / 2, yy + 1, 15, white, 0, 'center', 'UI', ww - 15);
          }
        }
      } else {
        write(
          c,
          ordinal(n).toUpperCase() + '  •  ' + clock(r.done),
          w / 2,
          h * 0.39,
          54,
          gold,
          8,
          'center',
          'Race',
          w * 0.8,
        );
        if (pair || net) sign(c, w / 2, h * 0.49, 'WAITING FOR RACERS', white, w * 0.65);
      }
      c.restore();
    });
    if (N === 2) {
      let horizontal = boxes[1].y > 0;
      c.fillStyle = ink;
      if (horizontal) c.fillRect(0, this.el.height * 0.5 - 2, this.el.width, 4);
      else c.fillRect(this.el.width * 0.5 - 2, 0, 4, this.el.height);
    }
  }
}
function rect(c, x, y, w, h, col) {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
}
