// My World's meadow (world.js): the child's own place, there from the first day. The user, 2026-12-09:
// "the 'space' where the monsters and everything else are should be there from the start ... at least
// a meadow should be there to start with", and "everything be in icon in the 'world'". Drawn here, in
// the outlined style of art.js: the Monster Castle (a part more as monsters move in), the rocket's
// launch pad, the chess table, the garden bed, the egg's nest, the open sticker book and the path.
// The presents wait under a tree in front. The hills behind are Balloon Pop's (art.js skyArt), and they grow with the level as Balloon Pop's do
// (hills.js GROW). css/app.css places and moves it all. No state here.
import { ridgeUp } from './art.js';

const INK = '#2b2d42';
const r1 = (n) => Math.round(n * 10) / 10;

// Things on the hills stand on a ridge (art.js ridgeUp): their foot, as % of the hills' height.
export const onRidge = (ridge, t, drop = 0) => r1(ridgeUp(ridge, t) - drop);

// ======================================================================== the Monster Castle
// Where it will stand, dashed, until the first grown-up monster moves in; then a keep, and a part
// more as more move in. CASTLE_AT: how many live there for each next part: the keep, a tower, the
// other tower, flags, a tall middle tower, then banners and lit windows.
export const CASTLE_AT = [1, 2, 3, 5, 8, 12];
export const castleStage = (n) => CASTLE_AT.filter((k) => n >= k).length;
export const castleNext = (n) => CASTLE_AT.find((k) => k > n) ?? null;

// a wall from x0 to x1, standing on y = 0, up to top, with n merlons mh tall along it
function wallPath(x0, x1, top, n, mh = 7) {
  const w = (x1 - x0) / (2 * n - 1);
  let d = `M ${x0} 0 V ${top - mh}`;
  for (let i = 0; i < n; i++) {
    const a = x0 + 2 * i * w;
    d += ` H ${r1(a + w)}`;
    if (i < n - 1) d += ` V ${top} H ${r1(a + 2 * w)} V ${top - mh}`;
  }
  return `${d} V 0 Z`;
}
// an arched opening w wide and h tall, its foot at (x, y)
const arch = (x, y, w, h) => `M ${r1(x - w / 2)} ${y} V ${r1(y - h + w / 2)} A ${r1(w / 2)} ${r1(w / 2)} 0 0 1 ${r1(x + w / 2)} ${r1(y - h + w / 2)} V ${y} Z`;
const flag = (x, y, c) => `<path d="M ${x} ${y} V ${y - 14}" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/><path class="w-flag" d="M ${x} ${y - 14} L ${x + 13} ${y - 10} L ${x} ${y - 6} Z" fill="${c}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
const tower = (x, top, roofH, roof) => `<rect x="${x - 9}" y="${top}" width="18" height="${-top}" fill="#dee2e6" stroke="${INK}" stroke-width="3"/>
  <path d="${arch(x, top + 28, 7, 12)}" fill="${INK}" opacity=".7"/>
  <path d="M ${x - 13} ${top} L ${x} ${top - roofH} L ${x + 13} ${top} Z" fill="${roof}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
const KEEP = wallPath(-26, 26, -44, 4);

