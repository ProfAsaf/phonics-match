// Royal Runway's drawings, put together: the model in a look, and each thing's own picture, as SVG in the app's outlined
// style (dark outlines, flat fills, a little shading). runway-catalog.js says what there is; the things themselves are drawn
// in runway-first.js, runway-clothes.js, runway-hair.js and runway-extras.js, each in a color c (m main, l light, d dark),
// so one drawing gives every color. A second color takes the place of the light one, and a pattern that of the main one
// (as an SVG paint), so both go on anything. The model stands in a 240 x 330 box, middle at x 120.
import { INK, GOLD, GOLD_D, n1, p, ln, fl, ci, el, mir, both, at, puff, row, list, M, mo, flower, shell, flake, note, candy, bubble, rbow } from './runway-kit.js';
import { FAM, change, changesOf, modelOf, pieceOf } from './runway-looks.js';
import { BOXES, PRINTS } from './runway-boxes.js';
import { PATTERNS, SHAPES } from './runway-catalog.js';
import { DRESSES, HAIRS, CROWNS, BACKS, SHOES, HANDS, HAND_BOX, NECKS, FABRICS, CLOSE, MAGICS } from './runway-first.js';
import { dressFrom, topFrom, bottomFrom, jacketFrom, suitFrom, sleeveOf, straps, BELTS, SOCKS, SHOES2 } from './runway-clothes.js';
import { FRONTS, HAIR2, HATS2, HEADPIC, GLASSES, PAINT, EYES, EARS, EARPIC } from './runway-hair.js';
import { BEHIND, FLY, PALS } from './runway-pals.js';
import { NECKS2, NECKPIC, GLOVES, BAGS, BAGPIC, BACKS2, HANDS2, HAND_BOX2, WANDPIC, AIRPIC, SCENES, PATTERNS2, PRINTPIC, trueColor } from './runway-extras.js';

let uid = 0;
// (runway-room.js draws the dressing room and the shows' places with these)
export const kit = { INK, GOLD, GOLD_D, n1, p, ln, fl, ci, el, at, puff, row, list, M, mo, flower, shell, flake, note, candy, bubble, rbow };

