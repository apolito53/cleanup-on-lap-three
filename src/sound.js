// "Aisle Be Right Back" — original score and procedural Foley. No sample loads.
// The scanner's two-note jump reappears in the electric piano and finish sting.
import { diff } from './race.js';
import { course } from './courses.js';

const mtof = (key) => 440 * 2 ** ((key - 69) / 12);
const clamp = (n) => Math.max(0, Math.min(1, n));
const chords = {
  F: [41, 57, 60, 62, 67],
  D: [38, 54, 60, 64, 69],
  Gm: [43, 53, 58, 62, 69],
  C: [36, 52, 58, 62, 67],
  Bb: [34, 53, 57, 62, 65],
  B: [35, 53, 56, 62, 65],
  Am: [45, 55, 60, 64, 67],
  G: [43, 53, 59, 64, 69],
  Dm: [38, 53, 60, 64, 69],
  A: [33, 55, 61, 64, 70],
  Eb: [39, 55, 58, 62, 65],
  Cm: [36, 51, 58, 62, 67],
  F7: [41, 57, 63, 67, 72],
  Bbm: [34, 53, 56, 61, 65],
  Cs: [36, 53, 58, 62, 67],
};
const progression =
  'F D Gm C F D Gm C Bb B Am D Gm G Cs C Dm A Dm G Cm F7 Bb Bbm F D Gm C Am D Gm C Gm C'.split(' ');
// 16th-grid onsets inside the bar. Long gaps leave room for the upper-register replies.
const melodies = [
  [
    [0, 69, 3],
    [3, 72],
    [6, 74, 3],
    [10, 72],
    [12, 69],
  ],
  [
    [2, 66],
    [4, 69],
    [7, 72, 3],
    [12, 76],
    [14, 74],
  ],
  [
    [0, 70, 4],
    [5, 69],
    [7, 67, 3],
    [11, 62],
    [14, 65],
  ],
  [
    [0, 64, 3],
    [4, 67],
    [6, 70],
    [9, 69, 2],
    [12, 67],
  ],
  [
    [0, 69, 3],
    [3, 72],
    [6, 74, 2],
    [9, 79, 4],
    [14, 77],
  ],
  [
    [0, 76, 3],
    [3, 74],
    [6, 72, 3],
    [10, 69],
    [12, 66],
  ],
  [
    [1, 67],
    [4, 70],
    [7, 74, 4],
    [12, 72],
    [14, 70],
  ],
  [
    [0, 67, 5],
    [8, 64],
    [10, 65],
    [12, 67],
    [14, 69],
  ],
  [
    [0, 70, 4],
    [6, 74],
    [9, 77, 4],
  ],
  [
    [2, 77],
    [5, 74],
    [8, 71, 4],
    [14, 68],
  ],
  [
    [0, 69, 3],
    [3, 72],
    [6, 76, 5],
    [13, 72],
  ],
  [
    [0, 69, 4],
    [7, 66],
    [10, 69],
    [12, 72],
  ],
  [
    [0, 74, 4],
    [5, 70],
    [8, 69, 3],
    [12, 67],
  ],
  [
    [1, 71],
    [4, 74],
    [7, 76, 4],
    [13, 74],
  ],
  [
    [0, 72, 6],
    [10, 70],
    [12, 69],
  ],
  [
    [0, 67, 5],
    [8, 64],
    [10, 67],
    [13, 70],
  ],
  [
    [3, 65],
    [6, 69, 4],
    [12, 72],
  ],
  [
    [3, 64],
    [6, 67, 4],
    [12, 70],
  ],
  [
    [3, 65],
    [6, 69, 4],
    [10, 72],
    [13, 74],
  ],
  [
    [0, 71, 4],
    [8, 67],
    [11, 65],
    [14, 64],
  ],
  [
    [0, 63, 3],
    [3, 67],
    [6, 70, 5],
  ],
  [
    [3, 69],
    [6, 72, 4],
    [12, 75],
  ],
  [
    [0, 74, 6],
    [10, 72],
    [12, 70],
  ],
  [
    [0, 68, 4],
    [6, 65, 3],
    [12, 61],
  ],
  [
    [0, 69, 3],
    [3, 72],
    [6, 74, 3],
    [10, 77],
    [12, 81],
  ],
  [
    [0, 78, 3],
    [4, 76],
    [7, 74, 2],
    [10, 72],
    [12, 69],
  ],
  [
    [0, 70, 4],
    [5, 69],
    [7, 67, 3],
    [12, 74],
  ],
  [
    [0, 76, 4],
    [6, 72],
    [9, 70, 2],
    [13, 67],
  ],
  [
    [0, 69, 3],
    [3, 72],
    [6, 76, 5],
    [12, 79],
  ],
  [
    [0, 78, 5],
    [6, 76],
    [9, 74, 3],
    [14, 72],
  ],
  [
    [0, 70, 4],
    [5, 69],
    [7, 67, 4],
    [12, 65],
  ],
  [
    [0, 64, 3],
    [4, 67],
    [6, 70],
    [10, 72, 4],
  ],
  [
    [0, 74, 3],
    [3, 70],
    [6, 67, 3],
    [10, 65],
    [12, 62],
  ],
  [
    [0, 64, 4],
    [8, 60],
    [10, 64],
    [13, 67],
  ],
];

