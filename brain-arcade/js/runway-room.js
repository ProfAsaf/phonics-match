// Royal Runway's places: the dressing room the questions are answered in, and a runway for each show
// (runway-looks.js THEMES). Drawn in the same outlined style as the clothes (runway-art.js), with
// paler, thinner lines the farther away a thing is. css/runway.css places the parts, so they fit a phone's
// short strip above the answer keys as well as a whole iPad. No DOM here: strings of SVG.
import { kit, pieceSVG } from './runway-art.js';
import { FAM } from './runway-looks.js';

const { INK, GOLD, n1, p, ln, fl, ci, el, at, puff, list, M, mo, flower, shell, flake, note, candy, bubble } = kit;
const svg = (w, h, body, par = '') => `<svg viewBox="0 0 ${w} ${h}"${par ? ` preserveAspectRatio="${par}"` : ''} aria-hidden="true">${body}</svg>`;
const q = (d, f, line, w = 2.5) => `<path d="${d}" fill="${f}" stroke="${line}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`; // a far thing, with its own line color
const grad = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((c, i) => `<stop offset="${n1(i / (stops.length - 1))}" stop-color="${c}"/>`).join('')}</linearGradient>`;

// ======================================================================== the dressing room
// The arched mirror with its lights, and the round step in front of it. It is drawn to the model's own
// scale: the step's middle is where the feet go (css .rw-mirror).
const ARCH = 'M48 374 V154 C48 74 96 24 160 24 C224 24 272 74 272 154 V374 Z';
const GLASS = 'M67 374 V156 C67 86 106 43 160 43 C214 43 253 86 253 156 V374 Z';
const BULBS = [...[330, 276, 222].flatMap((y) => [[57.5, y], [262.5, y]]), ...list(9, (i) => { const a = Math.PI + (i * Math.PI) / 8; return [160 + 102.5 * Math.cos(a), 156 + 122 * Math.sin(a)]; })];
export const MIRROR = svg(320, 414, `<defs>${grad('rwGlass', ['#f7fcff', '#d6ecff', '#e8dcff'], 1, 1)}</defs>
  ${p(ARCH, '#ffc9de', 4)}${ln('M58 374 V154 C58 80 102 33.5 160 33.5 C218 33.5 262 80 262 154 V374', '#ff9fc1', 3)}${p(GLASS, 'url(#rwGlass)', 3)}
  ${fl('M84 318 L206 74 L226 92 L98 350 Z', '#fff', 0.5)}${fl('M112 352 L240 116 L246 130 L124 360 Z', '#fff', 0.36)}
  ${p('M144 26 L148 8 L156 17 L160 3 L164 17 L172 8 L176 26 Q160 20 144 26 Z', GOLD, 3)}${mo(M.gem, 160, 19, 4, '#ff6f91', 1.4)}
  ${BULBS.map(([x, y]) => ci(x, y, 12, '#fff3b0', 0, 0.45) + ci(x, y, 6.6, '#fffce6', 2.4)).join('')}
  <ellipse cx="160" cy="396" rx="156" ry="17" fill="${INK}" opacity=".13"/>
  ${p('M14 386 V392 C14 414 306 414 306 392 V386 Z', '#e8779f', 3)}${el(160, 386, 146, 19, '#ffa8c5', 3)}
  ${p('M38 374 V382 C38 402 282 402 282 382 V374 Z', '#ffd445', 3)}${el(160, 374, 122, 16.5, '#fff0f6', 3)}${el(160, 374, 104, 13, '#ffdbe8')}`);

// The clothes rail, with real clothes from the wardrobe on it.
const hung = (id, x, y, w) => { const h = (w * 204) / 180; return `${ln(`M${x + w / 2} ${y - 9} v-7 a4 4 0 1 1 4 -4`, INK, 2.4)}${ln(`M${x + w * 0.26} ${y + 1} L${x + w / 2} ${y - 9} L${x + w * 0.74} ${y + 1}`, '#b58050', 4)}${pieceSVG(id).replace('<svg', `<svg x="${x}" y="${y - 2}" width="${w}" height="${n1(h)}"`)}`; };
export const railSVG = (ids) => svg(230, 280, `<ellipse cx="115" cy="268" rx="104" ry="9" fill="${INK}" opacity=".13"/>
  ${ln('M26 46 V250 M204 46 V250', INK, 10)}${ln('M26 46 V250 M204 46 V250', GOLD, 5)}${ln('M10 252 H42 M188 252 H220', INK, 10)}${ln('M10 252 H42 M188 252 H220', GOLD, 5)}
  ${[13, 39, 191, 217].map((x) => ci(x, 262, 6, '#fff', 2.6)).join('')}
  ${ids.map((id, i) => hung(id, 22 + (i * 118) / Math.max(1, ids.length - 1), 66, 72)).join('')}
  ${ln('M14 46 H216', INK, 11)}${ln('M14 46 H216', GOLD, 6)}${ln('M20 44.6 H206', '#fff', 1.8, 0.7)}${ci(12, 46, 8, GOLD, 3)}${ci(218, 46, 8, GOLD, 3)}`);

// Hat boxes and a shoe
const boxy = (x, y, w, h, c, dots) => p(`M${x} ${y} V${y + h} C${x} ${y + h + 12} ${x + w} ${y + h + 12} ${x + w} ${y + h} V${y} Z`, c.m) + (dots ? list(5, (i) => ci(x + (w * (i + 0.5)) / 5, y + h * (i % 2 ? 0.45 : 0.75) + 4, 3.6, '#fff')).join('') : ln(list(5, (i) => `M${n1(x + (w * (i + 0.7)) / 5.4)} ${y + 8} V${y + h + 5}`).join(' '), c.l, 6))
  + p(`M${x - 5} ${y - 9} V${y + 1} C${x - 5} ${y + 13} ${x + w + 5} ${y + 13} ${x + w + 5} ${y + 1} V${y - 9} Z`, c.d) + el(x + w / 2, y - 9, w / 2 + 5, 9, c.l, 3);
export const BOXES = svg(200, 220, `<ellipse cx="100" cy="206" rx="92" ry="9" fill="${INK}" opacity=".13"/>
  ${boxy(22, 142, 112, 50, FAM.purple, true)}${boxy(36, 82, 84, 44, FAM.pink, false)}${boxy(46, 38, 62, 30, FAM.teal, true)}
  ${p('M77 26 C60 8 46 20 58 28 C64 31 72 29 77 27 C82 29 92 31 98 28 C110 20 94 8 77 26 Z', FAM.yellow.m)}${ci(77, 26, 5, FAM.yellow.l, 2.6)}
  ${at(162, 196, 0.62, p('M-30 6 C-34 -16 -26 -30 -14 -34 C-10 -20 4 -10 22 -4 C32 0 34 8 30 10 H-8 L-14 2 L-16 10 H-28 Z', FAM.red.m, 4.6) + ln('M-20 -20 C-14 -8 0 0 14 2', FAM.red.l, 4) + mo(M.heart, 6, -4, 6, '#fff'))}`);

// The window, with the castle outside
export const WINDOW = svg(240, 300, `<defs>${grad('rwSky', ['#8fb8ff', '#c9b8ff', '#ffd9ec'])}<clipPath id="rwPane"><path d="M40 262 V126 C40 76 76 42 120 42 C164 42 200 76 200 126 V262 Z"/></clipPath></defs>
  <g clip-path="url(#rwPane)"><rect x="36" y="36" width="168" height="230" fill="url(#rwSky)"/>${ci(164, 84, 15, '#fff6cf')}${[[70, 88, 4], [96, 70, 3], [128, 98, 3.4], [184, 128, 3], [58, 128, 3]].map(([x, y, r]) => mo(M.spark, x, y, r * 1.6, '#fff')).join('')}
  ${castle(120, 246, 0.5, { wall: '#fff3fa', shade: '#efd3ea', roof: '#c79bea', win: '#ffe28a', line: '#a585c4' })}
  ${q('M30 240 C70 218 100 236 130 230 C160 224 186 232 212 222 V270 H30 Z', '#a9dfae', '#7dbb87', 2)}</g>
  ${ln('M120 42 V262 M40 158 H200', '#fff', 7)}${ln('M40 262 V126 C40 76 76 42 120 42 C164 42 200 76 200 126 V262 Z', INK, 13)}${ln('M40 262 V126 C40 76 76 42 120 42 C164 42 200 76 200 126 V262 Z', '#fffaf2', 7)}
  ${p('M26 258 H214 V274 H26 Z', '#fffaf2')}
  ${p('M20 26 C66 40 60 92 44 128 C36 150 30 190 34 240 L10 240 C8 160 6 90 20 26 Z', '#ff9fc1')}${p('M220 26 C174 40 180 92 196 128 C204 150 210 190 206 240 L230 240 C232 160 234 90 220 26 Z', '#ff9fc1')}
  ${ln('M22 60 C28 110 20 170 20 232 M36 60 C40 96 30 130 27 160 M218 60 C212 110 220 170 220 232 M204 60 C200 96 210 130 213 160', '#e8779f', 2.6)}
  ${ln('M6 24 H234', INK, 11)}${ln('M6 24 H234', GOLD, 6)}${ci(6, 24, 7, GOLD, 3)}${ci(234, 24, 7, GOLD, 3)}`);

export const roomHTML = (rail) => `<div class="rw-room" aria-hidden="true"><div class="rw-wall"></div><div class="rw-win">${WINDOW}</div><div class="rw-floor"></div><div class="rw-boxes">${BOXES}</div><div class="rw-rail">${railSVG(rail)}</div></div>`;

// ======================================================================== the shows' places
// Each has a far view (1000 x 700, standing on the foot of the sky; the middle 600 always shows), a thing
// at each side of the runway (220 x 420), the colors of the ground and the carpet, and bits in the air.
// A castle, base at (x, y): towers with roofs (kind: 'cone', 'ice', 'swirl' ice cream, or 'stone').
function castle(x, y, s, c, kind = 'cone') {
  const roof = (cx, top, w, h) => (kind === 'ice' ? q(`M${cx - w * 0.5} ${top} L${cx - w * 0.3} ${top - h * 0.45} L${cx} ${top - h} L${cx + w * 0.3} ${top - h * 0.45} L${cx + w * 0.5} ${top} Z`, c.roof, c.line, 3) + ln(`M${cx} ${top - h} V${top} M${cx - w * 0.3} ${top - h * 0.45} L${cx} ${top - h * 0.3} L${cx + w * 0.3} ${top - h * 0.45}`, c.line, 2, 0.6)
    : kind === 'swirl' ? [[0, 0.5], [0.24, 0.38], [0.44, 0.24]].map(([k, r]) => q(`M${n1(cx - w * r * 1.24)} ${n1(top - h * k)} C${n1(cx - w * r * 1.5)} ${n1(top - h * (k + 0.34))} ${n1(cx + w * r * 1.5)} ${n1(top - h * (k + 0.34))} ${n1(cx + w * r * 1.24)} ${n1(top - h * k)} C${n1(cx + w * r * 0.6)} ${n1(top - h * k + 9)} ${n1(cx - w * r * 0.6)} ${n1(top - h * k + 9)} ${n1(cx - w * r * 1.24)} ${n1(top - h * k)} Z`, c.roof, c.line, 3)).join('') + `<circle cx="${cx}" cy="${n1(top - h * 0.78)}" r="${n1(w * 0.15)}" fill="#ff5d73" stroke="${c.line}" stroke-width="3"/>`
      : kind === 'stone' ? q(`M${cx - w * 0.62} ${top + 6} V${top - 16} H${cx - w * 0.36} V${top - 7} H${cx - w * 0.13} V${top - 16} H${cx + w * 0.13} V${top - 7} H${cx + w * 0.36} V${top - 16} H${cx + w * 0.62} V${top + 6} Z`, c.roof, c.line, 3)
        : q(`M${cx - w * 0.7} ${top + 3} Q${cx - w * 0.14} ${top - h * 0.34} ${cx} ${top - h} Q${cx + w * 0.14} ${top - h * 0.34} ${cx + w * 0.7} ${top + 3} Q${cx} ${top + 12} ${cx - w * 0.7} ${top + 3} Z`, c.roof, c.line, 3) + ln(`M${cx} ${top - h} v-14`, c.line, 3) + q(`M${cx} ${top - h - 14} l17 5 l-17 6 Z`, c.flag || c.win, c.line, 2));
  const win = (cx, cy, r) => q(`M${cx - r} ${cy + r * 1.7} V${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy} V${cy + r * 1.7} Z`, c.win, c.line, 2);
  const tower = (cx, w, h, rh) => q(`M${cx - w / 2} 0 V${-h} H${cx + w / 2} V0 Z`, c.wall, c.line, 3) + fl(`M${cx + w * 0.16} 0 V${-h} H${cx + w / 2 - 1.5} V0 Z`, c.shade, 0.8) + roof(cx, -h, w, rh) + win(cx, -h * 0.66, w * 0.15);
  return at(x, y, s, tower(-150, 46, 130, 74) + tower(150, 46, 130, 74) + q('M-150 0 V-88 H150 V0 Z', c.wall, c.line, 3) + fl('M-148 -10 H148 V0 H-148 Z', c.shade, 0.7)
    + tower(-88, 54, 190, 96) + tower(88, 54, 190, 96) + tower(0, 78, 236, 128) + win(-46, -52, 9) + win(46, -52, 9) + q('M-23 0 V-34 A23 23 0 0 1 23 -34 V0 Z', c.door || c.line, c.line, 3));
}
const hillside = (y, amp, f, line) => q(`M-10 ${y} C150 ${y - amp} 300 ${y - amp * 0.2} 480 ${y - amp * 0.7} C660 ${y - amp * 1.2} 820 ${y - amp * 0.1} 1010 ${y - amp * 0.8} V710 H-10 Z`, f, line, 3);
const twinkles = (n, c, seed = 1) => list(n, (i) => { const x = (i * 197 * seed + 60) % 1000, y = 40 + ((i * 127 * seed) % 380); return mo(i % 3 ? M.spark : M.star, x, y, i % 3 ? 7 : 6, c, 0, 0, 0.55 + (i % 3) * 0.2); }).join('');
const cloud = (x, y, s, c, o = 0.9) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}" opacity="${o}"><ellipse cx="0" cy="0" rx="86" ry="20"/><circle cx="-30" cy="-16" r="28"/><circle cx="14" cy="-26" r="36"/><circle cx="50" cy="-10" r="22"/></g>`;
const pine = (x, y, s, c) => at(x, y, s, p('M-9 0 V-34 H9 V0 Z', '#8a5a3c') + [[0, 74, 64], [-40, 60, 56], [-76, 44, 50]].map(([dy, w, h]) => p(`M${-w} ${dy - 24} Q0 ${dy - 10} ${w} ${dy - 24} L0 ${dy - 24 - h} Z`, c.m) + p(`M${-w * 0.5} ${dy - 24 - h * 0.5} L0 ${dy - 24 - h} L${w * 0.5} ${dy - 24 - h * 0.5} Q${w * 0.3} ${dy - 28 - h * 0.3} ${w * 0.18} ${dy - 24 - h * 0.44} Q0 ${dy - 18 - h * 0.3} ${-w * 0.18} ${dy - 24 - h * 0.44} Q${-w * 0.32} ${dy - 28 - h * 0.3} ${-w * 0.5} ${dy - 24 - h * 0.5} Z`, '#fff', 2.4)).join(''));
const crystal = (x, y, w, h, c, r = 0) => at(x, y, 1, p(`M${-w} 0 L${-w * 0.9} ${-h * 0.7} L0 ${-h} L${w * 0.9} ${-h * 0.7} L${w} 0 Z`, c.m) + fl(`M${w * 0.1} -2 V${-h * 0.62} L${w * 0.84} ${-h * 0.68} L${w * 0.9} -2 Z`, c.d, 0.4) + ln(`M${-w * 0.9} ${-h * 0.7} L${w * 0.1} ${-h * 0.62} L${w * 0.9} ${-h * 0.7} M${w * 0.1} ${-h * 0.62} V-2 M${w * 0.1} ${-h * 0.62} L0 ${-h}`, INK, 2, 0.55) + ln(`M${-w * 0.55} ${-h * 0.56} V${-h * 0.2}`, '#fff', 4, 0.8), r);
const rose = (x, y, r, c) => puff(list(6, (i) => [x + Math.cos((i * Math.PI) / 3) * r * 0.55, y + Math.sin((i * Math.PI) / 3) * r * 0.55, r * 0.55]), c.m, 2.4) + ci(x, y, r * 0.5, c.m) + ln(`M${n1(x - r * 0.3)} ${n1(y)} a${n1(r * 0.3)} ${n1(r * 0.3)} 0 1 1 ${n1(r * 0.5)} ${n1(r * 0.24)} M${n1(x + r * 0.42)} ${n1(y - r * 0.1)} a${n1(r * 0.5)} ${n1(r * 0.5)} 0 0 1 ${n1(-r * 0.7)} ${n1(r * 0.44)}`, c.d, r * 0.16);
const lolly = (x, y, r, h, c, k = 0) => ln(`M${x} ${y} V${y - h}`, INK, 13) + ln(`M${x} ${y} V${y - h}`, '#fff', 7) + ci(x, y - h - r * 0.7, r, c.m, 3.4) + ln(`M${n1(x + r * 0.1)} ${n1(y - h - r * 0.7)} c${n1(-r * 0.3)} ${n1(-r * 0.4)} ${n1(r * 0.6)} ${n1(-r * 0.5)} ${n1(r * 0.5)} ${n1(r * 0.12)} c${n1(-r * 0.1)} ${n1(r * 0.66)} ${n1(-r * 1.25)} ${n1(r * 0.5)} ${n1(-r * 1.2)} ${n1(-r * 0.2)} c${n1(r * 0.06)} ${n1(-r * 0.6)} ${n1(r * 0.8)} ${n1(-r * 0.9)} ${n1(r * 1.1)} ${n1(-r * 0.6)}`, k ? c.l : '#fff', r * 0.17);
const mushroom = (x, y, s, c) => at(x, y, s, p('M-13 0 C-10 -18 -10 -30 -12 -40 H12 C10 -30 10 -18 13 0 Z', '#fff6e6') + p('M-40 -36 C-40 -72 40 -72 40 -36 C24 -28 -24 -28 -40 -36 Z', c.m) + ci(-16, -50, 6, '#fff') + ci(10, -56, 7, '#fff') + ci(25, -43, 4.4, '#fff'));
const weed = (x, y, h, c, k = 1) => { const d = `M${x} ${y} C${x - 20 * k} ${y - h * 0.25} ${x + 22 * k} ${y - h * 0.5} ${x} ${y - h * 0.74} C${x - 10 * k} ${y - h * 0.86} ${x + 4 * k} ${y - h * 0.94} ${x + 8 * k} ${y - h}`; return ln(d, INK, 20) + ln(d, c.m, 13) + ln(d, c.l, 3, 0.8); };
const coral = (x, y, s, c) => { const d = 'M0 0 V-46 M0 -30 C-26 -34 -34 -50 -32 -76 M-31 -56 C-46 -58 -52 -68 -52 -82 M0 -46 C2 -66 -10 -78 -8 -104 M0 -40 C24 -44 32 -58 32 -88 M31 -66 C46 -66 54 -76 54 -92'; return at(x, y, s, ln(d, INK, 22) + ln(d, c.m, 15) + ln(d, c.l, 3, 0.7)); };

