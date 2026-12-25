// Optional art build. Re-run after adding items or changing their order/models.
// The shop uses one transparent sheet instead of dozens of live WebGL canvases.
// Run node goods.mjs with Playwright, Chromium and sharp installed.
import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { samples, sheetColumns, sheetRows } from './src/specials.js';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const sharp = require('sharp');
const w = 180,
  h = 126;
const bundle = await build({
  stdin: {
    contents: `import * as T from 'three';
      import {rig,pose} from './cast.js';
      import {makeSample} from './garage.js';
      import {wardrobeParts} from './wardrobe.js';
      import {cartSlots} from './looks.js';
      window.studio={T,rig,pose,makeSample,wardrobeParts,cartSlots};`,
    resolveDir: 'src',
  },
  bundle: true,
  format: 'iife',
  write: false,
});

async function render({ samples, sheetColumns, sheetRows, w, h }) {
  const { T, rig, pose, makeSample, wardrobeParts, cartSlots } = window.studio;
  const gpu = new T.WebGLRenderer({ antialias: true, alpha: true });
  const sheet = document.createElement('canvas');
  sheet.width = w * sheetColumns;
  sheet.height = h * sheetRows;
  const ctx = sheet.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  gpu.setSize(w, h);
  gpu.setClearColor(0, 0);
  const camera = new T.OrthographicCamera(-w / h, w / h, 1, -1, 0.01, 40);
  const scene = new T.Scene();
  scene.add(new T.HemisphereLight(0xfffaff, 0xa7b6e5, 1.64));
  for (const [color, power, x, y, z] of [
    [0xfff1d4, 2.3, -4, 6, 5],
    [0xb5edff, 2.5, 2, 4, -6],
    [0xf2e4ff, 0.72, 5, 1, 3],
  ]) {
    const light = new T.DirectionalLight(color, power);
    light.position.set(x, y, z);
    scene.add(light);
  }
  // Turn the object into the studio light. Most clothing and mounted
  // accessories face different axes in the same driver rig.
  const views = {
    hat: [0.42, 0.32, 1],
    face: [0.24, 0.15, 1],
    outfit: [-0.38, 0.22, -1],
    back: [0.29, 0.26, 1],
    wheels: [1, 0.27, -0.47],
    cargo: [-0.48, 0.39, -1],
    spoiler: [0.56, 0.59, 1],
    basket: [-1, 0.56, -0.78],
    paint: [-1, 0.54, -0.67],
  };
  const details = {
    'hat/mohawk': [-1, 0.43, 0.4],
    'hat/halo': [0.25, 0.71, 1],
    'hat/pizza': [0.42, 0.85, 1],
    'hat/graduate': [0.52, 0.61, 1],
    'hat/egg': [0.39, 0.71, 1],
  };
  const bounds = new T.Box3(),
    vertex = new T.Vector3();
  const center = new T.Vector3(),
    extent = new T.Vector3();
  for (const [i, s] of samples.entries()) {
    const col = i % sheetColumns;
    const row = Math.floor(i / sheetColumns);
    if (!col && row) await new Promise(requestAnimationFrame);
    const display = new T.Group();
    if (s.look) {
      pose(rig(display, 0, s.pet, s.look), 1.47);
    } else if (cartSlots.includes(s.slot)) {
      display.add(makeSample(s.slot, s.id));
    } else {
      const part = wardrobeParts({ pet: 'beavis', look: { [s.slot]: s.id } })[s.slot];
      if (part) display.add(part);
    }
    const view = details[s.slot + '/' + s.id] ?? views[s.slot] ?? [-0.88, 0.37, -1];
    const eye = new T.Vector3(...view);
    const rotation = new T.Matrix4().lookAt(eye, scene.position, scene.up);
    display.quaternion.setFromRotationMatrix(rotation).invert();
    display.updateMatrixWorld(true);
    // Exact projected bounds of visible geometry ignore the hidden goose and
    // boost jets and keep even asymmetric shapes centered in their cells.
    bounds.makeEmpty();
    display.traverseVisible((node) => {
      if (!node.isMesh) return;
      const pos = node.geometry.attributes.position;
      for (let j = 0; j < pos.count; j++)
        bounds.expandByPoint(vertex.fromBufferAttribute(pos, j).applyMatrix4(node.matrixWorld));
    });
    bounds.getSize(extent);
    bounds.getCenter(center);
    if (!(extent.x > 0 && extent.y > 0)) throw new Error('Empty thumbnail for ' + s.name);
    camera.position.set(center.x, center.y, center.z + 12);
    camera.zoom = 1.8 / Math.max((extent.x * h) / w, extent.y);
    camera.updateProjectionMatrix();
    scene.add(display);
    gpu.render(scene, camera);
    ctx.drawImage(gpu.domElement, col * w, row * h, w, h);
    scene.remove(display);
    display.traverse((node) => node.geometry?.dispose());
  }
  gpu.dispose();
  // Catch context loss, an opaque clear or bleed into the next card before
  // replacing a working sheet. Each occupied cell needs art and a clear gutter.
  const { data } = ctx.getImageData(0, 0, sheet.width, sheet.height);
  for (const [i, s] of samples.entries()) {
    const left = (i % sheetColumns) * w;
    const top = Math.floor(i / sheetColumns) * h;
    let pixels = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (!data[4 * ((top + y) * sheet.width + left + x) + 3]) continue;
        if (!x || !y || x === w - 1 || y === h - 1)
          throw new Error('Thumbnail overflow for ' + s.name);
        pixels++;
      }
    }
    if (!pixels) throw new Error('Blank thumbnail for ' + s.name);
  }
  return sheet.toDataURL('image/png').split(',')[1];
}

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--use-gl=angle'],
});
try {
  // Bound the lifetime of WebGL resources even on software-rendered builds.
  const tiles = [];
  const batch = 3;
  for (let row = 0; row < sheetRows; row += batch) {
    const page = await browser.newPage();
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    const data = await page.evaluate(render, {
      samples: samples.slice(row * sheetColumns, (row + batch) * sheetColumns),
      sheetColumns,
      sheetRows: Math.min(batch, sheetRows - row),
      w,
      h,
    });
    tiles.push({ input: Buffer.from(data, 'base64'), top: row * h, left: 0 });
    await page.close();
    console.log('Rendered', Math.min(row + batch, sheetRows), 'of', sheetRows, 'rows');
  }
  const sheet = sharp({
    create: {
      width: sheetColumns * w,
      height: sheetRows * h,
      channels: 4,
      background: '#00000000',
    },
  });
  const webp = await sheet.composite(tiles).webp({ quality: 85 }).toBuffer();
  await writeFile('src/previews/goods.webp', webp);
} finally {
  await browser.close();
}
