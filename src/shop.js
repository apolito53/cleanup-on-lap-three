import { characters, character } from './rivals.js';
import { cleanLook, sameLook } from './looks.js';
import { samples, sheetColumns, sheetRows, specials, randomLook, lookHash } from './specials.js';
import { hostedOrigin } from './endpoints.js';
import { racingCard } from './card.js';

const icons = {
  photo:
    'M2 6H6L8 3H16L18 6H22Q24 6 24 8V19Q24 21 22 21H2Q0 21 0 19V8Q0 6 2 6ZM17.5 13A5.5 5.5 0 1 0 6.5 13A5.5 5.5 0 1 0 17.5 13ZM15.4 13A3.4 3.4 0 1 0 8.6 13A3.4 3.4 0 1 0 15.4 13Z',
  looks: 'M12 1l3.3 7 7.7 1-5.6 5.4 1.4 7.6-6.8-3.6L5.2 22l1.4-7.6L1 9l7.7-1z',
  cart: 'M0 2h5l.7 3H24l-3 10H6L3 5H0zM11 19.4a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 1 1 5.2 0m10 0a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 1 1 5.2 0',
  driver: 'M5 3l4-1q3 6 6 0l4 1 5 6-4 4-2-2v11H6V11l-2 2-4-4Z',
  heart: 'M12 22L2 12C-4 4 6-2 12 5 18-2 28 4 22 12Z',
  undo: 'M10 2 1 10l9 8v-5c6-1 9 1 12 8 1-9-3-13-12-13Z',
  reset: 'M4 3v8h8L9 8a6 6 0 1 1-2 6H3a10 10 0 1 0 3-9Z',
  next: 'M6 2l6-1 10 11-10 11-6-1 8-10z',
  shuffle:
    'M2 6h4q3 0 5 3l-2.2 3Q7 9 5 9H2zM2 16h4c4 0 6-10 11-10V2l6 5.5-6 5.5V9c-3.5 0-6 10-11 10H2zm10-1 2-2.8q2 3.8 3 3.8v-3l6 4.5-6 5.5v-4q-3 0-5-4Z',
  link: 'M10 5l2-2a6.35 6.35 0 0 1 9 9l-2 2-2.5-2.5 2-2a2.83 2.83 0 0 0-4-4l-2 2zM14 19l-2 2a6.35 6.35 0 0 1-9-9l2-2 2.5 2.5-2 2a2.83 2.83 0 0 0 4 4l2-2zM6 15.5 15.5 6 18 8.5 8.5 18z',
  check: 'M1 12l4-4 5 5 9-10 4 4L10 21z',
  clear: 'M12 0a12 12 0 1 0 .01 0M5 7.5A8.5 8.5 0 0 0 16.5 19ZM7.5 5A8.5 8.5 0 0 1 19 16.5Z',
};
const icon = (name) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${icons[name]}"/></svg>`;
const arrow = (id, label) =>
  `<button class="chev" id="${id}" aria-label="${label}">${icon('next')}</button>`;
const groups = {
  looks: { specials: 'Staff picks', favorites: 'Favorites' },
  cart: {
    basket: 'Baskets',
    wheels: 'Wheels',
    paint: 'Paint',
    spoiler: 'Spoilers',
    cargo: 'Cargo',
  },
  driver: { hat: 'Hats', outfit: 'Outfits', face: 'Face', back: 'Back' },
};
const defaults = {
  basket: 'Wire basket',
  wheels: 'Stock',
  paint: 'Team color',
  spoiler: 'No spoiler',
  cargo: 'Empty',
  hat: 'Default',
  outfit: 'Original',
  face: 'Clear',
  back: 'None',
};
const pageSize = 9;
const wrap = (i, n) => (i + n) % n;
const sprite = (i) =>
  `<i aria-hidden="true" class="sample" style="background-size:${100 * sheetColumns}% ${100 * sheetRows}%;background-position:${(100 * (i % sheetColumns)) / (sheetColumns - 1)}% ${(100 * Math.floor(i / sheetColumns)) / (sheetRows - 1)}%"></i>`;

