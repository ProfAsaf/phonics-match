// Monster Munch's pet: one monster per child that stays between rounds. It starts as an egg that
// hatches after a few right answers, then every right answer is a treat. Before each round the
// child picks what it eats today, and what it eats most shapes how it grows: its colour, then
// horns, a pattern, and at last a tail. Grown up (GROWN treats), it moves into the Monster Castle
// and a new egg arrives. Stars unlock hats and things for its room. Learning milestones (milestones.js)
// open two more menus and lay special eggs (winged, starry, sparkly, rainbow, golden): the monster
// that hatches keeps that trait. Nothing is random but the monster's own looks: its shape and colour
// from its seed, and its surprises (EXTRAS: ears, tufts, whiskers... rolled as it grows, and still
// coming once it lives in the castle, so no two are the same and none stops changing). It eats in
// every game: the monster being raised is each child's buddy, on screen in every round
// (play.js), and a first-try right answer anywhere is a treat (treat()). No DOM here (unit-tested).
import { isOpen } from './milestones.js';

export const MENUS = [
  { id: 'berry', name: 'Berries', emoji: '🍓', foods: ['🍓', '🫐', '🍒', '🍇'], hue: 330, horns: 'bobbles', pattern: 'spots', said: 'berries' },
  { id: 'veg', name: 'Veggies', emoji: '🥕', foods: ['🥕', '🥦', '🌽', '🥒'], hue: 112, horns: 'leaves', pattern: 'stripes', said: 'veggies' },
  { id: 'sweet', name: 'Sweets', emoji: '🧁', foods: ['🧁', '🍩', '🍪', '🍭'], hue: 272, horns: 'swirls', pattern: 'sprinkles', said: 'sweets' },
  { id: 'pizza', name: 'Pizza', emoji: '🍕', foods: ['🍕', '🧀', '🍔', '🌭'], hue: 28, horns: 'spikes', pattern: 'freckles', said: 'pizza' },
  { id: 'fish', name: 'Fish', emoji: '🐟', foods: ['🐟', '🦐', '🍣', '🦑'], hue: 192, horns: 'fins', pattern: 'scales', said: 'fish' },
  { id: 'honey', name: 'Honey', emoji: '🍯', foods: ['🍯', '🥞', '🧇', '🍞'], hue: 40, horns: 'drips', pattern: 'hexes', said: 'honey', mass: true, ms: 'menu-honey' },
  { id: 'icecream', name: 'Ice cream', emoji: '🍦', foods: ['🍦', '🍨', '🍧', '🍫'], hue: 172, horns: 'cones', pattern: 'drizzle', said: 'ice cream', mass: true, ms: 'menu-icecream' },
];
// the menus a child can pick: the first five, and the ones learning opened
export const menusFor = (player) => MENUS.filter((x) => !x.ms || (player && isOpen(player, x.ms)));

// Special eggs, laid by learning milestones: the trait shows on the egg, and the monster keeps it.
export const TRAITS = [
  { id: 'wings', name: 'little wings', egg: 'A winged egg!' },
  { id: 'antennae', name: 'starry antennae', egg: 'A starry egg!' },
  { id: 'sparkle', name: 'sparkles', egg: 'A sparkly egg!' },
  { id: 'rainbow', name: 'a rainbow tummy', egg: 'A rainbow egg!' },
  { id: 'gold', name: 'a golden body', egg: 'A golden egg!' },
];
export const traitOf = (id) => TRAITS.find((t) => t.id === id) || null;
export const menuOf = (id) => MENUS.find((m) => m.id === id) || MENUS[0];

export const HATCH = 3; // right answers to hatch the egg
export const STAGES = [ // by treats eaten since hatching
  { id: 'baby', from: 0, scale: 0.62, name: 'baby' },
  { id: 'kid', from: 15, scale: 0.76, name: 'little monster' },
  { id: 'big', from: 40, scale: 0.89, name: 'big monster' },
  { id: 'grown', from: 80, scale: 1, name: 'grown-up monster' },
];
export const GROWN = STAGES[3].from;

