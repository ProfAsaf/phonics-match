// Royal Runway's dresses, tops, skirts, pants, jackets, belts, socks and shoes, drawn on the model's box (240 by 330:
// neck 110-130, shoulders at y 145, waist 103-137 at y 183, hips at y 210, feet at y 303-321). Most are put together from
// parts by a short recipe in the catalog (runway-catalog.js): "skater square none sash,bow" is a skirt, a bodice, a sleeve
// and what is on it. c: the color (runway-kit.js); a pattern comes in as the paint c.m, so every part in the main color has it.
import { INK, GOLD, GOLD_D, n1, p, ln, fl, ci, el, mir, both, at, puff, row, list, M, mo, flower, shell, flake, note, bow, glint, jewel, rbow, mirrorX, poly, icon, I, G, WHITE, GREEN, RED } from './runway-kit.js';
import { trueColor } from './runway-extras.js';
import { hueOf } from './runway-looks.js';

const W = '#fff';
const sym = (d) => `${d} ${mirrorX(d)}`; // a line and its mirror (absolute points only)

// ======================================================================== skirts, from the waist down
// A skirt's outline: w half its width at the hem, y the hem, dip how much lower it hangs in the middle
const A = (w, y, dip = 9, b = 0.3) => { const h = y - 182; return `M103 182 C${n1(103 - (w - 17) * b)} ${n1(182 + h * 0.3)} ${n1(120 - w * 0.93)} ${n1(182 + h * 0.72)} ${120 - w} ${y} C${n1(120 - w * 0.55)} ${y + dip} ${n1(120 + w * 0.55)} ${y + dip} ${120 + w} ${y} C${n1(120 + w * 0.93)} ${n1(182 + h * 0.72)} ${n1(137 + (w - 17) * b)} ${n1(182 + h * 0.3)} 137 182 Z`; };
const edge = (w, y, dip, n) => list(n + 1, (i, t) => [n1(120 - w + 2 * w * t), n1(y + Math.sin(t * Math.PI) * dip * 0.75)]);
const wavy = (pts, h) => pts.slice(1).map(([x, y], i) => `Q${n1((x + pts[i][0]) / 2)} ${n1((y + pts[i][1]) / 2 + h)} ${x} ${y}`).join(' ');
const folds = (w, y, c, xs = [-0.62, -0.22, 0.22, 0.62], a = 0.22, o = 0.75) => ln(xs.map((k) => `M${n1(120 + k * 22)} ${n1(182 + (y - 182) * a)} Q${n1(120 + k * w * 0.66)} ${n1(182 + (y - 182) * 0.6)} ${n1(120 + k * w * 0.95)} ${n1(y - 1)}`).join(' '), c.d, 2.5, o);
const hemline = (w, y, dip, k, f, t = 4) => ln(`M${n1(120 - w * k)} ${n1(y - 8)} Q120 ${n1(y - 8 + dip * 1.5)} ${n1(120 + w * k)} ${n1(y - 8)}`, f, t);
// a gathered band, from (w1, y1) down to a wavy edge at (w2, y2)
function frill(w1, y1, w2, y2, f, line = '', { dip = 9, n = 8, h = 11, w = 2.8 } = {}) {
  const b = edge(w2, y2, dip, n);
  return p(`M${120 - w1} ${y1} L${b[0][0]} ${b[0][1]} ${wavy(b, h)} L${120 + w1} ${y1} Q120 ${n1(y1 + dip * 1.4)} ${120 - w1} ${y1} Z`, f, w)
    + (line ? ln(b.slice(1, -1).map(([x, y]) => `M${n1(120 + (x - 120) * 0.98)} ${n1(y - 1)} L${n1(120 + (x - 120) * (w1 / w2) * 1.02)} ${n1(y1 + dip * 0.7 + (y - y1) * 0.34)}`).join(' '), line, 2, 0.65) : '');
}
const tiers = (rows, c, alt) => rows.map(([w, y], i) => [i ? rows[i - 1][0] * 0.97 : 17, i ? rows[i - 1][1] - 3 : 182, w, y, alt ? (i % 2 ? c.l : c.m) : c.m]).reverse().map(([a, b, w, y, f]) => frill(a, b, w, y, f, f === c.l ? c.m : c.d, { n: Math.max(6, Math.round(w / 7)), h: 9 })).join('');
// one seam of a skirt cut in panels: s from -1 (left) to 1 (right)
const seam = (s, w, y, dip, b = 0.3) => { const h = y - 182, yy = y + Math.sin(((s + 1) / 2) * Math.PI) * dip * 0.75, q = [[120 + s * 17, 182], [120 + s * (17 + (w - 17) * b), 182 + h * 0.3], [120 + s * w * 0.93, 182 + h * 0.72], [120 + s * w, yy]].map((v) => v.map(n1).join(' ')); return { top: q[0], down: `C${q[1]} ${q[2]} ${q[3]}`, up: `C${q[2]} ${q[1]} ${q[0]}`, end: q[3] }; };
const panels = (n, w, y, dip, f) => list(n, (i) => { const a = seam((i / n) * 2 - 1, w, y, dip), b = seam(((i + 1) / n) * 2 - 1, w, y, dip); return p(`M${a.top} ${a.down} L${b.end} ${b.up} Z`, f(i), 2.2); }).join('');
const rowsOf = (d, rows, w = 2.2, tilt = 26) => rows.map(([hw, y, n, r, f]) => list(n, (i, t) => { const s = n > 1 ? t * 2 - 1 : 0; return [Math.abs(s), mo(d, 120 + s * hw, y - s * s * 4, r, f, w, -s * tilt)]; }).sort((a, b) => b[0] - a[0]).map((v) => v[1]).join('')).join('');
const BALL = 'M103 182 C84 197 52 240 41 297 C62 311 92 315 120 315 C148 315 178 311 199 297 C188 240 156 197 137 182 Z';
const ballFolds = (c) => ln('M100 196 C82 230 66 268 60 303 M140 196 C158 230 174 268 180 303 M110 200 C102 240 96 280 96 311 M130 200 C138 240 144 280 144 311', c.d, 2.6, 0.75);
const TRUMPET = 'M103 182 C94 203 93 226 100 249 C96 270 76 290 52 301 C84 317 156 317 188 301 C164 290 144 270 140 249 C147 226 146 203 137 182 Z';
const pleated = (w, y, n, c) => {
  const b = edge(w, y, 8, n), top = (i) => n1(103 + (34 * i) / n);
  const d = `M103 182 L${b[0][0]} ${b[0][1]} ${b.slice(1).map(([x, yy]) => `L${x} ${n1(yy + 5)} L${x} ${yy}`).join(' ')} L137 182 Z`;
  return p(d, c.m) + b.slice(1).map(([x, yy], i) => fl(`M${top(i + 1)} 184 L${x} ${n1(yy + 3)} L${n1(x - (w * 0.62) / n)} ${n1(yy + 3)} Z`, c.d, 0.5)).join('') + ln(b.slice(1, -1).map(([x, yy], i) => `M${top(i + 1)} 186 L${x} ${n1(yy + 2)}`).join(' '), INK, 1.7, 0.55);
};
export const SKIRTS = {
  mini: (c) => p(A(38, 226, 8), c.m) + folds(38, 226, c, [-0.5, 0, 0.5]) + hemline(38, 226, 8, 0.93, c.l, 3.6),
  skater: (c) => frill(40, 226, 56, 241, W, '#c9d3e6') + p(A(55, 236), c.m) + folds(55, 236, c) + hemline(55, 236, 9, 0.94, c.l, 3.6),
  aline: (c) => p(A(50, 254), c.m) + folds(50, 254, c) + hemline(50, 254, 9, 0.95, c.l),
  midi: (c) => p(A(57, 276, 10), c.m) + folds(57, 276, c) + hemline(57, 276, 10, 0.96, c.l) + hemline(55, 268, 10, 0.95, c.l, 2.4),
  maxi: (c) => p(A(60, 302, 12), c.m) + folds(60, 302, c, [-0.66, -0.3, 0, 0.3, 0.66]) + hemline(60, 302, 12, 0.96, c.l),
  swing: (c) => frill(60, 238, 82, 254, W, '#c9d3e6', { n: 10 }) + p(A(80, 248, 12, 0.62), c.m) + folds(80, 248, c, [-0.7, -0.36, 0, 0.36, 0.7]) + hemline(80, 248, 12, 0.93, c.l, 4.6),
  pleat: (c) => pleated(47, 232, 9, c),
  pleatlong: (c) => pleated(52, 280, 9, c),
  gores: (c) => panels(8, 66, 262, 11, (i) => (i % 2 ? c.l : c.m)) + p(A(66, 262, 11), 'none'),
  goresball: (c) => panels(10, 82, 298, 15, (i) => (i % 2 ? c.l : c.m)) + p(A(82, 298, 15), 'none'),
  tier: (c) => tiers([[33, 206], [46, 229], [60, 252]], c),
  tieralt: (c) => tiers([[33, 206], [46, 229], [60, 252]], c, true),
  tierlong: (c) => tiers([[34, 206], [46, 231], [57, 256], [67, 280], [76, 303]], c),
  tierball: (c) => tiers([[42, 209], [58, 236], [70, 264], [80, 298]], c, true),
  bubble: (c) => p('M103 182 C66 186 54 216 68 238 C84 252 156 252 172 238 C186 216 174 186 137 182 Z', c.m) + ln('M108 190 C96 206 90 224 92 244 M132 190 C144 206 150 224 148 244 M120 190 V248 M98 188 C80 200 74 218 78 236 M142 188 C160 200 166 218 162 236', c.d, 2.5, 0.7) + p('M74 238 C92 250 148 250 166 238 L162 248 C144 257 96 257 78 248 Z', c.l, 2.6),
  tulip: (c) => p('M137 182 C160 204 164 232 152 254 C130 250 104 222 103 182 Z', c.l) + p('M103 182 C80 204 76 232 88 254 C110 250 136 222 137 182 Z', c.m) + ln('M108 190 C94 208 90 228 95 244 M118 190 C106 210 102 224 104 238', c.d, 2.4, 0.75),
  highlow: (c) => p('M103 182 C86 204 66 244 60 288 C80 278 98 242 120 236 C142 242 160 278 180 288 C174 244 154 204 137 182 Z', c.m) + ln('M108 190 C96 212 82 242 74 268 M132 190 C144 212 158 242 166 268 M116 192 C112 208 108 222 104 236 M124 192 C128 208 132 222 136 236', c.d, 2.5, 0.75) + ln('M62 281 C82 270 98 236 120 230 C142 236 158 270 178 281', c.l, 3.6),
  hanky: (c) => p('M103 182 C88 208 74 238 58 280 L78 262 L88 292 L104 264 L120 300 L136 264 L152 292 L162 262 L182 280 C166 238 152 208 137 182 Z', c.l) + p('M103 182 C92 202 82 224 70 254 L88 240 L98 264 L110 242 L120 270 L130 242 L142 264 L152 240 L170 254 C158 224 148 202 137 182 Z', c.m) + ln('M110 192 C104 212 100 228 97 244 M130 192 C136 212 140 228 143 244 M120 192 V250', c.d, 2.4, 0.7),
  trumpet: (c) => p(TRUMPET, c.m) + ln('M108 256 C102 274 88 292 74 303 M132 256 C138 274 152 292 166 303 M116 260 C114 278 110 296 104 309 M124 260 C126 278 130 296 136 309', c.d, 2.6, 0.75) + ln('M101 248 C108 256 132 256 139 248', c.l, 4),
  trumpetfrill: (c) => frill(22, 268, 68, 300, c.l, c.m, { n: 10 }) + frill(20, 246, 46, 280, c.m, c.d, { n: 8 }) + p('M103 182 C94 203 93 226 99 254 C108 262 132 262 141 254 C147 226 146 203 137 182 Z', c.m) + ln('M108 196 C104 216 104 234 107 250 M132 196 C136 216 136 234 133 250', c.d, 2.3, 0.7),
  ball: (c) => p(BALL, c.m) + ballFolds(c) + ln('M43 288 C64 302 92 306 120 306 C148 306 176 302 197 288', c.l, 5),
  ballopen: (c) => p(BALL, c.m) + p('M113 183 C107 230 94 280 86 312 C108 316 132 316 154 312 C146 280 133 230 127 183 Z', c.l) + ln('M100 196 C82 230 66 268 60 303 M140 196 C158 230 174 268 180 303', c.d, 2.6, 0.75) + ln('M112 214 C105 250 97 284 90 311 M128 214 C135 250 143 284 150 311', W, 3.4) + list(3, (i) => bow(120, 214 + i * 32, 8 + i * 2, { m: c.m, l: c.l, d: c.d }, 2.2)).join(''),
  ballswag: (c) => p(BALL, c.m) + ballFolds(c) + ln('M66 244 C80 262 98 258 106 242 C112 262 128 262 134 242 C142 258 160 262 174 244 M52 274 C68 290 88 286 96 270 C106 292 134 292 144 270 C152 286 172 290 188 274', c.l, 5) + [[66, 243], [106, 241], [134, 241], [174, 243], [52, 273], [96, 269], [144, 269], [188, 273]].map(([x, y]) => flower(x, y, 6, c.l, GOLD, 1.8)).join(''),
  ballstar: (c) => p(BALL, c.m) + ballFolds(c) + fl('M53 262 C70 272 92 262 120 270 C148 262 170 272 187 262 C192 274 196 286 199 297 C178 311 148 315 120 315 C92 315 62 311 41 297 C44 286 48 274 53 262 Z', c.l, 0.8) + p(BALL, 'none') + [[84, 290, 7], [120, 296, 8], [156, 290, 7], [64, 282, 5], [176, 282, 5], [102, 278, 5], [138, 278, 5]].map(([x, y, r]) => mo(M.star, x, y, r, GOLD, 1.8, x % 20)).join('') + glint([[90, 236, 6], [150, 236, 6], [120, 222, 5.5], [74, 262, 6], [166, 262, 6]]),
  ballrose: (c) => p(BALL, c.m) + ballFolds(c) + [[60, 288], [84, 299], [108, 303], [132, 303], [156, 299], [180, 288], [72, 272], [96, 282], [120, 286], [144, 282], [168, 272]].map(([x, y], i) => icon('rose', x, y, 9.4, i % 2 ? { m: c.l, l: c.l, d: c.d } : { m: c.m === c.l ? c.d : c.l, l: c.l, d: c.d }, 1.8)).join(''),
  balllace: (c) => p(BALL, c.m) + ballFolds(c) + frill(76, 282, 82, 300, W, '#c9d3e6', { dip: 14, n: 11 }) + ln('M50 268 C72 280 96 284 120 284 C144 284 168 280 190 268', W, 3) + edge(68, 266, 16, 10).map(([x, y]) => ci(x, y, 2.4, W, 1.2)).join(''),
  ballcloud: (c) => p(BALL, c.m) + ballFolds(c) + puff([...edge(74, 292, 16, 9).map(([x, y], i) => [x, y, i % 2 ? 11 : 13])], W, 2.8) + puff([[82, 240, 7], [91, 236, 8], [100, 241, 7]], W, 2.2) + puff([[142, 252, 7], [151, 248, 8], [160, 253, 7]], W, 2.2),
  feather: (c) => p(A(52, 262, 10), c.d) + rowsOf(M.petal, [[50, 262, 8, 15, c.m], [44, 246, 7, 15, c.l], [37, 230, 7, 14, c.m], [28, 214, 6, 14, c.l], [19, 199, 5, 13, c.m]]),
  leafy: (c) => p(A(50, 254, 10), c.d) + rowsOf('M0 11 C-7 4 -7 -6 0 -9 C7 -6 7 4 0 11 Z', [[49, 256, 8, 14, c.m], [43, 240, 7, 14, c.d], [35, 224, 7, 13, c.m], [26, 209, 6, 13, c.l], [18, 196, 5, 11, c.m]], 2.2, 30),
  scallop: (c) => [[54, 260, 9, c.d], [48, 242, 8, c.l], [40, 224, 7, c.m], [29, 206, 5, c.l]].map(([w, y, n, f]) => frill(17, 183, w, y - 8, f, '', { n, h: 19, dip: 8 })).join('') + ln('M110 188 L106 200 M120 188 V202 M130 188 L134 200', c.d, 2.2, 0.7),
  fringe: (c) => p(A(33, 232, 6, 0.2), c.m) + [198, 214, 230].map((y, r) => { const w = [23, 28, 32][r]; return ln(edge(w, y, 5, 11).map(([x, yy]) => `M${x} ${yy} L${n1(120 + (x - 120) * 1.08)} ${n1(yy + 13)}`).join(' '), INK, 4.6) + ln(edge(w, y, 5, 11).map(([x, yy]) => `M${x} ${yy} L${n1(120 + (x - 120) * 1.08)} ${n1(yy + 13)}`).join(' '), r % 2 ? c.m : c.l, 2.2) + ln(`M${120 - w} ${y} Q120 ${y + 8} ${120 + w} ${y}`, c.d, 3); }).join(''),
  cloud: (c) => puff([[76, 236, 15], [94, 246, 16], [116, 250, 17], [138, 248, 16], [160, 238, 15], [86, 220, 15], [106, 230, 16], [128, 231, 16], [150, 221, 15], [98, 204, 13], [118, 212, 14], [138, 205, 13], [110, 194, 10], [128, 194, 10]], c.m, 2.8) + fl('M104 190 L134 190 L152 212 L158 236 L140 250 L98 250 L78 236 L88 212 Z', c.m) + ln('M84 238 q6 7 13 2 M112 246 q7 7 14 1 M144 242 q7 5 12 -2 M98 218 q7 6 12 1 M130 220 q7 5 12 -2', c.d, 2.3, 0.65),
  starhem: (c) => p('M103 182 C90 204 78 226 66 246 L80 246 L86 262 L98 249 L108 266 L120 250 L132 266 L142 249 L154 262 L160 246 L174 246 C162 226 150 204 137 182 Z', c.m) + folds(50, 246, c, [-0.5, 0, 0.5]) + [[80, 240], [98, 244], [120, 245], [142, 244], [160, 240]].map(([x, y]) => mo(M.star, x, y, 5, c.l, 1.5)).join(''),
  pencil: (c) => p('M103 182 C95 196 94 216 98 250 C106 254 134 254 142 250 C146 216 145 196 137 182 Z', c.m) + ln('M108 192 C104 210 104 230 106 248 M132 192 C136 210 136 230 134 248', c.d, 2.3, 0.7) + ln('M99 243 Q120 249 141 243', c.l, 3.4),
  jelly: (c) => ln('M84 226 q-9 16 0 30 q8 14 -2 30 M156 226 q9 16 0 30 q-8 14 2 30', INK, 8) + ln('M84 226 q-9 16 0 30 q8 14 -2 30 M156 226 q9 16 0 30 q-8 14 2 30', c.l, 3.6) + ln('M99 230 q-8 16 0 32 q8 14 0 32 M141 230 q8 16 0 32 q-8 14 0 32 M120 232 q-7 16 0 30 q7 16 0 34', INK, 8) + ln('M99 230 q-8 16 0 32 q8 14 0 32 M141 230 q8 16 0 32 q-8 14 0 32 M120 232 q-7 16 0 30 q7 16 0 34', c.m, 3.6) + frill(58, 214, 60, 236, c.l, '', { n: 8, h: 13 }) + p('M103 182 C70 186 52 208 58 228 C78 238 162 238 182 228 C188 208 170 186 137 182 Z', c.m) + ln('M74 214 C80 200 92 192 104 190', W, 4, 0.75) + [[92, 222], [120, 226], [148, 222], [108, 206], [134, 206]].map(([x, y]) => ci(x, y, 3.4, c.l)).join(''),
  rose: (c) => p('M103 182 C60 184 44 222 62 252 C80 276 160 276 178 252 C196 222 180 184 137 182 Z', c.m) + p('M66 206 C58 232 74 258 104 262 C112 246 102 216 66 206 Z', c.m, 2.6) + p('M174 206 C182 232 166 258 136 262 C128 246 138 216 174 206 Z', c.m, 2.6) + p('M88 192 C78 216 94 246 120 250 C146 246 162 216 152 192 C138 208 102 208 88 192 Z', c.l, 2.6) + ln('M104 204 C104 222 112 232 122 232 C132 232 136 222 132 212 C128 206 118 208 118 216 C118 222 124 223 126 219', c.d, 2.6),
  pumpkin: (c) => el(82, 219, 24, 33, c.d, 3) + el(158, 219, 24, 33, c.d, 3) + el(100, 221, 23, 36, c.m, 3) + el(140, 221, 23, 36, c.m, 3) + el(120, 222, 19, 38, c.m, 3) + ln('M74 206 Q70 220 76 236 M166 206 Q170 220 164 236', c.l, 2.6) + both(mo(M.leaf, 130, 189, 9, GREEN.m, 2.2, -56)),
  strips: (c) => list(9, (i) => { const s = (i - 4) / 4, x = 120 + s * 17, X = 120 + s * 54, w = 7.5; return [Math.abs(s), p(`M${n1(x - 3)} 182 L${n1(X - w)} ${n1(250 - s * s * 8)} Q${n1(X)} ${n1(262 - s * s * 8)} ${n1(X + w)} ${n1(250 - s * s * 8)} L${n1(x + 3)} 182 Z`, i % 2 ? c.l : c.m, 2.5)]; }).sort((a, b) => b[0] - a[0]).map((v) => v[1]).join(''),
  slant: (c) => p('M103 182 C90 204 76 226 70 242 C98 254 146 272 174 288 C166 244 150 206 137 182 Z', c.m) + ln('M110 192 C102 212 96 232 92 250 M122 192 C122 220 122 242 122 262 M132 192 C140 220 148 246 154 276', c.d, 2.5, 0.75) + ln('M73 236 C102 248 146 266 172 280', c.l, 4),
  shard: (c) => p('M103 182 C88 206 66 246 56 288 L76 270 L84 300 L100 274 L110 308 L120 278 L130 308 L140 274 L156 300 L164 270 L184 288 C174 246 152 206 137 182 Z', c.l) + p('M104 184 C94 204 80 232 72 262 L88 246 L98 272 L110 246 L120 280 L130 246 L142 272 L152 246 L168 262 C160 232 146 204 136 184 Z', c.m) + ln('M110 192 L98 268 M130 192 L142 268 M120 192 V274 M88 246 L108 200 M152 246 L132 200', c.d, 2, 0.65) + glint([[84, 276, 6], [156, 276, 6], [120, 236, 6], [104, 226, 4.6], [137, 226, 4.6]]),
  spiral: (c) => p(A(58, 274, 10), c.m) + ln('M96 200 C112 214 134 206 147 196 M84 224 C104 242 142 230 159 214 M74 250 C100 270 150 256 172 238 M88 276 C116 284 156 276 178 262', INK, 12) + ln('M96 200 C112 214 134 206 147 196 M84 224 C104 242 142 230 159 214 M74 250 C100 270 150 256 172 238 M88 276 C116 284 156 276 178 262', c.l, 7) + p(A(58, 274, 10), 'none'),
  bows: (c) => p(A(58, 262, 10), c.m) + folds(58, 262, c, [-0.7, 0.7]) + bow(120, 200, 8, { m: c.l, l: c.m, d: c.d }, 2.2) + bow(120, 221, 11, { m: c.l, l: c.m, d: c.d }, 2.4) + bow(120, 246, 14, { m: c.l, l: c.m, d: c.d }, 2.6),
  denim: (c) => p(A(35, 230, 6, 0.24), c.m) + ln('M120 188 V232', c.d, 2.6) + ln('M106 192 Q104 204 95 206 M134 192 Q136 204 145 206', c.l, 2, 0.95) + ln('M88 224 Q120 232 152 224', c.l, 2, 0.95) + [194, 206, 218].map((y) => ci(124.5, y, 2, GOLD, 1.2)).join(''),
  sarong: (c) => p('M103 182 C92 206 84 236 82 262 C104 272 124 262 134 246 C142 234 146 206 137 182 Z', c.m) + p('M103 182 C100 212 118 254 152 278 C160 244 150 206 137 182 Z', c.m) + ln('M108 190 C112 220 128 248 150 268 M118 188 C124 212 136 234 150 248', c.d, 2.4, 0.75) + p('M103 184 L86 196 L92 202 L88 214 L104 194 Z', c.l, 2.4) + ci(104, 187, 6, c.l, 2.6),
  tutuflat: (c) => p('M104 184 C84 186 50 192 30 206 L46 206 L56 216 L70 208 L82 220 L96 210 L108 222 L120 211 L132 222 L144 210 L158 220 L170 208 L184 216 L194 206 L210 206 C190 192 156 186 136 184 Z', c.l) + p('M104 182 C88 183 58 187 42 198 L58 199 L68 207 L82 201 L94 211 L108 203 L120 212 L132 203 L146 211 L158 201 L172 207 L182 199 L198 198 C182 187 152 183 136 182 Z', c.m) + ln('M100 188 L70 200 M108 189 L94 204 M120 190 V205 M132 189 L146 204 M140 188 L170 200', c.d, 2.2, 0.65) + glint([[74, 195, 4.6], [120, 198, 5], [166, 195, 4.6]]),
  apron: (c) => p(A(54, 250), c.m) + folds(54, 250, c, [-0.8, 0.8]) + p('M108 184 C98 204 92 224 90 240 C108 250 132 250 150 240 C148 224 142 204 132 184 Z', c.l) + frill(28, 238, 32, 247, c.l, '', { n: 7, h: 8, dip: 9 }) + both(p('M124 208 H138 V220 C136 225 126 225 124 220 Z', c.l, 2)),
  hoop: (c) => p(A(74, 292, 13), W) + [[31, 204], [45, 226], [57, 249], [67, 271]].map(([w, y]) => ln(`M${120 - w} ${y} Q120 ${y + 17} ${120 + w} ${y}`, c.m, 6)).join('') + ln('M110 184 C98 220 84 262 78 300 M130 184 C142 220 156 262 162 300', c.d, 2.6) + ln('M48 286 Q120 316 192 286', c.m, 8) + p(A(74, 292, 13), 'none'),
  petticoat: (c) => tiers([[36, 208], [58, 234]], { m: W, l: W, d: '#c9d3e6' }) + p('M103 182 C90 192 82 206 78 218 C98 228 142 228 162 218 C158 206 150 192 137 182 Z', c.m) + folds(40, 218, c, [-0.5, 0, 0.5]) + hemline(42, 220, 8, 0.93, c.l, 3.4),
};