export function castleSVG(n) {
  const st = castleStage(n), box = 'viewBox="-56 -122 112 126"';
  if (!st) {
    const ghost = `${KEEP} M -47 0 V -64 H -29 V 0 M 29 0 V -64 H 47 V 0 M -51 -64 L -38 -88 L -25 -64 M 25 -64 L 38 -88 L 51 -64`;
    return `<svg class="w-art" ${box} aria-hidden="true">
      <path d="${ghost}" fill="#fff" fill-opacity=".35" stroke="${INK}" stroke-opacity=".22" stroke-width="7" stroke-linejoin="round"/>
      <path d="${ghost}" fill="none" stroke="#fff" stroke-width="3.2" stroke-dasharray="7 6" stroke-linejoin="round" stroke-linecap="round"/>
      ${[[-30, 9], [-15, 11], [1, 9], [16, 12], [30, 9]].map(([x, w]) => `<rect x="${x - w / 2}" y="-7" width="${w}" height="8" rx="3" fill="#ced4da" stroke="${INK}" stroke-width="2.2"/>`).join('')}
    </svg>`;
  }
  const lit = st >= 6 ? '#ffe066' : INK;
  return `<svg class="w-art" ${box} aria-hidden="true">
    ${st >= 5 ? `${flag(0, -106, '#ffd43b')}<rect x="-9" y="-82" width="18" height="40" fill="#dee2e6" stroke="${INK}" stroke-width="3"/><path d="${arch(0, -58, 7, 12)}" fill="${lit}" stroke="${INK}" stroke-width="1.5"/><path d="M -13 -82 L 0 -106 L 13 -82 Z" fill="#f783ac" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` : ''}
    ${st >= 2 ? tower(-38, -64, 24, '#845ef7') : ''}
    ${st >= 3 ? tower(38, -64, 24, '#845ef7') : ''}
    ${st >= 4 ? flag(-38, -88, '#ff6b6b') + flag(38, -88, '#4dabf7') : ''}
    <path d="${KEEP}" fill="#e9ecef" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    ${[-17, 17].map((x) => `<path d="${arch(x, -22, 7, 12)}" fill="${lit}" stroke="${INK}" stroke-width="1.5"/>`).join('')}
    ${st >= 6 ? [[-7, '#4dabf7'], [7, '#ff6b6b']].map(([x, c]) => `<path d="M ${x - 5} -42 H ${x + 5} V -30 L ${x} -33 L ${x - 5} -30 Z" fill="${c}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`).join('') : ''}
    <path d="${arch(0, 0, 16, 24)}" fill="#8d5524" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="4" cy="-10" r="1.6" fill="#ffd43b"/>
  </svg>`;
}

// ======================================================================== the other things
// The rocket's launch pad: the rocket (space-art.js) stands on it; a faint one until Rocket Ride.
export const PAD = `<svg class="w-art" viewBox="-40 -14 80 18" aria-hidden="true">
  <path d="M -30 -12 H 30 L 37 -5 H -37 Z" fill="#dee2e6" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M -37 -5 H 37 V 2 H -37 Z" fill="#ffd43b"/>
  <path d="${Array.from({ length: 8 }, (_, i) => { const x = r1(-33 + i * 8.5); return `M ${x} 2 L ${r1(x + 4)} -5 H ${r1(x + 8)} L ${r1(x + 4)} 2 Z`; }).join(' ')}" fill="${INK}"/>
  <path d="M -37 -5 H 37 V 2 H -37 Z" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
  <ellipse cx="0" cy="-8.5" rx="13" ry="2.4" fill="${INK}" opacity=".18"/>
</svg>`;

// The chess table: a board in perspective on a little wooden table (the pieces and animals: world.js).
export function tableSVG() {
  const y0 = -31, y1 = -17, rows = 3, cols = 8;
  const half = (y) => 30 + (8 * (y - y0)) / (y1 - y0); // the board widens toward us
  const x = (y, k) => r1(-half(y) + (2 * half(y) * k) / cols);
  const sq = [];
  for (let r = 0; r < rows; r++) {
    const ya = r1(y0 + ((y1 - y0) * r) / rows), yb = r1(y0 + ((y1 - y0) * (r + 1)) / rows);
    for (let c = r % 2; c < cols; c += 2) sq.push(`M ${x(ya, c)} ${ya} L ${x(ya, c + 1)} ${ya} L ${x(yb, c + 1)} ${yb} L ${x(yb, c)} ${yb} Z`);
  }
  return `<svg class="w-art" viewBox="-48 -34 96 38" aria-hidden="true">
    <ellipse cx="0" cy="1" rx="40" ry="3.5" fill="${INK}" opacity=".16"/>
    ${[-31, 25].map((x0) => `<rect x="${x0}" y="-12" width="6" height="13" rx="2" fill="#a0673a" stroke="${INK}" stroke-width="2.5"/>`).join('')}
    <path d="M -44 -17 H 44 V -11 Q 44 -9 42 -9 H -42 Q -44 -9 -44 -11 Z" fill="#c08552" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M -30 -31 H 30 L 38 -17 H -38 Z" fill="#fff4e6"/>
    <path d="${sq.join(' ')}" fill="#a0673a"/>
    <path d="M -30 -31 H 30 L 38 -17 H -38 Z" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
  </svg>`;
}

// The garden bed: what grows on it (one flower for every few things learned) is world.js's.
export const BED = `<svg class="w-art" viewBox="-56 -16 112 20" aria-hidden="true">
  <ellipse cx="0" cy="1" rx="52" ry="4" fill="${INK}" opacity=".14"/>
  <path d="M -52 0 C -50 -14 50 -14 52 0 Z" fill="#9c6b3c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M -38 -4 Q 0 -10 38 -4 M -24 -8.5 Q 0 -12 24 -8.5" stroke="#7a4f27" stroke-width="2.4" fill="none" stroke-linecap="round"/>
</svg>`;

// The egg's nest, and the egg still to come (before the first game of Monster Munch).
export const NEST = `<svg class="w-art" viewBox="-50 -22 100 26" aria-hidden="true">
  <ellipse cx="0" cy="-8" rx="44" ry="13" fill="#c8915a" stroke="${INK}" stroke-width="3"/>
  <ellipse cx="0" cy="-11" rx="32" ry="7" fill="#8d5a2b"/>
  <path d="M -40 -6 Q -20 2 2 -3 M -8 0 Q 16 5 40 -6 M -34 -14 Q -12 -8 12 -12 M 6 -15 Q 22 -10 36 -13" stroke="#a87445" stroke-width="2.4" fill="none" stroke-linecap="round"/>
</svg>`;
export const GHOST_EGG = `<svg class="w-art" viewBox="0 0 60 76" aria-hidden="true"><path d="M 30 3 C 12 3 4 34 4 48 C 4 64 16 73 30 73 C 44 73 56 64 56 48 C 56 34 48 3 30 3 Z" fill="#fff" fill-opacity=".45" stroke="#fff" stroke-width="3" stroke-dasharray="6 5"/><text x="30" y="54" text-anchor="middle" font-size="30" font-weight="900" fill="#fff">?</text></svg>`;

// The sticker book, open: the newest stickers sit on its pages (world.js).
export const BOOK = `<svg class="w-art" viewBox="-60 -40 120 44" aria-hidden="true">
  <ellipse cx="0" cy="1" rx="54" ry="4" fill="${INK}" opacity=".14"/>
  <path d="M -57 -1 L -51 -33 Q -25 -39 0 -31 Q 25 -39 51 -33 L 57 -1 Q 28 -7 0 1 Q -28 -7 -57 -1 Z" fill="#ff922b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M -51 -5 L -46 -34 Q -23 -39 0 -30 V -2 Q -25 -10 -51 -5 Z M 51 -5 L 46 -34 Q 23 -39 0 -30 V -2 Q 25 -10 51 -5 Z" fill="#fff" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
</svg>`;

// The path across the meadow, from the front up to the hills, narrowing as it goes.
export const PATH = `<svg class="w-path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
  <path d="M 37 100 C 42 80 58 68 50 50 C 43 35 31 20 33 0 L 34 0 C 34 20 48 35 57 50 C 65 68 51 82 61 100 Z" fill="#f2dfb8" stroke="#d6b886" stroke-width="1.5" vector-effect="non-scaling-stroke"/>
  <g fill="#e2c79a">${[[46, 92, 1.6], [52, 80, 1.3], [51, 62, 1.1], [47, 44, 0.9], [40, 28, 0.7], [35, 12, 0.5]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r * 1.6}" ry="${r}"/>`).join('')}</g>
</svg>`;

// The sun: the level sits in the middle of it, in its ring (world.js).
export const SUN = `<svg class="w-art w-rays" viewBox="-60 -60 120 120" aria-hidden="true">
  <circle r="58" fill="#fff6c8" opacity=".4"/>
  <g class="w-spin">${Array.from({ length: 12 }, (_, i) => `<path d="M -6 -37 L 0 -55 L 6 -37 Z" fill="#ffd43b" stroke="#f59f00" stroke-width="2" stroke-linejoin="round" transform="rotate(${i * 30})"/>`).join('')}</g>
  <circle r="39" fill="#ffd43b" stroke="#e8890c" stroke-width="3.5"/>
</svg>`;

// ======================================================================== the present tree
// The user, 2026-12-09: presents "shouldn't be on the top. They should be piled up somewhere like under
// a tree ... in the meadow ... and stacked up and clickable there". So they wait under this tree, the
// pile one present higher for each (six drawn at most; the tag says how many), and the tree is there
// from the first day, a dashed present at its foot where the first will be.
const LEAF = '#5cb85c', LEAF2 = '#3f9a46', TRUNK = '#9a6a3f';
const WRAP = [['#ff6b6b', '#ffd43b'], ['#4dabf7', '#fff3bf'], ['#ffd43b', '#fa5252'], ['#69db7c', '#9775fa'], ['#b197fc', '#ffe066'], ['#ff8fab', '#74c0fc']];
// each present: [middle, foot, width, height]: in front of the trunk, to its right, to its left, then on
// those (a lid is LID tall)
const LID = 6;
const PILE = [[-4, 0, 34, 26], [27, 0, 26, 20], [-35, 0, 24, 18], [-4, -32, 26, 19], [27, -26, 20, 15], [-3, -57, 18, 14]];
const CANOPY = [[-32, -62, 26], [8, -64, 26], [-12, -86, 30], [-14, -56, 22]];
const BAUBLES = [[-36, -70, '#ff6b6b'], [2, -94, '#ffd43b'], [16, -64, '#4dabf7'], [-24, -92, '#f783ac'], [-12, -66, '#ffd43b']];
function present([x, y, w, h], [box, rib]) {
  const L = r1(x - w / 2), T = y - h, lt = T - LID, rw = r1(Math.max(4.4, w * 0.17)), rx = r1(x - rw / 2);
  const bw = r1(Math.max(9, w * 0.42)), bh = r1(Math.max(7, h * 0.42));
  return `<g class="w-pr">
    <rect x="${L}" y="${T}" width="${w}" height="${h}" rx="2" fill="${box}" stroke="${INK}" stroke-width="2.4"/>
    <rect x="${rx}" y="${T}" width="${rw}" height="${h}" fill="${rib}" stroke="${INK}" stroke-width="1.3"/>
    <rect x="${L - 2}" y="${lt}" width="${w + 4}" height="${LID}" rx="2" fill="${box}" stroke="${INK}" stroke-width="2.4"/>
    <rect x="${rx}" y="${lt}" width="${rw}" height="${LID}" fill="${rib}" stroke="${INK}" stroke-width="1.3"/>
    <path d="M ${x} ${lt} C ${r1(x - bw * 0.8)} ${r1(lt - bh)} ${r1(x - bw)} ${r1(lt - 1)} ${x} ${lt} C ${r1(x + bw * 0.8)} ${r1(lt - bh)} ${r1(x + bw)} ${r1(lt - 1)} ${x} ${lt} Z" fill="${rib}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
  </g>`;
}
const GHOST_GIFT = (() => {
  const [x, y, w, h] = PILE[0], L = x - w / 2, T = y - h;
  return `<path d="M ${L} ${y} V ${T} H ${L + w} V ${y} Z M ${L - 2} ${T} V ${T - LID} H ${L + w + 2} V ${T}" fill="#fff" fill-opacity=".4" stroke="#fff" stroke-width="2.6" stroke-dasharray="6 4" stroke-linejoin="round"/>
    <text x="${x}" y="${y - 7}" text-anchor="middle" font-size="17" font-weight="900" fill="#fff">?</text>`;
})();
export function presentTree(n) {
  const k = Math.min(n, PILE.length), back = [2, 0, 1, 3, 4, 5].filter((i) => i < k); // back to front
  return `<svg class="w-art" viewBox="-64 -120 108 124" aria-hidden="true">
    <ellipse cx="-6" cy="1" rx="50" ry="4" fill="${INK}" opacity=".14"/>
    <path d="M -20 2 L -18.5 -44 L -5.5 -44 L -4 2 Z" fill="${TRUNK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    ${CANOPY.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${LEAF}" stroke="${INK}" stroke-width="6"/>`).join('')}
    ${CANOPY.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${LEAF}"/>`).join('')}
    <circle cx="-26" cy="-100" r="7" fill="#fff" opacity=".35"/>
    <path d="M 8 -48 Q 20 -52 28 -66" stroke="${LEAF2}" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${BAUBLES.map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${c}" stroke="${INK}" stroke-width="1.6"/>`).join('')}
    ${k ? back.map((i) => present(PILE[i], WRAP[i])).join('') : GHOST_GIFT}
  </svg>`;
}

// A tuft of grass, for the meadow.
export const TUFT = `<svg class="w-art" viewBox="-12 -14 24 15" aria-hidden="true"><path d="M -7 0 L -10 -9 M -2 0 L -3 -13 M 3 0 L 4 -12 M 8 0 L 11 -8" stroke="#4f9a32" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>`;
