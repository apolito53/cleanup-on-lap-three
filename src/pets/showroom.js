import * as T from 'three';
import { rig, pose, lights, mix, cartTemplate } from '../cast.js';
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
    if (drag) model.angle = base + (delta * 5) / button.clientWidth;
  };
  button.onkeydown = (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      model.angle += ((e.key === 'ArrowRight' ? 1 : -1) * Math.PI) / 6;
    }
  };
  button.onclick = (e) => {
    if (drag && e.detail) return;
    model.full = !model.full;
    if (!model.full) model.angle = model.home;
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
  open(deck, focusPet) {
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
  model(id, seat) {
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
  preview(deck, character, seat) {
    const m = this.model(character.id, seat);
    m.button = deck.querySelector('button');
    m.label = m.button.querySelector('strong');
    m.label.textContent = character.name;
    m.button.dataset.pet = character.id;
    m.button.setAttribute(
      'aria-label',
      character.name + ' full cart view. Use left and right to rotate.',
    );
    m.button.setAttribute('aria-pressed', 'false');
    m.angle = m.home = -0.34;
    m.full = false;
    m.mix = 0;
    controls(m.button, m);
    this.visible = [m];
    if (this.canvas.parentNode !== deck) deck.prepend(this.canvas);
    this.draw(performance.now() / 1000, 0);
  }
  showPage(deck) {
    deck.replaceChildren(this.canvas);
    const start = starts[this.page];
    const roster = pets.slice(start, starts[this.page + 1]);
    deck.dataset.count = roster.length;
    this.visible = roster.map((pet, j) => {
      const i = start + j;
      const m = this.model(pet.id, i + 1);
      m.home = j % 2 || pet.id === 'olive' ? -0.277 : 0.277;
      const button = document.createElement('button');
      button.className = 'portrait';
      button.dataset.pet = pet.id;
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute(
        'aria-label',
        pet.name + ' full cart view. Use left and right to rotate.',
      );
      button.innerHTML =
        '<span class="ordinal">' + String(i + 1).padStart(2, '0') + '</span><strong></strong>';
      m.label = button.querySelector('strong');
      m.label.textContent = pet.name;
      m.button = button;
      m.angle = m.home;
      m.full = false;
      m.mix = 0;
      controls(button, m);
      deck.append(button);
      return m;
    });
    this.draw(performance.now() / 1000, 0);
  }
  draw(time, dt) {
    const { gpu, canvas, camera } = this;
    const reduced = this.reduced.matches;
    const ratio = Math.min(2, devicePixelRatio || 1);
    const width = Math.round(canvas.clientWidth * ratio),
      height = Math.round(canvas.clientHeight * ratio);
    if (!width || !height) return;
    if (canvas.width !== width || canvas.height !== height) gpu.setSize(width, height, false);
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
      pose(m.driver, t);
      const angle = m.angle + (reduced ? 0 : 0.143 * Math.sin(t * 1.42));
      const pet = m.driver.pet;
      const extent = portraitExtent[pet] ?? 0.883;
      const size = mix(
        Math.max(pet === 'moose' ? 1.08 : 1, (extent * h) / w),
        Math.max(1.96, (1.69 * h) / w),
        m.mix,
      );
      const mid = mix(1.75, 1.003, m.mix);
      const z = mix(0.723, 0.1, m.mix);
      const pitch = mix(0.082, 0.289, m.mix);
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
