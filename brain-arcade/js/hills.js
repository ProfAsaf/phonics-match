// Balloon Pop's hills grow with the child. The user asked on 2026-12-08 how the game itself changes
// as a child does better; before this the scene never changed. Now:
// - every bubble friend the child has freed lives on the hills (the album, bubble-album.js), the
//   first ones big in the front meadow, later ones farther back. A friend freed again hops; a new
//   one jumps in, there and then.
// - each new level (milestones.js levelOf: things learned) brings something to the sky or the hills:
//   a kite at level 2, birds at 3, a windmill at 4, a hot air balloon at 5, a little house at 6, a
//   Ferris wheel at 7, a rainbow at 8, a castle at 9, a second balloon at 10. They move (the kite
//   sways, the sails and the wheel turn, the smoke rises). New ones arrive with a sparkle the first
//   round they are there (rec.sceneSeen, a list, so two devices' lists merge).
// - the child's own monsters walk along the far hills, and their rocket flies over now and then (the
//   user's idea, 2026-12-08: lifeArt).
// Drawn in the outlined style of art.js; css/art.css places and moves them. No state here.
import { ridgeUp } from './art.js';
import { FRIENDS, rarityOf } from './bubble-album.js';
import { monsterSVG } from './monster-art.js';
import { isEgg } from './monster-pet.js';
import { rocketSVG } from './space-art.js';

const INK = '#2b2d42';
const r1 = (n) => Math.round(n * 10) / 10;

const KITE = `<svg class="gw-svg" viewBox="0 0 100 240" aria-hidden="true">
  <path d="M 34 50 Q 62 150 100 240" fill="none" stroke="#fff" stroke-width="1.6" opacity=".8"/>
  <path d="M 34 78 C 24 96 44 108 34 126 C 26 140 42 152 36 168" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
  ${[[30, 98, '#74c0fc'], [38, 126, '#ffd43b'], [34, 152, '#8ce99a']].map(([x, y, c]) => `<path d="M ${x - 8} ${y - 5} L ${x} ${y} L ${x - 8} ${y + 5} Z M ${x + 8} ${y - 5} L ${x} ${y} L ${x + 8} ${y + 5} Z" fill="${c}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`).join('')}
  <path d="M 34 4 L 34 34 L 8 34 Z M 34 34 L 60 34 L 34 78 Z" fill="#ffd43b"/><path d="M 34 4 L 60 34 L 34 34 Z M 8 34 L 34 34 L 34 78 Z" fill="#ff6b6b"/>
  <path d="M 34 4 V 78 M 8 34 H 60" stroke="${INK}" stroke-width="1.6" opacity=".55"/>
  <path d="M 34 4 L 60 34 L 34 78 L 8 34 Z" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
</svg>`;

const BIRD = `<svg class="gw-bird" viewBox="0 0 40 20" aria-hidden="true"><path d="M 2 13 Q 11 2 20 12 Q 29 2 38 13" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// colours from --h1 / --h2, so the second balloon can differ
const BALLOON = `<svg class="gw-svg" viewBox="-40 -46 80 104" aria-hidden="true">
  <path d="M -9 29 L -8 43 M 9 29 L 8 43" stroke="${INK}" stroke-width="2"/>
  <path d="M 0 -44 C 26 -44 38 -24 36 -6 C 34 12 16 22 10 30 L -10 30 C -16 22 -34 12 -36 -6 C -38 -24 -26 -44 0 -44 Z" class="h1" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M 0 -44 C 13 -40 17 -10 6 30 L -6 30 C -17 -10 -13 -40 0 -44 Z" class="h2" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M -20 -38 C -30 -16 -22 10 -10 30 M 20 -38 C 30 -16 22 10 10 30" fill="none" stroke="${INK}" stroke-width="2" opacity=".5"/>
  <ellipse cx="-18" cy="-22" rx="5" ry="10" fill="#fff" opacity=".35" transform="rotate(20 -18 -22)"/>
  <rect x="-10" y="42" width="20" height="13" rx="3" fill="#c08552" stroke="${INK}" stroke-width="3"/><path d="M -10 48 H 10" stroke="${INK}" stroke-width="1.5" opacity=".5"/>
</svg>`;

