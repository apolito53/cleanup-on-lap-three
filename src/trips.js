// Every activity uses the same world-space units as the original aisle.
// Tours have one uninterrupted route, with two timing gates instead of return laps.
export const trips = [
  {
    id: 'playground',
    name: 'Recess Rush',
    tag: 'Playground',
    accent: '#ffb631',
    tip: 'Dodge the swings and dive down two giant slides.',
    zones: ['Schoolyard', 'Super Slide', 'Last Bell'],
    smash: 'BLOCK PARTY!',
    wall: 'TIME OUT!',
    // prettier-ignore
    points: [
      [0,0,0],[0,0,-90],[8,0,-114],[31,0,-125],[54,0,-116],[65,0,-93],
      [72,0,-62],[98,0,-46],[135,0,-51],[178,0,-56],[218,0,-32],
      [229,0,14],[213,0,55],[174,0,75],[137,0,63],[119,0,37],
      [97,0,25],[75,0,32],[63,0,51],[47,0,77],[22,0,81],[4,0,64],
    ],
    slides: [
      [264, 408, 13],
      [456, 576, 10],
    ],
    hazards: [
      'swing',
      'kickball',
      'swing',
      'kickball',
      'kickball',
      'kickball',
      'swing',
      'kickball',
      'swing',
    ],
  },
  {
    id: 'park',
    name: 'Picnic Panic',
    tag: 'City park',
    accent: '#90ed67',
    tip: 'Cross the duck pond and honk at runaway geese.',
    zones: ['Picnic Meadow', 'Duck Pond', 'Autumn Grove'],
    smash: 'LUNCH BREAK!',
    wall: 'KEEP OFF THE GRASS!',
    // prettier-ignore
    points: [
      [0,0,0],[-6,1,-44],[-38,5,-83],[-33,7,-123],[6,6,-145],[59,3,-136],
      [106,1,-158],[147,0,-146],[168,0,-102],[149,0,-57],[105,0,-29],
      [97,0,5],[127,1,39],[142,4,73],[119,6,108],[67,7,114],[19,3,87],
    ],
    hazards: ['frisbee', 'goose', 'goose', 'frisbee', 'goose', 'frisbee'],
  },
  {
    id: 'moon',
    name: 'Moon Bounce',
    tag: 'Lunar base',
    accent: '#b3a4ff',
    tip: 'Catch extra hang time and leap over little green pilots.',
    zones: ['Moonbase 53', 'Crater Lake', 'Alien Outpost'],
    smash: 'SPACE JUNK!',
    wall: 'LOST IN SPACE!',
    gravity: 11.4,
    // prettier-ignore
    points: [
      [0,0,0],[0,0,-68],[23,4,-112],[75,8,-117],[114,12,-84],[157,10,-72],
      [206,7,-91],[243,5,-68],[247,3,-23],[218,0,11],[165,-2,27],[142,0,66],
      [100,5,83],[61,7,62],[31,3,43],
    ],
    hazards: ['alien', 'rover', 'alien', 'alien', 'rover', 'alien'],
  },
  {
    id: 'stadium',
    name: 'Triple Play',
    tag: 'Sports day',
    accent: '#5cdbff',
    tip: 'Race from the soccer pitch to the diamond and the end zone.',
    zones: ['Soccer', 'Baseball', 'Football'],
    tour: true,
    smash: 'CONE ZONE!',
    wall: 'OUT OF BOUNDS!',
    // prettier-ignore
    points: [
      [0,0,0],[0,0,-110],[25,0,-164],[80,0,-187],[210,0,-187],[264,1,-209],
      [288,3,-261],[310,5,-317],[363,5,-340],[461,4,-340],[515,1,-319],[538,0,-266],
      [538,0,-170],[512,0,-121],[460,0,-107],[399,0,-117],[357,1,-94],
      [346,3,-43],[381,5,1],[475,3,42],[506,0,88],[496,0,137],[455,0,169],
      [371,0,171],[313,0,141],[259,0,150],[224,0,195],[186,0,238],
      [120,0,246],[25,0,232],[-33,0,197],[-50,0,135],[-21,0,77],
    ],
    hazards: ['soccer', 'baseball', 'football'],
  },
  {
    id: 'safari',
    name: 'Zoo Zoom',
    tag: 'Zoo & aquarium',
    accent: '#35e5ca',
    tip: 'Pass giraffes, weave through the jungle and race under the sea.',
    zones: ['Savanna', 'Jungle', 'Aquarium'],
    tour: true,
    smash: 'FEEDING TIME!',
    wall: 'STAY ON THE PATH!',
    // prettier-ignore
    points: [
      [0,0,0],[0,0,-92],[-28,3,-161],[-108,11,-224],[-123,16,-302],
      [-90,18,-366],[-21,17,-384],[43,12,-348],[83,7,-279],[144,3,-254],
      [205,0,-275],[239,0,-330],[253,4,-404],[296,12,-444],[365,16,-441],
      [411,18,-401],[420,19,-320],[398,13,-240],[433,10,-178],[497,6,-132],
      [512,4,-64],[476,0,-16],[404,0,-9],[343,-6,-62],[319,-9,-122],[262,-9,-147],
      [203,-9,-118],[183,-9,-61],[206,-9,6],[199,-8,76],[156,-6,125],
      [91,-3,143],[32,0,113],[1,0,62],
    ],
    hazards: ['tortoise', 'parrot', 'puffer'],
  },
  {
    id: 'candy',
    name: 'Sugar Summit',
    tag: 'Sweet peaks',
    accent: '#ff91cd',
    tip: 'Dodge gumballs, then bounce on jellies to reach the cake castle.',
    zones: ['Lollipop Lawn', 'Cocoa Canyon', 'Frosting Heights'],
    tour: true,
    smash: 'SUGAR CRASH!',
    wall: 'STICKY SITUATION!',
    // prettier-ignore
    points: [
      [0,0,0],[0,0,-98],[32,2,-154],[104,7,-173],[178,12,-144],[244,13,-161],
      [291,10,-228],[328,8,-290],[401,5,-304],[455,3,-269],[468,2,-207],
      [435,0,-152],[375,-4,-108],[359,-8,-49],[393,-7,7],[467,-4,20],
      [541,-1,36],[576,3,90],[558,7,154],[493,12,177],[422,16,141],[351,19,131],
      [296,23,170],[279,28,237],[244,33,289],[177,35,301],[107,34,270],[81,30,213],
      [98,26,151],[156,19,111],[172,18,59],[141,15,19],[88,11,17],[42,7,44],[10,3,39],
    ],
    hazards: ['gumball', 'jelly', 'gumball'],
  },
];