// ======================================================================== the top part, from the neck to the waist
// a neckline goes from shoulder to shoulder; a cut says how the sides go down
const NECKLINE = {
  crew: [[95, 146], 'C101 143 106 142 110 138 C112 149 128 149 130 138 C134 142 139 143 145 146'],
  vee: [[95, 146], 'C101 143 106 142 110 138 L120 161 L130 138 C134 142 139 143 145 146'],
  scoop: [[96, 146], 'C100 144.5 103 143.5 106 142 C107 159 133 159 134 142 C137 143.5 140 144.5 144 146'],
  square: [[97, 147], 'L104 143.5 L105.5 156 L134.5 156 L136 143.5 L143 147'],
  sweet: [[94.5, 157], 'C100 148 113 148 120 157 C127 148 140 148 145.5 157'],
  boat: [[92, 148], 'C100 142 106 141.5 109 140.5 Q120 145 131 140.5 C134 141.5 140 142 148 148'],
  halter: [[96, 160], 'C98 152 107 147 110 136 L130 136 C133 147 142 152 144 160'],
  one: [[95, 146], 'C101 143 106 142 110 138 C114 146 132 152 145.5 160'],
  band: [[95, 157], 'Q120 151 145 157'],
  high: [[95, 146], 'C101 143 106 142 109 139 L108.5 130 Q120 135 131.5 130 L131 139 C134 142 139 143 145 146'],
};
const CUT = {
  waist: 'C148 160 140 172 137 184 L103 184 C100 172 92 160',
  crop: 'C148 160 142 170 140 178 Q120 182 100 178 C98 170 92 160',
  hip: 'C149 160 142 172 142 202 Q120 209 98 202 C98 172 91 160',
  loose: 'C152 162 149 184 149 206 Q120 215 91 206 C91 184 88 162',
  tunic: 'C148 160 140 172 141 186 C146 202 152 216 156 228 Q120 240 84 228 C88 216 94 202 99 186 C100 172 92 160',
  peplum: 'C148 160 140 172 137 184 C144 192 152 200 157 210 Q120 222 83 210 C88 200 96 192 103 184 C100 172 92 160',
};
export const shape = (neck, cut) => { const [s, d] = NECKLINE[neck]; return `M${s.join(' ')} ${d} ${CUT[cut]} ${s.join(' ')} Z`; };
const NOSTRAP = ['sweet', 'band'];
// the edge along the neck, in the second color
const rim = (neck, f, w = 3.4) => { const [s, d] = NECKLINE[neck], inner = { crew: 'M110 139 C112 150 128 150 130 139', vee: 'M110 139 L120 161 L130 139', high: 'M109 131.5 Q120 136 131 131.5', scoop: 'M106.5 143 C107.5 160 132.5 160 133.5 143', square: 'M104.5 145 L106 157 L134 157 L135.5 145', halter: 'M110 138 Q120 142 130 138' }[neck]; return ln(inner || `M${s.join(' ')} ${d}`, f, w); };

