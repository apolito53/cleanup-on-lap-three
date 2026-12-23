// Capture only the game's own two canvases and synth output. No microphone or screen permission.
export function recordType() {
  try {
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return null;
    return ['video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'].find((mime) =>
      MediaRecorder.isTypeSupported(mime),
    );
  } catch {
    return null;
  }
}
export function recorder(track, hud, sound, ready) {
  let mime = recordType(),
    canvas = document.createElement('canvas'),
    c = canvas.getContext('2d', { alpha: false });
  const ratio = Math.min(1, 1280 / track.width, 960 / track.height);
  canvas.width = Math.max(2, 2 * Math.round((track.width * ratio) / 2));
  canvas.height = Math.max(2, 2 * Math.round((track.height * ratio) / 2));
  let stream = canvas.captureStream(30),
    sink,
    video,
    finished = false,
    parts = [],
    failed = false,
    abort = false;
  function clean() {
    if (sink) sound.master.disconnect(sink);
    stream.getTracks().forEach((t) => t.stop());
  }
  try {
    if (sound.ac && sound.master && !sound.muted) {
      sink = sound.ac.createMediaStreamDestination();
      sound.master.connect(sink);
      stream.addTrack(sink.stream.getAudioTracks()[0]);
    }
    video = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 5700000 });
    video.ondataavailable = (e) => {
      if (e.data.size) parts.push(e.data);
    };
    video.onerror = () => {
      failed = true;
    };
    video.onstop = () => {
      clean();
      if (abort) return;
      if (failed || !parts.length) {
        ready(null);
        return;
      }
      let file = new Blob(parts, { type: mime });
      ready({
        url: URL.createObjectURL(file),
        name: 'Loss-Prevention-' + Date.now() + '.' + (mime.includes('mp4') ? 'mp4' : 'webm'),
      });
    };
    video.start(300);
  } catch (e) {
    clean();
    throw e;
  }
  return {
    frame() {
      c.drawImage(track, 0, 0, canvas.width, canvas.height);
      c.drawImage(hud, 0, 0, canvas.width, canvas.height);
    },
    stop(cancel = false) {
      abort = cancel;
      if (!finished && video.state !== 'inactive') video.stop();
      finished = true;
    },
  };
}
