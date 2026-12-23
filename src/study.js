import * as T from 'three';
import { lights, rig, pose } from './cast.js';
const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
document.body.appendChild(r.domElement);
r.setSize(410, 320);
const s = new T.Scene(),
  a = rig(s);
lights(s);
s.background = new T.Color(0xc5dbe9);
let c = new T.OrthographicCamera(-2.21, 2.21, 1.72, -1.72, 0.05, 100);
let helper = new T.GridHelper(20, 40, 0x8bb7ce, 0xa0cada);
s.add(helper);
window.draw = (t, angle = 0, readback = true) => {
  pose(a, t, { reach: t - 0.25, slam: t - 1.62, spill: t - 1.62, side: 1 });
  c.position.set(
    ...[
      [2.5, 2.5, -5.7],
      [3, 2.5, 5.2],
      [6, 1.65, 0.25],
    ][angle],
  );
  c.lookAt(0.1, 1.19, 0);
  r.render(s, c);
  if (!readback) return;
  return {
    img: r.domElement.toDataURL(),
    hands: a.limbs.map((q) => q.hand.position.toArray()),
    feet: a.limbs.map((q) => q.boot.position.toArray()),
    hip: a.hip.position.toArray(),
  };
};
let t = 0,
  angle = 0,
  paused = false,
  last = performance.now();
function go(now) {
  if (!paused) t = (t + Math.min(0.09, (now - last) / 1000)) % 3.15;
  last = now;
  draw(t, angle, false);
  requestAnimationFrame(go);
}
addEventListener('keydown', (e) => {
  if (e.key === ' ') paused = !paused;
  if (['1', '2', '3'].includes(e.key)) angle = Number(e.key) - 1;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    paused = true;
    t = (t + 3.15 + (e.key === 'ArrowLeft' ? -1 : 1) / 60) % 3.15;
  }
});
requestAnimationFrame(go);