const MILL = `<svg class="gw-svg" viewBox="-40 -104 80 108" aria-hidden="true">
  <path d="M -13 2 L -9 -62 L 9 -62 L 13 2 Z" fill="#fff4e6" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M -12 -61 Q 0 -78 12 -61 Z" fill="#e8590c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M -4 2 V -9 Q 0 -15 4 -9 V 2" fill="#c08552" stroke="${INK}" stroke-width="2"/><circle cx="0" cy="-36" r="4" fill="#a5d8ff" stroke="${INK}" stroke-width="2"/>
  <g class="gw-turn">${[0, 90, 180, 270].map((a) => `<g transform="rotate(${a} 0 -66)"><path d="M -1.6 -66 V -100 H 1.6 V -66 Z" fill="${INK}"/><path d="M 1.6 -71 H 11 V -98 H 1.6 Z" fill="#fff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></g>`).join('')}</g>
  <circle cx="0" cy="-66" r="4.5" fill="#ffd43b" stroke="${INK}" stroke-width="2"/>
</svg>`;

const HOUSE = `<svg class="gw-svg" viewBox="-36 -66 72 68" aria-hidden="true">
  <g class="gw-smoke">${[0, 1, 2].map((i) => `<circle cx="16" cy="-60" r="4.5" fill="#fff" stroke="#ced4da" stroke-width="1.5" style="animation-delay:${i}s"/>`).join('')}</g>
  <rect x="12" y="-56" width="8" height="16" fill="#e8590c" stroke="${INK}" stroke-width="2.5"/>
  <rect x="-24" y="-34" width="48" height="36" fill="#fff4e6" stroke="${INK}" stroke-width="3"/>
  <path d="M -30 -32 L 0 -58 L 30 -32 Z" fill="#ff6b6b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <rect x="-6" y="-18" width="12" height="20" rx="2" fill="#c08552" stroke="${INK}" stroke-width="2"/>
  ${[-14, 14].map((x) => `<rect x="${x - 5}" y="-27" width="10" height="10" fill="#ffe066" stroke="${INK}" stroke-width="2"/><path d="M ${x} -27 V -17 M ${x - 5} -22 H ${x + 5}" stroke="${INK}" stroke-width="1.3"/>`).join('')}
</svg>`;

const WHEEL = `<svg class="gw-svg" viewBox="-46 -100 92 104" aria-hidden="true">
  <path d="M -26 2 L 0 -52 L 26 2 M -15 -20 H 15" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
  <g class="gw-turn slow"><circle cx="0" cy="-52" r="40" fill="none" stroke="${INK}" stroke-width="6"/><circle cx="0" cy="-52" r="40" fill="none" stroke="#f783ac" stroke-width="3"/>
    ${Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4, x = r1(40 * Math.cos(a)), y = r1(-52 + 40 * Math.sin(a)); return `<path d="M 0 -52 L ${x} ${y}" stroke="${INK}" stroke-width="1.6" opacity=".7"/><circle cx="${x}" cy="${y}" r="6" fill="${['#ffd43b', '#74c0fc', '#8ce99a', '#ff8787'][i % 4]}" stroke="${INK}" stroke-width="2"/>`; }).join('')}</g>
  <circle cx="0" cy="-52" r="4" fill="#ffd43b" stroke="${INK}" stroke-width="2"/>
