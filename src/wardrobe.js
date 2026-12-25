import { group, bake, PI } from './shapes.js';
import { hats } from './wardrobe-hats.js';
import { faces } from './wardrobe-faces.js';
import { outfits, backs } from './wardrobe-coats.js';

// Portrait coordinates. Fit glasses at the cornea, nose pieces on the actual
// muzzle, and headwear at the skull independently of the ears and tufts.
//            crown   eye x  eye y  lens z  nose y  tip z  body x body z
const fits = {
  bob: [0.394, 0.197, -0.009, 0.686, -0.097, 0.7, 0.367, 0.325],
  steve: [0.487, 0.286, 0.094, 0.493, -0.066, 0.986, 0.68, 0.545],
  gravy: [0.498, 0.241, 0.041, 0.631, -0.098, 0.697, 0.382, 0.371],
  brisket: [0.461, 0.218, 0.066, 0.571, -0.074, 0.701, 0.359, 0.352],
  maxwell: [0.442, 0.224, 0.052, 0.566, -0.139, 0.606, 0.469, 0.391],
  remi: [0.425, 0.213, 0.069, 0.566, -0.139, 0.606, 0.42, 0.382],
  moose: [0.431, 0.227, 0.04, 0.572, -0.159, 0.664, 0.469, 0.369],
  mira: [0.447, 0.241, 0.083, 0.543, -0.155, 0.91, 0.368, 0.345],
  pepper: [0.431, 0.235, 0.058, 0.572, -0.144, 0.631, 0.415, 0.367],
  gaara: [0.431, 0.225, 0.058, 0.572, -0.144, 0.631, 0.416, 0.367],
  theo: [0.427, 0.22, 0.058, 0.542, -0.118, 0.581, 0.547, 0.469],
  milo: [0.427, 0.22, 0.067, 0.542, -0.118, 0.581, 0.382, 0.326],
  buddy: [0.455, 0.272, 0.097, 0.562, -0.092, 0.779, 0.407, 0.36],
  potato: [0.429, 0.22, 0.058, 0.542, -0.118, 0.581, 0.464, 0.467],
  beavis: [0.429, 0.22, 0.058, 0.542, -0.118, 0.581, 0.414, 0.414],
  leena: [0.432, 0.22, 0.058, 0.542, -0.118, 0.581, 0.431, 0.384],
  olive: [0.434, 0.22, 0.058, 0.542, -0.118, 0.581, 0.39, 0.34],
};

// Build isolated groups for both thumbnails and live rigs. The wardrobe
// swaps only the torso and the animation keeps driving every joint.
export function wardrobeParts({ pet, look = {} }) {
  const [crown, x, y, z, nose, tip, width, depth] = Object.hasOwn(fits, pet) ? fits[pet] : fits.bob;
  const parts = {};
  function add(slot, builders, height, inset = 0) {
    const id = look[slot];
    if (!Object.hasOwn(builders, id)) return;
    const g = group(null, 0, height, inset);
    g.name = slot;
    builders[id](g, { pet, x, y, z, nose, tip, width, depth });
    parts[slot] = g;
  }
  add('hat', hats, crown, 0.043);
  add('face', faces, 0);
  add('outfit', outfits, 0);
  add('back', backs, 0.278, depth + (pet === 'steve' ? 0.039 : -0.079));
  return parts;
}

// Extract just the moving part before batching the rest of each accessory.
// All three rotors use their own local pivot directly inside the slot group.
function separateRotor(part) {
  const rotor = part?.getObjectByName('rotor');
  if (!rotor) return;
  rotor.removeFromParent();
  rotor.position.add(part.position);
  return bake(rotor);
}

export function dress({ pet, head, hip, coat, look }) {
  const { hat, face, outfit, back } = wardrobeParts({ pet, look });
  const spin = separateRotor(hat),
    key = separateRotor(back);
  let headGear,
    faceIndices = 0;
  if (hat || face) {
    const gear = group(head);
    gear.rotation.y = PI;
    // Keep glasses and hats in one draw call. When a goose takes the
    // driver's head, only the face portion of the mesh stays on display.
    if (face) {
      gear.add(face);
      face.traverse((o) => {
        if (o.isMesh) faceIndices += o.geometry.index.count;
      });
    }
    if (hat) gear.add(hat);
    bake(gear);
    headGear = gear.children[0].geometry;
    if (spin) gear.add(spin);
  }
  if (outfit) {
    coat.clear();
    coat.add(outfit);
    // The two bandana knots are tied to stock sweaters and the tags on
    // the short-haired dogs to stock collars. Keep animated tails intact.
    for (const o of hip.children) {
      if (o === coat || o === head) continue;
      if (
        ((pet === 'gravy' || pet === 'brisket') && o.position.y > 0.3) ||
        ((pet === 'buddy' || pet === 'mira') && o.position.z < 0)
      )
        o.visible = false;
    }
  }
  if (back) coat.add(back);
  const clothes = outfit?.userData ?? {};
  if (key) hip.add(key);
  if (hat || key) {
    const propeller = look.hat === 'propeller';
    let previous;
    clothes.animateGear = (t, speed, perched) => {
      if (hat) headGear.setDrawRange(0, perched ? faceIndices : Infinity);
      if (spin) spin.visible = !perched;
      // Integrate velocity rather than multiplying the time by the current
      // speed. Braking and boosting should never make the props jump phase.
      const dt = Math.max(0, Math.min(0.1, t - (previous ?? t)));
      previous = t;
      if (spin) {
        const rate = propeller ? 4.7 + speed * 13 : 1.3 + speed * 2.6;
        spin.rotation.y = (spin.rotation.y + dt * rate) % (2 * PI);
      }
      if (key) key.rotation.z = (key.rotation.z - dt * (1.9 + speed * 4.1)) % (2 * PI);
    };
  }
  return clothes;
}
