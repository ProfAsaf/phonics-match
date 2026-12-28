// The cups (v56): a tournament each child plays alone, against drawn animals the game moves. A cup lasts a set number of
// rounds, not a week (the children play a lot in a day or two and then not for days, and nobody should lose for being away).
// - One score, the stars the child gets anyway: one for each question right on the first try. The animals get stars for
//   the same questions, as many as their own share right gives them.
// - The most stars after the last round win the cup, and the child moves up to the next color. With as many stars as the
//   best animal the child is first. Otherwise the same cup starts again, with other animals and a little easier. Nobody ever
//   moves down, and nobody's cup is shown to a brother or sister.
// - The questions follow each child's level and aim at about 80% right (engine.js), so 80% right is what usually wins, at
//   any grade. LINE says what share right the best animal ends with (test/cup.test.mjs plays thousands of cups).
// What a child's save holds (player.cup): id, a number made from the child's own id, which picks the animals together with
// lvl and tries, so that they are the same on every device, synced or not; lvl, which cup; tries, how often it was missed;
// rounds, each { t, s: stars, q: questions, f: 1 for a whole round }; won, the cups won { t, lvl, s }. Two devices' rounds are put together
// (merge.js), and a cup they filled together ends on the next home screen; what is more than its last round goes into the
// next cup. No DOM here.
import { seeded, shuffle } from './rng.js';

// In order. rounds: how long; rivals: how many animals; line: the share right of the best of them.
export const CUPS = [
  { id: 'bronze', name: 'Bronze Cup', rounds: 3, rivals: 3, line: 0.6 },
  { id: 'silver', name: 'Silver Cup', rounds: 4, rivals: 4, line: 0.65 },
  { id: 'gold', name: 'Gold Cup', rounds: 5, rivals: 5, line: 0.69 },
  { id: 'emerald', name: 'Emerald Cup', rounds: 6, rivals: 5, line: 0.71 },
  { id: 'sapphire', name: 'Sapphire Cup', rounds: 7, rivals: 5, line: 0.73 },
  { id: 'ruby', name: 'Ruby Cup', rounds: 8, rivals: 5, line: 0.74 },
  { id: 'diamond', name: 'Diamond Cup', rounds: 9, rivals: 5, line: 0.75 },
  { id: 'rainbow', name: 'Rainbow Cup', rounds: 10, rivals: 5, line: 0.76 },
];
export const TOP = CUPS.length - 1;
export const cupOf = (lvl) => CUPS[Math.min(Math.max(0, lvl | 0), TOP)]; // past the last one: the last one again
export const EASIER = 0.02, EASIEST = 0.06; // after a cup missed: for each time, and at most

// The animals. None of them is a picture a child can have (lines.js AVATAR_NAMES). way: how its stars come over the
// rounds. The best animal of a cup never wakes up late, so a child in front is not passed at the very end by one that
// was last until then.
export const RIVALS = [
  { id: 'turtle', name: 'Turtle', way: 'steady' }, { id: 'pal-elephant', name: 'Elephant', way: 'steady' }, { id: 'hedgehog', name: 'Hedgehog', way: 'steady' }, { id: 'pal-robot', name: 'Robot', way: 'steady' },
  { id: 'pal-chipmunk', name: 'Chipmunk', way: 'fast' }, { id: 'pal-rooster', name: 'Rooster', way: 'fast' }, { id: 'pal-goat', name: 'Goat', way: 'fast' },
  { id: 'pal-kangaroo', name: 'Kangaroo', way: 'hops' }, { id: 'pal-duck', name: 'Duck', way: 'hops' }, { id: 'pal-axolotl', name: 'Axolotl', way: 'hops' }, { id: 'parrot', name: 'Parrot', way: 'hops' },
  { id: 'owl', name: 'Owl', way: 'late' }, { id: 'pal-sloth', name: 'Sloth', way: 'late' }, { id: 'pal-snail', name: 'Snail', way: 'late' }, { id: 'pal-raccoon', name: 'Raccoon', way: 'late' },
];
// The share right in round j of n, above or below the animal's own share; over all n rounds it comes to 0.
const WAYS = {
  steady: () => 0,
  fast: (j, n) => 0.24 * (1 - (2 * j + 1) / n),
  late: (j, n) => -0.24 * (1 - (2 * j + 1) / n),
  hops: (j, n) => 0.16 * ((j % 2 ? -1 : 1) - (n % 2) / n),
};