// ======================================================================== the paint: a color, a second color, a pattern
// The size of a rainbow on each kind of thing (all six colors, from one end to the other)
const SPAN = { dress: 104, top: 64, bottom: 84, jacket: 80, belt: 30, hair: 84, crown: 50, clip: 22, back: 110, shoes: 36, socks: 40, hand: 44, bag: 34, glasses: 44, paint: 18, neck: 30, ears: 15, wrist: 15, magic: 40, eyes: 10, body: 70 };
const UPRIGHT = new Set('stripes vstripes pinstripes candystripes sailorstripes rainbowstripes zigzag plaid gingham checkers argyle quilt gridprint squares bricks honeycomb knit piano waveprint ripples scales dinoscales'.split(' ')); // (the others are tilted a little, like real cloth)
export const patternOf = (k) => (!k ? null : k.startsWith('p-') ? PRINTPIC(k.slice(2)) : PATTERNS2[k] || FABRICS[k] || null);
const stops = [...rbow, rbow[0]].map((c, i) => `<stop offset="${n1((i / 6) * 100)}%" stop-color="${c}"/>`).join('');
const rainbow = (id, a) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${n1(a)}" y2="${n1(a)}" spreadMethod="repeat">${stops}</linearGradient>`; // (a diagonal: its colors come back every 2a across or down)
function paint(x, m, defs) {
  const f = x.fam === 'natural' ? m.hair : FAM[x.fam] || FAM.pink, c = { m: f.m, l: f.l, d: f.d, k: x.fam }, pat = patternOf(x.pattern), all = x.fam === 'rainbow';
  if (FAM[x.trim]) c.l = c.t = FAM[x.trim].m;
  if (!pat && !all) return c;
  const id = `rw${++uid}`, span = SPAN[x.slot] || 60;
  if (!pat) { defs.push(rainbow(id, span / 2)); c.m = `url(#${id})`; return c; }
  // (over a rainbow a tile holds as many of the pattern as fit in one, so that the colors go on from tile to tile. z: smaller on a small thing)
  const [size, draw] = pat, z = PRINTS[x.shape]?.size || 1, n = all ? Math.max(1, Math.min(4, Math.round(span / size / z))) : 1, T = size * n, one = draw(c);
  if (all) defs.push(rainbow(`${id}r`, T / 2));
  const turn = [UPRIGHT.has(x.pattern) ? '' : 'rotate(10)', z < 1 ? `scale(${z})` : ''].filter(Boolean).join(' ');
  const body = list(n * n, (i) => (i ? `<g transform="translate(${(i % n) * size} ${Math.floor(i / n) * size})">${one}</g>` : one)).join('');
  defs.push(`<pattern id="${id}" width="${T}" height="${T}" patternUnits="userSpaceOnUse"${turn ? ` patternTransform="${turn}"` : ''}><rect width="${T}" height="${T}" fill="${all ? `url(#${id}r)` : c.m}"/>${body}</pattern>`);
  c.m = `url(#${id})`;
  return c;
}
// Everything on the model says which slot it is from: a tap on it finds it in the closet. The innermost one counts (a shirt tucked into a
// skirt is drawn with the skirt, face paint with the face). No slot: the model's own, or plain
const on_ = (slot, art) => (art && slot ? `<g data-s="${slot}">${art}</g>` : art || '');
const withDefs = (defs) => (defs.length ? `<defs>${defs.join('')}</defs>` : '');

// ---- which drawing a thing has: by its set, or for the first collection by its name
const FIRST_SET = { hair: HAIRS, crown: CROWNS, back: BACKS, shoes: SHOES, hand: HANDS, neck: NECKS, magic: MAGICS };
const SETS = { bt: BELTS, sk: SOCKS, sh: SHOES2, hr: HAIR2, ht: HATS2, gl: GLASSES, pt: PAINT, ey: EYES, er: EARS, nk: NECKS2, gv: GLOVES, bg: BAGS, bk: BACKS2, hd: HANDS2, sc: SCENES };
const PIC_SETS = { band: HEADPIC, ear: EARPIC, charm: NECKPIC, bag: BAGPIC, wand: WANDPIC, air: AIRPIC };
const made = new Map(); // (a picture's drawing is made once)
function drawing(x) {
  const [set, key] = x.art;
  if (set === 'first') return FIRST_SET[x.slot]?.[x.shape];
  if (SETS[set]) return SETS[set][key];
  if (!PIC_SETS[set]) return null;
  if (!made.has(x.shape)) made.set(x.shape, PIC_SETS[set](key));
  return made.get(x.shape);
}

// ======================================================================== the model
const FACE = 'M82 84 C81 56 98 45 120 45 C142 45 159 56 158 84 C158 107 140 122 120 122 C100 122 82 107 82 84 Z';
const MOUTH = {
  smile: ln('M111 109 Q120 117.5 129 109', INK, 2.8),
  happy: p('M108.5 107 Q120 111 131.5 107 Q129.5 120 120 120 Q110.5 120 108.5 107 Z', '#b8324f', 2.6) + fl('M113.5 116.4 Q120 112.4 126.5 116.4 Q124 118.8 120 118.8 Q116 118.8 113.5 116.4 Z', '#ff8fa3'),
  hmm: ln('M114 111.5 Q120.5 108 127 112', INK, 2.8),
  wow: el(120, 112.5, 4.4, 5.4, '#b8324f', 2.6),
};
const UNDER = new Set('puppy pandaface stareye hearteye bolteye flowereye flyeyes shadow glittereyes'.split(' ')); // face paint that goes around the eyes, under them
// g: what is on the face, drawn: { eye(x), paint, under }
function head(m, mood, g = {}) {
  const laugh = mood === 'happy' && !g.eye; // (eyes she picked stay open)
  const eye = (x) => (laugh ? ln(`M${x - 7.5} 93 Q${x} 82 ${x + 7.5} 93`, INK, 3.4)
    : `<g class="rw-eye"${g.eye ? ' data-s="eyes"' : ''}>${g.eye ? g.eye(x) : el(x, 91.5, 6.9, 9, INK) + el(x, 94.6, 5, 5.2, m.eye) + ci(x - 2.2, 87.4, 2.8, '#fff') + ci(x + 2.4, 95.6, 1.5, '#fff', 0, 0.85)}</g>`);
  const lash = laugh ? '' : ln('M128.5 85.5 C133 79 144 79.5 146.4 88', INK, 3.2) + ln('M146.2 87 L150.8 84 M143.6 82.4 L147.2 78.6', INK, 2.4);
  return both(el(158, 90, 6, 8, m.skin, 3)) + p(FACE, m.skin, 3.4) + fl('M84 96 C90 114 106 119.5 120 120 C134 119.5 150 114 156 96 C152 122 88 122 84 96 Z', m.shade, 0.55)
    + both(el(147, 104, 6.6, 4.2, '#ff7d96', 0, 0, 0.42)) + (g.under ? g.paint : '') + eye(103.5) + eye(136.5) + on_(g.eye && 'eyes', both(lash))
    + (mood === 'hmm' ? ln('M95 73 Q102 69 109 74 M131 70 Q138 66 145 71', m.hair.d, 2.8) : both(ln('M131 73.5 Q138 69.5 145 73.5', m.hair.d, 2.8)))
    + ln('M118.4 101.6 Q120.4 103.6 122.6 101.6', m.shade, 2.8) + (MOUTH[mood] || MOUTH.smile) + (g.under ? '' : g.paint || '');
}

// ---- arms: a curve from the shoulder to the hand; a sleeve covers the first part of it
// (item: how far what is held leans out; free: the right arm when the hand is empty; near: the left
// hand is up by the face, in front of it)
export const POSES = {
  stand: { L: [98, 152, 82, 176, 75, 202], R: [142, 152, 166, 190, 184, 168], item: 14, free: [142, 152, 159, 172, 167, 200] },
  think: { near: true, L: [98, 152, 60, 176, 101, 126], R: [142, 152, 166, 190, 184, 168], item: 14, free: [142, 152, 159, 172, 167, 200] },
  wave: { L: [98, 152, 66, 156, 56, 106], R: [142, 152, 166, 190, 184, 168], item: 14, free: [142, 152, 186, 170, 142, 191] },
  tada: { L: [98, 152, 70, 150, 50, 108], R: [142, 152, 172, 158, 192, 122], item: 18, free: [142, 152, 170, 150, 190, 108] },
  hips: { L: [98, 152, 54, 172, 98, 191], R: [142, 152, 174, 176, 192, 144], item: 16, free: [142, 152, 186, 172, 142, 191] },
  kiss: { near: true, L: [98, 152, 62, 176, 106, 122], R: [142, 152, 172, 182, 190, 156], item: 24, free: [142, 152, 170, 150, 188, 112] },
  point: { L: [98, 152, 76, 140, 44, 116], R: [142, 152, 166, 190, 184, 168], item: 14, free: [142, 152, 186, 170, 142, 191] },
};
const curve = (a) => `M${n1(a[0])} ${n1(a[1])} Q${n1(a[2])} ${n1(a[3])} ${n1(a[4])} ${n1(a[5])}`;
const mix = (a, b, t) => a + (b - a) * t;
function part(a, t) { // the arm's first part, up to t
  const x01 = mix(a[0], a[2], t), y01 = mix(a[1], a[3], t), x12 = mix(a[2], a[4], t), y12 = mix(a[3], a[5], t);
  return [a[0], a[1], x01, y01, mix(x01, x12, t), mix(y01, y12, t)];
}
const heading = (a) => (Math.atan2(a[5] - a[3], a[4] - a[2]) * 180) / Math.PI;
// m: null for the sleeve alone (a dress's own picture). s: the sleeve { k, c, l, d, fur }. g: the glove or bracelet, drawn, with its color g.c.
// (m.of, s.of: the slot the skin and the sleeve are from)
function arm(a, m, s = {}, g = null) {
  const [hx, hy] = [a[4], a[5]], side = a[0] < 120 ? -1 : 1, skin = m ? ln(curve(a), INK, 16.5) + ci(hx, hy, 8.4, INK) + ln(curve(a), m.skin, 11) + ci(hx, hy, 5.7, m.skin) : '';
  let out = '';
  const tube = (t, w, c, o = 1) => { const d = curve(part(a, t)); return ln(d, INK, w + 5.5) + (o < 1 ? ln(d, m?.skin || '#fff', w) : '') + ln(d, c, w, o); };
  const glove = (len, f, hand = true) => { const d = curve(part([a[4], a[5], a[2], a[3], a[0], a[1]], len)); return ln(d, INK, 17.5) + (hand ? ci(hx, hy, 8.8, INK) : '') + ln(d, f, 12) + (hand ? ci(hx, hy, 6, f) : ci(hx, hy, 5.7, m?.skin || f)); };
  const spot = (t) => { const q = part(a, t); return (body, scale = 1) => at(q[4], q[5], scale, body, n1(heading(q))); };
  const end = spot(0.84), cuff = (f) => end(ln('M-2 -7 V7', f, 4));
  if (s.k === 'cap') out += tube(0.26, 14, s.c);
  if (s.k === 'short') out += tube(0.36, 17, s.c) + spot(0.36)(ln('M-2 -8 V8', s.l === s.c ? s.d : s.l, 3.2));
  if (s.k === 'flutter') out += spot(0.12)(p('M-9 -12 C2 -17 18 -18 24 -13 Q30 -6 25 -2 Q30 5 24 9 Q20 17 10 15 C2 15 -6 13 -9 12 Z', s.c, 2.8) + ln('M0 -9 L18 -10 M0 0 H20 M0 9 L16 9', s.d, 2, 0.65));
  if (s.k === 'puff' || s.k === 'big') { const r = s.k === 'big' ? 18.5 : 13.5, k = r / 13.5, [x, y] = [a[0] + side * (s.k === 'big' ? 6 : 2), a[1] + (s.k === 'big' ? 5 : 4)]; out += ci(x, y, r, s.c, 3) + ln(`M${n1(x - 6 * k)} ${n1(y - 8 * k)} Q${n1(x - 9 * k)} ${y} ${n1(x - 4 * k)} ${n1(y + 8 * k)} M${n1(x + 5 * k)} ${n1(y - 8 * k)} Q${n1(x + 8 * k)} ${y} ${n1(x + 3 * k)} ${n1(y + 8 * k)}`, s.d, 2, 0.8); }
  if (s.k === 'long' || s.k === 'fringe') out += tube(0.84, 14, s.c) + (s.fur ? end(puff([[0, -6, 5.5], [0, 6, 5.5], [2, 0, 6]], '#fff', 2.6)) : cuff(s.d));
  if (s.k === 'fringe') { const q = part(a, 0.8); out += list(5, (i) => { const e = part(q, 0.3 + i * 0.16), d = `M${n1(e[4])} ${n1(e[5] + 5)} l${side * 3} 12`; return ln(d, INK, 5) + ln(d, s.l === s.c ? s.d : s.l, 2.6); }).join(''); }
  if (s.k === 'juliet') out += tube(0.84, 12, s.c) + cuff(s.l) + ci(a[0] + side * 3, a[1] + 4, 15, s.c, 3) + ln(`M${a[0] + side * 3 - 6} ${a[1] - 5} q-3 9 2 17 M${a[0] + side * 3 + 5} ${a[1] - 5} q3 9 -2 17`, s.d, 2, 0.8);
  if (s.k === 'balloon') out += tube(0.8, 20, s.c) + spot(0.8)(ln('M-22 -6 Q-12 -9 -4 -5 M-22 5 Q-12 8 -4 4', s.d, 2, 0.7) + p('M-3 -8 H5 V8 H-3 Z', s.l, 2.5));
  if (s.k === 'bell') out += tube(0.6, 14, s.c) + spot(0.62)(p('M-3 -7.5 L25 -17 Q30 0 25 17 L-3 7.5 Z', s.c, 3) + fl('M20 -15.2 L25 -17 Q30 0 25 17 L20 15.2 Q24 0 20 -15.2 Z', s.l || s.d));
  if (s.k === 'ruffle') out += tube(0.76, 14, s.c) + spot(0.76)(p('M-3 -8 C4 -15 10 -17 15 -14 Q20 -9 15 -5 Q21 0 15 5 Q20 10 15 14 C10 17 4 15 -3 8 Z', s.l || s.c, 2.6));
  if (s.k === 'sheer') out += tube(0.84, 14, s.c, 0.5) + cuff(s.c);
  if (s.k === 'glove') out += glove(0.56, s.c);
  const wrist = (g?.wrist ? spot(g.cover ? 1 - g.cover * 0.92 : 0.88)(g.wrist) : '') + (g?.hand ? at(hx, hy, 0.86, g.hand, n1(heading(a) - 90)) : '');
  return on_(m?.of, skin) + on_('wrist', g?.cover ? glove(g.cover, g.c, !g.skin) : '') + on_(s.of, out) + on_('wrist', wrist);
}
const TORSO = 'M110 114 L110 133 C109 140 101 141 95 145 C91 148 92 152 94 158 L103 182 C102 192 98 200 97 210 L143 210 C142 200 138 192 137 182 L146 158 C148 152 149 148 145 145 C139 141 131 140 130 133 L130 114 Z';
const LEG = 'M131 206 C133 236 132 270 132 303';

// ======================================================================== a friend beside the model (v53: each one drawn, in its own size)
// It stands at the left edge of the picture: a horse or an elephant behind the skirt, a cat in front of it, and one that flies is up in the
// air. (How wide it is comes from runway-boxes.js)
const palBox = (shape) => (BOXES[shape] || '-40 -80 80 84').split(' ').map(Number);
const palArt = (shape) => `<g transform="scale(${PALS[shape][0]})">${PALS[shape][1]()}</g>`;
const GROUND = 323;
// near: so much closer to the model (at the edge of a screen, so that it is not cut off)
function beside(shape, near = 0) {
  const [x, , w] = palBox(shape), up = FLY[shape] || 0, at = Math.max(-11 - x, 21 - x - w / 2) + near, mid = at + x + w / 2;
  return { behind: BEHIND.has(shape), art: `<ellipse cx="${n1(mid)}" cy="${GROUND - 1}" rx="${n1(Math.min(44, w * (up ? 0.26 : 0.44)))}" ry="${up ? 4 : 5.5}" fill="${INK}" opacity=".13"/><g transform="translate(${n1(at)} ${GROUND - up})"><g class="rw-pal${up ? ' fly' : ''}">${palArt(shape)}</g></g>` };
}
const OVER = new Set(['foreheadgem', 'foreheadstar', 'foreheadmoon']); // (jewels on the forehead lie over the hair)

// ======================================================================== putting it together
const START = { m: '#eef1f8', l: '#ffffff', d: '#b7c3da' }; // the plain things a show starts in
const dressed = (x, c) => (x.art[0] === 'dr' ? dressFrom(x.art[1], c, x.style) : x.art[0] === 'su' ? suitFrom(x.art[1], c, x.style)
  : (() => { const d = (DRESSES[x.shape] || DRESSES.starter)(c, () => ''); return x.style ? { ...d, sleeve: sleeveOf(x.style, c) } : d; })());
const topped = (x, c) => (x.art[0] === 'tee' ? topFrom('crew hip short noline', c, x.style, [x.art[1], x.trim ? { ...FAM[x.trim], k: x.trim } : trueColor(x.art[1])]) : topFrom(x.art[1], c, x.style));
// What is worn from the neck down: { tucked, skirt, top, sleeve, straps, bib, legs } (tucked: a top that goes into the skirt). A dress; or
// else a top and what goes with it, and whichever of the two is missing is plain
function clothesOf(w, m, defs) {
  const old = pieceOf(w.fabric), d = pieceOf(w.dress);
  if (d || !(w.top || w.bottom)) {
    const x = d && old ? { ...d, fam: old.fam, pattern: old.shape } : d; // (a look from before v48: its fabric had the color, and a pattern)
    return x ? dressed(x, paint(x, m, defs)) : { ...DRESSES.starter(START, () => '') };
  }
  const t = pieceOf(w.top), b = pieceOf(w.bottom), T = t ? topped(t, paint(t, m, defs)) : topFrom('crew hip short noline', START), B = b ? bottomFrom(b.art[1], paint(b, m, defs)) : bottomFrom('skater nowaist', START);
  return B.tuck && !T.loose ? { tucked: T.top, skirt: B.skirt, top: '', sleeve: T.sleeve, straps: T.straps, bib: B.bib } : { skirt: B.skirt, top: T.top, sleeve: T.sleeve, straps: T.straps, bib: B.bib };
}
export const DOLL_BOX = '-12 -24 264 354';
// The model in a look. w: { slot: piece id }. only: 'head' (hair and what is on it) or 'dress', for a piece's own picture.
// friend: a picture (SVG) for the child's own monster, when it walks along.
export function dollSVG({ model, w = {} }, { pose = 'stand', mood = 'smile', cls = '', box = DOLL_BOX, only = '', friend = '', near = 0 } = {}) {
  const own = modelOf(model), P = POSES[pose] || POSES.stand, defs = [], bx = pieceOf(w.body), bc = bx && paint(bx, own, defs);
  const m = bc ? { ...own, skin: bc.m, shade: bc.d, of: 'body' } : own; // (magic skin)
  const pc = (slot) => pieceOf(w[slot]);
  const draw = (slot, ...more) => { const x = pc(slot), f = x && drawing(x); return f ? f(paint(x, m, defs), ...more) : null; };
  const wrap = (body) => `<svg class="rw-doll ${cls}" viewBox="${box}" aria-hidden="true">${withDefs(defs)}${body}</svg>`;

  // ---- the head
  const hx = pc('hair'), hc = hx ? paint(hx, m, defs) : m.hair, front = (name, own) => FRONTS[hx?.style]?.[1](hc) || own || (FRONTS[name] || FRONTS.sweep)[1](hc);
  const hs = (hx && drawing(hx) ? drawing(hx) : HAIRS[m.style])(hc, front);
  const pt = pc('paint'), ey = pc('eyes'), eyeArt = ey && drawing(ey), eyeC = ey && paint(ey, m, defs);
  const er = draw('ears'), earrings = er ? at(82, 99, 1, er) + at(158, 99, 1, er) : '';
  const painted = on_('paint', draw('paint')), over = OVER.has(pt?.art[1]), face = head(m, mood, { eye: eyeArt ? (x) => eyeArt(x, eyeC, m) : null, paint: over ? '' : painted, under: UNDER.has(pt?.art[1]) });
  const headArt = `<g class="rw-head">${on_(m.of, face)}${on_('hair', hs.front + (hs.low || ''))}${over ? painted : ''}${on_('clip', draw('clip'))}${on_('glasses', draw('glasses'))}${on_('ears', earrings)}${on_('crown', draw('crown', m))}</g>`;
  if (only === 'head') return wrap(`${hs.back}${fl('M110 112 V136 H130 V112 Z', m.skin)}${headArt}`);

  // ---- from the neck down
  const on = clothesOf(w, m, defs), jx = pc('jacket'), jk = jx ? jacketFrom(jx.art[1], paint(jx, m, defs), jx.style) : null;
  const low = w.dress || !w.bottom ? 'dress' : 'bottom', high = w.dress || !w.top ? 'dress' : 'top', sl = { ...(jk?.sleeve || on.sleeve), of: jk?.sleeve ? 'jacket' : high };
  const clothes = `<g class="rw-skirt" data-s="${low}">${on_(high, on.tucked)}${on.skirt}</g>${on_(high, (on.straps ? straps(on.straps) : '') + on.top)}${on_(low, on.bib)}`;
  if (only === 'dress') return wrap(`${clothes}${arm(POSES.stand.L, null, sl)}${arm(POSES.stand.free, null, sl)}`);
  const back = draw('back', m) || {}, shoe = draw('shoes', m) || SHOES.starter();
  const sx = pc('socks'), sc = sx && paint(sx, m, defs), sock = sx ? drawing(sx) : null; // (two-color tights: the other leg in the second color)
  const legs = on_(on.legs ? high : m.of, both(ln(LEG, INK, 19) + ln(LEG, on.legs || m.skin, 13.4))) + (sock ? mir(sock(sx.art[1] === 'twotone' ? { ...sc, m: sc.l, l: sc.m } : sc)) + sock(sc) : '');
  const gx = pc('wrist'), gc = gx && paint(gx, m, defs), g = gx ? { ...drawing(gx)(gc), c: gc.m } : null;
  const hand = pc('hand'), item = draw('hand', m), R = item ? P.R : P.free, [skin, of] = g?.cover && !g.skin ? [g.c, 'wrist'] : sl.k === 'glove' ? [sl.c, sl.of] : [m.skin, m.of];
  const held = item ? at(R[4], R[5], 1, item, P.item) + on_(of, ci(R[4], R[5], 7, skin, 2.8)) + on_('wrist', g?.hand && at(R[4], R[5], 0.72, g.hand, 200)) : '';
  const bagC = pc('bag') && paint(pc('bag'), m, defs), STRAP = 'M139 146 C128 172 110 194 91 214';
  const bag = bagC ? on_('bag', ln(STRAP, INK, 6.6) + ln(STRAP, bagC.d, 3) + at(86, 230, 0.94, drawing(pc('bag'))(bagC), 6)) : '';
  const left = `<g class="rw-arm">${arm(P.L, m, sl, g)}</g>`;
  const f = pc('friend'), pal = !f ? null : !f.own ? beside(f.shape, near) : friend ? { art: `<g class="rw-pal">${friend.replace('<svg', `<svg x="${near - 14}" y="246" width="76" height="80"`)}</g>` } : null;
  return wrap(`<ellipse class="rw-shadow" cx="120" cy="319" rx="62" ry="8" fill="${INK}" opacity=".15"/>${on_('magic', draw('magic', m))}<g class="rw-back" data-s="back">${back.back || ''}</g>${on_('hair', hs.back)}${on_('jacket', jk?.under)}${pal?.behind ? on_('friend', pal.art) : ''}${sx ? on_('socks', legs) : legs}${on_('shoes', both(shoe))}
    ${on_(m.of, p(TORSO, m.skin) + fl('M110.5 121 C114 131 126 131 129.5 121 V129 C126 137 114 137 110.5 129 Z', m.shade, 0.75))}${clothes}${on_('belt', draw('belt'))}${on_('jacket', jk?.front)}${on_('back', back.front)}${on_('neck', draw('neck', m))}${bag}
    ${P.near ? '' : left}<g class="rw-arm">${arm(R, m, sl, hand && item ? (g ? { ...g, hand: '' } : null) : g)}</g>${headArt}${P.near ? left : ''}${on_('hand', held)}${pal && !pal.behind ? on_('friend', pal.art) : ''}`);
}
// The littlest children's hearts (runway-sizes.js), in the color a show asks for: an empty one waits, a full one smiles
export const heartSVG = (color, full = true) => { const c = FAM[color] || FAM.pink; return `<svg class="rw-heart${full ? ' full' : ''}" viewBox="0 0 64 60" aria-hidden="true"><path d="M32 55 C10 39 4 28 4 18 C4 9 11 4 18 4 C25 4 30 8 32 15 C34 8 39 4 46 4 C53 4 60 9 60 18 C60 28 54 39 32 55 Z" fill="${full ? c.m : c.l}" stroke="${full ? INK : c.d}" stroke-width="${full ? 4 : 3.5}"${full ? '' : ' stroke-dasharray="7 6"'} stroke-linejoin="round" stroke-linecap="round"/>${full ? `${ci(23, 24, 3, INK)}${ci(41, 24, 3, INK)}${ln('M25 32 Q32 39.5 39 32', INK, 3.4)}` : ''}</svg>`; };
export const heartsHTML = (color, have, of = 3) => Array.from({ length: of }, (_, i) => heartSVG(color, i < have)).join('');

// ======================================================================== one thing's own picture, for a card
const ALONE = { muffs: '51 -14 138 138', headset: '51 -14 138 138', scarf: '66 126 108 108', sash: '62 126 116 116' }; // (the bigger hats and scarves)
const FACE_HAIR = 'hr-topknot.natural'; // (off the face, so that all of it shows)
const LONG_BOTTOM = /^(maxi|straight|wide|slim|flare|jogger|harem|capri|midi|spiral|shard|pleatlong|highlow|hanky|gores|rose|pumpkin|jelly|feather|leafy|cloud|slant|sarong|swing|bubble|bows|scallop|trumpet|strips)/;
const HANDLE = 'M-15 -6 C-17 -58 17 -58 15 -6';
const JACKET_BOX = { long: '46 124 148 160', floor: '40 124 160 194', tails: '46 124 148 166', poncho: '50 124 140 104', shawl: '58 124 124 110' };
// What is worn on the head or the face is shown on this model's head, and the rest alone. alone: a hat or a necklace too,
// without the model (the closet's cards, and to count things by color).
// (the slots whose pictures are measured by tools/runway-boxes.mjs: the others are shown on a head, or are the child's own monster)
export const BOXED = (s) => !s.own && !['hair', 'body', 'paint', 'eyes', 'glasses', 'wrist', 'socks'].includes(s.slot);
export function pieceSVG(id, { model, w = {}, friend = '', alone = false } = {}) {
  const x = pieceOf(id), m = modelOf(model);
  if (!x) return '';
  const defs = [], wrap = (box, body, cls = '') => `<svg class="rw-piece ${cls}" viewBox="${BOXES[x.shape] || box}" aria-hidden="true">${withDefs(defs)}${body}</svg>`;
  const doll = (look, only, box, crop = true) => dollSVG({ model, w: look }, { only, box, cls: crop ? 'rw-piece rw-crop' : 'rw-piece' }), sleeves = (s) => arm(POSES.stand.L, null, s) + arm(POSES.stand.free, null, s);
  if (x.slot === 'fabric') return doll({ dress: w.dress, fabric: id }, 'dress', '30 118 180 204', false);
  if (x.slot === 'dress') return doll({ dress: id }, 'dress', BOXES[x.shape] || '30 118 180 204', false);
  if (x.slot === 'hair') return doll({ hair: id }, 'head', x.tags.includes('long') ? '6 -26 228 254' : '30 -30 180 178', false);
  if (x.slot === 'body') return doll({ hair: FACE_HAIR, body: id }, 'head', '64 34 112 106');
  if (['paint', 'eyes', 'glasses'].includes(x.slot)) return doll({ hair: FACE_HAIR, [x.slot]: id }, 'head', { paint: '74 48 92 80', eyes: '84 66 72 54', glasses: '66 48 108 84' }[x.slot]);
  if (!alone && x.slot === 'crown') return doll({ hair: w.hair, crown: id }, 'head', '46 -24 148 156');
  if (!alone && x.slot === 'neck') return doll({ ...w, hair: null, back: null, magic: null, hand: null, bag: null, friend: null, jacket: null, neck: id }, '', '78 121 84 84');
  const c = paint(x, m, defs), art = drawing(x);
  switch (x.slot) {
    case 'top': { const t = topped(x, c); return wrap('54 122 132 112', `${t.straps ? straps(t.straps) : ''}${t.top}${sleeves(t.sleeve)}`); }
    case 'bottom': { const b = bottomFrom(x.art[1], c), r = x.art[1]; return wrap(/bib/.test(r) ? (/^(short|skater)/.test(r) ? '56 128 128 128' : '34 132 172 180') : /^tutuflat/.test(r) ? '24 146 192 96' : /^(ball|goresball|tierball|hoop|trumpetfrill)/.test(r) ? '32 162 176 160' : LONG_BOTTOM.test(r) ? '46 170 148 148' : '58 164 124 104', b.skirt + b.bib); }
    case 'jacket': { const j = jacketFrom(x.art[1], c, x.style), cut = x.art[1].split(' ')[0]; return wrap(JACKET_BOX[cut] || '60 126 120 88', `${j.under || ''}${j.sleeve ? sleeves(j.sleeve) : ''}${j.front}`); }
    case 'belt': return wrap(x.art[1] === 'bowback' ? '62 148 116 90' : '80 150 80 76', art(c));
    case 'crown': return wrap(ALONE[x.shape] || '58 -28 124 124', art(c, m));
    case 'clip': { const from = x.shape === 'ht-flyclips' ? 130 : 119; defs.push(`<clipPath id="rwHalf${from}"><rect x="${from}" y="-60" width="200" height="300"/></clipPath>`); return wrap('112 14 62 62', `<g clip-path="url(#rwHalf${from})">${art(c)}</g>`); } // (they go on both sides of the head: a card shows one)
    case 'neck': return wrap(ALONE[x.shape] || '82 122 76 76', art(c, m));
    case 'back': { const b = art(c, m); return wrap('-6 24 252 300', (b.back || '') + (b.front || '')); }
    case 'shoes': { const one = art(c, m); return wrap('54 244 132 86', `<g transform="translate(-9 0)">${mir(one)}</g><g transform="translate(9 0)">${one}</g>`); }
    case 'socks': { const leg = ln(LEG, INK, 19) + ln(LEG, m.skin, 13.4); return wrap('72 204 96 112', mir(leg + art(x.art[1] === 'twotone' ? { ...c, m: c.l, l: c.m } : c)) + leg + art(c)); }
    case 'hand': return wrap(HAND_BOX[x.shape] || HAND_BOX2[x.art[1]] || '-36 -82 72 108', art(c, m));
    case 'bag': return wrap('-30 -52 60 82', ln(HANDLE, INK, 6) + ln(HANDLE, c.d, 2.8) + art(c));
    case 'ears': { const gap = x.art[1] === 'bighoops' ? 19 : 12; return wrap('-24 -8 48 46', at(-gap, 0, 1, art(c)) + at(gap, 0, 1, art(c))); }
    case 'wrist': { const g = { ...art(c), c: c.m }, far = g.cover > 0.4; return wrap(far ? '-32 -62 64 78' : '-23 -34 46 50', arm([0, -84, 0, -40, 0, 0], m, {}, g)); }
    case 'magic': return x.art[0] === 'sc' ? wrap('-12 -24 264 354', art(c, m), 'rw-crop') : wrap('0 0 100 100', art(c, m, CLOSE), 'rw-crop');
    default: { // a friend: a small one looks small on its card, too
      if (x.own) return friend;
      const [a, b, W, H] = palBox(x.shape), S = Math.max(76, W, H);
      return `<svg class="rw-piece" viewBox="${n1(a - (S - W) / 2)} ${n1(b - (S - H) / 2)} ${S} ${S}" aria-hidden="true">${palArt(x.shape)}</svg>`;
    }
  }
}
// (v50) What can be changed about a thing, the way it is now: a second color only while it changes something. A third of the things have
// nothing in one; on some of those a pattern takes it, or sleeves with cuffs do. (Two cards are compared, one in red and one in blue. In
// a galaxy it is only a faint cloud: that alone doesn't count)
const inTrim = (id, trim) => pieceSVG(change(id, { trim }), { alone: true }).replace(/\brw\d+/g, '');
const takesTrim = (id) => { const x = pieceOf(id).pattern === 'galaxyprint' ? change(id, { pattern: '' }) : id; return inTrim(x, 'red') !== inTrim(x, 'blue'); };
export const changesNow = (id) => changesOf(pieceOf(id).shape).filter((x) => x !== 'trim' || takesTrim(id));
// a small square of a pattern on a color, for the closet
export function clothSVG(pattern, fam = 'pink', trim = '') {
  const defs = [], c = paint({ slot: 'top', fam, trim, pattern }, modelOf(), defs);
  return `<svg class="rw-cloth" viewBox="0 0 52 52" aria-hidden="true">${withDefs(defs)}<rect width="52" height="52" fill="${c.m}"/></svg>`;
}
export const drawnShape = (shape) => { const s = SHAPES[shape], x = { ...s, shape }; return s.slot === 'body' ? true : s.slot === 'friend' ? !!(PALS[shape] || s.own) : s.slot === 'dress' && s.art[0] === 'first' ? !!DRESSES[shape] : ['dr', 'su', 'tee', 'tp', 'bo', 'jk'].includes(s.art[0]) || !!drawing(x); }; // (tests: every thing has a drawing)
