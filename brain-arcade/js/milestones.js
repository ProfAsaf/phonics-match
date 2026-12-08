// Learning opens new play (the designer's review, 2026-12-07: "let learning open new play ... spread
// over months", and the educator's: "unlocks tied to finished stories and solid facts", "no random rare
// drops"). Everything a child learns counts toward the next milestone:
// - a fact that turns solid on the growth page (a letter, a sound, 7 × 8, a word read or spelled): 1
// - a story, passage or Read to me story read for the first time: 1, and a Read to me story read all
//   three times: 1 more
// - a real book read with a grown-up (📚 on the results card): 3
// - a skill mastered (shown in the child's own answers): 5
// Each milestone opens the next thing on the list below: chess puzzles, new animals to play in chess,
// the deep-space map in Rocket Ride, new food for the monster, and special eggs. Past the list, each
// milestone brings another special egg. Nothing here is random. No DOM here.
import { growthSummary } from './growth.js';
import { DEEP } from './space.js';

// The things learned for each milestone (relative to where the child started: see loadMs), then one
// every 50 more. At three or four things a day, the list lasts about three months.
export const AT = [6, 15, 26, 40, 56, 75, 98, 125, 155, 190, 230, 275];
export const thresholdAt = (k) => (k < AT.length ? AT[k] : AT[AT.length - 1] + 50 * (k - AT.length + 1));

// In order. say: spoken when shown (recorded; no names). trait: a special egg (monster-pet.js TRAITS).
export const UNLOCKS = [
  { id: 'chess-puzzles', game: 'chess', icon: '🧩', title: 'Chess puzzles!', text: 'Find the checkmate in one move. In Chess, pick 🧩 Puzzles.', say: 'You unlocked chess puzzles! Find the checkmate in one move.' },
  { id: 'menu-honey', game: 'monster', icon: '🍯', title: 'Honey for your monster!', text: 'A new menu in Monster Munch. Monsters that eat honey grow drippy horns.', say: 'You unlocked honey for your monster!' },
  { id: 'space-deep', game: 'rocket', icon: '🌌', title: 'The deep space map!', text: 'After the pretend planets, your rocket flies on to moons, comets, stars and a galaxy.', say: 'You unlocked the deep space map! Your rocket can fly to the stars.' },
  { id: 'egg-wings', game: 'monster', icon: '🪽', title: 'A winged egg!', text: 'Your next monster egg has little wings.', say: 'You unlocked a winged egg! Your next monster will have little wings.', trait: 'wings' },
  { id: 'chess-monkey', game: 'chess', icon: '🐵', title: 'Monkey wants to play chess!', text: 'A new animal in Chess. Monkey plays a bit better than Turtle.', say: 'Monkey wants to play chess with you!' },
  { id: 'menu-icecream', game: 'monster', icon: '🍦', title: 'Ice cream for your monster!', text: 'A new menu in Monster Munch. Monsters that eat ice cream grow cone horns.', say: 'You unlocked ice cream for your monster!' },
  { id: 'egg-antennae', game: 'monster', icon: '✨', title: 'A starry egg!', text: 'Your next monster egg has starry antennae.', say: 'You unlocked a starry egg! Your next monster will have starry antennae.', trait: 'antennae' },
  { id: 'chess-lion', game: 'chess', icon: '🦁', title: 'Lion wants to play chess!', text: 'A new animal in Chess. Lion plays better than Fox.', say: 'Lion wants to play chess with you!' },
  { id: 'egg-sparkle', game: 'monster', icon: '💎', title: 'A sparkly egg!', text: 'Your next monster egg sparkles.', say: 'You unlocked a sparkly egg! Your next monster will sparkle.', trait: 'sparkle' },
  { id: 'egg-rainbow', game: 'monster', icon: '🌈', title: 'A rainbow egg!', text: 'Your next monster egg has a rainbow tummy.', say: 'You unlocked a rainbow egg! Your next monster will have a rainbow tummy.', trait: 'rainbow' },
  { id: 'chess-bear', game: 'chess', icon: '🐻', title: 'Bear wants to play chess!', text: 'A new animal in Chess. Bear plays better than Owl.', say: 'Bear wants to play chess with you!' },
  { id: 'egg-gold', game: 'monster', icon: '🥇', title: 'A golden egg!', text: 'Your next monster egg is golden.', say: 'You unlocked a golden egg! Your next monster will be golden.', trait: 'gold' },
];
const EGGS = UNLOCKS.filter((u) => u.trait);
export const unlockOf = (id) => UNLOCKS.find((u) => u.id === String(id).split('#')[0]) || null;

