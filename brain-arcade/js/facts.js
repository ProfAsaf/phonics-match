// Math facts chosen from what the child knows (the growth page's grids), not only from their level.
// The educator's review (2026-12-07): typed questions were aimed so far below the child's level that
// a 3rd grader met mostly ×0, 1, 2, 5 and 10 (28 of 30 times-table questions in 43 simulated rounds),
// and the speed round gave a 1st grader three-number sums. So each facts skill lists its facts, each
// with a difficulty (where the skill's question maker would ask it), and:
// - a practice question most often (NEW_SHARE) takes a fact that isn't solid yet and is within
//   reach (at most REACH above the child's level): one right on an earlier day first (one more day
//   makes it solid), then ones missed (however easy: they are what the child doesn't know), then
//   ones never asked, those nearest the child's level first;
// - otherwise a solid fact, the one longest since it was last right (to keep it), or one never asked
//   that is well below the child's level (PRESUME), taken as known until missed: a 3rd grader isn't
//   held on ×2 until all 34 of the easy facts are solid (player.missAt, kept by growth.js, tells a
//   miss from a fact never asked);
// - after two misses in a row, a solid fact (or the easiest one not solid), to ease off;
// - the speed round takes facts the child has got right before (light and slow ones more), and for a
//   child with few of those, facts well below their level. Never three-number sums.
// No DOM here (unit-tested).
import { FULL, dayOf } from './growth.js';
import { weighted } from './rng.js';

export const REACH = 0.35;
export const PRESUME = 0.3;
export const NEW_SHARE = 0.7;
const DAY = 86400000;

// Difficulties: each fact's band [lo, hi) is where its question maker asks it; inside a band, facts
// ordered by size take 20% to 80% of the way, so 6 × 6 comes before 8 × 9.
function withB(list, bands, bandOf, sizeOf) {
  const groups = bands.map(() => []);
  for (const f of list) groups[bandOf(f)].push(f);
  for (const [k, fs] of groups.entries()) {
    const [lo, hi] = bands[k];
    fs.sort((p, q) => sizeOf(p) - sizeOf(q));
    fs.forEach((f, i) => { f.b = +(lo + (hi - lo) * (0.2 + (0.6 * i) / Math.max(1, fs.length - 1))).toFixed(3); });
  }
  return list;
}
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const EASY = new Set([1, 2, 5, 10]);

// Adding: two numbers 0 to 9 (sums to 18), as the growth grid's cells ("7+8").
const ADD = withB(range(0, 9).flatMap((x) => range(x, 9).filter((y) => x + y > 0).map((y) => ({ x, y, id: `${x}+${y}` }))),
  [[0.3, 0.588], [0.588, 1.02], [1.02, 1.58]], (f) => (f.x === 0 || f.x + f.y <= 5 ? 0 : f.x + f.y <= 10 ? 1 : 2), (f) => (f.x + f.y) * 10 + f.y);
// Taking away: from up to 18, taking 1 to 9, answers 0 to 9 ("15-8").
const SUB = withB(range(1, 9).flatMap((y) => range(Math.max(2, y), y + 9).map((x) => ({ x, y, id: `${x}-${y}` }))),
  [[0.5, 0.8], [0.8, 1.25], [1.25, 2.0]], (f) => (f.x <= 5 ? 0 : f.x <= 10 ? 1 : 2), (f) => f.x * 10 + f.y);
// Times tables 1 to 10 ("3x7"): ×1, 2, 5 and 10 first, then ×3 and ×4, then 6 to 9 by 6 to 9.
const MULT = withB(range(1, 10).flatMap((x) => range(x, 10).map((y) => ({ x, y, id: `${x}x${y}` }))),
  [[2.7, 3.12], [3.12, 3.47], [3.47, 3.89]], (f) => (EASY.has(f.x) || EASY.has(f.y) ? 0 : f.x <= 4 ? 1 : 2), (f) => f.x * f.y);
const multB = (a, b) => MULT.find((f) => f.x === Math.min(a, b) && f.y === Math.max(a, b)).b;
// Dividing by 2 to 10 with answers 2 to 10 ("56/7"): a little harder than the times fact it undoes.
const DIV = range(2, 10).flatMap((d) => range(2, 10).map((q) => ({ n: d * q, d, q, id: `${d * q}/${d}`, b: +Math.min(4.2, Math.max(3.1, multB(d, q) + 0.35)).toFixed(3) })));

