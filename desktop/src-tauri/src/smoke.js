// A fixed, opt-in check. WebView2 evaluates synchronously while the race loads over several frames.
(() => {
  if (location.origin !== 'https://tauri.localhost' || !window.isSecureContext) return false;
  const solo = document.querySelector('#solo');
  if (!solo?.onclick) return false;
  if (!window.startedSmokeRace) {
    window.startedSmokeRace = true;
    solo.click();
    return false;
  }
  const pause = document.querySelector('#pause');
  if (!pause.hidden) pause.click();
  return !!document.querySelector('#cont') && !!document.querySelector('#exit');
})()
