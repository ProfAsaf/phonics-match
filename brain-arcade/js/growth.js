// What a child has learned, for the kids' growth page (🌱) and the growth moment after a round.
// Everything here is counted from the child's own answers and is never compared with a grade (the
// child's levels, the same numbers as the grown-ups' report, are the page's 📊 card: scores.js):
// - Collections fill from right answers on the first try: letters, letter sounds, numbers, shapes,
//   adding, taking away, times tables, dividing, sight words, words read, spelling words. A cell is
//   light after one right answer and solid (dark; that is when the round's growth moment says it was
//   learned) once right on two different days. A first-try miss turns a solid cell light again, so
//   it needs another day to be solid. Stories count when read or heard.
// - Skills mastered: the level estimate passes the skill (engine.skillStatus) and the child's own
//   answers show it (masteryShown). During a level check a skill counts as already known; after
//   it, as learned. A mastered skill whose own-level answers go mostly wrong is "practising again"
//   (fading) until three in four are right again.
// No DOM here (unit-tested).

export const FULL = 2;

const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const SHAPES = ['circle', 'square', 'triangle', 'rectangle', 'oval', 'star', 'heart', 'rhombus', 'pentagon', 'hexagon', 'octagon', 'trapezoid', 'parallelogram', 'cube', 'sphere', 'cylinder', 'cone', 'pyramid', 'prism'];
const SHAPE_RE = new RegExp(`^(${[...SHAPES].sort((a, b) => b.length - a.length).join('|')})`);

// The shapes a Pre-K or K child sees before knowing any: the rest appear once known (or from 1st grade).
export const BASIC_SHAPES = new Set(['circle', 'square', 'triangle', 'rectangle', 'oval', 'star', 'heart', 'rhombus', 'cube', 'sphere', 'cone', 'cylinder']);
const nums = (id, op) => id.split(op).map(Number);
// a number for the calendar day (local time), to tell days apart
export const dayOf = (t) => { const d = new Date(t); return d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate(); };

// The collections, in the order the page shows them. grades: when it is worth showing before the
// child has anything in it. table: a grid of rows x cols, cell(r, c) gives the fact id; grid: the
// detail view is a table (adding, times) rather than a list of facts. say: read aloud on a tap.
export const COLLECTIONS = [
  { id: 'letters', name: 'Letters', icon: '🔤', say: 'The letters you know.', grades: [-1, 0], cells: AZ, label: (id) => id },
  { id: 'sounds', name: 'Letter sounds', icon: '🗣️', say: 'The letter sounds you know.', grades: [-1, 1], cells: AZ, label: (id) => id },
  { id: 'numbers', name: 'Numbers', icon: '🔢', say: 'The numbers you know.', grades: [-1, 0], cells: range(0, 20).map(String), label: (id) => id },
  { id: 'shapes', name: 'Shapes', icon: '🔺', say: 'The shapes you know.', grades: [-1, 1], cells: SHAPES, label: (id) => (id === 'prism' ? 'box prism' : id) },
  { id: 'add', name: 'Adding', icon: '➕', say: 'The adding facts you know.', grades: [0, 2], table: { rows: range(0, 10), cols: range(0, 10), id: (r, c) => `${Math.min(r, c)}+${Math.max(r, c)}`, show: (r, c) => r + c, grid: true }, label: (id) => { const [a, b] = nums(id, '+'); return `${a} + ${b} = ${a + b}`; } },
  { id: 'sub', name: 'Taking away', icon: '➖', say: 'The take-away facts you know.', grades: [0, 2], table: { rows: range(0, 10), cols: range(0, 10), id: (r, c) => `${r + c}-${r}` }, label: (id) => { const [a, b] = nums(id, '-'); return `${a} − ${b} = ${a - b}`; } },
  { id: 'times', name: 'Times tables', icon: '✖️', say: 'The times tables you know.', grades: [2, 5], table: { rows: range(1, 10), cols: range(1, 10), id: (r, c) => `${Math.min(r, c)}x${Math.max(r, c)}`, show: (r, c) => r * c, grid: true }, label: (id) => { const [a, b] = nums(id, 'x'); return `${a} × ${b} = ${a * b}`; } },
  { id: 'divide', name: 'Dividing', icon: '➗', say: 'The dividing facts you know.', grades: [3, 5], table: { rows: range(1, 10), cols: range(1, 10), id: (r, c) => `${r * c}/${r}` }, label: (id) => { const [a, b] = nums(id, '/'); return `${a} ÷ ${b} = ${a / b}`; } },
  { id: 'sight', name: 'Sight words', icon: '👀', say: 'The sight words you know.', grades: [0, 3], words: true, label: (id) => id },
  { id: 'words', name: 'Words you read', icon: '📗', say: 'The words you can read.', grades: [1, 5], words: true, label: (id) => id },
  { id: 'spelling', name: 'Words you spell', icon: '✏️', say: 'The words you can spell.', grades: [1, 5], words: true, label: (id) => id },
];
export const collectionOf = (id) => COLLECTIONS.find((c) => c.id === id);

