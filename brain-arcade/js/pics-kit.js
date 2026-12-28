// The drawing tools of the small pictures (pictures.js and the pics-*.js files): one dark outline for all of them, the colors, and what
// many of them share. Every picture is drawn in a box from -10 to 10, its light from the top left. No DOM here.
import { INK, M, at, ci, el, fl, ln, mo, n1, p, puff } from './runway-kit.js';
export { INK, M, at, mo, n1 };
export { bow, flake, flower, list, poly, row } from './runway-kit.js';

export const W = 1.25; // the outline
// r red, o orange, y yellow, g green, b blue, v violet, k pink, n brown, t tan, s silver; with l light and with d dark
export const K = {
  r: '#ef4f5f', rl: '#ff9aa5', rd: '#c23a4e', o: '#ff9d47', ol: '#ffd0a0', od: '#e07b24', y: '#ffd445', yl: '#fff2b8', yd: '#e5a41a', g: '#69c86e', gl: '#bdeeb9', gd: '#3f9d50',
  b: '#5cacf6', bl: '#cbe6ff', bd: '#2f7fd0', v: '#a97df2', vl: '#dfccff', vd: '#7748c6', k: '#ff8fb8', kl: '#ffd6e4', kd: '#dc5a8c', n: '#a8693f', nl: '#d9a06b', nd: '#7a4729', t: '#e9b26e', tl: '#ffe3b8', td: '#c98a44',
  s: '#c9d3e6', sl: '#eef2fa', sd: '#93a1bd', w: '#ffffff', ice: '#e4f3ff', slate: '#5d6388', dark: '#434a6b', night: '#2f3a78', cream: '#fff3dc', skin: '#f5c6a0',
};
export const P = (d, c, w = W) => p(d, c, w); // a shape with an outline
export const F = fl; // without one: F(path, color)
export const L = (d, w = 1.2, c = INK) => ln(d, c, w); // a line
export const T = (d, c, a, w = 1.15) => ln(d, INK, a + 2 * w) + ln(d, c, a); // a line with an outline of its own (a handle, a tail)
export const H = (d, w = 1.4, o = 0.85) => ln(d, '#fff', w, o); // where the light falls
export const O = (x, y, r, c, w = W) => ci(x, y, r, c, w), E = (x, y, a, b, c, rot = 0, w = W) => el(x, y, a, b, c, w, rot);
export const D = (x, y, r, c = INK) => ci(x, y, r, c), Q = (x, y, a, b, c, rot = 0) => el(x, y, a, b, c, 0, rot); // a dot, round or long
export const R = (x, y, w, h, r, c, o = W) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${r}" fill="${c}"${o ? ` stroke="${INK}" stroke-width="${o}" stroke-linejoin="round"` : ''}/>`;
export const PUFF = (cs, c, w = W) => puff(cs, c, w); // round shapes in one outline
export const M2 = (s) => `<g transform="scale(-1 1)">${s}</g>${s}`; // the same, mirrored too
export const turn = (a, body, x = 0, y = 0, s = 1) => at(x, y, s, body, a);
export const dots = (l, c, r) => l.map(([x, y, q]) => ci(x, y, q || r, c)).join('');
export const steam = (xs, y = -6, h = 3.6) => L(xs.map((x) => `M${x} ${y} C${n1(x - 1.6)} ${n1(y - h * 0.35)} ${n1(x + 1.6)} ${n1(y - h * 0.65)} ${x} ${n1(y - h)}`).join(' '), 1.2, '#93a1bd');
export const leaf = (x, y, r, a = 0, c = '#69c86e') => mo(M.leaf, x, y, r, c, 1.1, a);
let n = 0;
// what is inside a shape and ends where the shape does (stripes, a pattern)
export const inside = (d, body) => { const k = `pk${++n}`; return `<clipPath id="${k}"><path d="${d}"/></clipPath><g clip-path="url(#${k})">${body}</g>`; };
export const text = (s, x, y, size, c, w = 0) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Fredoka, Baloo 2, Arial Rounded MT Bold, sans-serif" font-weight="700" font-size="${size}" fill="${c}"${w ? ` stroke="${INK}" stroke-width="${w}" paint-order="stroke"` : ''}>${s}</text>`;
// the name of a picture that no emoji shows: two of them, joined like the ones that belong together (an ice cube and a house: an igloo)
export const WITH = (a, more) => `${a}\u200d${more}`;
