// Optional Playwright check of the real standalone build and a loopback room.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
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
  assert.equal(await grid.count(), 15);
  assert.deepEqual((await grid.allTextContents()).slice(0, 2), ['Bob', 'Steve']);
  await host.keyboard.press('ArrowRight');
  await host.keyboard.press('Enter');
  assert.equal(await host.textContent('#driverSelect strong'), 'Steve');
  await host.click('#split');
  await host.click('#seat1');
  await host.keyboard.press('End');
  await host.click('#pick');
  assert.deepEqual(await host.locator('.seats strong').allTextContents(), ['Steve', 'Beavis']);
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
  await guest.click('[data-driver="buddy"]');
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
    assert.deepEqual(await p.locator('.roster small').allTextContents(), ['Mira', 'Buddy']);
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