// The facts a question shows the child knows when answered right: [[collection, id], ...].
export function factsOf(item) {
  const k = String(item.key || '');
  const m = (re) => k.match(re);
  let x;
  switch (item.skill) {
    case 'letters.upper': case 'letters.lower': case 'letters.match':
      return /^[a-z]{2}[A-Za-z]$/.test(k) ? [['letters', k[2].toUpperCase()]] : [];
    case 'letters.sound': case 'letters.picture':
      return /^[a-z]{2}[a-z]/.test(k) ? [['sounds', k[2].toUpperCase()]] : [];
    case 'count.numeral': return (x = m(/^nu(\d+)$/)) ? [['numbers', x[1]]] : [];
    case 'count.objects': return (x = m(/^co(\d+)/)) ? [['numbers', x[1]]] : [];
    case 'oa.addpics': return (x = m(/^ap(\d+)\+(\d+)$/)) ? [['add', pair(x[1], x[2], '+')]] : [];
    case 'oa.add': return (x = m(/^ad(\d+)\+(\d+)\+0$/)) ? [['add', pair(x[1], x[2], '+')]] : [];
    case 'oa.subpics': return (x = m(/^sp(\d+)-(\d+)$/)) ? [['sub', `${+x[1]}-${+x[2]}`]] : [];
    case 'oa.sub': return (x = m(/^sb(\d+)-(\d+)$/)) ? [['sub', `${+x[1]}-${+x[2]}`]] : [];
    case 'oa.mult': return (x = m(/^mu(\d+)x(\d+)$/)) ? [['times', pair(x[1], x[2], 'x')]] : [];
    case 'oa.div': return (x = m(/^dv(\d+)\/(\d+)$/)) ? [['divide', `${+x[1]}/${+x[2]}`]] : [];
    case 'geo.match': case 'geo.name2d': case 'geo.name3d':
      return (x = k.slice(2).match(SHAPE_RE)) ? [['shapes', x[1]]] : [];
    case 'sight.heard': return k.length > 2 ? [['sight', k.slice(2).toLowerCase()]] : [];
    case 'phonics.readpic': case 'phonics.heard': return k.length > 2 ? [['words', k.slice(2).toLowerCase()]] : [];
    case 'spell.build': case 'spell.choose': case 'spell.write': return k.length > 2 ? [['spelling', k.slice(2).toLowerCase()]] : [];
    default: return [];
  }
}
function pair(a, b, op) { a = +a; b = +b; return `${Math.min(a, b)}${op}${Math.max(a, b)}`; }

export const wordsIn = (text) => String(text || '').trim().split(/\s+/).filter(Boolean).length;

// The math facts whose misses are kept (player.missAt[set][id]: the day of the latest), so facts.js
// can tell a fact missed from one never asked, or one right once from one right once after a miss.
const MISS_SETS = new Set(['add', 'sub', 'times', 'divide']);

