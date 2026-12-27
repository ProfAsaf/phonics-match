// Royal Runway's drawings: the model and everything they can wear, as SVG in the app's outlined style
// (dark outlines, flat fills, a little shading). runway-looks.js says what the pieces are; each one is
// drawn here by its shape's name in a color family (c: m main, l light, d dark), so one drawing gives
// every color. The model stands in a 240 x 330 box, middle at x 120; the left half of anything
// symmetrical is the right half mirrored (both).
import { FAM, SHAPES, modelOf, pieceOf } from './runway-looks.js';

const INK = '#2b2d42', GOLD = '#ffd445', GOLD_D = '#dc9f14';
let uid = 0;
const n1 = (n) => Math.round(n * 10) / 10;
const op = (o) => (o < 1 ? ` opacity="${o}"` : '');
const p = (d, f, w = 3) => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const ln = (d, c = INK, w = 2.5, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${op(o)}/>`;
const fl = (d, c, o = 1) => `<path d="${d}" fill="${c}"${op(o)}/>`;
const ci = (x, y, r, c, w = 0, o = 1) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${c}"${w ? ` stroke="${INK}" stroke-width="${w}"` : ''}${op(o)}/>`;
const el = (x, y, rx, ry, c, w = 0, rot = 0, o = 1) => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${c}"${w ? ` stroke="${INK}" stroke-width="${w}"` : ''}${rot ? ` transform="rotate(${rot} ${n1(x)} ${n1(y)})"` : ''}${op(o)}/>`;
const mir = (s) => `<g transform="matrix(-1 0 0 1 240 0)">${s}</g>`;
const both = (s) => mir(s) + s;
const at = (x, y, s, body, rot = 0) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${rot}) scale(${s})">${body}</g>`;
// round shapes merged into one outlined puff: every outline first, then every fill over them
const puff = (cs, c, w = 3) => cs.map(([x, y, r]) => ci(x, y, r + w / 2, INK)).join('') + cs.map(([x, y, r]) => ci(x, y, r - w / 2, c)).join('');
const row = (n, f) => Array.from({ length: n }, (_, i) => f(i, n > 1 ? i / (n - 1) : 0)).join('');
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i, n > 1 ? i / (n - 1) : 0));

// ---- motifs, each in a box from -10 to 10
const M = {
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
const mo = (d, x, y, r, c, w = 0, rot = 0, o = 1) => `<path d="${d}" transform="translate(${n1(x)} ${n1(y)}) rotate(${rot}) scale(${n1(r * 10) / 100})" fill="${c}"${w ? ` stroke="${INK}" stroke-width="${n1((w * 10) / r)}" stroke-linejoin="round"` : ''}${op(o)}/>`;
const flower = (x, y, r, c, mid = GOLD, w = 2) => { const ps = list(5, (i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; return [x + r * 0.52 * Math.cos(a), y + r * 0.52 * Math.sin(a)]; }); return (w ? ps.map(([a, b]) => ci(a, b, r * 0.46 + w, INK)).join('') : '') + ps.map(([a, b]) => ci(a, b, r * 0.46, c)).join('') + ci(x, y, r * 0.3, mid, w * 0.6); };
const shell = (x, y, r, c, w = 2.5, rot = 0) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${rot}) scale(${n1(r * 10) / 100})"><path d="${M.shell}" fill="${c.m}" stroke="${INK}" stroke-width="${n1((w * 10) / r)}" stroke-linejoin="round"/><path d="M0 7 V-4 M-1.5 7 L-5.4 -3 M1.5 7 L5.4 -3" stroke="${c.d}" stroke-width="1.4" fill="none" stroke-linecap="round"/></g>`;
const flake = (x, y, r, c, w = 2) => ln(list(3, (i) => { const a = (i * Math.PI) / 3 + Math.PI / 6, X = Math.cos(a) * r, Y = Math.sin(a) * r; return `M${n1(x - X)} ${n1(y - Y)} L${n1(x + X)} ${n1(y + Y)}`; }).join(' ') + list(6, (i) => { const a = (i * Math.PI) / 3 + Math.PI / 6, q = (k, b) => `${n1(x + Math.cos(a + b) * r * k)} ${n1(y + Math.sin(a + b) * r * k)}`; return ` M${q(0.95, 0.38)} L${q(0.55, 0)} L${q(0.95, -0.38)}`; }).join(''), c, w);
const note = (x, y, r, c, w = 0) => at(x, y, n1(r) / 10, (w ? el(-3, 6, 4.2, 3.3, c, (w * 20) / r, -20) + ln('M0.8 5 V-8 C5 -7 7 -3 5 1', INK, 2.4 + (w * 20) / r) : '') + el(-3, 6, 4.2, 3.3, c, 0, -20) + ln('M0.8 5 V-8 C5 -7 7 -3 5 1', c, 2.4));
const candy = (x, y, r, c, w = 2, rot = 0) => at(x, y, r / 10, p('M4 0 L10 -5 L9 0 L10 5 Z M-4 0 L-10 -5 L-9 0 L-10 5 Z', c.l, (w * 10) / r) + ci(0, 0, 5.6, c.m, (w * 10) / r) + ln('M-2.6 -3 Q0 0 -1 4 M2 -4 Q4 0 2.4 3.6', '#fff', 1.6), rot);
const bubble = (x, y, r, c, w = 2) => ci(x, y, r, c.l, 0, 0.55) + `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="none" stroke="${c.d}" stroke-width="${w}"/>` + ln(`M${n1(x - r * 0.55)} ${n1(y - r * 0.1)} Q${n1(x - r * 0.5)} ${n1(y - r * 0.55)} ${n1(x - r * 0.05)} ${n1(y - r * 0.6)}`, '#fff', w * 1.2);
const fish = (x, y, r, c, w = 2, rot = 0) => at(x, y, r / 10, p('M-5 0 L-12 -6 L-11 0 L-12 6 Z', c.d, (w * 10) / r) + p('M-7 0 C-3 -7.5 6 -7.5 9.5 0 C6 7.5 -3 7.5 -7 0 Z', c.m, (w * 10) / r) + ci(4.6, -1.6, 1.5, INK), rot);
const glint = (l, c = '#fff') => l.map(([x, y, r]) => mo(M.spark, x, y, r, c)).join(''); // what counts as sparkling has these
const jewel = (x, y, r, c) => mo(M.gem, x, y, r, c, 1.8) + ln(`M${x - r * 0.4} ${y - r * 0.35} H${x + r * 0.4}`, '#fff', 1.4, 0.8);
const rbow = ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#5cacf6', '#a97df2'];

// (runway-room.js draws the dressing room and the shows' places with these)
export const kit = { INK, GOLD, GOLD_D, n1, p, ln, fl, ci, el, at, puff, row, list, M, mo, flower, shell, flake, note, candy, bubble, rbow };

