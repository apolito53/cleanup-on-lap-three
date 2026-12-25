// The sample outfits are ordinary combinations of parts. Nothing is exclusive to a set.
import { catalog, slots, cleanLook } from './looks.js';

export const specials = [
  ['Lunch Rush',     'steve',   'burger',    'chef',     'shades',    'fries',     'cherry',  'hotrod',    'donut',      'wing',    'fries'],
  ['Bath Patrol',    'olive',   'duck',      'pajamas',  'goggles',   'scuba',     'aqua',    'tub',       'citrus',     'rainbow', 'duck'],
  ['Tax Evasion',    'bob',     'top',       'suit',     'gold',      '',          'racing',  'dumpster',  'whitewall',  'wing',    'gold'],
  ['Space Cadet',    'beavis',  'ufo',       'disco',    'night',     'rockets',   'galaxy',  'ufo',       'neon',       'jets',    'alien'],
  ['Aisle Captain',  'mira',    'pirate',    'pirate',   'pirate',    'swords',    'blood',   'pirate',    'gear',       'horns',   'octopus'],
  ['Grand Prix',     'buddy',   'cowboy',    'racer',    'sporty',    '',          'blue',    'racer',     'rally',      'bone',    'pig'],
  ['Rush Hour',      'potato',  'cone',      'safety',   'brows',     'windup',    'mustard', 'cab',       'hazard',     'wing',    'bomb'],
  ['Snack Sabbath',  'theo',    'wizard',    'wizard',   'stars',     'devil',     'laser',   'shark',     'eye',        'bat',     'pumpkin'],
  ['Sundae Best',    'leena',   'cake',      'formal',   'hearts',    'bow',       'bubble',  'sundae',    'cookie',     'pops',    'cone'],
  ['Fast Delivery',  'moose',   'santa',     'santa',    'professor', 'pack',      'cherry',  'train',     'peppermint', 'bow',     'gnome'],
  ['Dairy Queen',    'remi',    'crown',     'royal',    '',          'angel',     'rose',    'cow',       'daisy',      'wings',   'cake'],
  ['Swamp Thing',    'milo',    'frog',      'overalls', 'blush',     'turtle',    'pickle',  'picnic',    'watermelon', 'pickle',  'frog'],
  ['Dish of the Day','gaara',   'chef',      'chef',     'stache',    '',          'waffle',  'toast',     'pizza',      'baguette','egg'],
  ['Prom Knight',    'pepper',  'flower',    'knight',   '',          'butterfly', 'lavender','royal',     'star',       'flowers', 'bouquet'],
  ['Compost King',   'gravy',   'sprout',    'bee',      'nose',      'flowers',   'slime',   'crate',     'daisy',      'corn',    'poop'],
  ['Off the Clock',  'maxwell', 'shark',     'sailor',   'shades',    'scuba',     'ice',     'shark',     'vinyl',      'sushi',   'fish'],
  ['Fragile Goods',  'brisket', 'propeller', 'clown',    'disguise',  'windup',    'sherbet', 'cardboard', 'dice',       'pencils', 'tissue'],
  ['Hostile Buyout', 'steve',   'horns',     'suit',     'shades',    'devil',     'night',   'hotrod',    'neon',       'wing',    'pig'],
].map(([name, pet, hat, outfit, face, back, paint, basket, wheels, spoiler, cargo]) => ({
  name, pet, look: Object.fromEntries(Object.entries({ hat, outfit, face, back, paint, basket, wheels, spoiler, cargo }).filter(([,id]) => id)),
}));

// Sprite order is shared by the client and the optional thumbnail renderer.
export const samples = [
  ...specials,
  ...slots.flatMap(slot => catalog[slot].map(item => ({ slot, ...item }))),
];
export const sheetColumns = Math.ceil(Math.sqrt(samples.length));
export const sheetRows = Math.ceil(samples.length / sheetColumns);

export function randomLook(random = Math.random) {
  const choose = key => catalog[key][Math.floor(random() * catalog[key].length)].id;
  return Object.fromEntries(slots.map(key => [key, choose(key)]));
}

export function lookHash(pet, look) {
  return '#garage/' + pet + '?' + new URLSearchParams(cleanLook(look));
}

export function readLink(hash, characters) {
  const [path, params] = hash.slice(0, 512).split('?');
  const driver = characters.find(c => path === '#garage/' + c.id);
  if (driver) return { driver, look: cleanLook(Object.fromEntries(new URLSearchParams(params))) };
}
