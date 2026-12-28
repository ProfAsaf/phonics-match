// The cups themselves (cup.js), drawn with the same tools as the clothes in Royal Runway: one shape in eight colors, each with a
// mark of its own, so that nobody has to tell them apart by color alone. No DOM here.
import { INK, M, ci, el, fl, ln, mo, p, rbow } from './runway-kit.js';
import { cupOf, TOP } from './cup.js';

// m main, l light, d dark; mark: what is on its front
const LOOK = {
  bronze: { m: '#dd935d', l: '#fbd3ae', d: '#ad6431', mark: 'leaf' },
  silver: { m: '#cbd5e6', l: '#f6f9ff', d: '#8f9dba', mark: 'moon' },
  gold: { m: '#ffd445', l: '#fff4c2', d: '#dc9f14', mark: 'star' },
  emerald: { m: '#38c18a', l: '#bff5da', d: '#1c8a5c', mark: 'clover' },
  sapphire: { m: '#4c8df0', l: '#cfe2ff', d: '#2759bd', mark: 'drop' },
  ruby: { m: '#ee3f5c', l: '#ffc4cd', d: '#ac2340', mark: 'heart' },
  diamond: { m: '#a9ecfa', l: '#ffffff', d: '#4fb0d2', mark: 'gem' },
  rainbow: { m: '#ffffff', l: '#ffffff', d: '#7748c6', mark: 'spark' },
};
const BOWL = 'M21 15 H79 C81 45 71 66 50 67 C29 66 19 45 21 15 Z';
const MARK = {
  leaf: (c) => mo(M.leaf, 50, 38, 12.5, c.l, 3) + ln('M50 47 V31 M50 42 L45.4 37.4 M50 42 L54.6 37.4', c.d, 2),
  moon: (c) => mo(M.moon, 50, 38, 11.5, '#fff6c9', 3),
  star: (c) => mo(M.star, 50, 38.6, 13.5, '#ffffff', 3),
  clover: (c) => ln('M50 40 C50 46 52.6 49 55 51', INK, 6) + [[-45], [45], [135], [225]].map(([a]) => `<g transform="translate(50 37) rotate(${a})">${mo(M.heart, 0, -6.6, 6.4, c.l, 2.6)}</g>`).join('') + ln('M50 40 C50 46 52.6 49 55 51', c.l, 2.2) + ci(50, 37, 2.2, c.d),
  drop: (c) => p('M50 24 C56 32 59.4 36.4 59.4 41 A9.4 9.4 0 1 1 40.6 41 C40.6 36.4 44 32 50 24 Z', c.l, 3) + ln('M45 41 Q45.6 45.6 49.4 46.2', '#fff', 2.6),
  heart: (c) => mo(M.heart, 50, 38, 12.5, c.l, 3) + ln('M43 34.6 Q43.4 31.6 46 31.4', '#fff', 2.6),
  gem: (c) => p('M39.4 33 L44.6 26.6 H55.4 L60.6 33 L50 49.6 Z', '#ffffff', 3) + ln('M39.8 33 H60.2 M44.8 33 L50 48.4 L55.2 33 M44.8 33 L47.6 27 M55.2 33 L52.4 27', c.d, 1.8),
  spark: () => mo(M.spark, 50, 38, 14.5, '#ffd445', 3),
};
const HANDLE = 'M23 23 C3 17 3 49 31 53';
let n = 0;
export function cupSVG(lvl, { cls = '' } = {}) {
  const c = LOOK[cupOf(lvl).id], many = cupOf(lvl).id === 'rainbow', k = `cup${++n}`;
  const side = (s) => `<g${s < 0 ? ' transform="matrix(-1 0 0 1 100 0)"' : ''}>${ln(HANDLE, INK, 12)}${ln(HANDLE, many ? '#ffd445' : c.m, 5.6)}${ln('M20 24.4 C11 25 10.6 36 17 43', many ? '#fff4c2' : c.l, 1.8, 0.9)}</g>`;
  const stripes = many ? rbow.map((x, i) => fl(`M10 ${17 + i * 8.4} H90 V${26 + i * 8.4} H10 Z`, x)).join('') : '';
  return `<svg class="cup${cls ? ` ${cls}` : ''}" viewBox="0 0 100 110" aria-hidden="true"><defs><clipPath id="${k}"><path d="${BOWL}"/></clipPath></defs>
    ${side(1)}${side(-1)}
    ${p('M45 62 H55 C55 74 59 80 66 84 V90 H34 V84 C41 80 45 74 45 62 Z', many ? '#ffd445' : c.m, 3.4)}${fl('M52 66 H53.6 C54 74 58 80 64.4 84 V88.4 H55 C57 80 53 74 52 66 Z', many ? '#dc9f14' : c.d, 0.8)}
    ${el(50, 72, 8.6, 3.8, many ? '#ffd445' : c.l, 3)}
    ${p(BOWL, c.m, 3.6)}<g clip-path="url(#${k})">${stripes}${fl('M62 12 H84 V68 H42 C60 64 66 42 62 12 Z', many ? '#2b2d42' : c.d, many ? 0.14 : 0.75)}${fl('M27 12 H34 C33 34 36 50 43 62 L36 60 C28 48 26 30 27 12 Z', '#fff', many ? 0.4 : 0.55)}</g>${ln(BOWL, INK, 3.6)}
    ${p('M18 9 H82 C85.4 9 85.4 18 82 18 H18 C14.6 18 14.6 9 18 9 Z', many ? '#ffd445' : c.l, 3.4)}
    ${MARK[c.mark](c)}
    ${p('M29 90 H71 C73 90 74 92 74 94 V104 H26 V94 C26 92 27 90 29 90 Z', '#8a5a3a', 3.4)}${p('M39 94 H61 V100 H39 Z', many ? '#ffd445' : c.l, 2)}
    ${many ? mo(M.spark, 13, 9, 7, '#fff4c2', 2.4) + mo(M.spark, 90, 64, 6, '#fff4c2', 2.4) : ''}</svg>`;
}
export const cupColor = (lvl) => LOOK[cupOf(lvl).id].d;
export const lastCup = (lvl) => Math.min(lvl, TOP) === TOP;