// The ballroom of the school's castle: one great hall, lit another way for each ball. o: the colors (wall,
// shade, line, frame, drape, drapeD, lamp), what is outside its windows, what stands by its columns.
const arch = (cx, w, top, foot) => `M${cx - w / 2} ${foot} V${top + w / 2} A${w / 2} ${w / 2} 0 0 1 ${cx + w / 2} ${top + w / 2} V${foot} Z`;
const WINDOWS = [[40, 130, 250], [250, 150, 210], [500, 214, 120], [750, 150, 210], [960, 130, 250]];
const lamp = (x, y, s, o) => at(x, y, s, ln('M0 -220 V-52', o.line, 4) + ci(0, 0, 74, o.lamp, 0, 0.32) + ln('M-58 -14 C-52 20 -18 26 0 26 C18 26 52 20 58 -14 M-30 -20 C-28 6 -12 12 0 12 C12 12 28 6 30 -20 M0 -54 V30', o.line, 11) + ln('M-58 -14 C-52 20 -18 26 0 26 C18 26 52 20 58 -14 M-30 -20 C-28 6 -12 12 0 12 C12 12 28 6 30 -20 M0 -54 V30', o.frame, 6)
  + [[-58, -14], [-30, -20], [0, -58], [30, -20], [58, -14]].map(([a, b]) => q(`M${a - 5} ${b} V${b - 18} H${a + 5} V${b} Z`, '#fffaf0', o.line, 2) + ci(a, b - 27, 13, o.lamp, 0, 0.7) + `<path d="${M.flame}" transform="translate(${a} ${b - 27}) scale(.85)" fill="#ffb84d"/>`).join('') + [-44, -22, 0, 22, 44].map((a) => mo(M.gem, a, 40 - Math.abs(a) * 0.34, 7, '#fff', 1.4)).join(''));
