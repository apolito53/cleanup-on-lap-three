import * as T from 'three';
import { group, bake, ball, bead, PI, sin, cos, abs, max, clamp } from '../shapes.js';
import { lock, sculpt } from './fur.js';

const ivory = 0xfff9e9,
  coal = 0x1c151e;
const maxwellCoat = {
  long: true,
  ear: 0x261d24,
  point: 0x302026,
  mask: 0x26191b,
  coat: 0x977458,
  cheek: 0xa98262,
  bib: 0xffefd6,
  shadow: 0xd5b691,
  iris: 0x9fc9e6,
  rim: 0x485574,
  tail: 0x30242b,
};
const remiCoat = {
  long: false,
  ear: 0x201822,
  point: 0x2d2121,
  mask: 0x201919,
  coat: 0x644738,
  cheek: 0xbd935f,
  bib: 0xffedc2,
  shadow: 0xeac78d,
  iris: 0xbfe4ff,
  rim: 0x6866a0,
  tail: 0x34272a,
};
const color = (v) => new T.Color(v);
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);

// A shared feline rig. Bake the color points directly into the geometry so
// the blaze wraps over the nose and the mask stays put through a head turn.
// Work in head space across the skull, nose bridge and both whisker pads.
// Facing Max, the white blaze sweeps to the left. A little island of white
// under the opposite nostril sits in a much larger patch of seal brown.
function maxwellFace(x, y, z) {
  const side = abs(x);
  const front = smooth(0.035, 0.31, z);
  const { coat, cheek, mask, bib } = maxwellCoat;
  const base = color(coat).lerp(color(cheek), front);
  const grain = 0.006 * sin(98 * x + 17 * y) + 0.005 * cos(71 * y - 23 * x);

  // A fork of dark fur climbs between the pale arches above the eyes.
  const arch = smooth(0.093, 0.29, y) * (1 - smooth(0.295, 0.443, y));
  base.lerp(color(bib), 0.33 * arch * smooth(0.09, 0.295, side) * front);
  const part = side + grain - (0.008 + 0.29 * y);
  const stripe = 1 - smooth(0.009, 0.052, abs(part));
  const brow = 1 - smooth(0.049, 0.165, side + grain);
  base.lerp(color(mask), front * (0.57 * stripe + 0.37 * brow) * (1 - smooth(0.33, 0.485, y)));

  const eyes = Math.hypot((side - 0.217) / 0.252, (y + 0.024) / 0.272);
  const bridge = Math.hypot(x / 0.132, (y - 0.013) / 0.308);
  const jaw = Math.hypot((x - 0.049) / 0.305, (y + 0.154) / 0.18);
  const edge = Math.min(eyes, bridge, jaw) + 3 * grain;
  base.lerp(color(bib), smooth(0.2, 0.38, -y));
  base.lerp(color(mask), front * (1 - smooth(0.717, 1.25, edge)));

  // The blaze starts between the eyes and widens below the left eye.
  const t = smooth(-0.032, 0.091, y);
  const slope = clamp((-y - 0.003) / 0.16, 0, 1);
  const left = -0.059 - 0.211 * smooth(0, 1, slope) + 0.052 * t;
  // Approximate distance normal to the curved edge to keep its softness uniform.
  const flank = (left - x) / Math.hypot(1, ((6 * 0.211) / 0.16) * slope * (1 - slope));
  const right = 0.084 - 0.066 * t - 0.04 * smooth(0.093, 0.165, -y);
  const nose = Math.max(flank, x - right, y - 0.087, -0.225 - y);
  const sweep = Math.hypot((x + 0.129) / 0.155, (y + 0.184 - 0.22 * x) / 0.086);
  const spot = Math.hypot((x - 0.047) / 0.066, (y + 0.205 + 0.52 * x) / 0.068);
  const white = Math.min(nose, (sweep - 1) * 0.1, (spot - 1) * 0.07);
  // Feather the fur on the cheek, keeping the small white tip on the muzzle crisp.
  const feather = 0.053 - 0.032 * smooth(0.38, 0.535, z);
  const blaze = 1 - smooth(-feather, feather, white + grain * 0.43);
  return base.lerp(color(ivory), front * blaze * blaze);
}

