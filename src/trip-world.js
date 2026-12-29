import * as T from 'three';
import { group, box, ball, bar, bake, ink, milk, PI } from './shapes.js';
import * as recess from './recess.js';
import * as fieldtrip from './fieldtrip.js';
import * as sweets from './sweets.js';
import { backing, surface, horizons, panorama } from './trip-paint.js';
import { swingHeight } from './race.js';

const art = {
  playground: recess,
  park: recess,
  stadium: fieldtrip,
  safari: fieldtrip,
  candy: sweets,
  moon: sweets,
};
const balls = { gumball: 1.23, kickball: 1.15, soccer: 1.16, baseball: 1.16, football: 1.16 };

export function tripProp(g, id, kind) {
  if (kind === 'swing') {
    // One pivot over the centre of the lane. The horizontal seat stays
    // level beneath the two parallel chains as it swings from side to side.
    box(g, ink, 0, -0.04, 0, 2.92, 0.44, 1.43);
    box(g, 0xff382d, 0, 0.15, 0, 3.04, 0.33, 1.54);
    box(g, 0xffc119, 0, 0.33, 0, 2.68, 0.08, 1.28);
    for (const k of [-1, 1]) ball(g, milk, k * 0.85, 0.03, 0.77, 0.12);
  } else art[id].prop(g, id, kind);
}
// Applied after baking, before cloning. Shadows stay on the road even when a ball rolls.
export function rigProp(g, kind) {
  const mesh = g.children[0];
  if (balls[kind]) {
    mesh.geometry.translate(0, -balls[kind], 0);
    mesh.position.y = balls[kind];
  }
  if (kind === 'swing') {
    const chains = group(g);
    for (const k of [-1, 1]) {
      bar(chains, ink, [k * 1.28, 0, 0], [k * 1.28, 8, 0], 0.094);
      for (let i = 0; i < 8; i++) box(chains, 0xffb711, k * 1.28, i + 0.5, 0, 0.24, 0.66, 0.24);
    }
    bake(chains);
  }
}
export function moveProp(g, kind, t, phase, x, dir) {
  const model = g.children[0],
    wave = Math.sin(t * 4 + phase);
  if (kind === 'swing') {
    const chains = g.children[1],
      height = swingHeight(x);
    model.position.y = chains.position.y = height;
    chains.rotation.z = Math.asin(T.MathUtils.clamp(x / 8, -1, 1));
    return;
  }
  if (balls[kind]) {
    model.rotation.z = -x / balls[kind];
    if (kind === 'football') model.rotation.y = 0.32;
    if (kind === 'kickball' || kind === 'baseball')
      model.position.y = balls[kind] + 0.64 * Math.abs(wave);
  } else if (kind === 'frisbee') {
    model.position.y = 1.35 + 0.37 * wave;
    model.rotation.y = t * 8;
    model.rotation.z = 0.23 * dir;
  } else {
    model.rotation.y = dir * (kind === 'rover' ? 1.4 : 0.81);
    model.rotation.z = kind === 'rover' ? 0 : 0.095 * wave;
    model.position.y = ['alien', 'parrot', 'puffer'].includes(kind)
      ? 0.48 + 0.36 * wave
      : 0.1 * Math.abs(wave);
    if (kind === 'jelly') model.scale.y = 1 + 0.17 * wave;
  }
}
function sky(base, paint, id) {
  const mesh = new T.Mesh(
    new T.CylinderGeometry(128, 128, 248, 80, 1, true),
    new T.MeshBasicMaterial({
      map: paint(2048, 768, (c, w, h) => panorama(c, w, h, id)),
      side: T.BackSide,
      fog: false,
      depthWrite: false,
    }),
  );
  mesh.renderOrder = -2;
  base.add(mesh);
  return mesh;
}
const simple = (color) => new T.MeshBasicMaterial({ color, side: T.DoubleSide });
function swingFrame(g) {
  bar(g, 0xffa006, [-11.6, 9.1, 0], [11.6, 9.1, 0], 0.34);
  for (const k of [-1, 1]) {
    for (const d of [-1, 1]) {
      bar(g, 0xe63951, [k * 11.2, 0, d * 3.4], [k * 11.2, 9.1, 0], 0.25);
      ball(g, 0xffc92d, k * 11.2, 0.27, d * 3.4, 0.42);
    }
    bar(g, 0x2588ce, [k * 11.2, 2.8, -2.4], [k * 11.2, 2.8, 2.4], 0.2);
    ball(g, 0xff382d, k * 11.2, 9.1, 0, 0.53);
    box(g, ink, k * 1.28, 9.1, 0, 0.49, 0.88, 0.83);
  }
  bake(g);
}