// One source of truth for the lateral patrol, contact radius, horn and replay.
function moving(rate, width, radius, panic, hit, payoff) {
  return { rate, width, radius, panic, hit, payoff };
}
export const tripPatrols = {
  swing: moving(1.73, 7.65, 1.76, 'CLEAR THE SWING!', 'SWING AND A HIT!', 'RIGHT ON THE REBOUND.'),
  kickball: moving(1.58, 9.1, 1.66, 'RECESS SAVE!', 'TAG, YOU’RE IT!', 'NO TAKEBACKS.'),
  frisbee: moving(1.45, 9, 1.62, 'NICE CATCH!', 'FLYING DISC!', 'FETCH!'),
  goose: moving(1.08, 8.5, 1.68, 'HONK BACK!', 'GOOSE ATTACK!', 'THE FLOCK HAD OTHER IDEAS.'),
  alien: moving(
    1.38,
    8.8,
    1.75,
    'TAKE ME TO YOUR LEADER!',
    'CLOSE ENCOUNTER!',
    'THE TRUTH IS OUT THERE.',
  ),
  rover: moving(0.86, 8.5, 1.88, 'ROVER, MOVE OVER!', 'MOON ROCKED!', 'ONE SMALL DENT.'),
  soccer: moving(1.28, 9.1, 1.63, 'SAVED!', 'OWN GOAL!', 'RED CARD.'),
  baseball: moving(1.67, 9.25, 1.65, 'SAFE!', 'STRIKE!', 'YOU’RE OUT.'),
  football: moving(1.18, 9, 1.62, 'INTERCEPTED!', 'FUMBLE!', 'FLAG ON THE PLAY.'),
  tortoise: moving(0.74, 8.9, 1.74, 'SHELL WE DANCE?', 'SHELL SHOCK!', 'SLOW AND STEADY.'),
  parrot: moving(1.52, 9.2, 1.63, 'FLY AWAY!', 'SQUAWK!', 'BIRD STRIKE.'),
  puffer: moving(1.1, 8.75, 1.76, 'BUBBLE POP!', 'PUFFED UP!', 'FISH OUT OF WATER.'),
  gumball: moving(1.38, 9.1, 1.7, 'POP!', 'GUMMED UP!', 'BUBBLE TROUBLE.'),
  jelly: moving(1.15, 8.6, 1.77, 'JELLY WOBBLE!', 'JELLY JUMP!', 'A LITTLE EXTRA SPRING.'),
};

export function tripDefinition(data, seed, layout) {
  const { tour, id, zones, hazards } = data;
  const length = tour ? 2592 : 864;
  const rows = { gift: [], ramp: [], zip: [], stack: [] };
  // Each stretch is a distinct little slalom. Give racers a way around every
  // obstacle, and vary the jump side and crossing time between departments.
  for (let i = 0; i < length / 96; i++) {
    const s = i * 96,
      z = Math.floor(s / 864);
    const lane = (p) => [-7.4, -3.7, 0, 3.7, 7.4][(i * (seed % 2 ? 2 : 3) + seed + z * 2 + p) % 5];
    const mover = tour ? hazards[z] : hazards[i % hazards.length];
    const kind = id === 'candy' && z === 2 && i % 2 ? 'jelly' : mover;
    const slide = data.slides?.some(([a, b]) => s + 60 >= a && s + 60 <= b);
    rows.gift.push(s + 28);
    rows.zip.push([s + 45, lane(1)]);
    if (!slide) rows.stack.push([s + 53, lane(3)]);
    if (!slide && (i + seed) % 3 !== 1 && kind !== 'swing') rows.ramp.push([s + 65, lane(0)]);
    else if (id !== 'moon') rows.zip.push([s + 69, lane(4)]);
    if (slide && id === 'playground') continue;
    (rows[kind] ??= []).push(s + 81 + (((i + seed) % 3) - 1) * 4);
    if (i > 0 && !slide && i % 3 !== 0) {
      rows.stack.push([s + 7, lane(2)]);
      if (i % 3 === 2) rows.stack.push([s + 7, lane(4)]);
    }
  }
  const step = length / 3;
  const signs = [[0, data.name.toUpperCase(), seed % 6]];
  zones.forEach((label, i) => {
    const at = i * step;
    if (tour || i) signs.push([at + (i ? 0 : 114), label.toUpperCase(), (seed + i + 1) % 6]);
  });
  return { ...data, length, grid: 8, edge: 10, signs, obstacles: layout(rows, [-8, -4, 0, 4, 8]) };
}
