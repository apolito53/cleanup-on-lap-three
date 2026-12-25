// Optional Playwright check of the real standalone build and a loopback room.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { characters } from './src/rivals.js';
import { columns, rows } from './src/characters.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const server = spawn(process.execPath, [fileURLToPath(new URL('./serve.cjs', import.meta.url))], {
  env: { ...process.env, PORT: '0', PUBLIC_ORIGIN: '', BIND_ADDRESS: '127.0.0.1' },
  stdio: ['ignore', 'pipe', 'inherit'],
});
let browser;
try {
  const base = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(Error('Room host unavailable')), 8000);
    server.on('error', reject);
    server.stdout.on('data', (data) => {
      const port = data.toString().match(/localhost:([0-9]+)/)?.[1];
      if (port) {
        clearTimeout(timer);
        resolve('http://127.0.0.1:' + port + '/');
      }
    });
  });
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: [
      '--enable-unsafe-swiftshader',
      '--use-angle=swiftshader',
      '--use-gl=angle',
      '--disable-dev-shm-usage',
    ],
  });
  const errors = [];
  async function player(link) {
    const p = await browser.newPage({
      viewport: { width: 844, height: 480 },
      reducedMotion: 'reduce',
    });
    p.setDefaultTimeout(60000);
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(link);
    return p;
  }
  const host = await player(base + '#characters');
  const grid = host.locator('[data-driver]');
  const names = await grid.allTextContents();
  assert.deepEqual(
    names,
    characters.map((c) => c.name),
  );
  assert.deepEqual(names.slice(0, 2), ['Bob', 'Steve']);
  await host.keyboard.press('ArrowUp');
  await host.keyboard.press('ArrowLeft');
  assert.equal(await host.textContent('.spotlight strong'), characters.at(-1).name);
  await host.keyboard.press('ArrowRight');
  await host.keyboard.press('ArrowDown');
  assert.equal(await host.textContent('.spotlight strong'), 'Bob');
  for (const [width, height] of [
    [375, 667],
    [1366, 768],
    [844, 480],
  ]) {
    await host.setViewportSize({ width, height });
    const layout = await host.evaluate(() => {
      const panel = document.querySelector('#panel');
      const face = document.querySelector('.portraits .face');
      const cells = [...document.querySelectorAll('[data-driver]')];
      return {
        fits: panel.scrollHeight <= panel.clientHeight && panel.scrollWidth <= panel.clientWidth,
        columns: new Set(cells.map((c) => c.offsetLeft)).size,
        rows: new Set(cells.map((c) => c.offsetTop)).size,
        sheet: face.style.backgroundSize,
      };
    });
    assert.deepEqual(layout, {
      fits: true,
      columns,
      rows,
      sheet: `${columns * 100}% ${rows * 100}%`,
    });
  }
  await host.keyboard.press('ArrowRight');
  await host.keyboard.press('Enter');
  assert.equal(await host.textContent('#driverSelect strong'), 'Steve');
  await host.click('#split');
  await host.click('#seat1');
  await host.keyboard.press('End');
  assert.equal(await host.textContent('.spotlight strong'), characters.at(-1).name);
  await host.click('[data-driver="leena"]');
  await host.click('#pick');
  assert.deepEqual(await host.locator('.seats strong').allTextContents(), ['Steve', 'Leena']);
  await host.click('#dismiss');
  await host.click('#driverSelect');
  await host.click('[data-driver="gravy"]');
  await host.keyboard.press('Escape');
  await host.goto(base);
  await host.reload();
  assert.equal(await host.textContent('#driverSelect strong'), 'Steve');
  await host.click('#party');
  await host.uncheck('#voiceDefault');
  await host.fill('#name', 'Racer');
  await host.click('#create');
  const code = await host.textContent('#roomCode');
  const guest = await player(base + '#' + code);
  await guest.uncheck('#voiceDefault');
  await guest.fill('#name', 'Guest');
  await guest.click('#seat0');
  await guest.click('[data-driver="olive"]');
  await guest.click('#pick');
  assert.equal(await guest.inputValue('#name'), 'Guest');
  assert.equal(await guest.inputValue('#code'), code);
  assert.equal(await guest.isChecked('#voiceDefault'), false);
  await host.click('#seat0');
  await host.click('[data-driver="mira"]');
  await guest.click('#join');
  await guest.waitForSelector('#roomCode');
  // A join while browsing must leave the pending choice alone.
  assert.equal(await host.textContent('.spotlight strong'), 'Mira');
  await host.click('#pick');
  for (const p of [guest, host]) {
    await p.waitForFunction(() => document.querySelector('.roster small')?.textContent === 'Mira');
    assert.deepEqual(await p.locator('.roster small').allTextContents(), ['Mira', 'Olive']);
  }
  await guest.click('#seat0');
  await host.click('#startNet');
  for (const p of [host, guest]) {
    await p.waitForSelector('#pause', { state: 'visible' });
    assert.equal(await p.locator('#pick').count(), 0);
  }
  assert.deepEqual(errors, []);
  console.log(
    'Grid, keyboard, split seats, cancel, persistence, invite, lobby changes and race start passed.',
  );
} finally {
  server.kill();
  await browser?.close();
}