export class Sound {
  constructor() {
    this.mode = 'menu';
    this.muted = false;
    this.reset();
  }
  reset() {
    this.lastT = -5;
    this.go = false;
    this.fast = false;
    this.step = 0;
    this.key = 0;
    this.next = 0;
    this.lastEvent = new Map();
    this.roll = 0;
  }
  unlock() {
    if (this.failed) return;
    try {
      if (!this.ac) {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) return;
        const a = (this.ac = new Context({ latencyHint: 'interactive' }));
        const bus = (this.bus = a.createGain()),
          comp = a.createDynamicsCompressor();
        comp.threshold.value = -10;
        comp.knee.value = 8;
        comp.ratio.value = 7;
        comp.attack.value = 0.003;
        comp.release.value = 0.135;
        this.master = a.createGain();
        this.master.gain.value = this.muted ? 0 : 0.89;
        bus.connect(comp).connect(this.master).connect(a.destination);
        this.noise = a.createBuffer(1, a.sampleRate, a.sampleRate);
        const samples = this.noise.getChannelData(0);
        let seed = 53;
        for (let i = 0; i < samples.length; i++) {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          samples[i] = seed / 2147483648 - 1;
        }
        const wave = (coeff) =>
          a.createPeriodicWave(new Float32Array(coeff.length), new Float32Array(coeff));
        this.timbre = {
          reed: wave([0, 0.65, 0.78, 1, 0.32, 0.19, 0.09, 0.06]),
          key: wave([0, 1, 0.38, 0.11, 0.024, 0.091, 0.036]),
          bass: wave([0, 1, 0.5, 0.22, 0.19, 0.12, 0.035]),
          brass: wave([0, 1, 0.66, 0.49, 0.19, 0.08, 0.045, 0.031]),
          rasp: wave([0, 0.13, 0.7, 1, 0.56, 0.13, 0.28, 0.16, 0.09, 0.064, 0.06]),
        };
        this.timer = setInterval(() => this.schedule(), 45);
        document.addEventListener('visibilitychange', () => this.setMuted(this.muted));
      }
      if (this.ac.state === 'suspended' || this.ac.state === 'interrupted')
        this.ac.resume().catch(() => {});
    } catch {
      this.failed = true;
      this.ac = null;
    }
  }
  setMuted(muted) {
    this.muted = !!muted;
    if (this.ac)
      this.master.gain.setTargetAtTime(
        muted || document.hidden ? 0 : 0.89,
        this.ac.currentTime,
        0.019,
      );
  }
  setMode(mode) {
    const was = this.mode;
    if (was === mode) return;
    this.mode = mode;
    if (mode === 'menu' || (mode === 'race' && was !== 'pause')) this.reset();
    if (!this.ac) return;
    const t = this.ac.currentTime;
    this.bus.gain.setTargetAtTime(
      mode === 'pause' ? 0.018 : mode === 'replay' ? 0.55 : 1,
      t,
      0.035,
    );
    if (mode === 'results') {
      for (const [i, n] of [65, 69, 72, 74, 77, 81].entries()) {
        this.note(t + i * 0.077, mtof(n), i < 4 ? 0.23 : 0.64, 0.109, 'key');
      }
      for (const n of [41, 53, 60, 69, 74]) this.note(t + 0.53, mtof(n), 0.98, 0.067, 'brass');
      this.hiss(t + 0.515, 5100, 0.55, 0.091, 1900);
    }
  }
  click() {
    if (!this.ac || this.muted) return;
    const t = this.ac.currentTime;
    this.note(t, 490, 0.062, 0.113, 'key', 720);
    this.note(t + 0.048, 1125, 0.11, 0.067, 'sine');
  }
  // A single envelope helper keeps fast cuts click free, including the shortest percussion.
  voice(source, t, dur, amp, attack, hold, out = source) {
    const a = this.ac,
      e = a.createGain(),
      g = e.gain;
    g.setValueAtTime(0.00001, t);
    g.linearRampToValueAtTime(amp, t + Math.min(dur * 0.44, attack));
    if (hold > 0) g.setValueAtTime(amp * 0.89, t + dur * hold);
    g.exponentialRampToValueAtTime(0.00002, t + dur);
    out.connect(e).connect(this.bus);
    source.start(t);
    source.stop(t + dur + 0.003);
  }
  note(t, f, d, amp, shape = 'sine', end = f, hold = 0.15, attack = 0.005) {
    const o = this.ac.createOscillator();
    if (this.timbre[shape]) o.setPeriodicWave(this.timbre[shape]);
    else o.type = shape;
    o.frequency.setValueAtTime(f, t);
    if (f !== end) o.frequency.exponentialRampToValueAtTime(end, t + d * 0.78);
    this.voice(o, t, d, amp, attack, hold);
  }
  hiss(t, f, d, amp, end = f, q = 0.87, attack = 0.002, hold = 0.08) {
    const a = this.ac,
      o = a.createBufferSource(),
      filter = a.createBiquadFilter();
    o.buffer = this.noise;
    o.playbackRate.value = 0.88 + Math.random() * 0.23;
    o.loop = true;
    filter.type = 'bandpass';
    filter.Q.value = q;
    filter.frequency.setValueAtTime(f, t);
    filter.frequency.exponentialRampToValueAtTime(end, t + d);
    o.connect(filter);
    this.voice(o, t, d, amp, attack, hold, filter);
  }
  beat(t, step) {
    // Rearrange the checkout motif for each location. Cold storage opens
    // on the minor bridge, while the pier opens on the bright last chorus.
    const frost = this.track === 'frost',
      pier = this.track === 'pier';
    const b = (Math.floor(step / 16) + (frost ? 16 : pier ? 24 : 0)) % progression.length,
      j = step % 16;
    if (j === 0 && this.fast) this.key = 2;
    const k = this.key,
      bar = chords[progression[b]],
      bridge = b >= 16 && b < 24,
      thin = bridge && b <= 19;
    const pre = step > 0 && j === 0 && [0, 8, 16, 24].includes(b);
    const semis = (n, d, g, w = 'key', offset = 0, bend = 0) =>
      this.note(t + offset, mtof(n + k + bend), d, g, w, mtof(n + k), 0.28, 0.005);
    if (pre) this.hiss(t, 7240, 0.42, 0.071, 1900);
    if (!thin || j % 4 === 0) {
      if ([0, 6, 8].includes(j) || (j === 11 && b % 2 === 1)) {
        this.note(t, 142, 0.215, 0.185, 'sine', 39, 0.009, 0.001);
        this.hiss(t, 2900, 0.031, 0.069, 440);
      }
      if (j === 4 || j === 12 || (b % 8 === 7 && j === 15)) {
        this.hiss(t + 0.006, 2480, 0.133, 0.148, 1180);
        this.note(t + 0.006, 216, 0.11, 0.077, 'triangle', 140, 0.04);
        this.hiss(t + 0.021, 5300, 0.086, 0.051, 3900);
      }
      if (!(j % 2) || (this.key && j === 7))
        this.hiss(t, 8030, j === 14 ? 0.118 : 0.055, j % 4 ? 0.096 : 0.055, 5500, 1.56);
    }
    // Muted thumb bass and octave pops with a chromatic approach to the next root.
    const root = bar[0],
      leadIn = chords[progression[(b + 1) % progression.length]][0] - 1;
    if (j === 0 || j === 6 || j === 8 || (!thin && (j === 3 || j === 11 || j === 14))) {
      let n = j === 3 ? root + 12 : j === 11 ? root + 7 : j === 14 ? leadIn : root;
      semis(
        n,
        j === 0 ? 0.276 : j === 8 ? 0.238 : 0.148,
        j === 3 ? 0.071 : 0.114,
        'bass',
        0.006,
        j === 3 ? -2 : -0.2,
      );
    }
    if ((thin ? [6, 14] : [2, 7, 10, 14]).includes(j)) {
      bar.slice(1).forEach((n, i) => semis(n, 0.146, 0.033, 'key', i * 0.002));
    }
    if (frost && [0, 5, 8, 13].includes(j)) {
      const bell = bar[j === 0 ? 2 : j === 8 ? 4 : 3] + 12;
      semis(bell, 0.31, 0.026, 'sine');
      semis(bell + 12, 0.082, 0.012, 'key', 0.008);
    }
    if (pier && [2, 6, 10, 13, 15].includes(j)) {
      // A lightly detuned steel pan answers the lead on the offbeats.
      let pan = bar[1 + ((b + j) % 4)] + 12;
      semis(pan, 0.145, 0.042, 'triangle', 0.004, 0.23);
      semis(pan + 12, 0.093, 0.018, 'sine', 0.009, -0.11);
    }
    const hit = melodies[b].find((a) => a[0] === j);
    if (hit) {
      let [, n, units = 2] = hit,
        length = units * (k ? 0.086 : 0.099) + 0.073;
      const front = b < 8 || b >= 24,
        voice = frost
          ? 'key'
          : pier
            ? front
              ? 'triangle'
              : 'brass'
            : front
              ? 'brass'
              : bridge
                ? 'key'
                : 'triangle';
      semis(n, length, front ? 0.072 : 0.085, voice, 0.003, front ? -0.41 : 0);
      semis(n + 12, length * 0.7, 0.027, 'sine', 0.008);
      if (k && b >= 24) semis(n - 12, length, 0.036, 'key', 0.013);
      if (!thin) semis(n, 0.158, 0.017, 'sine', 0.271);
    }
    if (b % 4 === 3 && [11, 13, 15].includes(j) && !thin)
      this.note(t, 302 - (j - 11) * 27, 0.113, 0.062, 'triangle', 87);
  }
  schedule() {
    if (
      !this.ac ||
      this.mode !== 'race' ||
      !this.go ||
      this.muted ||
      document.hidden ||
      this.ac.state !== 'running'
    )
      return;
    const now = this.ac.currentTime;
    if (this.next < now) this.next = now + 0.008;
    while (this.next < now + 0.155) {
      const t = this.next;
      this.beat(t + (this.step % 2 ? 0.01 : 0), this.step++);
      const tempo = this.track === 'frost' ? 141 : this.track === 'pier' ? 155 : 149;
      this.next = t + 15 / (tempo + (this.key ? 16 : 0));
    }
  }
  effect(e, volume) {
    const t = this.ac.currentTime + 0.002,
      pitch = 0.967 + Math.random() * 0.066;
    const tone = (off, f, d, a, w = 'sine', end = f, hold = 0.14) =>
      this.note(t + off, f * pitch, d, a * volume, w, end * pitch, hold);
    const air = (off, f, d, a, end = f, q = 0.87, atk = 0.002, hold = 0.08) =>
      this.hiss(t + off, f, d, a * volume, end, q, atk, hold);
    const cash = () => {
      tone(0, 1120, 0.091, 0.092, 'sine', 1140, 0.53);
      tone(0.077, 1678, 0.234, 0.088, 'key');
      tone(0.082, 3335, 0.122, 0.024);
    };
    const honk = (off, key, d) => {
      // Two overlapping reeds climb into the vowel and break downward.
      tone(off, key * 0.62, 0.073, 0.149, 'rasp', key, 0.6);
      tone(off + 0.039, key, d, 0.153, 'reed', key * 0.79, 0.57);
      tone(off + 0.043, key * 1.025, d, 0.082, 'rasp', key * 0.8, 0.46);
      air(off, 1710, d, 0.107, 710, 1.71, 0.019, 0.42);
    };
    switch (e.type) {
      case 'ice':
        air(0, 6600, 0.46, 0.145, 1310);
        [1108, 1479, 2217].forEach((f, j) => tone(0.05 * j, f, 0.19, 0.045, 'sine', f * 1.021));
        break;
      case 'panic':
        if (e.kind === 'penguin') {
          honk(0.004, 406, 0.152);
          honk(0.128, 611, 0.204);
          break;
        }
        // A machine trying to squeal in reverse gear, then a rubber wheel landing.
        tone(0, 392, 0.082, 0.143, 'reed', 1090, 0.6);
        tone(0.053, 1090, 0.211, 0.131, 'triangle', 394, 0.45);
        tone(0.064, 1640, 0.181, 0.041, 'sine', 584, 0.53);
        air(0.015, 810, 0.21, 0.142, 3110);
        tone(0.331, 185, 0.127, 0.165, 'bass', 54);
        tone(0.365, 486, 0.092, 0.075, 'key', 285);
        break;
      case 'honk':
        honk(0, 208 + (e.id % 5) * 24, 0.164);
        break;
      case 'goose':
      case 'pass':
        honk(0, 297, 0.182);
        honk(0.195, 239, 0.337);
        air(0, 900, 0.36, 0.152, 2900);
        break;
      case 'gift':
        cash();
        break;
      case 'lap':
      case 'finish':
        [72, 76, 79, 84].forEach((p, i) => tone(i * 0.087, mtof(p), 0.246, 0.141, 'key'));
        air(0.236, 6100, 0.45, 0.115, 950);
        break;
      case 'smash':
        tone(0, 190, 0.234, 0.19, 'bass', 46, 0.03);
        air(0, 1500, 0.264, 0.35, 210);
        for (let i = 0; i < 9; i++) {
          let d = 0.014 + i * i * 0.009,
            f = 550 + Math.random() * 1090;
          tone(d, f, 0.145, 0.062, 'triangle', f * 0.87, 0.023);
          tone(d, f * 2.18, 0.105, 0.039);
          air(d, 4100, 0.065, 0.094, 1800);
        }
        break;
      case 'wall':
      case 'bump':
      case 'wham':
        if (e.kind === 'duck') {
          tone(0, 109, 0.215, 0.21, 'bass', 43, 0.06);
          honk(0.016, 381, 0.108);
          honk(0.134, 532, 0.27);
          tone(0.043, 180, 0.56, 0.125, 'triangle', 1190, 0.52);
          break;
        }
        tone(0, 221, 0.25, 0.249, 'bass', 42, 0.028);
        air(0, 1840, 0.271, 0.33, 150);
        tone(0.016, 681, 0.113, 0.114, 'triangle', 323);
        tone(0.09, 413, 0.17, 0.069, 'triangle', 266);
        if (e.type === 'wham') honk(0.169, 176, 0.29);
        break;
      case 'grab':
      case 'plunger':
        tone(0, 594, 0.068, 0.195, 'triangle', 98, 0.35);
        tone(0.042, 129, 0.267, 0.183, 'reed', 937, 0.45);
        air(0.02, 418, 0.191, 0.172, 3150, 2);
        if (e.type === 'grab' && e.label.startsWith('YOINK'))
          tone(0.226, 1510, 0.152, 0.054, 'key');
        break;
      case 'miss':
        air(0, 430, 0.195, 0.15, 2604, 1.73);
        tone(0, 380, 0.129, 0.091, 'sine', 184);
        break;
      case 'lock':
        for (let i = 0; i < 4; i++) tone(i * 0.135, 1073, 0.09, 0.064, 'reed', 517, 0.38);
        break;
      case 'boost':
        tone(0, 197, 0.251, 0.21, 'sine', 43, 0.089);
        air(0, 151, 0.48, 0.35, 2380, 0.6, 0.028, 0.39);
        air(0.105, 1648, 0.63, 0.179, 172, 0.7, 0.019, 0.23);
        tone(0.02, 160, 0.455, 0.064, 'triangle', 881, 0.26);
        break;
      case 'jump':
      case 'trick':
        tone(0, 300, 0.37, 0.126, 'triangle', 1210, 0.33);
        air(0, 340, 0.41, 0.16, 3030, 1.3, 0.024, 0.35);
        if (e.type === 'trick') tone(0.186, 1030, 0.299, 0.091, 'sine', 480, 0.27);
        break;
      case 'land':
        tone(0, 143, 0.196, 0.19, 'bass', 40, 0.08);
        air(0, 1192, 0.18, 0.224, 160);
        cash();
        break;
      case 'chute':
        air(0, 443, 0.306, 0.33, 4400, 0.66, 0.059, 0.34);
        tone(0.099, 118, 0.37, 0.166, 'sine', 33);
        break;
      case 'magnet':
        for (let j = 0; j < 4; j++) tone(0.166 * j, 289, 0.21, 0.096, 'key', 989, 0.19);
        break;
      case 'bees':
        for (let i = 0; i < 4; i++)
          tone(0.038 * i, 200 + i * 18, 0.712, 0.046, 'rasp', 389 - i * 31, 0.51);
        break;
    }
  }
  update(g, ids, events = []) {
    if (
      !this.ac ||
      this.muted ||
      document.hidden ||
      (this.mode !== 'race' && this.mode !== 'replay')
    )
      return;
    const now = this.ac.currentTime,
      { length, split } = course(g.track),
      local = ids.map((id) => g.rs[id]).filter(Boolean);
    if (!local.length) return;
    if (this.mode === 'race') {
      if (g.t < this.lastT - 0.75) this.reset();
      this.track = g.track;
      if (this.lastT < 0 && g.t < 0.42 && Math.floor(g.t) > Math.floor(this.lastT) && g.t >= -3) {
        const hz = g.t >= 0 ? 1046 : 523;
        this.note(now, hz, g.t >= 0 ? 0.443 : 0.21, 0.153, 'key', hz, 0.61);
        this.note(now, hz / 2, 0.19, 0.089);
      }
      this.lastT = g.t;
      this.go = g.t >= 0;
      if (local.some((r) => r.s >= 2 * split)) this.fast = true;
      if (this.go && now >= this.roll) {
        const speed = Math.max(...local.map((r) => r.v)),
          v = clamp(speed / 36);
        this.roll = now + 0.133;
        if (v > 0.08) {
          this.hiss(now, 315 + v * 550, 0.283, v * 0.073, 409 + v * 610, 0.88, 0.045, 0.52);
          if (local.some((r) => !r.air)) {
            this.hiss(now, 145, 0.196, 0.156 * v, 192, 0.87, 0.018, 0.44);
            this.note(now, 1830 + Math.random() * 240, 0.043, 0.01 * v, 'triangle', 1020);
          }
          if (local.some((r) => r.drift)) {
            this.hiss(now, 1560, 0.245, 0.12, 2460, 2.3, 0.019, 0.56);
            this.note(now, 522 + Math.random() * 75, 0.157, 0.029, 'triangle', 895, 0.67);
          }
          if (local.some((r) => r.lock)) this.note(now, 1090, 0.062, 0.035, 'reed', 730);
          if (local.some((r) => r.bees)) this.note(now, 239, 0.224, 0.027, 'rasp', 330, 0.54);
        }
      }
    }
    let far = 0;
    for (const e of events) {
      const direct = ids.includes(e.id) || ids.includes(e.to);
      const distance = Math.min(...local.map((r) => Math.hypot(diff(e.s - r.s, length), e.x - r.x)));
      if (
        !direct &&
        (distance > 15 ||
          far >= 2 ||
          ['gift', 'boost', 'jump', 'lap', 'finish', 'miss', 'trick'].includes(e.type))
      )
        continue;
      const key = (direct ? 'near' : 'other') + e.type;
      if (now - (this.lastEvent.get(key) ?? -10) < (direct ? 0.064 : 0.26)) continue;
      this.lastEvent.set(key, now);
      if (!direct) far++;
      this.effect(e, direct ? 1 : 0.34 * (1 - distance / 17));
    }
  }
}