</svg>`;

const CASTLE = `<svg class="gw-svg" viewBox="-50 -92 100 94" aria-hidden="true">
  ${[-36, 36].map((x) => `<path class="gw-flag" d="M ${x} -76 V -90 L ${x + 11} -86 L ${x} -82" fill="#ff6b6b" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`).join('')}
  <path d="M -30 2 V -36 H -22 V -30 H -14 V -36 H -6 V -30 H 6 V -36 H 14 V -30 H 22 V -36 H 30 V 2 Z" fill="#e9ecef" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  ${[-36, 36].map((x) => `<rect x="${x - 8}" y="-56" width="16" height="58" fill="#dee2e6" stroke="${INK}" stroke-width="3"/><path d="M ${x - 11} -56 L ${x} -78 L ${x + 11} -56 Z" fill="#845ef7" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M ${x - 2.5} -36 V -44 Q ${x} -48 ${x + 2.5} -44 V -36 Z" fill="${INK}"/>`).join('')}
  <path d="M -9 2 V -12 Q 0 -24 9 -12 V 2 Z" fill="#8d5524" stroke="${INK}" stroke-width="2.5"/>
</svg>`;

// What each level brings. sky: placed in the sky (css); ridge: standing on that ridge at t across,
// h% of the landscape tall (aspect: the picture's).
export const GROW = [
  { id: 'kite', lv: 2, say: 'A kite', sky: KITE },
  { id: 'birds', lv: 3, say: 'Birds', sky: `<span class="gw-flock">${BIRD}${BIRD}${BIRD}</span>` },
  { id: 'mill', lv: 4, say: 'A windmill', ridge: 'far', t: 0.53, h: 30, drop: 1, art: MILL, ar: '80 / 108' },
  { id: 'hab', lv: 5, say: 'A hot air balloon', sky: BALLOON },
  { id: 'house', lv: 6, say: 'A little house', ridge: 'mid', t: 0.33, h: 17, drop: 2, art: HOUSE, ar: '72 / 68' },
  { id: 'wheel', lv: 7, say: 'A Ferris wheel', ridge: 'far', t: 0.69, h: 32, drop: 1, art: WHEEL, ar: '92 / 104' },
  { id: 'rainbow', lv: 8, say: 'A rainbow', sky: '' }, // the scene's own rainbow (art.js), shown
  { id: 'castle', lv: 9, say: 'A castle', ridge: 'far', t: 0.3, h: 24, drop: 1, art: CASTLE, ar: '100 / 94' },
  { id: 'hab2', lv: 10, say: 'Another hot air balloon', sky: BALLOON },
];
export const growFor = (level) => GROW.filter((g) => g.lv <= level);
export const nextGrow = (level) => GROW.find((g) => g.lv > level) || null;

// The things a level brings, as markup: sky (before the hills), ground (inside them). fresh: the ids
// not seen before (they arrive with a sparkle). rainbow: the scene shows its rainbow. skip: ids left
// out (My World has its own castle, and keeps the hill in front of it clear).
export function growArt(level, seen = [], skip = []) {
  const have = growFor(level).filter((g) => !skip.includes(g.id)), fresh = have.filter((g) => !seen.includes(g.id)).map((g) => g.id);
  const cls = (g) => `gw gw-${g.id}${fresh.includes(g.id) ? ' arrive' : ''}`;
  const sky = have.filter((g) => g.sky).map((g) => `<span class="${cls(g)}">${g.sky}</span>`).join('');
  const ground = have.filter((g) => g.art).map((g) => `<span class="pr ${cls(g)}${g.ridge === 'far' ? ' far' : ''}" style="left:${r1(g.t * 100)}%;bottom:${r1(ridgeUp(g.ridge, g.t) - g.drop)}%;height:${g.h}%;aspect-ratio:${g.ar}">${g.art}</span>`).join('');
  return { sky, ground, fresh, rainbow: have.some((g) => g.id === 'rainbow') };
}

// Where the friends stand: the front of the meadow first (big), then the hills behind (smaller), each
// row filled from scattered spots so a few friends spread out rather than queue up. One spot per friend
// in the album. [left %, bottom %, size (% of the landscape's height)]
const ROWS = [['near', 16, 11.5, 3], ['mid', 14, 8.5, 2], ['far', 14, 6, 1]];
const spread = (n) => { // 0, n/2, n/4, 3n/4... (bit-reversed), so each next spot is far from the last
  const out = [], seen = new Set();
  for (let step = n; out.length < n; step = Math.max(1, Math.floor(step / 2))) for (let i = 0; i < n; i += step) if (!seen.has(i)) { seen.add(i); out.push(i); }
  return out;
};
export const SPOTS = ROWS.flatMap(([ridge, n, size, drop], row) => spread(n).map((i) => {
  const t = 0.05 + (0.9 * (i + 0.5)) / n + (((i * 37 + row * 11) % 7) - 3) / 400;
  return [r1(t * 100), r1(ridgeUp(ridge, t) - drop), size];
})).slice(0, FRIENDS.length);

export function friendHTML(e, i, cls = '') {
  const [left, bottom, size] = SPOTS[i % SPOTS.length];
  return `<span class="hf r${rarityOf(e)}${cls ? ` ${cls}` : ''}" data-e="${e}" style="left:${left}%;bottom:${bottom}%;--s:${size};--dl:${-((i * 0.37) % 2.4).toFixed(2)}s">${e}</span>`;
}
// found: { emoji: times }, in the order they were found
export const friendsHTML = (found = {}) => Object.keys(found).filter((e) => found[e] > 0).slice(0, SPOTS.length).map((e, i) => friendHTML(e, i)).join('');

// The monsters walking the far hills: the one being raised (once hatched), then the Monster Castle's
// newest; three at most, and for a team the children take turns. Each walks its own stretch of the
// far ridge and back, slowly, waddling (its path is its own @keyframes, made here, so it follows the
// ridge up and down). The rocket: the first child's who has played Rocket Ride, built as they built it.
// kids: the players (a team: each child). ground goes in the hills, just after the land (so the
// nearer trees stand in front); sky goes behind the hills.
const WALKS = [[0.08, 0.3, 30], [0.6, 0.9, 37], [0.36, 0.56, 26]]; // [from t, to t, seconds one way]
export const WALK_MAX = WALKS.length;
const MON_H = 13; // a walking monster's height, % of the landscape, but never under MON_MIN px: on a
const MON_MIN = 15; // phone with a tall question and the number pad the landscape is a thin strip, and 13% was a 7 px speck (live, 2026-12-08)
export function lifeArt(kids = []) {
  const lists = kids.map((p) => {
    const pet = p?.pet;
    if (!pet) return [];
    return [...(pet.cur && !isEgg(pet.cur) ? [pet.cur] : []), ...[...(pet.family || [])].reverse()];
  });
  const mons = [];
  for (let i = 0; mons.length < WALK_MAX && lists.some((l) => l.length > i); i++) for (const l of lists) if (l[i] && mons.length < WALK_MAX) mons.push(l[i]);
  const at = (t) => `left: ${r1(t * 100)}%; bottom: ${r1(ridgeUp('far', t) - 1.1)}%;`;
  const keys = [];
  const walkers = mons.map((m, i) => {
    const [a, b, secs] = WALKS[i];
    const stops = Array.from({ length: 9 }, (_, k) => `${r1(6 + k * 11)}% { ${at(a + ((b - a) * k) / 8)} }`); // a moment's rest at each end
    keys.push(`@keyframes hw${i} { 0% { ${at(a)} } ${stops.join(' ')} 100% { ${at(b)} } }`);
    return `<span class="hw" style="${at(a)}height:max(${MON_H}%, ${MON_MIN}px);animation-name:hw${i};animation-duration:${secs}s;animation-delay:-${r1(i * 7.3)}s">${monsterSVG(m, { big: true })}</span>`;
  });
  // (My World makes an empty trip just by showing the rocket card, so: one with some flying in it)
  const flier = kids.find((p) => p?.trip && (p.trip.flights || 0) + (p.trip.leg || 0) + (p.trip.fuel || 0) + (p.trip.dust || 0) > 0);
  return {
    monsters: mons.length,
    ground: walkers.length ? `<style>${keys.join(' ')}</style>${walkers.join('')}` : '',
    sky: flier ? `<span class="hl-rocket"><i>${rocketSVG(flier.trip.parts || {})}</i></span>` : '',
  };
}
