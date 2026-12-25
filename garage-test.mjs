// Optional Playwright smoke test. Exercise the real client without a public deployment.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { specials } from './src/specials.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: [
    '--enable-unsafe-swiftshader',
    '--use-angle=swiftshader',
    '--use-gl=angle',
    '--disable-dev-shm-usage',
    '--disable-gpu-compositing',
  ],
});
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.setDefaultTimeout(90000);
  const base = 'https://garage.test/';
  const html = await readFile(new URL('dist/index.html', import.meta.url));
  await page.route('**/*', (r) => r.fulfill({ contentType: 'text/html', body: html }));
  await page.addInitScript(() => {
    localStorage.setItem('cl3-muted', 'true');
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: (s) => (window.copied = s) },
    });
    Object.defineProperty(navigator, 'getGamepads', { value: () => window.pads || [] });
  });
  const get = (key) => page.evaluate((k) => localStorage.getItem('cl3-' + k), key);
  const tap = (selector) => page.locator(selector).tap();
  const pressed = (selector) => page.getAttribute(selector, 'aria-pressed');
  const checkLayout = async (width, height) => {
    await page.setViewportSize({ width, height });
    const bad = await page.evaluate(() => {
      const panel = document.querySelector('#panel');
      return [panel, ...panel.querySelectorAll('button:not([hidden]),.goods,.goods b')]
        .filter((el) => {
          const rect = el.getBoundingClientRect();
          return (
            rect.left < -0.5 ||
            rect.top < -0.5 ||
            rect.right > innerWidth + 0.5 ||
            rect.bottom > innerHeight + 0.5 ||
            el.scrollWidth > el.clientWidth + 2 ||
            el.scrollHeight > el.clientHeight + 2
          );
        })
        .map((el) => [
          el.id || el.className || el.textContent,
          el.clientWidth,
          el.scrollWidth,
          el.clientHeight,
          el.scrollHeight,
        ]);
    });
    if (bad.length) errors.push(width + '×' + height + ' overflow ' + JSON.stringify(bad));
  };
  await page.goto(base + '#garage/steve');
  await tap('[data-item="0"]');
  await tap('#loveLook');
  await tap('[data-group="driver"]');
  await tap('[data-id="wizard"]');
  await tap('#undoLook');
  assert.equal(await pressed('[data-id="burger"]'), 'true');
  await tap('[data-group="cart"]');
  await tap('[data-slot="wheels"]');
  for (const [w, h] of [
    [320, 568],
    [390, 844],
    [844, 390],
    [1024, 768],
    [1366, 768],
  ])
    await checkLayout(w, h);
  await tap('[data-id="donut"]');
  assert.equal(await pressed('[data-id=""]'), 'true');
  await tap('#shuffleLook');
  await tap('#resetLook');
  await tap('[data-slot="favorites"]');
  await tap('.goods button');
  await tap('#linkLook');
  const link = await page.evaluate(() => window.copied);
  assert.ok(link.startsWith(base + '#garage/steve?'));
  const download = page.waitForEvent('download');
  await tap('#photoLook');
  const card = await readFile(await (await download).path());
  assert.equal(card.readUInt32BE(16), 1200);
  assert.equal(card.readUInt32BE(20), 1200);
  await tap('#dismiss');
  assert.equal(await get('driver'), null);
  await page.goto(link);
  await page.waitForSelector('#saveLook');
  assert.equal(await pressed('[data-item="0"]'), 'true');
  assert.equal(await get('driver'), null);
  await tap('#saveLook');
  await page.reload();
  assert.equal(await get('driver'), 'steve');
  assert.deepEqual(JSON.parse(await get('look-0-steve')), specials[0].look);
  console.log('ok look edits, small displays, favorites, card download and shared draft');
  await tap('#split');
  await tap('#seat1');
  await page.keyboard.press('x');
  await checkLayout(375, 667);
  await tap('[data-item="2"]');
  await tap('#saveLook');
  assert.deepEqual(JSON.parse(await get('look-1-steve')), specials[2].look);
  assert.deepEqual(JSON.parse(await get('look-0-steve')), specials[0].look);
  assert.deepEqual(await page.locator('.seats strong').allTextContents(), ['Steve', 'Steve']);
  await tap('#dismiss');
  await tap('#garage');
  assert.equal(await pressed('[data-item="0"]'), 'true');
  await tap('#nextPet');
  assert.equal(await pressed('#loveLook'), 'false');
  await tap('#prevPet');
  assert.equal(await pressed('#loveLook'), 'true');
  const pad = (n) =>
    page.evaluate(
      (button) =>
        new Promise((resolve) => {
          window.pads = [
            {
              axes: [0, 0],
              buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: i === button })),
            },
          ];
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
        }),
      n,
    );
  await pad(-1);
  await pad(5);
  await pad(-1);
  await pad(5);
  assert.equal(await pressed('[data-slot="basket"]'), 'true');
  await pad(-1);
  await pad(1);
  await tap('#pets');
  await tap('#costumeParty');
  assert.equal(await get('costumeParty'), 'true');
  await tap('#dismiss');
  await tap('#pets');
  assert.equal(await page.getAttribute('#costumeParty', 'aria-checked'), 'true');
  assert.deepEqual(errors, []);
  console.log('ok separate seats, saved equipment, gamepad browsing and costume party');
} finally {
  await browser.close();
}
