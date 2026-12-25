// Keep this module free of rendering code. Room hosts use the same list as the shop.
import { garageList } from './garage-list.js';
import { wardrobeList } from './wardrobe-list.js';

export const catalog = { ...garageList, ...wardrobeList };
export const slots = Object.keys(catalog);
export const cartSlots = Object.keys(garageList);
export const driverSlots = Object.keys(wardrobeList);
const ids = Object.fromEntries(
  slots.map((key) => [key, new Set(catalog[key].map((item) => item.id))]),
);

// Accept only exact, known IDs. An absent slot always means the original model.
export function cleanLook(value) {
  const result = {};
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    for (const key of slots) {
      if (Object.hasOwn(value, key) && ids[key].has(value[key])) result[key] = value[key];
    }
  }
  return result;
}

export function sameLook(a, b, keys = slots) {
  return a === b || keys.every((key) => a?.[key] === b?.[key]);
}
