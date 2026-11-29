// What a child has learned, for the kids' growth page (🌱) and the growth moment after a round.
// Everything is counted from the child's own answers and is never compared with a grade (grade
// levels stay in the grown-ups' report, so siblings aren't ranked):
// - Collections fill from right answers on the first try: letters, letter sounds, numbers, shapes,
//   adding, taking away, times tables, dividing, sight words, words read, spelling words. A cell
//   counts from the first right answer (light) and is solid from FULL right answers (dark; that is
//   when the round's growth moment says it was learned). Stories count when read or heard.
// - Skills mastered: a skill is recorded the first time its level is passed (engine.skillStatus).
//   During a level check it counts as already known; after it, as learned.
// No DOM here (unit-tested).

export const FULL = 2;

const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const SHAPES = ['circle', 'square', 'triangle', 'rectangle', 'oval', 'star', 'heart', 'rhombus', 'pentagon', 'hexagon', 'octagon', 'trapezoid', 'parallelogram', 'cube', 'sphere', 'cylinder', 'cone', 'pyramid', 'prism'];
const SHAPE_RE = new RegExp(`^(${[...SHAPES].sort((a, b) => b.length - a.length).join('|')})`);

// The shapes a Pre-K or K child sees before knowing any: the rest appear once known (or from 1st grade).
export const BASIC_SHAPES = new Set(['circle', 'square', 'triangle', 'rectangle', 'oval', 'star', 'heart', 'rhombus', 'cube', 'sphere', 'cone', 'cylinder']);
const nums = (id, op) => id.split(op).map(Number);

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
    case 'spell.build': case 'spell.choose': return k.length > 2 ? [['spelling', k.slice(2).toLowerCase()]] : [];
    default: return [];
  }
}
function pair(a, b, op) { a = +a; b = +b; return `${Math.min(a, b)}${op}${Math.max(a, b)}`; }

export const wordsIn = (text) => String(text || '').trim().split(/\s+/).filter(Boolean).length;

// One scored answer (the first try). Returns the facts this answer made known ([[set, id]]).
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
  if (!correct) return fresh;
  const know = (player.know ||= {});
  for (const [set, id] of factsOf(item)) {
    if (!id) continue;
    const s = (know[set] ||= {});
    const before = s[id] || 0;
    s[id] = Math.min(9, before + 1);
    if (before < FULL && s[id] >= FULL) fresh.push([set, id]);
  }
  return fresh;
}

// Record the skills of one strand that are mastered now. known: true during a level check (they
// were already known). Returns the ones learned (not known), for the round's growth moment.
export function recordMastery(player, strandId, statuses, { known = false, now = Date.now() } = {}) {
  const m = (player.mastered ||= {});
  const learned = [];
  for (const s of statuses) {
    if (s.status !== 'mastered') continue;
    const id = s.id || `${strandId}:${s.name}`;
    if (m[id]) continue;
    m[id] = { t: now, k: known ? 1 : 0, s: strandId, n: s.name };
    if (!known) learned.push({ id, name: s.name, strand: strandId });
  }
  return learned;
}

// For the growth page: skills learned (newest first) and the count already known, each
// collection's progress, and totals.
export function growthSummary(player, { sightTotal = 0 } = {}) {
  const m = Object.values(player.mastered || {});
  const learned = m.filter((x) => !x.k).sort((a, b) => b.t - a.t);
  const known = m.filter((x) => x.k).length;
  const know = player.know || {};
  const cols = COLLECTIONS.map((c) => {
    const s = know[c.id] || {};
    const ids = c.table ? [...new Set(c.table.rows.flatMap((r) => c.table.cols.map((col) => c.table.id(r, col))))] : c.cells || null;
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