// ---- what goes on it: buttons, bows, collars. Each is drawn in the second color
const sash = (f, w = 9) => p(`M102 ${184 - w / 2} Q120 ${188 - w / 2} 138 ${184 - w / 2} L138.6 ${184 + w / 2} Q120 ${188 + w / 2} 101.4 ${184 + w / 2} Z`, f, 2.6);
const alt = (c) => ({ m: c.l, l: c.m, d: c.d });
const collarRound = (f) => p('M110 138 C104 142 100 146 101 153 C108 157 116 153 120 148 C124 153 132 157 139 153 C140 146 136 142 130 138 C126 147 114 147 110 138 Z', f, 2.6);
export const EXTRAS = {
  rim: (c, n) => rim(n, c.l),
  goldrim: (c, n) => rim(n, GOLD),
  sash: (c) => sash(c.l), thin: (c) => sash(c.l, 5), dsash: (c) => sash(c.d, 7), gold: () => sash(GOLD, 6),
  bow: (c) => bow(120, 185, 10, alt(c), 2.4),
  sidebow: (c) => p('M135 186 L142 214 L134 210 L130 216 L129 188 Z', c.l, 2.4) + bow(133, 186, 10, alt(c), 2.4),
  bigbow: (c) => p('M116 188 L104 226 L113 222 L118 230 L121 190 Z M124 188 L136 226 L127 222 L122 230 L119 190 Z', c.l, 2.4) + bow(120, 186, 16, alt(c), 2.8),
  chestbow: (c) => bow(120, 158, 11, alt(c), 2.4),
  neckbow: (c) => p('M118 150 L112 168 L118 166 L121 152 Z M122 150 L128 168 L122 166 L119 152 Z', c.l, 2) + bow(120, 149, 10, alt(c), 2.2),
  buttons: (c) => [158, 167, 176].map((y) => ci(120, y, 2.5, c.l, 1.6)).join(''),
  goldbuttons: () => [156, 166, 176].map((y) => ci(113.5, y, 2.4, GOLD, 1.5) + ci(126.5, y, 2.4, GOLD, 1.5)).join(''),
  laces: (c) => ln('M112 158 L128 165 M128 158 L112 165 M113 166 L127 173 M127 166 L113 173 M114 174 L126 181 M126 174 L114 181', INK, 4.2) + ln('M112 158 L128 165 M128 158 L112 165 M113 166 L127 173 M127 166 L113 173 M114 174 L126 181 M126 174 L114 181', c.l, 2),
  collar: (c) => collarRound(c.l === c.m ? W : c.l),
  whitecollar: () => collarRound(W),
  sailor: (c) => p('M110 138 L120 160 L130 138 C138 142 145 143 149 148 L143 162 L120 168 L97 162 L91 148 C95 143 102 142 110 138 Z', c.l, 2.6) + ln('M95 151 L100 158 L120 163 L140 158 L145 151', c.m, 1.9) + p('M116 163 L110 180 L117 178 L120 184 L123 178 L130 180 L124 163 Z', c.m, 2.2) + ci(120, 163, 3.6, c.m, 2),
  pointed: (c) => p('M110 137 L120 148 L112 160 L100 145 Z M130 137 L120 148 L128 160 L140 145 Z', c.l, 2.5),
  tie: (c) => p('M116.5 149 H123.5 L122.6 155 L126 176 L120 183 L114 176 L117.4 155 Z', c.l, 2.3) + ln('M116 164 L124 161 M115.4 171 L125 168', c.d, 1.8),
  bib: (c) => p('M110 140 Q120 146 130 140 L132 172 Q120 178 108 172 Z', c.l, 2.4) + ln('M110 150 q5 5 10 0 q5 5 10 0 M109.6 159 q5 5 10.4 0 q5 5 10.4 0 M109 168 q5.4 5 11 0 q5.4 5 11 0', c.d, 2),
  gem: (c) => jewel(120, 160, 6.4, c.l), heart: (c) => mo(M.heart, 120, 165, 8.4, c.l, 2.2), star: (c) => mo(M.star, 120, 165, 9.4, c.l, 2.2), moon: (c) => mo(M.moon, 120, 166, 8, c.l, 2, -20), sun: () => icon('sun', 120, 166, 10, G, 1.9),
  flower: (c) => flower(131, 184, 9, c.l, GOLD, 2.2), flowers: (c) => list(5, (i) => flower(104 + i * 8, 184 + Math.sin((i / 4) * Math.PI) * 2.5, 5.6, i % 2 ? c.l : W, GOLD, 1.8)).join(''),
  rosette: (c) => icon('rose', 131, 183, 10, alt(c), 2),
  shoulderflower: (c) => flower(142, 149, 9, c.l, GOLD, 2.2) + flower(133, 145, 6, W, GOLD, 1.8),
  pocket: (c) => p('M124 160 H136 L135 172 Q130 176 125 172 Z', c.l, 2) + ln('M124.6 163 H135.6', c.d, 1.6),
  stripes: (c) => ln('M97 157 Q120 163 143 157 M98 168 Q120 174 141 168 M101 178 Q120 183 139 178', c.l, 4.2),
  vlines: (c) => ln('M110 156 L112 182 M120 158 V184 M130 156 L128 182', c.l, 2.6),
  glints: () => glint([[108, 160, 5.4], [130, 163, 6.4], [117, 174, 5.4], [133, 177, 4.4]]),
  studs: () => list(5, (i) => ci(106 + i * 7, 184 + Math.sin((i / 4) * Math.PI) * 2.5, 2.3, GOLD, 1.3)).join(''),
  zip: (c) => ln('M120 148 V184', INK, 4.4) + ln('M120 148 V184', '#dfe6f2', 1.8, 1) + p('M118 156 h4 v6 h-4 Z', GOLD, 1.5),
  suspenders: (c) => ln(sym('M108 142 C107 156 107 170 108 184'), INK, 7) + ln(sym('M108 142 C107 156 107 170 108 184'), c.l, 3.4),
  off: (c) => p('M87 157 C98 145 142 145 153 157 C156 165 151 170 146 169 C130 161 110 161 94 169 C89 170 84 165 87 157 Z', c.l, 2.8) + ln('M99 153 L97 164 M111 150 L110 161 M120 150 V160 M129 150 L130 161 M141 153 L143 164', c.d, 2, 0.6),
  frillneck: (c) => p('M95 155 C99 142 107 142 110 139 C113 149 127 149 130 139 C133 142 141 142 145 155 Q141 161 137 156 Q132 164 127 158 Q123 165 120 159 Q117 165 113 158 Q108 164 103 156 Q99 161 95 155 Z', c.l, 2.5),
  fur: () => puff([[99, 147, 7], [106, 151, 7.5], [115, 154, 7.5], [125, 154, 7.5], [134, 151, 7.5], [141, 147, 7]], W, 2.8),
  featherneck: (c) => rowsOf(M.petal, [[24, 153, 7, 9, c.l]], 2, 36),
  leaves: () => list(6, (i, t) => mo(M.leaf, 100 + t * 40, 153 - Math.sin(t * Math.PI) * -4, 7, i % 2 ? GREEN.m : GREEN.d, 2, 60 - t * 120)).join(''),
  spikes: (c) => both(p('M133 146 L139 128 L145 138 L154 130 L152 150 Z', c.l, 2.5)),
  bowtie: (c) => bow(120, 148, 8, alt(c), 2.2),
  webs: (c) => ln('M120 184 L104 152 M120 184 L112 148 M120 184 V150 M120 184 L128 148 M120 184 L136 152 M106 168 Q113 166 116 170 Q120 166 124 170 Q127 166 134 168 M103 158 Q110 156 114 160 Q120 156 126 160 Q130 156 137 158', c.l, 1.9),
  number: (c) => `<text x="120" y="180" text-anchor="middle" font-family="Fredoka, Baloo 2, Arial Rounded MT Bold, sans-serif" font-weight="700" font-size="24" fill="${c.l}" stroke="${INK}" stroke-width="1.6" paint-order="stroke">8</text>`,
  keyhole: (c) => el(120, 154, 3.6, 5.4, c.l, 2.2),
};
const extras = (list0, c, neck) => list0.map((x) => EXTRAS[x]?.(c, neck) || '').join('');
// straps for the tops without sleeves
const STRAP = 'M137 153 C137 146 134 142 131 138';
export const straps = (f) => both(ln(STRAP, INK, 6.6) + ln(STRAP, f, 2.8));

// A sleeve's kind (runway-art.js arm() draws it on the arm of any pose): the style row in the closet
export const SLEEVES = { none: 'No sleeves', cap: 'Cap sleeves', short: 'Short sleeves', puff: 'Puff sleeves', big: 'Big puff sleeves', flutter: 'Flutter sleeves', long: 'Long sleeves', juliet: 'Princess sleeves', balloon: 'Balloon sleeves', bell: 'Bell sleeves', ruffle: 'Ruffle sleeves', fur: 'Fur sleeves', sheer: 'See-through sleeves', fringe: 'Fringe sleeves', glove: 'Long gloves' };
export const sleeveOf = (k, c) => ({ k: k === 'fur' ? 'long' : k, fur: k === 'fur', c: c.m, d: c.d, l: c.l });

// ---- small pictures all over a skirt ("@cat" in a recipe), where that skirt has room for them: [x, y], and their size
const BIG = [9.6, [94, 222], [146, 222], [120, 238], [76, 262], [164, 262], [104, 268], [136, 268], [88, 292], [152, 292], [120, 297]];
const ROOM = {
  ball: BIG, ballswag: BIG, ballopen: BIG, balllace: BIG,
  skater: [7.4, [108, 203], [132, 203], [93, 222], [120, 223], [147, 222]],
  swing: [7.6, [107, 205], [133, 205], [89, 224], [120, 226], [151, 224], [70, 240], [104, 242], [136, 242], [170, 240]],
  aline: [7.6, [109, 205], [131, 205], [96, 226], [120, 226], [144, 226], [88, 246], [109, 249], [131, 249], [152, 246]],
  pleat: [6.8, [90, 224], [110, 227], [130, 227], [150, 224]],
  bubble: [7.6, [94, 207], [146, 207], [120, 211], [80, 227], [106, 232], [134, 232], [160, 227]],
  hanky: [7.4, [107, 208], [133, 208], [94, 230], [120, 232], [146, 230]],
  tier: [7, [104, 219], [136, 219], [90, 243], [120, 245], [150, 243]],
  apron: [7.6, [120, 236]],
};
function scatter(k, sk, c) {
  const [r, ...at_] = ROOM[sk] || ROOM.aline, own = trueColor(k), same = hueOf(own.k) === hueOf(c.k); // (on its own color it would not show)
  return at_.map(([x, y], i) => icon(k, x, y, r, same ? { m: c.l, l: W, d: c.d, k: 'white' } : own, 1.5, i % 2 ? 10 : -10)).join('');
}

