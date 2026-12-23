// Browser-level check of the shipped game, with isolated profiles and synthetic microphones.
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
    const timeout = setTimeout(() => reject(Error('No room host')), 8000);
    server.on('error', reject);
    server.stdout.on('data', (data) => {
      const port = String(data).match(/localhost:(\d+)/)?.[1];
      if (port) {
        clearTimeout(timeout);
        resolve('http://127.0.0.1:' + port + '/');
      }
    });
  });
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: [
      '--use-fake-device-for-media-stream',
      '--use-fake-ui-for-media-stream',
      '--enable-unsafe-swiftshader',
      '--use-angle=swiftshader',
      '--use-gl=angle',
      '--disable-dev-shm-usage',
    ],
  });
  const errors = [];
  async function player(url) {
    const p = await browser.newPage({ viewport: { width: 800, height: 520 } });
    p.on('pageerror', (e) => errors.push(e.message));
    await p.addInitScript(() => {
      const devices = navigator.mediaDevices;
      const open = devices.getUserMedia.bind(devices);
      window.micCalls = 0;
      devices.getUserMedia = async (options) => {
        window.micCalls++;
        const stream = await open(options);
        window.micTrack = stream.getAudioTracks()[0];
        return stream;
      };
    });
    await p.goto(url);
    if (url === base) await p.click('#party');
    assert.equal(await p.isChecked('#voiceDefault'), true);
    assert.equal(await p.evaluate(() => window.micCalls), 0);
    return p;
  }
  const host = await player(base);
  await host.fill('#code', 'ZZZZ');
  await host.click('#join');
  await host.getByText(/Room not found/).waitFor();
  assert.equal(await host.evaluate(() => window.micCalls), 0);
  await host.click('#create');
  const on = '#micToggle[aria-pressed="true"]';
  await host.waitForSelector(on);
  const invite = base + '#' + (await host.innerText('#roomCode'));
  const guest = await player(invite);
  await guest.click('#join');
  await guest.waitForSelector(on);
  await host.waitForSelector('.roster div:nth-child(2) svg');
  for (const p of [host, guest]) {
    assert.deepEqual(await p.evaluate(() => [window.micCalls, window.micTrack.enabled]), [1, false]);
  }
  await guest.click('#micToggle');
  await guest.waitForFunction(() => window.micTrack.readyState === 'ended');
  await guest.click('#leave');
  await host.waitForSelector('.roster div:nth-child(2)', { state: 'detached' });
  await guest.reload();
  await guest.click('#party');
  assert.equal(await guest.isChecked('#voiceDefault'), false);
  await guest.fill('#code', await host.innerText('#roomCode'));
  await guest.click('#join');
  await guest.waitForSelector('#micToggle[aria-pressed="false"]');
  await host.waitForSelector('#startNet:enabled');
  await host.click('#startNet');
  await guest.waitForSelector('#pause');
  assert.equal(await guest.evaluate(() => window.micCalls), 0);
  await host.bringToFront();
  await host.waitForSelector('#talk');
  await host.keyboard.down('v');
  await host.waitForFunction(() => window.micTrack.enabled);
  await host.keyboard.up('v');
  await host.waitForFunction(() => !window.micTrack.enabled);
  assert.equal(await host.evaluate(() => window.micCalls), 1);
  assert.deepEqual(errors, []);
  console.log(
    'Default proximity, failed join, roster refresh, opt-out across reload and push-to-talk passed.',
  );
} finally {
  server.kill();
  await browser?.close();
}