const hall = (o) => ({
  sky: o.sky, ground: o.ground, groundD: o.groundD, carpet: o.carpet, trim: o.trim, floor: o.floor, bit: o.bit,
  far: () => `${o.outside}
    <path fill-rule="evenodd" fill="${o.wall}" d="M-20 -20 H1020 V720 H-20 Z ${WINDOWS.map(([cx, w, top]) => arch(cx, w, top, 560)).join(' ')}"/>
    ${fl('M-20 596 H1020 V720 H-20 Z', o.shade)}${list(13, (i) => q(`M${i * 84 - 30} 616 h64 v66 h-64 Z`, o.wall, o.line, 2.4)).join('')}${q('M-20 580 H1020 V598 H-20 Z', o.frame, o.line, 3)}
    ${WINDOWS.map(([cx, w, top]) => ln(arch(cx, w, top, 560), o.line, 17) + ln(`M${cx} ${top} V560 M${cx - w / 2} ${top + w / 2 + 40} H${cx + w / 2}`, o.line, 10) + ln(`M${cx} ${top} V560 M${cx - w / 2} ${top + w / 2 + 40} H${cx + w / 2}`, o.frame, 5) + ln(arch(cx, w, top, 560), o.frame, 10)).join('')}
    ${[144, 366, 634, 856].map((x) => q(`M${x - 17} 580 V150 H${x + 17} V580 Z`, o.pillar, o.line, 3) + ln(`M${x - 6} 562 V170 M${x + 6} 562 V170`, o.shade, 4) + q(`M${x - 27} 150 V128 H${x + 27} V150 Z M${x - 25} 580 V562 H${x + 25} V580 Z`, o.frame, o.line, 3)).join('')}
    ${list(9, (i) => q(`M${i * 125 - 62} -20 V34 C${i * 125 - 40} 92 ${i * 125 + 40} 92 ${i * 125 + 62} 34 V-20 Z`, o.drape, o.line, 3) + ln(`M${i * 125 - 60} 38 C${i * 125 - 40} 90 ${i * 125 + 40} 90 ${i * 125 + 60} 38`, o.frame, 5) + ln(`M${i * 125 - 34} 0 C${i * 125 - 22} 40 ${i * 125 + 22} 40 ${i * 125 + 34} 0`, o.drapeD, 3)).join('')}
    ${lamp(500, 208, 1.12, o)}${lamp(258, 176, 0.8, o)}${lamp(742, 176, 0.8, o)}${o.more || ''}`,
  side: () => p('M-14 -20 H84 C92 60 78 150 44 236 C34 270 28 330 26 384 H-14 Z', o.drape) + ln('M14 -10 C22 90 14 190 4 300 M46 -10 C52 70 44 150 22 230', o.drapeD, 4) + p('M-10 226 C10 246 34 246 52 226 L56 244 C36 266 8 266 -10 246 Z', o.frame)
    + p('M94 404 V96 H166 V404 Z', o.pillar) + ln('M112 384 V112 M130 384 V112 M148 384 V112', o.shade, 5) + p('M80 98 V70 H180 V98 Z', o.frame) + p('M80 420 V392 H180 V420 Z', o.frame) + ci(130, 34, 50, o.lamp, 0, 0.4) + ln('M96 40 C98 66 118 62 130 62 C142 62 162 66 164 40 M130 72 V28', INK, 11) + ln('M96 40 C98 66 118 62 130 62 C142 62 162 66 164 40 M130 72 V28', o.frame, 5.4)
    + [[96, 40], [130, 28], [164, 40]].map(([x, y]) => p(`M${x - 6} ${y} V${y - 22} H${x + 6} V${y} Z`, '#fffaf0', 2.6) + mo(M.flame, x, y - 32, 10, '#ffb84d', 2)).join('') + o.by(),
});
const pot = (c) => p('M36 372 H104 L96 420 H44 Z', c.m) + p('M30 360 H110 V376 H30 Z', c.l) + ci(58, 398, 4, '#fff') + ci(80, 398, 4, '#fff');