// Surprises: features of its own, picked at random as it grows. One comes when it hatches, one at
// each new stage, and once it's grown one every EXTRA_EVERY treats. In the Monster Castle it keeps
// growing: one for every CASTLE_EVERY treats its child gives the monster they're raising. What it
// eats tips the odds (likes). One it already has comes back bigger, or more of it (up to lv 3);
// once it has EXTRA_MAX kinds, all as big as they get, its colours shift a little instead. Each is
// kept on the monster as { id, v (which kind), lv, at (treats eaten then) }, so it never changes
// by itself. said(v): "Your monster got ..."; up(v): "Your monster's ..." (bigger).
export const EXTRA_EVERY = 20, CASTLE_EVERY = 40, EXTRA_MAX = 8, EXTRA_LV = 3;
export const EXTRAS = [
  { id: 'ears', kinds: ['pointy', 'round', 'floppy', 'bat'], said: (v) => `${v} ears`, up: () => 'ears got bigger', likes: ['berry', 'pizza'] },
  { id: 'tuft', kinds: ['curly', 'spiky', 'leafy'], said: (v) => `a ${v} tuft of hair`, up: () => 'hair got taller', likes: ['veg', 'sweet'] },
  { id: 'brows', kinds: ['bushy', 'swoopy'], said: (v) => `${v} eyebrows`, up: () => 'eyebrows got bushier', likes: ['pizza', 'honey'] },
  { id: 'lashes', kinds: ['long'], said: () => 'long eyelashes', up: () => 'eyelashes got longer', likes: ['berry', 'icecream'] },
  { id: 'cheeks', kinds: ['star', 'heart'], said: (v) => `${v} cheeks`, up: () => 'cheeks got rosier', likes: ['berry', 'sweet'] },
  { id: 'teeth', kinds: ['tusks', 'buck'], said: (v) => (v === 'tusks' ? 'little tusks' : 'a big front tooth'), up: (v) => (v === 'tusks' ? 'tusks got bigger' : 'front tooth got bigger'), likes: ['pizza', 'veg'] },
  { id: 'whiskers', kinds: ['long'], said: () => 'whiskers', up: () => 'whiskers got longer', likes: ['fish'] },
  { id: 'belly', kinds: ['heart', 'star', 'button'], said: (v) => (v === 'button' ? 'a belly button' : `a ${v} on its tummy`), up: (v) => (v === 'button' ? 'belly button got bigger' : `tummy ${v} got bigger`), likes: ['honey', 'sweet'] },
  { id: 'claws', kinds: ['tiny'], said: () => 'tiny claws', up: () => 'claws got bigger', likes: ['fish', 'pizza'] },
  { id: 'stalk', kinds: ['eye'], said: () => 'an extra eye on a stalk', up: () => 'eye stalk got taller', likes: ['veg', 'fish'] },
  { id: 'crest', kinds: ['spikes', 'frill'], said: (v) => (v === 'spikes' ? 'spikes on its back' : 'a frilly crest'), up: (v) => (v === 'spikes' ? 'spikes got bigger' : 'crest got bigger'), likes: ['fish', 'pizza'] },
  { id: 'tail2', kinds: ['puff', 'curly', 'long'], said: (v) => (v === 'puff' ? 'a puffy little tail' : `a ${v} tail`), up: () => 'tail got bigger', likes: ['honey', 'veg'] },
  { id: 'wings', kinds: ['tiny'], said: () => 'teeny wings', up: () => 'wings got bigger', likes: ['icecream', 'sweet'], not: (m) => m.trait === 'wings' },
  { id: 'nose', kinds: ['round', 'snout'], said: (v) => (v === 'round' ? 'a big round nose' : 'a piggy snout'), up: (v) => (v === 'round' ? 'nose got bigger' : 'snout got bigger'), likes: ['pizza', 'honey'] },
  { id: 'stache', kinds: ['curly'], said: () => 'a curly mustache', up: () => 'mustache got curlier', likes: ['pizza', 'honey'] },
  { id: 'glow', kinds: ['dots'], said: () => 'glowing spots', up: () => 'glowing spots got brighter', likes: ['icecream', 'fish'] },
  { id: 'fuzz', kinds: ['fuzzy'], said: () => 'fuzzy fur', up: () => 'fur got fuzzier', likes: ['honey', 'sweet'] },
  { id: 'feet', kinds: ['big', 'stripy'], said: (v) => `${v} feet`, up: () => 'feet got bigger', likes: ['veg'] },
];
export const extraOf = (id) => EXTRAS.find((e) => e.id === id) || null;
// "Your monster got bat ears!" / "Your monster's ears got bigger!" / its colours shifting
export function extraLine(x) {
  if (!x) return '';
  if (x.id === 'colour') return "Your monster's colours changed a little!";
  const e = extraOf(x.id);
  if (!e) return '';
  return x.lv > 1 ? `Your monster's ${e.up(x.v)}!` : `Your monster got ${e.said(x.v)}!`;
}
// One surprise for monster m (rand: the random numbers to use). Returns it: { id, v, lv, at }.
export function rollExtra(m, rand = Math.random) {
  const ex = (m.extras ||= []);
  const top = favourites(m)[0]?.id;
  const have = new Map(ex.map((x) => [x.id, x]));
  const opts = [];
  for (const e of EXTRAS) {
    const h = have.get(e.id);
    if (h ? h.lv >= EXTRA_LV : have.size >= EXTRA_MAX || e.not?.(m)) continue;
    opts.push([e, (h ? 0.6 : 1.4) * (top && e.likes.includes(top) ? 2.5 : 1)]);
  }
  if (!opts.length) { // everything it can have, as big as it gets: its colours shift a little
    const shift = Math.round((rand() < 0.5 ? -1 : 1) * (14 + rand() * 16));
    m.hueShift = ((m.hueShift || 0) + shift) % 360;
    return { id: 'colour', v: shift, lv: 1, at: m.fed || 0 };
  }
  let t = rand() * opts.reduce((sum, o) => sum + o[1], 0), pick = opts[opts.length - 1][0];
  for (const [e, w] of opts) { t -= w; if (t < 0) { pick = e; break; } }
  const h = have.get(pick.id);
  if (h) { h.lv++; h.at = m.fed || 0; return { ...h }; }
  const x = { id: pick.id, v: pick.kinds[Math.floor(rand() * pick.kinds.length)], lv: 1, at: m.fed || 0 };
  ex.push(x);
  return { ...x };
}