// One scored answer (the first try). Returns the facts this answer made known ([[set, id]]).
// player.know[set][id]: 1 light, FULL solid (older saves counted every right answer: 2 or more is
// solid). player.knowAt[set][id]: the day it was last right, or last missed.
export function learn(player, item, correct, sess, now = Date.now()) {
  const fresh = [];
  const p = item.passage;
  if (p?.id) { // a story or article counts once per round, right or wrong
    const r = ((player.reads ||= {})[p.id] ||= { title: p.title, emoji: p.emoji || '', mode: p.mode, w: wordsIn(p.text), n: 0 });
    const seen = (sess.readIds ||= new Set());
    if (!seen.has(p.id)) {
      seen.add(p.id);
      r.n++;
      r.last = now;
      if (p.mode === 'read') player.wordsRead = (player.wordsRead || 0) + r.w;
      if (r.n === 1) fresh.push(['stories', p.id]);
    }
  }
  const facts = factsOf(item).filter(([, id]) => id);
  if (!facts.length) return fresh;
  const know = (player.know ||= {}), at = (player.knowAt ||= {}), today = dayOf(now);
  for (const [set, id] of facts) {
    const s = (know[set] ||= {}), d = (at[set] ||= {});
    const before = Math.min(s[id] || 0, FULL);
    if (!correct) { // a miss: a solid fact turns light, and a light one needs another day
      if (before) { s[id] = 1; d[id] = today; }
      if (MISS_SETS.has(set)) ((player.missAt ||= {})[set] ||= {})[id] = today; // facts.js asks a missed math fact again
      continue;
    }
    if (!before) { s[id] = 1; d[id] = today; }
    else if (before === 1 && d[id] !== today) { s[id] = FULL; d[id] = today; fresh.push([set, id]); }
    else if (s[id] !== before) s[id] = before;
  }
  return fresh;
}

// ---- honest mastery: what the child's own answers show
// The skills that have a facts grid, with how many of the grid's cells each one asks (sampled from
// its questions over its whole range). Mastered needs three quarters of those cells solid.
export const SKILL_GRIDS = {
  'oa.add': ['add', 49], 'oa.sub': ['sub', 85], 'oa.mult': ['times', 55], 'oa.div': ['divide', 81], 'count.numeral': ['numbers', 21],
  'letters.upper': ['letters', 26], 'letters.lower': ['letters', 26], 'letters.match': ['letters', 26], 'letters.sound': ['sounds', 25], 'letters.picture': ['sounds', 25],
};
export const SHOWN = 0.75;
// a collection's cells (null for the open-ended word lists)
const CELLS = new Map();
function cellIds(c) {
  if (!CELLS.has(c.id)) CELLS.set(c.id, c.table ? [...new Set(c.table.rows.flatMap((r) => c.table.cols.map((col) => c.table.id(r, col))))] : c.cells || null);
  return CELLS.get(c.id);
}
// solid facts inside a collection's grid (so 11 x 12, asked now and then, doesn't count toward the times tables)
export function solidIn(player, set) {
  const s = player.know?.[set] || {}, ids = cellIds(collectionOf(set));
  return (ids || Object.keys(s)).filter((id) => s[id] >= FULL).length;
}
// first-try answers (oldest first) in a strand, with difficulty from lo to hi, from the answer log
const answersIn = (player, strandId, strandOf, lo, hi = Infinity) => (player.log || []).filter((e) => strandOf(e.s) === strandId && e.b >= lo && e.b <= hi);
const share = (list) => list.filter((e) => e.ok).length / list.length;

// s: a skill (or milestone) from engine.skillStatus. strandOf(skillId): its strand. A skill with a
// facts grid needs three quarters of the cells it asks solid; any other needs at least 4 answers at
// its level or harder, three in four of the latest 8 right, and right answers on two different days.
export function masteryShown(player, strandId, s, strandOf) {
  const g = SKILL_GRIDS[s.id];
  if (g) return solidIn(player, g[0]) >= Math.ceil(SHOWN * g[1]);
  const a = answersIn(player, strandId, strandOf, s.lo - 0.05);
  if (a.length < 4 || share(a.slice(-8)) < SHOWN) return false;
  return new Set(a.filter((e) => e.ok).map((e) => dayOf(e.t))).size >= 2;
}
// A mastered skill is fading when at least 4 of its latest 5 answers at its own level are there and
// at most 2 of them right; it comes back (was) when 3 of the latest 4 are right.
export function fading(player, strandId, s, strandOf, was = false) {
  const a = answersIn(player, strandId, strandOf, s.lo - 0.1, s.hi + 0.1).slice(-5);
  if (was) return !(a.length >= 3 && share(a.slice(-4)) >= SHOWN);
  return a.length >= 4 && share(a) <= 0.4;
}