export const SHOWS = {
  winter: {
    sky: ['#2b3a86', '#6f7fd6', '#c9d8ff'], ground: '#e9f3ff', groundD: '#c6daf6', carpet: '#7db4f5', trim: '#ffffff',
    far: () => `${twinkles(20, '#fff')}${ln('M-20 250 C200 130 420 330 640 190 C800 100 920 210 1020 150', '#8ff0d8', 60, 0.2)}${ln('M-20 320 C240 220 460 380 700 260 C840 200 940 280 1020 240', '#d6a6ff', 46, 0.24)}${hillside(610, 110, '#aebfee', '#93a6df')}${castle(500, 640, 1.06, { wall: '#eaf4ff', shade: '#bcd5f8', roof: '#9ccbff', win: '#fff2b0', line: '#6f8fd0', door: '#7fa3e0' }, 'ice')}${hillside(690, 60, '#f7fbff', '#b9cdee')}`,
    side: () => pine(104, 404, 1.42, { m: '#5fb4a2' }) + crystal(52, 408, 24, 104, FAM.blue, -8) + crystal(92, 412, 18, 66, FAM.blue, 6) + crystal(168, 410, 20, 84, { m: '#dff0ff', d: '#7fb2ea' }, 8),
    bit: (i) => flake(20, 20, 15, i % 2 ? '#fff' : '#d8ecff', 3),
  },
  forest: {
    sky: ['#8fdcc0', '#cdf3cf', '#fff6cf'], ground: '#a9df8d', groundD: '#83c56d', carpet: '#ffb3cf', trim: '#fff3f8',
    far: () => `${ci(500, 330, 130, '#fff9dc', 0, 0.8)}${hillside(600, 90, '#b9e6b0', '#93cc8c')}${[[150, 560, 1.1, '#8ed39a'], [860, 566, 1.16, '#8ed39a'], [300, 600, 1.3, '#74c485'], [712, 604, 1.36, '#74c485']].map(([x, y, s, c]) => at(x, y, s, q('M-14 20 C-8 -40 -10 -90 -16 -120 H16 C10 -90 8 -40 14 20 Z', '#b88a62', '#8c6543', 3) + [[-46, -130, 46], [46, -134, 48], [0, -172, 56], [0, -120, 50]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r + 3}" fill="#5aa66c"/>`).join('') + [[-46, -130, 46], [46, -134, 48], [0, -172, 56], [0, -120, 50]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="${c}"/>`).join(''))).join('')}
      ${at(500, 650, 2.2, q('M-34 0 C-28 -34 -28 -52 -32 -70 H32 C28 -52 28 -34 34 0 Z', '#fff3df', '#b98f63', 2) + q('M-78 -62 C-78 -136 78 -136 78 -62 C46 -48 -46 -48 -78 -62 Z', '#ff8fa8', '#c75a78', 2) + ci(-34, -92, 11, '#fff') + ci(16, -106, 13, '#fff') + ci(50, -80, 8, '#fff') + ci(-8, -74, 7, '#fff') + q('M-13 0 V-24 A13 13 0 0 1 13 -24 V0 Z', '#c48a5c', '#8c6543', 2) + ci(8, -14, 1.8, GOLD) + q('M18 -40 a8 8 0 1 0 0.1 0 Z', '#ffe79a', '#b98f63', 2))}
      ${ln('M90 300 C260 380 400 390 500 372 C620 390 760 380 910 300', '#8c6543', 3)}${list(11, (i) => { const t = i / 10, x = 90 + 820 * t, y = 302 + Math.sin(t * Math.PI) * 78; return q(`M${n1(x - 17)} ${n1(y)} h34 l-17 34 Z`, ['#ff9fc1', '#ffe28a', '#9adfd4', '#c9a8f5'][i % 4], '#8c6543', 2); }).join('')}${hillside(690, 40, '#9ed98a', '#7cbf6b')}`,
    side: () => p('M54 420 C70 330 62 210 40 90 C24 40 60 20 86 44 C104 20 140 30 134 70 C116 180 122 320 148 420 Z', '#a97b55') + ln('M84 390 C92 300 84 200 74 110 M112 380 C108 290 108 210 114 120', '#83593a', 4) + puff([[36, 64, 46], [96, 34, 54], [152, 66, 46], [94, 82, 46]], '#6fc77d') + flower(44, 58, 15, '#fff') + flower(112, 30, 17, '#ffb3cf') + flower(150, 78, 14, '#fff3b0', '#ff9d47') + mushroom(44, 414, 0.86, FAM.red) + mushroom(166, 416, 1.06, FAM.purple),
    bit: (i) => mo(M.leaf, 20, 20, 13, ['#63cf7a', '#ffb3cf', '#c6f2cd'][i % 3], 2.4, i * 50),
  },
  tea: {
    sky: ['#ffb9c9', '#ffdcd6', '#fff3df'], ground: '#b7e09b', groundD: '#93c97a', carpet: '#f25f7c', trim: '#ffe28a',
    far: () => `${cloud(240, 330, 1.2, '#fff')}${cloud(780, 280, 1.4, '#fff')}${castle(500, 580, 0.92, { wall: '#fff3ec', shade: '#f3d2cb', roof: '#ee7f96', win: '#ffe79a', line: '#c98a92' })}${hillside(620, 70, '#bfe5a8', '#98c983')}
      ${q('M-10 700 V590 H1010 V700 Z', '#7fc27a', '#5a9c5c', 3)}${list(24, (i) => `<circle cx="${i * 44}" cy="${590 + (i % 2) * 5}" r="27" fill="#7fc27a" stroke="#5a9c5c" stroke-width="3"/>`).join('')}<rect x="-10" y="596" width="1020" height="110" fill="#7fc27a"/>${list(22, (i) => rose(30 + i * 45, 612 + ((i * 37) % 66), 12, i % 3 ? FAM.red : FAM.pink)).join('')}
      ${ln('M392 700 V500 C392 380 608 380 608 500 V700', '#5a9c5c', 44)}${ln('M392 700 V500 C392 380 608 380 608 500 V700', '#8bcf83', 36)}${[[392, 640], [388, 570], [396, 500], [424, 446], [470, 414], [526, 412], [576, 444], [604, 500], [612, 570], [608, 640]].map(([x, y], i) => rose(x, y, 17, i % 2 ? FAM.red : FAM.pink)).join('')}`,
    side: () => p('M72 418 L62 336 H158 L148 418 Z', '#fff6ec') + p('M52 316 H168 V340 H52 Z', '#ffd6c2') + ln('M110 318 V230', INK, 16) + ln('M110 318 V230', '#a97b55', 9) + puff([[110, 264, 44], [82, 252, 30], [138, 252, 30]], '#6fbf72') + ln('M110 212 V150', INK, 15) + ln('M110 212 V150', '#a97b55', 8) + puff([[110, 130, 52], [74, 124, 32], [146, 124, 32], [110, 86, 38]], '#6fbf72') + rose(88, 96, 13, FAM.red) + rose(136, 108, 14, FAM.pink) + rose(104, 142, 15, FAM.red) + rose(74, 134, 11, FAM.pink) + rose(140, 146, 11, FAM.red) + rose(92, 260, 12, FAM.pink) + rose(130, 268, 13, FAM.red) + mo(M.heart, 110, 378, 14, FAM.red.m, 2.6),
    bit: (i) => mo(M.petal, 20, 20, 12, i % 2 ? '#ff9fb4' : '#fff', 2.2, i * 47),
  },
  stars: {
    sky: ['#1d1b52', '#3d3789', '#8a6fd1'], ground: '#5a4aa3', groundD: '#43378a', carpet: '#ffd873', trim: '#fff6d6',
    far: () => `${twinkles(34, '#fff3b8')}${ci(500, 410, 176, '#fff6d0', 0, 0.16)}${ci(500, 410, 142, '#ffe9a3')}${ci(456, 372, 24, '#f6d47c', 0, 0.8)}${ci(546, 452, 32, '#f6d47c', 0, 0.8)}${ci(560, 354, 14, '#f6d47c', 0, 0.8)}${ci(440, 456, 13, '#f6d47c', 0, 0.8)}
      ${[[250, 130, 26], [360, 60, 18], [660, 70, 20], [764, 150, 28], [150, 220, 18], [866, 240, 20]].map(([x, l, r]) => ln(`M${x} -10 V${l + 200}`, '#b9a8ee', 2.4) + `<path d="${M.star}" transform="translate(${x} ${l + 200 + r * 0.8}) scale(${r / 10})" fill="#ffd873" stroke="#8a62c9" stroke-width="${n1(28 / r)}" stroke-linejoin="round"/>`).join('')}
      ${cloud(180, 600, 2, '#a796e8', 0.75)}${cloud(850, 610, 2.1, '#a796e8', 0.75)}${cloud(500, 660, 2.4, '#c3b4f5', 0.9)}${cloud(40, 690, 2, '#d8cdfb')}${cloud(980, 690, 2.2, '#d8cdfb')}${cloud(330, 712, 1.8, '#d8cdfb')}${cloud(690, 712, 1.9, '#d8cdfb')}`,
    side: () => p('M66 410 L78 176 H142 L154 410 Z', '#e9e2ff') + ln('M94 392 L98 190 M126 392 L122 190', '#b9a8ee', 5) + p('M58 154 H162 V180 H58 Z', '#ffd873') + p('M50 402 H170 V420 H50 Z', '#ffd873') + ci(110, 98, 66, '#fff6d0', 0, 0.35) + mo(M.star, 110, 100, 52, '#ffd873', 4) + mo(M.star, 110, 100, 30, '#fff2b8') + mo(M.moon, 110, 286, 20, '#a97df2', 2.6, -20),
    bit: (i) => mo(i % 2 ? M.star : M.spark, 20, 20, i % 2 ? 12 : 14, i % 3 ? '#ffe28a' : '#fff', i % 2 ? 2.2 : 0),
  },
  mermaid: {
    sky: ['#2a9fd0', '#4fc9d6', '#b6f3e6'], ground: '#ffe3b3', groundD: '#efc888', carpet: '#ff9fc1', trim: '#fff6fb',
    far: () => `${[[180, 60], [400, 90], [620, 80], [830, 60]].map(([x, w]) => fl(`M${x} -10 h${w} l${w * 0.9} 720 h${-w * 2.2} Z`, '#fff', 0.16)).join('')}
      ${q('M250 700 C250 470 330 360 500 360 C670 360 750 470 750 700 H640 C640 540 590 470 500 470 C410 470 360 540 360 700 Z', '#8fb7d6', '#5c8fb8', 3)}${[[300, 560, 20], [344, 436, 16], [660, 420, 18], [704, 566, 22], [500, 408, 22]].map(([x, y, r], i) => shell(x, y, r, [FAM.pink, FAM.yellow, FAM.purple][i % 3], 2.6)).join('')}
      ${hillside(690, 60, '#8fd6cf', '#5fb3b3')}${[[120, 420, 1, '#ffb35c'], [820, 350, -1, '#ff8fb8'], [880, 480, -0.8, '#ffe28a'], [190, 330, 0.7, '#a97df2']].map(([x, y, k, c]) => `<g transform="translate(${x} ${y}) scale(${k} ${Math.abs(k)})">${q('M-34 0 C-14 -26 22 -22 38 0 C22 22 -14 26 -34 0 L-58 -18 V18 Z', c, '#3f7da0', 3)}${ci(20, -5, 4, '#23446b')}${ln('M0 -14 C6 -4 6 6 0 14', '#fff', 3, 0.8)}</g>`).join('')}`,
    side: () => weed(56, 416, 300, FAM.green) + weed(170, 418, 220, FAM.teal, -1) + coral(112, 414, 1.7, FAM.pink) + coral(182, 416, 0.9, FAM.orange) + shell(46, 394, 24, FAM.purple, 3) + mo(M.star, 150, 400, 17, '#ffb35c', 3, 14),
    bit: () => bubble(20, 20, 14, FAM.teal, 2.6),
  },
  candy: {
    sky: ['#ffc2dd', '#ffe0ee', '#fff6d9'], ground: '#ffd9ea', groundD: '#f9b9d6', carpet: '#fff', trim: '#ff8fb8',
    far: () => `${cloud(210, 300, 1.4, '#fff')}${cloud(800, 260, 1.5, '#fff')}${castle(500, 610, 1.08, { wall: '#fff1d6', shade: '#f6d3a4', roof: '#ff9fc8', win: '#9adfd4', line: '#c67f98', door: '#a9714b' }, 'swirl')}${[[120, 690, 120, '#b9efd9'], [330, 700, 90, '#ffe28a'], [690, 700, 96, '#d9c2ff'], [890, 690, 124, '#ffb3cf']].map(([x, y, r, c]) => q(`M${x - r} ${y + 10} C${x - r} ${y - r * 1.2} ${x + r} ${y - r * 1.2} ${x + r} ${y + 10} Z`, c, '#d58fae', 3) + list(7, (i) => ci(x - r * 0.6 + ((i * 53) % (r * 1.2)), y - 12 - ((i * 31) % (r * 0.6)), 4, '#fff', 0, 0.85)).join('')).join('')}`,
    side: () => lolly(72, 416, 54, 210, FAM.pink) + lolly(158, 418, 40, 130, FAM.teal) + ln('M112 416 V214 C112 168 176 168 176 214', INK, 26) + ln('M112 416 V214 C112 168 176 168 176 214', '#fff', 19) + ln('M112 400 V214 C112 168 176 168 176 214', '#f04d60', 19).replace('/>', ' stroke-dasharray="15 17"/>').replace('stroke-linecap="round"', '') + candy(44, 398, 24, FAM.purple, 3, -14) + candy(172, 398, 22, FAM.yellow, 3, 16),
    bit: (i) => candy(20, 20, 16, [FAM.pink, FAM.yellow, FAM.teal, FAM.purple][i % 4], 2.4, i * 40),
  },
  dragon: {
    sky: ['#5b1f4a', '#c2453f', '#ffb45c'], ground: '#8a4a44', groundD: '#6a3438', carpet: '#d92f3f', trim: '#ffd445',
    far: () => `${ci(500, 470, 170, '#ffe08a', 0, 0.55)}${q('M560 700 L700 372 L742 392 L790 368 L960 700 Z', '#7a3344', '#5a2336', 3)}${q('M700 372 L742 392 L790 368 L806 400 C780 420 770 398 752 430 C738 452 722 410 688 402 Z', '#ff8a3c', '#5a2336', 3)}${ln('M744 420 C738 470 760 500 748 560 M716 408 C708 440 716 460 706 486', '#ff8a3c', 11)}${[[744, 320, 40], [776, 280, 30], [730, 250, 24]].map(([x, y, r]) => ci(x, y, r, '#a5646c', 0, 0.6)).join('')}
      ${hillside(660, 60, '#6d2d40', '#541f33')}${castle(360, 660, 1, { wall: '#a0607a', shade: '#7b435e', roof: '#5d2c4a', win: '#ffd76a', line: '#43203a', flag: '#ff7a4a' }, 'stone')}
      ${[[250, 270, 1], [620, 210, -0.8], [840, 220, 0.6]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k} ${Math.abs(k)})" d="M-70 6 C-50 -10 -34 -12 -20 -8 C-30 -46 -6 -66 20 -70 C12 -50 22 -32 26 -12 C44 -18 58 -16 70 -26 C74 -34 86 -32 88 -22 L76 -14 C64 -2 44 8 20 8 C-6 10 -30 4 -70 6 Z" fill="#43203a"/>`).join('')}`,
    side: () => p('M62 420 L74 196 H146 L158 420 Z', '#b98a86') + ln('M70 262 H150 M68 330 H154 M100 196 V262 M122 262 V330 M96 330 V404', '#8a5a5c', 4) + p('M50 170 H170 L158 200 H62 Z', '#6d4a55') + ci(110, 112, 78, '#ffd98a', 0, 0.35) + p('M64 170 C46 130 74 110 78 74 C98 92 100 60 112 22 C140 60 132 84 150 82 C176 116 166 150 156 170 Z', '#ff7a3c', 3.4) + p('M86 170 C78 142 96 132 102 104 C116 124 134 116 134 142 C138 156 134 164 130 170 Z', '#ffd445', 0) + mo(M.gem, 110, 300, 15, FAM.red.m, 3),
    bit: (i) => mo(M.flame, 20, 20, 13, i % 2 ? '#ffb45c' : '#ff6b4a', 2.2),
  },
  magic: {
    sky: ['#2c2058', '#6a4bab', '#d79bd8'], ground: '#7c8f6a', groundD: '#5f7354', carpet: '#8a4fd3', trim: '#ffd873',
    far: () => `${twinkles(26, '#fff3c4', 3)}${ci(760, 300, 62, '#fff2c0')}${ci(782, 284, 54, '#8d68bd', 0, 0.45)}${hillside(610, 100, '#5e4a92', '#4a3879')}${castle(470, 640, 1.16, { wall: '#c9b2e6', shade: '#9f86c8', roof: '#4c5a9e', win: '#ffe28a', line: '#4b3a7c', flag: '#7ee0a1', door: '#6b4a3a' })}
      ${[[250, 380], [330, 330], [640, 350], [710, 410], [160, 440], [860, 450]].map(([x, y]) => ci(x, y - 34, 24, '#ffe9a3', 0, 0.4) + q(`M${x - 6} ${y} V${y - 26} H${x + 6} V${y} Z`, '#fff8ea', '#9f86c8', 2) + `<path d="${M.flame}" transform="translate(${x} ${y - 37}) scale(.9)" fill="#ffb84d"/>`).join('')}${hillside(690, 40, '#6f8f66', '#557250')}`,
    side: () => p('M40 418 V374 H180 V418 Z', '#8a4fd3') + ln('M56 384 H164', '#cdaaf5', 5) + p('M54 374 V334 H170 V374 Z', '#43a06a') + ln('M70 344 V366 M80 344 V366', '#ffd873', 5) + p('M46 334 V300 H160 V334 Z', '#d95a6a') + ln('M60 310 H146', '#ffc2c8', 5) + p('M82 300 C84 270 74 256 62 240 C58 212 82 196 110 196 C138 196 162 212 158 240 C146 256 136 270 138 300 Z', '#dff6ff') + fl('M66 236 C82 226 96 246 112 236 C128 228 142 240 154 234 C150 256 136 266 135 296 H85 C84 268 74 256 66 236 Z', '#7ee0a1') + bubble(96, 262, 7, FAM.green, 2) + bubble(118, 252, 5, FAM.green, 2) + p('M88 196 V176 H132 V196 Z', '#c99a6a') + puff([[110, 150, 17], [92, 126, 13], [122, 112, 11], [106, 92, 8]], '#c9f7d6', 2.6) + mo(M.spark, 156, 120, 13, GOLD, 2) + mo(M.spark, 62, 156, 10, '#fff', 2),
    bit: (i) => mo(M.spark, 20, 20, i % 2 ? 15 : 11, ['#ffe28a', '#c9f7d6', '#e6ccff'][i % 3], 0),
  },
  pop: {
    sky: ['#1b1140', '#4a1d74', '#c13d94'], ground: '#2d1a55', groundD: '#1f1140', carpet: '#ff7ac0', trim: '#7ff0ff',
    far: () => `${[[120, 26, '#ff7ac0'], [330, 12, '#7ff0ff'], [670, -12, '#ffe28a'], [880, -26, '#c39bff']].map(([x, r, c]) => `<path d="M${x - 14} -10 H${x + 14} L${x + 110} 760 H${x - 110} Z" fill="${c}" opacity=".26" transform="rotate(${-r} ${x} 0)"/>`).join('')}
      ${ci(500, 470, 196, '#ffffff', 0, 0.12)}<path d="${M.star}" transform="translate(500 480) scale(17)" fill="#ffd873" stroke="#ff7ac0" stroke-width="1" stroke-linejoin="round"/><path d="${M.star}" transform="translate(500 480) scale(11.6)" fill="#fff2b8"/>
      ${list(26, (i) => { const h = 40 + ((i * 83) % 150), x = i * 39 + 4; return `<rect x="${x}" y="${700 - h}" width="27" height="${h}" rx="6" fill="${['#ff7ac0', '#c39bff', '#7ff0ff', '#ffe28a'][i % 4]}" opacity=".75"/>`; }).join('')}${list(22, (i) => ci(24 + i * 46, 268 + Math.sin(i * 0.72) * 10, 9, i % 2 ? '#fff3c4' : '#ffb8de', 0, 0.95)).join('')}`,
    side: () => p('M34 240 H186 V418 H34 Z', '#4a3a78') + ci(110, 338, 56, '#2b2150', 3.4) + ci(110, 338, 36, '#6d5aa8', 2.6) + ci(110, 338, 14, '#ff7ac0', 2.6) + p('M46 116 H174 V240 H46 Z', '#5a4890') + ci(82, 178, 27, '#2b2150', 3) + ci(82, 178, 12, '#7ff0ff', 2.4) + ci(140, 178, 27, '#2b2150', 3) + ci(140, 178, 12, '#ffe28a', 2.4) + p('M78 116 L70 70 L150 58 L148 116 Z', '#3b2d66') + el(110, 64, 40, 13, '#ffe9a3', 3, -8) + note(44, 74, 22, '#ff9fd2', 1) + note(182, 36, 18, '#7ff0ff', 1),
    bit: (i) => note(20, 20, 15, ['#ffd873', '#7ff0ff', '#ff9fd2'][i % 3], 0.8),
  },
  gold: hall({
    sky: ['#3b3f86', '#8d6bb5', '#ffb98a'], ground: '#ffe9b8', groundD: '#f0cc82', floor: '#fff7df', carpet: '#e8564f', trim: '#ffd445',
    wall: '#fff1cf', shade: '#f6dda0', pillar: '#fffaf0', line: '#b98a3a', frame: '#ffd45c', drape: '#e8564f', drapeD: '#b53a3a', lamp: '#fff3b0',
    outside: twinkles(26, '#fff6cf') + hillside(560, 60, '#6d5aa0', '#574786'), bit: (i) => mo(i % 2 ? M.spark : M.star, 20, 20, i % 2 ? 15 : 11, i % 3 ? '#ffd445' : '#fff', i % 2 ? 1.6 : 2.2),
    by: () => pot(FAM.red) + puff([[48, 336, 22], [92, 336, 22], [70, 318, 26]], '#6fbf72') + rose(46, 326, 13, FAM.yellow) + rose(72, 306, 15, FAM.white) + rose(96, 326, 13, FAM.yellow) + rose(70, 340, 13, FAM.orange),
  }),
  moon: hall({
    sky: ['#141a4c', '#2b3a86', '#6b7fd0'], ground: '#8fa3e6', groundD: '#6f85d0', floor: '#b4c4f7', carpet: '#5a4bb8', trim: '#e6ecff',
    wall: '#4a56a8', shade: '#3a4591', pillar: '#c9d4f8', line: '#262f6b', frame: '#dfe6fb', drape: '#5a4bb8', drapeD: '#43378f', lamp: '#cfe0ff',
    outside: `${twinkles(34, '#fff')}${ci(500, 300, 92, '#fff', 0, 0.18)}${ci(500, 300, 70, '#fff6d6')}${ci(478, 282, 12, '#efe0ae')}${ci(520, 320, 16, '#efe0ae')}${ci(526, 276, 7, '#efe0ae')}${cloud(250, 440, 0.8, '#8a9ae0', 0.8)}${cloud(742, 400, 0.9, '#8a9ae0', 0.8)}`, bit: (i) => mo(i % 2 ? M.star : M.spark, 20, 20, i % 2 ? 12 : 14, i % 3 ? '#fff' : '#ffe28a', i % 2 ? 2.2 : 0),
    by: () => pot(FAM.blue) + puff([[48, 336, 22], [92, 336, 22], [70, 318, 26]], '#4f8f9c') + flower(48, 326, 15, '#fff', GOLD) + flower(74, 304, 17, '#cce7ff', GOLD) + flower(96, 328, 14, '#fff', GOLD) + flower(70, 338, 13, '#e1d1ff', GOLD),
  }),
  rose: hall({
    sky: ['#7a4a9c', '#e77fa8', '#ffd2b8'], ground: '#ffd3de', groundD: '#f3b0c4', floor: '#fff0f4', carpet: '#d8395f', trim: '#ffe28a',
    wall: '#ffdfe8', shade: '#f9bfd0', pillar: '#fff6f8', line: '#b85a7c', frame: '#ffe08a', drape: '#e64a72', drapeD: '#b02a52', lamp: '#fff0c9',
    outside: ci(500, 330, 60, '#fff2c0') + cloud(262, 380, 0.8, '#fff', 0.7) + cloud(748, 350, 0.9, '#fff', 0.7) + hillside(560, 50, '#c86a96', '#a34f7a'), bit: (i) => mo(M.petal, 20, 20, 12, i % 2 ? '#ff6f91' : '#ffd6e5', 2.2, i * 47),
    more: [144, 366, 634, 856].map((x) => list(7, (i) => rose(x + Math.sin(i * 1.5) * 15, 190 + i * 54, 13, i % 2 ? FAM.pink : FAM.red)).join('')).join(''),
    by: () => pot(FAM.pink) + puff([[48, 336, 22], [92, 336, 22], [70, 318, 26]], '#6fbf72') + rose(46, 328, 14, FAM.red) + rose(72, 306, 16, FAM.pink) + rose(97, 326, 14, FAM.red) + rose(70, 342, 13, FAM.pink) + rose(112, 128, 12, FAM.red) + rose(148, 170, 12, FAM.pink) + rose(114, 214, 12, FAM.red) + rose(148, 258, 12, FAM.pink) + rose(114, 302, 12, FAM.red),
  }),
  rainbow: hall({
    sky: ['#6cc3f7', '#aee2ff', '#eafaff'], ground: '#efe6ff', groundD: '#d3c2f5', floor: '#ffffff', carpet: '#a97df2', trim: '#ffe066',
    wall: '#fbf6ff', shade: '#e4d6fb', pillar: '#ffffff', line: '#8a6bd8', frame: '#ffd873', drape: '#a97df2', drapeD: '#7748c6', lamp: '#fff7c9',
    outside: cloud(250, 470, 1, '#fff') + cloud(760, 460, 1.1, '#fff') + kit.rbow.map((c, i) => ln(`M${130 + i * 24} 600 A${370 - i * 24} ${370 - i * 24} 0 0 1 ${870 - i * 24} 600`, c, 25)).join('') + cloud(500, 560, 1.3, '#fff'), bit: (i) => at(20, 20, 1.5, i % 3 === 2 ? ci(0, 0, 6, kit.rbow[i % 6], 1.8) : p('M-4 -7 H4 V7 H-4 Z', kit.rbow[i % 6], 1.8), i * 47),
    more: list(8, (i) => q(`M${66 + i * 124 - 26} 92 h52 l-26 56 Z`, kit.rbow[i % 6], '#8a6bd8', 3)).join(''),
    by: () => pot(FAM.purple) + puff([[48, 336, 22], [92, 336, 22], [70, 318, 26]], '#6fbf72') + flower(46, 328, 15, kit.rbow[0], '#fff') + flower(72, 304, 17, kit.rbow[2], '#fff') + flower(97, 326, 15, kit.rbow[4], '#fff') + flower(70, 340, 13, kit.rbow[1], '#fff'),
  }),
};

// The ground and the carpet, stretched to the scene's width (a straight-sided path takes no harm). floor: a
// ballroom's tiles, every other one in this color, getting bigger as they come nearer.
const TILE_ROWS = [0, 30, 74, 138, 230, 400];
const tiles = (c) => { const x = (k, y) => n1(500 + (k - 7) * (56 + y * 0.42)); return fl(TILE_ROWS.slice(1).map((y1, r) => { const y0 = TILE_ROWS[r]; return list(14, (k) => ((k + r) % 2 ? '' : `M${x(k, y0)} ${y0} H${x(k + 1, y0)} L${x(k + 1, y1)} ${y1} H${x(k, y1)} Z`)).join(' '); }).join(' '), c); };
const groundSVG = (s) => svg(1000, 400, `<rect width="1000" height="400" fill="${s.ground}"/>${s.floor ? tiles(s.floor) : ''}${fl('M0 0 H1000 V26 H0 Z', s.groundD, 0.55)}
  ${fl('M424 0 H576 L884 400 H116 Z', INK, 0.12)}${fl('M430 0 H570 L860 400 H140 Z', s.trim)}${fl('M438 0 H562 L828 400 H172 Z', s.carpet)}${fl('M486 0 H514 L560 400 H440 Z', '#fff', 0.2)}`, 'none');
const BITS = [[6, 10, 1], [20, 24, 0.7], [34, 8, 0.8], [64, 12, 0.7], [80, 26, 0.9], [93, 9, 1], [12, 46, 0.8], [89, 48, 0.8], [27, 40, 0.6], [73, 44, 0.6]];
export const showHTML = (id) => {
  const s = SHOWS[id] || SHOWS.winter, side = svg(220, 420, s.side());
  return `<div class="rws-sky" style="background:linear-gradient(${s.sky.join(',')})">${svg(1000, 700, s.far(), 'xMidYMax slice')}</div><div class="rws-ground">${groundSVG(s)}</div>
    <div class="rws-side l">${side}</div><div class="rws-side r">${side}</div>
    <div class="rws-bits">${BITS.map(([x, y, k], i) => `<i style="left:${x}%;top:${y}%;--k:${k};--i:${i}">${svg(40, 40, s.bit(i))}</i>`).join('')}</div>`;
};
// a small picture of a show's place, for its invitation (the far view alone: its lower part, or a ballroom's middle)
export const showPic = (id) => { const s = SHOWS[id] || SHOWS.winter; return `<span class="rw-pic" style="background:linear-gradient(${s.sky.join(',')})">${svg(1000, 700, s.far(), s.floor ? 'xMidYMid slice' : 'xMidYMax slice')}</span>`; };