// ======================================================================== the model
const FACE = 'M82 84 C81 56 98 45 120 45 C142 45 159 56 158 84 C158 107 140 122 120 122 C100 122 82 107 82 84 Z';
const MOUTH = {
  smile: ln('M111 109 Q120 117.5 129 109', INK, 2.8),
  happy: p('M108.5 107 Q120 111 131.5 107 Q129.5 120 120 120 Q110.5 120 108.5 107 Z', '#b8324f', 2.6) + fl('M113.5 116.4 Q120 112.4 126.5 116.4 Q124 118.8 120 118.8 Q116 118.8 113.5 116.4 Z', '#ff8fa3'),
  hmm: ln('M114 111.5 Q120.5 108 127 112', INK, 2.8),
  wow: el(120, 112.5, 4.4, 5.4, '#b8324f', 2.6),
};
function head(m, mood) {
  const eye = (x) => (mood === 'happy' ? ln(`M${x - 7.5} 93 Q${x} 82 ${x + 7.5} 93`, INK, 3.4)
    : `<g class="rw-eye">${el(x, 91.5, 6.9, 9, INK)}${el(x, 94.6, 5, 5.2, m.eye)}${ci(x - 2.2, 87.4, 2.8, '#fff')}${ci(x + 2.4, 95.6, 1.5, '#fff', 0, 0.85)}</g>`);
  const lash = mood === 'happy' ? '' : ln('M128.5 85.5 C133 79 144 79.5 146.4 88', INK, 3.2) + ln('M146.2 87 L150.8 84 M143.6 82.4 L147.2 78.6', INK, 2.4);
  return both(el(158, 90, 6, 8, m.skin, 3)) + p(FACE, m.skin, 3.4) + fl('M84 96 C90 114 106 119.5 120 120 C134 119.5 150 114 156 96 C152 122 88 122 84 96 Z', m.shade, 0.55)
    + both(el(147, 104, 6.6, 4.2, '#ff7d96', 0, 0, 0.42)) + eye(103.5) + eye(136.5) + both(lash)
    + (mood === 'hmm' ? ln('M95 73 Q102 69 109 74 M131 70 Q138 66 145 71', m.hair.d, 2.8) : both(ln('M131 73.5 Q138 69.5 145 73.5', m.hair.d, 2.8)))
    + ln('M118.4 101.6 Q120.4 103.6 122.6 101.6', m.shade, 2.8) + (MOUTH[mood] || MOUTH.smile);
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
function arm(a, m, s = {}) { // m: null for the sleeve alone (a dress's own picture)
  const [hx, hy] = [a[4], a[5]];
  let out = m ? ln(curve(a), INK, 16.5) + ci(hx, hy, 8.4, INK) + ln(curve(a), m.skin, 11) + ci(hx, hy, 5.7, m.skin) : '';
  const tube = (t, w, c) => { const d = curve(part(a, t)); return ln(d, INK, w + 5.5) + ln(d, c, w); };
  const e = part(a, s.k === 'bell' ? 0.62 : 0.84), end = (body, scale = 1) => at(e[4], e[5], scale, body, n1(heading(e)));
  if (s.k === 'cap') out += tube(0.26, 14, s.c);
  if (s.k === 'puff') out += end('') + ci(a[0] + (a[0] < 120 ? -2 : 2), a[1] + 4, 13.5, s.c, 3) + ln(`M${a[0] - 5} ${a[1] - 4} Q${a[0] - 7} ${a[1] + 4} ${a[0] - 3} ${a[1] + 11} M${a[0] + 5} ${a[1] - 4} Q${a[0] + 7} ${a[1] + 4} ${a[0] + 3} ${a[1] + 11}`, s.d, 2, 0.8);
  if (s.k === 'long') out += tube(0.84, 14, s.c) + (s.fur ? at(e[4], e[5], 1, puff([[0, -6, 5.5], [0, 6, 5.5], [2, 0, 6]], '#fff', 2.6), n1(heading(e))) : end(ln('M-2 -7 V7', s.d, 4)));
  if (s.k === 'bell') out += tube(0.6, 14, s.c) + end(p('M-3 -7.5 L25 -17 Q30 0 25 17 L-3 7.5 Z', s.c, 3) + fl('M20 -15.2 L25 -17 Q30 0 25 17 L20 15.2 Q24 0 20 -15.2 Z', s.l || s.d));
  if (s.k === 'glove') { const back = part([a[4], a[5], a[2], a[3], a[0], a[1]], 0.56), d = curve(back); out += ln(d, INK, 17.5) + ci(hx, hy, 8.8, INK) + ln(d, s.c, 12) + ci(hx, hy, 6, s.c); }
  if (s.fringe) out += at(part(a, 0.5)[4], part(a, 0.5)[5], 1, ln('M-14 6 v11 M-7 7 v11 M0 7 v11 M7 7 v11 M14 6 v11', s.fringe, 3), n1(heading(part(a, 0.5))));
  return out;
}
const TORSO = 'M110 114 L110 133 C109 140 101 141 95 145 C91 148 92 152 94 158 L103 182 C102 192 98 200 97 210 L143 210 C142 200 138 192 137 182 L146 158 C148 152 149 148 145 145 C139 141 131 140 130 133 L130 114 Z';
const LEG = 'M131 206 C133 236 132 270 132 303';

// ======================================================================== dresses
// Each gives { skirt, top, sleeve, legs }: the top goes over the skirt, then the arms with the sleeve;
// legs: the color of tights. fab(d) lays the chosen fabric's pattern over a part with outline d.
const BOD = 'M95 146 C101 143 106 142 110 138 C112 149 128 149 130 138 C134 142 139 143 145 146 C148 158 140 172 137 184 L103 184 C100 172 92 158 95 146 Z';
const SWEET = 'M94.5 157 C100 148 113 148 120 157 C127 148 140 148 145.5 157 C146 166 139 175 137 184 L103 184 C101 175 94 166 94.5 157 Z';
const sash = (c, w = 9) => p(`M102 ${184 - w / 2} Q120 ${188 - w / 2} 138 ${184 - w / 2} L138.6 ${184 + w / 2} Q120 ${188 + w / 2} 101.4 ${184 + w / 2} Z`, c, 2.6);
const bow = (x, y, r, c, w = 2.6) => at(x, y, r / 10, p('M0 0 C-4 -9 -14 -9 -13 0 C-14 9 -4 9 0 0 Z M0 0 C4 -9 14 -9 13 0 C14 9 4 9 0 0 Z', c.m, (w * 10) / r) + ln('M-4 -1 L-9 -2 M4 -1 L9 -2', c.d, 1.6) + ci(0, 0, 3.4, c.l, (w * 10) / r));
const DRESSES = {
  starter: (c, fab) => {
    const sk = 'M103 182 C98 200 86 222 80 242 C102 252 138 252 160 242 C154 222 142 200 137 182 Z';
    return { skirt: p(sk, c.m) + fab(sk) + ln('M109 190 C105 212 100 230 98 246 M131 190 C135 212 140 230 142 246', c.d, 2.5), top: p(BOD, c.m) + fab(BOD) + sash(c.l, 7), sleeve: { k: 'cap', c: c.m, d: c.d } };
  },
  gown: (c, fab) => {
    const sk = 'M103 182 C84 197 52 240 41 297 C62 311 92 315 120 315 C148 315 178 311 199 297 C188 240 156 197 137 182 Z';
    const ov = 'M104 184 C88 200 70 220 58 234 C70 250 92 246 100 231 C106 248 134 248 140 231 C148 246 170 250 182 234 C170 220 152 200 136 184 Z';
    return {
      skirt: p(sk, c.m) + fab(sk) + ln('M76 246 C68 268 62 286 60 303 M164 246 C172 268 178 286 180 303 M104 250 C100 272 98 292 98 312 M136 250 C140 272 142 292 142 312', c.d, 2.6, 0.8)
        + ln('M43 290 C64 303 92 307 120 307 C148 307 176 303 197 290', '#fff', 4.5) + row(9, (i) => ci(58 + i * 15.5, 281 - Math.abs(i - 4) * 3.2 + (i % 2) * 5 - 2, 2.6, '#fff', 1.4))
        + p(ov, c.l) + ln('M104 190 C94 206 80 224 70 236 M136 190 C146 206 160 224 170 236 M116 190 C113 208 112 224 113 239 M124 190 C127 208 128 224 127 239', c.m, 2.6) + bow(100, 231, 8, c) + bow(140, 231, 8, c),
      top: p(SWEET, c.m) + fab(SWEET) + ln('M97 156 C102 150 113 150 120 159 C127 150 138 150 143 156', '#fff', 3.6) + mo(M.gem, 120, 166, 4.6, c.l, 1.8) + sash(c.d, 7),
      sleeve: { k: 'puff', c: c.l, d: c.m },
    };
  },
  party: (c, fab) => {
    const sk = 'M103 182 C92 200 72 228 63 252 C86 265 154 265 177 252 C168 228 148 200 137 182 Z';
    return {
      skirt: p('M66 248 C70 266 80 258 86 266 C94 258 102 270 110 262 C116 270 126 270 131 262 C139 270 147 258 154 266 C160 258 170 266 174 248 L150 230 L90 230 Z', '#fff', 2.8)
        + p(sk, c.m) + fab(sk) + ln('M108 192 C100 214 92 236 88 256 M132 192 C140 214 148 236 152 256 M120 194 V260', c.d, 2.5, 0.8) + ln('M66 246 C88 258 152 258 174 246', c.l, 4),
      top: p(BOD, c.m) + fab(BOD) + p('M110 138 C104 142 100 146 101 153 C108 157 116 153 120 148 C124 153 132 157 139 153 C140 146 136 142 130 138 C126 147 114 147 110 138 Z', '#fff', 2.6) + ci(120, 160, 2.4, '#fff', 1.6) + ci(120, 170, 2.4, '#fff', 1.6) + sash(c.d) + bow(120, 186, 11, { m: c.l, l: '#fff', d: c.m }),
      sleeve: { k: 'puff', c: c.m, d: c.d },
    };
  },
  petal: (c, fab) => {
    const pet = (a, len, w, f) => { const q = `M0 0 C${w} ${len * 0.25} ${w * 0.95} ${len * 0.82} 0 ${len} C${-w * 0.95} ${len * 0.82} ${-w} ${len * 0.25} 0 0 Z`; return `<g transform="translate(120 180) rotate(${a})">${p(q, f)}${fab(q)}${ln(`M0 ${len * 0.3} V${len * 0.82}`, c.d, 2.2, 0.55)}</g>`; };
    return {
      skirt: pet(56, 88, 30, c.d) + pet(-56, 88, 30, c.d) + pet(28, 100, 30, c.d) + pet(-28, 100, 30, c.d) + pet(0, 102, 30, c.d) + pet(42, 84, 29, c.l) + pet(-42, 84, 29, c.l) + pet(15, 90, 28, c.m) + pet(-15, 90, 28, c.m),
      top: p(SWEET, c.m) + fab(SWEET) + both(mo(M.leaf, 131, 154, 9, '#69c86e', 2.2, 62) + mo(M.leaf, 142, 157, 7, '#4fae57', 2.2, 78)) + both(mo(M.leaf, 130, 188, 11, '#69c86e', 2.4, -58) + mo(M.leaf, 141, 190, 9, '#4fae57', 2.4, -40)) + flower(120, 185, 11, '#fff', GOLD),
      sleeve: { k: 'none' }, straps: '#4fae57',
    };
  },
  cozy: (c, fab) => {
    const co = 'M95 146 C101 143 106 142 110 138 L130 138 C134 142 139 143 145 146 C148 158 140 172 138 184 C146 206 158 230 164 256 C142 268 98 268 76 256 C82 230 94 206 102 184 C100 172 92 158 95 146 Z';
    return {
      skirt: p(co, c.m) + fab(co) + ln('M120 150 V262', INK, 2.6) + ln('M104 192 C98 214 92 236 90 256 M136 192 C142 214 148 236 150 256', c.d, 2.5, 0.8)
        + puff(list(9, (i) => [76 + i * 11, 259 + Math.sin((i / 8) * Math.PI) * 6, 8]), '#fff', 2.8),
      top: ci(127, 164, 3, GOLD, 2) + ci(127, 204, 3, GOLD, 2) + ci(127, 224, 3, GOLD, 2) + p('M101 178 Q120 184 139 178 L140 189 Q120 195 100 189 Z', c.d, 2.6) + p('M114 179.5 h12 v13 h-12 Z', GOLD, 2.4) + puff([[99, 146, 7], [106, 150, 7.5], [115, 153, 7.5], [125, 153, 7.5], [134, 150, 7.5], [141, 146, 7]], '#fff', 2.8),
      sleeve: { k: 'long', c: c.m, d: c.d, fur: true }, legs: c.d,
    };
  },
  starry: (c, fab) => {
    const sk = 'M103 182 C95 212 74 264 58 301 C84 315 156 315 182 301 C166 264 145 212 137 182 Z', lo = 'M71 270 C86 280 100 264 120 276 C140 288 154 266 169 270 L182 301 C156 315 84 315 58 301 Z';
    return {
      skirt: p(sk, c.m) + fab(sk) + fl(lo, c.l, 0.75) + ln('M71 270 C86 280 100 264 120 276 C140 288 154 266 169 270', '#fff', 2.6, 0.9) + p(sk, 'none') + ln('M110 194 C104 226 96 256 90 270 M130 194 C136 226 144 256 150 268', c.d, 2.4, 0.7)
        + [[106, 212, 5.5], [134, 222, 6.5], [98, 246, 6], [122, 252, 7.5], [146, 254, 5], [84, 292, 6], [112, 298, 5], [144, 296, 7], [166, 292, 4.5]].map(([x, y, r]) => mo(M.star, x, y, r, GOLD, 1.8, x % 20)).join('') + glint([[118, 232, 8], [93, 268, 7.5], [157, 276, 8.5], [127, 280, 7], [101, 226, 6], [143, 238, 6.5], [73, 297, 6], [104, 285, 6.5]]),
      top: p(SWEET, c.m) + fab(SWEET) + ln('M97 156 C102 150 113 150 120 159 C127 150 138 150 143 156', GOLD, 3.4) + mo(M.moon, 120, 168, 7, GOLD, 2, -20) + sash(GOLD, 6),
      sleeve: { k: 'bell', c: c.m, d: c.d, l: GOLD },
    };
  },
  tutu: (c, fab) => {
    const lay = (y, w, h, f) => { const pts = list(9, (i) => [120 - w + (i * w * 2) / 8, y + h * (i % 2 ? 1 : 0.62) - Math.abs(i - 4) * 2.4]); const d = `M103 182 C${120 - w * 0.6} ${y - 24} ${120 - w} ${y - 10} ${n1(pts[0][0])} ${n1(pts[0][1])} ${pts.slice(1).map(([x, q], i) => `Q${n1((x + pts[i][0]) / 2)} ${n1(Math.max(q, pts[i][1]) + 7)} ${n1(x)} ${n1(q)}`).join(' ')} C${120 + w} ${y - 10} ${120 + w * 0.6} ${y - 24} 137 182 Z`; return p(d, f) + fab(d) + ln(list(5, (k) => `M${n1(108 + k * 6)} 188 Q${n1(120 + (k - 2) * w * 0.3)} ${y - 6} ${n1(120 + (k - 2) * w * 0.42)} ${n1(y + h * 0.5)}`).join(' '), f === c.l ? c.m : c.d, 2.2, 0.55); };
    return {
      skirt: lay(214, 78, 22, '#fff') + lay(207, 70, 20, c.l) + lay(200, 58, 18, c.m),
      top: p(SWEET, c.m) + fab(SWEET) + ln('M97 156 C102 150 113 150 120 159 C127 150 138 150 143 156', '#fff', 3.4) + ln('M114 163 L126 169 M126 163 L114 169 M114 171 L126 177 M126 171 L114 177', '#fff', 2.2) + sash(c.l, 7) + flower(131, 185, 8, '#fff', GOLD),
      sleeve: { k: 'cap', c: c.l, d: c.m }, legs: '#fff',
    };
  },
  mermaid: (c, fab) => {
    const sk = 'M103 182 C94 203 92 226 100 249 C96 270 72 288 46 300 C70 318 100 309 120 298 C140 309 170 318 194 300 C168 288 144 270 140 249 C148 226 146 203 137 182 Z', fin = 'M100 249 C96 270 72 288 46 300 C70 318 100 309 120 298 C140 309 170 318 194 300 C168 288 144 270 140 249 C130 259 110 259 100 249 Z';
    const rows = list(5, (r) => { const y = 197 + r * 11.5, n = 4 + (r % 2), w = [38, 43, 45, 44, 42][r]; return list(n, (i) => { const x = 120 - w / 2 + (w / n) * (i + 0.5); return `M${n1(x - w / n / 2)} ${y} q${n1(w / n / 2)} 9 ${n1(w / n)} 0`; }).join(' '); }).join(' ');
    return {
      skirt: p(sk, c.m) + fab(sk) + ln(rows, c.d, 2.3, 0.85) + p(fin, c.l) + ln('M108 258 C102 276 84 292 66 300 M116 262 C114 278 104 294 92 304 M124 262 C126 278 136 294 148 304 M132 258 C138 276 156 292 174 300', c.m, 2.8) + row(7, (i) => ci(103 + i * 5.7, 251 + Math.sin((i / 6) * Math.PI) * 5, 2.6, '#fff', 1.4)) + glint([[108, 207, 6.5], [132, 218, 8], [111, 232, 7.5], [131, 240, 5.5], [82, 294, 8], [120, 285, 6.5], [159, 293, 8.5]]),
      top: p(SWEET, c.l) + fab(SWEET) + ln('M97 156 C102 150 113 150 120 159 C127 150 138 150 143 156', c.d, 3.4) + shell(120, 166, 9.5, FAM.pink, 2.2) + row(6, (i) => ci(105 + i * 6, 184 + Math.sin((i / 5) * Math.PI) * 2.5, 3, '#fff', 1.6)),
      sleeve: { k: 'none' }, straps: c.d,
    };
  },
  cupcake: (c, fab) => {
    const t2 = 'M80 212 C64 216 64 236 80 236 C86 248 104 246 107 236 C112 248 128 248 133 236 C136 246 154 248 160 236 C176 236 176 216 160 212 C150 200 90 200 80 212 Z', t1 = 'M95 189 C80 192 77 212 92 214 C98 224 112 222 114 213 C120 223 134 222 136 213 C142 222 152 220 152 212 C163 208 160 192 145 189 C138 180 102 180 95 189 Z';
    return {
      skirt: p('M82 230 L70 262 C98 275 142 275 170 262 L158 230 Z', '#fff') + ln('M88 238 L80 266 M98 240 L92 269 M109 242 L106 271 M120 242 V272 M131 242 L134 271 M142 240 L148 269 M152 238 L160 266', c.d, 3) + p(t2, c.m) + fab(t2) + p(t1, c.l) + fab(t1)
        + [[86, 222, 20, 0], [98, 230, -40, 1], [120, 236, 10, 2], [140, 228, 50, 3], [156, 224, -20, 4], [98, 200, 40, 3], [112, 206, -30, 0], [128, 200, 15, 4], [144, 204, -50, 1]].map(([x, y, r, k]) => at(x, y, 1, ln('M-3.4 0 H3.4', ['#ff5d8f', '#4dabf7', '#ffd43b', '#51cf66', '#a97df2'][k], 3.4), r)).join(''),
      top: p(SWEET, c.m) + fab(SWEET) + ln('M97 156 C102 150 113 150 120 159 C127 150 138 150 143 156', '#fff', 3.8) + ln('M120 183 C122 172 128 168 132 169', '#4f9a52', 2.4) + ci(120, 184, 7.5, '#ef3b52', 2.6) + ci(117.6, 181.6, 2, '#fff'),
      sleeve: { k: 'puff', c: c.l, d: c.d },
    };
  },
  flame: (c, fab) => {
    const o = c.m === FAM.red.m ? FAM.orange : FAM.yellow, a = 'M102 184 C86 208 60 258 44 298 L68 287 L80 311 L98 292 L110 315 L120 296 L130 315 L142 292 L160 311 L172 287 L196 298 C180 258 154 208 138 184 Z', b = 'M103 184 C90 206 72 240 60 270 L82 259 L92 283 L108 264 L120 290 L132 264 L148 283 L158 259 L180 270 C168 240 150 206 137 184 Z', d = 'M104 184 C96 200 84 218 77 239 L96 229 L106 249 L120 231 L134 249 L144 229 L163 239 C156 218 144 200 136 184 Z';
    return {
      skirt: p(a, c.d) + p(b, c.m) + fab(b) + p(d, o.m) + ln('M100 200 L92 220 M112 198 L108 226 M128 198 L132 226 M140 200 L148 220', c.m, 2.6),
      top: p(BOD, c.m) + fab(BOD) + ln('M104 160 q5 6 10 0 q6 7 12 0 q5 6 10 0 M107 170 q6 6 13 0 q6 6 13 0', c.d, 2.4) + p('M98 146 L90 128 L104 136 L110 126 L113 143 C108 148 102 149 98 146 Z', o.m, 2.6) + mir(p('M98 146 L90 128 L104 136 L110 126 L113 143 C108 148 102 149 98 146 Z', o.m, 2.6)) + sash(c.d, 7) + mo(M.flame, 120, 184, 9, GOLD, 2.4),
      sleeve: { k: 'long', c: c.m, d: o.m },
    };
  },
  robe: (c, fab) => {
    const inn = 'M106 140 L134 140 L140 302 C128 308 112 308 100 302 Z', ro = 'M95 146 C101 143 106 142 110 138 L114 186 C112 230 108 274 104 309 C86 312 70 308 56 301 C70 250 86 206 98 180 C98 168 92 158 95 146 Z';
    return {
      skirt: p(inn, '#fff') + ln('M106 210 H134 M104 226 H136 M103 242 H137 M102 258 H138 M101 274 H139 M100 290 H140', c.l, 4) + ln('M113 200 V304 M127 200 V304', c.l, 4) + ln('M106 140 L100 302 M134 140 L140 302', INK, 3),
      top: p('M110 138 L120 152 L130 138 L134 146 L122 158 H118 L106 146 Z', '#fff', 2.4) + p('M116 156 L124 156 L127 184 L120 192 L113 184 Z', c.d, 2.4) + ln('M115.5 166 L124.6 163 M114.6 176 L125.6 173', GOLD, 2.4)
        + both(p(mirrorX(ro), c.m) + fab(mirrorX(ro)) + ln(mirrorX('M110 138 L114 186 C112 230 108 274 104 309'), GOLD, 4) + ln(mirrorX('M90 206 C82 236 74 270 70 304'), c.d, 2.6, 0.8)) + [[84, 262, 6], [92, 288, 5], [156, 262, 6], [148, 288, 5], [74, 290, 4], [166, 290, 4]].map(([x, y, r]) => mo(M.star, x, y, r, GOLD, 1.6)).join('') + mo(M.star, 138, 166, 7, GOLD, 2),
      sleeve: { k: 'bell', c: c.m, d: c.d, l: GOLD },
    };
  },
  popstar: (c, fab) => {
    const leg = 'M120 184 L138 184 C143 214 150 262 158 302 C146 309 132 309 122 303 L120 220 Z';
    return {
      skirt: both(p(leg, c.m) + fab(leg)) + both(ln('M137 200 C141 234 146 270 150 300', '#fff', 3) + glint([[132, 222, 8], [137, 252, 6.5], [139, 281, 9]])) + p('M100 180 Q120 187 140 180 L141 196 Q120 203 99 196 Z', c.d, 2.8),
      top: p(BOD, c.l) + fab(BOD) + note(121, 166, 9.5, c.d) + both(p('M130 138 C134 142 139 143 145 146 C149 160 142 172 142 186 L128 188 L126 160 Z', c.d, 2.8) + ln('M129 146 L130 184', GOLD, 2.6)) + p('M100 183 Q120 190 140 183 L140 193 Q120 200 100 193 Z', INK, 0) + ln('M101 188 Q120 195 139 188', GOLD, 3) + ci(120, 191.6, 8, GOLD, 2.4) + note(120.6, 191.6, 5.6, INK)
        + both(p('M136 140 C146 140 153 145 154 153 L142 153 Z', GOLD, 2.4)),
      sleeve: { k: 'long', c: c.d, d: GOLD, fringe: GOLD },
    };
  },
  grand: (c, fab) => {
    const sk = 'M103 182 C76 192 38 238 25 296 C56 313 90 317 120 317 C150 317 184 313 215 296 C202 238 164 192 137 182 Z';
    // a tier: down the skirt's side (a, b: the curve's two control points, e: where it ends), then n scallops across
    const tier = (a, b, e, n, drop, h) => {
      const pts = list(n + 1, (i, t) => [e[0] + (240 - 2 * e[0]) * t, e[1] + drop * (1 - (2 * t - 1) ** 2)]);
      const hem = pts.slice(1).map(([x, y], i) => `Q${n1((x + pts[i][0]) / 2)} ${n1(Math.max(y, pts[i][1]) + h)} ${n1(x)} ${n1(y)}`).join(' ');
      return { d: `M103 182 C${a[0]} ${a[1]} ${b[0]} ${b[1]} ${e[0]} ${e[1]} ${hem} C${240 - b[0]} ${b[1]} ${240 - a[0]} ${a[1]} 137 182 Z`, hem: `M${e[0]} ${e[1]} ${hem}`, pts: pts.slice(1, -1) };
    };
    const low = tier([82.5, 189.6], [55.6, 218], [38.2, 256.7], 5, 17, 15), top = tier([90, 186.8], [74.5, 199.9], [60.5, 218.6], 4, 15, 14);
    const ruff = 'M88 151 C93 142 104 146 110 152 C116 156 124 156 130 152 C136 146 147 142 152 151 C153 161 146 167 139 163 C134 169 127 168 120 165 C113 168 106 169 101 163 C94 167 87 161 88 151 Z';
    return {
      skirt: p(sk, c.d) + ln('M29 287 C60 304 92 308 120 308 C148 308 180 304 211 287', '#fff', 5) + row(9, (i, t) => ci(40 + 160 * t, 291 + Math.sin(t * Math.PI) * 11, 2.6, GOLD, 1.4))
        + p(low.d, c.m) + fab(low.d) + ln(low.hem, GOLD, 3.2) + p(top.d, c.l) + ln('M108 190 C98 204 84 220 76 232 M132 190 C142 204 156 220 164 232 M116 192 C112 208 108 224 105 242 M124 192 C128 208 132 224 135 242', c.m, 2.4) + ln(top.hem, GOLD, 3.2)
        + low.pts.map(([x, y]) => mo(M.gem, x, y + 3, 5.6, c.l, 1.8)).join('') + top.pts.map(([x, y]) => bow(x, y + 1, 9, { m: GOLD, l: '#fff2b8', d: GOLD_D }, 2)).join('')
        + glint([[62, 250, 9], [96, 262, 7.5], [121, 254, 9], [146, 262, 7.5], [178, 250, 9], [47, 281, 7], [84, 293, 8], [156, 293, 8], [193, 281, 7], [104, 208, 6.5], [137, 214, 7.5]]),
      top: p(SWEET, c.m) + fab(SWEET) + ln('M112 168 L109 182 M128 168 L131 182 M120 168 V182', c.d, 2.2, 0.8) + p(ruff, c.l, 2.8) + ln('M96 151 C98 156 99 159 101 162 M114 155 L113 165 M126 155 L127 165 M144 151 C142 156 141 159 139 162', c.m, 2.2) + jewel(120, 160, 6, '#ff5d8f') + sash(GOLD, 7) + mo(M.gem, 120, 187, 5, '#fff', 1.8),
      sleeve: { k: 'glove', c: '#fff' },
    };
  },
};
function mirrorX(d) { let i = 0; return d.replace(/-?\d+(\.\d+)?/g, (v) => (i++ % 2 === 0 ? String(n1(240 - Number(v))) : v)); } // (absolute points only)

// ======================================================================== hair: { back, front }
const shine = (c) => ln('M94 53 Q104 43 118 42', c.l, 4.5, 0.85);
// a ringlet: slanted turns, one over the next, down from (x, y)
const ringlet = (c, x, y, n, r) => row(n, (i, t) => el(x + Math.sin(i * 0.9) * 2, y + i * r * 1.06, r * (1 - t * 0.34), r * 0.68, c.m, 2.8, -26) + ln(`M${n1(x - r * 0.34 + Math.sin(i * 0.9) * 2)} ${n1(y + i * r * 1.06 + r * 0.06)} q${n1(r * 0.3)} ${n1(-r * 0.34)} ${n1(r * 0.66)} ${n1(-r * 0.3)}`, c.l, 2, 0.75));
const SWEEP = 'M77 97 C69 51 94 32 120 32 C146 32 171 51 163 97 C161 86 158 77 152 70 C138 74 118 70 105 53 C104 65 95 75 85 79 C81 84 79 90 77 97 Z';
const PARTED = 'M77 98 C69 50 94 32 120 32 C146 32 171 50 163 98 C160 78 146 64 121 47 C96 64 80 78 77 98 Z';
const BANGS = 'M77 97 C69 50 94 32 120 32 C146 32 171 50 163 97 C161 90 159 84 157 80 C151 83 145 82 140 78 C134 83 126 83 120 79 C114 83 106 83 100 78 C95 82 89 83 83 80 C81 84 79 90 77 97 Z';
const lockR = (c, d = 'M154 82 C163 104 161 124 168 146 C172 160 162 170 154 160 C146 148 153 128 150 110 C150 100 153 92 154 82 Z') => p(d, c.m) + ln('M158 104 C160 124 158 138 161 154', c.d, 2.2, 0.7);
const HAIRS = {
  waves: (c) => ({
    back: p('M76 74 C58 102 70 128 58 152 C48 172 62 190 54 208 C68 218 82 206 92 214 C104 206 136 206 148 214 C158 206 172 218 186 208 C178 190 192 172 182 152 C170 128 182 102 164 74 C156 34 84 34 76 74 Z', c.m) + ln('M70 128 C62 154 76 174 66 200 M84 150 C78 172 86 190 82 206 M170 128 C178 154 164 174 174 200 M156 150 C162 172 154 190 158 206', c.d, 2.6, 0.75),
    front: both(lockR(c)) + p(SWEEP, c.m) + ln('M106 40 C108 56 122 66 146 68', c.d, 2.4, 0.7) + shine(c),
  }),
  straight: (c) => ({
    back: p('M76 72 C64 108 64 160 63 210 C84 218 156 218 177 210 C176 160 176 108 164 72 C154 34 86 34 76 72 Z', c.m) + ln('M74 120 L72 206 M86 140 L85 211 M166 120 L168 206 M154 140 L155 211', c.d, 2.6, 0.7),
    front: both(p('M155 82 C164 108 164 140 163 172 L150 172 C152 144 152 112 150 92 Z', c.m) + ln('M157 104 L157 166', c.d, 2.2, 0.7)) + p(BANGS, c.m) + ln('M108 60 L106 74 M120 58 V74 M132 60 L134 74', c.d, 2.2, 0.65) + shine(c),
  }),
  pony: (c) => ({
    back: p('M132 40 C150 6 204 16 208 68 C210 108 226 128 210 170 C196 168 188 150 184 132 C178 106 170 76 140 58 Z', c.m) + ln('M156 32 C186 46 192 84 196 110 C200 130 206 144 206 160 M150 44 C172 60 180 90 184 116', c.d, 2.6, 0.7) + ln('M160 24 Q182 24 194 44', c.l, 4, 0.8),
    front: p('M77 97 C69 51 92 34 118 32 C146 32 171 51 163 97 C162 82 158 70 148 62 C130 74 100 66 96 58 C90 70 82 80 77 97 Z', c.m) + ln('M100 56 C112 44 128 38 142 40 M124 66 C136 62 142 54 146 44', c.d, 2.4, 0.7) + shine(c) + p('M80 84 C74 98 78 112 84 120 C88 110 86 98 86 88 Z', c.m, 2.6) + p('M134 42 C136 32 148 30 154 38 C156 46 146 54 140 54 Z', '#ff8fb8', 2.6),
  }),
  braids: (c) => ({
    back: p('M80 74 C76 100 80 112 86 120 L154 120 C160 112 164 100 160 74 C152 40 88 40 80 74 Z', c.d),
    front: both(row(7, (i) => el(162 + Math.sin(i / 2) * 2.4, 112 + i * 12.6, 9.6 - i * 0.55, 8.4, c.m, 2.8, i % 2 ? 24 : -24)) + p('M157 196 C152 206 154 214 162 220 C170 214 172 206 167 196 Z', c.m, 2.8) + p('M155 190 h14 v8 h-14 Z', '#ff8fb8', 2.4)) + p(PARTED, c.m) + ln('M121 47 V34 M108 52 C94 62 86 72 82 84 M133 52 C146 62 154 72 158 84', c.d, 2.4, 0.7) + shine(c),
  }),
  buns: (c) => ({
    back: p('M76 74 C70 100 74 116 82 124 L158 124 C166 116 170 100 164 74 C154 40 86 40 76 74 Z', c.d) + both(ci(163, 36, 20, c.m, 3) + ln('M152 36 C152 26 168 24 172 34 C174 44 160 48 160 38', c.d, 2.6)),
    front: both(p('M155 82 C162 98 162 112 158 128 C152 120 152 104 150 92 Z', c.m, 2.8)) + p(BANGS, c.m) + ln('M108 60 L106 74 M120 58 V74 M132 60 L134 74', c.d, 2.2, 0.65) + shine(c),
  }),
  puffs: (c) => ({
    back: p('M80 76 C78 96 80 106 86 112 L154 112 C160 106 162 96 160 76 C152 42 88 42 80 76 Z', c.d) + both(puff([[176, 52, 16], [190, 40, 14], [176, 30, 15], [196, 58, 13], [184, 72, 13], [168, 66, 12], [186, 52, 16]], c.m, 3) + ln('M176 38 q5 -4 8 2 M190 50 q6 -2 6 5 M176 58 q-1 7 6 7', c.d, 2.4, 0.8)),
    front: p('M79 92 C73 54 96 35 120 35 C144 35 167 54 161 92 C158 76 146 64 121 54 C96 64 82 76 79 92 Z', c.m) + ln('M121 54 V37 M104 58 C94 64 88 70 84 80 M136 58 C146 64 152 70 156 80', c.d, 2.4, 0.75) + ln('M100 48 Q108 42 116 41', c.l, 4, 0.75) + both(el(161, 60, 5.5, 8, '#ffd445', 2.4, 24)),
  }),
  curls: (c) => ({
    back: puff([...list(15, (i) => { const a = Math.PI * (0.8 + (i * 1.4) / 14); return [120 + 48 * Math.cos(a), 80 + 46 * Math.sin(a), 17]; }), [76, 124, 15], [164, 124, 15], [120, 70, 44], [84, 138, 13], [156, 138, 13]], c.m, 3) + ln('M66 78 q6 -6 10 1 M74 52 q7 -4 9 3 M98 32 q7 -3 8 4 M134 32 q7 -3 8 4 M160 50 q7 -4 9 3 M166 78 q6 -6 10 1 M72 110 q5 6 10 1 M160 110 q5 6 10 1', c.d, 2.6, 0.8),
    front: puff([[86, 70, 10], [97, 59, 11], [111, 53, 11.5], [126, 53, 11.5], [141, 58, 11], [153, 69, 10]], c.m, 3) + fl('M84 66 C92 46 148 46 156 66 L150 56 C140 40 100 40 90 56 Z', c.m) + ln('M93 58 q5 -5 9 1 M108 51 q5 -5 9 1 M126 51 q5 -5 9 1 M141 58 q5 -4 8 2', c.d, 2.4, 0.8) + ln('M96 38 Q106 32 118 31', c.l, 4, 0.7),
  }),
  bob: (c) => ({
    back: p('M74 74 C62 104 62 130 76 142 C92 148 106 142 112 132 L128 132 C134 142 148 148 164 142 C178 130 178 104 166 74 C156 34 84 34 74 74 Z', c.m) + ln('M72 116 C72 126 76 134 82 138 M168 116 C168 126 164 134 158 138', c.d, 2.6, 0.7),
    front: both(p('M155 80 C166 104 165 126 156 138 C147 134 148 114 150 94 Z', c.m) + ln('M158 104 C160 116 158 126 156 132', c.d, 2.2, 0.7)) + p(SWEEP, c.m) + ln('M106 40 C108 56 122 66 146 68', c.d, 2.4, 0.7) + shine(c),
  }),
  updo: (c) => ({
    back: p('M80 76 C78 98 82 108 88 114 L152 114 C158 108 162 98 160 76 C152 42 88 42 80 76 Z', c.d) + ci(120, 25, 21, c.m, 3) + ln('M106 26 C108 12 130 10 134 22 C136 34 116 38 116 28 C116 22 124 20 126 25', c.d, 2.6),
    front: p(PARTED, c.m) + ln('M108 50 C94 62 86 72 82 84 M133 52 C146 62 154 72 158 84', c.d, 2.4, 0.7) + both(ln('M160 92 C166 100 160 106 164 114 C167 120 162 124 160 120', INK, 7) + ln('M160 92 C166 100 160 106 164 114 C167 120 162 124 160 120', c.m, 2.8)) + shine(c) + p('M98 40 C110 32 130 32 142 40 C132 44 108 44 98 40 Z', '#fff', 2.4) + row(4, (i) => ci(108 + i * 8, 38.6 - (i === 1 || i === 2 ? 1 : 0), 2, c.l === '#ffffff' ? '#ffd445' : '#ff8fb8')),
  }),
  short: (c) => ({
    back: p('M80 74 C74 94 78 106 84 112 L156 112 C162 106 166 94 160 74 C152 42 88 42 80 74 Z', c.d),
    front: p('M78 98 C64 70 76 44 92 40 C96 26 114 24 120 32 C130 20 148 26 150 40 C168 46 174 74 162 98 C161 88 158 82 154 78 L148 86 L141 70 L131 84 L122 68 L110 84 L101 70 L91 86 L86 79 C82 84 80 90 78 98 Z', c.m) + ln('M96 44 C98 54 102 60 108 64 M122 36 C122 48 126 56 132 62 M148 44 C146 54 146 60 150 68', c.d, 2.4, 0.7) + shine(c),
  }),
  ringlets: (c) => ({
    back: p('M78 76 C74 98 78 110 85 116 L155 116 C162 110 166 98 162 76 C152 40 88 40 78 76 Z', c.d) + puff([[102, 30, 13], [120, 23, 17], [138, 30, 13]], c.m, 3) + ln('M108 24 q6 -7 12 0 M124 30 q6 -6 12 0', c.d, 2.4, 0.8) + both(ringlet(c, 172, 112, 8, 11)),
    front: both(ringlet(c, 160.5, 100, 7, 8.6)) + p(PARTED, c.m) + ln('M121 47 V34 M108 52 C94 62 86 72 82 84 M133 52 C146 62 154 72 158 84', c.d, 2.4, 0.7) + shine(c) + both(ci(146, 49, 3.6, '#fff', 2) + ci(153, 57, 3.6, '#fff', 2) + ci(158, 66, 3.6, '#fff', 2)),
  }),
};

// ======================================================================== on the head
const CROWNS = {
  tiara: (c) => p('M86 56 L86 38 L97 46 L104 25 L113 41 L120 12 L127 41 L136 25 L143 46 L154 38 L154 56 C142 46 98 46 86 56 Z', c.m) + ln('M90 50 C102 43 138 43 150 50', c.l, 3) + jewel(120, 33, 6.5, '#ff5d8f') + jewel(104, 41, 4, '#5cacf6') + jewel(136, 41, 4, '#5cacf6') + ci(120, 10, 4, '#fff', 2.2) + ci(104, 23, 3, '#fff', 2) + ci(136, 23, 3, '#fff', 2) + mo(M.spark, 153, 21, 7.5, '#fff', 1.1) + mo(M.spark, 87, 17, 6.4, '#fff', 1),
  crown: (c) => p('M85 55 L78 18 L100 35 L120 5 L140 35 L162 18 L155 55 C142 64 98 64 85 55 Z', c.m) + fl('M85 55 L83 45 C100 54 140 54 157 45 L155 55 C142 64 98 64 85 55 Z', c.d, 0.8) + ci(78, 16, 5, c.l, 2.4) + ci(120, 3, 6, '#ff5d6c', 2.6) + ci(162, 16, 5, c.l, 2.4) + jewel(120, 42, 6, '#5cacf6') + ci(100, 45, 3.4, '#ff8fb8', 2) + ci(140, 45, 3.4, '#ff8fb8', 2) + ln('M88 32 L92 44', '#fff', 3, 0.7),
  wreath: (c) => list(8, (i) => { const a = Math.PI * (1.13 + (i * 0.74) / 7); return [120 + 45 * Math.cos(a), 84 + 47 * Math.sin(a), i]; }).map(([x, y, i]) => mo(M.leaf, x + (i < 4 ? -4 : 4), y - 5, 9, i % 2 ? '#69c86e' : '#4fae57', 2, i < 4 ? -40 : 40)).join('') + list(7, (i) => { const a = Math.PI * (1.17 + (i * 0.66) / 6); return [120 + 45 * Math.cos(a), 84 + 47 * Math.sin(a), i]; }).map(([x, y, i]) => flower(x, y, i % 2 ? 9.5 : 12.5, i % 2 ? c.l : c.m, i % 2 ? c.d : GOLD, 2)).join(''),
  ice: (c) => both(p('M150 57 L144 40 L152 28 L161 38 L158 58 Z', c.l, 2.6) + p('M131 50 L130 26 L139 8 L148 26 L146 53 Z', c.m, 2.8) + fl('M139 8 L148 26 L146 53 L139 51 Z', '#fff', 0.55)) + p('M108 49 L106 12 L120 -14 L134 12 L132 49 Z', c.l, 3) + fl('M120 -14 L134 12 L132 49 L120 48 Z', '#fff', 0.7) + ln('M106 12 L120 18 L134 12 M120 18 V47', c.d, 2) + puff(list(8, (i) => [84 + i * 10.3, 55 - Math.sin((i / 7) * Math.PI) * 9, 6.4]), '#fff', 2.6) + mo(M.spark, 162, 13, 8, '#fff', 1.1) + mo(M.spark, 86, 19, 7, '#fff', 1),
  muffs: (c) => ln('M78 88 C72 14 168 14 162 88', INK, 11) + ln('M78 88 C72 14 168 14 162 88', c.d, 5.5) + both(puff([[166, 78, 9], [174, 84, 9], [177, 94, 9], [170, 103, 9], [160, 100, 8], [157, 88, 9], [167, 91, 13]], c.m, 2.8) + ln('M162 84 q4 -3 7 0 M168 96 q4 2 6 -2', c.d, 2.2, 0.6)),
  bow: (c) => p('M114 40 C104 52 98 62 96 74 L108 66 L114 74 C118 62 120 52 120 42 Z M126 40 C136 52 142 62 144 74 L132 66 L126 74 C122 62 120 52 120 42 Z', c.d, 2.8) + both(p('M120 34 C130 4 170 4 166 32 C170 58 134 62 120 38 Z', c.m) + ln('M128 32 C138 24 148 22 156 24 M128 38 C138 44 148 46 156 44', c.d, 2.6, 0.75)) + el(120, 36, 9.5, 11, c.l, 3),
  stars: (c) => ln('M80 82 C76 22 164 22 160 82', INK, 10) + ln('M80 82 C76 22 164 22 160 82', c.d, 4.6) + mo(M.star, 90, 38, 13, c.m, 2.6, -16) + mo(M.star, 150, 38, 13, c.m, 2.6, 16) + mo(M.star, 120, 22, 20, c.m, 3) + mo(M.star, 120, 21, 9, c.l),
  antlers: (c) => both(ln('M142 48 C148 30 154 22 162 6 M150 28 C160 28 168 24 174 16 M145 40 C138 28 138 18 142 8', INK, 10) + ln('M142 48 C148 30 154 22 162 6 M150 28 C160 28 168 24 174 16 M145 40 C138 28 138 18 142 8', '#b58050', 5)) + both(mo(M.leaf, 152, 50, 10, '#69c86e', 2, 60) + mo(M.leaf, 134, 40, 9, '#4fae57', 2, -30) + flower(146, 46, 10.5, c.m)) + flower(120, 40, 13, c.l, GOLD) + both(flower(163, 5, 6, c.l, GOLD, 1.8)),
  shells: (c) => both(shell(150, 48, 11, c, 2.4, 24) + shell(138, 35, 13, { m: c.l, d: c.m }, 2.4, 12) + ci(158, 60, 3.6, '#fff', 2) + ci(146, 32, 3.6, '#fff', 2)) + shell(120, 24, 20, c, 3) + ci(108, 42, 4, '#fff', 2) + ci(120, 45, 4.6, '#fff', 2) + ci(132, 42, 4, '#fff', 2),
  cone: (c) => p('M102 16 L124 -21 L140 17 C130 23 112 23 102 16 Z', '#e9b26e') + ln('M108 8 L132 14 M114 -4 L134 2 M133 -4 L112 20 M137 8 L124 22', '#b97a35', 2) + p('M84 50 C80 22 98 11 120 11 C142 11 160 22 156 50 C151 60 145 48 139 54 C133 64 126 50 120 57 C114 64 107 50 101 55 C95 62 88 58 84 50 Z', c.m) + ln('M94 32 Q101 21 113 19', '#fff', 4, 0.75) + [[104, 38, 30], [118, 30, -30], [134, 36, 60], [126, 44, 0], [146, 42, 40], [94, 46, -20]].map(([x, y, r], k) => at(x, y, 1, ln('M-3 0 H3', ['#ff5d8f', '#4dabf7', '#51cf66', '#ffd43b', '#a97df2'][k % 5], 3.4), r)).join('') + ln('M146 14 C148 6 154 2 158 3', '#4f9a52', 2.4) + ci(146, 19, 7, '#ef3b52', 2.6) + ci(143.6, 16.8, 1.8, '#fff'),
  horns: (c) => both(p('M137 47 C152 38 162 22 156 -4 C174 12 178 42 159 60 C151 58 143 54 137 47 Z', c.m) + ln('M151 40 L163 49 M158 28 L169 35 M160 14 L169 19', c.d, 2.8) + ln('M160 4 C164 14 163 24 158 34', c.l, 3, 0.8)) + p('M108 44 L120 32 L132 44 L120 58 Z', GOLD, 2.6) + mo(M.flame, 120, 45, 7, '#ff6b4a', 1.6),
  wizard: (c) => el(120, 48, 60, 14, c.d, 3) + p('M86 45 C92 18 102 0 148 -18 C137 0 146 22 154 45 C138 56 102 56 86 45 Z', c.m) + p('M87 40 C102 50 138 50 153 40 L154 47 C138 57 102 57 86 47 Z', GOLD, 2.4) + mo(M.star, 108, 26, 7, GOLD, 1.8, -10) + mo(M.moon, 130, 14, 6.5, GOLD, 1.8, -20) + mo(M.star, 131, 32, 4.4, GOLD, 1.4) + ln('M98 34 C102 18 110 8 122 0', c.l, 3.4, 0.7) + mo(M.star, 149, -14, 8, GOLD, 2, 14),
  headset: (c) => ln('M80 84 C72 14 168 14 160 84', INK, 13) + ln('M80 84 C72 14 168 14 160 84', c.m, 7) + ln('M92 42 C102 30 116 28 124 28', c.l, 3) + both(p('M156 72 C168 70 176 78 176 90 C176 102 168 110 156 108 Z', c.m) + p('M156 74 C150 80 150 100 156 106 Z', INK, 1) + mo(M.star, 167, 90, 6, '#fff')) + note(182, 46, 11, c.d) + note(58, 40, 9, c.d),
};

CROWNS.starcrown = (c) => { // points that carry stars, the middle one the biggest
  const g = c === FAM.yellow ? '#fff2b8' : GOLD;
  return p('M85 57 C83 46 80 38 77 31 L96 43 L102 17 L113 39 L120 9 L127 39 L138 17 L144 43 L163 31 C160 38 157 46 155 57 C142 48 98 48 85 57 Z', c.m) + fl('M84.6 54 L83.4 47 C98 39 142 39 156.6 47 L155.4 54 C142 46 98 46 84.6 54 Z', c.d, 0.75)
    + both(mo(M.star, 164, 27, 8.6, g, 2.2, 14) + mo(M.star, 139, 12, 10.4, g, 2.3, 8)) + mo(M.star, 120, -3, 16, g, 2.8) + mo(M.star, 120, -3.6, 7.4, '#fff')
    + jewel(120, 42, 5, '#ff5d8f') + both(jewel(138, 44, 3.6, '#5cacf6')) + mo(M.spark, 152, -6, 6.5, '#fff', 1) + mo(M.spark, 90, 0, 5.4, '#fff', 1);
};

// ======================================================================== on the back: { back, front }
const collar = (c) => p('M92 147 C100 139 107 137 110 134 L120 150 L130 134 C133 137 140 139 148 147 C141 159 128 156 120 153 C112 156 99 159 92 147 Z', c.d, 2.8);
const CAPE = 'M97 148 C74 190 46 252 39 306 C64 321 176 321 201 306 C194 252 166 190 143 148 Z';
const BACKS = {
  butterfly: (c) => ({ back: both(p('M126 172 C158 172 200 184 206 212 C206 242 168 246 148 224 C136 210 128 190 126 172 Z', c.m, 3.4) + p('M124 164 C140 118 188 80 222 90 C246 102 236 150 206 166 C182 178 148 178 124 170 Z', c.m, 3.4) + fl('M144 158 C156 130 188 106 210 110 C222 118 214 144 194 154 C176 162 158 162 144 158 Z', c.l) + fl('M150 186 C168 186 188 194 190 210 C188 224 168 226 158 214 C152 206 150 196 150 186 Z', c.l) + ln('M130 166 C160 154 190 132 208 112 M136 178 C156 190 176 204 188 214', c.d, 2.6, 0.75) + [[224, 104, 4], [226, 120, 3.4], [220, 136, 3], [200, 208, 3.4], [194, 224, 3]].map(([x, y, r]) => ci(x, y, r, '#fff')).join('')) }),
  fairy: (c) => ({ back: both(`<g opacity=".93">${p('M126 170 C160 168 204 190 208 228 C202 248 170 234 152 214 C138 200 128 186 126 170 Z', c.l, 3)}${p('M124 162 C134 110 174 56 218 54 C236 62 224 112 198 142 C176 166 146 172 124 168 Z', c.l, 3)}</g>` + ln('M128 162 C150 130 184 88 214 64 M140 150 C164 142 192 124 212 98 M136 152 C142 124 160 94 186 70 M132 176 C158 188 184 208 202 228 M140 186 C150 204 164 218 182 228', c.m, 2.4) + mo(M.spark, 206, 84, 8, '#fff') + mo(M.spark, 176, 116, 6, '#fff') + mo(M.spark, 188, 214, 6, '#fff') + mo(M.spark, 228, 140, 7, GOLD, 1.4)) }),
  angel: (c) => ({ back: both(p('M126 160 C146 114 190 86 232 90 C236 104 226 112 218 114 C230 118 230 132 216 136 C224 142 220 154 206 156 C210 166 200 174 190 172 C188 186 170 188 160 180 C150 190 134 184 126 174 Z', c.m, 3.2) + ln('M218 114 C200 116 182 124 168 138 M216 136 C200 138 184 146 172 156 M206 156 C192 158 178 164 168 172', c.d, 2.6) + ln('M150 138 C166 118 186 106 208 100', c.l === '#ffffff' ? c.d : c.l, 3, 0.7)) }),
  cape: (c) => ({ back: p(CAPE, c.m) + ln('M94 176 C80 220 68 270 64 311 M146 176 C160 220 172 270 176 311 M108 186 C102 230 98 280 96 315 M132 186 C138 230 142 280 144 315', c.d, 2.8, 0.75) + ln('M43 298 C68 311 172 311 197 298', GOLD, 5), front: collar(c) + ci(120, 152, 6, GOLD, 2.4) + mo(M.gem, 120, 152, 3, '#ff5d6c') }),
  furcape: (c) => ({ back: p('M95 148 C74 186 54 232 48 268 C76 284 164 284 192 268 C186 232 166 186 145 148 Z', c.m) + ln('M90 182 C78 216 70 246 68 272 M150 182 C162 216 170 246 172 272', c.d, 2.8, 0.75) + puff(list(12, (i) => [50 + i * 12.8, 270 + Math.sin((i / 11) * Math.PI) * 9, 9]), '#fff', 2.8), front: puff([[92, 148, 8.5], [100, 154, 9], [110, 157, 9], [120, 158, 9], [130, 157, 9], [140, 154, 9], [148, 148, 8.5]], '#fff', 2.8) + mo(M.gem, 120, 158, 5.5, c.m, 2) }),
  starcape: (c) => ({ back: p(CAPE, c.m) + ln('M94 176 C80 220 68 270 64 311 M146 176 C160 220 172 270 176 311', c.d, 2.8, 0.8) + [[82, 218, 7], [158, 218, 7], [68, 256, 8], [172, 256, 8], [56, 288, 6], [184, 288, 6], [84, 284, 7], [156, 284, 7]].map(([x, y, r]) => mo(M.star, x, y, r, GOLD, 1.8, x % 30)).join('') + ln('M43 298 C68 311 172 311 197 298', GOLD, 4), front: collar(c) + mo(M.moon, 120, 152, 8, GOLD, 2.2, -20) }),
  fins: (c) => ({ back: both(p('M126 160 C150 126 192 98 232 98 C222 112 226 122 236 130 C220 134 216 146 224 158 C208 158 200 168 204 182 C188 174 174 180 170 194 C156 182 138 182 126 174 Z', c.l, 3.2) + ln('M130 166 C158 142 192 116 226 102 M132 168 C164 152 196 138 228 131 M134 170 C162 164 190 160 216 158 M134 172 C158 172 182 174 198 178 M134 174 C150 178 160 182 166 188', c.m, 3) + bubble(216, 82, 6, c) + bubble(228, 180, 5, c)) }),
  sweetpack: (c) => ({ back: both(p('M166 184 L206 156 C214 164 204 172 212 182 C204 190 214 200 206 210 Z', c.l, 3) + ln('M178 184 L200 170 M178 185 L202 184 M178 186 L200 200', c.d, 2.4)) + el(120, 184, 60, 40, c.m, 3.2) + ln('M80 160 C92 176 92 196 80 210 M160 160 C148 176 148 196 160 210', '#fff', 7), front: both(ln('M138 144 C145 158 145 172 140 184', INK, 9) + ln('M138 144 C145 158 145 172 140 184', c.d, 4.4)) }),
  batwings: (c) => ({ back: both(p('M128 160 C146 118 184 76 232 68 C222 88 228 110 240 126 C222 126 212 138 212 158 C198 148 180 156 172 176 C160 166 144 166 132 178 Z', c.m, 3.4) + fl('M142 156 C158 126 186 94 218 82 C214 98 218 112 226 120 C212 124 204 134 202 148 C190 142 176 148 168 164 C158 156 150 154 142 156 Z', c.l) + ln('M134 164 C160 130 194 90 230 70 M150 146 C176 132 206 124 236 126 M144 154 C166 146 190 146 210 156 M138 162 C150 160 162 166 170 174', c.d, 3) + mo(M.flame, 208, 105, 12, GOLD, 2.2, 14) + mo(M.flame, 181, 126, 9.5, GOLD, 2, 10) + mo(M.flame, 190, 149, 7.5, GOLD, 1.8, 10)) }),
  train: (c) => { // so long that it lies on the floor, with a white fur edge
    const hem = list(17, (i, t) => [9 + 222 * t, 300 + Math.sin(t * Math.PI) * 15]);
    return { back: p('M97 148 C70 192 36 244 4 292 C0 310 44 322 120 322 C196 322 240 310 236 292 C204 244 170 192 143 148 Z', c.m) + ln('M92 182 C74 226 52 270 38 304 M148 182 C166 226 188 270 202 304 M106 190 C98 232 88 280 82 312 M134 190 C142 232 152 280 158 312', c.d, 2.8, 0.75) + [[66, 244, 8], [174, 244, 8], [50, 276, 7], [190, 276, 7], [84, 212, 6], [156, 212, 6]].map(([x, y, r]) => mo(M.crown, x, y, r, GOLD, 1.8)).join('')
        + puff(hem.map(([x, y]) => [x, y, 9]), '#fff', 2.8) + hem.filter((_, i) => i % 2).map(([x, y]) => ln(`M${n1(x)} ${n1(y - 3)} v5`, INK, 2.8)).join(''),
      front: puff([[92, 148, 8], [100, 153, 8.5], [110, 156, 8.5], [120, 157, 8.5], [130, 156, 8.5], [140, 153, 8.5], [148, 148, 8]], '#fff', 2.8) + ln('M99 150 v4 M110 153 v4 M130 153 v4 M141 150 v4', INK, 2.4) + ci(120, 158, 7, GOLD, 2.4) + mo(M.gem, 120, 158.6, 4, c.m, 1.4) };
  },
  broom: (c) => ({ back: ln('M40 304 L190 116', INK, 11) + ln('M40 304 L190 116', '#a86f3f', 5.6) + p('M178 124 C168 98 190 58 230 34 C246 72 228 112 200 134 Z', '#f0bd62') + ln('M190 114 C196 88 210 66 226 50 M196 120 C210 100 224 80 232 64 M186 106 C186 88 196 70 210 58', '#c98a2e', 2.6) + p('M174 120 L194 140 L204 128 L184 108 Z', c.m, 2.8) + bow(186, 126, 10, c) }),
  guitar: (c) => ({ back: ln('M70 238 L200 96', INK, 16) + ln('M70 238 L200 96', '#8a5a34', 10) + ln('M74 238 L202 98 M69 233 L197 93', '#ffe9b0', 1.4) + at(204, 92, 1, p('M-9 -14 L9 -14 L7 12 L-7 12 Z', c.d, 2.8) + ci(-11, -7, 3, '#fff', 1.8) + ci(11, -7, 3, '#fff', 1.8) + ci(-10, 3, 3, '#fff', 1.8) + ci(10, 3, 3, '#fff', 1.8), 42) + at(56, 252, 1, p('M-24 -34 C-8 -44 10 -44 24 -34 C34 -24 22 -12 26 -2 C44 10 42 46 0 48 C-42 46 -44 10 -26 -2 C-22 -12 -34 -24 -24 -34 Z', c.m, 3.2) + ci(0, -8, 9, '#4a3222', 2.4) + p('M-11 18 h22 v6 h-22 Z', '#4a3222', 1.4) + mo(M.star, 18, 30, 7, '#fff'), 42), front: ln('M97 146 C108 160 128 172 140 182', INK, 9) + ln('M97 146 C108 160 128 172 140 182', c.d, 4.6) }),
};

// ======================================================================== shoes (the right one; the left is its mirror)
const FLAT = 'M122 298 C120 312 123 320 133 321 C147 322 159 320 157 312 C153 306 144 306 142 297 C136 303 128 303 122 298 Z';
const boot = (top) => `M119 ${top} L145 ${top} L145 300 C155 302 161 308 160 320 L121 320 C118 304 120 ${top + 22} 119 ${top} Z`;
const SHOES = {
  starter: () => p(FLAT, '#fff') + ln('M125 305 Q132 309 141 304', '#bccde6', 2.4),
  flats: (c) => p(FLAT, c.m) + ln('M146 312 Q152 312 155 315', c.l, 3) + ln('M121 296 L142 288 M142 297 L122 287', c.d, 2.6) + bow(136, 307, 5.4, c, 1.8),
  glass: (c) => p('M121 296 C119 308 120 316 124 321 L131 321 L133 313 C142 320 159 323 160 316 C156 307 145 306 142 296 C136 302 128 302 121 296 Z', c.l) + ln('M145 311 Q152 312 156 316', '#fff', 3) + mo(M.crown, 140, 305, 6.6, GOLD, 1.7) + mo(M.spark, 158, 304, 7, '#fff', 1),
  fuzzy: (c) => p(boot(270), c.m) + ln('M124 312 H158', c.d, 3.4) + ln('M130 288 L136 294 M136 288 L130 294', '#fff', 2.4) + puff([[121, 270, 6.5], [129, 272, 7], [137, 272, 7], [144, 270, 6.5]], '#fff', 2.6),
  boots: (c) => p(boot(250), c.m) + fl('M119 250 H145 V260 H119 Z', c.d) + ln('M119 260 H145', INK, 2.4) + ln('M127 268 L138 274 M138 268 L127 274 M127 280 L138 286 M138 280 L127 286', c.l, 2.4) + ln('M121 319 H160', INK, 5),
  slippers: (c) => p(FLAT, c.m) + both('') + mo(M.leaf, 148, 308, 6, '#69c86e', 1.6, 70) + flower(139, 306, 8.5, c.l, GOLD, 1.8),
  kicks: (c) => p('M120 284 L143 284 L146 300 C156 302 162 307 161 314 L121 314 Z', c.m) + p('M119 313 H162 C163 321 158 322 154 322 H123 C119 322 118 318 119 313 Z', '#fff', 2.8) + ln('M140 292 L146 290 M141 298 L148 296', '#fff', 2.6) + mo(M.star, 132, 299, 9.4, GOLD, 1.9),
  sandals: (c, m) => p(FLAT, m.skin) + ln('M121 317 H158', INK, 5) + ln('M123 304 C131 309 140 306 144 303', INK, 8) + ln('M123 304 C131 309 140 306 144 303', c.m, 3.8) + ln('M121 292 H143', INK, 8) + ln('M121 292 H143', c.m, 3.8) + shell(145, 306, 7, FAM.pink, 1.8, 20),
  candyboots: (c) => p(boot(256), '#fff') + fl('M119.5 268 L145 260 V270 L120 280 Z M120 292 L145 282 V292 L120 303 Z M121 314 L147 302 C152 303 156 306 158 310 L134 320 H121 Z', c.m) + p(boot(256), 'none') + p('M117 252 H147 V260 H117 Z', c.m, 2.6),
  claws: (c) => p(boot(262), c.m) + ln('M122 276 q5 5 10 0 q5 5 10 0 M122 288 q5 5 10 0 q5 5 10 0', c.d, 2.4) + p('M118 262 L122 252 L127 260 L132 250 L137 260 L142 252 L146 262 Z', c.d, 2.4) + p('M146 320 L149 311 L154 320 Z M154 320 L156 311 L163 320 Z M138 320 L141 311 L146 320 Z', '#fff', 2),
  curly: (c) => p('M120 290 L143 290 L146 303 C156 306 166 303 166 295 C166 289 159 289 159 294 C156 286 173 282 175 294 C177 310 164 320 150 320 L121 320 C118 310 121 300 120 290 Z', c.m) + p('M117 288 L122 282 L127 288 L132 281 L137 288 L142 282 L146 288 L145 296 H119 Z', GOLD, 2.4) + ci(161, 291, 3.4, GOLD, 1.8),
  heels: (c) => p('M121 297 C119 308 120 316 124 321 L130.5 321 L133 313 C142 320 160 323.5 161 316 C157 307 146 306 142 297 C136 303 127 303 121 297 Z', c.m) + ln('M124 300 C130 305 138 304 142 299', c.l, 2.6) + ln('M146 312 Q152 313 156 316', c.l, 2.8) + bow(143, 306, 6, { m: c.l, l: '#fff', d: c.d }, 1.8) + mo(M.spark, 128, 311, 4, '#fff', 0.8) + mo(M.spark, 155, 304, 5, '#fff', 0.9),
  disco: (c) => p(boot(254), c.m) + p('M118 310 H162 V322 H118 Z', '#fff', 2.6) + row(5, (i) => ci(124 + i * 8.2, 316, 2.6, rbow[(i * 2) % 6])) + note(132.6, 281, 9.5, '#fff') + ln('M119 262 H145', '#fff', 3.4) + glint([[125, 270, 5], [140, 293, 6], [150, 305, 6]]),
};

// ======================================================================== in the hand (0,0 is the grip)
const stick = (y0, y1, c = '#b58050', w = 3.6) => ln(`M0 ${y0} V${y1}`, INK, w + 4.6) + ln(`M0 ${y0} V${y1}`, c, w);
const HANDS = {
  wand: (c) => stick(16, -40, '#fff') + mo(M.star, 0, -50, 19, c.m, 3) + mo(M.star, 0, -51, 9, c.l) + mo(M.spark, 22, -67, 8, '#fff', 1.1) + mo(M.spark, -20, -33, 6.6, '#fff', 1) + ln('M0 -34 C10 -30 6 -20 14 -16', c.d, 2.6),
  bouquet: (c) => mo(M.leaf, -18, -26, 11, '#69c86e', 2.2, -50) + mo(M.leaf, 18, -26, 11, '#69c86e', 2.2, 50) + p('M-13 -14 L0 18 L13 -14 Z', '#fff', 2.8) + ln('M-6 -8 L0 12 L6 -8', c.l === '#ffffff' ? c.d : c.l, 2.4) + flower(-12, -24, 11, c.l) + flower(12, -24, 11, c.l) + flower(0, -36, 13, c.m) + flower(0, -18, 11, c.m) + bow(0, 4, 7, c, 2),
  fan: (c) => p('M0 6 L-36 -22 C-30 -46 30 -46 36 -22 Z', c.m) + ln('M0 4 L-24 -32 M0 4 L-9 -38 M0 4 L9 -38 M0 4 L24 -32', c.d, 2.4) + ln('M-30 -20 C-22 -36 22 -36 30 -20', c.l, 3) + puff(list(7, (i) => { const a = Math.PI * (1.19 + (i * 0.62) / 6); return [38 * Math.cos(a), 2 + 40 * Math.sin(a), 6]; }), '#fff', 2.4) + ci(0, 5, 3.6, GOLD, 2),
  parasol: (c) => stick(18, -84, '#fff') + p('M-48 -58 C-44 -96 44 -96 48 -58 C40 -66 32 -66 24 -58 C16 -66 8 -66 0 -58 C-8 -66 -16 -66 -24 -58 C-32 -66 -40 -66 -48 -58 Z', c.m) + fl('M-24 -58 C-20 -78 -8 -88 0 -88 C8 -88 20 -78 24 -58 C16 -66 8 -66 0 -58 C-8 -66 -16 -66 -24 -58 Z', c.l) + ln('M-24 -58 C-20 -78 -8 -87 0 -87 C8 -87 20 -78 24 -58', c.d, 2.2) + p('M-48 -58 C-44 -96 44 -96 48 -58 C40 -66 32 -66 24 -58 C16 -66 8 -66 0 -58 C-8 -66 -16 -66 -24 -58 C-32 -66 -40 -66 -48 -58 Z', 'none') + mo(M.crown, 0, -92, 7.6, GOLD, 2.2) + mo(M.crown, 0, -72.5, 7.4, GOLD, 1.7) + mo(M.crown, -33, -69.5, 5.8, GOLD, 1.6, -14) + mo(M.crown, 33, -69.5, 5.8, GOLD, 1.6, 14) + ln('M0 18 C0 26 -10 26 -10 18', INK, 7) + ln('M0 18 C0 26 -10 26 -10 18', '#fff', 2.8),
  teacup: (c) => el(0, 6, 24, 6, '#fff', 2.6) + ln('M15 -14 C28 -16 28 2 13 0', INK, 7) + ln('M15 -14 C28 -16 28 2 13 0', '#fff', 2.8) + p('M-18 -18 H18 C18 -2 12 5 0 5 C-12 5 -18 -2 -18 -18 Z', c.m) + el(0, -18, 18, 5, '#c98a55', 2.6) + mo(M.heart, 0, -6, 6, '#fff') + ln('M-6 -28 q-5 -6 0 -12 q5 -6 0 -12 M6 -28 q-5 -6 0 -12 q5 -6 0 -12', '#fff', 3, 0.9),
  lantern: (c) => ln('M0 0 C-12 6 -14 14 -14 20 M0 0 C12 6 14 14 14 20', INK, 3.4) + ci(0, 40, 27, '#fff3b0', 0, 0.55) + p('M-15 20 H15 L20 48 L13 60 H-13 L-20 48 Z', c.l) + p('M-17 16 H17 L15 24 H-15 Z', c.m, 2.6) + p('M-14 57 H14 V65 H-14 Z', c.m, 2.6) + mo(M.star, 0, 40, 13, GOLD, 2.2),
  cocoa: (c) => ln('M16 -18 C30 -20 30 2 14 0', INK, 8) + ln('M16 -18 C30 -20 30 2 14 0', c.m, 3.4) + p('M-18 -24 H18 L15 8 H-15 Z', c.m) + ln('M-17 -8 H16.5', c.d, 4) + el(0, -24, 18, 5.4, '#7a4a2c', 2.6) + p('M-10 -31 h9 v8 h-9 Z', '#fff', 2) + p('M1 -33 h9 v8 h-9 Z', '#fff', 2) + ln('M-8 -38 q-5 -6 0 -12 q5 -6 0 -10 M6 -40 q-5 -6 0 -12 q5 -6 0 -10', '#fff', 3, 0.9),
  shellwand: (c) => stick(18, -36, '#ffe9b0') + shell(0, -50, 20, c, 3) + ci(-9, -28, 4, '#fff', 2) + ci(9, -28, 4, '#fff', 2) + ci(0, -24, 4.6, '#fff', 2) + bubble(22, -74, 6, c) + bubble(-22, -66, 4.4, c),
  lolly: (c) => stick(18, -24, '#fff') + ci(0, -46, 26, '#fff', 3.2) + (c === FAM.rainbow ? list(6, (i) => { const a = (i * Math.PI) / 3, b = a + Math.PI / 3; return fl(`M0 -46 Q${n1(16 * Math.cos(a + 0.7))} ${n1(-46 + 16 * Math.sin(a + 0.7))} ${n1(24 * Math.cos(a))} ${n1(-46 + 24 * Math.sin(a))} A24 24 0 0 1 ${n1(24 * Math.cos(b))} ${n1(-46 + 24 * Math.sin(b))} Q${n1(16 * Math.cos(b + 0.7))} ${n1(-46 + 16 * Math.sin(b + 0.7))} 0 -46 Z`, rbow[i]); }).join('') : ln('M0 -46 C6 -52 12 -44 6 -38 C-2 -30 -16 -38 -12 -52 C-6 -68 18 -64 19 -44', c.m, 8)) + `<circle cx="0" cy="-46" r="26" fill="none" stroke="${INK}" stroke-width="3.2"/>` + ln('M-17 -56 Q-12 -65 -3 -67', '#fff', 3.6, 0.8) + bow(0, -16, 8, c === FAM.rainbow ? FAM.pink : c, 2.2),
  egg: (c) => mo(M.flame, -19, -9, 13, '#ff9d47', 2.4, -16) + mo(M.flame, 19, -9, 13, '#ff9d47', 2.4, 16) + p('M0 -46 C14 -46 20 -24 19 -12 C18 2 9 6 0 6 C-9 6 -18 2 -19 -12 C-20 -24 -14 -46 0 -46 Z', c.m) + ln('M-14 -20 q5 6 9 0 q5 6 10 0 q5 6 9 0 M-10 -32 q5 5 10 0 q5 5 10 0 M-15 -7 q5 5 10 0 q5 5 10 0 q5 5 10 0', c.d, 2.4) + ln('M-9 -36 Q-6 -41 -1 -42', '#fff', 3.6, 0.8) + mo(M.flame, 0, -18, 10.5, GOLD, 2),
  book: (c) => p('M-21 -44 H17 C21 -44 22 -42 22 -39 V4 C22 7 20 8 17 8 H-21 Z', c.m) + p('M-21 2 H20 M-21 8', 'none', 2.4) + fl('M-15 2 H20 V6.6 H-15 Z', '#fff') + ln('M-13 -44 V2', c.d, 4) + mo(M.star, 5, -22, 10.5, GOLD, 2.2) + ln('M22 -26 h-6 M22 -18 h-6', GOLD, 4) + mo(M.spark, -14, -58, 6, GOLD, 1.2) + mo(M.spark, 12, -62, 8, '#fff', 1.2),
  mic: (c) => p('M-6 -12 H6 L4 22 H-4 Z', INK, 2) + ln('M-1 -8 L-1.5 16', '#8e98d6', 2.6) + p('M-9 -16 H9 V-9 H-9 Z', GOLD, 2.4) + ci(0, -28, 14, c.m, 3) + ln('M-10 -34 L8 -18 M-4 -40 L12 -26 M10 -36 L-8 -18 M2 -41 L-12 -28', c.d, 1.8, 0.8) + note(23, -48, 9, c.d) + glint([[-4, -32, 8], [5, -22, 5.5]]) + mo(M.spark, -20, -44, 9, '#fff', 1.2) + mo(M.spark, 19, -17, 7, '#fff', 1.1),
};
HANDS.mask = (c) => { // on a gold stick, with feathers
  const d = 'M0 -56 C10 -64 28 -66 37 -58 C39 -42 28 -30 15 -31 C7 -32 3 -38 0 -41 C-3 -38 -7 -32 -15 -31 C-28 -30 -39 -42 -37 -58 C-28 -66 -10 -64 0 -56 Z';
  return stick(18, -36, GOLD) + mo(M.leaf, 40, -66, 13, c.d, 2.2, 56) + mo(M.leaf, 29, -77, 15, c.l, 2.2, 34) + mo(M.leaf, 15, -80, 14, '#fff', 2.2, 12) + p(d, c.m) + ln('M0 -51.5 C9 -59 25 -61 32 -55.5 C33 -45 26 -35.5 15.5 -36 C9.5 -36.5 4 -42 0 -46 C-4 -42 -9.5 -36.5 -15.5 -36 C-26 -35.5 -33 -45 -32 -55.5 C-25 -61 -9 -59 0 -51.5 Z', c.l, 2)
    + el(-17, -47, 8, 5.4, '#fff', 2.4, 12) + el(17, -47, 8, 5.4, '#fff', 2.4, -12) + jewel(0, -56, 5.4, GOLD) + ci(29, -55, 2, GOLD, 1.2) + ci(-29, -55, 2, GOLD, 1.2);
};
const HAND_BOX = { mask: '-44 -98 100 122', parasol: '-54 -102 108 134', lantern: '-34 -8 68 80', teacup: '-30 -56 60 72', cocoa: '-32 -66 64 80', book: '-30 -74 60 90', bouquet: '-32 -54 64 80', fan: '-46 -48 92 62', egg: '-34 -56 68 68', mic: '-32 -62 64 90' };

// ======================================================================== at the neck
const swag = (n, r, f) => list(n, (i) => { const t = i / (n - 1), x = 103 + 34 * t, y = 142 + Math.sin(t * Math.PI) * r; return f(x, y, i); }).join('');
const NECKS = {
  pearls: (c) => swag(9, 15, (x, y) => ci(x, y, 4, c.m, 2)) + swag(7, 8, (x, y) => ci(x + (120 - x) * 0.12, y - 2, 3.2, c.l, 1.8)),
  scarf: (c) => p('M124 150 L146 194 L130 200 L116 154 Z', c.m, 2.8) + ln('M128 168 L138 163 M134 184 L143 180', '#fff', 4.4) + ln('M131 199 l1 7 M137 197 l2 7 M143 195 l3 6', c.d, 2.6) + p('M97 134 C106 143 134 143 143 134 C150 140 149 151 142 154 C128 161 112 161 98 154 C91 151 90 140 97 134 Z', c.m, 2.8) + ln('M106 142 L103 154 M120 145 V159 M134 142 L137 154', '#fff', 4),
  locket: (c) => ln('M104 141 C106 152 114 158 120 160 C126 158 134 152 136 141', INK, 4.6) + ln('M104 141 C106 152 114 158 120 160 C126 158 134 152 136 141', c.m, 2) + mo(M.star, 120, 163, 11, c.m, 2.6) + glint([[120, 162.6, 6]]) + mo(M.spark, 133, 172, 6, '#fff', 1) + mo(M.spark, 107, 169, 5.4, '#fff', 0.9),
  jewels: (c) => ln('M103 140 C106 152 113 157 120 158 C127 157 134 152 137 140', INK, 5) + ln('M103 140 C106 152 113 157 120 158 C127 157 134 152 137 140', GOLD, 2.4) + jewel(107, 153, 5, c.m) + jewel(133, 153, 5, c.m) + jewel(120, 164, 8, c.m) + mo(M.spark, 127, 158, 4, '#fff'),
  ribbon: (c) => p('M104 137 Q120 146 136 137 L137 144 Q120 153 103 144 Z', c.m, 2.4) + p('M118 150 L110 168 L117 166 L120 172 L123 166 L130 168 L122 150 Z', c.d, 2.2) + bow(120, 148, 11, c, 2.4),
  lei: (c) => swag(7, 20, (x, y, i) => flower(x + (x - 120) * 0.12, y, 8.4, i % 2 ? c.l : c.m, i % 2 ? c.d : GOLD, 1.8)),
  shellneck: (c) => ln('M104 141 C106 152 114 157 120 158 C126 157 134 152 136 141', INK, 3) + swag(6, 13, (x, y) => ci(x, y, 2.8, '#fff', 1.6)) + shell(120, 163, 10, c, 2.4),
  candyneck: (c) => swag(9, 13, (x, y, i) => (i === 4 ? '' : ci(x, y, 3.5, c === FAM.rainbow ? rbow[i % 6] : i % 2 ? '#fff' : c.m, 1.8))) + candy(120, 160, 14, c === FAM.rainbow ? FAM.pink : c, 2.2),
  amulet: (c) => ln('M104 141 C106 152 114 158 120 160 C126 158 134 152 136 141', INK, 5) + ln('M104 141 C106 152 114 158 120 160 C126 158 134 152 136 141', GOLD, 2.4) + ci(120, 164, 10.5, GOLD, 2.6) + mo(M.flame, 120, 163.6, 7.6, c.m, 1.8) + mo(M.spark, 134, 174, 6.4, '#fff', 1) + mo(M.spark, 106, 171, 5.4, '#fff', 0.9),
  potion: (c) => ln('M104 141 C106 150 114 154 120 155 C126 154 134 150 136 141', INK, 3) + p('M117 152 H123 V158 C130 161 130 173 120 173 C110 173 110 161 117 158 Z', '#fff', 2.4) + fl('M112.6 165 C117 163 123 167 127.4 164.6 C127.6 170 124 171.4 120 171.4 C116 171.4 112.4 170 112.6 165 Z', c.m) + ci(118, 168, 1.4, '#fff') + p('M116.5 149.4 h7 v4 h-7 Z', '#b58050', 1.8) + mo(M.spark, 132, 160, 5, c.l, 1),
  sash: (c) => p('M97 197 L93 212 L99 209 L103 215 L108 198 Z', c.d, 2.4) + p('M130 138 L146 146 C140 163 125 183 109 198 L96 186 C111 173 125 155 130 138 Z', c.m, 2.8) + ln('M133.6 141 C128 157 115 174 100 187 M142.6 145.4 C136 162 122 180 107 194', GOLD, 2.2) + ci(103, 192, 9, GOLD, 2.4) + mo(M.star, 103, 192, 6, '#fff', 1),
  noteneck: (c) => ln('M104 141 C106 152 114 157 120 158 C126 157 134 152 136 141', INK, 4.6) + ln('M104 141 C106 152 114 157 120 158 C126 157 134 152 136 141', c.m, 2) + note(121, 167, 12, c.m, 1.2),
};

// ======================================================================== fabrics: a repeating pattern
const FABRICS = {
  dots: [20, () => ci(5, 5, 3.6, '#fff') + ci(15, 15, 3.6, '#fff')],
  hearts: [24, (c) => mo(M.heart, 6, 7, 5, '#fff') + mo(M.heart, 18, 19, 5, c.d)],
  stripes: [16, (c) => `<rect x="0" y="0" width="8" height="16" fill="${c.l}"/>`],
  stardust: [30, () => mo(M.star, 8, 9, 7.6, GOLD) + mo(M.star, 23, 24, 6, '#fff')],
  blossoms: [28, (c) => flower(8, 8, 7, '#fff', GOLD, 0) + flower(22, 22, 5.6, c.l === '#ffffff' ? '#ffb7cf' : c.l, GOLD, 0) + ci(21, 7, 1.6, c.d) + ci(7, 22, 1.6, c.d)],
  flakes: [28, (c) => flake(8, 8, 6, c.l === '#ffffff' ? c.d : '#fff', 1.8) + flake(22, 22, 4.4, c.l === '#ffffff' ? c.d : '#fff', 1.6)],
  glitter: [36, (c) => mo(M.spark, 10, 11, 8.6, '#fff') + mo(M.spark, 28, 28, 7.6, GOLD) + mo(M.spark, 28, 8, 4.2, '#fff') + mo(M.spark, 9, 29, 4.2, c.l === '#ffffff' ? c.d : '#fff')],
  ripples: [24, (c) => ln('M0 6 q6 -6 12 0 q6 6 12 0', c.l, 3.4) + ln('M0 18 q6 -6 12 0 q6 6 12 0', c.d, 2.6, 0.7)],
  sprinkles: [26, () => [[5, 6, 30, 0], [17, 4, -40, 1], [11, 14, 70, 2], [22, 15, 10, 3], [5, 21, -20, 4], [17, 23, 50, 0]].map(([x, y, r, k]) => at(x, y, 1, ln('M-2.6 0 H2.6', ['#ff5d8f', '#4dabf7', '#ffd43b', '#51cf66', '#a97df2'][k], 2.8), r)).join('')],
  scales: [32, (c) => ln('M0 0 q4 9 8 0 q4 9 8 0 q4 9 8 0 q4 9 8 0 M-4 8 q4 9 8 0 q4 9 8 0 q4 9 8 0 q4 9 8 0 q4 9 8 0 M0 16 q4 9 8 0 q4 9 8 0 q4 9 8 0 q4 9 8 0 M-4 24 q4 9 8 0 q4 9 8 0 q4 9 8 0 q4 9 8 0 q4 9 8 0', c.d, 2.2, 0.8) + mo(M.flame, 9, 9, 7, GOLD, 1.2) + mo(M.flame, 25, 25, 7, GOLD, 1.2)],
  moons: [30, () => mo(M.moon, 9, 10, 8, GOLD, 0, -20) + mo(M.star, 23, 23, 5.6, '#fff') + ci(23, 7, 1.7, '#fff') + ci(8, 25, 1.7, '#fff')],
  tunes: [32, (c) => note(10, 11, 10.5, c.l === '#f2f6fb' ? INK : '#fff') + note(25, 26, 9, c.l === '#f2f6fb' ? c.d : c.l)],
  lace: [30, (c) => { const k = c.l === '#ffffff' ? c.d : '#fff'; return ln('M4 14 C2 4 14 2 15 10 C15 15.5 7.6 15.5 8.8 10.4 M26 29 C28 19 16 17 15 25 C15 30.5 22.4 30.5 21.2 25.4', k, 1.9) + mo(M.crown, 23, 9, 5.4, GOLD, 1) + mo(M.crown, 7, 24, 5.4, GOLD, 1); }],
};

// ======================================================================== magic in the air: around the model
const AIR = [[24, 58, 1], [216, 42, 0.8], [8, 122, 0.8], [234, 118, 1], [22, 196, 0.9], [226, 206, 0.8], [58, 16, 0.7], [180, 4, 0.7], [4, 250, 0.7], [236, 268, 0.9], [198, 160, 0.6], [44, 150, 0.6]];
const CLOSE = [[32, 34, 2], [71, 65, 1.8], [25, 77, 1.25], [72, 22, 1.3], [48, 56, 0.8]]; // on a magic's own card: a few, big
const air = (spots, f, n = 12) => (spots || AIR).slice(0, n).map(([x, y, s], i) => `<g class="rw-air" style="--i:${i}">${f(x, y, s, i)}</g>`).join('');
const MAGICS = {
  snowfall: (c, m, spots) => air(spots, (x, y, s, i) => (i % 3 === 2 ? ci(x, y, 4 * s, '#fff', 1.4) : flake(x, y, 11 * s, INK, 4.4) + flake(x, y, 11 * s, c.l === '#ffffff' ? '#fff' : c.l, 2.2))),
  sparkles: (c, m, spots) => air(spots, (x, y, s) => mo(M.spark, x, y, 13 * s, c.m, 1.8)),
  petals: (c, m, spots) => air(spots, (x, y, s, i) => mo(M.petal, x, y, 9 * s, i % 2 ? c.m : c.l, 2, i * 47)),
  lovehearts: (c, m, spots) => air(spots, (x, y, s, i) => mo(M.heart, x, y, 10 * s, i % 2 ? c.m : c.l, 2, i % 2 ? 12 : -12)),
  shooting: (c, m, spots) => air(spots, (x, y, s, i) => ln(`M${x + 8 * s} ${y - 8 * s} L${x + 26 * s} ${y - 24 * s}`, c.l, 4 * s) + mo(M.star, x, y, 11 * s, i % 3 ? c.m : GOLD, 2.2, 12) + mo(M.spark, x - 13 * s, y + 12 * s, 6.5 * s, '#fff', 1.1), 8),
  fireflies: (c, m, spots) => air(spots, (x, y, s) => ci(x, y, 12 * s, c.l, 0, 0.6) + mo(M.spark, x, y, 10 * s, c.m, 1.4) + ci(x, y, 2.6 * s, '#fff')),
  bubbles: (c, m, spots) => air(spots, (x, y, s, i) => (i % 3 === 1 ? fish(x, y, 12 * s, i % 2 ? FAM.orange : c, 1.9, x > 120 ? 8 : -8) : bubble(x, y, 11 * s, c, 2))),
  candyrain: (c, m, spots) => air(spots, (x, y, s, i) => candy(x, y, 13 * s, c === FAM.rainbow ? [FAM.pink, FAM.yellow, FAM.teal, FAM.purple][i % 4] : c, 2, i * 37)),
  embers: (c, m, spots) => air(spots, (x, y, s, i) => mo(M.flame, x, y, 12 * s, i % 2 ? c.m : GOLD, 2.2)),
  swirls: (c, m, spots) => air(spots, (x, y, s, i) => (i % 2 ? mo(M.spark, x, y, 11 * s, GOLD, 1.8) : at(x, y, s, ln('M-10 4 C-10 -10 10 -10 8 2 C6 9 -4 8 -3 1 C-2 -3 3 -3 3 0', INK, 6) + ln('M-10 4 C-10 -10 10 -10 8 2 C6 9 -4 8 -3 1 C-2 -3 3 -3 3 0', c.m, 3)))),
  melody: (c, m, spots) => air(spots, (x, y, s, i) => note(x, y, 14 * s, i % 2 ? c.m : c.d, 0.9)),
  confetti: (c, m, spots) => air(spots, (x, y, s, i) => { const k = c === FAM.rainbow ? rbow[i % 6] : [c.m, c.l, c.d][i % 3], curl = 'M-9 -7 q8 0 6 6 q-2 6 6 6 q6 0 5 6'; return at(x, y, s, i % 3 === 2 ? ln(curl, INK, 6) + ln(curl, k, 3) : p('M-4.6 -8.5 H4.6 V8.5 H-4.6 Z', k, 2.2), i * 47); }),
};

// ======================================================================== a friend's own things, on its picture (100 by 100)
const EXTRA = { frog: () => mo(M.crown, 50, 11, 13, GOLD, 2.6), parrot: () => note(86, 20, 15, '#7748c6', 1) + note(12, 34, 12, '#dc5a8c', 1) };
const palArt = (f) => `<text x="50" y="78" font-size="76" text-anchor="middle">${f.e}</text>${EXTRA[f.shape]?.() || ''}`;

// ======================================================================== putting it together
const START = { m: '#eef1f8', l: '#ffffff', d: '#b7c3da' }; // the plain dress a show starts in
const colorOf = (piece, m) => (piece?.fam === 'natural' ? m.hair : FAM[piece?.fam] || FAM.pink);
function dressOf(w, m) {
  const d = pieceOf(w.dress), f = pieceOf(w.fabric), c = f ? FAM[f.fam] : d ? colorOf(d, m) : START;
  let fab = () => '', defs = '';
  if (f && FABRICS[f.shape]) {
    const [size, draw] = FABRICS[f.shape], id = `rwf${++uid}`;
    defs = `<defs><pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse" patternTransform="rotate(10)">${draw(c)}</pattern></defs>`;
    fab = (path) => fl(path, `url(#${id})`) + p(path, 'none');
  }
  return { ...(DRESSES[d?.shape] || DRESSES.starter)(c, fab), defs };
}
const strap = (c) => both(ln('M137 153 C137 146 134 142 131 138', INK, 6.6) + ln('M137 153 C137 146 134 142 131 138', c, 2.8));
export const DOLL_BOX = '-12 -24 264 354';
// The model in a look. w: { slot: piece id }. only: 'head' (hair and what is on it) or 'dress', for a piece's own picture.
// friend: a picture (SVG) for the child's own monster, when it walks along.
export function dollSVG({ model, w = {} }, { pose = 'stand', mood = 'smile', cls = '', box = DOLL_BOX, only = '', friend = '' } = {}) {
  const m = modelOf(model), P = POSES[pose] || POSES.stand;
  const pc = (slot) => pieceOf(w[slot]);
  const draw = (set, slot) => { const x = pc(slot); return x && set[x.shape] ? set[x.shape](colorOf(x, m), m) : null; };
  const hair = pc('hair'), hs = (HAIRS[hair?.shape] || HAIRS[m.style])(hair ? colorOf(hair, m) : m.hair);
  const headArt = `<g class="rw-head">${head(m, mood)}${hs.front}${draw(CROWNS, 'crown') || ''}</g>`;
  const wrap = (body) => `<svg class="rw-doll ${cls}" viewBox="${box}" aria-hidden="true">${body}</svg>`;
  if (only === 'head') return wrap(`${hs.back}${fl('M110 112 V136 H130 V112 Z', m.skin)}${headArt}`);
  const dr = dressOf(w, m), sl = dr.sleeve;
  if (only === 'dress') return wrap(`${dr.defs}${dr.skirt}${dr.straps ? strap(dr.straps) : ''}${dr.top}${arm(POSES.stand.L, null, sl)}${arm(POSES.stand.free, null, sl)}`);
  const back = draw(BACKS, 'back') || {}, shoe = draw(SHOES, 'shoes') || SHOES.starter();
  const legs = both(ln(LEG, INK, 19) + ln(LEG, dr.legs || m.skin, 13.4));
  const item = draw(HANDS, 'hand'), R = item ? P.R : P.free, glove = sl.k === 'glove' ? sl.c : m.skin;
  const held = item ? at(R[4], R[5], 1, item, P.item) + ci(R[4], R[5], 7, glove, 2.8) : '';
  const left = `<g class="rw-arm">${arm(P.L, m, sl)}</g>`;
  const f = pc('friend'), pal = !f ? '' : f.own ? (friend ? `<g class="rw-pal">${friend.replace('<svg', '<svg x="-14" y="246" width="76" height="80"')}</g>` : '') : `<g class="rw-pal"><g transform="translate(-13 260.5) scale(0.737)">${palArt(f)}</g></g>`;
  return wrap(`${dr.defs}<ellipse class="rw-shadow" cx="120" cy="319" rx="62" ry="8" fill="${INK}" opacity=".15"/>${draw(MAGICS, 'magic') || ''}<g class="rw-back">${back.back || ''}</g>${hs.back}${legs}${both(shoe)}
    ${p(TORSO, m.skin)}${fl('M110.5 121 C114 131 126 131 129.5 121 V129 C126 137 114 137 110.5 129 Z', m.shade, 0.75)}<g class="rw-skirt">${dr.skirt}</g>${dr.straps ? strap(dr.straps) : ''}${dr.top}${back.front || ''}${draw(NECKS, 'neck') || ''}
    ${P.near ? '' : left}<g class="rw-arm">${arm(R, m, sl)}</g>${headArt}${P.near ? left : ''}${held}${pal}`);
}
// The littlest children's hearts (runway-sizes.js), in the color a show asks for: an empty one waits, a full one smiles
export const heartSVG = (color, full = true) => { const c = FAM[color] || FAM.pink; return `<svg class="rw-heart${full ? ' full' : ''}" viewBox="0 0 64 60" aria-hidden="true"><path d="M32 55 C10 39 4 28 4 18 C4 9 11 4 18 4 C25 4 30 8 32 15 C34 8 39 4 46 4 C53 4 60 9 60 18 C60 28 54 39 32 55 Z" fill="${full ? c.m : c.l}" stroke="${full ? INK : c.d}" stroke-width="${full ? 4 : 3.5}"${full ? '' : ' stroke-dasharray="7 6"'} stroke-linejoin="round" stroke-linecap="round"/>${full ? `${ci(23, 24, 3, INK)}${ci(41, 24, 3, INK)}${ln('M25 32 Q32 39.5 39 32', INK, 3.4)}` : ''}</svg>`; };
export const heartsHTML = (color, have, of = 3) => Array.from({ length: of }, (_, i) => heartSVG(color, i < have)).join('');
const ALONE = { muffs: '51 -14 138 138', headset: '51 -14 138 138', scarf: '66 126 108 108', sash: '62 126 116 116' }; // (the bigger hats and scarves)
// One piece's own picture, for the rail: what is worn on the head is shown on this model's head, a
// fabric on the dress being worn, and the rest alone. alone: a hat or a necklace too, without the model (to count things by color).
export function pieceSVG(id, { model, w = {}, friend = '', alone = false } = {}) {
  const x = pieceOf(id), m = modelOf(model);
  if (!x) return '';
  const c = colorOf(x, m), wrap = (box, body, cls = '') => `<svg class="rw-piece ${cls}" viewBox="${box}" aria-hidden="true">${body}</svg>`;
  if (x.slot === 'dress') return dollSVG({ model, w: { dress: id } }, { only: 'dress', box: '30 118 180 204', cls: 'rw-piece' });
  if (x.slot === 'fabric') return dollSVG({ model, w: { dress: w.dress, fabric: id } }, { only: 'dress', box: '30 118 180 204', cls: 'rw-piece' });
  if (x.slot === 'hair') return dollSVG({ model, w: { hair: id } }, { only: 'head', box: '26 0 192 226', cls: 'rw-piece' });
  if (alone && x.slot === 'crown') return wrap(ALONE[x.shape] || '61 -28 118 118', CROWNS[x.shape](c, m));
  if (alone && x.slot === 'neck') return wrap(ALONE[x.shape] || '84 124 72 72', NECKS[x.shape](c, m));
  if (x.slot === 'crown') return dollSVG({ model, w: { hair: w.hair, crown: id } }, { only: 'head', box: '46 -24 148 156', cls: 'rw-piece rw-crop' });
  if (x.slot === 'neck') return dollSVG({ model, w: { dress: w.dress, fabric: w.fabric, hair: w.hair, neck: id } }, { box: '78 121 84 84', cls: 'rw-piece rw-crop' });
  if (x.slot === 'back') { const b = BACKS[x.shape](c, m); return wrap('-6 24 252 300', b.back + (b.front || '')); }
  if (x.slot === 'shoes') { const one = SHOES[x.shape](c, m); return wrap('54 244 132 86', `<g transform="translate(-9 0)">${mir(one)}</g><g transform="translate(9 0)">${one}</g>`); }
  if (x.slot === 'hand') return wrap(HAND_BOX[x.shape] || '-36 -82 72 108', HANDS[x.shape](c, m));
  if (x.slot === 'magic') return wrap('0 0 100 100', MAGICS[x.shape](c, m, CLOSE), 'rw-crop');
  return x.own ? friend : wrap('0 0 100 100', palArt(x));
}
export const drawn = { DRESSES, HAIRS, CROWNS, BACKS, SHOES, HANDS, NECKS, FABRICS, MAGICS }; // (tests: every shape has a drawing)
export const drawnShape = (shape) => { const s = SHAPES[shape], set = { dress: DRESSES, hair: HAIRS, crown: CROWNS, back: BACKS, shoes: SHOES, hand: HANDS, neck: NECKS, fabric: FABRICS, magic: MAGICS }[s.slot]; return s.slot === 'friend' ? !!(s.e || s.own) : !!set?.[shape]; };
