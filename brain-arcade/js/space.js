// Rocket Ride's trip: each child's rocket flies from stop to stop across a star map that is saved
// between rounds. Every right answer is a unit of fuel; a stop is reached after `dist` units, and
// an alien friend there joins the child's album. The real solar system first (each with a true,
// simple fact), then pretend planets, then a second real map (deep space: more moons, a comet,
// stars, a nebula, a galaxy). After that the pretend planets loop, with new friends each time round.
// The steering between questions gets harder or easier with how the child flies (pilot, 0 to 1; what
// a flight is like: flights.js). The crystals caught while steering (dust) buy rocket parts in the
// garage. No DOM here.

export const STOPS = [
  { id: 'moon', name: 'the Moon', short: 'Moon', dist: 6, hue: 275, fact: 'The Moon has no wind or rain, so footprints there could last for millions of years.' },
  { id: 'mars', name: 'Mars', dist: 8, hue: 150, fact: 'Mars looks red because its dust is full of rust.' },
  { id: 'ceres', name: 'Ceres', dist: 8, hue: 40, fact: 'Ceres is the biggest rock in the asteroid belt. It is a dwarf planet.' },
  { id: 'jupiter', name: 'Jupiter', dist: 9, hue: 190, fact: 'Jupiter is so big that more than a thousand Earths could fit inside it.' },
  { id: 'europa', name: 'Europa', dist: 7, hue: 320, fact: 'Europa is one of Jupiter\'s moons. Scientists think it has an ocean under its ice.' },
  { id: 'saturn', name: 'Saturn', dist: 9, hue: 260, fact: 'Saturn\'s rings are made of chunks of ice and rock.' },
  { id: 'titan', name: 'Titan', dist: 7, hue: 120, fact: 'It rains on Titan, Saturn\'s biggest moon, but the rain is not water.' },
  { id: 'uranus', name: 'Uranus', dist: 10, hue: 20, fact: 'Uranus spins on its side, like a ball rolling around the Sun.' },
  { id: 'neptune', name: 'Neptune', dist: 10, hue: 55, fact: 'Neptune has the fastest winds of any planet.' },
  { id: 'pluto', name: 'Pluto', dist: 10, hue: 200, fact: 'Pluto has a giant heart shape on it, made of ice.' },
  { id: 'comet', name: 'a comet', short: 'Comet', dist: 9, hue: 300, fact: 'A comet is a big ball of ice and dust. Its tail always points away from the Sun.' },
  { id: 'proxima', name: 'Proxima Centauri', short: 'Proxima', dist: 12, hue: 180, fact: 'Proxima Centauri is the closest star to our Sun. Its light takes more than four years to reach us.' },
  // pretend planets from here on (the map marks them as pretend)
  { id: 'candy', name: 'Candy Planet', dist: 9, hue: 160, pretend: true, fact: 'On this pretend planet, the hills are made of candy!' },
  { id: 'jelly', name: 'Jelly Planet', dist: 9, hue: 330, pretend: true, fact: 'On this pretend planet, the ground wobbles like jelly!' },
  { id: 'dino', name: 'Dino Planet', dist: 10, hue: 280, pretend: true, fact: 'On this pretend planet, dinosaurs never went away!' },
  { id: 'crystal', name: 'Crystal Planet', dist: 10, hue: 100, pretend: true, fact: 'On this pretend planet, everything sparkles like a jewel!' },
  { id: 'bubble', name: 'Bubble Planet', dist: 10, hue: 30, pretend: true, fact: 'On this pretend planet, you float around inside bubbles!' },
  { id: 'robot', name: 'Robot Planet', dist: 10, hue: 340, pretend: true, fact: 'On this pretend planet, robots bake cookies all day!' },
  { id: 'rainbow', name: 'Rainbow Planet', dist: 11, hue: 210, pretend: true, fact: 'On this pretend planet, it rains every color of the rainbow!' },
  { id: 'music', name: 'Music Planet', dist: 11, hue: 50, pretend: true, fact: 'On this pretend planet, the rocks sing songs!' },
  // the second real map: deep space
  { id: 'mercury', name: 'Mercury', dist: 9, hue: 30, deep: true, fact: 'Mercury is the closest planet to the Sun. A year there lasts only 88 days.' },
  { id: 'venus', name: 'Venus', dist: 9, hue: 45, deep: true, fact: 'Venus is the hottest planet. Its thick clouds trap the heat like a blanket.' },
  { id: 'phobos', name: 'Phobos', dist: 8, hue: 20, deep: true, fact: 'Phobos is one of the two little moons of Mars. It is shaped like a lumpy potato.' },
  { id: 'io', name: 'Io', dist: 9, hue: 55, deep: true, fact: 'Io is a moon of Jupiter with hundreds of volcanoes.' },
  { id: 'ganymede', name: 'Ganymede', dist: 10, hue: 200, deep: true, fact: 'Ganymede is the biggest moon in our solar system. It is even bigger than the planet Mercury.' },
  { id: 'callisto', name: 'Callisto', dist: 9, hue: 260, deep: true, fact: 'Callisto, a moon of Jupiter, is covered in craters from rocks that crashed into it long ago.' },
  { id: 'enceladus', name: 'Enceladus', dist: 10, hue: 190, deep: true, fact: 'Enceladus is a moon of Saturn that sprays fountains of icy water into space.' },
  { id: 'miranda', name: 'Miranda', dist: 10, hue: 280, deep: true, fact: 'Miranda, a moon of Uranus, has one of the tallest cliffs in the solar system.' },
  { id: 'triton', name: 'Triton', dist: 10, hue: 330, deep: true, fact: 'Triton is the biggest moon of Neptune. It goes around Neptune backwards!' },
  { id: 'charon', name: 'Charon', dist: 10, hue: 15, deep: true, fact: 'Charon is the biggest moon of Pluto. It is about half as wide as Pluto.' },
  { id: 'halley', name: "Halley's Comet", short: 'Halley', dist: 11, hue: 300, deep: true, fact: "Halley's Comet comes back near Earth about every 76 years." },
  { id: 'polaris', name: 'Polaris', dist: 11, hue: 60, deep: true, fact: 'Polaris is the North Star. It stays in almost the same spot in the sky all night.' },
  { id: 'sirius', name: 'Sirius', dist: 11, hue: 210, deep: true, fact: 'Sirius is the brightest star in our night sky.' },
  { id: 'betelgeuse', name: 'Betelgeuse', dist: 12, hue: 10, deep: true, fact: 'Betelgeuse is a giant red star. More than a million Suns could fit inside it.' },
  { id: 'orion', name: 'the Orion Nebula', short: 'Orion Nebula', dist: 12, hue: 320, deep: true, fact: 'The Orion Nebula is a giant cloud of gas and dust where new stars are being born.' },
  { id: 'andromeda', name: 'the Andromeda Galaxy', short: 'Andromeda', dist: 13, hue: 240, deep: true, fact: 'The Andromeda Galaxy is the closest big galaxy to our Milky Way. It has billions and billions of stars.' },
];
export const PRETEND = STOPS.findIndex((s) => s.pretend);
export const DEEP = STOPS.findIndex((s) => s.deep);
export const stopAt = (i) => STOPS[Math.min(i, STOPS.length - 1)];

