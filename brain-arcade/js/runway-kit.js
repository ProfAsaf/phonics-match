// Royal Runway's drawing tools: the app's outlined style (dark outlines, flat fills, a little shading) as short helpers
// that give pieces of SVG, and a library of small pictures (I: hearts, cats, cherries...) that the clothes, bags, jewels,
// patterns and magic share. Everything the closet holds is drawn with these (runway-clothes.js, runway-hair.js,
// runway-extras.js), in a color c: m main, l light (or the second color, when one is picked), d dark. No DOM here.
export const INK = '#2b2d42', GOLD = '#ffd445', GOLD_D = '#dc9f14';
export const n1 = (n) => Math.round(n * 10) / 10;
export const op = (o) => (o < 1 ? ` opacity="${o}"` : '');
export const p = (d, f, w = 3) => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
export const ln = (d, c = INK, w = 2.5, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${op(o)}/>`;
export const fl = (d, c, o = 1) => `<path d="${d}" fill="${c}"${op(o)}/>`;
export const ci = (x, y, r, c, w = 0, o = 1) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${c}"${w ? ` stroke="${INK}" stroke-width="${w}"` : ''}${op(o)}/>`;
export const el = (x, y, rx, ry, c, w = 0, rot = 0, o = 1) => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${c}"${w ? ` stroke="${INK}" stroke-width="${w}"` : ''}${rot ? ` transform="rotate(${rot} ${n1(x)} ${n1(y)})"` : ''}${op(o)}/>`;
export const mir = (s) => `<g transform="matrix(-1 0 0 1 240 0)">${s}</g>`;
export const both = (s) => mir(s) + s;
export const at = (x, y, s, body, rot = 0) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${rot}) scale(${s})">${body}</g>`;
// round shapes merged into one outlined puff: every outline first, then every fill over them
export const puff = (cs, c, w = 3) => cs.map(([x, y, r]) => ci(x, y, r + w / 2, INK)).join('') + cs.map(([x, y, r]) => ci(x, y, r - w / 2, c)).join('');
export const row = (n, f) => Array.from({ length: n }, (_, i) => f(i, n > 1 ? i / (n - 1) : 0)).join('');
export const list = (n, f) => Array.from({ length: n }, (_, i) => f(i, n > 1 ? i / (n - 1) : 0));

