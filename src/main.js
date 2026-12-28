import { courses, course, hasCourse } from './courses.js';
import { hostedOrigin, roomEndpoint, ROOM_PROTOCOL } from './endpoints.js';
import { recordType, recorder } from './save.js';
import { newRace, raceLook, advance, rank, items, details, dt, clamp, KEY } from './race.js';
import { Stage } from './stage.js';
import { Showroom } from './pets/showroom.js';
import { pets, localSeed, character, characters } from './rivals.js';
import { shop, shopMarkup, saveLook, savedLook } from './shop.js';
import { readLink, specials } from './specials.js';
import { driverTicket, selector, selectCharacter } from './characters.js';
import { bindSteering, chooser, stickSample } from './steering.js';
import { HUD, ordinal, tint, clock } from './hud.js';
import { Voice } from './voice.js';
import { awards } from './awards.js';
import { Sound } from './sound.js';
import { Replay, sample, roomLooks } from './replay.js';
let capture = null,
  clipFile = null,
  prevPlay = 0;
function forgetClip() {
  capture?.stop(true);
  capture = null;
  if (clipFile) URL.revokeObjectURL(clipFile.url);
  clipFile = null;
}
const $ = (s) => document.getElementById(s),
  set = (id, show) => ($(id).hidden = !show),
  btn = (id, title, cb, kind = '') =>
    '<button class="action ' + kind + '" id="' + id + '"><span>' + title + '</span></button>';
const esc = (v) =>
  String(v).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const wait = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
let stage,
  showroom,
  mode = 'menu',
  hud = new HUD($('hud')),
  sound = new Sound(),
  voice = new Voice(sound),
  listeners = [],
  roomTape = null,
  following = -1,
  g,
  ids = [0],
  replay,
  playhead = 0,
  acc = 0,
  stamp = 0,
  serial = 0,
  recent = [],
  network = null,
  lobby = null,
  lastState = 0,
  queue = [],
  netTarget = 0,
  closePanel = null,
  pollDriver = null,
  muted = false,
  touch = matchMedia('(pointer:coarse)').matches,
  lowPower = false;
const mapping1 = { KeyA: 1, KeyD: 2, KeyS: 4, Space: 8, KeyE: 16, KeyQ: 32, KeyF: 32, KeyW: 64 };
const mapping2 = {
  ArrowLeft: 1,
  ArrowRight: 2,
  ArrowDown: 4,
  ShiftRight: 8,
  ShiftLeft: 8,
  KeyK: 16,
  KeyJ: 32,
  KeyI: 64,
  ArrowUp: 64,
};
const keys = new Set(),
  fingers = new Map(),
  touchButtons = $('touch').querySelectorAll('[data-k]'),
  stick = $('joystick'),
  strengths = [1, 1],
  steering = KEY.LEFT | KEY.RIGHT,
  pulses = [0, 0],
  pads = [false, false],
  lastPad = [0, 0];
let sent = -1,
  sentStrength = 1,
  lastSteerTime = 0,
  touchMask = 0,
  gamepadPaused = false;
function resetInput() {
  voice.setTalking(false);
  keys.clear();
  pulses.fill(0);
  clearFingers();
  sendMask(0);
}
function activated() {
  try {
    sound.unlock();
  } catch {}
}
function remember(k, val) {
  try {
    localStorage.setItem('cl3-' + k, val);
  } catch {}
}
function get(k) {
  try {
    return localStorage.getItem('cl3-' + k);
  } catch {
    return null;
  }
}
function audio() {
  sound.setMuted(muted);
  if (muted) voice.update(null);
  remember('muted', String(muted));
  for (let id of ['audio', 'a2'])
    if ($(id)) {
      $(id).innerHTML =
        id === 'a2'
          ? 'Sound ' + (muted ? 'off' : 'on')
          : '<svg viewBox="0 0 24 24"><path d="M2 8v8h5l6 5V3L7 8z"/><path fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" d="' +
            (muted ? 'M16 9l6 6m0-6-6 6' : 'M16 8q4 4 0 8m3-11q7 7 0 14') +
            '"/></svg>';
      $(id).setAttribute('aria-label', muted ? 'Enable sound' : 'Mute');
    }
}
muted = get('muted') === 'true';
audio();
$('audio').onclick = () => {
  muted = !muted;
  audio();
};
$('full').hidden = !document.fullscreenEnabled;
async function full() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {}
}
$('full').onclick = full;
document.addEventListener(
  'click',
  (e) => {
    if (e.target.closest('button')) {
      activated();
      sound.click();
    }
  },
  true,
);
function hidePanel() {
  showroom?.close();
  $('start').inert = $('options').inert = false;
  pollDriver = null;
  set('scrim', false);
  $('panel').className = '';
  $('panel').replaceChildren();
  closePanel = null;
}
function modal(title, html, back = null) {
  showroom?.close();
  $('start').inert = $('options').inert = true;
  pollDriver = null;
  $('panel').className = '';
  closePanel = back;
  set('scrim', true);
  $('panel').innerHTML =
    '<h2 id="heading">' +
    title +
    '</h2>' +
    (back ? '<button class="circle close" id="dismiss" aria-label="Close">✕</button>' : '') +
    html;
  if (back) $('dismiss').onclick = back;
  $('panel').scrollTop = 0;
}
$('scrim').onclick = (e) => {
  if (e.target === $('scrim') && closePanel) closePanel();
};
function bind(handlers) {
  for (let [id, fn] of Object.entries(handlers)) if ($(id)) $(id).onclick = fn;
}
let steeringMode = get('steering') === 'joystick' ? 'joystick' : 'arrows';
$('touch').dataset.steeringMode = steeringMode;
function steeringOptions() {
  bindSteering(steeringMode, (value) => {
    resetInput();
    steeringMode = value;
    $('touch').dataset.steeringMode = value;
    remember('steering', value);
  });
}
function steeringMenu() {
  modal(
    'Touch steering',
    chooser +
      '<p id="steerHint" aria-live="polite"></p><div class="stack">' +
      btn('steerDone', 'Done', 0, 'gold') +
      '</div>',
    hidePanel,
  );
  steeringOptions();
  $('steerDone').onclick = hidePanel;
}
$('steering').onclick = steeringMenu;
function screens(m) {
  mode = m;
  if (m !== 'race') {
    voice.update(null);
    set('radio', false);
    set('switchCam', false);
  }
  set('start', m === 'menu');
  set('pause', m === 'race');
  set('options', m === 'menu' || m === 'race');
  $('options').classList.toggle('racing', m === 'race');
  $('touch').classList.toggle('playing', m === 'race' && ids.length === 1);
  set('skip', m === 'replay');
  set('track', m !== 'menu');
  set('hud', m !== 'menu');
  sound.setMode(m);
}
function home() {
  forgetClip();
  disconnect();
  resetInput();
  hidePanel();
  screens('menu');
  set('wait', false);
  recent = [];
  queue = [];
  g = null;
  replay = null;
  clearLink();
}
function clearLink() {
  if (location.hash)
    try {
      history.replaceState(null, '', location.pathname + location.search);
    } catch {}
}
const keyguide =
  '<div class="keys"><b>Action</b><b>Player 1</b><b>Player 2</b>' +
  [
    ['Steer', 'A D', '← →'],
    ['Brake', 'S', '↓'],
    ['Drift', 'Space', 'Shift'],
    ['Grab', 'E', 'K'],
    ['Use item', 'Q', 'J'],
    ['Honk', 'W', 'I'],
  ]
    .map(
      (row) =>
        '<span>' +
        row[0] +
        '</span>' +
        row
          .slice(1)
          .map(
            (a) =>
              '<span>' +
              a
                .split(' ')
                .map((k) => '<kbd>' + k + '</kbd>')
                .join('') +
              '</span>',
          )
          .join(''),
    )
    .join('') +
  '</div>';