export const shopMarkup = `<div class="shopTools">
  <button id="undoLook">${icon('undo')}Undo</button>
  <button id="resetLook">${icon('reset')}Reset</button></div>
  <div class="stand">
    <div class="view" id="petDeck"><button class="portrait"><strong></strong></button></div>
    <div class="choosePet">${arrow('prevPet', 'Previous character')}<span aria-live="polite"></span>${arrow('nextPet', 'Next character')}</div>
    <button id="photoLook" title="Download racing card" aria-label="Download racing card">${icon('photo')}</button>
    <output id="shopToast" aria-live="polite"></output>
  </div>
  <section class="merch">
    <nav class="departments" aria-label="Departments">${Object.keys(groups)
      .map((k) => `<button data-group="${k}">${icon(k)}${k}</button>`)
      .join('')}</nav>
    <nav class="categories" aria-label="Categories"></nav>
    <div class="goods" role="group"></div>
    <div class="shelfPages">${arrow('prevShelf', 'Previous page')}<span aria-live="polite"></span>${arrow('nextShelf', 'Next page')}</div>
  </section>
  <footer class="shopActions">
    <button class="action blue" id="shuffleLook">${icon('shuffle')}<span>Shuffle</span></button>
    <button id="loveLook" aria-label="Favorite this look" title="Favorite this look">${icon('heart')}</button>
    <button id="linkLook" aria-label="Copy look link" title="Copy look link">${icon('link')}</button>
    <span class="shopHint">Drag to turn • Tap to zoom</span>
    <button class="action gold" id="saveLook"><span>Save &amp; equip</span>${icon('check')}</button>
  </footer>`;

function stored(key) {
  try {
    return JSON.parse(localStorage.getItem('cl3-' + key));
  } catch {
    return null;
  }
}
const lookKey = (c, seat) => 'look-' + seat + '-' + c.id;
const outfits = new Map();
const pinnedLooks = new Map();
export function savedLook(c, seat) {
  const key = lookKey(c, seat);
  if (!outfits.has(key)) outfits.set(key, cleanLook(stored(key)));
  return outfits.get(key);
}
export function saveLook(c, seat, look, remember) {
  const key = lookKey(c, seat);
  const value = cleanLook(look);
  outfits.set(key, value);
  remember(key, JSON.stringify(value));
}