function skull(fur, pet) {
  const { long } = pet;
  sculpt(
    fur,
    [0, 0, 0],
    [long ? 0.536 : 0.542, long ? 0.481 : 0.462, 0.472],
    (v) => {
      if (long && v.z > 0) {
        // Concentrate vertices around the blaze without adding a separate decal.
        const taper = 1 - 0.56 * v.z * v.z;
        v.x *= taper;
        v.y *= taper;
        v.z = Math.sqrt(max(0, 1 - v.x * v.x - v.y * v.y));
      }
      const { x, y, z } = v;
      v.x *= 1 - 0.121 * y;
      if (long) return maxwellFace(v.x * 0.536, y * 0.481, z * 0.472);
      const cheek = color(pet.coat).lerp(color(pet.cheek), smooth(-0.26, 0.48, z));
      const ax = abs(x);
      // Mottled central part, pale eyebrows and two joined seal-brown eye patches.
      const streak = Math.cos(29 * x + 1.3 * y) + 0.35 * sin(x * 61 - y);
      const brow = smooth(0.18, 0.51, y) * smooth(0.15, 0.49, ax) * smooth(0.04, 0.74, z);
      cheek.lerp(color(pet.bib), brow * 0.54);
      const side = Math.hypot((ax - 0.387) / 0.497, (y + 0.02) / 0.63);
      const bridge = Math.hypot(ax / 0.302, (y + 0.017) / 0.98);
      const mask = Math.min(side, bridge);
      const edge = mask + 0.044 * streak + 0.018 * sin(36 * y + 34 * ax);
      const pigment = (1 - smooth(0.63, 1.17, edge)) * smooth(0.01, 0.49, z);
      cheek.lerp(color(pet.mask), pigment);
      cheek.lerp(color(pet.point), smooth(0.42, 0.9, y) * 0.34 * (1 - smooth(0.21, 0.48, ax)));
      cheek.lerp(color(pet.bib), smooth(0.43, 0.86, -y) * 0.97);
      return cheek;
    },
    long ? 96 : 64,
  );
}
function ear(pivot, k, pet) {
  const g = group(pivot, k * (pet.long ? 0.334 : 0.345), pet.long ? 0.298 : 0.283, -0.03);
  // A rounded folded triangle with a recessed, shaded inner ear.
  sculpt(
    g,
    [0, 0.096, 0],
    [0.207, pet.long ? 0.228 : 0.269, 0.125],
    (v) => {
      const { x, y, z } = v;
      v.x = x * (1 - 0.65 * y);
      v.y = y + 0.16 * max(0, y) ** 5;
      v.z = z * (1 - 0.31 * y);
      const shape = Math.hypot(x * 1.47, (y - 0.012) * 1.29);
      const inner = (1 - smooth(0.77, 1.08, shape)) * smooth(0.05, 0.48, z);
      v.z -= inner * 0.24;
      const col = color(pet.ear).lerp(color(0x694649), 0.32 * smooth(-0.35, 0.54, y));
      return col.lerp(color(pet.long ? 0x82545b : 0x9f7177), inner);
    },
    30,
  );
  for (let j = 0; j < 3; j++)
    lock(
      g,
      j === 1 ? pet.shadow : pet.cheek,
      [-k * 0.12, -0.042, 0.073],
      [-k * 0.034, 0.038, 0.147],
      [k * (0.008 + 0.054 * j), 0.155 - j * 0.032, 0.104],
      0.022,
      0.024,
    );
  return bake(g);
}
function eye(pivot, k, pet) {
  const g = group(pivot, k * (pet.long ? 0.217 : 0.205), pet.long ? 0.052 : 0.069, 0.434);
  g.rotation.order = 'YXZ';
  g.rotation.y = k * 0.391;
  g.rotation.z = k * (pet.long ? 0.152 : 0.087);
  // Shape the upper lids and irises on the same curved surface.
  sculpt(
    g,
    [0, 0, 0],
    [0.153, 0.135, 0.082],
    (v) => {
      const { x, y } = v;
      const dy = y - 0.115;
      const iris = Math.hypot((x + 0.03 * k) / 0.859, dy / 0.96);
      v.y *= y > 0 ? (pet.long ? 0.573 : 0.824) : 0.91;
      const col = color(pet.rim).lerp(color(pet.iris), 1 - smooth(-0.635, 0.55, y));
      col.lerp(color(0xe5f8ff), 0.23 * smooth(0.28, 0.84, -y));
      col.lerp(color(0x1d1622), smooth(0.755, 0.976, iris));
      return col;
    },
    40,
  );
  // A raised pupil follows the cornea, including the compression at the upper lid.
  sculpt(g, [0, 0, 0], [0.153, 0.135, 0.082], (v) => {
    v.x = v.x * (pet.long ? 0.464 : 0.51) - 0.05 * k;
    v.y = v.y * 0.671 + 0.115;
    v.z = Math.sqrt(max(0, 1 - v.x * v.x - v.y * v.y)) + 0.083 * v.z;
    v.y *= v.y > 0 ? (pet.long ? 0.573 : 0.824) : 0.91;
    return color(0x110f1c);
  });
  ball(g, 0xffffff, -0.042, 0.026, 0.084, 0.024, 0.022, 0.013);
  bead(g, 0xc4edff, 0.018, 0.043, 0.082, 0.01, 0.009, 0.008);
  bead(g, 0xeeffff, 0.053, -0.051, 0.072, 0.009);
  return bake(g);
}
function whiskers(fur, k, pet) {
  for (let j = 0; j < 3; j++) {
    const y = -0.181 - j * 0.023;
    // Vary the height and reach of each whisker to keep the fan legible at race scale.
    lock(
      fur,
      ivory,
      [k * 0.128, y, pet.long ? 0.587 : 0.578],
      [k * (0.339 + 0.049 * j), y + 0.042, 0.595],
      [k * (0.738 - 0.045 * j), y - 0.096 - 0.092 * j, 0.411],
      0.0058,
      0.004,
    );
  }
  if (pet.long)
    lock(
      fur,
      0xe6d7c1,
      [k * 0.326, 0.131, 0.375],
      [k * 0.466, 0.263, 0.416],
      [k * 0.558, 0.176, 0.356],
      0.0037,
      0.0036,
    );
}
function muzzle(fur, pet) {
  const { long } = pet;
  const mid = -0.13;
  if (long) {
    // The dark chin tuft tucks into the ruff below the white mouth.
    sculpt(fur, [0.007, -0.288, 0.354], [0.105, 0.102, 0.102], (v) => {
      v.x *= 1 + 0.24 * v.y;
      v.y += 0.049 * sin(11 * v.x);
      return color(0x39231f);
    });
    sculpt(
      fur,
      [0, -0.091, 0.445],
      [0.107, 0.181, 0.116],
      (v) => {
        v.x *= 1 - 0.4 * v.y;
        return maxwellFace(0.107 * v.x, -0.091 + 0.181 * v.y, 0.445 + 0.116 * v.z);
      },
      32,
    );
  } else {
    ball(fur, 0x372729, 0, -0.272, 0.365, 0.128, 0.084, 0.093);
    ball(fur, pet.mask, 0, -0.087, 0.447, 0.126, 0.156, 0.109);
  }
  ball(fur, coal, 0, -0.238, 0.425, 0.166, 0.03, 0.067);
  for (const k of [-1, 1]) {
    if (long) {
      sculpt(
        fur,
        [k * 0.106, -0.194, 0.448],
        [0.168, 0.106, 0.13],
        (v) => {
          v.y -= 0.31 * k * v.x;
          return maxwellFace(k * 0.106 + 0.168 * v.x, -0.194 + 0.106 * v.y, 0.448 + 0.13 * v.z);
        },
        36,
      );
    } else {
      const pad = ball(fur, pet.mask, k * 0.092, -0.193, 0.454, 0.147, 0.099, 0.122);
      pad.rotation.z = -k * 0.223;
      // Two upturned halves and a lone white fleck above Remi's moustache.
      lock(
        fur,
        ivory,
        [0, -0.221, 0.561],
        [k * 0.063, -0.282, 0.579],
        [k * 0.19, -0.221, 0.534],
        0.037,
        0.031,
      );
    }
    for (let j = 0; j < 3; j++) {
      bead(
        fur,
        long && k < 0 ? 0xa58b7c : 0x705b56,
        k * (0.078 + 0.035 * j),
        -0.181 - 0.023 * (j % 2),
        long ? 0.577 - 0.003 * j : 0.575 - 0.009 * j,
        0.009,
      );
    }
    whiskers(fur, k, pet);
  }
  if (!long)
    lock(
      fur,
      ivory,
      [0.14, -0.152, 0.542],
      [0.162, -0.123, 0.531],
      [0.159, -0.094, 0.487],
      0.018,
      0.021,
    );
  const nose = group(fur, 0, mid, 0.562);
  sculpt(nose, [0, 0, 0], [0.072, 0.048, 0.044], (v) => {
    v.x *= 1 + 0.522 * v.y;
    return color(long ? 0xd57379 : 0x17131b).lerp(
      color(long ? 0xffbfab : 0x493b40),
      smooth(-0.73, 0.84, v.y),
    );
  });
  for (const k of [-1, 1])
    bead(
      nose,
      long ? 0xab4b59 : 0x0c0a0f,
      k * 0.047,
      0.001,
      0.032,
      0.014,
      0.009,
      0.009,
    ).rotation.z = k * 0.35;
  ball(nose, long ? 0xffdcbb : 0x736269, -0.014, 0.027, 0.037, 0.023, 0.006, 0.007);
  lock(
    fur,
    long ? 0x8f5153 : 0x17111c,
    [0, -0.151, 0.572],
    [0, -0.189, 0.568],
    [0, -0.243, 0.555],
    0.007,
    0.006,
  );
}
function mane(coat, fur, pet) {
  const { long } = pet;
  ball(coat, pet.coat, 0, 0.142, -0.047, long ? 0.401 : 0.367, 0.378, 0.33);
  ball(coat, pet.shadow, 0, 0.323, -0.107, long ? 0.469 : 0.423, 0.319, 0.355);
  sculpt(coat, [0, 0.353, -0.166], [long ? 0.491 : 0.421, 0.312, 0.421], (v) => {
    v.x *= 1 + 0.133 * v.y;
    return color(pet.bib).lerp(color(ivory), smooth(-0.427, 0.115, -v.z));
  });

  // One continuous ruff with a softly fluted hem and broad, swept cheeks.
  // The tips fade from the seal points into the cream bib under the chin.
  sculpt(
    fur,
    [0, long ? -0.194 : -0.144, -0.019],
    [long ? 0.697 : 0.61, long ? 0.468 : 0.381, long ? 0.427 : 0.402],
    (v) => {
      const { x, y, z } = v;
      const curl = Math.atan2(x, z) + 0.115 * y;
      const flutes = 0.026 * cos(12 * curl) + 0.012 * sin(21 * curl);
      const lower = 1 - smooth(-0.67, 0.01, y);
      v.x *= 1 - 0.104 * y + flutes * (1 - y * y);
      v.y += flutes * lower + (long ? 0.006 : 0.042) * abs(x);
      v.z *= 1 + 0.023 * y + flutes - 0.124 * smooth(0.31, 0.93, z);
      const shadow = color(pet.coat).lerp(color(pet.cheek), smooth(-0.55, 0.42, z));
      const warm = color(pet.shadow).lerp(color(pet.bib), smooth(-0.6, 0.33, z));
      const transition =
        -0.31 * y + 0.082 * z + 0.26 * flutes + 0.011 * cos(9 * curl + y * 2) + (long ? 0.031 : 0);
      shadow.lerp(warm, smooth(-0.034, 0.144, transition));
      return shadow.lerp(color(ivory), smooth(0.125, 0.266, transition));
    },
    52,
  );
  for (const k of [-1, 1]) {
    if (long) {
      lock(
        coat,
        pet.coat,
        [k * 0.181, 0.291, 0.085],
        [k * 0.501, 0.18, 0.052],
        [k * 0.263, -0.174, -0.03],
        0.111,
        0.194,
      );
      // Two broad sweeps over the shoulders form the edge of the ruff.
      lock(
        coat,
        pet.bib,
        [k * 0.116, 0.493, 0.032],
        [k * 0.337, 0.39, 0.239],
        [k * 0.314, 0.187, 0.084],
        0.138,
        0.123,
      );
      lock(
        fur,
        pet.bib,
        [k * 0.479, -0.237, 0.192],
        [k * 0.632, -0.365, 0.178],
        [k * 0.391, -0.579, 0.176],
        0.096,
        0.134,
      );
    }
    lock(
      fur,
      pet.cheek,
      [k * 0.267, 0.245, 0.036],
      [k * 0.58, 0.079, 0.157],
      [k * (long ? 0.67 : 0.586), -0.173, 0.046],
      0.131,
      0.158,
    );
    lock(
      fur,
      pet.coat,
      [k * 0.105, 0.29, -0.203],
      [k * 0.375, 0.095, -0.343],
      [k * 0.486, -0.157, -0.241],
      0.156,
      0.126,
    );
  }
}
// Sweep a soft, tapered brush along a bent centreline. Maxwell gets a very
// wide, upturned plume. Remi's shorter tail curves around the opposite side.
function brush(hip, pet) {
  const tail = group(hip, 0, 0.007, 0.175);
  const { long } = pet;
  sculpt(
    tail,
    [0, 0, 0],
    [1, 1, 1],
    (v) => {
      const { x, y, z } = v,
        t = (y + 1) / 2;
      const size = (long ? 0.238 : 0.163) * (0.79 + 0.41 * t);
      const fluff = 1 + 0.047 * sin(7 * Math.atan2(x, z) + 4 * t);
      const a = t * t * (long ? 1.79 : 1.54) - 0.42;
      v.x = (long ? 1.53 : 1.14) * t * (1 - 0.412 * t) - sin(a) * x * size * fluff;
      v.y = (long ? 0.601 : 0.504) * t * t * t - 0.137 * t + cos(a) * x * size * fluff;
      v.z = 0.387 * sin(2.65 * t) - z * size * fluff;
      return color(pet.tail).lerp(color(long ? 0x514147 : 0x463834), 0.63 * t + 0.21 * z);
    },
    36,
  );
  if (long) tail.scale.x = -1;
  return tail;
}
function cat(hip, coat, pet) {
  const head = group(hip),
    pivot = group(head),
    fur = group(pivot);
  pivot.rotation.y = PI;
  const ears = [],
    eyes = [];
  skull(fur, pet);
  mane(coat, fur, pet);
  for (const k of [-1, 1]) {
    ears.push({ k, node: ear(pivot, k, pet) });
    eyes.push(eye(pivot, k, pet));
  }
  muzzle(fur, pet);
  bake(fur);
  const tail = brush(hip, pet);
  return {
    head,
    fur: pet.point,
    sleeve: pet.point,
    paw: ivory,
    cuff: pet.long ? null : pet.point,
    animate(t, speed, tilt, lift) {
      const wave = t + (pet.long ? 0.64 : 1.85);
      head.position.y += pet.long ? 0.184 : 0.143;
      head.rotation.x += 0.078 + 0.109 * tilt;
      head.rotation.z += (pet.long ? -0.022 : 0.034) + 0.039 * sin(wave * 2.49) + 0.076 * tilt;
      const blink = clamp((abs(((wave + 6) % 4.31) - 2.13) - 0.018) * 10, 0.065, 1);
      for (const eye of eyes) eye.scale.y = blink;
      for (const { k, node } of ears) {
        const twitch = max(0, cos(3.7 * wave + k)) ** 18;
        node.rotation.z =
          -k * ((pet.long ? 0.47 : 0.36) + 0.067 * speed + 0.145 * twitch + 0.16 * lift);
        node.rotation.x = speed * 0.237 + 0.081 * lift;
      }
      const dir = pet.long ? -1 : 1;
      tail.rotation.z = dir * (0.217 * sin(wave * 3.6) + 0.143 * speed + 0.381 * lift);
      tail.rotation.y = -dir * (0.154 + 0.143 * cos(wave * 3.5));
    },
  };
}
export const maxwell = (hip, coat) => cat(hip, coat, maxwellCoat);
export const remi = (hip, coat) => cat(hip, coat, remiCoat);