function help(back = hidePanel) {
  modal(
    'How to play',
    '<p>Circuits have three laps. Tours take you through three different zones once. The carts accelerate on their own.</p>' +
      (touch ? '<h3>Touch steering</h3>' + chooser + '<p id="steerHint"></p><hr>' : '') +
      keyguide +
      '<hr><p><strong>Slide into a turn.</strong> Hold drift while steering, then release when the meter lights up. Drift off a ramp to flip and earn a landing boost.</p><p><strong>Reach for a rival.</strong> Tap grab beside a cart to swap items and send it spinning. Hold to grab the next racer in reach. Honk to send a goose back.</p><p><strong>Scare the staff.</strong> Honk just before a moving obstacle hits you. Make it jump and get a boost. Give the horn a second to recharge.</p><p><strong>Take a field trip.</strong> Drift through the blue ice to keep your grip. Bounce off ducks, pufferfish or jellies and drift in midair to flip. On the Moon you get extra hang time. At recess, slip under the swings when they rise.</p><p><strong>Refill at a floating bag.</strong> Use your item first. Broken displays stay broken all race.</p><p>On a gamepad, steer with the left stick. A drifts, B grabs, X uses an item, Y honks and the left trigger brakes. Esc pauses local races. Proximity chat starts on in race rooms. Allow the mic, then hold V to talk to nearby racers. After finishing, press C to switch between racers still on the track.</p><hr><h3>In the basket</h3><div class="itemgrid">' +
      items.map((x, i) => '<div><b>' + x + '</b>' + details[i] + '</div>').join('') +
      '</div><div class="stack">' +
      btn('got', 'Got it', 0, 'gold') +
      '</div>',
    back,
  );
  $('got').onclick = back;
  if (touch) steeringOptions();
}
// A single click still starts Quick Race. Guests inherit the host's choice
// without overwriting their own local track or touching their mic preference.
const previews = {
  market: '@@PREVIEW_market@@',
  frost: '@@PREVIEW_frost@@',
  pier: '@@PREVIEW_pier@@',
  warehouse: '@@PREVIEW_warehouse@@',
  playground: '@@PREVIEW_playground@@',
  park: '@@PREVIEW_park@@',
  moon: '@@PREVIEW_moon@@',
  stadium: '@@PREVIEW_stadium@@',
  safari: '@@PREVIEW_safari@@',
  candy: '@@PREVIEW_candy@@',
};
const linkedTrack = location.hash.match(/^#track-([a-z]+)$/)?.[1];
let selected = course(hasCourse(linkedTrack) ? linkedTrack : get('track')),
  pickingForRoom = false,
  racingPets = false;
function ticket(road, canChoose = true) {
  return `<img alt="" src="data:image/webp;base64,${previews[road.id]}">
    <span><small>${canChoose ? 'Change track' : 'Race track'}</small><strong>${road.name}</strong></span>
    ${canChoose ? '<svg viewBox="0 0 16 24" aria-hidden="true"><path d="M0 1h6l9 11-9 11H0l8-11z"/></svg>' : ''}`;
}
function setTrack(road) {
  selected = road;
  $('tracks').innerHTML = ticket(road);
  $('tracks').setAttribute('aria-label', 'Change track, currently ' + road.name);
}
setTrack(selected);
function trackRow(road, canChoose = true) {
  return canChoose
    ? `<button id="chooseTrack" class="ticket strip">${ticket(road)}</button>`
    : `<div class="ticket strip" aria-live="polite">${ticket(road, false)}</div>`;
}
function chooseTrack(back, go = false, online = false) {
  const active = online ? course(lobby.track) : selected;
  const collection = (road) => road.tour ? 2 : road.zones ? 1 : 0;
  const categories = ['Classics', 'New circuits', '3-zone tours'];
  pickingForRoom = online;
  const leave = () => {
    pickingForRoom = false;
    back();
  };
  modal(
    go ? 'Race on…' : 'Pick a track',
    '<div class="collections" role="group" aria-label="Course type">' +
      categories.map((title, i) => `<button data-collection="${i}">${title}</button>`).join('') +
      '</div><div class="courses">' +
      courses
        .map((road) => {
          const line = road.outline
            .map(([x, y]) => (x * 100).toFixed(1) + ',' + (y * 100).toFixed(1))
            .join(' ');
          const field =
            online && road.grid < 12
              ? road.grid + '–12'
              : go && racingPets
                ? g.rs.length
                : road.grid;
          const pace = road.tour ? '~80 sec total' : road.id === 'warehouse' ? '~1 min/lap' : road.zones ? '~27 sec/lap' : '~25 sec/lap';
          return `<button class="course" data-set="${collection(road)}" data-track="${road.id}" style="--accent:${road.accent}" aria-pressed="${road === active}">
      <span class="cover"><img alt="" src="data:image/webp;base64,${previews[road.id]}">
        <span class="route"><svg viewBox="-4 -4 108 108" aria-hidden="true"><polygon points="${line}"/></svg></span>
        <b>${road === active ? 'Selected' : String(road.index + 1).padStart(2, '0')}</b>
      </span>
      <span class="details"><small>${road.tag} &nbsp; / &nbsp; ${road.tour ? '3 zones' : '3 laps'}</small><strong>${road.name}</strong>
        <b>${field} racers &nbsp;•&nbsp; ${pace}</b><span>${road.tip}</span></span>
      </button>`;
        })
        .join('') +
      '</div>',
    leave,
  );
  $('panel').className = 'choose';
  const cards = [...$('panel').querySelectorAll('[data-track]')];
  const buttons = [...$('panel').querySelectorAll('[data-collection]')];
  const showSet = (index) => {
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', i === index));
    for (const card of cards) card.hidden = Number(card.dataset.set) !== index;
    $('panel').querySelector('.courses').classList.toggle('trio', index !== 0);
    $('panel').scrollTop = 0;
  };
  buttons.forEach((button, i) => button.onclick = () => showSet(i));
  showSet(collection(active));
  cards.find((card) => card.getAttribute('aria-pressed') === 'true').focus({ preventScroll: true });
  for (const btn of cards) {
    btn.onclick = () => {
      const next = course(btn.dataset.track);
      if (online) {
        if (next !== active) tell({ type: 'track', track: next.id });
        leave();
      } else {
        setTrack(next);
        remember('track', next.id);
        if (location.hash.startsWith('#track-')) clearLink();
        if (go) local(ids.length, racingPets);
        else leave();
      }
    };
  }
}
$('tracks').onclick = () => chooseTrack(hidePanel);
const seats = [character(get('driver')), character(get('driver2') || 'steve')];
function driverRow(seat = 0, label) {
  return `<button class="ticket strip" id="seat${seat}">${driverTicket(seats[seat], label)}</button>`;
}
function selectDriver(seat, back, current = seats[seat], inRoom = false, direct = false, initial) {
  const leave = () => {
    if (direct && location.hash.startsWith('#garage')) {
      try {
        history.replaceState(null, '', location.pathname + location.search);
      } catch {}
    }
    back();
    $(direct ? 'garage' : back === hidePanel ? 'driverSelect' : 'seat' + seat)?.focus({
      preventScroll: true,
    });
  };
  const save = (c) => {
    seats[seat] = c;
    remember(seat === 0 ? 'driver' : 'driver2', c.id);
    if (seat === 0) $('driverSelect').innerHTML = driverTicket(c);
    if (inRoom) tell({ type: 'driver', driver: c.id, look: savedLook(c, seat) });
    leave();
  };
  function customize(c) {
    const cancel = direct ? leave : () => selectDriver(seat, back, c, inRoom);
    modal(back === splitMenu ? 'P' + (seat + 1) + ' garage' : 'Garage', shopMarkup, cancel);
    $('panel').className = 'boutique';
    try {
      showroom ??= new Showroom();
      pollDriver = shop(
        $('panel'),
        showroom,
        seat,
        c,
        initial,
        (driver, look) => {
          saveLook(driver, seat, look, remember);
          save(driver);
        },
        cancel,
        remember,
      );
    } catch (e) {
      previewError(e, cancel);
    }
  }
  if (direct) return customize(current);
  modal(
    back === splitMenu ? 'P' + (seat + 1) + ' • Select a character' : 'Select a character',
    selector,
    leave,
  );
  $('panel').className = 'petroom picker';
  try {
    showroom ??= new Showroom();
    pollDriver = selectCharacter(
      $('panel'),
      showroom,
      current,
      seat,
      save,
      leave,
      customize,
      savedLook,
    );
  } catch (e) {
    previewError(e, leave);
  }
}
$('driverSelect').innerHTML = driverTicket(seats[0]);
$('driverSelect').onclick = () => selectDriver(0, hidePanel);
$('garage').onclick = () => selectDriver(0, hidePanel, seats[0], false, true);
function splitMenu() {
  modal(
    'Split screen',
    trackRow(selected) +
      '<div class="seats">' +
      driverRow(0, 'Player 1') +
      driverRow(1, 'Player 2') +
      '</div>' +
      keyguide +
      '<p>Auto-accelerate is on. Release a drift to boost.</p><p>One gamepad drives P2. Two drive both carts.</p><div class="stack">' +
      btn('go', 'Race together', 0, 'gold') +
      '</div>',
    hidePanel,
  );
  $('go').onclick = () => local(2);
  for (const i of [0, 1]) $('seat' + i).onclick = () => selectDriver(i, splitMenu);
  $('chooseTrack').onclick = () => chooseTrack(splitMenu);
}
async function ready() {
  if (stage) return true;
  set('wait', true);
  await wait();
  try {
    stage = new Stage($('track'));
    lowPower = get('low') ? get('low') === 'true' : stage.eco;
    stage.eco = lowPower;
    return true;
  } catch (e) {
    console.error(e);
    modal(
      'Pit stop',
      '<p>The 3D race needs WebGL 2. Try the downloaded game in Chrome or Edge with graphics acceleration enabled.</p>',
      home,
    );
    return false;
  } finally {
    set('wait', false);
  }
}
function begin(players, state) {
  forgetClip();
  hidePanel();
  resetInput();
  ids = players;
  g = state;
  recent = [];
  queue = [];
  acc = 0;
  serial = 0;
  replay = new Replay();
  roomTape = null;
  listeners = [];
  following = -1;
  stamp = performance.now();
  netTarget = 0;
  sent = -1;
  lastState = stamp;
  screens('race');
  if (g) render(g);
}
const partyLooks = new Map(specials.map(({ pet, look }) => [pet, raceLook(look)]));
const petGrid = () => pets.length + Number(!pets.includes(seats[0]));
let costumeParty = get('costumeParty') === 'true';
async function local(n, allPets = false, beside) {
  activated();
  hidePanel();
  if (!(await ready())) return;
  racingPets = allPets;
  const state = newRace(
    n === 1 ? ['You'] : ['P1', 'P2'],
    localSeed(beside),
    allPets ? petGrid() : selected.grid,
    selected.id,
    seats.map((c) => c.id),
    seats.map(savedLook),
  );
  // Restarts, rematches and track changes all retain the full pet grid.
  if (costumeParty && allPets) {
    for (const r of state.rs) {
      if (r.bot && partyLooks.has(r.pet)) r.look = partyLooks.get(r.pet);
    }
  }
  begin(n === 1 ? [0] : [0, 1], state);
}
$('solo').onclick = () => local(1);
$('split').onclick = splitMenu;
$('help').onclick = () => help();
let neighbour = pets.find((p) => location.hash === '#pet-' + p.id)?.id;
function showPets() {
  const close = () => {
    hidePanel();
    $('pets').focus({ preventScroll: true });
  };
  modal(
    'Meet the pets',
    '<div id="petDeck"></div><footer><span class="guide">Drag to turn &nbsp;•&nbsp; Tap to zoom</span>' +
      `<button class="mini" id="costumeParty" role="switch" aria-checked="${costumeParty}" aria-controls="petDeck">Costume party</button>` +
      btn('racePets', 'Race the pets', null, 'gold') +
      '</footer>',
    close,
  );
  $('panel').className = 'petroom';
  try {
    showroom ??= new Showroom();
    showroom.open($('petDeck'), neighbour, costumeParty ? partyLooks : null);
    $('costumeParty').onclick = () => {
      costumeParty = !costumeParty;
      remember('costumeParty', String(costumeParty));
      $('costumeParty').setAttribute('aria-checked', String(costumeParty));
      showroom.showPage($('petDeck'), costumeParty ? partyLooks : null);
    };
    $('racePets').onclick = () => {
      local(1, true, neighbour);
      neighbour = undefined;
    };
    $('racePets').focus({ preventScroll: true });
  } catch (e) {
    previewError(e, close);
  }
}
function previewError(e, close) {
  console.error(e);
  modal(
    'Pit stop',
    '<p>The 3D preview needs WebGL 2. Try opening the game with graphics acceleration enabled.</p>',
    close,
  );
}
$('pets').onclick = showPets;
$('pause').onclick = pause;
function resume() {
  resetInput();
  hidePanel();
  stamp = performance.now();
  if (!network) screens('race');
}
function pause() {
  if (mode === 'pause') {
    resume();
    return;
  }
  if (mode !== 'race') return;
  resetInput();
  if (!network) screens('pause');
  voice.update(null);
  set('radio', false);
  modal(
    network ? 'In the race' : 'Pit stop',
    (touch && ids.length === 1 ? chooser : '') +
      (network ? '<p>Your race keeps going while this menu is open.</p>' + voiceControls() : '') +
      '<div class="stack">' +
      btn('cont', 'Resume', 0, 'gold') +
      (!network ? btn('again', 'Restart race') : '') +
      btn('learn', 'How to play') +
      '</div><div class="row"><button class="mini" id="a2"></button><button class="mini" id="quality">Graphics ' +
      (lowPower ? 'lite' : 'full') +
      '</button>' +
      (document.fullscreenEnabled ? '<button class="mini" id="screen">Full screen</button>' : '') +
      '</div><div class="stack">' +
      btn('exit', network ? 'Leave room' : 'Main menu') +
      '</div>',
    resume,
  );
  if (touch && ids.length === 1) {
    $('panel').classList.add('touchPit');
    steeringOptions();
  }
  audio();
  refreshMic();
  bind({
    cont: resume,
    again: () => local(ids.length, racingPets),
    exit: home,
    a2: () => {
      muted = !muted;
      audio();
      refreshMic();
    },
    screen: full,
    learn: () =>
      help(() => {
        resume();
        pause();
      }),
    quality: () => {
      lowPower = !lowPower;
      stage.eco = lowPower;
      remember('low', String(lowPower));
      $('quality').textContent = 'Graphics ' + (lowPower ? 'lite' : 'full');
    },
  });
}
const money = (n) => '$' + n.toLocaleString('en-US');
const dot = (id) => '<span class="dot" style="background:' + tint(id) + '"></span>';
function rows(rs) {
  return (
    `<table class="score"><thead><tr><th>#</th><th>Racer</th><th>Damage</th><th>Time</th></tr></thead><tbody>` +
    rs
      .map(
        (r, i) => `<tr class="${ids.includes(r.id) ? 'mine' : ''}"><td>${i + 1}</td>
      <td><div>${dot(r.id)}${esc(r.name)}</div></td><td>${money(r.damage)}</td>
      <td>${r.done ? clock(r.done) : '–'}</td></tr>`,
      )
      .join('') +
    '</tbody></table>'
  );
}
function prizes() {
  return awards(g)
    .map((a, i) => {
      const r = g.rs[a.id];
      return `<article class="prize" style="--accent:${tint(r.id)};--delay:${i * 55}ms">
      <header>${esc(a.title)}</header>
      <div><b>${dot(r.id)}${esc(r.name)}</b><strong>${esc(a.value)}</strong></div>
      <small>${esc(a.detail)}</small></article>`;
    })
    .join('');
}
function results() {
  if (capture) {
    capture.stop(true);
    capture = null;
  }
  screens('results');
  resetInput();
  const rs = rank(g),
    me = rs.find((r) => ids.includes(r.id)),
    net = !!network;
  const total = rs.reduce((v, r) => v + r.damage, 0);
  const stats = ['steals', 'honks', 'dodges', 'style']
    .map((k, i) => {
      const n = ids.reduce((total, j) => total + g.rs[j][k], 0);
      return n + ' ' + ['steal', 'honk', 'dodge', 'flip'][i] + (n === 1 ? '' : 's');
    })
    .join('  ·  ');
  modal(
    me.place === 1
      ? ids.length > 1
        ? esc(me.name) + ' wins!'
        : 'You win!'
      : me.place
        ? ordinal(me.place) + ' place'
        : 'Checked out',
    `<div class="checkout"><section><div class="eyebrow">${course(g.track).name} &nbsp; / &nbsp; Final receipt</div>
      ${rows(rs)}
      <footer><span>Total damage</span><b>${money(total)}</b></footer>
      <div class="stats">${ids.length > 1 ? 'Together · ' : ''}${stats}</div></section>
      <section><div class="eyebrow">Staff awards</div><div class="honours">${prizes()}</div></section></div>
      <div class="row podium">
      ${btn('rematch', net ? 'Rematch' : 'Race again', 0, 'gold')}
      ${replay?.best ? btn('watch', 'Security cam', 0, 'blue') : ''}
      ${replay?.best && recordType() ? '<button class="mini" id="saveClip">' + (clipFile ? 'Download clip' : 'Save clip') + '</button>' : ''}
      ${net ? '<button class="mini" id="waitingRoom">Room</button>' : '<button class="mini" id="nextTrack">Change track</button>'}
      <button class="mini" id="backHome">${net ? 'Leave' : 'Main menu'}</button>
      </div><p id="error" role="alert"></p>`,
  );
  $('panel').className = rs.length > 7 ? 'receipt crowded' : 'receipt';
  bind({
    rematch: () => {
      if (network) tell({ type: 'start' });
      else local(ids.length, racingPets);
    },
    watch: () =>
      network && lobby.id === lobby.host ? tell({ type: 'replay' }) : watchReplay(false),
    saveClip: () => (clipFile ? downloadClip() : watchReplay(true)),
    backHome: home,
    waitingRoom: showLobby,
    nextTrack: () => chooseTrack(results, true),
  });
  updateHost();
}
function updateHost() {
  if (!lobby || !$('rematch')) return;
  let host = lobby.id === lobby.host;
  $('rematch').disabled = !host || lobby.players.length < 2;
  $('rematch').firstElementChild.textContent = !host
    ? 'Awaiting host'
    : lobby.players.length < 2
      ? 'Need 2 racers'
      : lobby.track && lobby.track !== g?.track
        ? 'Start ' + course(lobby.track).name
        : 'Rematch';
  if ($('watch'))
    $('watch').firstElementChild.textContent = host ? 'Replay for all' : 'Watch again';
}
function downloadClip() {
  if (!clipFile) return;
  const a = document.createElement('a');
  a.download = clipFile.name;
  a.href = clipFile.url;
  a.click();
}
function watchReplay(save = false) {
  if (!replay?.best) return;
  hidePanel();
  screens('replay');
  playhead = replay.best.frames[0].t;
  prevPlay = playhead - 0.01;
  stamp = performance.now();
  $('skip').textContent = save ? 'Recording • Cancel' : 'Results  ›';
  if (save) {
    let owner = replay;
    try {
      capture = recorder($('track'), $('hud'), sound, (file) => {
        if (replay !== owner || mode !== 'results') {
          if (file) URL.revokeObjectURL(file.url);
          return;
        }
        if (!$('saveClip')) {
          if (file) URL.revokeObjectURL(file.url);
          return;
        }
        if (!file) {
          $('error').textContent =
            'This browser could not save a video. Security cam is still available.';
          return;
        }
        clipFile = file;
        $('saveClip').textContent = 'Download clip';
        downloadClip();
      });
    } catch {
      results();
      $('error').textContent =
        'This browser could not start recording. The replay is still available.';
    }
  }
}
$('skip').onclick = results;
function boxes() {
  let w = innerWidth,
    h = innerHeight;
  if (ids.length === 1 || mode === 'replay') return [{ x: 0, y: 0, a: 1, b: 1 }];
  return w > h * 1.18
    ? [
        { x: 0, y: 0, a: 0.5, b: 1 },
        { x: 0.5, y: 0, a: 0.5, b: 1 },
      ]
    : [
        { x: 0, y: 0, a: 1, b: 0.5 },
        { x: 0, y: 0.5, a: 1, b: 0.5 },
      ];
}
// The finish line is a good place to catch someone else's worst decision.
function activeRacers(state) {
  return rank(state).filter((r) => !r.done && !r.bot);
}
function follow(state) {
  if (!network) return ids;
  const r = state.rs[ids[0]];
  if (!r.done || state.t - r.done < 1.42) return ids;
  const active = activeRacers(state);
  if (!active.some((x) => x.id === following)) following = active[0]?.id ?? -1;
  return following === -1 ? ids : [following];
}
$('switchCam').onclick = () => {
  if (!network || !g || mode !== 'race' || following === -1) return;
  const active = activeRacers(g);
  if (!active.length) return;
  following = active[(active.findIndex((x) => x.id === following) + 1) % active.length].id;
};
function render(state, clip = null) {
  let b = boxes(),
    views = clip ? [clip.id] : follow(state),
    events = clip ? replay.history.filter((e) => e.t <= state.t && e.t >= state.t - 1.6) : recent;
  const spectator = !clip && network && views[0] !== ids[0] ? state.rs[ids[0]] : null;
  if (network && !clip) {
    const canSwitch = spectator && activeRacers(state).length > 1;
    set('switchCam', !!canSwitch);
    $('touch').classList.toggle('playing', !state.rs[ids[0]].done);
    if (canSwitch && $('switchCam').textContent !== (touch ? 'Next cart' : 'C  •  Next cart'))
      $('switchCam').textContent = touch ? 'Next cart' : 'C  •  Next cart';
  }
  stage.resize(innerWidth, innerHeight);
  hud.resize(innerWidth, innerHeight);
  stage.show(state, views, b, events, clip);
  hud.show(state, views, b, stage.cams, events, clip, touch, pads, !!network, spectator);
}
function each(q) {
  let events = q.events.filter((e) => e.n > serial);
  serial = q.serial;
  if (events.length) recent.push(...events);
  while (recent.length && recent[0].t < q.t - 1.7) recent.shift();
  if (!network) replay.record(q, events, ids);
  sound.update(q, follow(q), events);
}
function step(time) {
  requestAnimationFrame(step);
  let elapsed = clamp((time - stamp) / 1000, 0, 0.23);
  stamp = time;
  if (showroom?.canvas.isConnected) {
    showroom.draw(time / 1000, elapsed);
    pollDriver?.();
  }
  if (mode === 'replay') {
    let best = replay.best;
    playhead += elapsed * 0.5;
    if (playhead > best.frames.at(-1).t + 0.24) {
      capture?.stop();
      capture = null;
      results();
      return;
    }
    let frame = sample(best.frames, playhead);
    sound.update(
      frame,
      [best.id],
      replay.history.filter((e) => e.t > prevPlay && e.t <= playhead),
    );
    prevPlay = playhead;
    render(frame, best);
    capture?.frame();
    return;
  }
  if (mode === 'pause' && $('cont')) {
    let down = false;
    try {
      down = Array.from(navigator.getGamepads?.() || []).some((p) => p?.buttons[9]?.pressed);
    } catch {}
    if (down && !gamepadPaused) resume();
    gamepadPaused = down;
  }
  if (mode !== 'race') return;
  let inputs = readInputs();
  if (mode !== 'race') return;
  if (network) {
    updateRadio();
    sendMask(inputs[0]);
    if (!queue.at(-1)?.end && time - lastState > 9500) {
      failure('The host stopped responding.');
      return;
    }
    if (!queue.length) return;
    let last = queue.at(-1).t;
    netTarget = clamp(netTarget + elapsed, Math.max(last - 0.2, queue[0].t), last);
    if (netTarget < last - 0.12) netTarget += elapsed * 0.07;
    while (queue.length > 1 && queue[1].t <= netTarget) {
      let f = queue.shift();
      if (!f._seen) each(f);
    }
    g = sample(queue, netTarget);
    if (!queue[0]._seen) {
      queue[0]._seen = true;
      each(queue[0]);
    }
    if (g.end) {
      render(g);
      resetInput();
      if (roomTape?.best?.frames?.length) {
        replay.best = roomTape.best;
        replay.history = roomTape.events;
        watchReplay();
      } else results();
      return;
    }
    render(g);
    return;
  }
  if (!g) return;
  acc += elapsed;
  let changed = false;
  while (acc >= dt && !g.end) {
    advance(g, inputs, strengths);
    acc -= dt;
    changed = true;
    if (g.serial > serial || g.end || g.t < 0 || acc < dt) each(g);
  }
  if (changed) {
    pulses.fill(0);
    render(g);
    if (g.end) results();
  }
}
function keyMap(code, i) {
  return i ? mapping2[code] : mapping1[code] || (ids.length === 1 ? mapping2[code] : 0);
}
function masks() {
  let a = [touchMask, 0];
  for (let code of keys) {
    a[0] |= keyMap(code, 0);
    a[1] |= keyMap(code, 1);
  }
  return a;
}
function readInputs() {
  if (document.hidden || !$('scrim').hidden) return [0, 0];
  let a = masks(),
    controllers = [];
  try {
    controllers = Array.from(navigator.getGamepads?.() || []).filter(Boolean);
  } catch {}
  pads.fill(false);
  let start = false;
  controllers.slice(0, ids.length).forEach((p, i) => {
    let j = ids.length === 2 && controllers.length === 1 ? 1 : i;
    const held = (k) => p.buttons[k]?.pressed;
    pads[j] = true;
    a[j] |=
      (p.axes[0] < -0.23 || held(14) ? 1 : 0) |
      (p.axes[0] > 0.23 || held(15) ? 2 : 0) |
      (held(6) || held(13) ? 4 : 0) |
      (held(0) ? 8 : 0) |
      (held(1) ? 16 : 0) |
      (held(2) ? 32 : 0) |
      (held(3) ? 64 : 0);
    start ||= held(9);
  });
  if (start && !gamepadPaused) pause();
  gamepadPaused = start;
  return [a[0] | pulses[0], a[1] | pulses[1]];
}
function sendMask(mask) {
  if (!network || network.readyState !== 1) return;
  const strength = mask & steering ? strengths[0] : 1;
  const now = performance.now();
  // Direction changes, releases and action taps always go out immediately.
  // The render loop retries the most recent fine adjustment on the next frame.
  if (sent === mask && (sentStrength === strength || now - lastSteerTime < 1000 / 60)) return;
  tell(strength === 1 ? { type: 'input', mask } : { type: 'input', mask, strength });
  sent = mask;
  sentStrength = strength;
  lastSteerTime = now;
}
addEventListener('keydown', (e) => {
  let k = e.code;
  if (e.target.matches('input') && k !== 'Escape') return;
  if (k === 'Escape' || k === 'KeyP') {
    if (e.repeat) return;
    if (closePanel) {
      closePanel();
      return;
    }
    if (mode === 'replay') {
      results();
      return;
    }
    if (mode === 'race' || mode === 'pause') pause();
    return;
  }
  if (
    mode === 'menu' &&
    $('scrim').hidden &&
    e.target === document.body &&
    (k === 'Enter' || k === 'Space')
  ) {
    e.preventDefault();
    local(1);
    return;
  }
  if (mode !== 'race' || !$('scrim').hidden || e.altKey || e.ctrlKey || e.metaKey) return;
  if (k === 'KeyC' && !$('switchCam').hidden) {
    if (!e.repeat) $('switchCam').click();
    return;
  }
  if (k === 'KeyV' && network && voice.enabled) {
    e.preventDefault();
    if (!e.repeat) voice.setTalking(true);
    return;
  }
  if (!mapping1[k] && !mapping2[k]) return;
  e.preventDefault();
  if (e.repeat) return;
  keys.add(k);
  if (!network) {
    for (let i of [0, 1]) pulses[i] |= keyMap(k, i);
  } else sendMask(masks()[0]);
});
addEventListener('keyup', (e) => {
  if (e.code === 'KeyV') voice.setTalking(false);
  keys.delete(e.code);
  if (network && mode === 'race') sendMask(masks()[0]);
});
// The button lights and the local/room input must reflect the same contacts,
// including when two fingers share a button and only one of them lifts.
function syncFingers() {
  let next = 0;
  let owner;
  for (const finger of fingers.values()) {
    next |= finger.code;
    if (finger.origin === stick) owner = finger;
  }
  // A centred stick contributes no direction bits. Other inputs stay digital.
  const strength = owner?.code ? owner.strength : 1;
  if (!owner && stick.classList.contains('engaged')) {
    stick.classList.remove('engaged');
    stick.firstElementChild.style.transform = '';
    stick.setAttribute('aria-valuenow', '0');
  }
  if (next === touchMask && strengths[0] === strength) return;
  strengths[0] = strength;
  // Remember quick action taps between frames. Never replay a released turn
  // across the physics steps of a slow frame.
  if (!network) pulses[0] |= next & ~touchMask & ~steering;
  if (touchMask !== next) {
    touchMask = next;
    const lit = owner ? next & ~steering : next;
    for (const b of touchButtons) b.classList.toggle('held', !!(lit & Number(b.dataset.k)));
  }
  if (network) sendMask(masks()[0]);
}
function clearFingers() {
  fingers.clear();
  syncFingers();
}
function releaseFinger(e) {
  if (fingers.delete(e.pointerId)) syncFingers();
}
for (const b of [...touchButtons, stick]) {
  b.onpointerdown = (e) => {
    if (mode !== 'race' || !$('scrim').hidden || document.hidden || e.button !== 0) return;
    e.preventDefault();
    if (b === stick && [...fingers.values()].some((f) => f.origin === stick)) return;
    try {
      b.setPointerCapture?.(e.pointerId);
    } catch {
      // The pointer is already gone. There may be no further release event.
      return releaseFinger(e);
    }
    touch = true;
    const finger = { origin: b, code: Number(b.dataset.k) || 0, type: e.pointerType };
    if (b === stick) {
      finger.x = e.clientX;
      finger.y = e.clientY;
      finger.radius = stick.getBoundingClientRect().width * 0.3;
      stick.classList.add('engaged');
    }
    fingers.set(e.pointerId, finger);
    syncFingers();
  };
}
$('touch').oncontextmenu = (e) => e.preventDefault();
addEventListener(
  'pointermove',
  (e) => {
    const finger = fingers.get(e.pointerId);
    if (!finger) return;
    if (!e.buttons) return releaseFinger(e);
    if (finger.origin === stick) {
      const { x, y, code, strength } = stickSample(
        e.clientX - finger.x,
        e.clientY - finger.y,
        finger.radius,
      );
      stick.firstElementChild.style.transform = `translate(${x}px, ${y}px)`;
      stick.setAttribute('aria-valuenow', String(Math.round(Math.sign(x) * strength * 100)));
      finger.code = code;
      finger.strength = strength;
      syncFingers();
      return;
    }
    // Capture keeps targeting the original button. Only a steering thumb can
    // slide between arrows, and the space outside both arrows is neutral.
    if (!(Number(finger.origin.dataset.k) & steering)) return;
    const under = document.elementFromPoint(e.clientX, e.clientY)?.closest('#touch [data-k]');
    const code = under ? Number(under.dataset.k) & steering : 0;
    if (code === finger.code) return;
    finger.code = code;
    syncFingers();
  },
  true,
);
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
  addEventListener(type, releaseFinger, true);
// If the browser swallowed a pointer release, native touches still identify
// their original buttons. Touch identifiers and pointer IDs are unrelated.
function reconcileTouches(e) {
  if (!fingers.size) return;
  const active = new Set(Array.from(e.touches, (t) => t.target.closest?.('[data-k], #joystick')));
  for (const [id, finger] of fingers)
    if (finger.type === 'touch' && !active.has(finger.origin)) fingers.delete(id);
  syncFingers();
}
for (const type of ['touchend', 'touchcancel'])
  addEventListener(type, reconcileTouches, { capture: true, passive: true });
function suspend() {
  if (mode === 'race' && !network) pause();
  else resetInput();
}
addEventListener('blur', suspend);
addEventListener('pagehide', suspend);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) suspend();
});
addEventListener('resize', () => {
  clearFingers();
  if (stage && g && mode === 'pause') render(g);
});
function disconnect() {
  pickingForRoom = false;
  voice.disable();
  listeners = [];
  roomTape = null;
  if (network) {
    const ws = network;
    network = null;
    ws.onclose = ws.onmessage = ws.onerror = ws.onopen = null;
    ws.close();
  }
  lobby = null;
  queue = [];
}
function failure(msg) {
  home();
  modal(
    'Pit stop',
    '<p>' +
      esc(msg) +
      '</p><div class="stack">' +
      btn('roomRetry', 'Race room', 0, 'blue') +
      '</div>',
    home,
  );
  $('roomRetry').onclick = () => party();
}
function tell(m) {
  if (network?.readyState === 1) network.send(JSON.stringify(m));
}
const micIcon =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="1" width="8" height="14" rx="4"/><path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" d="M4 11a8 8 0 0 0 16 0m-8 8v3m-4 0h8"/></svg>';
// Keep the preference separate from a particular socket or microphone stream.
// Leaving a room releases the device without overwriting the player's choice.
let voiceWanted = get('voice') !== 'false';
function preferVoice(on) {
  voiceWanted = on;
  remember('voice', String(on));
}
async function startVoice(ws) {
  const job = voice.enable(ws);
  refreshMic();
  await job;
  if (network === ws) refreshMic();
}
function voiceControls() {
  return `<div class="micbox"><button class="mini" id="micToggle"></button><div id="micInfo" aria-live="polite"></div></div>`;
}
function refreshMic() {
  const b = $('micToggle');
  if (!b) return;
  b.setAttribute('aria-pressed', String(voice.enabled));
  b.disabled = !voice.supported;
  b.innerHTML = micIcon + (voice.pending ? 'Cancel' : voice.enabled ? 'Voice on' : 'Voice off');
  b.onclick = () => {
    preferVoice(!(voice.enabled || voice.pending));
    if (voiceWanted) return startVoice(network);
    voice.disable();
    refreshMic();
  };
  $('micInfo').textContent =
    voice.error ||
    (!voice.supported
      ? 'Voice needs HTTPS or localhost and a browser with microphone access.'
      : voice.pending
        ? 'Waiting for microphone permission…'
        : voice.enabled && muted
          ? 'Turn sound on to use proximity chat.'
          : voice.enabled
            ? 'Hold V or the mic to talk to nearby racers. Replays leave out voice chat.'
            : 'Proximity chat is off. Tap Voice off to turn it back on.');
}
const radio = $('radio');
$('talk').innerHTML = micIcon + '<span></span>';
$('talk').onpointerdown = (e) => {
  e.preventDefault();
  $('talk').setPointerCapture(e.pointerId);
  voice.setTalking(true);
};
$('talk').onpointerup =
  $('talk').onpointercancel =
  $('talk').onlostpointercapture =
    () => voice.setTalking(false);