export const NAMES = ['Bloop', 'Munchy', 'Zuzu', 'Fizz', 'Pip', 'Bobo', 'Wiggles', 'Nugget', 'Tofu', 'Mochi', 'Pickle', 'Bean', 'Noodle', 'Sprout', 'Ziggy', 'Gumdrop', 'Puddle', 'Waffles', 'Biscuit', 'Doodle', 'Pebble', 'Fuzzy', 'Momo', 'Kiki', 'Lulu', 'Goober', 'Dumpling', 'Blinky', 'Squish', 'Pudding', 'Taffy', 'Bubbles', 'Snorkel', 'Muffin', 'Zippy', 'Gizmo'];

// Unlocked by total stars (from every game). kind 'hat' is worn; 'room' sits in its room.
export const UNLOCKS = [
  { id: 'bow', kind: 'hat', emoji: '🎀', name: 'a bow', stars: 15 },
  { id: 'plant', kind: 'room', emoji: '🪴', name: 'a plant', stars: 25 },
  { id: 'tophat', kind: 'hat', emoji: '🎩', name: 'a top hat', stars: 40 },
  { id: 'picture', kind: 'room', emoji: '🖼️', name: 'a picture', stars: 60 },
  { id: 'crown', kind: 'hat', emoji: '👑', name: 'a crown', stars: 90 },
  { id: 'teddy', kind: 'room', emoji: '🧸', name: 'a teddy bear', stars: 110 },
  { id: 'cap', kind: 'hat', emoji: '🧢', name: 'a cap', stars: 140 },
  { id: 'clock', kind: 'room', emoji: '⏰', name: 'a clock', stars: 170 },
  { id: 'grad', kind: 'hat', emoji: '🎓', name: 'a smart hat', stars: 200 },
  { id: 'ball', kind: 'room', emoji: '⚽', name: 'a ball', stars: 230 },
  { id: 'flower', kind: 'hat', emoji: '🌸', name: 'a flower', stars: 260 },
  { id: 'balloons', kind: 'room', emoji: '🎈', name: 'balloons', stars: 300 },
  { id: 'sunhat', kind: 'hat', emoji: '👒', name: 'a sun hat', stars: 330 },
  { id: 'mushroom', kind: 'hat', emoji: '🍄', name: 'a mushroom hat', stars: 380 },
  { id: 'rainbow', kind: 'room', emoji: '🌈', name: 'a rainbow', stars: 460 },
  { id: 'disco', kind: 'room', emoji: '🪩', name: 'a disco ball', stars: 550 },
  { id: 'kite', kind: 'room', emoji: '🪁', name: 'a kite', stars: 650 },
  { id: 'starhat', kind: 'hat', emoji: '🌟', name: 'a star', stars: 720 },
  { id: 'couch', kind: 'room', emoji: '🛋️', name: 'a comfy couch', stars: 800 },
  { id: 'headphones', kind: 'hat', emoji: '🎧', name: 'headphones', stars: 900 },
  { id: 'piano', kind: 'room', emoji: '🎹', name: 'a piano', stars: 1000 },
  { id: 'cherries', kind: 'hat', emoji: '🍒', name: 'cherries', stars: 1120 },
  { id: 'slide', kind: 'room', emoji: '🛝', name: 'a slide', stars: 1250 },
  { id: 'balloonhat', kind: 'hat', emoji: '🎈', name: 'a balloon', stars: 1400 },
  { id: 'tent', kind: 'room', emoji: '🎪', name: 'a circus tent', stars: 1550 },
  { id: 'feather', kind: 'hat', emoji: '🪶', name: 'a feather', stars: 1700 },
  { id: 'fountain', kind: 'room', emoji: '⛲', name: 'a fountain', stars: 1850 },
  { id: 'rocketpet', kind: 'room', emoji: '🚀', name: 'a toy rocket', stars: 2000 },
  // team prizes only (team.js)
  { id: 'heartbow', kind: 'hat', emoji: '💝', name: 'a heart bow', stars: Infinity, team: true },
  { id: 'teamtrophy', kind: 'room', emoji: '🏆', name: 'a team trophy', stars: Infinity, team: true },
];
export const unlocked = (stars) => UNLOCKS.filter((u) => !u.team && (stars || 0) >= u.stars);
// what a child can use: by stars, and the team prizes they won
export const unlockedFor = (player) => [...unlocked(player?.stars), ...UNLOCKS.filter((u) => u.team && player?.pet?.teamItems?.includes(u.id))];