// How much the child has learned, counted as above.
export function learnedCount(player) {
  const s = growthSummary(player);
  const facts = s.collections.reduce((a, c) => a + (c.solid || 0), 0);
  const stories = Object.keys(player.reads || {}).length;
  const raDone = Object.values(player.readAloud?.stories || {}).filter((x) => x.done).length;
  const books = (player.books || []).length;
  const skills = Object.values(player.mastered || {}).filter((x) => !x.k).length;
  return facts + stories + raDone + 3 * books + 5 * skills;
}

// The child's milestones (player.ms): base, where the count started; k, milestones reached; open, the
// unlocks given; got, each one given ({ id, at, t, shown }). A save from before v24 keeps what it
// already had (honey and ice cream at 300 and 600 stars, puzzles tried, deep space reached), and its
// count starts a little below what it has learned, so a milestone or two come soon and the rest spread.
export function loadMs(player) {
  if (!player.ms) {
    const open = [];
    const stars = player.stars || 0;
    if (stars >= 300) open.push('menu-honey');
    if (stars >= 600) open.push('menu-icecream');
    if (player.chess?.puzzle) open.push('chess-puzzles');
    const t = player.trip;
    if (t && (t.deep || t.leg >= DEEP)) open.push('space-deep');
    const n = learnedCount(player);
    player.ms = { base: Math.max(0, n - 12), k: 0, open, got: [] };
  }
  const ms = player.ms;
  ms.open ||= [];
  ms.got ||= [];
  return ms;
}
export const isOpen = (player, id) => loadMs(player).open.includes(id);

function nextUnlock(ms) {
  const u = UNLOCKS.find((x) => !ms.open.includes(x.id));
  if (u) return u;
  const e = EGGS[ms.k % EGGS.length]; // past the list: special eggs, round the five kinds
  return { ...e, id: `${e.id}#${ms.k}`, repeat: true };
}

// Milestones reached since the last look: gives them (opens the unlock, or lays a special egg for the
// monster) and returns them, newest last, for the results card or the gift box (shown: false until a
// screen shows it).
export function checkMilestones(player, now = Date.now()) {
  const ms = loadMs(player);
  const n = learnedCount(player) - ms.base;
  const fresh = [];
  for (let guard = 0; n >= thresholdAt(ms.k) && guard < 40; guard++) {
    const u = nextUnlock(ms);
    const g = { id: u.id, at: thresholdAt(ms.k), t: now, shown: false };
    ms.k++;
    if (!u.repeat) ms.open.push(u.id);
    if (u.trait) layEgg(player, u.trait);
    ms.got.push(g);
    fresh.push({ ...u, ...g });
  }
  return fresh;
}
// A special egg: the current egg, if it hasn't started warming and isn't special already; else the
// next new egg (monster-pet.js moveOut takes it from pet.eggs).
function layEgg(player, trait) {
  const pet = (player.pet ||= {});
  const cur = pet.cur;
  if (cur && !cur.born && !cur.warm && !cur.trait) { cur.trait = trait; return; }
  (pet.eggs ||= []).push(trait);
}

// The given unlocks no screen has shown yet (oldest first), with their pictures and words.
export const unshown = (player) => loadMs(player).got.filter((g) => !g.shown).map((g) => ({ ...unlockOf(g.id), ...g }));
export function markShown(player, id) { const g = loadMs(player).got.find((x) => x.id === id); if (g) g.shown = true; }

// How far to the next milestone, for the growth page and the results card.
export function nextMilestone(player) {
  const ms = loadMs(player);
  const n = learnedCount(player) - ms.base;
  return { left: Math.max(1, thresholdAt(ms.k) - n), learned: learnedCount(player), reached: ms.k };
}

// The one number on the home screen (the level badge) and at the top of My World (world.js): the
// level, one more than the surprises learning has brought, and how full the ring around it is on the
// way to the next one (0 to 1). Only learning moves it (stars don't), and it never goes down.
export function levelOf(player) {
  const ms = loadMs(player), learned = learnedCount(player), n = learned - ms.base;
  const lo = ms.k ? thresholdAt(ms.k - 1) : 0, hi = thresholdAt(ms.k);
  return { level: ms.k + 1, frac: Math.max(0, Math.min(1, (n - lo) / (hi - lo))), left: Math.max(1, hi - n), learned };
}
