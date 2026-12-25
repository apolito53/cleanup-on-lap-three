// The room server needs the identities, but never the meshes or Three.js.
export const pets = [
  { id: 'gravy', name: 'Gravy' },
  { id: 'brisket', name: 'Brisket' },
  { id: 'maxwell', name: 'Maxwell' },
  { id: 'remi', name: 'Remi' },
  { id: 'moose', name: 'Moose' },
  { id: 'mira', name: 'Mira' },
  { id: 'pepper', name: 'Mr. Pepper' },
  { id: 'gaara', name: 'Gaara' },
  { id: 'theo', name: 'Theo' },
  { id: 'milo', name: 'Milo' },
  { id: 'buddy', name: 'Buddy' },
  { id: 'potato', name: 'Potato' },
  { id: 'beavis', name: 'Beavis' },
  { id: 'leena', name: 'Leena' },
  { id: 'olive', name: 'Olive' },
];

// Order here also sets the order of the character grid.
export const characters = [{ id: 'bob', name: 'Bob' }, { id: 'steve', name: 'Steve' }, ...pets];
export function character(id) {
  return characters.find((c) => c.id === id) ?? characters[0];
}

// A gallery link may request a neighbour for one local start. Keep the
// seed in uint32 range and leave room seeds and ordinary rematches alone.
export function localSeed(beside, random = Math.random()) {
  const i = pets.findIndex((p) => p.id === beside);
  if (i < 0) return Math.floor(random * 4294967295);
  return Math.floor(random * Math.floor(4294967296 / pets.length)) * pets.length + i;
}

// Rotate the grid by seed, so each pet gets a turn beside the player.
// Taking only the open seats never repeats a pet or advances the physics RNG.
export function petSlots(count, seed, chosen = []) {
  const start = (seed >>> 0) % pets.length;
  return [...pets.slice(start), ...pets.slice(0, start)]
    .filter((pet) => !chosen.includes(pet.id))
    .slice(0, Math.max(0, count));
}
