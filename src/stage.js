import * as T from 'three';
import {
  ink,
  ball,
  group,
  bar,
  box,
  bead,
  cone,
  cyl,
  cartTemplate,
  releaseRig,
  lights,
  bake,
  rig,
  pose,
  vec,
  clamp,
  mix,
  cos,
  sin,
  abs,
  min,
  max,
  PI,
} from './cast.js';
import { sameLook } from './looks.js';
import { diff, rng } from './race.js';
import { course } from './courses.js';
import { market, paint } from './market.js';
const soft = paint(96, 96, (c, w, h) => {
  let a = c.createRadialGradient(48, 48, 4, 48, 48, 48);
  a.addColorStop(0, '#0c1733d9');
  a.addColorStop(0.6, '#11254791');
  a.addColorStop(1, '#13284600');
  c.fillStyle = a;
  c.fillRect(0, 0, w, h);
});
const sm = new T.MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false });
const sh = new T.PlaneGeometry(1, 1);
function shadow(g, w, d) {
  let a = new T.Mesh(sh, sm);
  g.add(a);
  a.rotation.x = -PI / 2;
  a.scale.set(w, d, 1);
  a.position.y = 0.039;
  return a;
}
function van(id, pet, look) {
  const parent = group();
  let a = rig(parent, id, pet, look),
    extra = group(parent),
    parasol = group(a.lean),
    bees = [],
    magnet = group(a.lean),
    plug = group(parent);
  let ground = group(parent);
  let shade = shadow(ground, 3.17, 3.98);
  const top = 0xff3051;
  for (let j = 0; j < 10; j++) {
    const start = j * 0.2 * PI;
    const m = new T.Mesh(
      new T.SphereGeometry(1.32, 4, 7, start, PI * 0.2, 0, 1.39),
      new T.MeshLambertMaterial({ color: j % 2 ? 0xfff5c4 : top, side: T.DoubleSide }),
    );
    m.scale.y = 0.666;
    m.position.set(0, 2.98, 1.59);
    parasol.add(m);
  }
  for (let k of [-1, 1]) bar(parasol, ink, [k * 0.58, 1.35, 0.589], [k * 1.26, 3.21, 1.59], 0.016);
  for (let j = 0; j < 6; j++) {
    let b = group(extra);
    bead(b, 0xffb700, 0, 0, 0, 0.105, 0.099, 0.151);
    cyl(b, ink, 0, 0, 0, 0.109, 0.077).rotation.x = PI / 2;
    for (let k of [-1, 1]) bead(b, 0xfffafa, k * 0.082, 0.088, 0, 0.091, 0.047, 0.055);
    bake(b, false);
    bees.push(b);
  }
  for (let j = 0; j < 3; j++) {
    let m = new T.Mesh(
      new T.TorusGeometry(1, 0.014, 5, 32),
      new T.MeshBasicMaterial({ color: 0x18ebef, transparent: true }),
    );
    magnet.add(m);
    m.rotation.x = PI * 0.5;
    m.position.y = 0.2;
  }
  const rope = cyl(plug, 0xb83916, 0, 0, 0, 0.04, 1),
    tip = cone(plug, 0xd4351c, 0, 0, 0, 0.29, 0.35, 0.071);
  // Only these auxiliary effects allocate unique materials.
  const release = () => {
    releaseRig(a);
    for (const effect of [extra, plug]) effect.traverse((o) => o.geometry?.dispose());
    for (const effect of [parasol, magnet])
      effect.traverse((o) => {
        if (o.isMesh && !o.material.vertexColors) o.material.dispose();
      });
  };
  return Object.assign(a, {
    release,
    parent,
    ground,
    shade,
    extra,
    bees,
    parasol,
    plug,
    rope,
    tip,
    magnet,
  });
}
const eco = () => matchMedia('(pointer:coarse)').matches;
function sync(a, r, q, { put, road: { at, ramps, length } }) {
  let t = q.t;
  a.root.visible = a.ground.visible = a.extra.visible = true;
  put(a.root, r.s, r.x, r.y);
  put(a.extra, r.s, r.x, r.y);
  put(a.ground, r.s, r.x);
  a.shade.scale.set(3.16 / (1 + r.y * 0.18), 3.89 / (1 + r.y * 0.18), 1);
  const spin = r.spin * PI * 2 * min(1, r.slam / 0.615);
  a.root.rotation.y +=
    spin - (r.drift ? r.driftSign * 0.25 : 0) + (r.lock ? 0.156 * sin(t * 26) : 0);
  let roll = r.flip * PI * 2;
  let ramp = 0.0;
  if (!r.air)
    for (let { s, x } of ramps) {
      let ds = diff(s - r.s, length);
      if (ds < 4.4 && ds > 0 && abs(r.x - x) < 2.1) ramp = 1 - ds / 4.4;
    }
  a.root.position.y += ramp * 0.71;
  pose(a, t, {
    speed: min(1, r.v / 26),
    turn: r.turn,
    // During the countdown the pet drivers look over the inside shoulder.
    glance: t < 0 ? (Math.sign(r.x) || 1) * clamp((-t - 0.22) * 1.6, 0, 1) : 0,
    bank: r.bank,
    launch: (ramp ? 0.168 : 0) + (r.air ? r.vy * 0.024 : 0) + roll,
    reach: r.reach,
    side: r.side,
    slam: r.slam,
    spill: r.spill,
    power: min(1, r.boost * 4),
    jet: r.boost > 0.04,
    air: r.air,
    hop: r.land ? sin((r.land / 0.34) * PI) : 0,
    goosed: r.bird ? 2 : r.item === 0 ? 1 : 0,
    flail: r.bees || r.bird ? sin(t * 16) : 0,
  });
  if (r.flip > 0) a.body.position.y += sin(r.flip * PI) * 0.93;
  a.parasol.visible = !!r.chute;
  a.parasol.rotation.z = 0.084 * sin(t * 7);
  a.extra.visible = !!r.bees;
  if (r.bees)
    a.bees.forEach((b, i) => {
      const ang = t * 7 + (PI * 2 * i) / 6;
      b.position.set(sin(ang), 1.96 + 0.42 * cos(ang * 2.3 + i), 0.52 + cos(ang));
      b.rotation.y = -ang - PI * 0.5;
    });
  a.plug.visible = !!r.pull;
  if (r.pull) {
    const b = q.rs[r.rope],
      origin = at(r.s, r.x, 1.29 + r.y),
      end = at(b.s, b.x, 1.3 + b.y),
      p = vec(origin.x, origin.y, origin.z),
      u = vec(end.x, end.y, end.z),
      d = p.clone().sub(u);
    a.rope.position.copy(p).lerp(u, 0.5);
    a.rope.scale.y = d.length();
    a.rope.quaternion.setFromUnitVectors(vec(0, 1, 0), d.normalize());
    a.tip.position.copy(u);
    a.tip.quaternion.copy(a.rope.quaternion);
  }
  a.magnet.visible = !!r.mag;
  if (r.mag)
    a.magnet.children.forEach((m, i) => {
      let f = (t * 1.15 + i / 3) % 1;
      m.scale.setScalar(1 + f * 6);
      m.material.opacity = 1 - f;
    });
}
function trail(scn) {
  let count = 600,
    o = new T.Object3D(),
    col = new T.Color(),
    m = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), count),
    k = 0;
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  m.frustumCulled = false;
  scn.add(m);
  function piece(x, y, z, a, b, d, t, c) {
    if (k >= count) return;
    o.position.set(x, y, z);
    o.rotation.set(t, t * 0.674, t * 0.39);
    o.scale.set(a, b, d);
    o.updateMatrix();
    m.setMatrixAt(k, o.matrix);
    m.setColorAt(k++, col.set(c));
  }
  return (q, events, views, { at, length }) => {
    k = 0;
    for (let e of events) {
      let t = q.t - e.t;
      if (t < 0 || t > 1.48 || !views.some((r) => abs(diff(e.s - r.s, length)) < 38)) continue;
      let cans = e.type === 'smash',
        paper = e.type === 'finish' || e.type === 'lap' || e.type === 'gift',
        debris = cans || paper;
      if (
        !debris &&
        !['grab', 'bump', 'wall', 'wham', 'land', 'goose', 'pass', 'panic'].includes(e.type)
      )
        continue;
      if (!debris && t > 0.65) continue;
      let rnd = rng(451 + e.n * 151);
      for (let i = 0; i < (cans ? 32 : paper ? 41 : 19); i++) {
        const h = (cans ? 1.2 : paper ? 2.7 : 1) + (rnd() * 6.1 + 1) * t - 8.99 * t * t;
        const p = at(
            e.s + t * (rnd() * 14 + 4),
            e.x + (rnd() - 0.5) * 14 * t,
            h < 0 ? abs(h * 0.19) % 1 : h,
          ),
          d = debris ? 0.128 : 0.068;
        piece(
          p.x,
          p.y,
          p.z,
          d * 1.44,
          cans ? 0.27 : d * 0.88,
          cans ? 0.21 : d * 0.43,
          i + t * 12,
          cans
            ? q.track === 'frost'
              ? [0x65dffe, 0xf8ffff, 0x8aa6ff][i % 3]
              : q.track === 'pier'
                ? [0xff5697, 0xffec9c, 0x46f4d6][i % 3]
                : i % 3
                  ? 0xfc3926
                  : 0xffd871
            : paper
              ? [0xff3376, 0xffce21, 0x21ecfc, 0xa34dff][i % 4]
              : i % 2
                ? 0xff6725
                : 0xfff669,
        );
      }
    }
    for (let r of q.rs)
      if (r.drift || r.boost > 0.05 || r.lock || r.ice) {
        for (let j = 0; j < 13; j++) {
          let f = (q.t * 4 + j * 0.137) % 1,
            k = j % 2 ? 1 : -1;
          let p = at(
            r.s - 0.87 - f * 3.41,
            r.x + k * (0.76 + 0.4 * f) + f * r.bank * 0.843,
            r.y + 0.245 + 0.151 * sin(j + q.t * 23),
          );
          piece(
            p.x,
            p.y,
            p.z,
            0.067,
            0.068,
            0.18,
            j + f,
            r.boost ? (j % 3 ? 0xff972e : 0xffffad) : r.charge > 1.18 ? 0xff308b : 0x00eeff,
          );
        }
      }
    m.count = k;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  };
}
export class Stage {
  constructor(canvas) {
    this.gpu = new T.WebGLRenderer({
      canvas,
      alpha: false,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.gpu.autoClear = false;
    this.scene = new T.Scene();
    this.scene.background = new T.Color(0xb0e7fb);
    this.scene.fog = new T.Fog(0xc9ecfd, 18, 83);
    lights(this.scene);
    this.worlds = new Map();
    this.cars = [];
    this.garage = new Map();
    this.trail = trail(this.scene);
    this.cams = [0, 1].map(() => new T.PerspectiveCamera(63, 1, 0.082, 98));
    this.size = 0;
    this.eco = eco();
  }
  select(id) {
    const road = course(id);
    if (this.market?.road === road) return;
    // Avoid retaining a whole park, zoo, candy kingdom etc. on a tablet.
    // Dispose the outgoing trip's private resources. The template geometry,
    // vertex-colour materials and shadow texture are shared with the garage.
    if (this.market) {
      this.scene.remove(this.market.root);
      if (this.market.road.zones) {
        const geometries = new Set(), materials = new Set();
        this.market.root.traverse((obj) => {
          if (!obj.isMesh && !obj.isSprite || obj.material === sm) return;
          if (obj.isMesh) geometries.add(obj.geometry);
          if (!obj.material.vertexColors) materials.add(obj.material);
        });
        for (const geometry of geometries) geometry.dispose();
        for (const material of materials) {
          material.map?.dispose();
          material.dispose();
        }
        this.worlds.delete(this.market.road.id);
      }
    }
    this.scene.background.set(0xb0e7fb);
    if (!this.worlds.has(road.id)) {
      const root = group();
      const world = market(root, road);
      world.root = root;
      for (let { o, g } of world.props)
        shadow(g, o.type === 'gift' ? 2.31 : 3.44, o.type === 'gift' ? 1.63 : 2.44).position.y =
          o.type === 'gift' ? -1.07 : 0.053;
      this.worlds.set(road.id, world);
    }
    this.market = this.worlds.get(road.id);
    this.scene.add(this.market.root);
    this.scene.fog =
      road.id === 'frost'
        ? new T.Fog(0x888dd6, 29, 118)
        : road.id === 'pier'
          ? new T.Fog(0xffc297, 36, 134)
          : road.id === 'warehouse'
            ? new T.Fog(0xc6d5df, 34, 104)
            : new T.Fog(0xc9ecfd, 18, 83);
    for (const cam of this.cams) cam.far = road.id === 'market' ? 98 : road.id === 'warehouse' ? 119 : 375;
  }
  resize(w, h) {
    let s = min(
      window.devicePixelRatio || 1,
      this.eco ? 1 : 1.36,
      Math.sqrt((this.eco ? 640000 : 1730000) / (w * h)),
    );
    if (this.size !== w + ':' + h + ':' + this.eco) {
      this.gpu.setSize(Math.round(w * s), Math.round(h * s), false);
      this.size = w + ':' + h + ':' + this.eco;
    }
  }
  show(q, ids, boxes, events, replay = false) {
    this.select(q.track);
    const { at, length, edge } = this.market.road;
    let views = ids.map((id) => q.rs[id]),
      scene = this.scene;
    // Bob wears the seat's colour. Other models can move between seats.
    // Two players can pick the same driver but must never share a live rig.
    const model = (r) => r.driver ?? r.pet ?? 'bob';
    if (
      this.cars.length !== q.rs.length ||
      q.rs.some((r) => {
        const car = this.cars[r.id];
        return car.pet !== model(r) || !sameLook(car.style, r.look);
      })
    ) {
      const copies = new Map();
      for (const car of this.cars) {
        scene.remove(car.parent);
        if (car.style) car.release();
      }
      this.cars = q.rs.map((r) => {
        const id = model(r);
        if (r.look) {
          const car = van(r.id, id, r.look);
          car.style = r.look;
          scene.add(car.parent);
          return car;
        }
        const copy = copies.get(id) ?? 0;
        copies.set(id, copy + 1);
        const key = id === 'bob' ? r.id : id + ':' + copy;
        if (!this.garage.has(key)) this.garage.set(key, van(r.id, id));
        const car = this.garage.get(key);
        car.frame.geometry = cartTemplate(r.id).geometry;
        scene.add(car.parent);
        return car;
      });
    }
    this.cars.forEach((a, i) => {
      let r = q.rs[i];
      if (views.some((b) => abs(diff(r.s - b.s - 21, length)) < 44)) sync(a, r, q, this.market);
      else for (let g of [a.root, a.ground, a.extra, a.plug]) g.visible = false;
    });
    const forward = replay?.type === 'panic';
    this.market.update(q, views, replay && !forward, events);
    this.trail(q, events, views, this.market.road);
    let gpu = this.gpu,
      canvas = gpu.domElement,
      w = canvas.width,
      h = canvas.height;
    gpu.setScissorTest(true);
    for (let i = 0; i < ids.length; i++) {
      let { x, y, a, b } = boxes[i];
      const x0 = Math.round(x * w),
        y0 = h - Math.round((y + b) * h),
        W = Math.round((x + a) * w) - x0,
        H = Math.round((y + b) * h) - Math.round(y * h);
      gpu.setScissor(x0, y0, W, H);
      gpu.setViewport(x0, y0, W, H);
      gpu.clear();
      let r = views[i],
        cam = this.cams[i],
        aspect = W / H,
        speed = clamp(r.v / 35, 0, 1),
        zoom = clamp(r.boost * 2, 0, 1),
        shake = r.impact * sin(r.impact * 48) * 0.112;
      let cs = r.s - (aspect < 1 ? 7.41 : 6.61) - 0.75 * speed,
        offset = clamp(r.x * 0.92 - r.bank * 0.42, 0.35 - edge, edge - 0.35);
      let p = at(cs, offset, 3.87 + 0.22 * speed + shake + r.y * 0.66);
      let goal = at(r.s + 4.62, r.x * 0.928, 1.43 + r.y * 0.61);
      // Show both rows at Club 53, then settle behind this player's cart
      // before "GO". Use the simulation clock for late room snapshots too.
      const reveal = q.track === 'warehouse' && !replay
        ? T.MathUtils.smoothstep(-q.t, 0.54, 3.1)
        : 0;
      if (reveal) {
        const wide = aspect < 1 ? 29 : 24;
        p = at(mix(cs, -wide, reveal), offset * (1 - reveal), mix(3.87, 10.6, reveal));
        goal = at(mix(r.s + 4.62, -1, reveal), r.x * 0.928 * (1 - reveal), mix(1.43, 2.64, reveal));
      }
      if (forward) {
        // Face into the oncoming machine so it never jumps through the lens.
        const focus = clamp(1 - abs(q.t - (replay.setup ?? replay.at) - 0.16) * 1.4, 0, 1);
        p = at(r.s - 7.45, clamp(r.x - replay.dir * 2.22, 0.45 - edge, edge - 0.45), 3.65 + r.y * 0.52);
        goal = at(
          r.s + 2.6,
          r.x * 0.93 + replay.dir * focus * 1.6,
          1.42 + r.y * 0.5 + focus * 0.59,
        );
      } else if (replay) {
        let pivot = replay.frames[Math.floor(replay.frames.length / 2)].rs[r.id];
        let side = pivot.x > 0 ? -1 : 1;
        p = at(r.s + 5.41, clamp(r.x + side * 4.16, 0.39 - edge, edge - 0.39), 2.54 + r.y * 0.8);
        goal = at(r.s + 0.04, r.x, 1.18 + r.y);
      }
      cam.position.set(p.x, p.y, p.z);
      cam.lookAt(goal.x, goal.y, goal.z);
      cam.rotateZ(replay ? -0.063 : -r.bank * 0.026 + shake * 0.36);
      cam.fov = forward
        ? aspect < 1
          ? 74
          : 58
        : replay
          ? 51
          : clamp(61 + speed * 4 + zoom * 5 + (1.27 - aspect) * 8, 54, 80);
      cam.aspect = aspect;
      cam.updateProjectionMatrix();
      cam.updateMatrixWorld();
      // Hide carts and props that would come between this camera and its driver.
      for (let [n, car] of this.cars.entries()) {
        const rival = q.rs[n];
        if (!rival) continue;
        const d = diff(rival.s - r.s, length);
        const show = replay && !forward ? d > -22 && d < 2.37 : d > -0.97 - 16 * reveal && d < 57;
        car.root.visible = car.ground.visible = show;
        car.extra.visible = show && !!rival.bees;
        car.plug.visible = show && !!rival.pull;
      }
      for (let arch of this.market.arches) {
        let d = diff(arch.s - r.s, length);
        arch.g.visible = replay && !forward ? d < 0.3 || d > 7 : d >= 0 || d < -9;
      }
      for (let { g, o } of this.market.props) {
        const d = diff(o.s - r.s, length);
        g.visible =
          !q.broken[o.id] &&
          (replay && !forward
            ? d < 1.2 && d > -38
            : d > (q.panics?.[o.id] ? -4.4 : -0.71) && d < 76);
      }
      this.market.camera?.(cam,scene,r.s);
      gpu.render(scene, cam);
    }
  }
}