function updateRadio() {
  const live = voice.enabled && !muted && g && $('scrim').hidden;
  voice.update(live ? g : null, ids[0]);
  set('radio', !!live);
  if (!live) return;
  const active = listeners.filter((p) => p.id !== ids[0] && p.voice && voice.speaking(p.id));
  const listening = listeners.some((p) => p.id !== ids[0] && p.voice);
  const label = voice.talking
    ? g.rs[ids[0]].done
      ? 'At finish'
      : 'On air'
    : touch
      ? 'Hold'
      : 'Hold V';
  const text = active.length
    ? active
        .slice(0, 2)
        .map((p) => p.name)
        .join(' + ')
    : listening
      ? ''
      : 'Solo mic';
  if ($('talk').lastElementChild.textContent !== label)
    $('talk').lastElementChild.textContent = label;
  if ($('speakers').textContent !== text) $('speakers').textContent = text;
  radio.classList.toggle('live', voice.talking);
}
function showLobby() {
  if (!lobby) return;
  const host = lobby.host === lobby.id,
    origin = lobby.lan || location.origin,
    link = (__HOSTED__ ? hostedOrigin(origin) : origin) + '/#' + lobby.code,
    online = link.startsWith('https:');
  const oldScroll = $('roomCode') ? $('panel').scrollTop : 0;
  modal(
    'Race room',
    `<div class="invite"><div><div class="eyebrow">Room code</div><div id="roomCode">${esc(lobby.code)}</div></div>
    <label>${online ? 'Send this invite to your crew' : lobby.lan ? 'Invite friends on the same Wi-Fi' : 'Local test • Open in another window'}<input aria-label="Invite address" readonly id="invite" value="${esc(link)}"></label>
    <button class="mini" id="copy">Copy link</button></div>
    ${trackRow(course(lobby.track), host)}
    ${driverRow()}
    <div class="eyebrow">${lobby.players.length} of 12 racers</div>
    <div class="roster">${lobby.players
      .map(
        (p, i) =>
          `<div>${dot(i)}<b>${esc(p.name)}<small>${character(p.driver).name}</small></b>${p.id === lobby.id ? ' (you)' : ''}${p.voice ? micIcon : ''}${p.id === lobby.host ? '<strong>★ Host</strong>' : ''}</div>`,
      )
      .join('')}
    </div>
    ${voiceControls()}
    <p>${host ? 'Start with two or more racers. Bots fill the grid up to ' + course(lobby.track).grid + '.' : 'Waiting for the host. Your cart accelerates automatically.'}</p>
    <div class="row">${host ? btn('startNet', 'Start race', 0, 'gold') : ''}
    ${g?.end ? '<button class="mini" id="toResults">Results</button>' : ''}
    <button class="mini" id="leave">Leave</button></div><p id="error" role="alert"></p>`,
    g?.end ? results : home,
  );
  $('panel').className = 'room';
  $('panel').scrollTop = oldScroll;
  refreshMic();
  if ($('startNet')) $('startNet').disabled = lobby.players.length < 2;
  bind({
    leave: home,
    toResults: results,
    chooseTrack: () => chooseTrack(showLobby, false, true),
    seat0: () => selectDriver(0, showLobby, seats[0], true),
    startNet: () => tell({ type: 'start' }),
    copy: async () => {
      $('invite').select();
      try {
        await navigator.clipboard.writeText(link);
        if ($('copy')) $('copy').textContent = 'Copied!';
      } catch {
        let copied = false;
        try {
          copied = document.execCommand('copy');
        } catch {}
        if ($('copy')) $('copy').textContent = copied ? 'Copied!' : 'Link selected';
      }
    },
  });
}
function party(code = '') {
  if (!__HOSTED__ && !/^https?:$/.test(location.protocol)) {
    modal(
      'Race room',
      '<div class="eyebrow">2–12 racers • Local or online</div><p>One person hosts. Everyone else opens an invite in their browser.</p><p>Keep <strong>serve.cjs</strong> beside <strong>Cleanup-on-Lap-Three.html</strong>. In that folder, use Node.js 20 or newer.</p><p><strong>Same Wi-Fi</strong> &nbsp; <code>node serve.cjs</code></p><p><strong>Different houses</strong> &nbsp; <code>node serve.cjs --friends</code><br>Install cloudflared first. This opens a temporary public test link. Anyone with it can reach the game. Stop with Ctrl+C.</p><p>Open the printed address, create a race room and copy its invite link.</p><div class="stack">' +
        btn('downloadHost', 'Save host script', 0, 'blue') +
        btn('couch', 'Split screen', 0, 'gold') +
        '</div>',
      hidePanel,
    );
    $('downloadHost').onclick = () => {
      let a = document.createElement('a');
      a.download = 'serve.cjs';
      a.href = URL.createObjectURL(
        new Blob([Uint8Array.from(atob('__HOST_BYTES__'), (z) => z.charCodeAt(0))], {
          type: 'application/octet-stream',
        }),
      );
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    };
    $('couch').onclick = splitMenu;
    return;
  }
  modal(
    'Race room',
    '<div class="eyebrow">2–12 racers • ' +
      (location.protocol === 'https:' ? 'Online' : 'Local network') +
      '</div><p>' +
      (code
        ? 'Your invite is ready. Pick a name and join.'
        : 'Use a room code from this host, or start your own.') +
      '</p><div class="stack"><label>Racer name<input id="name" autocomplete="off" maxlength="16" placeholder="Racer" value="' +
      esc(get('name') || '') +
      '"></label><label>Room code<input maxlength="4" autocomplete="off" id="code" style="text-transform:uppercase" placeholder="ABCD" value="' +
      esc(code) +
      '"></label></div>' +
      driverRow() +
      `<label class="proxChoice">
        ${micIcon}
        <span><b>Proximity chat</b><small id="voiceHint"></small></span>
        <input type="checkbox" id="voiceDefault" aria-label="Proximity chat" aria-describedby="voiceHint">
      </label><div class="row">` +
      btn('create', 'Create room', 0, code ? '' : 'gold') +
      btn('join', 'Join room', 0, code ? 'gold' : 'blue') +
      '</div><p id="error" role="alert"></p>',
    home,
  );
  $('seat0').onclick = () => {
    const name = $('name').value;
    const roomCode = $('code').value;
    selectDriver(0, () => {
      party(code);
      $('name').value = name;
      $('code').value = roomCode;
    });
  };
  const choice = $('voiceDefault');
  choice.disabled = !voice.supported;
  choice.checked = voice.supported && voiceWanted;
  function voiceHint() {
    $('voiceHint').textContent = !voice.supported
      ? 'Voice needs HTTPS or localhost and a supported mic.'
      : !choice.checked
        ? 'Off for this browser on this host.'
        : muted
          ? 'Allow the mic on entry. Unmute sound to use chat.'
          : 'Allow the mic on entry. Hold V or the mic to talk.';
  }
  choice.onchange = () => {
    preferVoice(choice.checked);
    voiceHint();
  };
  voiceHint();
  $('code').oninput = () => {
    $('code').value = $('code').value.toUpperCase();
  };
  $('code').onkeydown = $('name').onkeydown = (e) => {
    if (e.code === 'Enter') $('code').value ? $('join').click() : $('create').click();
  };
  bind({ create: () => connect('create'), join: () => connect('join') });
}
async function connect(type) {
  let name = $('name').value.trim(),
    code = $('code').value.trim();
  if (type === 'join' && code.length !== 4) {
    $('error').textContent = 'Enter the four-character room code.';
    return;
  }
  if ($('create').disabled) return;
  const form = $('create');
  form.disabled = $('join').disabled = $('seat0').disabled = true;
  remember('name', name);
  disconnect();
  activated();
  if (!(await ready()) || $('create') !== form) return;
  $('error').textContent = 'Connecting…';
  dial(0);
  function dial(attempt) {
    let dressFrame = roomLooks();
    let ws;
    try {
      ws = network = new WebSocket(roomEndpoint(location.origin, __HOSTED__));
    } catch {
      failure('Could not connect. Reopen the game and try again.');
      return;
    }
    ws.binaryType = 'arraybuffer';
    ws.onopen = () =>
      tell({
        type,
        name,
        code,
        track: selected.id,
        driver: seats[0].id,
        look: savedLook(seats[0], 0),
        version: 4,
        protocol: ROOM_PROTOCOL,
      });
    ws.onclose = () => failure('Lost connection. Check the room host and rejoin after the race.');
    ws.onerror = () =>
      failure(
        __HOSTED__
          ? 'Could not reach the race server. Check your connection and try again.'
          : 'Could not reach a room host. Make sure you opened the address printed by serve.cjs.',
      );
    ws.onmessage = (e) => {
      if (e.data instanceof ArrayBuffer) {
        if (mode === 'race' && $('scrim').hidden) voice.receive(e.data);
        return;
      }
      let m = JSON.parse(e.data);
      if (m.type === 'lobby') {
        // Wait for a successful entry. Roster updates and rematches never retry.
        const firstEntry = !lobby;
        lobby = m;
        if (pollDriver || (pickingForRoom && lobby.host === lobby.id)) return;
        if (
          (mode === 'race' || mode === 'replay' || mode === 'results') &&
          m.phase === 'results' &&
          !$('roomCode')
        )
          updateHost();
        else showLobby();
        if (firstEntry && voice.supported && voiceWanted) startVoice(ws);
      } else if (m.type === 'voice') {
        listeners = m.players;
        refreshMic();
      } else if (m.type === 'highlight') {
        m.best.frames.forEach(dressFrame);
        roomTape = m;
      } else if (m.type === 'replay') {
        if (g?.end && !capture && replay?.best) watchReplay();
      } else if (m.type === 'start') {
        dressFrame = roomLooks(m.looks);
        begin([m.id], null);
      } else if (m.type === 'state') {
        if (!queue.length) netTarget = m.q.t;
        lastState = performance.now();
        queue.push(dressFrame(m.q));
        if (queue.length > 16) queue.shift();
      } else if (m.type === 'error') {
        // A new socket can reach a different worker. Retry only unclaimed joins,
        // before mic access or entry. Never retry a rejected or full lobby.
        if (__HOSTED__ && type === 'join' && !lobby && m.reason === 'missing' && attempt < 4) {
          disconnect();
          $('error').textContent = 'Looking for your crew…';
          setTimeout(
            () => {
              if ($('create') === form && !network) dial(attempt + 1);
            },
            200 + attempt * 150,
          );
          return;
        }
        if ($('error')) $('error').textContent = m.message;
        if ($('create')) {
          $('create').disabled = $('join').disabled = $('seat0').disabled = false;
          disconnect();
        }
      }
    };
  }
}
$('party').onclick = () => party();
function openGarageLink() {
  if (mode !== 'menu' || network || !$('scrim').hidden) return;
  const shared = readLink(location.hash, characters);
  if (shared || location.hash === '#garage')
    selectDriver(0, hidePanel, shared?.driver, false, true, shared?.look);
}
openGarageLink();
addEventListener('hashchange', openGarageLink);
if (location.hash === '#steering') steeringMenu();
if (location.hash === '#pet-drivers' || neighbour) showPets();
const featured = characters.find((c) => location.hash === '#driver-' + c.id);
if (featured || location.hash === '#characters') selectDriver(0, hidePanel, featured);
if (/^#[A-Za-z0-9]{4}$/.test(location.hash)) party(location.hash.slice(1));
requestAnimationFrame(step);