export function tripWorld({ base, road, pieces, paint, put, strip, turnSigns, board }) {
  const { length, id, slides } = road;
  const backdrop = sky(base, paint, id);
  const sea = id === 'safari' ? sky(base, paint, 'aquarium') : null;
  const colors = [0xff6d28, 0xffc222, 0xbaf3ff, 0xffdf22, 0x59daff, 0xff62a3];
  const trim = simple(colors[road.index - 4]),
    rim = simple(0xf5fffd),
    lower = simple(0x264363);
  const track = Array.from({ length: slides ? 4 : 3 }, (_, z) =>
    board(paint(640, 640, (c, w, h) => surface(c, w, h, id, z))),
  );
  const field = [0, 1, 2].map((z) => board(paint(256, 256, (c, w, h) => backing(c, w, h, id, z))));
  const skyColor = new T.Color(horizons[id][2]),
    marine = new T.Color(0x399ec0);
  for (const o of road.movers) if (o.type === 'swing') swingFrame(put(group(base), o.s));
  const arch = group();
  if (sea) {
    for (let n = 0; n < 18; n++) {
      const pos = (i) => [
        11.55 * Math.cos((i * PI) / 18),
        1.25 + 11.55 * Math.sin((i * PI) / 18),
        0,
      ];
      bar(arch, 0x1a4f80, pos(n), pos(n + 1), 0.25);
      if (n % 3 === 0) ball(arch, 0x81fffe, ...pos(n), 0.36);
    }
    for (const k of [-1, 1]) bar(arch, 0x1a4f80, [k * 11.55, 0, 0], [k * 11.55, 1.25, 0], 0.25);
    bake(arch, false);
  }
  const span = 24;
  for (let s = 0; s < length; s += span) {
    const i = s / span,
      mid = s + span / 2,
      z = Math.floor((mid * 3) / length);
    const underwater = sea && z === 2;
    const slide = slides?.some(([a, b]) => mid >= a && mid < b);
    const g = group(base),
      motion = [];
    pieces.push({ s: mid, g, motion });
    strip(g, s, span, 24, (j) => [(2 * j - 1) * 10.87, 0], track[slide ? 3 : z]);
    for (const k of [-1, 1]) {
      // Wide shoulders slope down beyond the player. Keep banks beneath
      // the bridge as the road climbs, and outside the walls on tight turns.
      const drop = (u) => (slides ? road.at(u).y : 0);
      strip(
        g,
        s,
        span,
        24,
        (j, t) => [k * (10.64 + j * 36), -0.19 - drop(s + t * span) - j * 0.45],
        field[z],
      );
      const high = slide ? 1.78 : underwater ? 1.29 : 0.64;
      strip(
        g,
        s,
        span,
        24,
        (j, t) => [k * 10.84, j ? high : -0.25 - drop(s + t * span)],
        slide ? trim : lower,
      );
      strip(g, s, span, 24, (j) => [k * 10.81, high - 0.31 + 0.24 * j], i % 2 ? rim : trim);
      strip(g, s, span, 24, (j) => [k * (10.81 + 0.72 * j), high], trim);
      const p = put(group(g), mid, k * 14.5);
      // The toys stand upright on the ground beside the slides.
      if (slides) {
        p.position.y = 0;
        p.rotation.x = 0;
      }
      art[id].side(p, id, z, i, k, (fn) => motion.push(fn));
    }
    if (underwater) {
      const ring = arch.clone();
      g.add(ring);
      put(ring, s);
    }
    turnSigns(g, s + 2);
  }
  return (cam, scene, s) => {
    backdrop.position.copy(cam.position);
    const wet = sea && s >= road.split * 2 && s < length;
    if (sea) {
      sea.position.copy(cam.position);
      sea.visible = !!wet;
      backdrop.visible = !wet;
    }
    scene.fog.color.copy(wet ? marine : skyColor);
    scene.fog.near = wet ? 23 : 43;
    scene.fog.far = wet ? 93 : 118;
    scene.background.copy(wet ? marine : skyColor);
  };
}
