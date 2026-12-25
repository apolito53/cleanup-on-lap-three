import * as T from 'three';
import { rig, pose, lights, mix, cartTemplate, setFrame, releaseRig } from '../cast.js';
import { sameLook, driverSlots } from '../looks.js';
import { pets } from '../rivals.js';

const perPage = 4;
const pages = Math.ceil(pets.length / perPage);
const portraitExtent = { mira: 1.08, steve: 0.97, olive: 1.14 };
// Avoid a single portrait on the last page. Use two there and three on the previous page.
const starts = Array.from({ length: pages }, (_, i) => i * perPage);
if (pages > 1 && pets.length % perPage === 1) starts[pages - 1]--;

function controls(button, model) {
  let start = 0,
    base = 0,
    drag = false;
  button.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    drag = false;
    start = e.clientX;
    base = model.angle;
    button.setPointerCapture(e.pointerId);
  };
  button.onpointermove = (e) => {
    if (!button.hasPointerCapture(e.pointerId)) return;
    const delta = e.clientX - start;
    if (Math.abs(delta) > 5) drag = true;
    if (drag) model.target = model.angle = base + (delta * 5) / button.clientWidth;
  };
  button.onkeydown = (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      model.target = model.angle += ((e.key === 'ArrowRight' ? 1 : -1) * Math.PI) / 6;
    }
  };
  button.onclick = (e) => {
    if (drag && e.detail) return;
    model.full = !model.full;
    if (!model.full && !model.slot) model.angle = model.home;
    button.setAttribute('aria-pressed', String(model.full));
  };
}

