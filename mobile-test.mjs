// Optional end-to-end regression. Use real Chromium touch contacts and observe
// the driver's input in snapshots delivered to a second player on loopback.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { WebSocket } from 'ws';
import { attachRooms } from './lib/rooms.js';
import { KEY } from './src/race.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const html = readFileSync(new URL('./dist/index.html', import.meta.url));
const server = createServer((req, res) =>
  res.writeHead(200, { 'Content-Type': 'text/html' }).end(html),
);
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const origin = 'http://127.0.0.1:' + server.address().port;
attachRooms(server, {
  allowRequest: (req) => req.url === '/api/race' && req.headers.origin === origin,
});
let browser, guest;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: [
      '--enable-unsafe-swiftshader',
      '--use-angle=swiftshader',
      '--use-gl=angle',
      '--disable-dev-shm-usage',
    ],
  });
  const page = await browser.newPage({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.setDefaultTimeout(60000);
  const trip = process.argv.includes('--trip');
  await page.goto(origin + (trip ? '#track-playground' : ''));
  let state;
  async function startRoom() {
    await page.tap('#party');
    await page.uncheck('#voiceDefault');
    await page.tap('#create');
    const code = await page.textContent('#roomCode');
    state = null;
    guest = new WebSocket(origin.replace('http:', 'ws:') + '/api/race', { origin });
    guest.on('message', (data) => {
      const msg = JSON.parse(data);
      if (msg.type === 'state') state = msg.q;
    });
    await once(guest, 'open');
    guest.send(JSON.stringify({ type: 'join', name: 'Observer', code, version: trip ? 4 : 2 }));
    await page.tap('#startNet');
    await page.waitForSelector('#touch.playing [data-k="8"]');
  }
  assert.equal(await page.getAttribute('#touch', 'data-steering-mode'), 'arrows');
  await startRoom();
  const cdp = await page.context().newCDPSession(page);
  const point = async (code, id, dx = 0) => {
    const { x, y, width, height } = await page.locator('[data-k="' + code + '"]').boundingBox();
    return { id, x: Math.round(x + width / 2 + dx), y: Math.round(y + height / 2) };
  };
  const touch = (type, ...touchPoints) =>
    cdp.send('Input.dispatchTouchEvent', { type: 'touch' + type, touchPoints });
  async function check(mask, label, turn) {
    // Chromium may coalesce a touchmove until the next rendering frame.
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => resolve())));
    const { lit, axis } = await page.locator('#touch').evaluate((controls) => ({
      lit: [...controls.querySelectorAll('.held')].reduce((n, b) => n | Number(b.dataset.k), 0),
      axis: Number(controls.querySelector('#joystick').getAttribute('aria-valuenow')),
    }));
    const direction = axis < 0 ? KEY.LEFT : axis > 0 ? KEY.RIGHT : 0;
    assert.equal(lit | direction, mask, label + ' (controls)');
    const end = Date.now() + 6000;
    const after = Math.max(0, state?.t ?? 0) + 0.1;
    while (Date.now() < end && (!state || state.t < after || state.rs[0].last !== mask))
      await delay(20);
    assert.ok(state?.t >= after, label + ' (missing snapshot)');
    assert.equal(state.rs[0].last, mask, label + ' (room)');
    if (turn !== undefined) {
      // The simulation smooths turns. Wait until the observed cart settles.
      while (Date.now() < end && Math.abs(state.rs[0].turn - turn) > 0.055) await delay(20);
      assert.ok(Math.abs(state.rs[0].turn - turn) <= 0.055, label + ' (strength)');
    }
    console.log('ok', label);
  }
  const { LEFT, RIGHT, DRIFT } = KEY;
  const left = await point(LEFT, 1),
    right = await point(RIGHT, 1),
    drift = await point(DRIFT, 2);
  await touch('Start', left, drift);
  await check(LEFT | DRIFT, 'left and drift together');
  await touch('Move', { id: 1, x: 200, y: 170 }, drift);
  await check(DRIFT, 'off both arrows while drifting');
  await touch('Move', right, drift);
  await check(RIGHT | DRIFT, 'slide back onto right');
  await touch('Move', left, drift);
  await check(LEFT | DRIFT, 'reverse without lifting');
  await touch('End', left);
  await check(DRIFT, 'lift just the steering thumb');
  await touch('Move', await point(RIGHT, 2));
  await check(DRIFT, 'action thumb cannot accidentally steer');
  await touch('End');
  await check(0, 'release all');
  await touch('Start', left, await point(LEFT, 2, 9));
  await touch('End', left);
  await check(LEFT, 'one of two contacts still holds left');
  await touch('Cancel');
  await check(0, 'system cancellation');

  // Model an interrupted capture and delivery of the release to another element.
  const down = (missCapture) =>
    page.locator('[data-k="2"]').evaluate((b, skip) => {
      if (skip) b.setPointerCapture = () => {};
      b.dispatchEvent(
        new PointerEvent('pointerdown', {
          pointerType: 'touch',
          pointerId: 123,
          buttons: 1,
          bubbles: true,
        }),
      );
      delete b.setPointerCapture;
    }, missCapture);
  await down(false);
  await check(0, 'capture rejects an inactive pointer');
  for (const type of ['pointerup', 'lostpointercapture', 'touchend', 'touchcancel']) {
    await down(true);
    await check(RIGHT, 'press before ' + type);
    await page.evaluate((type) => {
      document.body.dispatchEvent(
        type.startsWith('touch')
          ? new TouchEvent(type)
          : new PointerEvent(type, { pointerId: 123 }),
      );
    }, type);
    await check(0, 'off-button ' + type);
  }
  await touch('Start', left);
  await check(LEFT, 'steering before rotation');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForSelector('#touch .held', { state: 'hidden', timeout: 4000 });
  await check(0, 'rotation releases old coordinates');
  await touch('End');
  await touch('Start', await point(RIGHT, 1));
  await check(RIGHT, 'portrait controls');
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  await check(0, 'backgrounding sends neutral input');
  await touch('End');
  await touch('Start', await point(LEFT, 1));
  await check(LEFT, 'steering before pause');
  await page.evaluate(() => document.getElementById('pause').click());
  await check(0, 'opening the room menu stops the turn');
  await page.evaluate(() => document.getElementById('cont').click());
  await touch('Move', await point(RIGHT, 1));
  await check(0, 'moving a pre-pause contact cannot steer');
  await touch('End');

  // Use a fresh race so a slower software renderer can run both sets of checks.
  guest.terminate();
  await page.goto(origin + '?stick');
  await page.tap('#steering');
  await page.tap('[data-steering="joystick"]');
  await page.tap('#steerDone');
  await page.reload();
  assert.equal(await page.getAttribute('#touch', 'data-steering-mode'), 'joystick');
  await startRoom();
  const stick = page.locator('#joystick');
  assert.equal(await page.isVisible('[data-k="1"]'), false);
  const rect = await stick.boundingBox();
  const thumb = (dx = 0, dy = 0, id = 1) => ({
    id,
    x: Math.round(rect.x + rect.width / 2 + dx),
    y: Math.round(rect.y + rect.height / 2 + dy),
  });
  const drag = await point(DRIFT, 2);
  await touch('Start', thumb(-12), drag);
  await check(DRIFT, 'off-centre landing is neutral', 0);
  await touch('Move', thumb(-8, -34), drag);
  await check(DRIFT, 'vertical movement and small tremors stay neutral', 0);
  await touch('Move', thumb(11), drag);
  await check(DRIFT | RIGHT, 'half turn with drift', 0.5);
  await touch('Move', thumb(60), drag);
  await check(DRIFT | RIGHT, 'full turn without changing direction', 1);
  await touch('Move', thumb(-12), drag);
  await check(DRIFT, 'return to initial contact', 0);
  await touch('Move', thumb(-55), drag);
  await check(DRIFT | LEFT, 'reverse with joystick', -1);
  await touch('End', thumb(-55));
  await check(DRIFT, 'release joystick independently', 0);
  assert.equal(await stick.getAttribute('aria-valuenow'), '0');
  await touch('Move', thumb(0, 0, 2));
  await check(DRIFT, 'drift contact cannot take over the joystick');
  await touch('End');
  await touch('Start', thumb(), thumb(20, 0, 2));
  await touch('Move', thumb(-42), thumb(45, 0, 2));
  await check(LEFT, 'only first stick contact steers', -1);
  await touch('Cancel');
  await check(0, 'cancel centres joystick', 0);
  await touch('Start', thumb());
  await touch('Move', thumb(44));
  await check(RIGHT, 'joystick before backgrounding');
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  await check(0, 'backgrounding releases joystick', 0);
  await touch('End');
  await touch('Start', thumb());
  await touch('Move', thumb(44));
  await check(RIGHT, 'joystick before rotation');
  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForSelector('#joystick.engaged', { state: 'hidden' });
  await check(0, 'rotation resets joystick', 0);
  await touch('End');
  const box = await stick.boundingBox();
  const from = { id: 1, x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await touch('Start', from, await point(KEY.BRAKE, 2));
  await touch('Move', { ...from, x: from.x + 50 }, await point(KEY.BRAKE, 2));
  await check(RIGHT | KEY.BRAKE, 'landscape braking and steering together', 1);
  await page.evaluate(() => document.getElementById('pause').click());
  await check(0, 'room menu releases both thumbs', 0);
  await page.evaluate(() => {
    document.querySelector('[data-steering="arrows"]').click();
    document.getElementById('cont').click();
  });
  assert.equal(await stick.isVisible(), false);
  await touch('Move', await point(LEFT, 1), await point(DRIFT, 2));
  await check(0, 'changing controls cannot revive held contacts');
  await touch('End');
  await touch('Start', await point(LEFT, 1));
  await check(LEFT, 'digital steering restored at full strength', -1);
  await touch('End');
  await check(0, 'release after switching modes', 0);
  assert.deepEqual(errors, []);
} finally {
  guest?.terminate();
  await browser?.close();
  server.close();
}
