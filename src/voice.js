// Ephemeral, push-to-talk room voice. No samples pass through the game's music/clip bus.
// Capture format on the wire: mono 16 kHz, signed little-endian PCM, 20 ms per frame.
// The host adds one sender ID byte on relay. Nothing is sent during key-up.
const frameBytes = 640;
const captureModules = new WeakMap();

// This function also runs verbatim in the audio thread. The 6.5 kHz low pass
// precedes the fractional resampler, so 44.1 and 48 kHz devices share one format.
function makeEncoder(rate, send) {
  let pcm = new DataView(new ArrayBuffer(640)),
    pos = 0,
    next = 0,
    prev = 0;
  return (samples) => {
    for (let i = 0; i < samples.length; i++) {
      const x = samples[i];
      while (next <= 1) {
        const v = prev + (x - prev) * next;
        pcm.setInt16(pos, Math.max(-32768, Math.min(32767, Math.round(v * 32768))), true);
        pos += 2;
        if (pos === 640) {
          send(pcm.buffer);
          pcm = new DataView(new ArrayBuffer(640));
          pos = 0;
        }
        next += rate / 16000;
      }
      next--;
      prev = x;
    }
  };
}

async function install(context) {
  if (!context.audioWorklet || typeof AudioWorkletNode !== 'function') return false;
  if (!captureModules.has(context)) {
    const code = `
      const encoder = ${makeEncoder.toString()};
      class CartMic extends AudioWorkletProcessor {
        constructor() {
          super();
          this.port.onmessage = ({data: epoch}) => {
            if (epoch < 0) this.closed = true;
            // Discard any partial frame on release. A new press starts fresh.
            this.encode = epoch > 0 ? encoder(sampleRate, bytes => {
              this.port.postMessage({epoch,bytes},[bytes]);
            }) : null;
          };
        }
        process(inputs) {
          if (this.encode && inputs[0][0]) this.encode(inputs[0][0]);
          // No sidetone. Output buffers stay silent.
          return !this.closed;
        }
      }
      registerProcessor('cart-mic',CartMic);
    `;
    const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
    const ready = context.audioWorklet
      .addModule(url)
      .then(
        () => true,
        () => false,
      )
      .finally(() => URL.revokeObjectURL(url));
    captureModules.set(context, ready);
  }
  return captureModules.get(context);
}

const stopStream = (stream) => stream?.getTracks().forEach((t) => t.stop());

function relative(me, other) {
  const dx = other.x - me.x,
    ds = other.s - me.s,
    dy = other.y - me.y;
  const distance = Math.hypot(dx, ds, dy);
  // Project speed along the listener-to-speaker line. A moving propagation
  // delay gives natural Doppler without drifting out of sync with the stream.
  const radial =
    (dx * (other.u - me.u) + ds * (other.v - me.v) + dy * (other.vy - me.vy)) / Math.max(distance, 1);
  return {
    delay: Math.max(0, Math.min(37, distance + radial * 0.046)) / 343,
    pan: Math.max(-0.87, Math.min(0.87, dx / (3.6 + distance * 0.45))),
    gain: (1.62 * Math.max(0, 1 - (distance / 35) ** 2)) / (1 + (distance / 17) ** 2),
  };
}

export class Voice {
  constructor(sound) {
    this.sound = sound;
    this.supported = !!(
      globalThis.isSecureContext &&
      globalThis.navigator?.mediaDevices?.getUserMedia &&
      (globalThis.AudioContext || globalThis.webkitAudioContext)
    );
    this.peers = new Map();
    this.session = this.epoch = 0;
    this.enabled = this.pending = this.talking = false;
    this.error = '';
    this.leave = () => this.disable();
    this.release = () => this.setTalking(false);
    this.hidden = () => {
      if (document.hidden) {
        this.release();
        this.clearPeers();
      }
    };
  }