// a small seeded random generator, so a monster always looks the same
export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

export function newEgg(now = Date.now(), seed = Math.floor(Math.random() * 2 ** 31), trait = null) {
  return { id: 'm' + now.toString(36) + (seed % 1296).toString(36), seed, name: null, warm: 0, fed: 0, diet: {}, started: now, born: null, hat: null, trait };
}
export function loadPet(player) {
  const p = (player.pet ||= {});
  p.family ||= [];
  p.seen ||= [];
  p.teamItems ||= [];
  p.eggs ||= []; // special eggs waiting (milestones.js)
  p.treats ||= 0; // every treat any of its monsters ate (the castle keeps growing by these)
  if (!p.cur) p.cur = newEgg(Date.now(), undefined, p.eggs.shift() || null);
  // monsters raised before surprises came (v26) get what they would have had by now, picked from
  // their own seed so every device of the family picks the same
  for (const m of [p.cur, ...p.family]) {
    if (m.extras || isEgg(m)) continue;
    m.extras = [];
    const n = 1 + STAGES.slice(1).filter((st) => (m.fed || 0) >= st.from).length, r = rng((m.seed ^ 0x5eed5) >>> 0);
    for (let k = 0; k < n; k++) rollExtra(m, r);
  }
  for (const m of p.family) m.castleFrom ??= p.treats;
  mendFamily(p);
  return p;
}