const NAMES = ['Zib', 'Blip', 'Quix', 'Zorp', 'Nibbit', 'Pim', 'Tiko', 'Glorp', 'Yuzu', 'Wibble', 'Fizzle', 'Bop', 'Zuzu', 'Plink', 'Mipo', 'Gleep', 'Vex', 'Lumo', 'Kip', 'Zabby', 'Nox', 'Twee', 'Oobi', 'Ziggle'];

// a small seeded random generator, so a friend always looks the same
export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
const hash = (str) => { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

// The friend living at a stop (a new one each time the trip comes round again).
export function friendAt(stopIndex, lap = 1) {
  const stop = stopAt(stopIndex);
  const seed = hash(`${stop.id}:${lap}`);
  // a different name at every stop (7 and the 24 names share no factor, so a lap uses each once)
  return { stop: stop.id, lap, seed, name: NAMES[(stopIndex * 7 + (lap - 1) * 5) % NAMES.length], hue: (stop.hue + (lap - 1) * 47) % 360 };
}

export function loadTrip(player) {
  const t = (player.trip ||= {});
  t.leg ??= 0; // the stop the rocket is flying to
  t.fuel ??= 0; // units of fuel toward it
  t.lap ??= 1; // times round the pretend planets (+1 each loop)
  t.friends ||= [];
  t.dust ??= 0; // crystals caught, ever (stars until v55)
  t.pilot ??= (player.grade ?? 1) < 0 ? 0 : 0.3;
  t.flights ??= 0;
  t.spent ??= 0; // crystals spent in the garage
  t.knows ||= {}; // how often each kind of flight has been flown (its name is shown the first times)
  t.parts = { paint: 'red', fins: 'classic', flame: 'orange', window: 'round', ...t.parts };
  t.owned ||= ['paint:red', 'fins:classic', 'flame:orange', 'window:round'];
  t.spent = Math.min(t.spent, t.owned.reduce((sum, k) => sum + priceOf(k), 0)); // (a part bought on two devices before they synced is paid for once)
  return t;
}
export const target = (t) => stopAt(t.leg);
export const from = (t) => (t.leg === 0 ? null : t.prev != null ? stopAt(t.prev) : t.leg === PRETEND && t.lap > 1 ? STOPS[DEEP - 1] : stopAt(t.leg - 1));

// One unit of fuel. Returns { arrived: stop, friend } when it reaches the stop, else {}.
export function addFuel(t, now = Date.now()) {
  t.fuel++;
  const stop = target(t);
  if (t.fuel < stop.dist) return {};
  const friend = { ...friendAt(t.leg, t.lap), at: now };
  t.friends.push(friend);
  t.fuel = 0;
  t.prev = t.leg;
  t.leg++;
  // after the pretend planets comes deep space, once (when learning has opened it: deepOpen false keeps
  // the rocket going round the pretend planets); then the pretend planets go round again
  if (t.leg === DEEP && (t.deep || t.deepOpen === false)) { t.leg = PRETEND; t.lap++; }
  else if (t.leg >= STOPS.length) { t.deep = true; t.leg = PRETEND; t.lap++; }
  return { arrived: stop, friend };
}

// ---- the garage: rocket parts bought with crystals (never lost once bought)
export const PARTS = {
  paint: [{ id: 'team', name: 'Team colors', cost: 0, c: '#20c997', team: true }, { id: 'red', name: 'Red', cost: 0, c: '#fa5252' }, { id: 'blue', name: 'Blue', cost: 40, c: '#339af0' }, { id: 'green', name: 'Green', cost: 60, c: '#40c057' }, { id: 'purple', name: 'Purple', cost: 90, c: '#845ef7' }, { id: 'pink', name: 'Pink', cost: 120, c: '#f06595' }, { id: 'gold', name: 'Gold', cost: 300, c: '#fab005' }, { id: 'rainbow', name: 'Rainbow', cost: 500, c: '#fa5252', rainbow: true }],
  fins: [{ id: 'classic', name: 'Classic fins', cost: 0 }, { id: 'swept', name: 'Speedy fins', cost: 80 }, { id: 'stars', name: 'Star fins', cost: 150 }, { id: 'wings', name: 'Big wings', cost: 250 }],
  flame: [{ id: 'sparkle', name: 'Sparkle flame', cost: 0, c: ['#ffd43b', '#ffffff'], team: true }, { id: 'orange', name: 'Orange flame', cost: 0, c: ['#ff922b', '#fff3bf'] }, { id: 'blue', name: 'Blue flame', cost: 100, c: ['#4dabf7', '#e7f5ff'] }, { id: 'green', name: 'Green flame', cost: 160, c: ['#51cf66', '#ebfbee'] }, { id: 'rainbow', name: 'Rainbow flame', cost: 400, c: ['#fa5252', '#ffd43b'], rainbow: true }],
  window: [{ id: 'round', name: 'Round window', cost: 0 }, { id: 'star', name: 'Star window', cost: 120 }, { id: 'heart', name: 'Heart window', cost: 120 }, { id: 'pilot', name: 'Alien pilot', cost: 220 }],
};
export const PART_KINDS = [['paint', '🎨', 'Paint'], ['fins', '🪽', 'Fins'], ['flame', '🔥', 'Flame'], ['window', '🪟', 'Window']];
const priceOf = (key) => { const [kind, id] = key.split(':'); return PARTS[kind]?.find((p) => p.id === id)?.cost || 0; };
// the crystals left to spend: the one number the child sees, in the flight and in the garage
export const wallet = (t) => Math.max(0, (t.dust || 0) - (t.spent || 0));
export const owns = (t, kind, id) => t.owned.includes(`${kind}:${id}`);
// Buy (if it can be afforded) or just put on (if already owned). Returns true when it is on the rocket.
export function usePart(t, kind, id) {
  const p = PARTS[kind]?.find((x) => x.id === id);
  if (!p) return false;
  if (!owns(t, kind, id)) {
    if (p.team || wallet(t) < p.cost) return false; // team parts come only as team prizes
    t.spent += p.cost;
    t.owned.push(`${kind}:${id}`);
  }
  t.parts[kind] = id;
  return true;
}
// Something new the child can afford (for a dot on the garage button)? kind: of that kind only
export const canBuy = (t, only = null) => Object.entries(PARTS).some(([kind, list]) => (!only || kind === only) && list.some((p) => !p.team && !owns(t, kind, p.id) && p.cost <= wallet(t)));

// After each flight: steer well (no bumps, most stars) and the next flight gets harder; bump
// into rocks and it gets easier.
export function pilotAfter(t, { stars, of, bumps }) {
  t.flights++;
  if (bumps === 0 && of > 0 && stars / of >= 0.7) t.pilot = Math.min(1, t.pilot + 0.08);
  else if (bumps >= 2) t.pilot = Math.max(0, t.pilot - 0.12);
  else if (bumps === 1) t.pilot = Math.max(0, t.pilot - 0.03);
  return t.pilot;
}

// How hard a flight is, from the pilot level: how fast things come, and how many rocks there are to
// dodge (flights.js lays them out). A flight is 4 seconds, a short break between questions.
export const FLIGHT_SECS = 4;
export function flightPlan(pilot, { secs = FLIGHT_SECS, small = false } = {}) {
  return {
    secs, pilot,
    speed: ((small ? 0.22 : 0.3) + 0.22 * pilot) * 1.25, // screen heights per second
    rocks: Math.round(((small ? 0.5 : 1.5) + pilot * 4.5) * 0.8),
  };
}
