// Run only on a disposable GitHub-hosted Windows runner. No debug flags ship.
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';
import { APP_ORIGIN } from '../src/endpoints.js';

assert.equal(process.env.RUNNER_ENVIRONMENT, 'github-hosted');
assert.equal(process.platform, 'win32');
const { installer, dirty } = JSON.parse(readFileSync('desktop/out/manifest.json'));
assert.equal(dirty, false, 'Build changed the checkout');
execFileSync(join('desktop', 'out', installer), ['/S'], { timeout: 240000 });

const exe = join(process.env.LOCALAPPDATA, 'Cleanup on Lap Three', 'cleanup-on-lap-three.exe');
const profile = mkdtempSync(join(process.env.RUNNER_TEMP, 'webview-'));
const game = spawn(exe, [], {
  env: {
    ...process.env,
    WEBVIEW2_USER_DATA_FOLDER: profile,
    WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS:
      '--remote-debugging-port=9222 --enable-unsafe-swiftshader --use-angle=swiftshader',
  },
});
let browser;
try {
  for (let i = 0; i < 60 && !browser; i++) {
    assert.equal(game.exitCode, null, 'Game closed during launch');
    await delay(500);
    browser = await chromium.connectOverCDP('http://127.0.0.1:9222', { timeout: 1500 })
      .catch(() => null);
  }
  assert.ok(browser, 'WebView2 unavailable');
  const context = browser.contexts()[0];
  const page = context.pages()[0] || await context.waitForEvent('page', { timeout: 15000 });
  page.on('console', (msg) => { if (msg.type() === 'error') console.error(msg.text()); });
  await page.waitForURL(APP_ORIGIN + '/**', { timeout: 30000 });
  assert.ok(await page.evaluate(() => window.isSecureContext));
  await page.click('#solo', { timeout: 60000 });
  await page.click('#pause', { timeout: 30000 });
  await page.waitForSelector('#exit', { timeout: 15000 });
  console.log('Installed game launched, started and paused a local race.');
} finally {
  await browser?.close();
  if (game.exitCode === null) game.kill();
}