const field = new Map(); // (worked out once for each cup)
// The animals of this cup: [{ id, name, way, share, rate: [share right in each round] }], the best first.
export function rivalsOf(cup) {
  const key = `${cup.id}|${cup.lvl}|${cup.tries || 0}`;
  if (field.has(key)) return field.get(key);
  const c = cupOf(cup.lvl), rng = seeded((cup.id % 4294967291) ^ Math.imul((cup.lvl || 0) + 1, 0x9e3779b1) ^ Math.imul((cup.tries || 0) + 1, 0x85ebca6b));
  for (let i = 0; i < 4; i++) rng();
  const pool = shuffle(rng, RIVALS), first = pool.find((r) => r.way === 'steady' || r.way === 'fast');
  const who = [first, ...pool.filter((r) => r !== first)].slice(0, c.rivals);
  let share = c.line - Math.min(EASIEST, EASIER * (cup.tries || 0)) + (rng() - 0.5) * 0.04;
  const list = who.map((r, i) => {
    if (i) share -= 0.03 + rng() * 0.05;
    const wobble = Array.from({ length: c.rounds }, () => (r.way === 'steady' ? 0 : (rng() - 0.5) * 0.12)), mid = wobble.reduce((a, x) => a + x, 0) / c.rounds;
    return { ...r, share, rate: wobble.map((w, j) => Math.min(1, Math.max(0.1, share + WAYS[r.way](j, c.rounds) + w - mid))) };
  });
  if (field.size > 40) field.clear();
  field.set(key, list);
  return list;
}

export const fullRounds = (cup) => cup.rounds.filter((r) => r.f).length;
export const roundsLeft = (cup) => Math.max(0, cupOf(cup.lvl).rounds - fullRounds(cup));
export const cupOver = (cup) => !!cup && roundsLeft(cup) === 0;

// How many entries belong to this cup: up to its last whole round. What came after that, before the child saw who won (a
// story read once more, a round on another device), goes into the next one.
const own = (cup) => { const n = cupOf(cup.lvl).rounds; let f = 0; const k = cup.rounds.findIndex((r) => r.f && ++f === n); return k < 0 ? cup.rounds.length : k + 1; };

// Who has how many stars after the first `upto` entries: [{ id, name, you, stars, plus, place }], in order. plus: the
// stars of the last entry.
export function standings(cup, upto = own(cup)) {
  const list = cup.rounds.slice(0, upto), mine = list.reduce((a, r) => a + r.s, 0), last = list[list.length - 1];
  const rows = rivalsOf(cup).map((r, i) => {
    let j = 0, sum = 0, before = 0;
    for (const x of list) { before = sum; sum += x.q * (x.f && j < r.rate.length ? r.rate[j] : r.share); if (x.f) j++; }
    return { id: r.id, name: r.name, way: r.way, stars: Math.round(sum), plus: Math.round(sum) - Math.round(before), i };
  });
  rows.push({ id: 'you', name: '', you: true, stars: mine, plus: last ? last.s : 0, i: -1 }); // (as many stars as an animal: in front of it)
  rows.sort((a, b) => b.stars - a.stars || a.i - b.i);
  return rows.map(({ i, ...r }, k) => ({ ...r, place: k + 1 }));
}
export const placeOf = (rows) => rows.find((r) => r.you).place;

