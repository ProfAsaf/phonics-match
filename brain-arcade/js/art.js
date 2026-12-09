// The scenery the games are played in, drawn as SVG in the outlined style of the monster, the egg,
// the alien and the rocket: dark outlines, flat fills, a little shading, and paler, thinner lines the
// farther away a thing is. Each game's scene markup puts these behind its own elements, and
// css/art.css places and colours them (Balloon Pop's bubble themes recolour the same landscape
// through CSS variables, so switching themes needs no redraw).
// Also here: the home tiles' pictures, the family garden and the sticker book's slots.
import { rocketSVG, planetSVG, ROCKET_SVG } from './space-art.js';
import { GARDEN, gardenCount, gardenNext, gardenSpot } from './family.js';
import { esc } from './ui.js';

const INK = '#2b2d42';
const TAU = Math.PI * 2;
let uid = 0;
const r1 = (n) => Math.round(n * 10) / 10;

// A smooth line through points (Catmull-Rom as cubic Béziers).
function smooth(pts) {
  let d = `M ${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += ` C ${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d;
}
// A ridge across a 1000-wide box (fn gives its height at 0..1), closed down to the box's foot.
// (a little past both sides, so the outlines' ends stay out of sight)
const ridge = (fn, n = 20) => Array.from({ length: n + 1 }, (_, i) => { const x = -20 + (i * 1040) / n; return [x, fn(x / 1000)]; });
const band = (fn, H = 400, n = 20) => `${smooth(ridge(fn, n))} L 1020 ${H + 10} L -20 ${H + 10} Z`;
// Round shapes merged into one outlined blob: every outline first, then every fill over them.
const blob = (cs, cls, sw = 3, ink = INK) => cs.map(([x, y, r]) => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}" stroke="${ink}" stroke-width="${sw * 2}"/>`).join('') + cs.map(([x, y, r]) => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/>`).join('');
const star5 = (x, y, R, k = 0.45) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? R * k : R; return `${r1(x + r * Math.cos(a))},${r1(y + r * Math.sin(a))}`; }).join(' ');
const shadow = (x, y, rx, ry = rx / 6) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${r1(ry)}" fill="${INK}" opacity=".16"/>`;

// ======================================================================== Balloon Pop: the sky
// A landscape in four layers (far mountains, far hills, hills with trees, a meadow in front), drawn
// in a 1000 x 400 box stretched to the scene's width, so it keeps every layer when the scene gets
// short (answers docked below it). Trees, flowers and bushes are separate pictures standing on the
// ridges, so stretching never squashes them. Each picture carries a version per theme family
// (.v-land trees and flowers, .v-candy lollipops, .v-heart, .v-sea seaweed and shells, .v-space
// crystals and rocks); css/art.css shows the one the scene's th-* class calls for.
const MTN = [[-20, 190], [0, 178], [72, 122], [128, 152], [214, 70], [300, 150], [356, 120], [428, 166], [520, 96], [600, 152], [700, 60], [800, 150], [862, 112], [938, 160], [1000, 132], [1020, 140]];
const FAR = (t) => 206 - 20 * Math.sin(TAU * (t * 1.3 + 0.1)) - 9 * Math.sin(TAU * (t * 3.1 + 0.4));
const MID = (t) => 262 - 24 * Math.sin(TAU * (t * 0.9 + 0.65)) - 8 * Math.sin(TAU * (t * 2.6 + 0.2));
const NEAR = (t) => 334 - 9 * Math.sin(TAU * (t * 0.7 + 0.3)) - 4 * Math.sin(TAU * t * 2.2);
const FRONT = (t) => 374 + 4 * Math.sin(TAU * (t * 1.7 + 0.2));
const up = (y) => r1((400 - y) / 4); // a height in the 400-high box, as % of it from the bottom

function mountains() {
  const d = 'M ' + MTN.map(([x, y]) => `${x} ${y}`).join(' L ') + ' L 1020 410 L -20 410 Z';
  const caps = [];
  MTN.forEach(([x, y], i) => {
    if (!i || i === MTN.length - 1 || y > 125) return;
    const [lx, ly] = MTN[i - 1], [rx, ry] = MTN[i + 1], k = 0.32;
    const a = [x + (lx - x) * k, y + (ly - y) * k], b = [x + (rx - x) * k, y + (ry - y) * k], low = Math.max(a[1], b[1]);
    caps.push(`M ${r1(a[0])} ${r1(a[1])} L ${x} ${y} L ${r1(b[0])} ${r1(b[1])} L ${r1(x + (b[0] - x) * 0.4)} ${r1((y + low) / 2 + 6)} L ${x} ${r1(low - 2)} L ${r1(x + (a[0] - x) * 0.4)} ${r1((y + low) / 2 + 6)} Z`);
  });
  return `<path class="c-mtn o-mtn" d="${d}" vector-effect="non-scaling-stroke"/><path class="c-snow" d="${caps.join(' ')}"/>`;
}

function landSVG() {
  const tufts = Array.from({ length: 26 }, (_, i) => {
    const t = (i + 0.5) / 26 + (((i * 37) % 11) - 5) / 400, x = r1(t * 1000), y = r1(NEAR(t) + 12 + ((i * 53) % 23));
    return `M ${x - 5} ${y} l -3 -9 M ${x} ${y} l 0 -12 M ${x + 5} ${y} l 3 -9`;
  }).join(' ');
  return `<svg class="land" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
    ${mountains()}
    <path class="c-far o-far" vector-effect="non-scaling-stroke" d="${band(FAR)}"/>
    <path class="c-mid o-mid" vector-effect="non-scaling-stroke" d="${band(MID)}"/>
    <path class="c-near o-near" vector-effect="non-scaling-stroke" d="${band(NEAR)}"/>
    <path class="c-near2" d="${band(FRONT)}"/>
    <path class="tuft" vector-effect="non-scaling-stroke" d="${tufts}"/>
  </svg>`;
}