export const FACTS = {
  'oa.add': { set: 'add', list: ADD },
  'oa.sub': { set: 'sub', list: SUB },
  'oa.mult': { set: 'times', list: MULT },
  'oa.div': { set: 'divide', list: DIV },
};
export const FACT_SKILLS = new Set(Object.keys(FACTS));

// While a facts skill is the child's current work (their level in the strand is inside its window),
// it can come up whatever the question's aim, since the fact comes from what they know. Adding and
// taking away stay current through 2nd-grade work (knowing them by heart is 2nd-grade work, even
// for a child ahead); times tables and dividing from the end of 2nd grade.
export const CURRENT = { 'oa.add': [0.2, 3.0], 'oa.sub': [0.4, 3.1], 'oa.mult': [2.8, 4.4], 'oa.div': [3.1, 4.5] };
export const isCurrent = (skillId, lv) => !!CURRENT[skillId] && lv >= CURRENT[skillId][0] && lv <= CURRENT[skillId][1];

// How sure the child's answers have made each fact: 0 never right, 1 light, 2 solid; and the day it
// was last right (or missed).
function state(player, set) {
  return { know: player.know?.[set] || {}, at: player.knowAt?.[set] || {}, miss: player.missAt?.[set] || {} };
}
const sure = (k, id) => Math.min(FULL, k[id] || 0);

// A practice question's fact: { ...fact, skill } or null (then the question maker asks by
// difficulty, as for a level check). avoid: fact ids already asked this round.
export function chooseFact(player, skillId, { level: lv, rng = Math.random, avoid = new Set(), ease = false, now = Date.now() } = {}) {
  const F = FACTS[skillId];
  if (!F || !Number.isFinite(lv)) return null;
  const { know, at, miss } = state(player, F.set), today = dayOf(now);
  const fresh = F.list.filter((f) => !avoid.has(f.id));
  // known: solid, or well below the child's level and never missed (never asked, or right once)
  const known = (f) => sure(know, f.id) >= FULL || (f.b < lv - PRESUME && miss[f.id] == null);
  const solid = fresh.filter(known);
  const open = fresh.filter((f) => !known(f) && f.b <= lv + REACH);
  // one to keep: the longest since it was last right (one taken as known: as if a day ago)
  const keep = () => (solid.length ? weighted(rng, solid, (f) => 1 + Math.min(10, Math.max(0, today - (at[f.id] ?? today - 1)))) : null);
  if (ease) return tag(keep() || [...open].sort((p, q) => p.b - q.b)[0] || null, skillId);
  if (open.length && (!solid.length || rng() < NEW_SHARE)) {
    return tag(weighted(rng, open, (f) => {
      const reach = Math.exp(-Math.max(0, f.b - lv) / 0.25); // harder than the child's level: less often
      if (sure(know, f.id) === 1) return (at[f.id] !== today ? 3 : 0.5) * reach; // right on an earlier day: a second day makes it solid
      if (miss[f.id] != null) return 2 * reach; // missed: one to learn, however easy
      return Math.exp(-Math.abs(f.b - (lv - 0.1)) / 0.3); // never asked: the ones nearest the child's level first
    }), skillId);
  }
  return tag(keep(), skillId);
}

// A speed-round fact: one the child has got right before (light ones, and solid ones not yet
// answered fast, more often); with fewer than 6 of those, also facts well below the child's level.
// null when the skill has none to give.
export function chooseSpeedFact(player, skillId, { level: lv, rng = Math.random, avoid = new Set(), now = Date.now() } = {}) {
  const F = FACTS[skillId];
  if (!F) return null;
  const { know } = state(player, F.set), fast = player.fast?.[F.set] || {};
  const fresh = F.list.filter((f) => !avoid.has(f.id));
  let pool = fresh.filter((f) => sure(know, f.id) >= 1).map((f) => ({ f, w: sure(know, f.id) === 1 ? 2 : fast[f.id] && now - fast[f.id] < 14 * DAY ? 0.7 : 1.5 }));
  if (pool.length < 6 && Number.isFinite(lv)) pool = [...pool, ...fresh.filter((f) => !know[f.id] && f.b <= lv - 0.3).map((f) => ({ f, w: 0.7 }))];
  return pool.length ? tag(weighted(rng, pool, (x) => x.w).f, skillId) : null;
}

const tag = (f, skill) => (f ? { ...f, skill } : null);