// Cups are there once a first level check is done (before it, the questions don't know the child's level yet), unless a
// grown-up turned them off (settings.cups).
export const cupsOn = (player) => player?.settings?.cups !== 'off' && !!(player?.subjects?.math?.placed || player?.subjects?.reading?.placed);
const seedOf = (id) => { let h = 2166136261; for (const ch of String(id)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
export function loadCup(player) {
  const c = (player.cup ||= { id: seedOf(player.id), lvl: 0, tries: 0, rounds: [], won: [] });
  c.rounds ||= [];
  c.won ||= [];
  return c;
}

// Stars go into the cup: s of them for q questions; full: a whole round. opens: the round that ends a child's first level
// check isn't counted yet, the first cup starts after it. Gives where everyone stood before and stands now (null: no cup);
// next: this cup was over already, so these stars are for the next one.
export function noteCup(player, { s, q, full = true, opens = false }, now = Date.now()) {
  if (!cupsOn(player) || !(q > 0) || (opens && !player.cup)) return null;
  const cup = loadCup(player), next = cupOver(cup);
  cup.rounds.push({ t: now, s: Math.min(s, q), q, f: full ? 1 : 0 });
  const n = own(cup);
  return { cup, next, before: standings(cup, next ? n : n - 1), after: standings(cup, n), left: roundsLeft(cup), over: cupOver(cup) };
}

// The cup is over: who won it. What the ending shows: { lvl, won, place, before (where everyone stood before the last
// round), rows, next }.
export function cupResult(player) {
  const cup = player.cup;
  if (!cupOver(cup)) return null;
  const n = own(cup), rows = standings(cup, n), place = placeOf(rows), won = place === 1;
  return { lvl: cup.lvl, won, place, before: standings(cup, n - 1), rows, next: won ? cup.lvl + 1 : cup.lvl };
}
// Puts it on the child's shelf, or starts it again a little easier.
export function endCup(player, now = Date.now()) {
  const cup = player.cup, end = cupResult(player);
  if (!end) return null;
  if (end.won) cup.won.push({ t: now, lvl: end.lvl, s: end.rows[0].stars });
  Object.assign(cup, { lvl: end.next, tries: end.won ? 0 : (cup.tries || 0) + 1, rounds: cup.rounds.slice(own(cup)) });
  return end;
}

// The shelf: for each cup how often it was won (two devices that ended the same cup count once).
export function shelf(player) {
  const lvls = new Set((player.cup?.won || []).map((w) => w.lvl));
  return CUPS.map((c, i) => ({ ...c, lvl: i, won: [...lvls].filter((l) => Math.min(l, TOP) === i).length }));
}
export const cupsWon = (player) => new Set((player.cup?.won || []).map((w) => w.lvl)).size;

export const NTH = ['', '1st', '2nd', '3rd', '4th', '5th', '6th'];
const starsOf = (d) => `${d} star${d === 1 ? '' : 's'}`;
// What the standings say, for this child: how far to the animal in front, or that nobody is.
export function gapLine(rows) {
  const k = rows.findIndex((r) => r.you), me = rows[k];
  if (k === 0) { const d = me.stars - (rows[1]?.stars ?? 0); return d ? `${starsOf(d)} ahead of ${rows[1].name}` : `Tied with ${rows[1].name}`; }
  const up = rows[k - 1], d = up.stars - me.stars;
  return `${starsOf(d)} behind ${up.name}`;
}
// At the end of a cup: why the winner won it.
export function whyLine(rows) {
  const me = rows.find((r) => r.you), won = me.place === 1, d = won ? me.stars - rows[1].stars : rows[0].stars - me.stars;
  if (won) return d ? `${starsOf(d)} ahead of ${rows[1].name}!` : `You tied with ${rows[1].name}, and a tie goes to you!`;
  return `You came in ${NTH[me.place]}, ${starsOf(d)} behind ${rows[0].name}. ${d <= 3 ? 'So close!' : 'Good try!'}`;
}
export const leftLine = (left) => (left === 1 ? 'Last round next' : `${left} rounds to go`);