// Drafts and undo stacks last only while the shop is open. Marking a favorite
// is independent of equipping it, so players can keep several variants.
export function shop(panel, showroom, seat, current, initial, commit, cancel, remember) {
  const find = (s) => panel.querySelector(s);
  const deck = find('.view'),
    goods = find('.goods'),
    cats = find('.categories');
  const favoriteKey = 'favorites-' + seat;
  const data = pinnedLooks.get(seat) ?? stored(favoriteKey);
  const favorites = Array.isArray(data)
    ? data.slice(0, 9).map((f) => ({
        look: cleanLook(f?.look),
        pet: character(f?.pet).id,
        photo:
          typeof f?.photo === 'string' &&
          /^data:image\/(webp|png);base64,[a-zA-Z0-9+/=]{1,125000}$/.test(f.photo)
            ? f.photo
            : '',
      }))
    : [];
  let c = current,
    look = initial ?? savedLook(c, seat),
    history = [],
    page = 0;
  let group = 'looks',
    slot = 'specials',
    list = [],
    timer;
  const drafts = new Map();
  const last = { looks: 'specials', cart: 'basket', driver: 'hat' };
  const notify = (text) => {
    const toast = find('#shopToast');
    if (!toast) return;
    toast.textContent = text;
    clearTimeout(timer);
    timer = setTimeout(() => {
      toast.textContent = '';
    }, 2100);
  };
  const selected = (item) =>
    item.look ? sameLook(look, item.look) : (look[slot] || '') === item.id;
  const favIndex = () => favorites.findIndex(selected);
  const pages = () => Math.max(1, Math.ceil(list.length / pageSize));
  function update() {
    showroom.preview(deck, c, seat, look, slot);
    find('.choosePet span').textContent = c.name;
    find('#undoLook').disabled = !history.length;
    find('#resetLook').disabled = !Object.keys(look).length;
    const fav = find('#loveLook'),
      pinned = favIndex() >= 0;
    fav.setAttribute('aria-pressed', String(pinned));
    fav.title = pinned ? 'Remove from favorites' : 'Favorite this look';
    fav.setAttribute('aria-label', fav.title);
    for (const b of goods.querySelectorAll('button')) {
      const item = list[+b.dataset.item];
      b.setAttribute('aria-pressed', String(selected(item)));
    }
    for (const b of cats.children) b.classList.toggle('worn', !!look[b.dataset.slot]);
  }
  function fill() {
    const start = page * pageSize;
    goods.innerHTML =
      list
        .slice(start, start + pageSize)
        .map((item, i) => {
          let image;
          if (slot === 'favorites')
            image = item.photo ? `<img alt="" src="${item.photo}">` : icon('heart');
          else if (item.id === '') image = icon('clear');
          else if (slot === 'paint') {
            const hex = (n) => '#' + n.toString(16).padStart(6, '0');
            image =
              sprite(samples.indexOf(item)) +
              `<i class="enamel" style="--tone:${item.color};--stripe:${hex(item.stripe)};--trim:${hex(item.trim)}"></i>`;
          } else image = sprite(samples.indexOf(item));
          const label = slot === 'favorites' ? character(item.pet).name + ' ' + (i + 1) : item.name;
          return `<button data-item="${start + i}" data-id="${item.id ?? start + i}" aria-label="${label}">
        <span class="product">${image}</span><b style="--letters:${Math.max(10, label.length)}">${label}</b>
        <span class="check">${icon('check')}</span></button>`;
        })
        .join('') ||
      `<div class="emptyShelf">${icon('heart')}<strong>Keep a look</strong>Tap the heart to save a favorite. Try it on any driver.</div>`;
    find('.shelfPages span').textContent = page + 1 + ' / ' + pages();
    find('#prevShelf').disabled = find('#nextShelf').disabled = pages() === 1;
    update();
  }
  function open(key, follow = true) {
    slot = key;
    group = Object.keys(groups).find((k) => Object.hasOwn(groups[k], slot));
    last[group] = slot;
    for (const b of find('.departments').children)
      b.setAttribute('aria-pressed', String(b.dataset.group === group));
    const focused = document.activeElement?.dataset.slot;
    cats.innerHTML = Object.entries(groups[group])
      .map(
        ([key, label]) =>
          `<button data-slot="${key}" aria-pressed="${slot === key}">${label}</button>`,
      )
      .join('');
    if (focused) find('[data-slot="' + key + '"]').focus({ preventScroll: true });
    goods.setAttribute('aria-label', groups[group][slot]);
    list =
      slot === 'specials'
        ? specials
        : slot === 'favorites'
          ? favorites
          : [{ id: '', name: defaults[slot] }, ...samples.filter((x) => x.slot === slot)];
    page = follow ? Math.max(0, Math.floor(list.findIndex(selected) / pageSize)) : 0;
    fill();
  }
  function change(next, overview = false) {
    next = cleanLook(next);
    if (!sameLook(look, next)) {
      if (history.length >= 60) history.shift();
      history.push(look);
      look = next;
    }
    if (overview) open('specials');
    else update();
  }
  function movePet(dir) {
    drafts.set(c.id, { look, history });
    c = characters[wrap(characters.indexOf(c) + dir, characters.length)];
    ({ look, history } = drafts.get(c.id) ?? { look: savedLook(c, seat), history: [] });
    open(slot);
  }
  function pageBy(dir) {
    page = wrap(page + dir, pages());
    fill();
  }
  function pick(i) {
    const item = list[i];
    if (!item) return;
    change(item.look ?? { ...look, [slot]: selected(item) ? '' : item.id });
  }
  const focusItem = (i = 0) => goods.querySelectorAll('button')[i]?.focus({ preventScroll: true });
  const buttons = {
    nextPet: () => movePet(1),
    prevPet: () => movePet(-1),
    nextShelf: () => pageBy(1),
    prevShelf: () => pageBy(-1),
    saveLook: () => commit(c, look),
    shuffleLook: () => change(randomLook(), true),
    undoLook: () => {
      if (history.length) {
        look = history.pop();
        open(slot);
      }
    },
    resetLook: () => change({}, true),
    loveLook: () => {
      const i = favIndex();
      if (i >= 0) favorites.splice(i, 1);
      else {
        if (favorites.length >= 9) return notify('9 saved • Unheart a favorite first');
        favorites.unshift({
          pet: c.id,
          look,
          photo: showroom.photo().toDataURL('image/webp', 0.85),
        });
      }
      pinnedLooks.set(seat, favorites);
      remember(favoriteKey, JSON.stringify(favorites));
      if (slot === 'favorites') open(slot);
      else update();
      notify(i >= 0 ? 'Removed from favorites' : 'Saved to favorites');
    },
    photoLook: () => {
      const link = document.createElement('a');
      link.download = c.name.replaceAll(' ', '-') + '-Racing-Card.png';
      link.href = racingCard(c, look, showroom.photo(1128, 846)).toDataURL();
      link.click();
    },
    linkLook: async () => {
      const hash = lookHash(c.id, look);
      const url = hostedOrigin(location.origin) + '/' + hash;
      try {
        await navigator.clipboard.writeText(url);
        notify('Look link copied!');
      } catch {
        if (!deck.isConnected) return;
        const input = document.createElement('input');
        input.readOnly = true;
        input.setAttribute('aria-label', 'Look link');
        input.value = url;
        input.onblur = () => input.remove();
        find('.stand').append(input);
        input.select();
      }
    },
  };
  for (const [name, action] of Object.entries(buttons)) find('#' + name).onclick = action;
  // A file on someone's own disk has no shareable web origin.
  find('#linkLook').hidden = location.protocol === 'file:';
  find('.departments').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) open(last[b.dataset.group]);
  };
  cats.onclick = (e) => {
    const b = e.target.closest('button');
    if (b) open(b.dataset.slot);
  };
  goods.onclick = (e) => {
    const b = e.target.closest('button');
    if (b) pick(+b.dataset.item);
  };
  function move(dx, dy) {
    const items = goods.querySelectorAll('button');
    if (!items.length) return;
    const i = Array.from(items).indexOf(document.activeElement);
    if (i < 0) return focusItem();
    const n = i + dx + 3 * dy;
    if (n >= items.length || n < 0) {
      pageBy(n < 0 ? -1 : 1);
      const count = goods.querySelectorAll('button').length;
      focusItem(n < 0 ? count - 1 : 0);
    } else focusItem(n);
  }
  function category(dir) {
    const keys = Object.values(groups).flatMap((g) => Object.keys(g));
    open(keys[wrap(keys.indexOf(slot) + dir, keys.length)]);
    focusItem();
  }
  find('.merch').onkeydown = (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (e.key === 'PageDown' || e.key === 'PageUp') {
      pageBy(e.key === 'PageDown' ? 1 : -1);
      focusItem();
    } else if (e.key === '[' || e.key === ']') category(e.key === '[' ? -1 : 1);
    else if (Object.hasOwn(arrows, e.key) && goods.contains(e.target)) move(...arrows[e.key]);
    else return;
    e.preventDefault();
  };
  open(slot);
  focusItem();
  let previous = null;
  return () => {
    let pads;
    try {
      pads = Array.from(navigator.getGamepads?.() ?? []).filter(Boolean);
    } catch {
      return;
    }
    const pad = pads[seat] ?? pads[0];
    if (!pad) return;
    const down = (i) => pad.buttons[i]?.pressed;
    const dx = down(14) || pad.axes[0] < -0.55 ? -1 : down(15) || pad.axes[0] > 0.55 ? 1 : 0;
    const dy = down(12) || pad.axes[1] < -0.55 ? -1 : down(13) || pad.axes[1] > 0.55 ? 1 : 0;
    const action = [1, 9, 0, 2, 3, 4, 5, 6, 7, 8].find(down) ?? (dx || dy ? 20 : -1);
    if (previous === -1 && action !== -1) {
      find('.shopHint').textContent = 'LB/RB Browse • A Try • Start Save';
      const actions = {
        0: () => {
          if (goods.contains(document.activeElement)) document.activeElement.click();
          else focusItem();
        },
        1: cancel,
        2: buttons.shuffleLook,
        3: buttons.loveLook,
        4: () => category(-1),
        5: () => category(1),
        6: buttons.prevPet,
        7: buttons.nextPet,
        8: buttons.undoLook,
        9: buttons.saveLook,
        20: () => move(dx, dx ? 0 : dy),
      };
      actions[action]();
      if (deck.isConnected && !goods.contains(document.activeElement)) focusItem();
    }
    previous = action;
  };
}