// One tree's worth of versions, standing on (0, 0).
const TREE = `<svg class="pr-svg" viewBox="-42 -106 84 110" aria-hidden="true">
  <g class="v v-land"><path d="M -6 2 L -5 -36 L 5 -36 L 6 2 Z" class="c-trunk" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    ${blob([[-15, -50, 21], [15, -52, 21], [0, -72, 26], [-2, -44, 18]], 'c-leaf')}
    <circle cx="-10" cy="-78" r="6" fill="#fff" opacity=".35"/><path d="M 8 -40 Q 18 -44 26 -56" class="o-leaf" fill="none" stroke-width="3" stroke-linecap="round"/></g>
  <g class="v v-candy"><path d="M -3 2 V -46 H 3 V 2 Z" fill="#fff" stroke="${INK}" stroke-width="3"/>
    <circle cx="0" cy="-70" r="27" class="c-leaf" stroke="${INK}" stroke-width="3.5"/>
    <path d="M 0 -70 m -4 0 a 4 4 0 1 1 8 0 a 9 9 0 1 1 -17 0 a 14 14 0 1 1 26 1 a 19 19 0 1 1 -34 -2" class="o-leaf2" fill="none" stroke-width="5" stroke-linecap="round"/></g>
  <g class="v v-heart"><path d="M -5 2 L -4 -34 L 4 -34 L 5 2 Z" class="c-trunk" stroke="${INK}" stroke-width="3"/>
    <path d="M 0 -26 C -40 -44 -36 -90 -14 -90 C -6 -90 0 -84 0 -76 C 0 -84 6 -90 14 -90 C 36 -90 40 -44 0 -26 Z" class="c-leaf" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M -18 -80 Q -24 -70 -20 -60" stroke="#fff" stroke-width="4" fill="none" opacity=".45" stroke-linecap="round"/></g>
  <g class="v v-sea">${[[-12, -70, -1], [0, -92, 1], [12, -64, -1]].map(([x, h, s]) => `<path d="M ${x - 5} 2 C ${x - 5 + s * 12} ${h * 0.3} ${x - 5 - s * 10} ${h * 0.6} ${x} ${h} C ${x + 5 - s * 10} ${h * 0.6} ${x + 5 + s * 12} ${h * 0.3} ${x + 5} 2 Z" class="c-leaf" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`).join('')}</g>
  <g class="v v-space"><path d="M -20 2 L -24 -34 L -14 -50 L -6 -34 L -8 2 Z" class="c-leaf2" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M 12 2 L 10 -40 L 20 -54 L 28 -40 L 24 2 Z" class="c-leaf2" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M -9 2 L -10 -62 L 0 -86 L 10 -62 L 9 2 Z" class="c-leaf" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M 0 -84 L 0 2 M -4 -60 L -6 -6" stroke="#fff" stroke-width="2.5" opacity=".55"/></g>
</svg>`;
export const FLOWER = `<svg class="pr-svg" viewBox="-14 -36 28 38" aria-hidden="true">
  <g class="v v-land v-heart"><path d="M 0 2 Q -2 -12 0 -24" stroke="#2f9e44" stroke-width="3" fill="none"/><path d="M 0 -8 Q 8 -14 10 -8 Q 6 -4 0 -8 Z" fill="#51cf66" stroke="${INK}" stroke-width="1.5"/>
    ${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-31" rx="4.5" ry="6.5" class="c-petal" stroke="${INK}" stroke-width="2" transform="rotate(${a} 0 -25)"/>`).join('')}<circle cx="0" cy="-25" r="4" class="c-petal2" stroke="${INK}" stroke-width="2"/></g>
  <g class="v v-candy"><path d="M -12 -8 L -7 -12 L -7 -4 Z M 12 -8 L 7 -12 L 7 -4 Z" class="c-petal2" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="0" cy="-8" rx="8" ry="6" class="c-petal" stroke="${INK}" stroke-width="2"/><path d="M -4 -11 L 3 -5" stroke="#fff" stroke-width="2"/></g>
  <g class="v v-sea"><path d="M 0 2 L -11 -6 Q -12 -18 0 -20 Q 12 -18 11 -6 Z" class="c-petal" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M 0 0 L -6 -16 M 0 0 L 0 -19 M 0 0 L 6 -16" stroke="${INK}" stroke-width="1.3" opacity=".6"/></g>
  <g class="v v-space"><path d="M -12 2 Q -13 -10 -2 -12 Q 12 -12 12 2 Z" class="c-petal" stroke="${INK}" stroke-width="2"/><ellipse cx="2" cy="-5" rx="3.5" ry="2" fill="${INK}" opacity=".25"/></g>