// Two devices that hadn't synced can each change the same castle monster, or each move the same
// grown monster into the castle; family sync then brings back both copies. Put each back together:
// the copy with more surprises, plus any surprise only the other got, and a monster that's in the
// castle isn't still being raised (a new egg comes). The same on every device, whichever copy came first.
function mendFamily(p) {
  const weight = (m) => [m.castleRolls || 0, (m.extras || []).reduce((s, x) => s + (x.lv || 1), 0) + (m.hueShift ? 1 : 0), JSON.stringify(m)];
  const more = (a, b) => { const x = weight(a), y = weight(b); return x[0] !== y[0] ? x[0] > y[0] : x[1] !== y[1] ? x[1] > y[1] : x[2] > y[2]; };
  const seen = new Map(), out = [];
  for (const m of p.family) {
    const k = m.id || `s${m.seed}`, at = seen.get(k);
    if (at === undefined) { seen.set(k, out.length); out.push(m); continue; }
    const keep = more(out[at], m) ? out[at] : m, other = keep === out[at] ? m : out[at];
    const ids = new Set((keep.extras ||= []).map((x) => x.id));
    let added = 0;
    for (const x of other.extras || []) if (!ids.has(x.id)) { keep.extras.push({ ...x }); ids.add(x.id); added++; }
    keep.castleRolls = Math.max(keep.castleRolls || 0, other.castleRolls || 0) + added;
    keep.hueShift ||= other.hueShift;
    keep.newEx ||= other.newEx;
    if (!keep.hueShift) delete keep.hueShift;
    if (!keep.newEx) delete keep.newEx;
    out[at] = keep;
  }
  if (out.length !== p.family.length) p.family = out;
  if (p.family.some((m) => m.id && m.id === p.cur.id)) p.cur = newEgg(Date.now(), undefined, p.eggs.shift() || null);
}

export const isEgg = (m) => !m.born;
export function stageOf(m) {
  if (isEgg(m)) return { id: 'egg', from: 0, scale: 0.62, name: 'egg' };
  let s = STAGES[0];
  for (const x of STAGES) if (m.fed >= x.from) s = x;
  return s;
}
export const isGrown = (m) => !isEgg(m) && m.fed >= GROWN;

// What it has eaten most, then second most (menu objects), counting only treats eaten.
export function favourites(m) {
  const d = Object.entries(m.diet || {}).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1] || MENUS.findIndex((x) => x.id === a[0]) - MENUS.findIndex((x) => x.id === b[0]));
  return d.map(([id, n]) => ({ ...menuOf(id), n }));
}

// One right answer. Returns what happened, for the screen to show: { warmed, hatched } for an egg,
// { ate, grew: stage or null, grown } for a monster, with extra: the surprise it got, if any.
export function feed(m, menuId, now = Date.now(), rand = Math.random) {
  if (isEgg(m)) {
    m.warm = (m.warm || 0) + 1;
    if (m.warm >= HATCH) { m.born = now; m.extras = []; return { warmed: true, hatched: true, extra: rollExtra(m, rand) }; }
    return { warmed: true, hatched: false };
  }
  const before = stageOf(m).id;
  m.fed++;
  m.diet[menuId] = (m.diet[menuId] || 0) + 1;
  const after = stageOf(m), grew = after.id !== before ? after : null;
  const extra = grew || (after.id === 'grown' && (m.fed - GROWN) % EXTRA_EVERY === 0) ? rollExtra(m, rand) : null;
  return { ate: menuId, grew, grown: after.id === 'grown' && before !== 'grown', extra };
}

// A treat for the monster a child is raising, from any game: what it eats today (Monster Munch's
// menu, or a bite of something it can have if none is picked yet). Counted for the castle too.
export function treat(player, now = Date.now(), rand = Math.random) {
  const pet = loadPet(player);
  pet.treats++;
  const open = menusFor(player);
  const menu = open.some((x) => x.id === pet.menu) ? pet.menu : open[Math.floor(rand() * open.length)].id;
  return feed(pet.cur, menu, now, rand);
}

// Monsters in the castle keep growing as their child plays: a surprise for every CASTLE_EVERY treats
// since they moved in, rolled when the child is next home (two at most each time; after a long
// while away the rest are let go). Returns [{ m, extra }].
export function castleGrow(pet, rand = Math.random) {
  const out = [];
  for (const m of pet.family || []) {
    const due = Math.floor(((pet.treats || 0) - (m.castleFrom ?? pet.treats ?? 0)) / CASTLE_EVERY) - (m.castleRolls || 0);
    if (due <= 0) continue;
    m.castleRolls = (m.castleRolls || 0) + due;
    for (let k = 0; k < Math.min(2, due); k++) out.push({ m, extra: rollExtra(m, rand) });
  }
  return out;
}