// ---- a dress from a recipe: "skirt neckline sleeve extras"
export function dressFrom(recipe, c, style) {
  const [sk, neck, sl, ex = ''] = recipe.split(' '), x = ex.split(',').filter(Boolean), body = shape(neck, 'waist'), k = style || sl, pics = x.filter((e) => e[0] === '@');
  return { skirt: SKIRTS[sk](c) + pics.map((e) => scatter(e.slice(1), sk, c)).join(''), top: p(body, c.m) + extras(x, c, neck), sleeve: sleeveOf(k, c), straps: k === 'none' && NOSTRAP.includes(neck) && !x.includes('off') ? c.l : '' };
}
// ---- a top of its own: "neckline cut sleeve extras" and, for the picture tops, a picture
export function topFrom(recipe, c, style, pic) {
  const [neck, cut, sl, ex = ''] = recipe.split(' '), x = ex.split(',').filter(Boolean), k = style || sl, body = shape(neck, cut), over = x.find((e) => e.startsWith('over:'))?.slice(5);
  const low = cut === 'hip' || cut === 'loose', line = { hip: 'M99 196 Q120 203 141 196', loose: 'M92 198 Q120 207 148 198', crop: 'M101 173 Q120 177 139 173', tunic: 'M87 221 Q120 232 153 221', peplum: 'M86 204 Q120 215 154 204' }[cut];
  const fold = cut === 'peplum' ? ln('M108 190 L100 212 M120 191 V216 M132 190 L140 212', c.d, 2.2, 0.7) + sash(c.l, 5) : cut === 'tunic' ? ln('M106 190 L98 226 M134 190 L142 226', c.d, 2.2, 0.6) : '';
  return { top: p(body, c.m) + (line && !x.includes('noline') ? ln(line, x.includes('knit') ? c.d : c.l, x.includes('knit') ? 2 : 3) : '') + fold + (x.includes('knit') && low ? ln(list(9, (i) => `M${99 + i * 5.2} ${n1(200 + Math.sin((i / 8) * Math.PI) * 4)} v6`).join(' '), c.d, 1.8, 0.8) : '')
    + extras(x, c, neck) + (over ? TOPS[over](c) : '') + (pic ? icon(pic[0], 120, cut === 'crop' ? 164 : 172, cut === 'crop' ? 10.5 : 13.5, pic[1], 1.9) : ''), sleeve: sleeveOf(k, over === 'suitvest' ? WHITE : c), straps: k === 'none' && NOSTRAP.includes(neck) && !x.includes('off') ? c.l : '', loose: cut === 'tunic' || cut === 'peplum' };
}
// what a recipe's parts can't make: "over:hoodie" draws it on top of them
export const TOPS = {
  hoodie: (c) => p('M97 141 C103 132 137 132 143 141 C140 153 129 158 120 158 C111 158 100 153 97 141 Z', c.d, 2.8) + fl('M107 141 C112 137 128 137 133 141 C130 147 125 149 120 149 C115 149 110 147 107 141 Z', INK, 0.35) + ln('M114 155 L113 170 M126 155 L127 170', c.l, 2.6) + p('M102 184 L108 176 H132 L138 184 V196 H102 Z', c.d, 2.4),
  turtle: (c) => p('M107 128 Q120 134 133 128 L134 141 Q120 149 106 141 Z', c.m, 2.8) + ln('M107.5 133 Q120 139 132.5 133', c.d, 2),
  polo: (c) => p('M110 137 L120 147 L111 156 L101 145 Z M130 137 L120 147 L129 156 L139 145 Z', c.l, 2.5) + ln('M120 148 V166', c.d, 2) + ci(120, 155, 1.6, c.l, 1.1) + ci(120, 162, 1.6, c.l, 1.1),
  blouse: (c) => p('M110 137 L120 147 L111 157 L100 145 Z M130 137 L120 147 L129 157 L140 145 Z', c.l, 2.5) + ln('M120 148 V200', c.d, 2.2) + [160, 172, 184, 196].map((y) => ci(123.5, y, 1.9, c.l, 1.2)).join(''),
  jersey: (c) => ln('M96 158 Q120 164 144 158', c.l, 5) + EXTRAS.number(c) + ln('M99 196 Q120 203 141 196', c.l, 4),
  varsity: (c) => `<text x="120" y="182" text-anchor="middle" font-family="Fredoka, Baloo 2, Arial Rounded MT Bold, sans-serif" font-weight="700" font-size="25" fill="${c.l}" stroke="${INK}" stroke-width="1.8" paint-order="stroke">A</text>`,
  plaidshirt: (c) => p('M110 137 L120 147 L111 158 L99 145 Z M130 137 L120 147 L129 158 L141 145 Z', c.d, 2.5) + ln('M120 148 V200 M108 154 V200 M132 154 V200', c.l, 2.4) + ln('M97 164 Q120 170 143 164 M98 182 Q120 188 142 182', c.l, 2.4) + ln('M114 152 V202 M126 152 V202', c.d, 1.6, 0.8),
  armor: (c) => ln('M120 150 V184 M100 170 Q120 178 140 170', c.d, 2.4) + ln('M104 152 Q112 158 118 154 M136 152 Q128 158 122 154', W, 2.4, 0.9) + jewel(120, 164, 6, c.l) + both(p('M137 141 C148 140 156 148 156 158 C150 160 143 158 138 154 Z', c.m, 2.6) + ln('M142 146 Q150 148 152 156', W, 2, 0.8)),
  corset: (c) => ln('M106 158 L108 184 M134 158 L132 184', c.d, 2.4) + EXTRAS.laces(c) + ln('M96 157 C102 150 113 150 120 159 C127 150 138 150 144 157', c.l, 3.2),
  wrap: (c) => p('M95 146 C101 143 106 142 110 138 L139 176 L137 186 L122 186 Z', c.m, 2.6) + ln('M111 140 L139 177', c.l, 3) + p('M136 184 L146 198 L138 197 L136 206 L130 188 Z', c.l, 2.2) + ci(135, 185, 4, c.l, 2.2),
  sequin: (c) => list(4, (r) => list(6, (i) => ci(101 + i * 7.6 + (r % 2) * 3.4, 158 + r * 10, 3, i % 2 ? c.l : W, 0, 0.85)).join('')).join('') + glint([[108, 166, 6], [131, 180, 6.5], [130, 158, 4.6]]),
  fringetop: (c) => ln(list(12, (i, t) => `M${n1(97 + 46 * t)} ${n1(166 + Math.sin(t * Math.PI) * 5)} v17`).join(' '), INK, 4.8) + ln(list(12, (i, t) => `M${n1(97 + 46 * t)} ${n1(166 + Math.sin(t * Math.PI) * 5)} v17`).join(' '), c.l, 2.4) + ln('M96 165 Q120 173 144 165', c.d, 3.4),
  puffer: (c) => ln('M94 160 Q120 167 146 160 M93 174 Q120 181 147 174 M93 188 Q120 195 147 188', INK, 2.2, 0.75) + ln('M96 152 Q108 156 116 156 M96 167 Q106 170 116 171 M95 181 Q106 184 116 185', W, 2, 0.6) + EXTRAS.zip(c),
  layered: (c) => p('M95 146 C101 143 106 142 110 138 L114 152 L112 196 Q104 199 97 196 C98 172 91 158 95 146 Z', c.l, 2.5) + mir(p('M95 146 C101 143 106 142 110 138 L114 152 L112 196 Q104 199 97 196 C98 172 91 158 95 146 Z', c.l, 2.5)),
  swim: (c) => ln('M97 160 Q120 168 143 160 M98 176 Q120 184 142 176 M98 192 Q120 199 142 192', c.l, 4.6),
  suitvest: (c) => p('M110 138 L120 172 L130 138 L128 150 L120 182 L112 150 Z', W, 2.2) + p('M117 146 H123 L122 152 L124 166 L120 172 L116 166 L118 152 Z', c.l, 1.9) + ln('M120 176 V200', INK, 2) + [180, 189].map((y) => ci(124, y, 1.9, GOLD, 1.2)).join(''),
};

// ======================================================================== pants and shorts: the right leg, mirrored
const LEGS = {
  slim: 'M119.5 183 L138 183 C143 204 141 248 141 299 Q132 303 122.5 299 L120 222 Z',
  straight: 'M119.5 183 L138 183 C146 206 146 250 147 300 Q134 305 121.5 300 L120 222 Z',
  wide: 'M119.5 183 L138 183 C148 212 156 262 160 304 Q142 311 122 305 L120 224 Z',
  flare: 'M119.5 183 L138 183 C143 204 141 236 143 258 C148 276 156 292 161 305 Q142 312 121 306 C124 290 124 272 122.5 254 L120 222 Z',
  jogger: 'M119.5 183 L138 183 C150 208 150 252 145 288 L143 298 H124 L122 288 L120 222 Z',
  harem: 'M119.5 183 L138 183 C164 206 166 262 144 288 L143 298 H124 L122.5 288 C120 262 121 240 120 224 Z',
  shorts: 'M119.5 183 L138 183 C146 198 149 214 150 230 Q136 236 121 231 L120 212 Z',
  short: 'M119.5 183 L138 183 C145 194 148 206 149 218 Q136 224 121 219 L120 208 Z',
  knee: 'M119.5 183 L138 183 C146 202 147 226 148 252 Q135 257 121.5 252 L120 216 Z',
  bloom: 'M119.5 183 L138 183 C160 192 164 214 152 228 Q138 236 122 229 L120 212 Z',
  capri: 'M119.5 183 L138 183 C143 204 142 240 143 272 Q133 276 122 272 L120 222 Z',
};
const legs2 = (d, f) => both(p(d, f));
const waistband = (f, w = 8) => p(`M102.4 ${183 - w / 2} Q120 ${187 - w / 2} 137.6 ${183 - w / 2} L138.6 ${183 + w / 2} Q120 ${187 + w / 2} 101.4 ${183 + w / 2} Z`, f, 2.5);
const seams = (c, y) => ln(sym(`M129 192 C132 220 131 ${n1((192 + y) / 2 + 20)} 132 ${y - 4}`), c.d, 2.2, 0.6);
const PANT = {
  plain: () => '',
  jeans: (c, y) => ln(sym('M126 189 Q127 200 139 201'), c.l, 2, 0.95) + ln('M120 188 V214', c.d, 2.4) + ci(120, 183.6, 2.2, GOLD, 1.3) + seams(c, y),
  ripped: (c, y) => PANT.jeans(c, y) + ln('M126 246 h11 M127 251 h10 M126 256 h11 M103 226 h9 M103 231 h10', INK, 4.4) + ln('M126 246 h11 M127 251 h10 M126 256 h11 M103 226 h9 M103 231 h10', W, 2.2),
  patches: (c, y) => PANT.jeans(c, y) + icon('heart', 131, 240, 7, RED, 1.6) + icon('star', 108, 224, 7, G, 1.6) + icon('flower', 109, 268, 7, { m: '#ff8fb8', l: W, d: '#dc5a8c' }, 1.6),
  cargo: (c, y) => both(p('M137 228 H151 V246 H138 Z', c.d, 2.3) + p('M136 225 H152 V232 H136 Z', c.l, 2) + ln('M124 288 Q134 292 146 288', c.d, 3)) + seams(c, y),
  sport: (c, y) => ln(sym(`M140.5 190 C146 214 146 ${y - 50} 144.5 ${y - 4}`), INK, 6.6) + ln(sym(`M140.5 190 C146 214 146 ${y - 50} 144.5 ${y - 4}`), c.l, 3.4) + ln('M118 187 L115 199 M122 187 L125 199', W, 2),
  hem: (c, y) => both(ln(`M122.4 ${y - 6} Q134 ${y - 2} ${n1(146)} ${y - 6}`, c.l, 4)),
  cuffs: (c, y) => both(p(`M122.6 ${y - 12} H145 V${y - 2} H122.6 Z`, c.l, 2.5)),
  goldcuffs: (c, y) => both(p('M123 286 H145 V297 H123 Z', GOLD, 2.5)),
  stars: (c, y) => [[108, 214], [132, 224], [107, 250], [133, 262], [108, 286]].filter(([, yy]) => yy < y - 6).map(([x, yy], i) => mo(M.star, x, yy, 5.4, i % 2 ? W : c.l, 1.5, i * 11)).join(''),
  bells: (c, y) => both(p('M123 276 C130 280 146 280 152 280 L161 305 Q142 312 121 306 C122.6 296 123.2 286 123 276 Z', c.l, 2.6)) + seams(c, 272),
  ruffles: (c, y) => both(p('M121 246 Q136 252 148 247 Q154 258 148 262 Q141 268 134 263 Q127 268 121 262 Z M121.4 262 Q136 268 148 263 Q158 278 151 283 Q143 290 135 284 Q127 290 121 283 Z M121.6 283 Q136 289 151 284 Q160 296 154 303 Q144 310 135 304 Q127 310 121 303 Z', c.l, 2.5)),
  fringes: (c, y) => ln(sym(list(9, (i) => `M144 ${200 + i * 11} L155 ${206 + i * 11}`).join(' ')), INK, 4.8) + ln(sym(list(9, (i) => `M144 ${200 + i * 11} L155 ${206 + i * 11}`).join(' ')), c.l, 2.4),
  sparkle: (c, y) => glint([[128, 210, 6], [109, 222, 5.4], [133, 244, 6.4], [107, 258, 6], [131, 280, 6], [109, 290, 5]].filter(([, yy]) => yy < y - 4)),
  kneepads: (c, y) => both(el(133, 250, 9, 11, c.l, 2.4) + mo(M.star, 133, 250, 5, GOLD, 1.3)),
  scales: (c, y) => ln(sym([206, 218, 230, 242, 254, 266, 278, 290].filter((yy) => yy < y - 4).map((yy, i) => `M${i % 2 ? 122 : 125} ${yy} Q${i % 2 ? 126 : 129} ${yy + 7} ${i % 2 ? 130 : 133} ${yy} Q${i % 2 ? 134 : 137} ${yy + 7} ${i % 2 ? 138 : 141} ${yy}`).join(' ')), c.d, 2.2, 0.85),
  denimshort: (c, y) => ln(sym('M126 189 Q127 199 138 200'), c.l, 2, 0.95) + ln('M120 188 V206', c.d, 2.4) + ci(120, 183.6, 2.2, GOLD, 1.3) + both(p(`M121 ${y - 9} Q136 ${y - 4} 148.6 ${y - 10} L149 ${y} Q136 ${y + 6} 121 ${y + 1} Z`, c.l, 2.4)),
  bows: (c, y) => both(bow(138, y - 6, 6.4, alt(c), 1.9)),
  lace: (c, y) => both(p(`M121 ${y - 6} Q136 ${y} 150 ${y - 7} L151 ${y + 1} Q147 ${y + 7} 143 ${y + 2} Q139 ${y + 9} 135 ${y + 3} Q131 ${y + 9} 127 ${y + 3} Q123 ${y + 7} 121 ${y + 1} Z`, W, 2.3)),
};
const LEG_END = { slim: 299, straight: 300, wide: 304, flare: 305, jogger: 298, harem: 298, shorts: 230, short: 218, knee: 252, bloom: 228, capri: 272 };
const BIB = (c) => p('M106 184 L108 158 Q120 162 132 158 L134 184 Z', c.m, 2.8) + ln(sym('M130 160 C134 152 135 146 134 140'), INK, 7.4) + ln(sym('M130 160 C134 152 135 146 134 140'), c.m, 3.8) + both(ci(130.6, 161, 3, GOLD, 1.7)) + p('M112 166 H128 V176 Q120 181 112 176 Z', c.d, 2);
// "legs extras" for pants, or a skirt's name; bib: overalls
export function bottomFrom(recipe, c) {
  const [a, ex = ''] = recipe.split(' '), x = ex.split(',').filter(Boolean);
  if (SKIRTS[a]) return { skirt: SKIRTS[a](c) + (x.includes('nowaist') ? '' : waistband(x.includes('dark') ? c.d : c.l, 7)) + x.map((e) => EXTRAS[e]?.(c) || '').join(''), tuck: true, bib: x.includes('bib') ? BIB(c) : '' };
  const y = LEG_END[a];
  return { skirt: legs2(LEGS[a], c.m) + ln('M120 190 V214', INK, 2.2, 0.6) + x.map((e) => PANT[e]?.(c, y) || '').join('') + waistband(x.includes('dark') ? c.d : c.l, 7) + (x.includes('jeans') || x.includes('denimshort') ? ci(120, 184.6, 2.4, GOLD, 1.4) : ''), pants: true, bib: x.includes('bib') ? BIB(c) : '' };
}