</svg>`;
const BUSH = `<svg class="pr-svg" viewBox="-60 -64 120 66" aria-hidden="true">
  <g class="v v-land v-heart v-candy">${blob([[-30, -18, 22], [0, -30, 30], [30, -18, 22], [-8, -10, 20], [14, -10, 20]], 'c-bush')}<circle cx="-8" cy="-40" r="6" fill="#fff" opacity=".3"/></g>
  <g class="v v-sea">${[[-24, -44], [-6, -56], [12, -50], [28, -36]].map(([x, h], i) => `<path d="M ${x - 4} 2 Q ${x - 10} ${h / 2} ${x + (i % 2 ? 6 : -6)} ${h}" class="o-bush" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('')}<ellipse cx="0" cy="-2" rx="38" ry="7" class="c-bush" stroke="${INK}" stroke-width="2.5"/></g>
  <g class="v v-space"><path d="M -52 2 Q -54 -26 -26 -34 Q 4 -44 26 -30 Q 52 -20 52 2 Z" class="c-bush" stroke="${INK}" stroke-width="3"/><ellipse cx="-14" cy="-18" rx="9" ry="4" fill="${INK}" opacity=".2"/><ellipse cx="18" cy="-10" rx="6" ry="3" fill="${INK}" opacity=".2"/></g>
</svg>`;

// Where the things stand: [t across, which ridge, height as % of the landscape, extra drop].
const PROPS = [
  [0.035, 'mid', 26, 2, 'tree'], [0.14, 'mid', 30, 2, 'tree'], [0.235, 'mid', 22, 2, 'tree'],
  [0.43, 'far', 13, 1, 'tree far'], [0.475, 'far', 11, 1, 'tree far'], [0.6, 'far', 12, 1, 'tree far'],
  [0.77, 'mid', 24, 2, 'tree'], [0.875, 'mid', 30, 2, 'tree'], [0.965, 'mid', 22, 2, 'tree'],
  [-0.02, 'near', 22, 9, 'bush'], [1.02, 'near', 19, 9, 'bush'],
  [0.09, 'near', 8, 13, 'flower'], [0.2, 'near', 7, 7, 'flower'], [0.29, 'near', 8, 14, 'flower'], [0.62, 'near', 7, 9, 'flower'], [0.71, 'near', 8, 15, 'flower'], [0.83, 'near', 7, 8, 'flower'], [0.92, 'near', 8, 13, 'flower'],
];
const RIDGES = { far: FAR, mid: MID, near: NEAR };
// How high a ridge is at t (0..1 across), as % of the landscape from its foot (hills.js stands things on them).
export const ridgeUp = (id, t) => up({ ...RIDGES, front: FRONT }[id](Math.min(1, Math.max(0, t))));
const SUN = `<svg class="sun-svg" viewBox="-60 -60 120 120" aria-hidden="true">
  <circle r="58" class="sun-halo"/><circle r="45" class="sun-halo"/>
  <g class="v v-sun"><g class="sun-rays">${Array.from({ length: 12 }, (_, i) => `<path d="M -5 -34 L 0 -47 L 5 -34 Z" fill="#ffd43b" stroke="#f59f00" stroke-width="2" stroke-linejoin="round" transform="rotate(${i * 30})"/>`).join('')}</g>
    <circle r="27" fill="#ffd43b" stroke="#e8890c" stroke-width="3.5"/><circle cx="-9" cy="-9" r="8" fill="#fff" opacity=".45"/></g>
  <g class="v v-planet"><ellipse rx="44" ry="10" fill="none" stroke="#b197fc" stroke-width="5" transform="rotate(-16)"/>
    <circle r="24" fill="#d0bfff" stroke="${INK}" stroke-width="3"/><path d="M -22 -6 Q 0 -12 23 -2 M -20 9 Q 0 4 21 12" stroke="#9775fa" stroke-width="4" fill="none" opacity=".6"/>
    <path d="M -40 2 A 44 10 0 0 0 40 -2" fill="none" stroke="#b197fc" stroke-width="5" transform="rotate(-16)"/><circle cx="-8" cy="-10" r="5" fill="#fff" opacity=".5"/></g>
</svg>`;
const CLOUD = `<svg class="cloud-svg" viewBox="0 0 120 58" aria-hidden="true"><path d="M 16 52 C 3 52 2 35 16 33 C 15 18 33 12 43 21 C 49 5 75 5 81 21 C 91 13 110 19 106 34 C 118 36 118 52 105 52 Z" class="c-cloud o-cloud" stroke-width="2.5" stroke-linejoin="round"/><path d="M 22 46 Q 60 50 100 46" class="o-cloud" fill="none" stroke-width="2" opacity=".55" stroke-linecap="round"/></svg>`;
const ARC = `<svg viewBox="0 0 200 104" aria-hidden="true">${['#ff8787', '#ffc078', '#ffe066', '#8ce99a', '#74c0fc', '#b197fc'].map((c, i) => { const r = 94 - i * 11; return `<path d="M ${100 - r} 104 A ${r} ${r} 0 0 1 ${100 + r} 104" fill="none" stroke="${c}" stroke-width="11.5"/>`; }).join('')}</svg>`;

export function skyArt() {
  const props = PROPS.map(([t, ridgeId, h, drop, kind]) => {
    const fn = RIDGES[ridgeId], y = fn(Math.min(1, Math.max(0, t)));
    const art = kind.startsWith('tree') ? TREE : kind === 'bush' ? BUSH : FLOWER;
    return `<i class="pr ${kind}" style="left:${r1(t * 100)}%;bottom:${r1(up(y) - drop)}%;height:${h}%">${art}</i>`;
  }).join('');
  return `<div class="stars-bg"></div><div class="sky-arc">${ARC}</div><div class="sun">${SUN}</div>
    <div class="cloud c1">${CLOUD}</div><div class="cloud c2">${CLOUD}</div><div class="cloud c3">${CLOUD}</div>
    <div class="hills">${landSVG()}${props}</div>`;
}

// ======================================================================== Monster Munch: the room
// A back wall with a window, a wooden floor in perspective, a rug under the monster. The things
// stars buy for the room (UNLOCKS of kind 'room') are drawn in the monster's own style by roomProp().
const WINDOW = () => {
  const c = `mw${++uid}`;
  return `<svg viewBox="-8 -4 136 150" aria-hidden="true"><defs><clipPath id="${c}"><rect x="16" y="18" width="88" height="102"/></clipPath>
    <linearGradient id="${c}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ff"/><stop offset="1" stop-color="#e3f5ff"/></linearGradient></defs>
  <rect x="8" y="10" width="104" height="118" rx="5" fill="#fff8ee" stroke="${INK}" stroke-width="4"/>
  <g clip-path="url(#${c})"><rect x="16" y="18" width="88" height="102" fill="url(#${c}s)"/>
    <circle cx="84" cy="40" r="9" fill="#ffd43b" stroke="#e8890c" stroke-width="2"/>
    <path d="M 26 46 C 24 38 34 34 40 39 C 44 31 56 32 58 40 C 66 38 70 46 64 50 L 28 50 Q 22 50 26 46 Z" fill="#fff" stroke="#a5c8e4" stroke-width="1.6"/>
    <path d="M 16 98 C 36 82 58 86 74 94 C 86 88 98 86 104 90 L 104 120 L 16 120 Z" fill="#a9dba0" stroke="#7fb877" stroke-width="1.6"/>
    <path d="M 16 108 C 40 98 70 104 104 102 L 104 120 L 16 120 Z" fill="#7cc66a" stroke="#5a9e4a" stroke-width="1.6"/>
    <path d="M 82 100 L 82 90 M 76 92 a 6 6 0 1 1 12 0 a 6 6 0 1 1 -12 0" fill="#5a9e4a" stroke="#3f7f36" stroke-width="1.5"/></g>
  <rect x="16" y="18" width="88" height="102" fill="none" stroke="${INK}" stroke-width="3"/>
  <rect x="57" y="18" width="6" height="102" fill="#fff8ee" stroke="${INK}" stroke-width="2"/><rect x="16" y="64" width="88" height="6" fill="#fff8ee" stroke="${INK}" stroke-width="2"/>
  <path d="M 22 28 L 34 22 M 22 38 L 46 24" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>
  <rect x="0" y="124" width="120" height="11" rx="3" fill="#fff8ee" stroke="${INK}" stroke-width="4"/>
  <path d="M -6 4 H 126" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><circle cx="-6" cy="4" r="4" fill="#c98b55" stroke="${INK}" stroke-width="2.5"/><circle cx="126" cy="4" r="4" fill="#c98b55" stroke="${INK}" stroke-width="2.5"/>
  <path d="M -2 4 C 6 40 0 70 12 92 C 18 100 22 106 20 128 L 2 128 C 0 100 -6 60 -2 4 Z" fill="#ff8fab" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M 122 4 C 114 40 120 70 108 92 C 102 100 98 106 100 128 L 118 128 C 120 100 126 60 122 4 Z" fill="#ff8fab" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M 4 12 C 6 40 2 66 10 90 M 116 12 C 114 40 118 66 110 90" stroke="#f06595" stroke-width="2.5" fill="none" opacity=".8"/>
  <path d="M 6 90 Q 14 96 22 90 M 98 90 Q 106 96 114 90" stroke="${INK}" stroke-width="3" fill="#ffd43b"/>
</svg>`;
};
// floor planks converging on a point above the middle of the wall (stretched to the floor's box)
function floorSVG() {
  const VY = -700, H = 320, k = (H - VY) / -VY;
  const out = [];
  const tones = ['#dba468', '#d09657', '#d7a061', '#cc9152'];
  for (let i = -16; i < 16; i++) {
    const b0 = 500 + i * 46, b1 = b0 + 46, f0 = 500 + (b0 - 500) * k, f1 = 500 + (b1 - 500) * k;
    out.push(`<path d="M ${b0} 0 L ${b1} 0 L ${r1(f1)} ${H} L ${r1(f0)} ${H} Z" fill="${tones[(i + 16) % 4]}"/>`);
    const j = ((i * 7 + 40) % 9) / 9, y = r1(40 + j * 220), t = y / H; // where this plank's two boards meet
    const x0 = b0 + (f0 - b0) * t, x1 = b1 + (f1 - b1) * t;
    out.push(`<path d="M ${r1(x0)} ${y} L ${r1(x1)} ${y}" class="seam" vector-effect="non-scaling-stroke"/>`);
  }
  for (let i = -16; i <= 16; i++) { const b = 500 + i * 46; out.push(`<path d="M ${b} 0 L ${r1(500 + (b - 500) * k)} ${H}" class="seam" vector-effect="non-scaling-stroke"/>`); }
  const g = `fl${++uid}`;
  return `<svg viewBox="0 0 1000 ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5c3410" stop-opacity=".34"/><stop offset=".4" stop-color="#5c3410" stop-opacity="0"/><stop offset=".85" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".1"/></linearGradient></defs>
    ${out.join('')}<rect width="1000" height="${H}" fill="url(#${g})"/></svg>`;
}
const RUG = `<svg viewBox="0 0 300 76" aria-hidden="true"><ellipse cx="150" cy="40" rx="144" ry="33" fill="${INK}" opacity=".14"/>
  <ellipse cx="150" cy="36" rx="144" ry="33" fill="#74b6f2" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="150" cy="36" rx="118" ry="25" fill="#fff3bf" stroke="#4d94d6" stroke-width="2.5"/>
  <ellipse cx="150" cy="36" rx="96" ry="19" fill="#ffb3c8" stroke="#4d94d6" stroke-width="2.5"/>
  ${Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * TAU; return `<circle cx="${r1(150 + 107 * Math.cos(a))}" cy="${r1(36 + 22 * Math.sin(a))}" r="3" fill="#ff8fab"/>`; }).join('')}
  <path d="M 30 28 Q 70 14 120 12" stroke="#fff" stroke-width="4" fill="none" opacity=".4" stroke-linecap="round"/></svg>`;

export function roomArt() {
  return `<div class="mr-art" aria-hidden="true"><div class="mr-panel"></div><div class="mr-win">${WINDOW()}</div>
    <div class="mr-floor">${floorSVG()}</div><div class="mr-base"></div><div class="mr-rug">${RUG}</div></div>`;
}

// The room's things. Each is drawn standing on (or hanging from) the bottom middle of its box.
const S = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`;
const o = (sw = 4) => `stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"`;
const PROP_ART = {
  plant: () => S(100, 124, `${shadow(50, 118, 30)}
    <path d="M 50 80 C 28 72 12 52 14 28 C 32 34 46 54 50 80 Z" fill="#40c057" ${o(3.5)}/><path d="M 50 80 C 72 72 88 52 86 28 C 68 34 54 54 50 80 Z" fill="#51cf66" ${o(3.5)}/>
    <path d="M 50 80 C 40 58 38 30 50 6 C 62 30 60 58 50 80 Z" fill="#69db7c" ${o(3.5)}/>
    <path d="M 50 80 C 34 76 20 72 6 60 C 22 54 40 62 50 80 Z" fill="#51cf66" ${o(3.5)}/><path d="M 50 80 C 66 76 80 72 94 60 C 78 54 60 62 50 80 Z" fill="#40c057" ${o(3.5)}/>
    <path d="M 50 74 V 16 M 48 74 Q 30 54 22 36 M 52 74 Q 70 54 78 36" stroke="#2b8a3e" stroke-width="2" fill="none"/>
    <path d="M 30 84 L 70 84 L 65 116 L 35 116 Z" fill="#e8835a"/><path d="M 57 84 L 70 84 L 65 116 L 55 116 Z" fill="#cc6a40"/><path d="M 30 84 L 70 84 L 65 116 L 35 116 Z" fill="none" ${o(3.5)}/>
    <rect x="25" y="76" width="50" height="12" rx="3" fill="#f0956a" ${o(3.5)}/><path d="M 31 80 H 46" stroke="#fff" stroke-width="2.5" opacity=".5" stroke-linecap="round"/>`),
  picture: () => S(100, 92, `<path d="M 50 4 L 20 22 M 50 4 L 80 22" stroke="${INK}" stroke-width="2.5" fill="none"/><circle cx="50" cy="4" r="3.5" fill="${INK}"/>
    <rect x="6" y="20" width="88" height="66" rx="5" fill="#d9a066" ${o(4)}/><path d="M 12 26 H 88" stroke="#f0c48e" stroke-width="3" stroke-linecap="round"/>
    <rect x="15" y="29" width="70" height="48" fill="#bfe6ff"/><circle cx="68" cy="42" r="7" fill="#ffd43b" stroke="#e8890c" stroke-width="2"/>
    <path d="M 15 64 Q 34 48 54 60 T 85 56 L 85 77 L 15 77 Z" fill="#8ce99a"/><path d="M 15 70 Q 40 62 60 72 T 85 69 L 85 77 L 15 77 Z" fill="#51cf66"/>
    <path d="M 30 62 L 30 52 L 36 46 L 42 52 L 42 62 Z" fill="#ff8787" stroke="${INK}" stroke-width="1.5"/><rect x="15" y="29" width="70" height="48" fill="none" stroke="${INK}" stroke-width="2.5"/>`),
  teddy: () => S(100, 112, `${shadow(50, 107, 34)}
    <ellipse cx="30" cy="96" rx="14" ry="11" fill="#c98b55" ${o(3.5)}/><ellipse cx="70" cy="96" rx="14" ry="11" fill="#c98b55" ${o(3.5)}/><ellipse cx="30" cy="97" rx="7" ry="6" fill="#f1d3ad"/><ellipse cx="70" cy="97" rx="7" ry="6" fill="#f1d3ad"/>
    <ellipse cx="50" cy="76" rx="25" ry="24" fill="#c98b55" ${o(3.5)}/><ellipse cx="50" cy="81" rx="14" ry="13" fill="#f1d3ad"/>
    <ellipse cx="25" cy="70" rx="9" ry="14" transform="rotate(30 25 70)" fill="#c98b55" ${o(3.5)}/><ellipse cx="75" cy="70" rx="9" ry="14" transform="rotate(-30 75 70)" fill="#c98b55" ${o(3.5)}/>
    <circle cx="29" cy="22" r="10" fill="#c98b55" ${o(3.5)}/><circle cx="71" cy="22" r="10" fill="#c98b55" ${o(3.5)}/><circle cx="29" cy="22" r="5" fill="#f1d3ad"/><circle cx="71" cy="22" r="5" fill="#f1d3ad"/>
    <circle cx="50" cy="38" r="23" fill="#c98b55" ${o(3.5)}/><ellipse cx="50" cy="46" rx="11" ry="8" fill="#f1d3ad" ${o(2.5)}/><ellipse cx="50" cy="42.5" rx="4" ry="3" fill="${INK}"/>
    <path d="M 46 49 Q 50 52 54 49" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="41" cy="33" r="3" fill="${INK}"/><circle cx="59" cy="33" r="3" fill="${INK}"/>
    <path d="M 50 61 L 38 55 L 38 67 Z M 50 61 L 62 55 L 62 67 Z" fill="#ff6b6b" ${o(2.5)}/><circle cx="50" cy="61" r="3.5" fill="#ff6b6b" ${o(2)}/>`),
  clock: () => S(100, 100, `<circle cx="50" cy="50" r="43" fill="#ff8787" ${o(4)}/><path d="M 20 34 A 33 33 0 0 1 36 17" stroke="#fff" stroke-width="4" opacity=".55" fill="none" stroke-linecap="round"/>
    <circle cx="50" cy="50" r="33" fill="#fff" ${o(3)}/>
    ${Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * TAU, big = i % 3 === 0, r0 = big ? 24 : 27; return `<path d="M ${r1(50 + r0 * Math.sin(a))} ${r1(50 - r0 * Math.cos(a))} L ${r1(50 + 30 * Math.sin(a))} ${r1(50 - 30 * Math.cos(a))}" stroke="${INK}" stroke-width="${big ? 3.5 : 2}" stroke-linecap="round"/>`; }).join('')}
    <path d="M 50 50 L 50 27" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M 50 50 L 63 43" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="50" r="4.5" fill="#ff8787" ${o(2)}/>`),
  ball: () => { const c = `bb${++uid}`; return S(100, 100, `${shadow(50, 94, 30)}<defs><clipPath id="${c}"><circle cx="50" cy="52" r="40"/></clipPath></defs>
    <g clip-path="url(#${c})"><rect width="100" height="100" fill="#fff"/><path d="M 50 12 C 0 30 0 80 50 92 C 22 76 22 30 50 12 Z" fill="#ff6b6b"/><path d="M 50 12 C 38 36 38 70 50 92 C 62 70 62 36 50 12 Z" fill="#ffd43b"/><path d="M 50 12 C 100 30 100 80 50 92 C 78 76 78 30 50 12 Z" fill="#4dabf7"/><path d="M 64 88 A 40 40 0 0 0 88 58 L 100 100 Z" fill="${INK}" opacity=".12"/></g>
    <circle cx="50" cy="52" r="40" fill="none" ${o(4)}/><ellipse cx="50" cy="14" rx="9" ry="5" fill="#fff" ${o(2.5)}/><path d="M 24 38 Q 28 28 37 22" stroke="#fff" stroke-width="4.5" stroke-linecap="round" fill="none" opacity=".8"/>`); },
  balloons: () => S(100, 200, `${shadow(50, 194, 20)}<path d="M 30 70 Q 40 120 50 176 M 70 62 Q 62 120 50 176 M 50 96 Q 55 136 50 176" stroke="${INK}" stroke-width="2" fill="none"/>
    ${[[30, 44, '#ff6b6b'], [70, 36, '#ffd43b'], [50, 70, '#4dabf7']].map(([x, y, c]) => `<path d="M ${x - 4} ${y + 27} L ${x} ${y + 22} L ${x + 4} ${y + 27} Z" fill="${c}" ${o(2.5)}/><ellipse cx="${x}" cy="${y}" rx="20" ry="24" fill="${c}" ${o(3.5)}/><ellipse cx="${x - 7}" cy="${y - 9}" rx="5" ry="8" fill="#fff" opacity=".55" transform="rotate(20 ${x - 7} ${y - 9})"/>`).join('')}
    <rect x="38" y="172" width="24" height="20" rx="3" fill="#b197fc" ${o(3)}/><path d="M 50 172 V 192 M 38 181 H 62" stroke="#fff3bf" stroke-width="3"/>`),
  rainbow: () => S(200, 112, `${['#ff8787', '#ffc078', '#ffe066', '#8ce99a', '#74c0fc', '#b197fc'].map((c, i) => { const r = 88 - i * 11; return `<path d="M ${100 - r} 100 A ${r} ${r} 0 0 1 ${100 + r} 100" fill="none" stroke="${c}" stroke-width="11.5"/>`; }).join('')}
    <path d="M 6 100 A 94 94 0 0 1 194 100 M 39 100 A 61 61 0 0 1 161 100" fill="none" stroke="${INK}" stroke-width="2.5" opacity=".5"/>
    ${[[22, 98], [178, 98]].map(([x, y]) => `<g transform="translate(${x} ${y})">${blob([[-12, 0, 10], [2, -6, 13], [15, 1, 9]], 'm-cloud', 1.6)}</g>`).join('')}`),
  disco: () => { const c = `dc${++uid}`, cols = ['#e7f5ff', '#a5d8ff', '#d0bfff', '#fff', '#ced4da', '#ffd8f0']; let tiles = ''; for (let y = 68; y < 136; y += 9) for (let x = 10; x < 72; x += 9) tiles += `<rect x="${x}" y="${y}" width="8.4" height="8.4" fill="${cols[(x * 7 + y * 3) % cols.length]}"/>`;
    return S(80, 150, `<path d="M 40 0 V 72" stroke="${INK}" stroke-width="2.5"/><defs><clipPath id="${c}"><circle cx="40" cy="102" r="30"/></clipPath></defs><g clip-path="url(#${c})"><rect x="8" y="70" width="64" height="64" fill="#adb5bd"/>${tiles}<path d="M 52 128 A 30 30 0 0 0 70 104 L 76 140 Z" fill="${INK}" opacity=".18"/></g>
    <circle cx="40" cy="102" r="30" fill="none" ${o(3.5)}/><rect x="34" y="66" width="12" height="8" rx="2" fill="#868e96" ${o(2.5)}/><path d="M 26 92 l 3 -7 l 3 7 l 7 3 l -7 3 l -3 7 l -3 -7 l -7 -3 Z" fill="#fff"/><path d="M 64 76 l 2 -5 l 2 5 l 5 2 l -5 2 l -2 5 l -2 -5 l -5 -2 Z" fill="#fff59d"/>`); },
  kite: () => S(100, 160, `<path d="M 50 110 C 40 124 64 132 54 144 C 46 154 62 156 58 160" stroke="${INK}" stroke-width="2" fill="none"/>
    ${[[47, 124], [56, 140]].map(([x, y]) => `<path d="M ${x} ${y} l -8 -5 l 0 10 Z M ${x} ${y} l 8 -5 l 0 10 Z" fill="#4dabf7" ${o(1.8)}/>`).join('')}
    <path d="M 50 4 L 50 57 L 12 50 Z" fill="#ff922b"/><path d="M 50 4 L 88 50 L 50 57 Z" fill="#ffd43b"/><path d="M 12 50 L 50 57 L 50 110 Z" fill="#ffd43b"/><path d="M 88 50 L 50 110 L 50 57 Z" fill="#ff922b"/>
    <path d="M 50 4 L 50 110 M 12 50 L 88 50" stroke="${INK}" stroke-width="2.2" opacity=".7"/><path d="M 50 4 L 88 50 L 50 110 L 12 50 Z" fill="none" ${o(3.5)}/><circle cx="50" cy="4" r="3" fill="#868e96" stroke="${INK}" stroke-width="2"/>`),
  couch: () => S(200, 112, `${shadow(100, 106, 92, 6)}<rect x="26" y="90" width="9" height="14" rx="2" fill="#8d5524" ${o(2.5)}/><rect x="165" y="90" width="9" height="14" rx="2" fill="#8d5524" ${o(2.5)}/>
    <rect x="22" y="20" width="156" height="52" rx="16" fill="#748ffc" ${o(4)}/><path d="M 100 24 V 64" stroke="${INK}" stroke-width="2.5" opacity=".6"/><path d="M 40 30 H 86 M 114 30 H 160" stroke="#fff" stroke-width="3.5" opacity=".35" stroke-linecap="round"/>
    <rect x="24" y="62" width="152" height="32" rx="9" fill="#5c7cfa" ${o(4)}/><path d="M 100 64 V 92" stroke="${INK}" stroke-width="2.5" opacity=".6"/>
    <rect x="4" y="44" width="32" height="54" rx="13" fill="#748ffc" ${o(4)}/><rect x="164" y="44" width="32" height="54" rx="13" fill="#748ffc" ${o(4)}/><path d="M 12 52 V 64 M 172 52 V 64" stroke="#fff" stroke-width="3" opacity=".35" stroke-linecap="round"/>
    <rect x="40" y="38" width="34" height="28" rx="9" transform="rotate(-10 57 52)" fill="#ffd43b" ${o(3)}/><path d="M 132 40 l 26 4 l -4 24 l -26 -4 Z" fill="#ff8fab" ${o(3)}/>`),
  piano: () => S(160, 132, `${shadow(80, 126, 70, 5)}<rect x="22" y="94" width="10" height="30" rx="2" fill="#a61e4d" ${o(3)}/><rect x="128" y="94" width="10" height="30" rx="2" fill="#a61e4d" ${o(3)}/>
    <rect x="14" y="16" width="132" height="60" rx="7" fill="#e64980" ${o(4)}/><path d="M 24 26 H 74" stroke="#fff" stroke-width="3.5" opacity=".4" stroke-linecap="round"/>
    <path d="M 62 4 H 98 L 96 30 H 64 Z" fill="#fff" ${o(2.5)}/><path d="M 72 12 V 22 M 72 22 a 3 2.4 0 1 1 -0.1 0 M 86 10 V 20 M 86 20 a 3 2.4 0 1 1 -0.1 0" stroke="${INK}" stroke-width="2" fill="${INK}"/>
    <rect x="8" y="70" width="144" height="28" rx="5" fill="#c2255c" ${o(4)}/><rect x="15" y="74" width="130" height="19" fill="#fff" stroke="${INK}" stroke-width="2"/>
    ${Array.from({ length: 11 }, (_, i) => `<path d="M ${r1(15 + (i + 1) * 130 / 12)} 74 V 93" stroke="${INK}" stroke-width="1.4"/>`).join('')}
    ${[1, 2, 4, 5, 6, 8, 9, 11].map((i) => `<rect x="${r1(15 + i * 130 / 12 - 3.5)}" y="74" width="7" height="11" fill="${INK}"/>`).join('')}`),
  slide: () => S(200, 150, `${shadow(108, 146, 88, 5)}
    <path d="M 26 146 L 42 28 M 54 146 L 64 28" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M 26 146 L 42 28 M 54 146 L 64 28" stroke="#4dabf7" stroke-width="6" stroke-linecap="round"/>
    ${[56, 82, 108, 132].map((y) => { const t = (146 - y) / 118; return `<path d="M ${r1(26 + 16 * t)} ${y} L ${r1(54 + 10 * t)} ${y}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M ${r1(26 + 16 * t)} ${y} L ${r1(54 + 10 * t)} ${y}" stroke="#a5d8ff" stroke-width="3" stroke-linecap="round"/>`; }).join('')}
    <path d="M 132 104 V 146" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M 132 104 V 146" stroke="#4dabf7" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M 64 28 C 112 30 120 108 192 128 L 192 144 C 114 128 100 52 62 44 Z" fill="#ffd43b" ${o(4)}/><path d="M 70 34 C 110 40 124 108 186 130" stroke="#fff3bf" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <rect x="34" y="22" width="36" height="10" rx="3" fill="#4dabf7" ${o(3)}/>`),
  tent: () => S(160, 160, `${shadow(80, 154, 72, 5)}<path d="M 80 8 V 36" stroke="${INK}" stroke-width="3"/><path d="M 80 9 L 104 15 L 80 23 Z" fill="#ffd43b" ${o(2.5)}/>
    <rect x="20" y="74" width="120" height="78" fill="#fff" ${o(4)}/>${[0, 1, 2].map((i) => `<rect x="${32 + i * 40}" y="76" width="16" height="74" fill="#ff6b6b"/>`).join('')}<rect x="20" y="74" width="120" height="78" fill="none" ${o(4)}/>
    <path d="M 80 98 L 62 152 L 98 152 Z" fill="#7a1f3d" ${o(3)}/><path d="M 80 98 L 66 152 M 80 98 L 94 152" stroke="#ffd43b" stroke-width="2.5"/>
    <path d="M 80 32 L 150 80 L 10 80 Z" fill="#fff"/>${[[10, 31], [52, 73], [94, 115]].map(([a, b]) => `<path d="M 80 32 L ${a + 14} 80 L ${b + 14} 80 Z" fill="#ff6b6b"/>`).join('')}<path d="M 80 32 L 150 80 L 10 80 Z" fill="none" ${o(4)}/>
    ${Array.from({ length: 7 }, (_, i) => `<path d="M ${10 + i * 20} 80 a 10 9 0 0 0 20 0 Z" fill="${i % 2 ? '#fff' : '#ff6b6b'}" ${o(2.5)}/>`).join('')}`),
  fountain: () => S(140, 140, `${shadow(70, 134, 62, 6)}
    <path d="M 12 104 C 14 120 30 130 70 130 C 110 130 126 120 128 104 Z" fill="#ced4da" ${o(4)}/><ellipse cx="70" cy="104" rx="58" ry="11" fill="#74c0fc" ${o(3.5)}/><path d="M 30 104 Q 50 98 64 104" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>
    <rect x="62" y="62" width="16" height="42" fill="#dee2e6" ${o(3.5)}/>
    <path d="M 34 60 C 38 74 52 78 70 78 C 88 78 102 74 106 60 Z" fill="#dee2e6" ${o(3.5)}/><ellipse cx="70" cy="60" rx="36" ry="7" fill="#74c0fc" ${o(3)}/>
    <path d="M 70 58 V 34" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M 70 58 V 34" stroke="#dee2e6" stroke-width="3" stroke-linecap="round"/>
    <path d="M 70 32 C 58 18 40 26 36 56 M 70 32 C 82 18 100 26 104 56 M 40 64 C 28 70 22 84 22 100 M 100 64 C 112 70 118 84 118 100" stroke="#4dabf7" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M 70 32 C 58 20 44 26 40 48 M 70 32 C 82 20 96 26 100 48" stroke="#e7f5ff" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="70" cy="26" r="4" fill="#a5d8ff" stroke="#4dabf7" stroke-width="1.5"/><circle cx="30" cy="40" r="2.5" fill="#74c0fc"/><circle cx="112" cy="44" r="2.5" fill="#74c0fc"/>`),
  rocketpet: () => `<svg viewBox="-12 -4 84 128" aria-hidden="true">${shadow(30, 118, 26, 5)}<g transform="rotate(-8 30 60)">${ROCKET_SVG.replace('<svg ', '<svg x="0" y="0" width="60" height="112" ')}</g></svg>`,
  teamtrophy: () => S(100, 126, `<rect x="0" y="112" width="100" height="8" rx="2" fill="#c98b55" ${o(3)}/><path d="M 14 120 L 22 126 M 86 120 L 78 126" stroke="${INK}" stroke-width="3"/>
    <path d="M 26 22 C 6 22 8 52 32 54 M 74 22 C 94 22 92 52 68 54" stroke="${INK}" stroke-width="9" fill="none"/><path d="M 26 22 C 6 22 8 52 32 54 M 74 22 C 94 22 92 52 68 54" stroke="#ffd43b" stroke-width="4" fill="none"/>
    <path d="M 26 14 H 74 V 40 C 74 62 62 72 50 72 C 38 72 26 62 26 40 Z" fill="#ffd43b" ${o(4)}/><path d="M 62 16 H 72 V 40 C 72 56 66 64 58 68 C 64 58 64 46 62 16 Z" fill="#f59f00" opacity=".7"/>
    <path d="M 50 54 C 36 44 40 30 50 37 C 60 30 64 44 50 54 Z" fill="#ff6b9b" ${o(2.5)}/><path d="M 33 20 V 40" stroke="#fff" stroke-width="4" opacity=".6" stroke-linecap="round"/>
    <rect x="44" y="70" width="12" height="18" fill="#fcc419" ${o(3)}/><rect x="26" y="88" width="48" height="10" rx="3" fill="#fcc419" ${o(3)}/><rect x="20" y="96" width="60" height="16" rx="3" fill="#8d5524" ${o(3.5)}/>`),
};
// a room thing the child has: its drawing (or the emoji, for anything drawn later)
export function roomProp(u) {
  const art = PROP_ART[u.id];
  return `<span class="mdeco d-${u.id}${art ? ' drawn' : ''}">${art ? art() : u.emoji}</span>`;
}

// ======================================================================== Rocket Ride: deep space
// Behind the moving stars: a soft nebula and a still field of faint far stars. In front of them: a
// far ringed planet at the edge, a few twinkles, and the curve of a big moon at the bottom that the
// rocket stands on between flights (it sinks away while the rocket flies).
export function spaceBackArt() {
  return '<div class="sp-back" aria-hidden="true"><div class="sp-neb"></div><div class="sp-far"></div></div>';
}
export function spaceFrontArt() {
  const g = `sg${++uid}`;
  const craters = [[120, 70, 34, 7], [300, 52, 22, 5], [470, 92, 40, 8], [640, 56, 26, 5], [820, 80, 36, 7], [930, 112, 18, 4], [210, 118, 24, 5], [720, 124, 30, 6]]
    .map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#6d64a3"/><path d="M ${x - rx * 0.8} ${y - ry * 0.2} A ${rx} ${ry} 0 0 1 ${x + rx * 0.8} ${y - ry * 0.2}" fill="none" stroke="#4d4585" stroke-width="2" vector-effect="non-scaling-stroke"/>`).join('');
  const twinkles = [[12, 22, 1], [33, 44, 0.8], [71, 36, 1.1], [88, 14, 0.9], [57, 60, 0.7]]
    .map(([x, y, s], i) => `<i class="sp-tw" style="left:${x}%;top:${y}%;--s:${s};animation-delay:${-i * 1.3}s"><svg viewBox="-10 -10 20 20"><path d="M 0 -9 Q 0 0 9 0 Q 0 0 0 9 Q 0 0 -9 0 Q 0 0 0 -9 Z" fill="#fff"/></svg></i>`).join('');
  return `<div class="sp-front" aria-hidden="true">${twinkles}
    <div class="sp-planet"><svg viewBox="-70 -70 140 140"><ellipse rx="66" ry="14" fill="none" stroke="#8f7fd6" stroke-width="6" transform="rotate(-18)" opacity=".8"/>
      <circle r="38" fill="#5a4fa0" stroke="#1d1846" stroke-width="3.5"/><path d="M -36 -10 Q 0 -20 37 -6 M -32 14 Q 0 6 33 18" stroke="#766ac0" stroke-width="7" fill="none"/>
      <path d="M 10 34 A 38 38 0 0 0 34 -16 A 44 44 0 0 1 10 34 Z" fill="#1d1846" opacity=".35"/>
      <path d="M -62 6 A 66 14 0 0 0 62 -6" fill="none" stroke="#8f7fd6" stroke-width="6" transform="rotate(-18)"/></svg></div>
    <div class="sp-ground"><svg viewBox="0 0 1000 150" preserveAspectRatio="none"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9b2e2"/><stop offset=".55" stop-color="#8a81bd"/><stop offset="1" stop-color="#6a619c"/></linearGradient></defs>
      <path d="M 0 66 Q 500 -6 1000 66" fill="none" stroke="#cfc8ff" stroke-width="10" opacity=".22" vector-effect="non-scaling-stroke"/>
      <path d="M 0 66 Q 500 -6 1000 66 L 1000 160 L 0 160 Z" fill="url(#${g})"/>${craters}
      <path d="M 0 66 Q 500 -6 1000 66" fill="none" stroke="${INK}" stroke-width="3.5" vector-effect="non-scaling-stroke"/></svg></div></div>`;
}

// ======================================================================== Chess: a cozy room
// Behind the board: a wall (tinted by the board's colours, so the night boards make it evening),
// windows to the sides, a lamp hanging over the board, and a wooden table the board stands on.
const CH_WIN = `<svg viewBox="0 0 120 150" aria-hidden="true"><rect x="6" y="6" width="108" height="134" rx="54" ry="40" fill="#fff8ee" stroke="${INK}" stroke-width="4"/>
  <path d="M 16 140 V 50 A 44 36 0 0 1 104 50 V 140 Z" class="ch-glass" stroke="${INK}" stroke-width="3"/>
  <path d="M 16 124 C 34 108 58 112 70 120 C 84 112 96 112 104 116 V 140 H 16 Z" class="ch-hill" stroke="${INK}" stroke-width="2" opacity=".85"/>
  <circle cx="80" cy="50" r="8" class="ch-moon"/>
  <path d="M 60 14 V 140 M 16 84 H 104" stroke="#fff8ee" stroke-width="6"/><path d="M 60 14 V 140 M 16 84 H 104" stroke="${INK}" stroke-width="1.6" opacity=".5"/>
  <rect x="0" y="136" width="120" height="10" rx="3" fill="#fff8ee" stroke="${INK}" stroke-width="3.5"/></svg>`;
const CH_LAMP = `<svg viewBox="-60 0 120 120" aria-hidden="true"><circle cx="0" cy="92" r="58" class="ch-glow"/><path d="M 0 0 V 44" stroke="${INK}" stroke-width="3"/>
  <path d="M -30 84 L -14 46 H 14 L 30 84 Z" fill="#ffd8a8" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M -22 80 L -10 52" stroke="#fff" stroke-width="3" opacity=".55" stroke-linecap="round"/>
  <ellipse cx="0" cy="86" rx="12" ry="5" fill="#fff3bf" stroke="${INK}" stroke-width="2.5"/></svg>`;
const CH_MUG = `<svg viewBox="0 0 80 74" aria-hidden="true">${shadow(36, 68, 30, 5)}<path d="M 52 30 C 70 28 70 52 52 54" stroke="${INK}" stroke-width="10" fill="none"/><path d="M 52 30 C 70 28 70 52 52 54" stroke="#4dabf7" stroke-width="5" fill="none"/>
  <path d="M 12 22 H 58 V 58 Q 58 68 48 68 H 22 Q 12 68 12 58 Z" fill="#4dabf7" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><ellipse cx="35" cy="23" rx="23" ry="5" fill="#8d5524" stroke="${INK}" stroke-width="3"/>
  <path d="M 30 50 C 24 44 28 38 32 42 C 36 38 40 44 34 50 Z" fill="#fff" opacity=".8"/><path d="M 28 12 Q 24 6 30 0 M 40 14 Q 36 8 42 2" stroke="#fff" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/></svg>`;
const CH_PLANT = `<svg viewBox="0 0 80 96" aria-hidden="true">${shadow(40, 90, 26, 5)}<path d="M 40 60 C 26 52 18 36 22 20 C 34 28 40 44 40 60 Z M 40 60 C 54 52 62 36 58 20 C 46 28 40 44 40 60 Z M 40 60 C 34 40 34 22 40 6 C 46 22 46 40 40 60 Z" fill="#51cf66" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M 24 62 H 56 L 52 88 H 28 Z" fill="#e8835a" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><rect x="20" y="56" width="40" height="10" rx="3" fill="#f0956a" stroke="${INK}" stroke-width="3"/></svg>`;
export function chessRoomArt() {
  return `<div class="ch-room" aria-hidden="true"><div class="ch-wall"></div><div class="ch-win l">${CH_WIN}</div><div class="ch-win r">${CH_WIN}</div>
    <div class="ch-table"><svg viewBox="0 0 1000 400" preserveAspectRatio="none"><path d="M 90 0 H 910 L 1060 360 H -60 Z" class="ch-top" stroke="${INK}" stroke-width="3" vector-effect="non-scaling-stroke"/>
      ${[-3, -2, -1, 0, 1, 2, 3].map((i) => `<path d="M ${500 + i * 118} 0 L ${500 + i * 176} 360" class="ch-grain" vector-effect="non-scaling-stroke"/>`).join('')}
      <path d="M -60 360 H 1060 V 400 H -60 Z" class="ch-edge" stroke="${INK}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg></div>
    <div class="ch-lamp">${CH_LAMP}</div><div class="ch-mug">${CH_MUG}</div><div class="ch-plant">${CH_PLANT}</div></div>`;
}

// ======================================================================== the home tiles
// Balloon Pop and Rocket Ride get drawn pictures in the same outlined style (Chess keeps its
// knight, Monster Munch the child's own monster). gameArt returns null for a game it doesn't draw.
const BALLOON_BUNCH = `<svg viewBox="0 0 130 124" aria-hidden="true"><path d="M 40 66 Q 52 92 64 112 M 90 58 Q 76 90 64 112 M 64 70 Q 68 92 64 112" stroke="#fff" stroke-width="3.5" fill="none"/><path d="M 40 66 Q 52 92 64 112 M 90 58 Q 76 90 64 112 M 64 70 Q 68 92 64 112" stroke="${INK}" stroke-width="1.6" fill="none"/>
  ${[[40, 38, '#ff6b6b', -10], [90, 32, '#ffd43b', 10], [64, 42, '#cc5de8', 0]].map(([x, y, c, a]) => `<g transform="rotate(${a} ${x} ${y})"><path d="M ${x - 5} ${y + 30} L ${x} ${y + 24} L ${x + 5} ${y + 30} Z" fill="${c}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="${x}" cy="${y}" rx="22" ry="26" fill="${c}" stroke="${INK}" stroke-width="3.5"/><path d="M ${x + 14} ${y + 8} A 22 26 0 0 1 ${x - 4} ${y + 25}" stroke="${INK}" stroke-width="5" fill="none" opacity=".12"/><ellipse cx="${x - 8}" cy="${y - 10}" rx="5.5" ry="9" fill="#fff" opacity=".6" transform="rotate(25 ${x - 8} ${y - 10})"/></g>`).join('')}
  <path d="M 64 110 L 52 104 L 52 118 Z M 64 110 L 76 104 L 76 118 Z" fill="#ff8fab" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="64" cy="110" r="4" fill="#ff8fab" stroke="${INK}" stroke-width="2"/></svg>`;
export function gameArt(id, player = {}) {
  if (id === 'balloons') return `<span class="gt-art gt-bal">${BALLOON_BUNCH}</span>`;
  if (id === 'rocket') return `<span class="gt-art gt-rkt"><i class="gt-planet">${planetSVG('saturn')}</i><i class="gt-ship">${rocketSVG(player.trip?.parts || {})}</i><i class="gt-puff"></i></span>`;
  return null;
}
// The Read to me and Speed round tiles' pictures (in place of 📖👂 and ⚡), if wanted.
export function extraTileArt(id) {
  if (id === 'read') return `<svg class="xt-art" viewBox="0 0 96 72" aria-hidden="true"><path d="M 48 20 C 36 10 18 10 6 16 V 62 C 18 56 36 56 48 66 Z" fill="#fff" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M 48 20 C 60 10 78 10 90 16 V 62 C 78 56 60 56 48 66 Z" fill="#fff8ee" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M 14 26 Q 28 22 40 28 M 14 36 Q 28 32 40 38 M 14 46 Q 28 42 40 48 M 56 28 Q 68 22 82 26" stroke="#adb5bd" stroke-width="3" fill="none" stroke-linecap="round"/>
    <g transform="translate(4 6)" stroke="#f76707" stroke-width="3.5" fill="none" stroke-linecap="round"><path class="xt-wave" d="M 60 40 q 6 -6 0 -12"/><path class="xt-wave" d="M 66 46 q 12 -12 0 -24"/><path class="xt-wave" d="M 72 52 q 18 -18 0 -36"/></g></svg>`;
  if (id === 'speed') return `<svg class="xt-art" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="44" r="30" fill="#fff" stroke="${INK}" stroke-width="4"/><rect x="34" y="4" width="12" height="9" rx="2" fill="#ffd43b" stroke="${INK}" stroke-width="3"/>
    <path d="M 40 44 L 40 22 A 22 22 0 0 1 60 36 Z" fill="#ffe066"/><path class="xt-hand" d="M 40 44 L 54 30" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><circle cx="40" cy="44" r="4" fill="${INK}"/>
    <path d="M 62 8 L 50 30 H 60 L 52 50 L 72 24 H 62 L 70 8 Z" fill="#ffd43b" stroke="${INK}" stroke-width="3" stroke-linejoin="round" transform="translate(4 -2) scale(.9)"/></svg>`;
  return null;
}

// ======================================================================== the family garden
// A drawn garden (sky, hills, a picket fence with a gate, a path) that the family's things stand in,
// each as a sticker: a white outline and a soft shadow on the grass. Things keep the spots
// family.js gives them; the backdrop is cropped, never squashed, on narrow screens.
function gardenBack() {
  const pickets = [];
  for (let x = 6; x < 760; x += 22) {
    if (x > 344 && x < 410) continue; // the gate's gap
    pickets.push(`<path d="M ${x - 6} 95 V 72 L ${x} 64 L ${x + 6} 72 V 95 Z"/>`);
  }
  return `<svg class="gd-back" viewBox="0 0 760 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <circle cx="706" cy="24" r="26" fill="#fff3bf" opacity=".55"/><circle cx="706" cy="24" r="15" fill="#ffd43b" stroke="#e8890c" stroke-width="2.5"/>
    <g fill="#fff" stroke="#b9d6ee" stroke-width="1.8"><path d="M 70 30 C 62 30 62 20 70 20 C 72 12 84 10 88 17 C 94 12 104 16 102 23 C 110 24 108 30 102 30 Z"/><path d="M 470 20 C 464 20 464 13 470 13 C 472 7 481 6 484 11 C 488 7 496 10 494 15 C 500 16 498 20 494 20 Z"/></g>
    <path d="M 0 84 C 90 58 190 60 280 76 C 360 90 430 64 520 66 C 610 68 680 84 760 72 V 150 H 0 Z" fill="#b8e3b0" stroke="#93c98c" stroke-width="1.8"/>
    <path d="M 0 90 C 150 84 300 90 420 86 C 560 82 660 90 760 88 V 150 H 0 Z" fill="#9bdc84"/>
    <g fill="#fffaf0" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"><path d="M 0 76 H 345 V 81 H 0 Z M 0 87 H 345 V 92 H 0 Z M 409 76 H 760 V 81 H 409 Z M 409 87 H 760 V 92 H 409 Z"/>${pickets.join('')}</g>
    <path d="M 0 108 C 200 100 520 112 760 104 V 150 H 0 Z" fill="#86d06c"/>
    <path d="M 366 94 C 354 112 312 124 300 150 H 470 C 452 124 404 110 394 94 Z" fill="#f2dfb8" stroke="#d6b886" stroke-width="1.8"/>
    <g fill="#e2c79a"><ellipse cx="372" cy="106" rx="4" ry="2"/><ellipse cx="356" cy="122" rx="5" ry="2.4"/><ellipse cx="398" cy="118" rx="4" ry="2"/><ellipse cx="380" cy="138" rx="6" ry="2.6"/><ellipse cx="420" cy="132" rx="5" ry="2.4"/></g>
    <path d="${Array.from({ length: 30 }, (_, i) => { const x = 12 + i * 25.5 + ((i * 7) % 9), y = 112 + ((i * 13) % 34); return `M ${x - 4} ${y} l -2 -7 M ${x} ${y} l 0 -9 M ${x + 4} ${y} l 2 -7`; }).join(' ')}" stroke="#5fae3b" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>
  </svg>`;
}
export function gardenHTML(fam) {
  const n = gardenCount(fam.stars), fresh = fam.shown ?? 0, next = gardenNext(fam.stars);
  const things = GARDEN.slice(0, n).map((g, i) => { const p = gardenSpot(i); return `<span class="gd-item${g.sky ? ' gd-sky' : ''}${i >= fresh ? ' new' : ''}" style="left:${p.x}%;top:${p.y}%;font-size:${p.size}px;z-index:${p.row + 1}" title="${esc(g.name)}">${g.e}</span>`; }).join('');
  return `<div class="garden"><div class="gd-scene">${gardenBack()}${things}${n ? '' : '<span class="gd-empty">Every star you all earn helps the garden grow!</span>'}</div>
    <p class="gd-cap">🌻 Our family garden · ⭐ ${fam.stars.toLocaleString()}${next ? ` · next ${next.e} at ${next.at.toLocaleString()}` : ' · all grown!'}</p></div>`;
}

// ======================================================================== the sticker book
// A slot shows its sticker either way: got, with a white sticker edge and a little tilt; still to
// come, as a faint dark shape of itself, so a page looks like a collection to fill.
export function stickerSlot(e, have, { rare = false, title = '' } = {}) {
  let h = 0;
  for (const ch of String(e)) h = (h * 31 + ch.codePointAt(0)) % 997;
  return `<span class="slot-st${have ? ' got' : ''}${rare ? ' rare' : ''}"${have && title ? ` title="${esc(title)}"` : ''}${have ? '' : ' aria-label="not found yet"'}><i style="--t:${(h % 9) - 4}deg">${e}</i></span>`;
}