// One transparent canvas spans the portraits. Keep it and the rigs between
// menu visits, and stop rendering them when the panel leaves the document.
export class Showroom {
  constructor() {
    this.gpu = new T.WebGLRenderer({ antialias: true, alpha: true });
    this.canvas = this.gpu.domElement;
    this.canvas.setAttribute('aria-hidden', 'true');
    this.gpu.autoClear = false;
    this.camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.05, 18);
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)');
    this.models = new Map();
    this.page = pages - 1;
  }
  open(deck, focusPet, costumes = null) {
    this.costumes = costumes;
    const index = pets.findIndex((p) => p.id === focusPet);
    if (index >= 0) this.page = starts.findLastIndex((start) => start <= index);
    const title = deck.parentElement.querySelector('h2');
    const header = document.createElement('div');
    header.className = 'petTop';
    const nav = document.createElement('nav');
    nav.className = 'petPages';
    nav.setAttribute('aria-label', 'Pet gallery');
    nav.innerHTML =
      '<button aria-label="Previous pets" aria-controls="petDeck"></button><span aria-live="polite" aria-atomic="true"></span><button aria-label="Next pets" aria-controls="petDeck"></button>';
    title.replaceWith(header);
    header.append(title, nav);
    const turn = (delta) => {
      this.page = (this.page + delta + pages) % pages;
      nav.querySelector('span').textContent = this.page + 1 + ' / ' + pages;
      this.showPage(deck);
    };
    nav.firstElementChild.onclick = () => turn(-1);
    nav.lastElementChild.onclick = () => turn(1);
    turn(0);
  }
  // One editable rig, separate from the finite stock gallery. Swapping cart
  // parts keeps the face, joints and fur intact. Old GPU buffers leave with it.
  releaseCustom() {
    if (!this.custom) return;
    releaseRig(this.custom.driver);
    this.custom = null;
  }
  close() {
    this.visible = [];
    this.canvas.remove();
    this.clearParty();
    this.releaseCustom();
  }
  model(id, seat, look) {
    const active = this.custom;
    const custom = look && Object.keys(look).length;
    if (
      custom &&
      active &&
      active.driver.pet === id &&
      active.seat === seat &&
      sameLook(look, active.driver.look, driverSlots)
    ) {
      if (!sameLook(look, active.driver.look)) setFrame(active.driver, seat, look);
      return active;
    }
    this.releaseCustom();
    if (custom) {
      const scene = new T.Scene();
      lights(scene);
      return (this.custom = { scene, driver: rig(scene, seat, id, look), seat });
    }
    const key = id === 'bob' ? 'bob:' + seat : id;
    if (!this.models.has(key)) {
      const scene = new T.Scene();
      lights(scene);
      this.models.set(key, { scene, driver: rig(scene, seat, id) });
    }
    const m = this.models.get(key);
    m.driver.frame.geometry = cartTemplate(seat).geometry;
    return m;
  }
  preview(deck, character, seat, look, slot) {
    const prev = this.visible?.[0];
    const editing = slot && prev?.slot && prev.button.parentNode === deck;
    const m = { ...this.model(character.id, seat, look) };
    m.button = deck.querySelector('button');
    m.label = m.button.querySelector('strong');
    m.label.textContent = character.name;
    m.button.dataset.pet = character.id;
    m.button.setAttribute(
      'aria-label',
      character.name + ' full cart view. Use left and right to rotate.',
    );
    const angles = {
      spoiler: -2.45,
      wheels: -1.25,
      cargo: -0.53,
      back: -2.86,
      hat: -0.2,
      outfit: -0.27,
      face: -0.1,
    };
    const keep = editing && prev.slot === slot;
    m.home = slot ? (angles[slot] ?? -0.83) : -0.34;
    m.target = keep ? prev.target : m.home;
    m.angle = editing ? prev.angle : m.home;
    m.full = keep ? prev.full : !!slot && !['face', 'hat'].includes(slot);
    m.mix = editing ? prev.mix : +m.full;
    m.slot = slot;
    m.fitting = driverSlots.includes(slot);
    m.driver.frame.visible = !m.fitting;
    m.button.setAttribute('aria-pressed', String(m.full));
    if (slot)
      m.button.setAttribute(
        'aria-label',
        character.name + ' preview. Drag to turn or tap to zoom.',
      );
    controls(m.button, m);
    this.visible = [m];
    if (this.canvas.parentNode !== deck) deck.prepend(this.canvas);
    this.draw(performance.now() / 1000, 0);
  }
  // Stock portraits are reusable. Only hold on to the current page of dressed rigs.
  clearParty() {
    for (const driver of this.partyDrivers ?? []) releaseRig(driver);
    this.partyDrivers = [];
  }
  showPage(deck, costumes = this.costumes) {
    this.clearParty();
    this.costumes = costumes;
    deck.replaceChildren(this.canvas);
    const start = starts[this.page];
    const roster = pets.slice(start, starts[this.page + 1]);
    deck.dataset.count = roster.length;
    this.visible = roster.map((pet, j) => {
      const i = start + j;
      const look = costumes?.get(pet.id);
      let m;
      if (look) {
        const scene = new T.Scene();
        lights(scene);
        m = { scene, driver: rig(scene, i + 1, pet.id, look) };
        this.partyDrivers.push(m.driver);
      } else {
        m = { ...this.model(pet.id, i + 1) };
      }
      m.slot = undefined;
      m.fitting = false;
      m.driver.frame.visible = true;
      m.home = j % 2 || pet.id === 'olive' ? -0.277 : 0.277;
      const button = document.createElement('button');
      button.className = 'portrait';
      button.dataset.pet = pet.id;
      m.full = !!look;
      button.setAttribute('aria-pressed', String(m.full));
      button.setAttribute(
        'aria-label',
        pet.name + ' full cart view. Use left and right to rotate.',
      );
      button.innerHTML =
        '<span class="ordinal">' + String(i + 1).padStart(2, '0') + '</span><strong></strong>';
      m.label = button.querySelector('strong');
      m.label.textContent = pet.name;
      m.button = button;
      m.angle = look ? Math.sign(m.home) * 0.75 : m.home;
      m.mix = +m.full;
      controls(button, m);
      deck.append(button);
      return m;
    });
    this.draw(performance.now() / 1000, 0);
  }
  // A card and a favorite both show the whole cart, even in the fitting room.
  // Reuse the existing context and restore it before the next painted frame.
  photo(width = 224, height = 156) {
    const { gpu, canvas } = this;
    const m = this.visible[0];
    const old = m.driver.frame.visible;
    const result = document.createElement('canvas');
    result.width = width;
    result.height = height;
    const half = Math.max(1.84, (2.28 * height) / width);
    const side = (half * width) / height;
    const camera = new T.OrthographicCamera(-side, side, half, -half, 0.05, 30);
    camera.position.set(-5, 3.48, -5.7);
    camera.lookAt(0, 1.36, m.driver.look.spoiler ? 0.26 : 0.08);
    try {
      m.driver.frame.visible = true;
      pose(m.driver, 1.48);
      gpu.setScissorTest(false);
      if (width > canvas.width || height > canvas.height) gpu.setSize(width, height, false);
      gpu.setViewport(0, 0, canvas.width, canvas.height);
      gpu.clear();
      gpu.render(m.scene, camera);
      result.getContext('2d').drawImage(canvas, 0, 0, width, height);
      return result;
    } finally {
      m.driver.frame.visible = old;
      this.draw(performance.now() / 1000, 0);
    }
  }
  draw(time, dt) {
    const { gpu, canvas, camera } = this;
    const reduced = this.reduced.matches;
    const ratio = Math.min(2, devicePixelRatio || 1);
    const width = Math.round(canvas.clientWidth * ratio),
      height = Math.round(canvas.clientHeight * ratio);
    if (!width || !height) return;
    // Reduced motion has no idle animation. Repaint only for input, resizing
    // and explicit draws (a new page, an edit, or restoring a photo).
    const resized = canvas.width !== width || canvas.height !== height;
    if (
      reduced &&
      dt &&
      !resized &&
      this.visible.every((m) => m.lastAngle === m.angle && m.mix === +m.full)
    )
      return;
    if (resized) gpu.setSize(width, height, false);
    gpu.setScissorTest(false);
    gpu.clear();
    gpu.setScissorTest(true);
    this.visible.forEach((m, i) => {
      const btn = m.button;
      const w = Math.round(btn.offsetWidth * ratio),
        h = Math.round(btn.offsetHeight * ratio);
      const x = Math.round(btn.offsetLeft * ratio),
        y = height - h - Math.round(btn.offsetTop * ratio);
      // Stop the mesh under the nameplate so it cannot cover its rounded corners.
      const inset = Math.round(m.label.offsetHeight * ratio * 0.75);
      gpu.setScissor(x, y + inset, w, h - inset);
      gpu.setViewport(x, y, w, h);
      m.mix = mix(m.mix, +m.full, reduced ? 1 : 1 - Math.exp(-dt * 11));
      const t = reduced ? 1.5 : time + i * 1.33;
      pose(m.driver, t, { fitting: m.fitting });
      if (m.slot) m.angle = mix(m.angle, m.target, reduced ? 1 : 1 - Math.exp(-dt * 13));
      m.lastAngle = m.angle;
      const angle = m.angle + (reduced ? 0 : 0.143 * Math.sin(t * 1.42));
      const pet = m.driver.pet;
      const extent = portraitExtent[pet] ?? 0.883;
      const dressed = m.driver.look?.hat;
      const wide =
        ((m.fitting ? 1.37 : m.driver.look.spoiler ? 2.35 : m.slot ? 2.04 : 1.82) * h) / w;
      const size = mix(
        Math.max(dressed ? 1.19 : pet === 'moose' ? 1.08 : 1, (extent * h) / w),
        Math.max(m.fitting ? 1.59 : m.slot ? 1.91 : dressed ? 2.12 : 2.03, wide),
        m.mix,
      );
      const mid = mix(
        dressed ? 1.96 : 1.75,
        m.fitting ? 1.63 : m.slot ? 1.32 : dressed ? 1.07 : 1.003,
        m.mix,
      );
      const z = mix(0.723, m.fitting ? 0.9 : m.driver.look.spoiler ? 0.25 : 0.1, m.mix);
      const pitch = mix(0.082, m.fitting ? 0.127 : 0.289, m.mix);
      camera.position.set(7 * Math.sin(angle), mid + 7 * pitch, z - 7 * Math.cos(angle));
      camera.lookAt(0, mid, z);
      // Leave room for Olive's tail curl on narrow cards. Wide cards and full carts stay centred.
      const offset = pet === 'olive' ? Math.max(0, 1.39 - (size * w) / h) * Math.cos(angle) : 0;
      camera.left = -w / h + offset;
      camera.right = w / h + offset;
      camera.zoom = 1 / size;
      camera.updateProjectionMatrix();
      gpu.render(m.scene, camera);
    });
  }
}