// ======================================================================== suits: pants and top in one, "legs neckline sleeve extras" (legs "leo": a leotard)
const LEO = 'C148 160 140 172 137 184 C139 194 142 201 143.5 207 C134 209 126 214 121.5 222 L118.5 222 C114 214 106 209 96.5 207 C98 201 101 194 103 184 C100 172 92 160';
const TRUNKS = 'M102 182 Q120 187 138 182 L143.5 207 C134 209 126 214 121.5 223 H118.5 C114 214 106 209 96.5 207 Z';
const band2 = (ys, f, w = 6) => both(ln(ys.map((y) => `M122.4 ${y} Q134 ${y + 3} 146.4 ${y}`).join(' '), f, w)); // rings around the legs
const TAILS = { // behind the legs
  cattail: (c) => ln('M134 204 C166 218 184 200 176 178 C172 168 180 160 188 166', INK, 14) + ln('M134 204 C166 218 184 200 176 178 C172 168 180 160 188 166', c.m, 8.6),
  foxtail: (c) => p('M132 204 C152 196 184 196 196 168 C208 196 198 232 168 238 C150 240 136 226 132 204 Z', c.m) + p('M196 168 C208 188 204 212 190 226 C190 212 184 200 180 192 C188 186 194 178 196 168 Z', c.l, 2.5),
  bunnytail: (c) => puff([[146, 200, 8], [154, 206, 8], [147, 212, 8]], W, 2.8),
  dinotail: (c) => p('M132 200 C158 214 176 240 204 244 C180 262 146 254 130 232 Z', c.m) + p('M148 209 L160 200 L162 219 Z M164 222 L178 214 L178 232 Z M182 235 L196 230 L194 243 Z', c.l, 2.3),
  sharktail: (c) => p('M132 204 C152 216 170 214 186 190 C194 208 186 224 176 230 C184 238 184 250 176 258 C160 250 140 238 130 226 Z', c.m) + ln('M148 220 Q160 224 170 220', c.d, 2.2),
  unitail: () => list(5, (i) => ln(`M134 ${200 + i * 2} C${158 + i * 4} ${196 + i * 8} ${184 - i * 3} ${206 + i * 9} ${190 - i * 7} ${236 + i * 5}`, INK, 10.5)).join('') + list(5, (i) => ln(`M134 ${200 + i * 2} C${158 + i * 4} ${196 + i * 8} ${184 - i * 3} ${206 + i * 9} ${190 - i * 7} ${236 + i * 5}`, rbow[(i * 2) % 6], 5.6)).join(''),
};
const text = (t, x, y, size, f, w = 1.6) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Fredoka, Baloo 2, Arial Rounded MT Bold, sans-serif" font-weight="700" font-size="${size}" fill="${f}" stroke="${INK}" stroke-width="${w}" paint-order="stroke">${t}</text>`;
const longZip = (y = 208) => ln(`M120 148 V${y}`, INK, 4.2) + ln(`M120 148 V${y}`, '#dfe6f2', 1.8) + p('M118 156 h4 v6 h-4 Z', GOLD, 1.5);
const SUIT = {
  belly: (c) => el(120, 183, 13.4, 24, c.l, 2.3),
  bigbelly: (c) => p('M120 151 C134 151 139 176 139 194 C139 210 131 217 120 217 C109 217 101 210 101 194 C101 176 106 151 120 151 Z', c.l, 2.4),
  panda: (c) => both(p('M122.4 242 Q135 247 148.4 242 L145 288 L143 298 H124 L122 288 Z', c.l, 2.6)) + el(120, 184, 12.6, 19, c.m, 0),
  beestripes: (c) => ln('M97 160 Q120 166 143 160 M101 175 Q120 181 139 175 M101 191 Q120 197 139 191', c.l, 6.4) + band2([212, 230, 248, 266, 284], c.l, 6.4),
  monster: (c) => [[106, 158, 4], [135, 162, 5], [104, 206, 4.4], [137, 214, 5], [132, 250, 5], [108, 262, 5.4], [134, 280, 4]].map(([x, y, r]) => ci(x, y, r, c.l, 1.7)).join('') + p('M104 178 Q120 188 136 178 C136 198 128 204 120 204 C112 204 104 198 104 178 Z', '#5c1f33', 2.4) + p('M107 180.4 L111 188 L115 183 Z M117 183.6 L120 191 L123 183.6 Z M125 183 L129 188 L133 180.4 Z', W, 1.3),
  zip: () => longZip(),
  quilt: (c) => ln('M95 160 Q120 167 145 160 M99 174 Q120 181 141 174 M101 190 Q120 197 139 190', INK, 2.2, 0.75) + both(ln('M121 212 Q134 216 147 212 M121.6 232 Q134 236 149 232 M122 252 Q134 256 148 252 M122 272 Q134 276 147 272', INK, 2.2, 0.75)) + longZip() + puff([[108, 141, 6], [114, 146, 6.5], [120, 148, 6.5], [126, 146, 6.5], [132, 141, 6]], c.l, 2.4),
  hero: (c) => p(TRUNKS, c.l, 2.6) + sash(GOLD, 7) + ci(120, 185, 5, GOLD, 2.1) + p('M107 153 H133 L131 167 L120 178 L109 167 Z', c.l, 2.4) + mo(M.star, 120, 163.6, 7.4, c.m, 1.7),
  knight: (c) => TOPS.armor(c) + sash(c.l, 7) + both(ln('M122 214 Q134 218 143 213 M122.4 226 Q134 230 143 225 M122.8 270 Q134 274 141 270 M122.8 284 Q134 288 141 284', c.d, 2.4) + el(132.6, 247, 10, 12, c.m, 2.6) + ln('M128 241 Q132 237 137 240', W, 2.2, 0.9)),
  space: (c) => p('M104 141 C104 132 136 132 136 141 C136 149 104 149 104 141 Z', '#dfe6f2', 2.6) + p('M106 160 H134 V179 H106 Z', '#dfe6f2', 2.4) + ci(112.6, 166, 2.8, RED.m, 1.4) + ci(120, 166, 2.8, GOLD, 1.4) + ci(127.4, 166, 2.8, GREEN.m, 1.4) + ln('M112 173.6 H128', INK, 2.4) + sash(c.l, 6) + band2([240, 286], c.l, 5.4) + mo(M.star, 137, 157, 5, c.l, 1.5),
  robot: (c) => p('M93 148 H147 V189 H93 Z', c.m) + p('M103 155 H137 V173 H103 Z', c.l, 2.4) + ln('M107 165 L112 165 L115 159 L119 170 L122 163 L125 165 H133', INK, 2) + [106, 115, 124, 133].map((x, i) => ci(x, 181, 2.9, [RED.m, GOLD, GREEN.m, '#5cacf6'][i], 1.5)).join('') + both(ci(143.4, 152, 1.6, INK) + ci(143.4, 185, 1.6, INK) + ln('M122 212 H145 M122.6 236 H146 M122.6 260 H146.6 M122.8 284 H147', c.d, 2.6)),
  firestripes: (c) => ln('M97 166 Q120 172 143 166 M99 178 Q120 184 141 178', INK, 9) + ln('M97 166 Q120 172 143 166 M99 178 Q120 184 141 178', c.l, 5) + both(ln('M122 256 Q134 259 146.4 256 M122.4 284 Q134 287 147 284', INK, 9.4) + ln('M122 256 Q134 259 146.4 256 M122.4 284 Q134 287 147 284', c.l, 5.2)) + longZip(),
  race: (c, y) => PANT.sport(c, y).replace(/<path d="M118 187[^>]*>/, '') + ln('M107 143 L110 184 M133 143 L130 184', c.l, 5) + ci(120, 166, 9.4, W, 2.3) + text(7, 120, 171.4, 14, INK, 0) + list(9, (i) => fl(`M${102 + i * 4} ${i % 2 ? 183 : 187} h4 v4 h-4 Z`, INK)).join(''),
  dive: (c) => both(p('M139 158 C141 168 138 176 136.6 184 L139 206 C143 236 141 262 141 299 L133 301 C134 262 134 230 130 206 L129 182 C133 174 135 166 134 154 Z', c.l, 2.2)) + longZip(200),
  pirate: (c) => p('M110 138 L112 184 H128 L130 138 Q120 150 110 138 Z', W, 2.4) + ln('M116 156 L124 162 M124 156 L116 162 M116 166 L124 172 M124 166 L116 172', INK, 2) + band2([214, 230], c.l, 4.6) + both(p('M121.4 246 Q135 250 148 246 L146.6 262 L141 254 L135.6 264 L130 254 L124.6 263 Z', c.m, 2.6)) + sash('#8a4a2a', 9) + p('M111 180 H127 V191 H111 Z', GOLD, 2.2),
  band: (c) => both(p(LEGS.straight, c.l)) + ln(sym('M140.6 190 C145 216 145 262 145 298'), INK, 6.4) + ln(sym('M140.6 190 C145 216 145 262 145 298'), c.m, 3.2) + [156, 165, 174].map((q) => ln(`M107 ${q} H133`, INK, 5.6) + ln(`M107 ${q} H133`, GOLD, 2.8) + ci(107, q, 2.5, GOLD, 1.4) + ci(133, q, 2.5, GOLD, 1.4)).join('') + both(p('M136 141 C147 140 154 146 156 154 L143 154 Z', GOLD, 2.4) + ln('M144 154 v6 M148 154 v6 M152 154 v6', GOLD, 2.6)) + sash(W, 6),
  magician: (c) => p('M110 138 L120 180 L130 138 Q120 148 110 138 Z', W, 2.4) + both(p('M130 138 L139 144 L139 158 L133 160 L122 182 L120 176 Z', c.d, 2.4)) + bow(120, 149, 7.4, alt(c), 2) + [160, 168].map((y) => ci(120, y, 1.8, INK)).join('') + icon('star', 134, 170, 4.4, G, 1.2),
  clown: (c) => [156, 174, 193].map((y, i) => puff([[116, y, 4.4], [120, y - 3, 4.4], [124, y, 4.4], [120, y + 3, 4.4]], [RED.m, GOLD, '#5cacf6'][i], 2)).join('') + p('M96 146 Q100 138 106 142 Q110 134 116 141 Q120 135 124 141 Q130 134 134 142 Q140 138 144 146 Q142 156 135 151 Q131 159 125 152 Q120 160 115 152 Q109 159 105 151 Q98 156 96 146 Z', W, 2.6) + both(p('M121.6 286 Q128 282 133 286 Q139 282 146 286 Q152 296 145 299 Q139 303 133 299 Q127 303 122 299 Q116 294 121.6 286 Z', W, 2.4)),
  chef: (c) => p('M110 137 C106 144 112 152 120 156 C128 152 134 144 130 137 Q120 145 110 137 Z', c.l, 2.5) + ln('M120 156 L117 166 M120 156 L125 165', c.l, 3.4) + [164, 174, 184].map((y) => ci(112, y, 2, INK) + ci(128, y, 2, INK)).join('') + ln('M120 160 V206', c.d, 2.2),
  explorer: (c) => p('M110 137 L120 150 L111 160 L100 145 Z M130 137 L120 150 L129 160 L140 145 Z', c.m, 2.4) + both(p('M127 164 H138 V175 Q132 178 127 175 Z M127 163 H138.6 V168 H127 Z', c.m, 1.9)) + ln('M120 152 V180', c.d, 2.2) + sash(c.l, 8) + p('M115 180 H125 V191 H115 Z', GOLD, 2),
  sporty: (c, y) => both(p(LEGS.shorts, c.l)) + PANT.sport({ ...c, l: c.m }, y) + EXTRAS.rim(c, 'crew') + EXTRAS.number(c),
  gym: (c) => p('M95 150 C108 170 128 178 139 178 L140 190 C122 188 100 176 92 158 Z', c.l, 2.3) + glint([[106, 156, 5], [130, 168, 5.6], [112, 192, 5], [128, 200, 4.6]]),
  swim: (c) => ln('M98 164 Q120 172 142 164 M102 180 Q120 188 138 180 M100 196 Q120 204 140 196', c.l, 5),
  bones: (c) => ln('M120 152 V190 M106 158 Q120 166 134 158 M105 167 Q120 175 135 167 M108 176 Q120 183 132 176 M108 194 Q120 206 132 194', c.l, 3.6) + both(ln('M133 206 V238 M133 252 V288', c.l, 4) + ci(130.8, 205, 2.6, c.l) + ci(135.2, 205, 2.6, c.l) + ci(133, 245, 4.6, c.l) + ci(130.8, 289, 2.6, c.l) + ci(135.2, 289, 2.6, c.l)),
  egg: (c) => p('M84 172 C82 150 104 146 120 151 C140 144 162 152 157 174 C168 192 158 216 140 215 C128 228 104 225 98 213 C78 210 75 188 84 172 Z', c.m) + ci(121, 185, 18, c.l, 2.8) + ln('M111 178 Q115 170 124 171', W, 3.4, 0.9),
  glints: (c) => glint([[108, 160, 5.4], [131, 163, 6], [118, 175, 5]]),
};
export function suitFrom(recipe, c, style) {
  const [legs, neck, sl, ex = ''] = recipe.split(' '), x = ex.split(',').filter(Boolean), k = style || sl, leo = legs === 'leo', y = LEG_END[legs];
  const [s0, d0] = NECKLINE[neck], body = leo ? `M${s0.join(' ')} ${d0} ${LEO} ${s0.join(' ')} Z` : shape(neck, 'waist'), sleeve = sleeveOf(k, c);
  if (x.includes('panda')) Object.assign(sleeve, { c: c.l, l: c.m });
  return {
    skirt: x.map((e) => TAILS[e]?.(c) || '').join('') + (leo ? '' : legs2(LEGS[legs], c.m)),
    top: p(body, c.m) + (leo ? '' : fl('M105.2 178 H134.8 L137.4 204 H102.6 Z', c.m) + ln(`M120 204 V${legs === 'short' || legs === 'bloom' ? 212 : 220}`, INK, 2.6))
      + x.map((e) => (TAILS[e] ? '' : (SUIT[e] || EXTRAS[e])?.(c, SUIT[e] ? y : neck) || '')).join('') + (x.includes('glints') && !leo ? PANT.sparkle(c, y) : ''),
    sleeve, straps: k === 'none' && NOSTRAP.includes(neck) ? c.l : '', suit: true,
  };
}

// ======================================================================== jackets, open at the front, over everything
const FRONT = { // the right front, mirrored
  crop: 'M130 138 C134 142 139 143 145 146 C150 160 145 172 144 184 Q136 188 127 187 L125 152 Z',
  hip: 'M130 138 C134 142 139 143 146 146 C152 162 147 178 147 204 Q138 209 127 208 L125 152 Z',
  long: 'M130 138 C134 142 139 143 146 146 C151 162 143 176 146 192 C154 218 162 244 166 270 Q148 280 130 277 L125 152 Z',
  floor: 'M130 138 C134 142 139 143 146 146 C151 162 143 176 146 192 C158 226 170 266 176 298 Q154 310 132 308 L125 152 Z',
  round: 'M130 138 C134 142 139 143 146 146 C151 160 147 174 141 182 C134 184 129 176 126 164 L125 152 Z',
  tails: 'M130 138 C134 142 139 143 146 146 C150 160 142 174 140 184 L130 188 L125 152 Z',
};
const lapel = (f) => both(p('M130 138 L138 143 L141 158 L134 160 L136 166 L127 180 L125 152 Z', f, 2.4));
const JX = {
  lapel: (c) => lapel(c.d), llapel: (c) => lapel(c.l),
  denim: (c, y) => both(ln('M130 156 L145 158 M136 160 L134 183', c.l, 2) + p('M133 160 H143 V166 L138 169 L133 166 Z', c.m, 1.9) + ci(138, 164, 1.2, GOLD)) + both(p('M130 138 L139 144 L134 156 L125 150 Z', c.d, 2.3)) + both(ln(`M127 ${y - 5} Q136 ${y - 4} 144 ${y - 7}`, c.l, 2)),
  zip: (c, y) => both(ln(`M126 154 L128 ${y - 2}`, INK, 4) + ln(`M126 154 L128 ${y - 2}`, '#dfe6f2', 1.7)),
  moto: (c, y) => both(p('M130 138 L142 143 L143 160 L131 172 L125 152 Z', c.d, 2.4) + ci(139, 148, 1.5, '#dfe6f2', 1) + ln('M134 178 L143 174', '#dfe6f2', 2.4)),
  rib: (c, y) => both(p(`M127 ${y - 9} Q138 ${y - 7} ${y > 190 ? 147 : 144} ${y - 11} L${y > 190 ? 147 : 144} ${y} Q136 ${y + 4} 127 ${y + 3} Z`, c.l, 2.4)) + both(ln('M130 140 C131 150 129 156 126.4 160', c.l, 4.4)),
  letter: (c) => `<text x="137" y="173" text-anchor="middle" font-family="Fredoka, Baloo 2, Arial Rounded MT Bold, sans-serif" font-weight="700" font-size="15" fill="${c.l}" stroke="${INK}" stroke-width="1.5" paint-order="stroke">B</text>`,
  quilt: (c, y) => both(ln([160, 173, 186, 199, 212, 225, 238, 251, 264].filter((q) => q < y - 4).map((q) => `M126 ${q + 1} Q137 ${q + 3} 148 ${q - 2}`).join(' '), INK, 2.1, 0.7) + ln([153, 166, 179, 192].filter((q) => q < y - 6).map((q) => `M130 ${q + 2} Q138 ${q + 3} 144 ${q}`).join(' '), W, 2, 0.6)),
  furcollar: () => puff([[101, 141, 7.5], [103, 150, 8], [108, 159, 7.5], [139, 141, 7.5], [137, 150, 8], [132, 159, 7.5]], W, 2.6),
  furhem: (c, y) => puff(edge(y > 250 ? 45 : 26, y, 3, y > 250 ? 9 : 6).filter(([x]) => Math.abs(x - 120) > 5).map(([x, yy]) => [x, yy, 6.4]), W, 2.6),
  furry: (c, y) => both(ln([166, 178, 190, 202, 214, 226, 238, 250].filter((q) => q < y - 9).map((q, k) => `M${134 + (k % 2) * 4} ${q} q3 5 6 0`).join(' '), c.d, 2.2, 0.75) + puff(list(Math.floor((y - 158) / 10.5), (k) => [127.5, 160 + k * 10.5, 5.6]), c.m, 2.4) + puff(list(y > 230 ? 4 : 2, (k) => [134 + k * 8, y - k * 1.4, 6.2]), c.m, 2.4)),
  gold: (c, y) => both([158, 168, 178].map((q) => ln(`M128 ${q} H142`, INK, 5.4) + ln(`M128 ${q} H142`, GOLD, 2.6) + ci(142, q, 2.5, GOLD, 1.4)).join('')) + both(p('M137 141 C147 140 154 146 156 154 L143 154 Z', GOLD, 2.4) + ln('M144 154 v6 M148 154 v6 M152 154 v6', GOLD, 2.6)),
  buttons: (c, y) => [162, 176, 190, 204, 218].filter((q) => q < y - 6).map((q) => ci(129.6, q, 2.3, c.l, 1.5)).join(''),
  toggles: (c, y) => [162, 178, 194].filter((q) => q < y - 6).map((q) => ln(`M112 ${q} H128`, INK, 5.2) + ln(`M112 ${q} H128`, '#c98a4b', 2.6)).join(''),
  pockets: (c, y) => both(p(`M131 ${y > 230 ? 214 : y - 24} H144 V${y > 230 ? 226 : y - 12} H132 Z`, c.l, 2)),
  sparkle: (c, y) => glint([[137, 156, 6], [104, 166, 6.4], [140, 176, 6], [101, 184, 5], [138, 200, 6], [150, 236, 6.4], [92, 230, 6.4], [98, 206, 5]].filter(([, q]) => q < y - 4)),
  fringe: (c) => { const d = list(4, (i) => `M${129 + i * 5} ${166 - i} v13`).join(' '); return both(ln(d, INK, 4.8) + ln(d, c.l, 2.4) + ln('M126 165 L146 162', c.d, 2.6)); },
  hood: (c) => p('M97 142 C99 130 110 130 114 138 L122 151 L118 156 C108 154 99 150 97 142 Z M143 142 C141 130 130 130 126 138 L118 151 L122 156 C132 154 141 150 143 142 Z', c.d, 2.6),
  shawl: (c) => both(p('M130 137 C137 141 142 150 141 164 C139 174 134 180 128 184 L125 152 Z', c.l, 2.5)),
  lace: (c, y) => both(ln('M129 160 q4 -4 8 0 q4 -4 8 0 M129 171 q4 -4 8 0 q4 -4 7 0', W, 2)) + both(ln(`M127 ${y - 1} q4 7 8 0 q4 6 8 -2`, W, 3)),
  stars: (c, y) => [[136, 168, 6], [103, 180, 6], [140, 196, 5], [98, 160, 4.6], [150, 240, 6], [92, 250, 6]].filter(([, q]) => q < y - 5).map(([x, q, r]) => mo(M.star, x, q, r, GOLD, 1.6, x % 25)).join(''),
  rainbow: (c, y) => both(ln('M131 158 L146 156', rbow[0], 4.4) + ln('M130.6 163 L146.4 161', rbow[2], 4.4) + ln('M130.4 168 L146.4 166', rbow[4], 4.4)),
  badge: () => icon('star', 135, 166, 6, G, 1.5) + icon('heart', 104, 164, 6, RED, 1.5) + icon('bolt', 104, 178, 6, G, 1.5),
};
const LONG = { crop: 184, hip: 204, long: 272, floor: 302, round: 182, tails: 186 };
export function jacketFrom(recipe, c, style) {
  const [cut, sl, ex = ''] = recipe.split(' '), x = ex.split(',').filter(Boolean), y = LONG[cut];
  if (cut === 'poncho') return { under: '', front: p('M110 138 C96 144 74 176 62 214 L84 206 L98 218 L120 208 L142 218 L156 206 L178 214 C166 176 144 144 130 138 C126 147 114 147 110 138 Z', c.m) + ln('M80 186 L92 180 L104 190 L120 182 L136 190 L148 180 L160 186', c.l, 4.4) + ln('M72 200 L88 193 L102 203 L120 194 L138 203 L152 193 L168 200', c.d, 3) + x.map((e) => JX[e]?.(c, 205) || '').join(''), sleeve: null };
  if (cut === 'capelet') return { front: p('M110 137 C98 142 84 152 76 172 C96 184 144 184 164 172 C156 152 142 142 130 137 C126 146 114 146 110 137 Z', c.m) + ln('M78 168 C98 179 142 179 162 168', c.l, 4) + x.map((e) => (JX[e] || EXTRAS[e])?.(c, 176) || '').join('') + bow(120, 149, 8.4, alt(c), 2.2), sleeve: null };
  if (cut === 'shawl') return { front: both(p('M130 137 C146 142 158 158 160 178 C158 194 150 208 146 220 L138 202 C136 184 130 168 124 152 Z', c.m) + ln('M134 146 C146 154 150 174 146 196', c.d, 2.2, 0.7) + ln('M146 220 l-1 7 M142.6 212 l-2 7 M150 212 l1 7', c.l, 2.4)) + x.map((e) => (JX[e] || EXTRAS[e])?.(c, 200) || '').join(''), sleeve: null };
  const tail = cut === 'tails' ? both(p('M132 184 C146 214 158 250 160 284 L146 276 C142 244 134 214 124 188 Z', c.m)) : '';
  return { under: tail, front: both(p(FRONT[cut], c.m)) + x.map((e) => (JX[e] || EXTRAS[e])?.(c, y) || '').join(''), sleeve: sl === 'none' && !style ? null : sleeveOf(style || sl, c) };
}

// ======================================================================== belts
const BELT = (f, w = 9) => sash(f, w);
export const BELTS = {
  ribbonbelt: (c) => sash(c.m) + p('M118 188 L108 218 L116 215 L121 222 L122 190 Z', c.m, 2.4) + bow(120, 186, 11, c, 2.4),
  wide: (c) => p('M101 174 Q120 179 139 174 L139.6 193 Q120 199 100.4 193 Z', c.m, 2.6) + p('M111 176 H129 V194 H111 Z', GOLD, 2.4) + p('M116 181 H124 V189 H116 Z', c.d, 1.8),
  chain: (c) => list(8, (i, t) => el(103 + 34 * t, 184 + Math.sin(t * Math.PI) * 3, 3.6, 2.5, 'none', 0) + `<ellipse cx="${n1(103 + 34 * t)}" cy="${n1(184 + Math.sin(t * Math.PI) * 3)}" rx="3.4" ry="2.6" fill="none" stroke="${INK}" stroke-width="3.6"/><ellipse cx="${n1(103 + 34 * t)}" cy="${n1(184 + Math.sin(t * Math.PI) * 3)}" rx="3.4" ry="2.6" fill="none" stroke="${c.m}" stroke-width="1.7"/>`).join('') + ln('M133 187 q5 9 1 18', INK, 4) + ln('M133 187 q5 9 1 18', c.m, 1.8) + mo(M.heart, 134, 209, 5, c.m, 1.7),
  pearlbelt: (c) => row(9, (i, t) => ci(102 + 36 * t, 184 + Math.sin(t * Math.PI) * 3, 3.2, i % 2 ? W : c.m, 1.7)),
  flowerbelt: (c) => sash(GREEN.m, 5) + row(6, (i, t) => flower(103 + 34 * t, 184 + Math.sin(t * Math.PI) * 3, 5.8, i % 2 ? c.l : c.m, GOLD, 1.8)),
  starbelt: (c) => sash(c.m, 7) + mo(M.star, 120, 186, 11, GOLD, 2.4), heartbelt: (c) => sash(c.m, 7) + mo(M.heart, 120, 187, 9.6, GOLD, 2.4), moonbelt: (c) => sash(c.m, 7) + mo(M.moon, 120, 186, 9, GOLD, 2.2, -20), crownbelt: (c) => sash(c.m, 7) + mo(M.crown, 120, 185, 9, GOLD, 2.2),
  gembelt: (c) => sash(GOLD, 7) + row(5, (i, t) => jewel(104 + 32 * t, 185 + Math.sin(t * Math.PI) * 3, i === 2 ? 6.4 : 4, i % 2 ? c.l : c.m)),
  rope: (c) => ln('M102 184 Q120 189 138 184', INK, 7) + ln('M102 184 Q120 189 138 184', c.m, 3.6) + ln('M113 187 C108 200 108 208 110 218 M117 188 C116 202 118 212 122 222', INK, 5.6) + ln('M113 187 C108 200 108 208 110 218 M117 188 C116 202 118 212 122 222', c.m, 2.6) + ci(115, 187, 4, c.m, 2.2) + ln('M108 219 l1 5 M112 219 l1 5 M120 223 l1 5 M124 222 l2 5', c.d, 2.2),
  tools: (c) => BELT(c.m, 8) + p('M126 188 H139 V204 Q132 208 126 204 Z', c.d, 2.2) + p('M101 188 H113 V202 Q107 206 101 202 Z', c.d, 2.2) + ln('M130 188 V180 M135 188 V178', INK, 4.6) + ln('M130 188 V180', '#dfe6f2', 2.2) + ln('M135 188 V178', GOLD, 2.2) + p('M116 180 H124 V191 H116 Z', GOLD, 2),
  corsetbelt: (c) => p('M103 168 Q120 174 137 168 L139 194 Q120 200 101 194 Z', c.m, 2.7) + ln('M113 174 L127 180 M127 174 L113 180 M113 181 L127 187 M127 181 L113 187 M113 188 L127 194 M127 188 L113 194', c.l, 2.1) + ln('M107 171 V196 M133 171 V196', c.d, 2),
  studs: (c) => BELT(c.m, 8) + row(6, (i, t) => mo(M.gem, 104 + 32 * t, 184.5 + Math.sin(t * Math.PI) * 3, 3, '#dfe6f2', 1.2)),
  coins: (c) => sash(c.m, 6) + row(9, (i, t) => ci(102 + 36 * t, 192 + Math.sin(t * Math.PI) * 4, 3.4, GOLD, 1.6)) + row(8, (i, t) => ci(104 + 32 * t, 199 + Math.sin(t * Math.PI) * 4, 3.4, GOLD, 1.6)),
  bowback: (c) => both(p('M136 180 C150 162 172 166 168 184 C166 198 148 198 137 189 Z', c.m, 2.7) + p('M138 188 L160 222 L148 220 L144 230 L133 190 Z', c.d, 2.5)) + sash(c.m, 9),
  double: (c) => p('M102 177 Q120 182 138 177 L138 183 Q120 188 102 183 Z', c.m, 2.3) + p('M100 190 Q120 196 141 188 L141 194 Q120 202 99 196 Z', c.m, 2.3) + p('M112 178 H121 V188 H112 Z', GOLD, 1.9) + p('M120 191 H129 V201 H120 Z', GOLD, 1.9),
  leafbelt: (c) => row(8, (i, t) => mo(M.leaf, 102 + 36 * t, 184 + Math.sin(t * Math.PI) * 3, 6, i % 2 ? c.d : c.m, 1.8, 70 - t * 140)) + ci(120, 187, 3, GOLD, 1.6),
  shellbelt: (c) => ln('M102 184 Q120 189 138 184', INK, 4.6) + ln('M102 184 Q120 189 138 184', GOLD, 2.2) + row(5, (i, t) => shell(104 + 32 * t, 188 + Math.sin(t * Math.PI) * 3, i === 2 ? 7.4 : 5, i % 2 ? alt(c) : c, 1.8)),
  hero: (c) => BELT(GOLD, 8) + ci(120, 186, 8.4, c.m, 2.4) + mo(M.bolt || M.star, 120, 186, 5.6, W, 1.1),
  furbelt: (c) => puff(list(7, (i, t) => [103 + 34 * t, 184 + Math.sin(t * Math.PI) * 3, 6]), c.m, 2.4) + bow(120, 188, 8, G, 2),
  candybelt: (c) => sash(W, 8) + ln('M106 181 L103 188 M113 182 L110 190 M121 183 L118 191 M129 182 L126 190 M136 180 L133 189', c.m, 3.6) + p('M102 180 Q120 184 138 180 L138.6 188 Q120 192 101.4 188 Z', 'none', 2.6),
  belts8: (c) => BELT(c.m, 10) + p('M105 175 Q120 169 135 175 Q140 187 135 198 Q120 204 105 198 Q100 187 105 175 Z', GOLD, 2.6) + fl('M110 179 Q120 175 130 179 Q133 187 130 194 Q120 198 110 194 Q107 187 110 179 Z', c.l) + `<text x="120" y="192" text-anchor="middle" font-family="Fredoka, Baloo 2, Arial Rounded MT Bold, sans-serif" font-weight="700" font-size="15" fill="${INK}">1</text>`,
};

// ======================================================================== socks and tights, on the right leg (mirrored)
const legPart = (y) => { const t = Math.max(0, (y - 206) / 97); return `M${n1(131 + 2.6 * t * (1 - t) * 1.6 + t)} ${n1(y)} C${n1(132.6 + 0.4 * t)} ${n1(y + (303 - y) * 0.34)} 132 ${n1(y + (303 - y) * 0.68)} 132 303`; };
const hose = (y, f) => ln(legPart(y), INK, 19.4) + ln(legPart(y), f, 13.8);
const cuff = (y, f, h = 7) => p(`M123.6 ${y} Q132 ${y + 3} 141.4 ${y} L141 ${y + h} Q132 ${y + h + 3} 124 ${y + h} Z`, f, 2.3);
const bands = (from, to, step, f, w = 4.4) => ln(list(Math.floor((to - from) / step) + 1, (i) => `M126.4 ${from + i * step} Q132.4 ${from + i * step + 2.4} 138.8 ${from + i * step}`).join(' '), f, w);
export const SOCKS = { // each: (c) => the right leg's sock
  tights: (c) => hose(206, c.m),
  stripetights: (c) => hose(206, c.m) + bands(212, 298, 11, c.l, 5),
  swirltights: (c) => hose(206, W) + ln(list(8, (i) => `M125.6 ${216 + i * 11} L138.8 ${208 + i * 11}`).join(' '), c.m, 4.6),
  dottights: (c) => hose(206, c.m) + list(9, (i) => ci(i % 2 ? 135 : 129, 212 + i * 10.4, 2.1, c.l)).join(''),
  hearttights: (c) => hose(206, c.m) + list(5, (i) => mo(M.heart, 132, 218 + i * 18, 4.4, c.l, 0)).join(''),
  startights: (c) => hose(206, c.m) + list(6, (i) => mo(M.star, i % 2 ? 134.6 : 130, 214 + i * 16, 4.4, c.l, 0, i * 9)).join(''),
  twotone: (c) => hose(206, c.m), // (the other leg has the second color: runway-art.js)
  knee: (c) => hose(248, c.m) + cuff(245, c.l), over: (c) => hose(228, c.m) + cuff(225, c.l),
  sporty: (c) => hose(250, W) + bands(255, 267, 6, c.m, 3.4), ankle: (c) => hose(284, c.m) + cuff(281, c.l, 6),
  frilly: (c) => hose(280, c.m) + p('M121 278 Q132 283 143 278 L145.6 285 Q142 290 138.6 286.6 Q135 292 132 287.6 Q128 292 125 286.6 Q121.6 290 118.6 285 Z', c.l, 2.2),
  bowsocks: (c) => hose(244, c.m) + cuff(241, c.l) + bow(133, 247, 6.6, c, 1.9),
  striped: (c) => hose(246, c.m) + bands(256, 298, 10, c.l, 5) + cuff(243, c.m),
  rainbowsocks: () => hose(244, W) + list(6, (i) => bands(250 + i * 8.4, 250 + i * 8.4, 9, rbow[i], 7)).join('') + cuff(241, W, 6),
  catsocks: (c) => hose(248, c.m) + p('M123 252 L122 240 L128 246 H137 L143 240 L142 252 Q132 258 123 252 Z', c.m, 2.3) + ci(129, 256, 1.5, INK) + ci(136, 256, 1.5, INK) + ln('M131 260 q1.5 2 3 0', INK, 1.4),
  bearsocks: (c) => hose(248, c.m) + ci(124, 244, 4.4, c.m, 2.2) + ci(141, 244, 4.4, c.m, 2.2) + cuff(245, c.m) + ci(129, 257, 1.5, INK) + ci(136, 257, 1.5, INK) + el(132.5, 261, 2, 1.5, INK),
  warmers: (c) => ln('M132 258 C132 270 132 282 132 296', INK, 23) + ln('M132 258 C132 270 132 282 132 296', c.m, 17.4) + ln('M124 262 Q132 265 140 262 M124 270 Q132 273 140 270 M124 278 Q132 281 140 278 M124 286 Q132 289 140 286', c.d, 2.2, 0.8) + ln('M124 254 Q132 257 140 254', c.l, 4),
  ribbons: (c) => ln('M125.6 300 L139 288 M125.6 288 L139 300 M125.4 284 L139.4 270 M125.4 270 L139.4 284 M125.4 266 L139.6 252 M125.4 252 L139.6 266', INK, 5) + ln('M125.6 300 L139 288 M125.6 288 L139 300 M125.4 284 L139.4 270 M125.4 270 L139.4 284 M125.4 266 L139.6 252 M125.4 252 L139.6 266', c.m, 2.4) + bow(133, 249, 6, c, 1.8),
  lacetop: (c) => hose(232, c.m) + p('M122.6 226 Q132 231 142 226 L143 234 Q139.6 239 136.6 235 Q133.4 240 130.4 235.6 Q127 240 122 234 Z', W, 2.1),
  argyle: (c) => hose(248, c.m) + list(3, (i) => p(`M132 ${258 + i * 15} L137.4 ${265 + i * 15} L132 ${272 + i * 15} L126.6 ${265 + i * 15} Z`, c.l, 0)).join('') + cuff(245, c.l),
  heartsocks: (c) => hose(250, c.m) + cuff(247, c.l) + mo(M.heart, 132.6, 266, 6, c.l, 1.5), starsocks: (c) => hose(250, c.m) + cuff(247, c.l) + mo(M.star, 132.6, 266, 7, c.l, 1.5), berrysocks: (c) => hose(250, c.m) + cuff(247, GREEN.m) + icon('berry', 132.6, 267, 6.6, RED, 1.4), cloudsocks: (c) => hose(250, c.m) + cuff(247, W) + icon('cloud', 132.4, 266, 6.4, WHITE, 1.4), pawsocks: (c) => hose(250, c.m) + cuff(247, c.l) + icon('paw', 132.6, 267, 6.2, alt(c), 1.3),
  fluffy: (c) => hose(268, c.m) + puff([[124, 266, 5.6], [130, 268, 6], [137, 268, 6], [142, 265, 5.4]], c.l, 2.2) + ln('M127 280 q3 3 5 0 q3 3 5 0 M127 290 q3 3 5 0 q3 3 5 0', c.d, 1.9, 0.7),
};

// ======================================================================== shoes: the right one, its mirror is the left
const FLAT = 'M122 298 C120 312 123 320 133 321 C147 322 159 320 157 312 C153 306 144 306 142 297 C136 303 128 303 122 298 Z';
const boot = (top) => `M119 ${top} L145 ${top} L145 300 C155 302 161 308 160 320 L121 320 C118 304 120 ${top + 22} 119 ${top} Z`;
const wideBoot = (top) => `M117 ${top} L147 ${top} C147 ${top + 20} 145 288 146 299 C157 301 164 308 163 320 L120 320 C117 304 119 ${top + 26} 117 ${top} Z`;
const LOW = 'M121 294 L142 293 L145 301 C155 302 162 307 161 314 L121 314 Z', HIGH = 'M120 282 L143 282 L146 300 C156 302 162 307 161 314 L121 314 Z';
const PUMP = 'M121 297 C119 308 120 316 124 321 L130.5 321 L133 313 C142 320 160 323.5 161 316 C157 307 146 306 142 297 C136 303 127 303 121 297 Z';
const sole = (f, y = 313, h = 9) => p(`M119 ${y} H162 C163 ${y + h - 1} 158 ${y + h} 154 ${y + h} H123 C119 ${y + h} 118 ${y + 5} 119 ${y} Z`, f, 2.6);
const slab = (f, y = 308, h = 14) => p(`M118 ${y} H162 V${y + h - 2} Q162 ${y + h} 160 ${y + h} H120 Q118 ${y + h} 118 ${y + h - 2} Z`, f, 2.6);
const laces = (f, y = 286, n = 3) => ln(list(n, (i) => `M${132 + i * 2.4} ${y + i * 5} L${143 + i * 1.6} ${y - 1 + i * 5}`).join(' '), f, 2.6);
const pal = (ears, face) => (c) => ears(c) + p('M120 300 C118 314 122 321 134 321.5 C150 322 163 320 162 311 C160 301 148 298 140 299 C132 296 122 296 120 300 Z', c.m, 2.8) + face(c);
const EYE2 = ci(147, 308, 1.8, INK) + ci(156, 309, 1.8, INK);
export const SHOES2 = {
  sneakers: (c) => p(LOW, c.m) + sole(W) + laces(W, 298, 2) + ln('M124 306 Q134 302 140 308', c.l, 3.4),
  hightops: (c) => p(HIGH, c.m) + sole(W) + laces(W) + ci(130, 292, 4.6, W, 1.8) + mo(M.star, 130, 292, 3.4, c.d) + p('M152 313 C154 306 161 307 161 313 Z', W, 2),
  platforms: (c) => p('M121 288 L142 287 L145 296 C155 297 162 301 161 308 L121 308 Z', c.m) + slab(c.l) + laces(W, 291, 2) + ln('M119 315 H161', c.d, 2.2),
  heartkicks: (c) => p(HIGH, c.m) + sole(W) + laces(W) + mo(M.heart, 131, 297, 7.4, c.l, 1.8), boltkicks: (c) => p(HIGH, c.m) + sole(W) + laces(W) + icon('bolt', 131, 297, 8, G, 1.7), wingkicks: (c) => p(HIGH, c.m) + sole(W) + laces(W) + p('M141 292 C153 288 160 278 161 270 C153 274 148 276 144 278 C150 270 150 264 149 260 C142 268 135 278 134 290 Z', W, 2.4), rainbowkicks: () => p(HIGH, W) + sole(W) + [0, 1, 2].map((i) => ln(`M${122} ${290 + i * 7} L${140 + i * 2} ${290 + i * 7}`, rbow[i * 2], 4.4)).join('') + laces('#8e98d6'),
  skates: (c) => p(boot(270), c.m) + laces(W, 278, 4) + ln('M121 319 H160', INK, 5) + ci(128, 325, 4.4, c.l, 2.3) + ci(152, 325, 4.4, c.l, 2.3), iceskates: (c) => p(boot(268), c.m) + laces(c.d, 276, 4) + puff([[121, 268, 5.6], [129, 270, 6], [137, 270, 6], [144, 268, 5.6]], W, 2.3) + ln('M126 320 V326 M152 320 V326 M120 327 H158 Q164 327 164 322', INK, 5) + ln('M120 327 H158 Q164 327 164 322', '#dfe6f2', 2.2),
  ballet: (c) => p(FLAT, c.m) + ln('M122 299 L141 286 M142 298 L123 286 M123 284 L141 272 M141 284 L123 272', INK, 4.8) + ln('M122 299 L141 286 M142 298 L123 286 M123 284 L141 272 M141 284 L123 272', c.l, 2.4), maryjanes: (c) => p(FLAT, c.m) + ln('M121 303 Q132 297 144 303', INK, 6.4) + ln('M121 303 Q132 297 144 303', c.d, 3) + ci(142, 303, 2.2, GOLD, 1.4) + ln('M147 312 Q152 312 155 315', W, 2.4, 0.8) + ln('M122 321 H157', INK, 4.4),
  loafers: (c) => p(FLAT, c.m) + p('M136 302 L148 306 L146 311 L134 308 Z', c.l, 1.9) + ln('M122 321 H157', c.d, 4.6), bowflats: (c) => p(FLAT, c.m) + bow(146, 308, 7.6, alt(c), 2), jelly: (c) => p(FLAT, c.l) + ln('M124 306 L134 319 M130 303 L142 319 M136 302 L150 318 M150 308 L140 320 M142 303 L130 319 M136 303 L124 315', c.m, 2.6) + p(FLAT, 'none') + glint([[150, 308, 4]]),
  heartheels: (c) => p(PUMP, c.m) + mo(M.heart, 141, 303, 6.4, c.l, 1.8), starheels: (c) => p(PUMP, c.m) + mo(M.star, 141, 303, 7.4, c.l, 1.8), gemheels: (c) => p(PUMP, c.m) + jewel(141, 303, 5.8, c.l) + glint([[155, 309, 4.4], [127, 312, 3.6]]), roseheels: (c) => p(PUMP, c.m) + icon('rose', 141, 303, 7, alt(c), 1.6), strappy: (c, m) => p(PUMP, m.skin) + ln('M121 317 L131 320 M133 314 Q148 321 160 317', INK, 5.4) + ln('M124 303 Q133 309 144 303 M134 313 Q146 306 152 308 M122 293 H142', INK, 7) + ln('M124 303 Q133 309 144 303 M134 313 Q146 306 152 308 M122 293 H142', c.m, 3.4),
  wedges: (c) => p('M121 297 C118 308 118 316 119 321 H158 C163 321 162 312 156 309 C149 306 145 304 142 297 C136 303 127 303 121 297 Z', c.m) + p('M120 312 C132 312 144 318 160 318 L160 321 H119 Z', '#d9a86c', 2.2) + ln('M124 316 H130 M128 319 H138', '#a9743e', 1.8),
  rain: (c) => p(wideBoot(264), c.m) + ln('M117 270 H147', c.l, 4) + ln('M121 319 H162', c.d, 4.6) + ln('M126 280 V300', W, 3, 0.7), duckboots: (c) => p(wideBoot(266), c.m) + p('M146 300 C158 298 170 304 170 311 C170 317 160 320 146 318 Z', '#ff9d47', 2.4) + ci(150, 298, 2, INK) + ln('M121 319 H160', c.d, 4), frogboots: (c) => p(wideBoot(266), c.m) + ci(146, 297, 5.4, W, 2.3) + ci(157, 300, 5.4, W, 2.3) + ci(147, 297.6, 2.2, INK) + ci(158, 300.6, 2.2, INK) + ln('M144 312 Q152 317 160 312', INK, 2.2) + ln('M117 272 H147', c.d, 3.4), ladybugboots: (c) => p(wideBoot(266), c.m) + [[126, 280], [138, 286], [127, 298], [142, 304]].map(([x, y]) => ci(x, y, 3.4, INK)).join('') + p('M146 306 C156 302 163 308 163 320 H148 Z', INK, 2) + ci(153, 311, 1.6, W) + ci(159, 312, 1.6, W),
  cowboy: (c) => p('M116 252 Q124 262 132 256 Q140 262 148 252 L145 298 C156 300 166 308 166 317 C154 320 146 314 138 314 L136 320 H122 C118 304 120 276 116 252 Z', c.m) + ln('M124 268 C130 262 134 262 140 268 C134 280 130 280 124 268 M126 286 q6 -6 12 0', c.l, 2.4) + ln('M122 320 H136', INK, 4.4), combat: (c) => p(boot(262), c.m) + laces(c.l, 268, 6) + slab(INK, 313, 9) + ln('M123 317 H158', '#5a5f7d', 1.8), platformboots: (c) => p('M118 246 L146 246 L145 292 C155 294 162 299 161 307 L120 307 C118 290 120 268 118 246 Z', c.m) + slab(c.d, 306, 16) + ln('M118 254 H146 M119 270 H145 M119 286 H145', c.l, 3), ankleboots: (c) => p(boot(280), c.m) + p('M119 278 H146 V286 H119 Z', c.l, 2.3) + p('M121 316 H132 V322 H121 Z', INK, 1.4) + mo(M.gem, 133, 295, 0.1, c.l), bowboots: (c) => p(boot(252), c.m) + ln('M119 260 H145', c.l, 4) + bow(133, 258, 7.6, alt(c), 2) + bow(133, 282, 6, alt(c), 1.8), laceboots: (c) => p(boot(244), c.m) + laces(c.l, 252, 8) + ln('M122 320 H159', INK, 4.6), starboots: (c) => p(boot(246), c.m) + mo(M.star, 132, 262, 7, c.l, 1.8) + mo(M.star, 133, 282, 6, c.l, 1.7) + mo(M.star, 150, 312, 4.6, c.l, 1.4) + p('M118 246 L122 238 L127 245 L132 237 L137 245 L142 238 L146 246 Z', c.l, 2.2), heartboots: (c) => p(boot(248), c.m) + mo(M.heart, 132, 268, 8, c.l, 2) + ln('M119 254 H145', c.l, 3.4),
  moonboots: (c) => p('M114 268 H149 C151 282 147 292 149 298 C160 300 167 308 166 320 H117 C113 304 116 286 114 268 Z', c.m) + ln('M115 282 H149 M116 298 H148', INK, 2.2) + ln('M124 290 L140 286 M124 286 L140 290', W, 2.6) + sole(c.l, 314, 8), snowboots: (c) => p(wideBoot(268), c.m) + puff([[118, 268, 6.6], [127, 270, 7], [137, 270, 7], [146, 268, 6.6]], W, 2.6) + flake(132, 290, 7, W, 2.2) + ln('M120 318 H162', c.d, 4.6), spaceboots: (c) => p(wideBoot(262), W) + p('M116 262 H148 V270 H116 Z', c.m, 2.3) + p('M118 288 H147 V296 H118 Z', c.m, 2.3) + slab(c.m, 312, 10) + ci(140, 280, 2.4, RED.m, 1.4), knight: (c) => p(boot(252), c.m) + ln('M119 266 H145 M119 280 H145 M120 294 H145 M140 304 L148 320 M148 303 L155 319', INK, 2.1, 0.8) + p('M116 250 L132 242 L148 250 L145 262 H119 Z', c.l, 2.4) + ln('M124 270 V278 M124 284 V292', W, 2.4, 0.8), pirate: (c) => p(boot(262), c.m) + p('M114 252 H150 L146 268 H118 Z', c.d, 2.5) + p('M128 294 H142 V304 H128 Z', GOLD, 2) + p('M131.6 297 H138.4 V301 H131.6 Z', c.m, 1.2),
  flipflops: (c, m) => p(FLAT, m.skin) + p('M120 317 H158 Q160 322 155 322.5 H123 Q119 322 120 317 Z', c.m, 2.2) + ln('M134 303 L146 312 M150 306 L146 312', INK, 6) + ln('M134 303 L146 312 M150 306 L146 312', c.m, 2.8) + flower(146, 309, 4.6, c.l, GOLD, 1.5), gladiator: (c, m) => p(FLAT, m.skin) + ln('M121 319 H158', INK, 5) + ln('M123 305 Q134 309 145 304 M136 315 Q146 307 153 309 M122 294 Q132 297 142 294 M122.6 282 Q132 285 141.6 282 M123 270 Q132 273 141.4 270 M132 268 V304', INK, 6.6) + ln('M123 305 Q134 309 145 304 M136 315 Q146 307 153 309 M122 294 Q132 297 142 294 M122.6 282 Q132 285 141.6 282 M123 270 Q132 273 141.4 270 M132 268 V304', c.m, 3), clogs: (c) => p('M120 300 C118 312 118 318 121 321 H158 C164 318 162 308 154 304 C146 300 142 300 140 304 Z', c.m) + ln('M121 321 H158', '#a9743e', 5) + [[148, 309], [154, 312], [142, 309]].map(([x, y]) => ci(x, y, 1.6, c.d)).join(''),
  bunnyfeet: pal((c) => el(140, 292, 4, 10, c.m, 2.4, -14) + el(150, 292, 4, 10, c.m, 2.4, 10) + el(140, 293, 1.7, 6, '#ffb7cf', 0, -14) + el(150, 293, 1.7, 6, '#ffb7cf', 0, 10), () => EYE2 + ci(152, 313, 1.8, '#ff8fb8', 1) + ln('M152 315 v2', INK, 1.3)), catfeet: pal((c) => p('M138 302 L138 290 L147 298 Z M151 298 L160 292 L161 304 Z', c.m, 2.4), () => EYE2 + ci(152, 312.6, 1.5, '#ff8fb8', 0.9) + ln('M160 313 l7 -1 M160 316 l7 1.6', INK, 1.3)), bearfeet: pal((c) => ci(140, 298, 5, c.m, 2.4) + ci(156, 299, 5, c.m, 2.4), (c) => EYE2 + el(152, 313.6, 4.4, 3.2, c.l) + el(152, 312.4, 1.9, 1.3, INK)), monsterfeet: pal(() => '', (c) => p('M150 321 L153 312 L157 321 Z M157 321 L160 313 L164 321 Z M143 321 L146 312 L150 321 Z', W, 1.8) + puff([[121, 299, 5.4], [129, 297, 6], [137, 297, 6], [144, 299, 5.4]], c.l, 2.2) + [[128, 309], [137, 313], [146, 307]].map(([x, y]) => ci(x, y, 2.4, c.d)).join('')), pawfeet: pal(() => '', (c) => el(150, 315, 1.6, 4, c.d) + el(157, 315, 1.6, 4, c.d) + el(143, 315, 1.6, 4, c.d) + puff([[121, 299, 5.4], [129, 297, 6], [137, 297, 6], [144, 299, 5.4]], c.l, 2.2)), dinofeet: pal(() => '', (c) => p('M150 321 L152 314 L156 321 Z M157 321 L159 315 L163 320 Z M143 321 L145 314 L149 321 Z', W, 1.7) + p('M121 299 L124 290 L129 297 L134 289 L138 297 L143 291 L145 300 Z', c.l, 2.2) + ln('M126 308 q3 4 6 0 M136 306 q3 4 6 0', c.d, 2)), duckfeet: () => ln('M132 292 V306', INK, 10) + ln('M132 292 V306', '#ff9d47', 5) + p('M126 304 C118 312 118 320 122 321 H164 C168 318 160 314 156 312 C148 306 140 302 132 302 Z', '#ff9d47', 2.7) + ln('M136 306 L146 319 M142 306 L156 317', '#d76d1a', 2.2),
  cloudslip: (c) => puff([[125, 312, 7.6], [134, 308, 9], [145, 309, 8.6], [155, 313, 7.4], [134, 315, 7], [146, 315, 7]], c.m, 2.6) + ci(144, 310, 1.5, INK) + ci(152, 311, 1.5, INK) + ln('M146 314 q2 2 4 0', INK, 1.3), pompoms: (c) => p(FLAT, c.m) + puff([[143, 303, 5.6], [150, 306, 5.6], [146, 309, 5]], c.l, 2.1), berryshoes: () => p(FLAT, RED.m) + p('M123 300 L130 306 L133 301 L138 307 L142 299 C136 303 128 303 123 300 Z', GREEN.m, 1.9) + [[136, 312], [145, 311], [151, 316], [128, 314]].map(([x, y]) => el(x, y, 1, 1.6, '#fff3b0')).join(''), cakeshoes: (c) => p('M121 306 H160 L157 321 H124 Z', c.l, 2.5) + ln('M129 308 V320 M137 308 V320 M145 308 V320 M153 308 V320', c.d, 1.9) + p('M118 308 C114 300 124 294 130 297 C134 290 148 292 150 298 C160 296 166 304 162 309 C152 313 128 313 118 308 Z', c.m, 2.5) + ci(140, 294, 3.6, RED.m, 1.8), bellshoes: (c) => p('M120 294 L143 294 L146 304 C156 306 164 302 164 294 C168 306 160 320 148 320 L121 320 C118 312 121 304 120 294 Z', c.m) + ci(164, 293, 4.4, GOLD, 2) + p('M118 292 H146 L143 300 H121 Z', c.l, 2.3), swimfins: (c) => p('M122 298 C119 308 119 314 122 318 L166 323 C170 321 170 316 166 314 C156 308 146 306 142 297 C136 303 128 303 122 298 Z', c.m) + ln('M142 309 L162 317 M136 314 L158 320', c.l, 2.6), winged: (c, m) => p(FLAT, m.skin) + ln('M121 319 H158', INK, 5) + ln('M123 305 Q134 309 145 303 M122 294 H142', INK, 7) + ln('M123 305 Q134 309 145 303 M122 294 H142', c.m, 3.6) + p('M142 297 C155 294 163 284 163 276 C155 278 150 280 146 282 C152 274 153 268 152 264 C144 270 136 280 135 294 Z', c.l, 2.4),
};
export { FLAT, boot, sash, alt, mir };
