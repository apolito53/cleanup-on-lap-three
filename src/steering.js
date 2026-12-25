import { KEY, clamp } from './race.js';

// The first contact is neutral even when a thumb lands off centre. Vertical
// travel moves the cap but never takes away horizontal steering or brakes.
export function stickSample(dx, dy, radius) {
  const x = clamp(dx, -radius, radius);
  const limit = Math.sqrt(Math.max(0, radius * radius - x * x));
  const y = clamp(dy, -limit, limit);
  const dead = radius * 0.22;
  const amount = Math.max(0, (Math.abs(x) - dead) / (radius - dead));
  // Quantize to avoid sending every tiny movement to the room.
  const strength = Math.round(amount * 32) / 32;
  const code = !strength ? 0 : x < 0 ? KEY.LEFT : KEY.RIGHT;
  return { x, y, code, strength };
}

export const chooser = `
  <div class="steerChoices" role="group" aria-label="Touch steering">
    <button class="mini" data-steering="arrows">
      <svg viewBox="0 0 32 24" aria-hidden="true"><path d="M2 12 13 2v20zM30 12 19 2v20z"/></svg>Arrows
    </button>
    <button class="mini" data-steering="joystick">
      <svg viewBox="0 0 32 24" aria-hidden="true">
        <path d="M4 16h24l3 5v2H1v-2zM13 15l4-8 4 2-4 6z"/><circle cx="21" cy="6" r="5.8"/>
        <path d="M5 11h6v3H5z"/>
      </svg>Joystick
    </button>
  </div>`;

export function bindSteering(selected, change) {
  const choices = document.querySelectorAll('[data-steering]');
  const hint = document.getElementById('steerHint');
  function select(value) {
    for (const b of choices) b.setAttribute('aria-pressed', String(b.dataset.steering === value));
    if (hint)
      hint.textContent = value === 'joystick'
        ? 'Drag left or right. Pull farther for a tighter turn. Lift to stop steering.'
        : 'Hold an arrow to steer. Slide between arrows to switch directions, or lift to stop steering.';
  }
  select(selected);
  for (const b of choices) {
    b.onclick = () => {
      change(b.dataset.steering);
      select(b.dataset.steering);
    };
  }
}
