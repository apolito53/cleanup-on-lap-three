// Exercise the shipping page at its Windows WebView origin. No live traffic.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import WebSocket from 'ws';
import server from './api/race.js';

const { chromium } = createRequire(new URL('./desktop/package.json', import.meta.url))('playwright');
const config = JSON.parse(
  readFileSync(new URL('./desktop/src-tauri/tauri.conf.json', import.meta.url), 'utf8'),
);
const html = readFileSync(new URL('./dist/index.html', import.meta.url), 'utf8');
const app = 'https://tauri.localhost';
const site = 'https://cleanup-on-lap-three.vercel.app';
const endpoint = 'wss://cleanup-on-lap-three.vercel.app/api/race';
// Tauri authorizes the bundled inline script by hash when embedding HTML.
const script = html.match(/<script>([\s\S]+?)<\/script>/)[1].replaceAll('\r\n', '\n');
const digest = createHash('sha256').update(script).digest('base64');
const csp = config.app.security.csp.replace('script-src ', `script-src 'sha256-${digest}' `);
assert.equal(config.app.windows[0].useHttpsScheme, true);
// Playwright's WebSocket mock bypasses the browser's connect-src check.
assert.ok(csp.match(/connect-src [^;]*/)[0].split(/\s+/).includes(endpoint));
const errors = [];
const sockets = [];
server.listen(0, '127.0.0.1');
await once(server, 'listening');
let browser;
try {
  browser = await chromium.launch({
    channel: process.platform === 'win32' && !process.env.CHROMIUM_PATH ? 'msedge' : undefined,
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--use-gl=angle'],
  });
  async function player(origin, hash = '') {
    const page = await browser.newPage({
      viewport: { width: 844, height: 480 },
      reducedMotion: 'reduce',
      offline: origin === app,
      serviceWorkers: 'block',
    });
    page.setDefaultTimeout(60000);
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    await page.route('**/*', (route) => {
      if (route.request().url() === origin + '/' && route.request().isNavigationRequest())
        return route.fulfill({
          contentType: 'text/html; charset=utf-8',
          headers: origin === app ? { 'Content-Security-Policy': csp } : {},
          body: html,
        });
      errors.push('Unexpected request ' + route.request().url());
      return route.abort();
    });
    // Only redirect the transport. Exercise the real host/origin guard and room code.
    await page.routeWebSocket('**/*', async (route) => {
      const url = new URL(route.url());
      assert.equal(url.href, endpoint);
      const ws = new WebSocket('ws://127.0.0.1:' + server.address().port + url.pathname, {
        origin: new URL(page.url()).origin,
        headers: { Host: url.host },
      });
      sockets.push(ws);
      await once(ws, 'open');
      route.onMessage((message) => ws.send(message));
      ws.on('message', function forward(data, binary) {
        route.send(binary ? data : data.toString());
        // Stop at the grid. hosted-test.mjs covers the live snapshot stream.
        if (!binary && JSON.parse(data).type === 'start') ws.off('message', forward);
      });
    });
    await page.goto(origin + '/' + hash);
    assert.deepEqual(errors, []);
    return page;
  }
  const host = await player(app);
  await host.click('#solo');
  await host.click('#pause');
  await host.click('#exit');
  assert.equal(sockets.length, 0);
  assert.deepEqual(errors, []);
  await host.context().setOffline(false);
  await host.click('#party');
  await host.uncheck('#voiceDefault');
  await host.click('#create');
  const code = await host.textContent('#roomCode');
  const invite = await host.inputValue('#invite');
  assert.equal(invite, site + '/#' + code);
  const guest = await player(site, new URL(invite).hash);
  await guest.uncheck('#voiceDefault');
  await guest.click('#join');
  await Promise.all([
    host.waitForSelector('#pause'),
    guest.waitForSelector('#pause'),
    host.click('#startNet'),
  ]);
  assert.deepEqual(errors, []);
  console.log('Offline quick race, desktop invite and browser cross-play start passed.');
} finally {
  for (const ws of sockets) ws.terminate();
  await browser?.close();
  server.close();
}
