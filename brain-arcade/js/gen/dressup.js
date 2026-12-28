// Questions about clothes, for a game that is about them (Royal Runway: `clothes` in games.js). math.js makes every
// question the way it always does, with the numbers it used (its d); dress() tells some of them again about capes, crowns
// and scarves: 4 rows of 6 dots are stars on a cape, a circle cut in 8 is a prize badge. The skill, the numbers, the
// answers, how to work it out and how hard it is all stay, so they count for the child exactly as before.
// The other students of the fashion school are the people in the stories (always by name, never he or she).
import * as S from '../svg.js';
import { sayMath, fracSay } from './math.js';
import { MODELS } from '../runway-looks.js';
import { pic } from '../pictures.js';
import { WITH } from '../pics-kit.js';

const NAMES = MODELS.map((m) => m.name);
const s = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`; // 1 star, 5 stars
const deco = (e) => ({ html: `<div class="deco">${pic(e)}</div>` });
const same = (text) => ({ prompt: text, say: text }); // read out as it is shown

// ---------- adding and taking away: [its picture, the story] of the numbers and two students
const WORD = {
  join: [
    (A, B, a, b) => ['⭐', `${A}'s cape has ${s(a, 'star')}. ${A} sews on ${b} more. How many stars are on the cape now?`],
    (A, B, a, b) => ['🎀', `${A} has ${s(a, 'ribbon')}. ${A} gets ${b} more for the fashion show. How many ribbons does ${A} have now?`],
    (A, B, a, b) => ['💎', `A crown has ${s(a, 'gem')}. ${A} adds ${b} more. How many gems are on the crown now?`],
  ],
  sep: [
    (A, B, a, b) => ['🔘', `${A} has ${s(a, 'button')}. ${A} sews ${b} on a coat. How many buttons are left?`],
    (A, B, a, b) => ['🎀', `A gown has ${s(a, 'bow')}. At the ball, ${b} ${b === 1 ? 'falls' : 'fall'} off. How many bows are left on the gown?`],
    (A, B, a, b) => ['🌸', `${A} has ${s(a, 'flower')}. ${A} gives ${b} to ${B} for a hat. How many flowers does ${A} have left?`],
  ],
  put: [
    (A, B, a, b) => ['👑', `A crown has ${s(a, 'big gem')} and ${s(b, 'small gem')}. How many gems does it have in all?`],
    (A, B, a, b) => ['🧥', `${A} sews ${s(a, 'gold button')} and ${s(b, 'silver button')} on a coat. How many buttons is that in all?`],
    (A, B, a, b) => ['🎀', `The sewing box has ${s(a, 'red ribbon')} and ${s(b, 'blue ribbon')}. How many ribbons are there in all?`],
  ],
  compare: [
    (A, B, a, b) => ['⭐', `${A}'s gown has ${s(a, 'star')}. ${B}'s gown has ${b}. How many more stars does ${A}'s gown have?`],
    (A, B, a, b) => ['📿', `${A} has ${s(a, 'bead')}. ${B} has ${b}. How many more beads does ${A} have than ${B}?`],
    (A, B, a, b) => ['🧣', `The long scarf has ${s(a, 'stripe')}. The short scarf has ${b}. How many more stripes does the long scarf have?`],
  ],
  change: [
    (A, B, a, c) => ['⭐', `A cape had ${s(a, 'star')}. ${A} sewed on some more. Now it has ${c}. How many did ${A} sew on?`],
    (A, B, a, c) => ['📿', `${A} had ${s(a, 'bead')}. Then ${A} found some more. Now ${A} has ${c}. How many did ${A} find?`],
    (A, B, a, c) => ['💎', `A crown had ${s(a, 'gem')}. ${A} added some more. Now it has ${c}. How many did ${A} add?`],
  ],
  two: [
    (A, B, a, b, c) => ['🔘', `${A} had ${s(a, 'button')}. ${A} got ${b} more, then used ${c} on a coat. How many buttons does ${A} have now?`],
    (A, B, a, b, c) => ['🌸', `A gown had ${s(a, 'flower')}. ${A} sewed on ${b} more, then ${c} fell off. How many flowers are on the gown now?`],
    (A, B, a, b, c) => ['📿', `${A} had ${s(a, 'bead')}. ${A} got ${b} more, then gave ${c} to ${B}. How many beads does ${A} have now?`],
  ],
};
const WORD_HINT = { // (the other kinds' own hints fit)
  join: 'Some more are added, so there will be more than before. Add.',
  sep: 'Some are taken away, so there will be fewer. Subtract.',
  two: 'Do it in two steps. First add. Then take away.',
};

// ---------- equal groups: what there is k of on each of the g
const ON = [['⭐', 'stars', '👗', 'dress', 'dresses'], ['💎', 'gems', '👑', 'crown', 'crowns'], ['🌸', 'flowers', '👒', 'hat', 'hats']];
const onOf = (g, k) => ON[(g + k) % 3]; // (by the numbers, so each sum is one question to record)
const groups = (g, k) => { const [e, , on] = onOf(g, k); return { html: S.groupsHTML(pic(e), g, k, pic(on)) }; };
const rows = (g, k) => (g >= 2 && g <= 6 && k >= 2 && k <= 8 ? { visual: { svg: S.capeSVG(g, k) } } : {}); // (a longer or a single row stays dots)