// Record the skills of one strand that are mastered now (statuses from engine.skillStatus). known:
// true during a level check (they were already known: the estimate is enough). Otherwise a skill
// counts as learned only once the child's answers show it (with strandOf given: masteryShown), and
// recorded skills fade and come back (f: when it started fading). Returns the ones learned now, for
// the round's growth moment.
export function recordMastery(player, strandId, statuses, { known = false, now = Date.now(), strandOf = null } = {}) {
  const m = (player.mastered ||= {});
  const learned = [];
  for (const s of statuses) {
    const id = s.id || `${strandId}:${s.name}`;
    const rec = m[id];
    if (rec) {
      if (strandOf) { const f = fading(player, strandId, s, strandOf, !!rec.f); if (f && !rec.f) rec.f = now; else if (!f && rec.f) delete rec.f; }
      continue;
    }
    if (s.status !== 'mastered') continue;
    if (!known && strandOf && !masteryShown(player, strandId, s, strandOf)) continue;
    m[id] = { t: now, k: known ? 1 : 0, s: strandId, n: s.name };
    if (!known) learned.push({ id, name: s.name, strand: strandId });
  }
  return learned;
}

// For the growth page: skills learned (newest first; f: practising again) and the count already
// known, each collection's progress, and totals.
export function growthSummary(player, { sightTotal = 0 } = {}) {
  const m = Object.values(player.mastered || {});
  const learned = m.filter((x) => !x.k).sort((a, b) => b.t - a.t);
  const known = m.filter((x) => x.k).length;
  const know = player.know || {};
  const cols = COLLECTIONS.map((c) => {
    const s = know[c.id] || {};
    const ids = cellIds(c);
    const inSet = ids ? ids.filter((id) => s[id]) : Object.keys(s);
    const have = inSet.length; // right at least once
    const solid = inSet.filter((id) => s[id] >= FULL).length;
    const total = ids ? ids.length : c.id === 'sight' ? sightTotal || null : null;
    return { ...c, have, solid, total, counts: s };
  });
  const reads = Object.entries(player.reads || {}).map(([id, r]) => ({ id, ...r })).sort((a, b) => (b.last || 0) - (a.last || 0));
  return { learned, known, collections: cols, reads, wordsRead: player.wordsRead || 0 };
}

// Which collections to show a child: the ones for their grade, and others they have a good start
// on, but never ones far below their grade (an 8-year-old doesn't need "letter sounds: 3 of 26").
export function collectionsFor(player, summary) {
  const g = player.grade ?? 1;
  return summary.collections.filter((c) => {
    if (g > c.grades[1] + 1) return false;
    if (g >= c.grades[0] && g <= c.grades[1]) return true;
    return c.have >= Math.max(3, (c.total || 0) * 0.1);
  });
}

// The moment shown after a round: a skill mastered, or else the facts that became known (from the
// collection with the most). null when nothing new.
export function growthMoment(growth) {
  const skills = growth?.skills || [];
  if (skills.length) return { kind: 'skill', icon: '🏅', title: skills.length === 1 ? 'New skill mastered!' : `${skills.length} new skills mastered!`, items: skills.map((s) => s.name).slice(0, 3) };
  const by = {};
  for (const [set, id] of growth?.facts || []) if (set !== 'stories') (by[set] ||= []).push(id);
  const best = Object.entries(by).sort((a, b) => b[1].length - a[1].length)[0];
  if (!best) return null;
  const [set, ids] = best;
  return { kind: 'facts', icon: collectionOf(set)?.icon || '🌱', title: 'You learned something new!', items: ids.slice(0, 4).map((id) => factLabel(set, id)), more: Math.max(0, ids.length - 4) };
}

// A short label for a fact, e.g. "7 × 8 = 56", "B", "triangle".
export function factLabel(set, id) {
  const c = collectionOf(set);
  return c ? c.label(id) : id;
}
