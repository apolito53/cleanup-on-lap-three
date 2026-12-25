// Optional art build. Capture the actual rigs once to keep the selector light
// on phones. Only the highlighted preview needs real-time 3D rendering.
import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { columns, rows } from './src/characters.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const bundle = await build({
  stdin: {
    contents: `import * as T from 'three';
      import {rig,pose,lights} from './cast.js';
      import {characters} from './rivals.js';
      window.roster={T,rig,pose,lights,characters};`,
    resolveDir: 'src',
  },
  bundle: true,
  format: 'iife',
  write: false,
});

function render({ columns, rows }) {
  const { T, rig, pose, lights, characters } = window.roster;
  const gpu = new T.WebGLRenderer({ antialias: true, alpha: true });
  const size = 160;
  const sheet = document.createElement('canvas');
  sheet.width = size * columns;
  sheet.height = size * rows;
  const ctx = sheet.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  gpu.setSize(size * 2, size * 2);
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 50);
  // Leave room for the widest ears while keeping eyes near the midline.
  const framing = {
    bob: [0.708, 1.758],
    steve: [0.811, 1.892],
    mira: [0.968, 1.735],
    moose: [0.855, 1.962],
    buddy: [0.761, 1.799],
    gravy: [0.851, 1.965],
    brisket: [0.785, 1.847],
    beavis: [0.799, 1.927, -0.23], // Show the hooked tail behind his ear.
  };
  for (const [i, { id }] of characters.entries()) {
    const scene = new T.Scene();
    lights(scene);
    pose(rig(scene, 0, id), 1.47);
    const col = i % columns;
    const [extent, y, yaw = col < columns / 2 ? -0.34 : 0.26] = framing[id] ?? [0.799, 1.927];
    camera.position.set(7 * Math.sin(yaw), y + 0.5, 0.84 - 7 * Math.cos(yaw));
    camera.lookAt(0, y, 0.84);
    camera.zoom = 1 / extent;
    camera.updateProjectionMatrix();
    gpu.render(scene, camera);
    ctx.drawImage(gpu.domElement, col * size, Math.floor(i / columns) * size, size, size);
  }
  return sheet.toDataURL('image/webp', 0.903).split(',')[1];
}

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--use-gl=angle'],
});
try {
  const page = await browser.newPage();
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  const data = await page.evaluate(render, { columns, rows });
  await writeFile('src/previews/drivers.webp', Buffer.from(data, 'base64'));
} finally {
  await browser.close();
}