// ---- motifs, each in a box from -10 to 10
export const M = {
  spark: 'M0 -10 Q1.6 -1.6 10 0 Q1.6 1.6 0 10 Q-1.6 1.6 -10 0 Q-1.6 -1.6 0 -10 Z',
  star: `M${list(10, (i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 4.7 : 10; return `${n1(r * Math.cos(a))} ${n1(r * Math.sin(a))}`; }).join(' L')} Z`,
  heart: 'M0 9 C-13 0 -10.5 -9 -5 -9 C-1.8 -9 0 -6.5 0 -5 C0 -6.5 1.8 -9 5 -9 C10.5 -9 13 0 0 9 Z',
  moon: 'M3 -9.5 A9.8 9.8 0 1 0 9 5 A8 8 0 1 1 3 -9.5 Z',
  leaf: 'M0 10 C-8 4 -7 -6 0 -10 C7 -6 8 4 0 10 Z',
  flame: 'M0 10 C-8.5 8.5 -8.5 0 -4 -4.5 C-3.5 -1.5 -2 -0.5 -0.5 -1.5 C1 -5 -1.5 -8 0 -11 C6 -7 10 1 7 6 C5.5 9 3 10 0 10 Z',
  gem: 'M-8 -4 L-4 -8 H4 L8 -4 L0 9 Z',
  petal: 'M0 9 C-9 2 -5.5 -9 0 -9 C5.5 -9 9 2 0 9 Z',
  crown: 'M-8.5 7 L-10 -5.5 L-4.6 0.6 L0 -8.5 L4.6 0.6 L10 -5.5 L8.5 7 Z',
  shell: 'M-2.5 9 H2.5 L9.5 -1 C10.5 -6 6.8 -7.6 5.2 -5.4 C4.6 -9 0.6 -10 0 -7 C-0.6 -10 -4.6 -9 -5.2 -5.4 C-6.8 -7.6 -10.5 -6 -9.5 -1 Z',
};
export const mo = (d, x, y, r, c, w = 0, rot = 0, o = 1) => `<path d="${d}" transform="translate(${n1(x)} ${n1(y)}) rotate(${rot}) scale(${n1(r * 10) / 100})" fill="${c}"${w ? ` stroke="${INK}" stroke-width="${n1((w * 10) / r)}" stroke-linejoin="round"` : ''}${op(o)}/>`;
export const flower = (x, y, r, c, mid = GOLD, w = 2) => { const ps = list(5, (i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; return [x + r * 0.52 * Math.cos(a), y + r * 0.52 * Math.sin(a)]; }); return (w ? ps.map(([a, b]) => ci(a, b, r * 0.46 + w, INK)).join('') : '') + ps.map(([a, b]) => ci(a, b, r * 0.46, c)).join('') + ci(x, y, r * 0.3, mid, w * 0.6); };
export const shell = (x, y, r, c, w = 2.5, rot = 0) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${rot}) scale(${n1(r * 10) / 100})"><path d="${M.shell}" fill="${c.m}" stroke="${INK}" stroke-width="${n1((w * 10) / r)}" stroke-linejoin="round"/><path d="M0 7 V-4 M-1.5 7 L-5.4 -3 M1.5 7 L5.4 -3" stroke="${c.d}" stroke-width="1.4" fill="none" stroke-linecap="round"/></g>`;
export const flake = (x, y, r, c, w = 2) => ln(list(3, (i) => { const a = (i * Math.PI) / 3 + Math.PI / 6, X = Math.cos(a) * r, Y = Math.sin(a) * r; return `M${n1(x - X)} ${n1(y - Y)} L${n1(x + X)} ${n1(y + Y)}`; }).join(' ') + list(6, (i) => { const a = (i * Math.PI) / 3 + Math.PI / 6, q = (k, b) => `${n1(x + Math.cos(a + b) * r * k)} ${n1(y + Math.sin(a + b) * r * k)}`; return ` M${q(0.95, 0.38)} L${q(0.55, 0)} L${q(0.95, -0.38)}`; }).join(''), c, w);
export const note = (x, y, r, c, w = 0) => at(x, y, n1(r) / 10, (w ? el(-3, 6, 4.2, 3.3, c, (w * 20) / r, -20) + ln('M0.8 5 V-8 C5 -7 7 -3 5 1', INK, 2.4 + (w * 20) / r) : '') + el(-3, 6, 4.2, 3.3, c, 0, -20) + ln('M0.8 5 V-8 C5 -7 7 -3 5 1', c, 2.4));
export const candy = (x, y, r, c, w = 2, rot = 0) => at(x, y, r / 10, p('M4 0 L10 -5 L9 0 L10 5 Z M-4 0 L-10 -5 L-9 0 L-10 5 Z', c.l, (w * 10) / r) + ci(0, 0, 5.6, c.m, (w * 10) / r) + ln('M-2.6 -3 Q0 0 -1 4 M2 -4 Q4 0 2.4 3.6', '#fff', 1.6), rot);
export const bubble = (x, y, r, c, w = 2) => ci(x, y, r, c.l, 0, 0.55) + `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="none" stroke="${c.d}" stroke-width="${w}"/>` + ln(`M${n1(x - r * 0.55)} ${n1(y - r * 0.1)} Q${n1(x - r * 0.5)} ${n1(y - r * 0.55)} ${n1(x - r * 0.05)} ${n1(y - r * 0.6)}`, '#fff', w * 1.2);
export const fish = (x, y, r, c, w = 2, rot = 0) => at(x, y, r / 10, p('M-5 0 L-12 -6 L-11 0 L-12 6 Z', c.d, (w * 10) / r) + p('M-7 0 C-3 -7.5 6 -7.5 9.5 0 C6 7.5 -3 7.5 -7 0 Z', c.m, (w * 10) / r) + ci(4.6, -1.6, 1.5, INK), rot);
export const glint = (l, c = '#fff') => l.map(([x, y, r]) => mo(M.spark, x, y, r, c)).join(''); // what counts as sparkling has these
export const jewel = (x, y, r, c) => mo(M.gem, x, y, r, c, 1.8) + ln(`M${x - r * 0.4} ${y - r * 0.35} H${x + r * 0.4}`, '#fff', 1.4, 0.8);
export const rbow = ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#5cacf6', '#a97df2'];
export const bow = (x, y, r, c, w = 2.6) => at(x, y, r / 10, p('M0 0 C-4 -9 -14 -9 -13 0 C-14 9 -4 9 0 0 Z M0 0 C4 -9 14 -9 13 0 C14 9 4 9 0 0 Z', c.m, (w * 10) / r) + ln('M-4 -1 L-9 -2 M4 -1 L9 -2', c.d, 1.6) + ci(0, 0, 3.4, c.l, (w * 10) / r));
export function mirrorX(d) { let i = 0; return d.replace(/-?\d+(\.\d+)?/g, (v) => (i++ % 2 === 0 ? String(n1(240 - Number(v))) : v)); } // (absolute points only)
export const poly = (n, R, r, turn = 0) => `M${list(n * 2, (i) => { const a = -Math.PI / 2 + turn + (i * Math.PI) / n, k = i % 2 ? r : R; return `${n1(k * Math.cos(a))} ${n1(k * Math.sin(a))}`; }).join(' L')} Z`; // a star with n points
export const G = { m: GOLD, l: '#fff2b8', d: GOLD_D }, WHITE = { m: '#fbfcff', l: '#ffffff', d: '#bccde6' }, GREEN = { m: '#69c86e', l: '#c6f2cd', d: '#4fae57' }, RED = { m: '#ef3b52', l: '#ffb3ba', d: '#b92e44' };
const PINK = '#ff8fb8', SKY = '#e2f3ff', COOKIE = '#e9b26e', EYES = (y = 0, x = 3.4) => ci(-x, y, 1.35, INK) + ci(x, y, 1.35, INK);
const two = (d, c, a, w) => ln(d, INK, a + 2 * w) + ln(d, c, a); // a line with an outline of its own

