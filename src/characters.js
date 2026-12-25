import { characters } from './rivals.js';

// One transparent portrait sheet made from the driving rigs. Only the
// highlighted character needs a live WebGL scene.
export const columns = Math.ceil(Math.sqrt(characters.length));
export const rows = Math.ceil(characters.length / columns);
function face(c) {
  const i = characters.indexOf(c);
  const x = ((i % columns) * 100) / (columns - 1);
  const y = (Math.floor(i / columns) * 100) / Math.max(1, rows - 1);
  return `<i class="face" aria-hidden="true" style="background-size:${columns * 100}% ${rows * 100}%;background-position:${x}% ${y}%"></i>`;
}

export function driverTicket(c, title = 'Select a character') {
  return `${face(c)}<span><small>${title}</small><strong>${c.name}</strong></span>
    <svg viewBox="0 0 16 24" aria-hidden="true"><path d="M0 1h6l9 11-9 11H0l8-11z"/></svg>`;
}

export const selector = `<div class="lineup">
  <div class="portraits" style="--columns:${columns}" role="group" aria-label="Characters">${characters
    .map(
      (c) =>
        `<button data-driver="${c.id}" aria-pressed="false" tabindex="-1">${face(c)}<strong>${c.name}</strong></button>`,
    )
    .join('')}</div>
  <div class="spotlight" id="petDeck"><button class="portrait" aria-pressed="false"><span class="ordinal"></span><strong aria-live="polite"></strong></button></div>
  </div>
  <footer><span class="guide">Drag to turn &nbsp;•&nbsp; Tap preview to zoom</span>
  <button class="action blue" id="customize"><span>Customize</span></button>
  <button class="action gold" id="pick"><span></span></button></footer>`;

// Keep previewing separate from committing. Escape leaves both seats intact.
export function selectCharacter(
  panel,
  showroom,
  current,
  seat,
  confirm,
  cancel,
  customize,
  savedLook,
) {
  const deck = panel.querySelector('.spotlight');
  const grid = panel.querySelector('.portraits');
  const cards = [...grid.children];
  const pick = panel.querySelector('#pick');
  let index;
  const show = (i) => {
    if (index === i) return;
    if (index !== undefined) {
      cards[index].tabIndex = -1;
      cards[index].setAttribute('aria-pressed', 'false');
    }
    index = i;
    const c = characters[i];
    cards[i].tabIndex = 0;
    cards[i].setAttribute('aria-pressed', 'true');
    cards[i].focus({ preventScroll: true });
    deck.querySelector('.ordinal').textContent = String(i + 1).padStart(2, '0');
    pick.firstElementChild.textContent = 'Play as ' + c.name;
    showroom.preview(deck, c, seat, savedLook?.(c, seat));
  };
  const move = (dx, dy) => {
    // Wrap within the occupied cells of this row or column, even on a partial last row.
    const col = index % columns;
    const row = Math.floor(index / columns);
    const width = Math.min(columns, cards.length - row * columns);
    const height = Math.ceil((cards.length - col) / columns);
    show(((row + dy + height) % height) * columns + ((col + dx + width) % width));
  };
  cards.forEach((card, i) => {
    card.onclick = () => show(i);
    card.ondblclick = () => pick.click();
  });
  const edit = () => customize(characters[index]);
  panel.querySelector('#customize').onclick = edit;
  pick.onclick = () => confirm(characters[index]);
  const directions = {
    ArrowRight: [1, 0],
    ArrowLeft: [-1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  };
  grid.onkeydown = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (Object.hasOwn(directions, e.key)) move(...directions[e.key]);
    else if (e.code === 'KeyX') edit();
    else if (e.key === 'Home') show(0);
    else if (e.key === 'End') show(cards.length - 1);
    else if (e.key === 'Enter' || e.key === ' ') {
      if (!e.repeat) pick.click();
    } else return;
    e.preventDefault();
  };
  show(characters.indexOf(current));

  let previous = null,
    hinted = false;
  return () => {
    let pads;
    try {
      pads = navigator.getGamepads?.();
    } catch {
      return;
    }
    if (!pads) return;
    const pad = Array.from(pads).filter(Boolean);
    const p = pad[seat] ?? pad[0];
    if (!p) return;
    if (!hinted) {
      panel.querySelector('#customize span').textContent = 'X • Customize';
      hinted = true;
    }
    const down = (i) => p.buttons[i]?.pressed;
    const dx = down(14) || p.axes[0] < -0.55 ? -1 : down(15) || p.axes[0] > 0.55 ? 1 : 0;
    const dy = down(12) || p.axes[1] < -0.55 ? -1 : down(13) || p.axes[1] > 0.55 ? 1 : 0;
    const action = down(1) ? 'back' : down(0) ? 'pick' : down(2) ? 'customize' : dx || dy * 2;
    if (previous === 0 && action) {
      if (action === 'back') cancel();
      else if (action === 'pick') pick.click();
      else if (action === 'customize') edit();
      else move(dx, dx ? 0 : dy);
    }
    previous = action;
  };
}