const TIMES = {
  mul: [
    (A, g, k) => ['⭐', `${A} makes ${g} capes with ${k} stars on each cape. How many stars does ${A} need?`],
    (A, g, k) => ['💎', `There are ${g} crowns with ${k} gems on each crown. How many gems are there in all?`],
    (A, g, k) => ['👒', `${A} packs ${g} boxes with ${k} hats in each box. How many hats is that in all?`],
  ],
  div: [
    (A, g, k) => ['⭐', `${A} sews ${g * k} stars on ${g} capes, the same number on each. How many stars go on each cape?`],
    (A, g, k) => ['💎', `${A} puts ${g * k} gems on ${g} crowns, the same number on each. How many gems go on each crown?`],
    (A, g, k) => ['👒', `${A} puts ${g * k} hats into ${g} boxes, the same number in each. How many hats go in each box?`],
  ],
  two: [
    (A, g, k, x) => ['🔘', `${A} buys ${g} bags of buttons with ${k} in each bag. Then ${A} uses ${x}. How many buttons are left?`],
    (A, g, k, x) => ['📿', `${A} buys ${g} boxes of beads with ${k} in each box. Then ${A} gives away ${x}. How many beads are left?`],
    (A, g, k, x) => ['⭐', `A gown has ${g} rows of ${k} stars. Then ${x} stars fall off. How many stars are left?`],
  ],
};

// ---------- fractions: a strip, a rectangle and a circle as something to wear or carry (svg.js wearSVG)
const THING = { bar: 'scarf', rect: 'bag', circle: 'badge' };
const worn = (it, shape) => ({
  ...(it.visual?.svg ? { visual: { svg: S.wearSVG(it.visual.svg, shape) } } : {}),
  options: it.options.map((o) => (o.svg ? { ...o, svg: S.wearSVG(o.svg, shape) } : o.emoji ? { ...o, emoji: pic(o.emoji) } : o)), // (yes and no have a thumb)
});
const PARTS = {
  equal: (x) => ({ say: `Does this ${x} have equal parts?` }),
  count: (x) => ({ say: `How many equal parts does the ${x} have?` }),
  name: (x) => ({ say: `The ${x} has equal parts. What is the shaded part called?` }),
  shaded: (x, d) => same(`Which ${x} has ${d.one} shaded?`),
  which: (x, d) => ({ prompt: `Which ${x} shows ${d.word}?`, say: `Which ${x} has ${d.word}, ${d.n} equal parts?` }),
};

// ---------- other words in the same question
const GRAPHS = {
  'Favorite fruit': ['What we wore today', [['👑', 'crowns'], ['🧣', 'scarves'], [WITH('🧤', '✋'), 'gloves'], ['👜', 'bags']]],
  'Pets in our class': ['Shoes in the closet', [['👟', 'sneakers'], ['👢', 'boots'], ['👠', 'high heels'], ['🩰', 'ballet shoes']]],
  'Weather this month': ['Sewn on our capes', [['⭐', 'stars'], ['💎', 'gems'], ['🎀', 'bows'], ['🔔', 'bells']]],
  'Bugs we found': ['Flowers on the gowns', [['🌹', 'roses'], ['🌻', 'sunflowers'], ['🌷', 'tulips'], ['🌼', 'daisies']]],
};
const ACTS = { 'The movie': 'The fashion show', 'Soccer practice': 'The hat parade', 'The art class': 'The sewing class', 'The bike ride': 'The ball', 'The baking project': 'The dance class' };
const BUYS = { 'a toy car': 'a ribbon', 'a snack': 'a bow', 'a pencil': 'a button', 'a sticker book': 'a hair clip', 'a bouncy ball': 'a feather' };
const LONG = { pencil: 'belt', crayon: 'ribbon', ribbon: 'ribbon', straw: 'belt' };
const swap = (text, pairs) => pairs.reduce((t, [a, b]) => t.replaceAll(a, b), text);
const told = (it, pairs) => Object.fromEntries(['prompt', 'say', 'why', 'whySay', 'hint', 'hintSay'].filter((f) => it[f]).map((f) => [f, swap(it[f], pairs)]));