// ---- small pictures, each in a box from -10 to 10: a color c, an outline w wide (in the box's own size)
export const I = {
  heart: (c, w) => p(M.heart, c.m, w) + ln('M-6.4 -3.4 Q-6 -6.2 -3.6 -6.2', '#fff', 1.6, 0.85),
  star: (c, w) => p(M.star, c.m, w) + mo(M.star, 0, -0.2, 4.6, c.l),
  moon: (c, w) => p(M.moon, c.m, w) + ln('M-6.4 -2 Q-6.4 2.6 -3.4 5.4', c.l, 1.5, 0.9),
  sun: (c, w) => p(poly(10, 10.8, 7.2), c.m, w) + ci(0, 0, 5.2, c.l) + EYES(-0.8, 1.9) + ln('M-1.6 1.4 Q0 3 1.6 1.4', INK, 1.1),
  spark: (c, w) => p(M.spark, c.m, w),
  flower: (c, w) => flower(0, 0, 10.5, c.m, GOLD, w),
  daisy: (c, w) => row(9, (i) => el(0, -6.4, 2.7, 4.2, c.m, w, 0).replace('<ellipse', `<ellipse transform="rotate(${i * 40})"`)) + ci(0, 0, 3.6, GOLD, w * 0.8),
  sunflower: (c, w) => row(12, (i) => `<g transform="rotate(${i * 30})">${p('M0 -10.6 C3.4 -7 2.4 -4.6 0 -3 C-2.4 -4.6 -3.4 -7 0 -10.6 Z', i % 2 ? c.d : c.m, w * 0.8)}</g>`) + ci(0, 0, 4.7, '#8a5630', w * 0.8) + ln('M-2.4 -1.4 L1.4 2.4 M-1 -2.6 L2.6 1', '#b98050', 1),
  rose: (c, w) => mo(M.leaf, -8, 5, 5, GREEN.m, w * 0.5, -110) + mo(M.leaf, 8, 5, 5, GREEN.d, w * 0.5, 110) + ci(0, 0, 8.4, c.m, w) + ln('M-6 -2.4 C-4 -7.4 4 -7.4 6 -2.4 M-6.4 2 C-3 7 4 6.4 6.6 1 M-2.8 0.4 C-2.8 -3.4 3 -3.4 2.6 0.4 C2.2 2.8 -1.2 2.6 -0.6 0.4', c.d, 1.5),
  tulip: (c, w) => two('M0 4 V10', GREEN.d, 1.4, w * 0.8) + p('M0 9 C-5 9 -7 6 -7.4 3 C-4 3.4 -1 6 0 9 Z', GREEN.m, w * 0.8) + p('M-6.4 -8 L-3 -5 L0 -9.6 L3 -5 L6.4 -8 C7.4 0 4.6 5 0 5 C-4.6 5 -7.4 0 -6.4 -8 Z', c.m, w) + ln('M-2.6 -4 C-3 0 -2 3 0 4.4 M2.6 -4 C3 0 2 3 0 4.4', c.d, 1.1),
  leaf: (c, w) => p(M.leaf, c.m, w) + ln('M0 8 V-5 M0 3 L-3.4 -0.4 M0 3 L3.4 -0.4 M0 -1 L-2.8 -4 M0 -1 L2.8 -4', c.d, 1.1),
  clover: (c, w) => two('M0 2 C0 6 2 8 3.4 9.6', c.d, 1.4, w) + row(4, (i) => `<g transform="rotate(${45 + i * 90})">${mo(M.heart, 0, -5, 4.7, c.m, w * 0.47)}</g>`) + row(4, (i) => `<g transform="rotate(${45 + i * 90})">${ln('M0 -2 V-5', c.l, 1)}</g>`),
  butterfly: (c, w) => both0(p('M0.6 -1 C2 -9.6 9.4 -11 10.4 -6 C10.8 -1.6 6 1 0.6 1 Z', c.m, w) + p('M0.6 1 C5 0.6 9 3.6 7.4 7.4 C5.4 10.4 1.4 7.4 0.6 1 Z', c.m, w) + ci(6.6, -5.4, 2, c.l) + ci(4.6, 5, 1.4, c.l)) + ln('M0 -5 L-2.4 -9.4 M0 -5 L2.4 -9.4', INK, 1) + el(0, 0.6, 1.3, 5.6, INK),
  bee: (c, w) => el(-2.6, -6, 3, 4.4, SKY, w, -24) + el(3.4, -6, 3, 4.4, SKY, w, 24) + el(0, 1.6, 8.8, 5.9, c.m, w) + fl('M-3.4 -3.9 C-4.6 0 -4.6 4 -3.4 6.9 L-0.6 7.4 C-1.6 3.4 -1.6 -0.6 -0.6 -4.4 Z M2.4 -4.2 C1.6 0 1.6 4 2.4 7.2 L5 6.4 C4.4 3 4.4 0 5 -3.4 Z', INK) + ci(-6.2, 0.6, 1.2, INK),
  ladybug: (c, w) => ci(0, -6, 4, INK) + ci(0, 1, 8.2, c.m, w) + ln('M0 -7 V9', INK, 1.5) + [[-4, -1.6], [4, -1.6], [-3.6, 4], [3.6, 4]].map(([x, y]) => ci(x, y, 1.6, INK)).join('') + ci(-1.7, -7, 0.9, '#fff') + ci(1.7, -7, 0.9, '#fff'),
  cloud: (c, w) => puff([[-5.8, 2, 4.4], [-1.4, -2, 5.6], [5.4, 1.6, 4.8], [0.4, 2.8, 4.4]], c.m, w) + ln('M-4.4 -2.4 Q-3 -5 -0.4 -5', c.l, 1.3, 0.9),
  bolt: (c, w) => p('M2.4 -10.4 L-7 2 H-1.4 L-3.4 10.4 L7 -3.4 H1.2 L5.4 -10.4 Z', c.m, w),
  drop: (c, w) => p('M0 -10.4 C5 -3.4 7 0 7 3.4 A7 7 0 1 1 -7 3.4 C-7 0 -5 -3.4 0 -10.4 Z', c.m, w) + ln('M-3.8 3.4 Q-3.4 6.4 -0.6 7', '#fff', 1.6, 0.85),
  flake: (c, w) => flake(0, 0, 10, INK, 2 + 2 * w) + flake(0, 0, 10, c.m, 2.2),
  rainbow: (c, w) => { const k = c.k === 'rainbow' || c.k === 'natural' ? ['#ff6b6b', '#ffe066', '#5cacf6'] : [c.m, c.l, c.d], arc = (r) => `M${-r} 6 A${r} ${r + 2} 0 0 1 ${r} 6`; return ln(arc(6.6), INK, 7.6 + 2 * w) + [9.2, 6.7, 4.2].map((r, i) => ln(arc(r), k[i], 2.6)).join('') + puff([[-8.4, 6.6, 2.6], [-5.4, 7.2, 2.6], [5.4, 7.2, 2.6], [8.4, 6.6, 2.6]], '#fff', w * 0.8); },
  planet: (c, w) => ci(0, 0, 6.8, c.m, w) + ln('M-5 -2.6 Q0 -0.6 5.4 -3 M-6 1.6 Q-2 3.4 2 2.8', c.d, 1.5, 0.8) + two('M-6.4 -0.8 C-13 4.4 -8 6.6 0 3 C8 -0.6 12.4 -6.4 6 -4.6', c.l, 1.9, w * 0.8),
  rocket: (c, w) => mo(M.flame, 0, 9, 3.6, '#ff9d47', w * 0.36, 180) + p('M-3.6 1 L-8 5.4 L-6.6 8 L-3 6 Z M3.6 1 L8 5.4 L6.6 8 L3 6 Z', c.m, w) + p('M0 -11 C5.4 -6.4 5 2.4 3.4 6.6 H-3.4 C-5 2.4 -5.4 -6.4 0 -11 Z', c.l, w) + fl('M0 -11 C2.4 -9 3.6 -7 4.1 -5 H-4.1 C-3.6 -7 -2.4 -9 0 -11 Z', c.m) + ci(0, -1, 2.2, '#5cacf6', w * 0.8),
  ufo: (c, w) => p('M-5 0 C-5 -10 5 -10 5 0 Z', SKY, w) + el(0, 2, 10.2, 4.2, c.m, w) + ci(-5.6, 2.2, 1.2, c.l) + ci(0, 3.4, 1.2, c.l) + ci(5.6, 2.2, 1.2, c.l) + EYES(-3, 1.6),
  cat: (c, w) => p('M-8.6 -9 L-3.4 -6.2 Q0 -7.2 3.4 -6.2 L8.6 -9 L9 0.4 C9 6 5 8.8 0 8.8 C-5 8.8 -9 6 -9 0.4 Z', c.m, w) + fl('M-7.2 -6.8 L-4.6 -5.2 L-7.4 -3.4 Z M7.2 -6.8 L4.6 -5.2 L7.4 -3.4 Z', PINK) + EYES(0) + p('M-1.1 3 H1.1 L0 4.2 Z', PINK, 0.8) + ln('M-2.4 5.8 Q-1 6.6 0 4.6 Q1 6.6 2.4 5.8', INK, 1) + ln('M-5.6 3 L-9.6 2.2 M-5.6 4.8 L-9.4 5.6 M5.6 3 L9.6 2.2 M5.6 4.8 L9.4 5.6', INK, 0.8),
  bunny: (c, w) => el(-3.6, -6.4, 2.3, 5.4, c.m, w, -8) + el(3.6, -6.4, 2.3, 5.4, c.m, w, 8) + fl('M-4.4 -9.6 C-3 -9.6 -2.6 -4 -3 -2 C-4.6 -3 -5 -8 -4.4 -9.6 Z M4.4 -9.6 C3 -9.6 2.6 -4 3 -2 C4.6 -3 5 -8 4.4 -9.6 Z', PINK) + el(0, 3.4, 7.4, 6.4, c.m, w) + EYES(2.4, 3) + p('M-1 4.8 H1 L0 5.9 Z', PINK, 0.8) + ln('M0 6 V7.2 M-1.8 7.6 Q0 8.4 1.8 7.6', INK, 1) + ci(-4.8, 5.4, 1.2, PINK, 0, 0.7) + ci(4.8, 5.4, 1.2, PINK, 0, 0.7),
  bear: (c, w) => ci(-6, -5.6, 3.2, c.m, w) + ci(6, -5.6, 3.2, c.m, w) + ci(-6, -5.6, 1.4, c.l) + ci(6, -5.6, 1.4, c.l) + el(0, 1.2, 8.8, 7.8, c.m, w) + el(0, 4, 3.8, 3, c.l) + EYES(-0.4, 3.8) + el(0, 2.8, 1.5, 1.1, INK) + ln('M0 3.8 V5 M-1.6 5.4 Q0 6.4 1.6 5.4', INK, 1),
  fox: (c, w) => p('M-9.4 -9.4 L-3.4 -5.6 H3.4 L9.4 -9.4 L9 0 C7.4 5 3 9.4 0 9.4 C-3 9.4 -7.4 5 -9 0 Z', c.m, w) + fl('M-8.4 1.4 C-5 0 -1.6 3 0 9 C-3.4 8.4 -7 5 -8.4 1.4 Z M8.4 1.4 C5 0 1.6 3 0 9 C3.4 8.4 7 5 8.4 1.4 Z', '#fff') + EYES(-0.4, 3.4) + ci(0, 7.8, 1.5, INK),
  frog: (c, w) => ci(-5, -5, 3.7, c.m, w) + ci(5, -5, 3.7, c.m, w) + el(0, 2, 9.4, 6.8, c.m, w) + ci(-5, -5.2, 2.2, '#fff') + ci(5, -5.2, 2.2, '#fff') + EYES(-5, 4.8) + ln('M-5.4 3 Q0 7 5.4 3', INK, 1.3) + ci(-7, 1.6, 1.2, PINK, 0, 0.8) + ci(7, 1.6, 1.2, PINK, 0, 0.8),
  owl: (c, w) => p('M-7.4 -9 L-3.4 -6.6 Q0 -7.6 3.4 -6.6 L7.4 -9 C9.4 0 8.4 9.4 0 9.4 C-8.4 9.4 -9.4 0 -7.4 -9 Z', c.m, w) + ci(-3.5, -1.6, 3.4, '#fff', w * 0.7) + ci(3.5, -1.6, 3.4, '#fff', w * 0.7) + EYES(-1.6, 3.2) + p('M-1.3 0.8 H1.3 L0 3.2 Z', '#ff9d47', 0.8) + ln('M-3.4 5 q1.7 2 3.4 0 q1.7 2 3.4 0', c.l, 1.3),
  uni: (c, w) => p('M-1.9 -5.6 L0 -13 L1.9 -5.6 Z', GOLD, w * 0.8) + p('M-6.4 -9 L-3 -5 L-6 -3 Z M6.4 -9 L3 -5 L6 -3 Z', '#fff', w) + p('M-6 -3.6 C-6.6 3 -5 9.4 0 9.4 C5 9.4 6.6 3 6 -3.6 C3 -7.4 -3 -7.4 -6 -3.6 Z', '#fff', w) + puff([[-6.6, -3, 2.6], [-7, 1, 2.4], [-3.4, -6, 2.5]], c.m, w * 0.8) + ln('M-4.2 0.4 q1.3 1.4 2.6 0 M1.6 0.4 q1.3 1.4 2.6 0', INK, 1.1) + ci(-1.4, 6, 0.7, PINK) + ci(1.4, 6, 0.7, PINK),
  paw: (c, w) => p('M0 -1 C4 -1 6.6 3.4 5.4 6.6 C4.4 9 1.6 7.6 0 7.6 C-1.6 7.6 -4.4 9 -5.4 6.6 C-6.6 3.4 -4 -1 0 -1 Z', c.m, w) + el(-7.4, -1.4, 2.2, 3, c.m, w, -20) + el(7.4, -1.4, 2.2, 3, c.m, w, 20) + el(-2.9, -6.2, 2.2, 3.1, c.m, w, -6) + el(2.9, -6.2, 2.2, 3.1, c.m, w, 6),
  fish: (c, w) => fish(0.6, 0, 9.4, c, (w * 9.4) / 10),
  whale: (c, w) => ln('M-3 -6 C-3 -9 -6 -9 -6.4 -7.4 M-3 -6 C-3 -9 0 -9 0.4 -7.4', '#5cacf6', 1.5) + p('M-9.6 1.6 C-9.6 -5.4 2.4 -7.4 5.4 1 C7 0.4 6.4 -3 5 -4.6 C7 -4.8 8 -3.4 8.2 -2.4 C8.8 -3.8 10 -4.6 11 -4 C11 1 9.4 8 1 8 C-5 8 -9.6 7 -9.6 1.6 Z', c.m, w) + fl('M-9 3.4 C-6 5.4 -1 5 2 6.6 C-3 8 -8 7.4 -9 3.4 Z', c.l) + ci(-5.4, 0.8, 1.2, INK),
  shell: (c, w) => shell(0, 0, 10, c, w),
  starfish: (c, w) => `<g transform="scale(.8)">${ln(M.star, INK, 5 + 2.5 * w)}${ln(M.star, c.m, 5)}${fl(M.star, c.m)}</g>` + EYES(-0.4, 1.8) + ln('M-1.4 1.8 Q0 3.2 1.4 1.8', INK, 1) + [[0, -6], [5.6, -1.8], [-5.6, -1.8]].map(([x, y]) => ci(x, y, 0.9, c.l)).join(''),
  anchor: (c, w) => `<circle cx="0" cy="-7.6" r="2" fill="none" stroke="${INK}" stroke-width="${1.6 + 2 * w}"/>` + two('M0 -5.4 V8.4 M-7.6 2 C-7.6 7 -3.4 8.6 0 8.6 C3.4 8.6 7.6 7 7.6 2 M-3.8 -2.4 H3.8', c.m, 2.4, w) + `<circle cx="0" cy="-7.6" r="2" fill="none" stroke="${c.m}" stroke-width="1.7"/>`,
  cherry: (c, w) => two('M-4.4 2 C-4 -3 -1 -6 2 -8.4 C2 -4 4 -1 5 2', GREEN.d, 1.3, w * 0.8) + mo(M.leaf, 5.6, -7.6, 4, GREEN.m, w * 0.4, 70) + ci(-4.6, 4.6, 4.3, c.m, w) + ci(5, 5, 4.3, c.m, w) + ci(-6, 3.2, 1, '#fff', 0, 0.9) + ci(3.6, 3.6, 1, '#fff', 0, 0.9),
  berry: (c, w) => p('M0 9.8 C-7 6 -9.8 -1 -7.6 -4.6 C-5.4 -7.6 5.4 -7.6 7.6 -4.6 C9.8 -1 7 6 0 9.8 Z', c.m, w) + [[-4, -1], [0, 0.6], [4, -1], [-2.2, 4], [2.2, 4]].map(([x, y]) => el(x, y, 0.7, 1.1, '#fff3b0')).join('') + p('M-7 -6.4 L-2.6 -5 L0 -1.8 L2.6 -5 L7 -6.4 L2.6 -8 L0 -10.4 L-2.6 -8 Z', GREEN.m, w * 0.8),
  melon: (c, w) => p('M-10.4 -4 H10.4 C9.8 4.6 5 8.6 0 8.6 C-5 8.6 -9.8 4.6 -10.4 -4 Z', GREEN.d, w) + fl('M-8.6 -3.6 H8.6 C8 3.4 4 6.4 0 6.4 C-4 6.4 -8 3.4 -8.6 -3.6 Z', '#eafbe0') + fl('M-7.4 -3.6 H7.4 C6.8 2.4 3.4 5 0 5 C-3.4 5 -6.8 2.4 -7.4 -3.6 Z', c.m) + [[-3.8, -1], [0, -0.4], [3.8, -1], [-1.9, 2], [1.9, 2]].map(([x, y]) => el(x, y, 0.7, 1.1, INK)).join(''),
  lemon: (c, w) => mo(M.leaf, 5, -7.4, 4.2, GREEN.m, w * 0.42, 60) + p('M-10.4 1 C-8 0 -7 -5.6 0 -5.8 C7 -5.6 8 0 10.4 1 C8 2 7 7.6 0 7.8 C-7 7.6 -8 2 -10.4 1 Z', c.m, w) + ln('M-5 -0.4 Q-3.6 -3 -0.6 -3.2', '#fff', 1.6, 0.85),
  pine: (c, w) => p('M0 -2.4 L-6 -7 L-2 -6.4 L-3 -10.6 L0 -7.6 L3 -10.6 L2 -6.4 L6 -7 Z', GREEN.m, w) + el(0, 3.6, 5.6, 6.6, c.m, w) + ln('M-4.4 0.4 L4 7 M-1.4 -2 L5.2 3.4 M4.4 0.4 L-4 7 M1.4 -2 L-5.2 3.4', c.d, 1),
  avocado: (c, w) => p('M0 -10 C3.6 -10 4 -5 6.4 -1 C9 4 6.4 10 0 10 C-6.4 10 -9 4 -6.4 -1 C-4 -5 -3.6 -10 0 -10 Z', c.d, w) + fl('M0 -7.8 C2.2 -7.8 2.8 -4 4.8 -0.4 C6.8 3.8 5 8 0 8 C-5 8 -6.8 3.8 -4.8 -0.4 C-2.8 -4 -2.2 -7.8 0 -7.8 Z', c.l) + ci(0, 3.2, 3.5, '#a86f3f', w * 0.7) + ci(-1.2, 2, 0.8, '#fff', 0, 0.7),
  pizza: (c, w) => p('M0 10.4 L-8 -5 C-4 -7 4 -7 8 -5 Z', '#ffd86b', w) + p('M-9.4 -4.4 C-9 -8.6 -4 -10 0 -10 C4 -10 9 -8.6 9.4 -4.4 C4 -7 -4 -7 -9.4 -4.4 Z', '#d99a52', w) + ci(-2.6, -2.2, 1.9, c.m) + ci(2.8, -1, 1.8, c.m) + ci(-0.2, 3.6, 1.6, c.m),
  donut: (c, w) => p('M-9.6 0 A9.6 9.6 0 1 0 9.6 0 A9.6 9.6 0 1 0 -9.6 0 Z M-2.9 0 A2.9 2.9 0 1 1 2.9 0 A2.9 2.9 0 1 1 -2.9 0 Z', COOKIE, w) + fl('M-8 0 C-8.4 -4 -5 -8 0 -8 C5 -8 8.4 -4 8 0 C8.4 3 6 4 5 6.4 C3 8 1 6 -1 7.6 C-4 8 -5 5 -7 4.6 C-8 3 -7.6 1.6 -8 0 Z M-3.8 0 A3.8 3.8 0 1 0 3.8 0 A3.8 3.8 0 1 0 -3.8 0 Z', c.m) + [[-5.4, -3, 30, 0], [-1, -6, -30, 1], [4, -4.6, 60, 2], [6, 0.6, 0, 3], [3, 4.8, 40, 4], [-4.6, 3.4, -40, 2]].map(([x, y, r, k]) => at(x, y, 1, ln('M-1 0 H1', ['#fff', '#ffd43b', '#51cf66', '#4dabf7', '#fff'][k], 1.2), r)).join(''),
  cupcake: (c, w) => p('M-6.8 1 L-4.8 9.8 H4.8 L6.8 1 Z', c.l, w) + ln('M-3.4 3 L-2.6 8.6 M0 3 V8.6 M3.4 3 L2.6 8.6', c.d, 1.1) + p('M-8 2.4 C-10 -1 -7 -4 -5 -3.6 C-5 -7.6 5 -7.6 5 -3.6 C7 -4 10 -1 8 2.4 C5 4 -5 4 -8 2.4 Z', c.m, w) + ln('M-4.6 -1.4 Q0 0.4 4.6 -1.4', '#fff', 1.2, 0.8) + ci(0, -8, 2.4, RED.m, w * 0.8),
  icecream: (c, w) => p('M-5.4 0 L0 10.4 L5.4 0 Z', COOKIE, w) + ln('M-3 2.6 L1.4 7 M3 2.6 L-1.4 7', '#b97a35', 0.9) + p('M-6.8 1.2 C-8.6 -9.4 8.6 -9.4 6.8 1.2 C5 3.4 3 1 1.4 2.4 C0 4 -2 1.2 -3.2 2.4 C-5 3.4 -6.4 2.4 -6.8 1.2 Z', c.m, w) + ln('M-4 -3 Q-3 -5.4 -0.8 -5.8', '#fff', 1.4, 0.85) + ci(1.4, -8.4, 2, RED.m, w * 0.7),
  lolly: (c, w) => two('M0 2 V10.4', '#fff', 1.6, w) + ci(0, -3.2, 6.9, c.m, w) + ln('M0 -3.2 C1.6 -5 3.6 -2.6 1.6 -0.8 C-1 1 -4.4 -1.6 -3.2 -5 C-1.6 -8.6 4 -8 4.8 -3.6', c.l, 1.8),
  candy: (c, w) => candy(0, 0, 10, c, w),
  cookie: (c, w) => ci(0, 0, 9.2, c.m, w) + [[-4, -3, 1.6], [2.4, -4.6, 1.4], [5, 1, 1.5], [-1, 1.4, 1.7], [1.6, 5.6, 1.4], [-5, 3.6, 1.3]].map(([x, y, r]) => ci(x, y, r, c.d)).join(''),
  mushroom: (c, w) => p('M-3 0 C-3 4 -4.4 8 -3.4 9.6 H3.4 C4.4 8 3 4 3 0 Z', '#fff4e0', w) + p('M-10 1 C-10 -12 10 -12 10 1 C5 3.6 -5 3.6 -10 1 Z', c.m, w) + ci(-5, -2.6, 1.8, '#fff') + ci(0.6, -5.6, 2, '#fff') + ci(5.4, -1.8, 1.5, '#fff') + EYES(5, 1.4),
  crown: (c, w) => p(M.crown, c.m, w) + ci(-9.6, -5.8, 1.6, c.l, w * 0.7) + ci(0, -8.8, 1.8, c.l, w * 0.7) + ci(9.6, -5.8, 1.6, c.l, w * 0.7) + ln('M-7 4.4 H7', c.l, 1.6),
  gem: (c, w) => p('M-9.4 -3 L-5 -8.6 H5 L9.4 -3 L0 9.8 Z', c.m, w) + fl('M-5 -8.6 H5 L3 -3 H-3 Z', c.l) + ln('M-9 -3 H9 M-3 -3 L0 9 L3 -3', c.d, 1) + ln('M-6 -4.8 L-4.4 -6.8', '#fff', 1.5),
  key: (c, w) => `<circle cx="0" cy="-5.6" r="3.4" fill="none" stroke="${INK}" stroke-width="${2.2 + 2 * w}"/>` + two('M0 -2 V9 M0 8.4 H3.6 M0 4.8 H3', c.m, 2.2, w) + `<circle cx="0" cy="-5.6" r="3.4" fill="none" stroke="${c.m}" stroke-width="2.3"/>`,
  bow: (c, w) => p('M0 0 C-3 -7.4 -11 -7.4 -10.4 0 C-11 7.4 -3 7.4 0 0 Z M0 0 C3 -7.4 11 -7.4 10.4 0 C11 7.4 3 7.4 0 0 Z', c.m, w) + ln('M-3.6 -0.8 L-7.4 -1.8 M3.6 -0.8 L7.4 -1.8', c.d, 1.3) + ci(0, 0, 2.8, c.l, w),
  note: (c, w) => el(-3.4, 6.2, 4, 3.2, INK, 2 * w, -20) + ln('M0.2 5.6 V-8 C5 -7 7 -3 5 1', INK, 2.3 + 2 * w) + el(-3.4, 6.2, 4, 3.2, c.m, 0, -20) + ln('M0.2 5.6 V-8 C5 -7 7 -3 5 1', c.m, 2.3),
  notes: (c, w) => el(-6, 6.4, 3.4, 2.7, INK, 2 * w, -20) + el(4.6, 5, 3.4, 2.7, INK, 2 * w, -20) + ln('M-3 6 V-6.4 L7.6 -8 V4.4', INK, 2.2 + 2 * w) + fl('M-3 -6.4 L7.6 -8 V-4.4 L-3 -2.8 Z', c.m) + el(-6, 6.4, 3.4, 2.7, c.m, 0, -20) + el(4.6, 5, 3.4, 2.7, c.m, 0, -20) + ln('M-3 6 V-6.4 L7.6 -8 V4.4', c.m, 2.2),
  flame: (c, w) => p(M.flame, c.m, w) + mo(M.flame, 0.4, 4, 5, c.l),
  potion: (c, w) => p('M-2.6 -7.6 H2.6 V-3.4 C8 -1 8.8 9.6 0 9.6 C-8.8 9.6 -8 -1 -2.6 -3.4 Z', '#fff', w) + fl('M-5.4 2.2 C-3 0.8 -1 3.4 1.4 2.2 C3 1.4 4.4 1.6 5.5 2.3 C5.8 5.8 4 8.1 0 8.1 C-4 8.1 -5.8 5.8 -5.4 2.2 Z', c.m) + ci(-1.6, 5, 1, c.l) + ci(1.8, 4, 0.8, c.l) + p('M-3 -10 H3 V-7 H-3 Z', '#b58050', w * 0.8),
  pumpkin: (c, w) => two('M0 -6 C0 -8.4 1.4 -9.6 3 -9.6', GREEN.d, 1.8, w * 0.8) + el(-5, 1.4, 4.8, 6.8, c.m, w) + el(5, 1.4, 4.8, 6.8, c.m, w) + el(0, 1.4, 4.6, 7.4, c.m, w) + EYES(0.4, 2.8) + ln('M-3 4 Q0 6.6 3 4', INK, 1.3),
  feather: (c, w) => p('M-6 8.6 C-9.6 0 -3 -9 8.6 -10 C9.4 -1 4.4 6.6 -4 7 Z', c.m, w) + ln('M-8.4 10.4 C-4 3 1 -2 6 -7 M-2.6 2.6 L-3.4 -1.8 M0.6 -0.8 L0.6 -5 M-3.4 3.6 L1.4 4 M0 0 L5 0', c.d, 1.2),
  smile: (c, w) => ci(0, 0, 9.4, c.m, w) + el(-3.2, -2.4, 1.2, 1.9, INK) + el(3.2, -2.4, 1.2, 1.9, INK) + ln('M-5 1.8 Q0 7.4 5 1.8', INK, 1.5),
  ghost: (c, w) => p('M-7.4 9 V-2 C-7.4 -12.4 7.4 -12.4 7.4 -2 V9 L3.8 6.2 L0 9 L-3.8 6.2 Z', c.m, w) + EYES(-2.4, 2.8) + el(0, 1.6, 1.4, 1.8, INK) + ci(-5, 0.4, 1, PINK, 0, 0.8) + ci(5, 0.4, 1, PINK, 0, 0.8),
  balloon: (c, w) => ln('M0 7 Q-2 9 0 11', INK, 1.1) + p('M-1.6 7.4 L0 5 L1.6 7.4 Z', c.d, w * 0.8) + el(0, -2.2, 6.6, 7.8, c.m, w) + ln('M-3.6 -3.4 Q-3.4 -6.4 -1 -7.4', '#fff', 1.7, 0.85),
  gift: (c, w) => p('M-8 -1.6 H8 V9 H-8 Z', c.m, w) + p('M-9.4 -5 H9.4 V-0.8 H-9.4 Z', c.m, w) + fl('M-1.7 -4.6 H1.7 V8.6 H-1.7 Z', c.l) + p('M0 -5 C-2 -10 -7 -10 -6 -7 C-5.4 -5.4 -2 -5 0 -5 C2 -5 5.4 -5.4 6 -7 C7 -10 2 -10 0 -5 Z', c.l, w * 0.8),
  bell: (c, w) => ci(0, 7.4, 2.2, c.d, w) + p('M-8 5.4 C-5.4 3 -6.4 -8 0 -8.4 C6.4 -8 5.4 3 8 5.4 Z', c.m, w) + ci(0, -9, 1.6, c.d, w * 0.7) + ln('M-5.8 2 H5.8', c.l, 1.6),
  camera: (c, w) => p('M-9.4 -4.4 H-5 L-3.4 -7.4 H3.4 L5 -4.4 H9.4 V7 H-9.4 Z', c.m, w) + ci(0, 1.2, 4.6, '#fff', w) + ci(0, 1.2, 2.6, '#5cacf6') + ci(-0.8, 0.4, 0.8, '#fff') + ci(7, -2, 1, c.l),
  apple: (c, w) => two('M0 -4 C0 -7 1 -8.4 2 -9.4', '#8a5630', 1.3, w * 0.8) + mo(M.leaf, 4.8, -7.4, 3.4, GREEN.m, w * 0.34, 66) + p('M0 -4 C-3.4 -7 -9 -5 -8.8 1 C-8.4 7 -4 10.4 0 8.6 C4 10.4 8.4 7 8.8 1 C9 -5 3.4 -7 0 -4 Z', c.m, w) + ln('M-5.6 -0.4 Q-5.4 -2.6 -3.4 -3', '#fff', 1.6, 0.85),
  clock: (c, w) => ci(0, 0, 9, c.m, w) + ci(0, 0, 6.4, '#fff', w * 0.6) + ln('M0 -4 V0 L3 1.6', INK, 1.4),
  book: (c, w) => p('M-8 -9 H6 C8 -9 8.6 -8 8.6 -7 V9 H-6 C-8 9 -8.6 8 -8.6 7 Z', c.m, w) + p('M-7.6 5.6 H8.6 V9 H-6 C-9 9 -9 5.6 -7.6 5.6 Z', '#fff', w * 0.8) + mo(M.star, 0.6, -2, 4, c.l),
  eye: (c, w) => p('M-10 0 C-5 -7.4 5 -7.4 10 0 C5 7.4 -5 7.4 -10 0 Z', '#fff', w) + ci(0, 0, 4.2, c.m) + ci(0, 0, 2, INK) + ci(-1.2, -1.4, 1, '#fff'),
  cactus: (c, w) => two('M-6 -4 V0 C-6 2.4 -3 2 0 2 M6 -6 V-2 C6 0.4 3 0 0 0', c.m, 3, w) + two('M0 -8 V4', c.m, 5, w) + ln('M-1 -6 V-4 M1.2 -2 V0 M-1 0.6 V2', c.l, 0.9) + p('M-5 4 H5 L4 10 H-4 Z', '#d97b4a', w) + flower(0, -9.6, 3.4, PINK, GOLD, w * 0.7),
  snowman: (c, w) => ci(0, 4.6, 5.8, '#fff', w) + ci(0, -3.4, 4.4, '#fff', w) + EYES(-4, 1.6) + p('M0 -2.8 L4 -1.8 L0 -1.2 Z', '#ff9d47', 0.7) + p('M-4 -6.6 H4 M-2.8 -6.6 V-10.6 H2.8 V-6.6 Z', c.d, w * 0.9) + two('M-4 0.4 Q0 2.2 4 0.4', c.m, 1.7, w * 0.6),
};
// (the right half of a picture, and the same mirrored)
function both0(s) { return `<g transform="scale(-1 1)">${s}</g>${s}`; }
// pictures with colors of their own: what they hang on, or lie on, shows the color a thing comes in
export const OWN_COLORS = new Set(['uni', 'snowman', 'pizza', 'eye', 'potion', 'clock', 'bee', 'cherry', 'sunflower', 'candy', 'icecream', 'melon', 'bolt']);
export const icon = (name, x, y, r, c, w = 2, rot = 0) => at(x, y, n1((r * 100) / 10) / 100, I[name](c, n1((w * 100) / r) / 10), rot);
// (runway-room.js draws the dressing room and the shows' places with these)
export const kit = { INK, GOLD, GOLD_D, n1, p, ln, fl, ci, el, at, puff, row, list, M, mo, flower, shell, flake, note, candy, bubble, rbow };
