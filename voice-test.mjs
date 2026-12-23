// Optional development test. Chromium uses a synthetic microphone throughout.
// Start a temporary host bound to loopback, never an Internet-facing room.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
const { chromium } = createRequire(import.meta.url)('playwright');
const bundle = (
  await build({
    entryPoints: [fileURLToPath(new URL('./src/voice.js', import.meta.url))],
    bundle: true,
    format: 'iife',
    globalName: 'CartTalk',
    minify: true,
    write: false,
  })
).outputFiles[0].text;
const server = spawn(
  process.execPath,
  [process.argv[2] || fileURLToPath(new URL('./serve.cjs', import.meta.url))],
  {
    env: { ...process.env, PORT: '0', PUBLIC_ORIGIN: '', BIND_ADDRESS: '127.0.0.1' },
    stdio: ['ignore', 'pipe', 'inherit'],
  },
);
let browser;
try {
  const base = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Host did not start')), 6000);
    server.stdout.on('data', (chunk) => {
      const port = String(chunk).match(/localhost:(\d+)/)?.[1];
      if (port) {
        clearTimeout(timer);
        resolve('http://127.0.0.1:' + port);
      }
    });
    server.on('error', reject);
  });
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: [
      '--use-fake-device-for-media-stream',
      '--use-fake-ui-for-media-stream',
      '--autoplay-policy=no-user-gesture-required',
    ],
  });
  const page = await browser.newPage();
  page.on('pageerror', (err) => console.error(err));
  await page.route(base + '/', (route) =>
    route.fulfill({
      body: '<!doctype html><title>Cart voice test</title>',
      contentType: 'text/html',
    }),
  );
  await page.goto(base);
  await page.addScriptTag({ content: bundle });
  for (const fallback of [false, true]) {
    const stats = await page.evaluate(async (useFallback) => {
      const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
      async function until(fn) {
        const expiry = performance.now() + 5000;
        while (!fn()) {
          if (performance.now() > expiry) throw new Error('Timed out checking ' + fn);
          await pause(12);
        }
      }
      const check = (value, text) => {
        if (!value) throw new Error(text);
      };
      const ac = new AudioContext({ sampleRate: useFallback ? 44100 : 48000 });
      if (useFallback) Object.defineProperty(ac, 'audioWorklet', { value: null });
      await ac.resume();
      const sound = { ac, unlock() {}, muted: false };
      async function join(code) {
        const ws = new WebSocket('ws://' + location.host + '/race');
        ws.binaryType = 'arraybuffer';
        const client = {
          ws,
          voice: new CartTalk.Voice(sound),
          received: 0,
          tx: 0,
          heard: false,
          invalid: false,
        };
        const original = ws.send.bind(ws);
        ws.send = (packet) => {
          if (typeof packet !== 'string') {
            if (packet.byteLength !== 640) client.invalid = true;
            client.tx++;
          }
          original(packet);
        };
        ws.onmessage = (e) => {
          if (typeof e.data !== 'string') {
            if (e.data.byteLength !== 641) client.invalid = true;
            client.received++;
            client.voice.receive(e.data);
            if (client.voice.speaking(1 - client.id)) client.heard = true;
            return;
          }
          const m = JSON.parse(e.data);
          if (m.type === 'lobby') client.room = m;
          if (m.type === 'start') client.id = m.id;
          if (m.type === 'state') {
            client.state = m.q;
            client.voice.update(m.q, client.id);
          }
        };
        await until(() => ws.readyState === 1);
        ws.send(JSON.stringify({ type: code ? 'join' : 'create', name: code ? 'B' : 'A', code }));
        await until(() => client.room);
        check(!client.voice.enabled && !client.voice.pending, 'enabled without consent');
        check(await client.voice.enable(ws), client.voice.error);
        check(useFallback !== !!client.voice.mic.port, 'wrong capture path');
        check(!client.voice.track.enabled, 'mic enabled before key-down');
        return client;
      }
      const a = await join(),
        b = await join(a.room.code);
      a.voice.setTalking(true);
      check(!a.voice.talking, 'PTT in lobby');
      a.ws.send(JSON.stringify({ type: 'start' }));
      await until(() => a.state && b.state);
      a.voice.setTalking(true);
      await until(() => b.received > 12 && b.heard);
      check(!a.invalid && !b.invalid, 'wrong packet length');
      check(b.voice.peers.get(0).pan.pan.value < 0, 'wrong lateral direction');
      a.voice.setTalking(false);
      const sent = a.tx;
      await pause(120);
      check(!a.voice.track.enabled && a.tx === sent, 'sent after key up');
      b.voice.setTalking(true);
      await until(() => a.received > 6);
      sound.muted = true;
      await pause(180);
      check(
        !b.voice.track.enabled && !b.voice.talking && !a.voice.peers.size,
        'muted path remained live',
      );
      sound.muted = false;
      await pause(140);
      check(!b.voice.talking, 'PTT restarted after mute');
      a.voice.setTalking(true);
      window.dispatchEvent(new Event('blur'));
      check(!a.voice.talking, 'PTT held after blur');
      const aTrack = a.voice.track,
        bTrack = b.voice.track;
      a.voice.disable();
      check(aTrack.readyState === 'ended' && !a.voice.enabled, 'mic retained after opt out');
      b.ws.close();
      await until(() => !b.voice.enabled);
      check(bTrack.readyState === 'ended', 'mic retained after disconnect');
      // End a session while the permission request is in flight.
      const native = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
      let late;
      navigator.mediaDevices.getUserMedia = async (opts) => {
        late = await native(opts);
        return late;
      };
      const attempt = a.voice.enable(a.ws);
      a.voice.disable();
      check(
        !(await attempt) && late.getAudioTracks()[0].readyState === 'ended',
        'late grant reactivated mic',
      );
      navigator.mediaDevices.getUserMedia = native;
      a.ws.close();
      await ac.close();
      return { worklet: !useFallback, sent, heard: b.heard };
    }, fallback);
    console.log('Loopback voice verified', stats);
  }
  // Controlled approach and retreat. Measure rendered frequency, stereo direction
  // and gain on a generated 500 Hz tone. This test never opens a microphone.
  const stats = await page.evaluate(async () => {
    const sampleRate = 48000;
    const offline = new OfflineAudioContext(2, 2 * sampleRate, sampleRate);
    let now = 0;
    const ac = new Proxy(offline, {
      get(o, key) {
        if (key === 'currentTime') return now;
        if (key === 'state') return 'running';
        return typeof o[key] === 'function' ? o[key].bind(o) : o[key];
      },
    });
    const voice = new CartTalk.Voice({ ac, muted: false });
    voice.enabled = true;
    voice.ws = { readyState: 1 };
    voice.mix = offline.createGain();
    voice.mix.connect(offline.destination);
    const me = { x: 0, s: 0, y: 0, u: 0, v: 25, vy: 0, id: 0 };
    const other = { ...me, id: 1, x: 4 };
    const bytes = new DataView(new ArrayBuffer(641));
    bytes.setUint8(0, 1);
    for (let i = 0; i < 320; i++) bytes.setInt16(1 + i * 2, 3000 * Math.sin((Math.PI * i) / 16), true);
    for (let i = 0; i < 97; i++) {
      now = i * 0.02;
      other.s = 4 + Math.abs(now - 0.9) * 25;
      other.v = now < 0.9 ? 0 : 50;
      voice.update({ rs: [me, other] }, 0);
      voice.receive(bytes.buffer);
    }
    const buffer = await offline.startRendering();
    const left = buffer.getChannelData(0),
      right = buffer.getChannelData(1);
    const section = (t, d) => {
      let crossings = 0,
        l = 0,
        r = 0;
      for (let i = Math.floor(t * sampleRate); i < Math.floor((t + d) * sampleRate); i++) {
        if (right[i - 1] < 0 && right[i] >= 0) crossings++;
        l += left[i] ** 2;
        r += right[i] ** 2;
      }
      return { hz: crossings / d, left: Math.sqrt(l), right: Math.sqrt(r) };
    };
    return {
      approach: section(0.32, 0.3),
      close: section(0.88, 0.12),
      retreat: section(1.23, 0.3),
      far: section(1.7, 0.12),
    };
  });
  assert(stats.approach.hz > 515 && stats.retreat.hz < 485);
  assert(stats.close.right > stats.close.left * 1.5);
  assert(stats.close.right > stats.far.right * 2);
  console.log('Rendered moving voice', stats);
} finally {
  try {
    await browser?.close();
  } finally {
    server.kill();
  }
}