  async enable(ws) {
    if (this.pending || this.enabled) return this.enabled;
    this.error = '';
    if (!this.supported) {
      this.error = 'Voice needs a microphone-capable browser on HTTPS or localhost.';
      return false;
    }
    if (ws?.readyState !== 1) {
      this.error = 'Join the room first.';
      return false;
    }
    const ticket = ++this.session;
    this.ws = ws;
    this.pending = true;
    ws.addEventListener('close', this.leave);
    window.addEventListener('pagehide', this.leave);
    try {
      this.sound.unlock();
      const ac = this.sound.ac;
      if (!ac) throw new Error('audio');
      // Room entry or a manual toggle prepares the mic. Keep the track
      // disabled until push-to-talk, even while the audio module loads.
      const stream = await navigator.mediaDevices.getUserMedia({
        video: false,
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      if (ticket !== this.session) {
        stopStream(stream);
        return false;
      }
      this.stream = stream;
      this.track = stream.getAudioTracks()[0];
      this.track.enabled = false;
      this.track.onended = () => {
        if (ticket === this.session) this.disable('Microphone disconnected. Enable voice to reconnect.');
      };
      const worklet = await install(ac);
      if (ticket !== this.session) return false;
      if (ws.readyState !== 1 || this.track.readyState !== 'live') throw new Error('closed');
      this.source = ac.createMediaStreamSource(stream);
      this.hp = ac.createBiquadFilter();
      this.hp.type = 'highpass';
      this.hp.frequency.value = 95;
      this.lp = ac.createBiquadFilter();
      this.lp.type = 'lowpass';
      this.lp.frequency.value = 6500;
      this.lp.Q.value = -3;
      this.source.connect(this.hp).connect(this.lp);
      if (worklet) {
        try {
          this.mic = new AudioWorkletNode(ac, 'cart-mic', {
            numberOfInputs: 1,
            numberOfOutputs: 1,
            channelCount: 1,
            channelCountMode: 'explicit',
            outputChannelCount: [1],
          });
          this.mic.port.onmessage = ({ data }) => this.transmit(data.epoch, data.bytes);
        } catch {
          /* Embedded browsers may expose only part of AudioWorklet. */
        }
      }
      if (!this.mic) {
        this.mic = ac.createScriptProcessor(1024, 1, 1);
        this.mic.onaudioprocess = (event) => {
          if (this.encode) this.encode(event.inputBuffer.getChannelData(0));
        };
      }
      this.silent = ac.createGain();
      this.silent.gain.value = 0;
      this.lp.connect(this.mic).connect(this.silent).connect(ac.destination);
      this.mix = ac.createDynamicsCompressor();
      this.mix.threshold.value = -13;
      this.mix.knee.value = 8;
      this.mix.ratio.value = 9;
      this.mix.attack.value = 0.003;
      this.mix.release.value = 0.11;
      this.mix.connect(ac.destination);
      window.addEventListener('blur', this.release);
      document.addEventListener('visibilitychange', this.hidden);
      ws.send(JSON.stringify({ type: 'voice', enabled: true }));
      this.enabled = true;
      this.pending = false;
      return true;
    } catch (e) {
      if (ticket === this.session) {
        this.disable(
          e.name === 'NotAllowedError'
            ? 'Mic permission denied. You can still race.'
            : 'Could not start the microphone. Check your audio device or browser permissions.',
        );
      }
      return false;
    }
  }

  disable(message = '') {
    this.session++;
    this.setTalking(false);
    if (this.track) this.track.onended = null;
    stopStream(this.stream);
    window.removeEventListener('blur', this.release);
    window.removeEventListener('pagehide', this.leave);
    document.removeEventListener('visibilitychange', this.hidden);
    this.ws?.removeEventListener('close', this.leave);
    if (this.enabled && this.ws?.readyState === 1) {
      try {
        this.ws.send(JSON.stringify({ type: 'voice', enabled: false }));
      } catch {}
    }
    this.enabled = this.pending = false;
    this.clearPeers();
    if (this.mic?.port) {
      this.mic.port.postMessage(-1);
      this.mic.port.onmessage = null;
      this.mic.port.close();
    } else if (this.mic) this.mic.onaudioprocess = null;
    for (const n of ['source', 'hp', 'lp', 'mic', 'silent', 'mix']) {
      this[n]?.disconnect();
      this[n] = null;
    }
    this.stream = this.track = this.ws = this.state = this.me = this.encode = null;
    this.error = message;
  }

  active() {
    return (
      this.enabled &&
      this.me &&
      this.ws?.readyState === 1 &&
      !this.sound.muted &&
      !document.hidden &&
      this.sound.ac.state === 'running'
    );
  }

  setTalking(held) {
    const on = !!(held && this.active());
    if (on === this.talking) return;
    this.talking = on;
    this.track.enabled = on;
    const epoch = ++this.epoch;
    if (this.mic.port) this.mic.port.postMessage(on ? epoch : 0);
    else this.encode = on ? makeEncoder(this.sound.ac.sampleRate, (b) => this.transmit(epoch, b)) : null;
  }

  transmit(epoch, bytes) {
    // Re-check on the UI thread so in-flight worklet messages cannot outlive
    // a release, a different room, or a mute. Drop frames on congested links.
    if (
      !this.talking ||
      !this.active() ||
      epoch !== this.epoch ||
      bytes.byteLength !== frameBytes ||
      this.ws.bufferedAmount > 16384
    )
      return;
    this.ws.send(bytes);
  }

  clearPeers() {
    for (const p of this.peers.values()) {
      p.level.disconnect();
      p.pan?.disconnect();
      p.delay.disconnect();
    }
    this.peers.clear();
  }

  update(state, id) {
    if (!this.enabled) return;
    this.state = state;
    this.me = state?.rs?.[id];
    if (!this.active() || state?.end) {
      this.release();
      this.clearPeers();
      this.me = null;
      return;
    }
    for (const [n, p] of this.peers) {
      const other = state.rs[n];
      const now = this.sound.ac.currentTime;
      if (!other || other.bot || now > p.next + 0.55) {
        p.level.disconnect();
        p.pan?.disconnect();
        p.delay.disconnect();
        this.peers.delete(n);
        continue;
      }
      const pos = relative(this.me, other);
      p.delay.delayTime.setTargetAtTime(pos.delay, now, 0.046);
      p.level.gain.setTargetAtTime(pos.gain, now, 0.023);
      p.pan?.pan.setTargetAtTime(pos.pan, now, 0.028);
    }
  }

  speaking(id) {
    if (!this.active()) return false;
    if (this.me.id === id) return this.talking;
    return (this.peers.get(id)?.until || 0) > this.sound.ac.currentTime;
  }

  receive(packet) {
    if (!this.active() || !(packet instanceof ArrayBuffer) || packet.byteLength !== frameBytes + 1)
      return;
    const bytes = new DataView(packet),
      id = bytes.getUint8(0);
    const other = this.state.rs[id];
    if (!other || id === this.me.id || other.bot) return;
    const { pan, delay, gain } = relative(this.me, other);
    if (gain <= 0) return;
    const ac = this.sound.ac,
      now = ac.currentTime;
    let p = this.peers.get(id);
    if (!p) {
      p = {
        level: ac.createGain(),
        pan: ac.createStereoPanner?.(),
        delay: ac.createDelay(0.13),
        next: 0,
        until: 0,
      };
      p.delay.delayTime.value = delay;
      p.level.gain.value = gain;
      if (p.pan) {
        p.pan.pan.value = pan;
        p.delay.connect(p.pan).connect(p.level);
      } else p.delay.connect(p.level);
      p.level.connect(this.mix);
      this.peers.set(id, p);
    }
    // Usually two queued frames. The ceiling prevents a stalled page from
    // playing back chat in a long burst after it has become irrelevant.
    if (p.next > now + 0.135) return;
    const buf = ac.createBuffer(1, 320, 16000),
      pcm = buf.getChannelData(0);
    const restart = p.next < now + 0.003;
    let peak = 0;
    for (let i = 0; i < 320; i++) {
      pcm[i] = bytes.getInt16(i * 2 + 1, true) / 32768;
      if (restart && i < 32) pcm[i] *= i / 32;
      peak = Math.max(peak, Math.abs(pcm[i]));
    }
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.connect(p.delay);
    if (restart) p.next = now + 0.036;
    src.start(p.next);
    p.next += 0.02;
    if (peak > 0.012) p.until = p.next + delay + 0.12;
  }
}