const HOW = {
  'oa.word': (d, { A, B, i }) => { const [e, text] = WORD[d.kind][i](A, B, ...d.n), h = WORD_HINT[d.kind]; return { ...same(text), visual: deco(e), key: `wp${text}`, ...(h ? { hint: h, hintSay: h } : {}) }; },
  'oa.multword': (d, { A, i }) => { const [e, text] = TIMES[d.kind][i](A, d.g, d.k, d.g * d.k - d.left); return { ...same(text), visual: deco(e), key: `mw${text}` }; },
  'oa.groups': ({ kind, g, k }) => {
    if (kind === 'rows') return { ...same(`A cape has ${g} rows of ${k} stars. How many stars is that?`), ...rows(g, k) };
    const [, many, , one, ones] = onOf(g, k), each = `${g} ${ones} with ${k} ${many} on each ${one}.`;
    return { ...same(`${each} ${kind === 'sums' ? 'Which addition sentence matches?' : `How many ${many} in all?`}`), visual: groups(g, k) };
  },
  'oa.mult': ({ g, k }, { it }) => (it.visual ? rows(g, k) : {}),
  'oa.div': ({ g, k }, { it }) => (it.visual ? { visual: groups(g, k) } : {}),
  'nf.equalparts': (d, { it }) => ({ ...PARTS[d.kind](THING[d.shape], d), ...worn(it, d.shape) }),
  'nf.name': (d, { it }) => ({ ...(d.kind === 'what' ? same(`What fraction of the ${THING[d.shape]} is shaded?`) : { prompt: `Which ${THING[d.shape]} is ${d.k}/${d.n} shaded?`, say: `Which ${THING[d.shape]} is ${fracSay(d.k, d.n)} shaded?` }), ...worn(it, d.shape) }),
  'md.measure': (d, { it }) => { const kind = LONG[d.kind]; return { ...told(it, [[d.kind, kind]]), visual: { svg: d.cubes ? S.cubesMeasureSVG({ n: d.cubes, len: d.cubes, kind }) : S.rulerSVG({ ...d.ruler, kind }) } }; },
  'md.elapsed': (d, { it }) => told(it, [[d.act, ACTS[d.act]]]),
  'md.money': (d, { it }) => told(it, [[d.item, BUYS[d.item]]]),
  'md.graph': (d, { it }) => {
    const [title, things] = GRAPHS[d.title], pairs = [[d.title, title], ...d.items.flatMap(([e, w], i) => [[e, things[i][0]], [w, things[i][1]], [w[0].toUpperCase() + w.slice(1), things[i][1][0].toUpperCase() + things[i][1].slice(1)]])];
    const n = /\d+/.exec(it.why)?.[0], { visual: v } = it;
    return {
      ...told(it, pairs), visual: v.svg ? { svg: swap(v.svg, pairs) } : { html: swap(v.html, pairs) },
      options: it.options.map(({ emoji, ...o }) => { const k = emoji ? things.findIndex((_, i) => d.items[i]?.[0] === emoji) : -1; return k < 0 ? { ...o, ...(emoji ? { emoji } : {}) } : { ...o, svg: pic(things[k][0]), alt: things[k][1] }; }),
      ...(/^How many \S+( \S+)?\?$/.test(it.prompt) ? { whySay: `That row shows ${n}.` } : /most/.test(it.prompt) ? { whySay: `${n} is the biggest number.` } : /least/.test(it.prompt) ? { whySay: `${n} is the smallest number.` } : {}), // (the same few for every row)
    };
  },
  'md.area': (d, { it }) => {
    if (d.kind === 'grid') return { prompt: 'What is the area of the quilt?', say: 'Each square is one square unit. What is the area of the quilt?', visual: { svg: S.gridAreaSVG(d.cells, { color: '#f783ac', color2: '#ffe3ec' }) } };
    const small = d.unit === 'cm' || d.unit === 'in', x = small ? 'patch' : 'carpet', size = `${d.w} ${d.unit} long and ${d.h} ${d.unit} wide`, edge = 'Perimeter is all the way around, like lace along the edge. Add all four sides.';
    if (d.kind === 'side') return { prompt: it.prompt.replace('A rectangle has an area', `A ${x} is a rectangle with an area`), say: it.say.replace('A rectangle has an area', `A ${x} is a rectangle with an area`) };
    return { prompt: `What is the ${d.kind} of the ${x}?`, say: `What is the ${d.kind} of a ${x} that is ${size}?`, visual: { svg: S.rectDimSVG(d.w, d.h, d.unit, { color: small ? '#b197fc' : '#ff8787', stitched: true }) }, ...(d.kind === 'perimeter' ? { hint: edge, hintSay: edge } : {}) };
  },
};
export const DRESSED = Object.keys(HOW); // the skills with questions about clothes

// A question told about clothes (it says so: clothes), or the same one when there is nothing to tell (a bare 7 × 8).
// Which story and which students come from the question itself, so the same question is always told the same way
// (that's how it can be recorded).
export function dress(id, it) {
  if (!it?.d || !HOW[id]) return it;
  let h = 2166136261;
  for (const ch of it.key) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  h >>>= 0;
  const a = h % NAMES.length, b = (a + 1 + ((h >>> 5) % (NAMES.length - 1))) % NAMES.length;
  const { d, ...rest } = it;
  const tell = HOW[id](d, { it: rest, A: NAMES[a], B: NAMES[b], i: (h >>> 9) % 3 });
  return Object.keys(tell).length ? { ...rest, clothes: true, ...tell } : rest;
}