// A grown monster moves into the Monster Castle; a new egg takes its place.
export function moveOut(pet, now = Date.now()) {
  const m = pet.cur;
  pet.family.push({ ...m, grownAt: now, castleFrom: pet.treats || 0 });
  pet.cur = newEgg(now, undefined, pet.eggs?.shift() || null);
  return m;
}

// Hats and room things that stars unlocked since the child last saw them (shown once, in the gift box;
// the menus come from learning milestones, shown there too).
export function newUnlocks(pet, stars) {
  return unlocked(stars).filter((u) => !pet.seen.includes(u.id));
}
export function markSeen(pet, items) { for (const u of items) if (!pet.seen.includes(u.id)) pet.seen.push(u.id); }

const mixHue = (a, b, w) => { // the shorter way round the colour wheel
  const d = ((b - a + 540) % 360) - 180;
  return (a + d * w + 360) % 360;
};

// How the monster looks, from its seed, age and diet.
export function lookOf(m) {
  const r = rng(m.seed);
  const shape = Math.floor(r() * 4); // 0 gumdrop, 1 round, 2 tall, 3 wide
  const eyes = [2, 2, 1, 3, 2, 3][Math.floor(r() * 6)];
  const baseHue = Math.floor(r() * 360);
  const st = stageOf(m);
  const fav = favourites(m);
  const total = fav.reduce((s, f) => s + f.n, 0);
  const top = fav[0] || null, second = fav[1] || top;
  // the colour drifts from its egg colour toward its favourite food's, as it eats
  const w = top ? Math.min(1, total / 12) * (0.45 + 0.55 * (top.n / total)) : 0;
  const hue = top ? mixHue(baseHue, top.hue, w) : baseHue;
  const grow = Math.min(1, (m.fed || 0) / GROWN);
  const look = {
    stage: st.id, scale: st.scale, shape, eyes, seed: m.seed,
    hue: Math.round(hue), sat: Math.round(48 + 26 * grow), light: Math.round(70 - 8 * grow),
    horns: null, pattern: null, tail: null, fangs: false, hat: m.hat || null, baseHue, trait: m.trait || null,
    ex: {}, // its surprises by id: { v, lv } (the first of an id, if two devices each rolled one)
  };
  for (const x of m.extras || []) if (!look.ex[x.id] && x.id !== 'colour') look.ex[x.id] = { v: x.v, lv: Math.max(1, Math.min(EXTRA_LV, x.lv || 1)) };
  if (m.hueShift) look.hue = Math.round((look.hue + m.hueShift + 720) % 360);
  if (m.trait === 'gold') Object.assign(look, { hue: 44, sat: 86, light: 60 }); // gold whatever it eats
  if (st.id === 'kid' || st.id === 'big' || st.id === 'grown') look.horns = top?.horns || 'bobbles';
  if (st.id === 'big' || st.id === 'grown') look.pattern = second?.pattern || top?.pattern || 'spots';
  if (st.id === 'grown') look.tail = top?.id || 'berry';
  if (top?.id === 'pizza' && st.id !== 'baby') look.fangs = true;
  look.patternHue = second ? second.hue : look.hue;
  return look;
}

// "Bloop ate lots of veggies, so it grew leafy horns!"
export function growthLine(m, stage) {
  const top = favourites(m)[0];
  const name = m.name || 'Your monster';
  const food = top ? top.said : 'treats';
  if (stage.id === 'kid') return `${name} grew horns from all ${top?.mass || top?.id === 'pizza' ? 'that' : 'those'} ${food}!`;
  if (stage.id === 'big') { const f = favourites(m); const p = (f[1] || f[0]); return `${name} got ${({ spots: 'spots', stripes: 'stripes', sprinkles: 'sprinkles', freckles: 'freckles', scales: 'scales', hexes: 'honeycomb shapes', drizzle: 'swirly drizzles' })[p?.pattern] || 'a pattern'} from the ${p ? p.said : food}!`; }
  if (stage.id === 'grown') return `${name} is all grown up, with a tail from the ${food}!`;
  return `${name} is growing!`;
}
