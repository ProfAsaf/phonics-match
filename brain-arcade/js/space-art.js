// Drawings for Rocket Ride: the rocket, a planet for each stop, and the alien friends. SVG strings,
// in the same chunky outlined style as the pet monsters.
import { rng, PARTS } from './space.js';

const INK = '#2b2d42';
let uid = 0;

// The rocket, from the parts on it (trip.parts): paint, fins, flame and window.
const part = (kind, id) => PARTS[kind].find((p) => p.id === id) || PARTS[kind].find((p) => !p.team);
const star5 = (x, y, R) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? R * 0.45 : R; return `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
export function rocketSVG(parts = {}) {
  const id = ++uid;
  const paint = part('paint', parts.paint), flame = part('flame', parts.flame), fins = parts.fins || 'classic', win = parts.window || 'round';
  const col = paint.rainbow ? `url(#rb${id})` : paint.c;
  const defs = paint.rainbow || flame.rainbow ? `<defs><linearGradient id="rb${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6b6b"/><stop offset=".25" stop-color="#ffd43b"/><stop offset=".5" stop-color="#51cf66"/><stop offset=".75" stop-color="#4dabf7"/><stop offset="1" stop-color="#9775fa"/></linearGradient></defs>` : '';
  const flames = flame.rainbow
    ? `<path d="M 19 82 Q 30 118 41 82 Z" fill="#fa5252"/><path d="M 22 82 Q 30 110 38 82 Z" fill="#ffd43b"/><path d="M 25 82 Q 30 101 35 82 Z" fill="#4dabf7"/>`
    : `<path d="M 20 82 Q 30 116 40 82 Z" fill="${flame.c[0]}"/><path d="M 25 82 Q 30 101 35 82 Z" fill="${flame.c[1]}"/>`;
  const finPath = {
    classic: 'M 17 56 L 4 84 Q 10 86 18 80 Z M 43 56 L 56 84 Q 50 86 42 80 Z',
    swept: 'M 17 44 L -5 72 L -5 93 L 5 82 L 18 80 Z M 43 44 L 65 72 L 65 93 L 55 82 L 42 80 Z',
    stars: 'M 17 56 L 4 84 Q 10 86 18 80 Z M 43 56 L 56 84 Q 50 86 42 80 Z',
    wings: 'M 17 46 C -4 52 -8 78 0 88 L 18 78 Z M 43 46 C 64 52 68 78 60 88 L 42 78 Z',
  }[fins] || '';
  const finStars = fins === 'stars' ? `<polygon points="${star5(3, 81, 10)}" fill="#ffd43b" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><polygon points="${star5(57, 81, 10)}" fill="#ffd43b" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` : '';
  const finStripes = fins === 'swept' ? '<path d="M 14.5 56 L 1 73.5 L 1 80 L 13.5 64.5 Z M 45.5 56 L 59 73.5 L 59 80 L 46.5 64.5 Z" fill="#ffd43b"/>' : ''; // (Speedy fins: racing stripes)
  const windowArt = {
    round: `<circle cx="30" cy="44" r="8.5" fill="#74c0fc" stroke="${INK}" stroke-width="3.5"/><circle cx="27" cy="41" r="2.6" fill="#fff"/>`,
    star: `<polygon points="${star5(30, 45, 11)}" fill="#74c0fc" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="27" cy="42" r="2" fill="#fff"/>`,
    heart: `<path d="M 30 54 C 18 45 20 34 26 35 C 28 35 30 37 30 39 C 30 37 32 35 34 35 C 40 34 42 45 30 54 Z" fill="#ff8fab" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
    pilot: `<circle cx="30" cy="44" r="9.5" fill="#74c0fc" stroke="${INK}" stroke-width="3.5"/><circle cx="30" cy="46" r="6" fill="#8ce99a" stroke="${INK}" stroke-width="1.5"/><circle cx="28" cy="45" r="1.4" fill="${INK}"/><circle cx="32" cy="45" r="1.4" fill="${INK}"/><path d="M 30 40 L 30 36" stroke="${INK}" stroke-width="1.5"/><circle cx="30" cy="35" r="1.6" fill="#ffd43b"/>`,
  }[win] || '';
  return `<svg viewBox="0 0 60 112" class="rocket-svg" aria-hidden="true">${defs}
  <g class="r-flame">${flames}</g>
  <path d="${finPath}" fill="${col}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${finStars}${finStripes}
  <path d="M 30 4 C 45 18 47 44 44 82 L 16 82 C 13 44 15 18 30 4 Z" fill="#f8f9fa" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M 30 4 C 37 11 41 18 43 27 L 17 27 C 19 18 23 11 30 4 Z" fill="${col}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M 15.5 66 L 44.5 66" stroke="${col}" stroke-width="6"/>
  ${windowArt}
  <path d="M 30 82 L 30 74" stroke="${INK}" stroke-width="3" opacity=".25"/>
</svg>`;
}
export const ROCKET_SVG = rocketSVG();
// one part up close, for the garage's big buttons: the same drawing, seen through a smaller window
const CLOSE = { paint: '-3 1 66 72', fins: '-9 40 78 54', flame: '7 72 46 44', window: '11 27 38 34' };
export const partSVG = (parts, kind) => rocketSVG(parts).replace('viewBox="0 0 60 112"', `viewBox="${CLOSE[kind]}"`);

// Planets: a disc with its own markings, clipped to the disc, with an outline. Size: viewBox 100.
const PL = {
  moon: { c: ['#efeadf', '#c9c1ae'], f: (r) => craters(r, '#b5ac98', 7) },
  mars: { c: ['#ff8a5c', '#c2452a'], f: (r) => `<path d="M 8 58 Q 30 50 46 62 T 92 56 L 92 72 Q 60 80 30 70 T 8 74 Z" fill="#a83822" opacity=".55"/><path d="M 26 34 Q 40 28 50 38 Q 40 46 26 34 Z" fill="#a83822" opacity=".5"/><ellipse cx="50" cy="9" rx="20" ry="7" fill="#fff"/>` },
  ceres: { c: ['#c9c0b4', '#8d8478'], f: (r) => `${craters(r, '#7a7166', 6)}<circle cx="58" cy="40" r="3.5" fill="#fff"/><circle cx="63" cy="43" r="2" fill="#fff"/>` },
  jupiter: { c: ['#f5dcbc', '#c98b5b'], f: () => `<path d="M 0 22 H 100 V 31 H 0 Z M 0 42 H 100 V 50 H 0 Z M 0 62 H 100 V 70 H 0 Z M 0 78 H 100 V 83 H 0 Z" fill="#c98b5b" opacity=".75"/><path d="M 0 36 H 100 V 39 H 0 Z" fill="#fff" opacity=".5"/><ellipse cx="64" cy="66" rx="11" ry="6.5" fill="#c0392b" stroke="#8e2a1f" stroke-width="2"/>` },
  europa: { c: ['#fbf3e2', '#d9c7a4'], f: () => `<path d="M 10 30 Q 40 42 60 20 T 96 30 M 4 60 Q 34 48 52 70 T 96 66 M 30 10 Q 36 50 24 92 M 70 8 Q 62 50 78 94" fill="none" stroke="#b5654a" stroke-width="2.5" opacity=".7"/>` },
  saturn: { c: ['#f6e3a8', '#d1a95c'], ring: '#e0c27a', f: () => `<path d="M 0 34 H 100 V 40 H 0 Z M 0 56 H 100 V 61 H 0 Z" fill="#c9a050" opacity=".6"/>` },
  titan: { c: ['#ffd27f', '#d98a2b'], f: () => `<ellipse cx="50" cy="30" rx="60" ry="14" fill="#fff" opacity=".22"/><ellipse cx="40" cy="70" rx="50" ry="10" fill="#b86b1c" opacity=".3"/>` },
  uranus: { c: ['#c8f4f7', '#6cc9d3'], f: () => `<path d="M 47 0 V 100 M 53 0 V 100" stroke="#fff" stroke-width="2.5" opacity=".45"/>` },
  neptune: { c: ['#7ea6ff', '#2f55c8'], f: () => `<ellipse cx="38" cy="56" rx="11" ry="6" fill="#1d3a91"/><path d="M 14 34 Q 40 30 66 36 M 30 76 Q 56 72 84 78" stroke="#dbe7ff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>` },
  pluto: { c: ['#e2c4a0', '#a87b55'], f: () => `<path d="M 60 76 C 40 64 34 50 44 42 C 52 36 58 42 60 48 C 62 42 70 36 77 42 C 86 50 80 64 60 76 Z" fill="#fbf1e2"/>${craters(rng(4), '#8f6544', 3)}` },
  comet: { c: ['#f1fbff', '#a5d8ff'], tail: true, f: () => `<circle cx="40" cy="40" r="8" fill="#fff" opacity=".8"/>` },
  proxima: { c: ['#ffd8a8', '#ff5d3a'], star: true, f: () => `<circle cx="36" cy="60" r="7" fill="#e8402a" opacity=".5"/><circle cx="66" cy="34" r="5" fill="#e8402a" opacity=".45"/>` },
  candy: { c: ['#ffd6ea', '#f06595'], f: () => `<path d="M -10 20 L 110 -20 L 110 -4 L -10 36 Z M -10 52 L 110 12 L 110 28 L -10 68 Z M -10 84 L 110 44 L 110 60 L -10 100 Z" fill="#fff" opacity=".85"/>` },
  jelly: { c: ['#b2f2bb', '#37b24d'], f: () => `<circle cx="34" cy="62" r="7" fill="#fff" opacity=".5"/><circle cx="62" cy="72" r="4" fill="#fff" opacity=".5"/><circle cx="68" cy="44" r="5" fill="#fff" opacity=".4"/><ellipse cx="34" cy="26" rx="16" ry="7" fill="#fff" opacity=".55" transform="rotate(-25 34 26)"/>` },
  dino: { c: ['#8ce99a', '#2f9e44'], emoji: '🦕', f: () => `<path d="M 6 44 Q 30 34 44 46 T 80 40 L 100 60 L 100 100 L 0 100 L 0 60 Z" fill="#74c0fc" opacity=".8"/><path d="M 56 30 L 64 14 L 72 30 Z" fill="#a9502a"/><circle cx="64" cy="12" r="4" fill="#ff922b"/>` },
  crystal: { c: ['#e5dbff', '#7950f2'], f: () => `<path d="M 50 4 L 70 40 L 50 96 L 30 40 Z M 4 50 L 30 40 L 50 96 Z M 96 50 L 70 40 L 50 96 Z" fill="#fff" opacity=".25" stroke="#fff" stroke-width="1.5"/>` },
  bubble: { c: ['#e3fafc', '#66d9e8'], f: () => [[30, 30, 10], [62, 26, 7], [52, 62, 13], [24, 70, 6], [78, 58, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width="2.5"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.2}" fill="#fff"/>`).join('') },
  robot: { c: ['#dee2e6', '#868e96'], f: () => `<path d="M 0 36 H 100 M 0 66 H 100 M 34 0 V 36 M 66 36 V 66 M 40 66 V 100" stroke="#495057" stroke-width="2.5"/>${[[18, 18], [80, 50], [24, 82], [58, 20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#495057"/>`).join('')}<circle cx="50" cy="52" r="7" fill="#ffd43b" stroke="#495057" stroke-width="2"/>` },
  rainbow: { c: ['#fff', '#fff'], f: () => ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#4dabf7', '#9775fa'].map((col, i) => `<rect x="0" y="${i * 17}" width="100" height="17" fill="${col}"/>`).join('') },
  music: { c: ['#c3fae8', '#20c997'], f: () => `<text x="30" y="46" font-size="26" fill="#087f5b" opacity=".75">♪</text><text x="56" y="76" font-size="30" fill="#087f5b" opacity=".75">♫</text>` },
  // deep space
  mercury: { c: ['#d6cfc7', '#8c8278'], f: (r) => craters(r, '#776d63', 9) },
  venus: { c: ['#fff1c2', '#e0a33e'], f: () => `<path d="M -4 30 Q 30 20 60 32 T 104 28 M -4 52 Q 34 44 64 56 T 104 50 M -4 74 Q 30 66 62 78 T 104 72" fill="none" stroke="#fff" stroke-width="7" opacity=".45" stroke-linecap="round"/>` },
  phobos: { c: ['#b8a99a', '#6e5f52'], blob: true, f: (r) => craters(r, '#5c4e42', 5) },
  io: { c: ['#fff3a3', '#e0b31f'], f: () => `${[[30, 34, 6, '#e8590c'], [62, 28, 4, '#c92a2a'], [54, 62, 7, '#e8590c'], [26, 70, 4, '#5c3d1e'], [76, 54, 5, '#c92a2a']].map(([x, y, rr, c]) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="${c}" opacity=".8"/>`).join('')}` },
  ganymede: { c: ['#d0c6b8', '#7d7062'], f: () => `<path d="M 10 40 Q 40 30 70 44 L 90 70 Q 60 60 30 76 Z" fill="#a69886" opacity=".7"/><circle cx="66" cy="30" r="6" fill="#fff" opacity=".6"/>` },
  callisto: { c: ['#a39383', '#4e4237'], f: (r) => `${craters(r, '#2e261f', 10)}${craters(rng(9), '#e9e1d6', 6)}` },
  enceladus: { c: ['#ffffff', '#c5e9f7'], plume: true, f: () => `<path d="M 30 70 L 40 60 M 44 74 L 52 62 M 58 76 L 64 66" stroke="#74c0fc" stroke-width="3" stroke-linecap="round"/>` },
  miranda: { c: ['#e3e0ee', '#8d87a8'], f: () => `<path d="M 10 30 L 40 44 L 30 70 L 60 80 M 50 10 L 70 40 L 92 46" fill="none" stroke="#5f5880" stroke-width="3.5" opacity=".7"/>` },
  triton: { c: ['#ffe3ec', '#c98fa6'], f: () => `<path d="M 0 60 Q 50 50 100 62 V 100 H 0 Z" fill="#fff" opacity=".45"/>${[[30, 40], [62, 34], [46, 54]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#7a4d5f" opacity=".6"/>`).join('')}` },
  charon: { c: ['#cfc9c2', '#7a726b'], f: () => `<ellipse cx="50" cy="14" rx="26" ry="12" fill="#8b3a2b" opacity=".6"/>` },
  halley: { c: ['#f1fbff', '#99e9f2'], tail: true, f: () => `<circle cx="40" cy="40" r="8" fill="#fff" opacity=".8"/>` },
  polaris: { c: ['#ffffff', '#ffe066'], star: true, f: () => `<circle cx="50" cy="50" r="14" fill="#fff" opacity=".7"/>` },
  sirius: { c: ['#ffffff', '#74c0fc'], star: true, f: () => `<circle cx="50" cy="50" r="16" fill="#fff" opacity=".8"/>` },
  betelgeuse: { c: ['#ffc9a8', '#e03131'], star: true, f: () => `<circle cx="34" cy="58" r="9" fill="#c92a2a" opacity=".5"/><circle cx="64" cy="36" r="7" fill="#c92a2a" opacity=".45"/>` },
  orion: { c: ['#e5dbff', '#cc5de8'], f: () => `<path d="M 0 40 Q 30 20 60 40 T 110 30 V 100 H 0 Z" fill="#f783ac" opacity=".45"/><path d="M -10 70 Q 30 50 70 66 T 110 60" fill="none" stroke="#fff" stroke-width="6" opacity=".35"/>${[[30, 30], [62, 52], [46, 76], [76, 28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#fff"/>`).join('')}` },
  andromeda: { c: ['#d0bfff', '#364fc7'], f: () => `<ellipse cx="50" cy="50" rx="44" ry="15" fill="#fff" opacity=".35" transform="rotate(-25 50 50)"/><ellipse cx="50" cy="50" rx="24" ry="8" fill="#fff" opacity=".5" transform="rotate(-25 50 50)"/><circle cx="50" cy="50" r="6" fill="#fff"/>` },
};
// the ground the rocket waits on: of the place it is coming from (Earth: grass)
export const groundOf = (id) => (id === 'rainbow' ? ['#ffe3f1', '#9775fa'] : (id ? PL[id] || PL.moon : { c: ['#bfe8a8', '#5aa35f'] }).c.map((c) => (c === '#fff' ? '#ffffff' : c)));
const PLAIN = new Set(['candy', 'jelly', 'dino', 'crystal', 'bubble', 'robot', 'rainbow', 'music', 'jupiter', 'saturn', 'uranus', 'neptune', 'venus', 'titan', 'proxima', 'polaris', 'sirius', 'betelgeuse', 'orion', 'andromeda', 'comet', 'halley']);
export const hasCraters = (id) => !!id && !PLAIN.has(id);

function craters(r, col, n) {
  let s = '';
  for (let i = 0; i < n; i++) s += `<circle cx="${14 + r() * 72}" cy="${14 + r() * 72}" r="${3 + r() * 8}" fill="${col}" opacity=".7" stroke="${col}" stroke-width="1"/>`;
  return s;
}

export function planetSVG(id, { cls = '' } = {}) {
  const p = PL[id] || PL.moon;
  const g = `pg${++uid}`, k = `pk${uid}`;
  const r = rng(id.length * 97 + id.charCodeAt(0));
  const glow = p.star ? `<circle cx="50" cy="50" r="50" fill="url(#${g}s)"/>` : '';
  const ring = p.ring ? (front) => `<ellipse cx="50" cy="50" rx="74" ry="17" fill="none" stroke="${p.ring}" stroke-width="7" transform="rotate(-14 50 50)" ${front ? `clip-path="url(#${k}f)"` : `clip-path="url(#${k}b)"`}/>` : () => '';
  const tail = p.tail ? `<path d="M 80 26 Q 118 40 132 98 Q 120 122 100 128 Q 84 72 26 80 Q 40 58 50 50 Q 58 40 80 26 Z" fill="url(#${g}t)"/><path d="M 72 40 Q 104 62 112 126" fill="none" stroke="#a5d8ff" stroke-width="3" stroke-linecap="round" opacity=".7"/><path d="M 56 64 Q 82 80 126 112" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".6"/>` : '';
  return `<svg viewBox="-30 -30 160 160" class="planet-svg ${cls}" aria-hidden="true"><defs>
    <radialGradient id="${g}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="${p.c[0]}"/><stop offset="1" stop-color="${p.c[1]}"/></radialGradient>
    ${p.star ? `<radialGradient id="${g}s"><stop offset=".55" stop-color="#ff8c5a" stop-opacity=".55"/><stop offset="1" stop-color="#ff8c5a" stop-opacity="0"/></radialGradient>` : ''}
    ${p.tail ? `<linearGradient id="${g}t" x1=".3" y1=".3" x2="1" y2="1"><stop offset="0" stop-color="#f1fbff" stop-opacity=".95"/><stop offset="1" stop-color="#a5d8ff" stop-opacity="0"/></linearGradient>` : ''}
    <clipPath id="${k}"><circle cx="50" cy="50" r="42"/></clipPath>
    <clipPath id="${k}b"><rect x="-40" y="-40" width="180" height="90"/></clipPath><clipPath id="${k}f"><rect x="-40" y="50" width="180" height="90"/></clipPath>
  </defs>
  ${p.star ? `<g transform="translate(50 50) scale(1.5) translate(-50 -50)">${glow}</g>` : ''}${tail}${ring(false)}
  <circle cx="50" cy="50" r="42" fill="url(#${g})"/>
  <g clip-path="url(#${k})">${p.f(r)}<circle cx="64" cy="66" r="44" fill="#000" opacity=".12"/></g>
  <circle cx="50" cy="50" r="42" fill="none" stroke="${INK}" stroke-width="3.5"/>
  ${ring(true)}${p.emoji ? `<text x="50" y="16" font-size="30" text-anchor="middle">${p.emoji}</text>` : ''}
  </svg>`;
}

// An alien friend, from its seed and colour: a big head, eyes (1 to 3), antennae, a waving arm.
export function alienSVG(friend, { cls = '' } = {}) {
  const r = rng(friend.seed);
  const hue = friend.hue;
  const body = `hsl(${hue} 62% 62%)`, dark = `hsl(${hue} 55% 42%)`, light = `hsl(${hue} 70% 80%)`, pop = `hsl(${(hue + 150) % 360} 80% 62%)`;
  const hw = 26 + r() * 10, hh = 22 + r() * 9; // head half-sizes
  const eyes = [1, 2, 2, 3][Math.floor(r() * 4)];
  const ant = Math.floor(r() * 3); // 0 none, 1 one, 2 two
  const spots = Math.floor(r() * 4);
  const hy = 52;
  const eyeR = eyes === 1 ? 11 : eyes === 2 ? 8 : 6.5;
  const ex = eyes === 1 ? [50] : eyes === 2 ? [50 - hw * 0.38, 50 + hw * 0.38] : [50 - hw * 0.48, 50, 50 + hw * 0.48];
  const ey = (i) => hy - 2 - (eyes === 3 && i === 1 ? 6 : 0);
  const eyeSvg = ex.map((x, i) => `<ellipse cx="${x}" cy="${ey(i)}" rx="${eyeR}" ry="${eyeR * 1.15}" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${x + 1}" cy="${ey(i) + 2}" r="${eyeR * 0.55}" fill="${INK}"/><circle cx="${x + 2.6}" cy="${ey(i) - 0.5}" r="${eyeR * 0.2}" fill="#fff"/>`).join('');
  const antSvg = ant === 0 ? '' : (ant === 1 ? [50] : [50 - hw * 0.45, 50 + hw * 0.45]).map((x) => { const tx = x + (x - 50) * 0.5, ty = hy - hh - 18; return `<path d="M ${x} ${hy - hh + 4} Q ${x} ${ty + 6} ${tx} ${ty}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="${tx}" cy="${ty}" r="5" fill="${pop}" stroke="${INK}" stroke-width="2.5"/>`; }).join('');
  const spotSvg = Array.from({ length: spots }, () => `<circle cx="${50 + (r() - 0.5) * hw * 1.4}" cy="${hy - hh * 0.55 + r() * 6}" r="${2.5 + r() * 3}" fill="${light}" opacity=".8"/>`).join('');
  return `<svg viewBox="0 0 100 118" class="alien-svg ${cls}" aria-hidden="true">
    ${antSvg}
    <path d="M 38 ${hy + hh - 6} Q 30 102 36 108 L 64 108 Q 70 102 62 ${hy + hh - 6} Z" fill="${body}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M 38 ${hy + hh + 4} Q 22 ${hy + hh + 10} 20 ${hy + hh + 20}" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M 38 ${hy + hh + 4} Q 22 ${hy + hh + 10} 20 ${hy + hh + 20}" fill="none" stroke="${body}" stroke-width="3.5" stroke-linecap="round"/>
    <g class="a-wave" style="transform-origin: 62px ${hy + hh + 4}px"><path d="M 62 ${hy + hh + 4} Q 78 ${hy + hh - 4} 82 ${hy + hh - 18}" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M 62 ${hy + hh + 4} Q 78 ${hy + hh - 4} 82 ${hy + hh - 18}" fill="none" stroke="${body}" stroke-width="3.5" stroke-linecap="round"/></g>
    <ellipse cx="42" cy="110" rx="9" ry="4.5" fill="${dark}" stroke="${INK}" stroke-width="2.5"/><ellipse cx="58" cy="110" rx="9" ry="4.5" fill="${dark}" stroke="${INK}" stroke-width="2.5"/>
    <ellipse cx="50" cy="${hy}" rx="${hw}" ry="${hh}" fill="${body}" stroke="${INK}" stroke-width="3.5"/>
    ${spotSvg}${eyeSvg}
    <path d="M ${44} ${hy + hh * 0.5} Q 50 ${hy + hh * 0.5 + 7} ${56} ${hy + hh * 0.5}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
}
