// Drawing the pet monster (and its egg) as SVG, from lookOf() in monster-pet.js. The class names
// (m-body, eyes, happy-eyes, mouth-open, mouth-shut, tongue) are what the CSS animates when it
// chomps, smiles or tilts its head. Its surprises (EXTRAS) are drawn bold enough to read on the
// small buddy in a game's top bar.
import { rng, lookOf, UNLOCKS } from './monster-pet.js';

const INK = '#2b2d42';
const hsl = (h, s, l) => `hsl(${Math.round(h)} ${Math.round(s)}% ${Math.round(l)}%)`;
let uid = 0;

// Body outlines in a 200 x 210 box standing on y = 200, with where the face and limbs go.
const SHAPES = [
  { // gumdrop
    d: 'M 34 190 C 18 112 40 44 100 44 C 160 44 182 112 166 190 Z',
    top: 44, eyeY: 88, spread: 30, mouthY: 128, horn: [[68, 58], [132, 58]], arm: [[32, 146], [168, 146]], belly: [100, 162, 44, 26], feet: [70, 130], tail: [158, 172],
  },
  { // round
    d: 'M 100 52 C 150 52 178 92 178 130 C 178 168 146 190 100 190 C 54 190 22 168 22 130 C 22 92 50 52 100 52 Z',
    top: 52, eyeY: 102, spread: 31, mouthY: 140, horn: [[68, 64], [132, 64]], arm: [[26, 140], [174, 140]], belly: [100, 166, 46, 22], feet: [68, 132], tail: [168, 164],
  },
  { // tall pear
    d: 'M 100 30 C 134 30 148 62 146 94 C 170 122 172 162 156 190 L 44 190 C 28 162 30 122 54 94 C 52 62 66 30 100 30 Z',
    top: 30, eyeY: 72, spread: 22, mouthY: 110, horn: [[80, 40], [120, 40]], arm: [[44, 136], [156, 136]], belly: [100, 158, 40, 28], feet: [72, 128], tail: [158, 174],
  },
  { // wide bean
    d: 'M 100 84 C 160 84 190 114 186 152 C 184 180 166 192 140 192 L 60 192 C 34 192 16 180 14 152 C 10 114 40 84 100 84 Z',
    top: 84, eyeY: 120, spread: 38, mouthY: 156, horn: [[60, 96], [140, 96]], arm: [[16, 158], [184, 158]], belly: [100, 176, 50, 14], feet: [62, 138], tail: [178, 176],
  },
];

function eyePts(L, S, baby) {
  const k = baby ? 1.2 : 1;
  return L.eyes === 1 ? [[100, S.eyeY, 22 * k]]
    : L.eyes === 2 ? [[100 - S.spread, S.eyeY, 17 * k], [100 + S.spread, S.eyeY, 17 * k]]
      : [[100 - S.spread * 1.38, S.eyeY + 5, 13 * k], [100, S.eyeY - 9, 15 * k], [100 + S.spread * 1.38, S.eyeY + 5, 13 * k]];
}
function eyes(L, S, baby) {
  const pts = eyePts(L, S, baby);
  const open = pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="4"/><circle class="pupil" cx="${x + r * 0.12}" cy="${y + r * 0.18}" r="${r * 0.46}" fill="${INK}"/><circle cx="${x + r * 0.3}" cy="${y - r * 0.04}" r="${r * 0.15}" fill="#fff"/>`).join('');
  const happy = pts.map(([x, y, r]) => `M ${x - r * 0.8} ${y + 3} Q ${x} ${y - r * 0.95} ${x + r * 0.8} ${y + 3}`).join(' ');
  return `<g class="eyes">${open}${lashes(L, pts)}</g><path class="happy-eyes" d="${happy}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>${brows(L, pts)}`;
}

function mouth(L, S, baby) {
  const y = S.mouthY, w = baby ? 17 : 24;
  const teeth = L.fangs
    ? `<path d="M ${100 - w * 0.62} ${y + 1} l 5 ${w * 0.6} l 5 ${-w * 0.6} Z M ${100 + w * 0.62 - 10} ${y + 1} l 5 ${w * 0.6} l 5 ${-w * 0.6} Z" fill="#fff"/>`
    : `<path d="M ${100 - w * 0.55} ${y + 1} l 5 8 l 5 -7 Z M ${100 + w * 0.55 - 10} ${y + 1} l 5 7 l 5 -8 Z" fill="#fff"/>`;
  const t = L.ex.teeth, tk = t ? 1.3 + 0.3 * (t.lv - 1) : 1;
  const tusks = t?.v === 'tusks' ? [-1, 1].map((s) => { const x = 100 + s * (w + 1); return `<path d="M ${x - 6 * tk} ${y + 6} Q ${x - s * 2} ${y - 14 * tk} ${x + s * 3 * tk} ${y - 17 * tk} Q ${x + s * 5} ${y - 4} ${x + 6 * tk} ${y + 6} Z" fill="#fffbe6" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`; }).join('') : '';
  const buck = t?.v === 'buck' ? `<rect x="${100 - 7 * tk}" y="${y - 1}" width="${14 * tk}" height="${11 * tk}" rx="3" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M 100 ${y + 1} V ${y + 9 * tk}" stroke="#ced4da" stroke-width="2"/>` : '';
  return `<g class="mouth-open" style="transform-origin: 100px ${y}px"><path d="M ${100 - w} ${y} Q 100 ${y + w * 1.5} ${100 + w} ${y} Z" fill="#7a1f3d" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${teeth}<ellipse cx="100" cy="${y + w * 0.92}" rx="${w * 0.5}" ry="${w * 0.2}" fill="#ff8fab"/>${buck}</g>${tusks}
  <path class="mouth-shut" d="M ${100 - w} ${y + 6} Q 100 ${y + 22} ${100 + w} ${y + 6}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
  <g class="tongue"><path d="M ${100 - w} ${y + 6} Q 100 ${y + 16} ${100 + w} ${y + 6}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M 92 ${y + 11} Q 100 ${y + 32} 110 ${y + 11}" fill="#ff8fab" stroke="${INK}" stroke-width="4"/></g>`;
}

// Horns or the like, drawn behind the body so their roots tuck under it.
function horns(L, S, body) {
  const [[ax, ay], [bx, by]] = S.horn;
  const out = [];
  if (L.horns === 'bobbles') { // berry antennae
    for (const [x, y, s] of [[ax, ay, -1], [bx, by, 1]]) {
      out.push(`<path d="M ${x} ${y + 10} Q ${x + s * 2} ${y - 22} ${x + s * 16} ${y - 36}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="${x + s * 16}" cy="${y - 38}" r="10" fill="${hsl(338, 78, 60)}" stroke="${INK}" stroke-width="4"/><circle cx="${x + s * 16 - 3}" cy="${y - 41}" r="3" fill="#fff" opacity=".8"/>`);
    }
  } else if (L.horns === 'leaves') { // veggie sprouts
    for (const [x, y, s] of [[ax, ay, -1], [bx, by, 1]]) {
      const tx = x + s * 22, ty = y - 34;
      out.push(`<path d="M ${x} ${y + 8} Q ${x + s * 30} ${y - 6} ${tx} ${ty} Q ${x - s * 6} ${y - 18} ${x} ${y + 8} Z" fill="${hsl(108, 58, 48)}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M ${x + s * 2} ${y + 2} Q ${x + s * 12} ${y - 12} ${tx - s * 3} ${ty + 4}" fill="none" stroke="${hsl(108, 60, 32)}" stroke-width="2.5"/>`);
    }
  } else if (L.horns === 'swirls') { // candy horns
    for (const [x, y, s] of [[ax, ay, -1], [bx, by, 1]]) {
      const B1 = [x - 9, y + 8], B2 = [x + 9, y + 8], T = [x + s * 12, y - 34];
      const at = (P, t) => [P[0] + (T[0] - P[0]) * t, P[1] + (T[1] - P[1]) * t];
      const stripes = [0.22, 0.5, 0.76].map((t) => { const p = at(B1, t), q = at(B2, t + 0.08); return `<path d="M ${p[0]} ${p[1]} L ${q[0]} ${q[1]}" stroke="${hsl(345, 80, 64)}" stroke-width="5.5"/>`; }).join('');
      out.push(`<path d="M ${B1[0]} ${B1[1]} L ${T[0]} ${T[1]} L ${B2[0]} ${B2[1]} Z" fill="#fff"/>${stripes}<path d="M ${B1[0]} ${B1[1]} L ${T[0]} ${T[1]} L ${B2[0]} ${B2[1]}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`);
    }
  } else if (L.horns === 'spikes') { // a crest of cheesy spikes along the top
    for (const dx of [-32, 0, 32]) {
      const x = 100 + dx, y = S.top + 10 + Math.abs(dx) * 0.42;
      out.push(`<path d="M ${x - 15} ${y + 8} L ${x + dx * 0.2} ${y - 34 + Math.abs(dx) * 0.15} L ${x + 15} ${y + 8} Z" fill="${hsl(44, 90, 60)}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`);
    }
  } else if (L.horns === 'drips') { // honey dippers
    for (const [x, y, s] of [[ax, ay, -1], [bx, by, 1]]) {
      const hx = x + s * 12, hy = y - 32;
      out.push(`<path d="M ${x} ${y + 8} L ${hx} ${hy}" stroke="${hsl(28, 50, 36)}" stroke-width="6" stroke-linecap="round"/><ellipse cx="${hx}" cy="${hy - 6}" rx="12" ry="10" fill="${hsl(42, 92, 58)}" stroke="${INK}" stroke-width="3.5"/><path d="M ${hx - 11} ${hy - 9} L ${hx + 11} ${hy - 9} M ${hx - 11} ${hy - 3} L ${hx + 11} ${hy - 3}" stroke="${hsl(32, 80, 42)}" stroke-width="2.5"/><path d="M ${hx + s * 4} ${hy + 2} q ${s * 3} 9 0 12 q ${-s * 4} -3 0 -12" fill="${hsl(42, 92, 58)}" stroke="${INK}" stroke-width="2"/>`);
    }
  } else if (L.horns === 'cones') { // ice-cream cone horns, a scoop at the bottom
    for (const [x, y, s] of [[ax, ay, -1], [bx, by, 1]]) {
      const T = [x + s * 8, y - 40];
      out.push(`<path d="M ${x - 11} ${y - 4} L ${T[0]} ${T[1]} L ${x + 11} ${y - 4} Z" fill="${hsl(34, 70, 66)}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M ${x - 6} ${y - 12} L ${x + 6} ${y - 22} M ${x + 6} ${y - 12} L ${x - 3} ${y - 26}" stroke="${hsl(30, 60, 46)}" stroke-width="2"/><circle cx="${x}" cy="${y + 2}" r="12" fill="${hsl(s < 0 ? 340 : 160, 70, 80)}" stroke="${INK}" stroke-width="3.5"/>`);
    }
  } else if (L.horns === 'fins') { // a fishy fin on top
    const y = S.top + 10;
    out.push(`<path d="M 72 ${y} Q 70 ${y - 40} 100 ${y - 44} Q 132 ${y - 40} 128 ${y} Z" fill="${hsl(196, 72, 58)}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M 86 ${y - 2} L 88 ${y - 32} M 100 ${y - 2} L 100 ${y - 38} M 114 ${y - 2} L 112 ${y - 32}" stroke="${hsl(196, 70, 38)}" stroke-width="2.5" stroke-linecap="round"/>`);
  }
  return out.join('');
}

function pattern(L, S, clip) {
  const r = rng(L.seed * 7 + 3);
  const col = hsl(L.patternHue, L.sat + 6, L.light - 20);
  const out = [];
  const inBox = () => [26 + r() * 148, S.top + 18 + r() * (186 - S.top - 18)];
  if (L.pattern === 'spots') for (let i = 0; i < 9; i++) { const [x, y] = inBox(); out.push(`<circle cx="${x}" cy="${y}" r="${5 + r() * 7}" fill="${col}" opacity=".5"/>`); }
  else if (L.pattern === 'stripes') for (let y = S.top + 34; y < 200; y += 26) out.push(`<path d="M 0 ${y} Q 100 ${y + 16} 200 ${y}" fill="none" stroke="${col}" stroke-width="8" opacity=".42"/>`);
  else if (L.pattern === 'sprinkles') {
    const cols = ['#ff6b6b', '#ffd43b', '#4dabf7', '#51cf66', '#f783ac', '#ffffff'];
    for (let i = 0; i < 18; i++) { const [x, y] = inBox(); out.push(`<rect x="${x - 4.5}" y="${y - 1.8}" width="9" height="3.6" rx="1.8" fill="${cols[i % cols.length]}" transform="rotate(${Math.round(r() * 180)} ${x} ${y})"/>`); }
  } else if (L.pattern === 'freckles') for (let i = 0; i < 16; i++) { const [x, y] = inBox(); out.push(`<circle cx="${x}" cy="${y}" r="${2 + r() * 1.6}" fill="${col}" opacity=".6"/>`); }
  else if (L.pattern === 'hexes') { // honeycomb
    const hex = (cx, cy, R) => Array.from({ length: 6 }, (_, i) => { const a = (Math.PI / 3) * i; return `${(cx + R * Math.cos(a)).toFixed(1)},${(cy + R * Math.sin(a)).toFixed(1)}`; }).join(' ');
    for (let y = S.top + 26, row = 0; y < 204; y += 19, row++) for (let x = 12 + (row % 2) * 16.5; x < 200; x += 33) out.push(`<polygon points="${hex(x, y, 10)}" fill="none" stroke="${col}" stroke-width="3" opacity=".5"/>`);
  } else if (L.pattern === 'drizzle') { // swirly chocolate drizzles
    const choc = hsl(20, 45, 32);
    for (let y = S.top + 36; y < 200; y += 30) out.push(`<path d="M 0 ${y} q 12 -12 25 0 t 25 0 t 25 0 t 25 0 t 25 0 t 25 0 t 25 0 t 25 0" fill="none" stroke="${choc}" stroke-width="5" stroke-linecap="round" opacity=".55"/>`);
  } else if (L.pattern === 'scales') {
    const light = hsl(L.patternHue, L.sat, Math.min(90, L.light + 14));
    for (let y = S.top + 30, row = 0; y < 200; y += 15, row++) for (let x = 10 + (row % 2) * 10; x < 200; x += 20) out.push(`<path d="M ${x - 9} ${y} a 9 9 0 0 0 18 0" fill="none" stroke="${light}" stroke-width="3" opacity=".7"/>`);
  }
  return out.length ? `<g clip-path="url(#${clip})">${out.join('')}</g>` : '';
}

function tail(L, S, body, dark) {
  if (!L.tail) return '';
  const [x, y] = S.tail;
  const ex = x + 32, ey = y - 30;
  const path = `M ${x - 12} ${y + 6} Q ${x + 28} ${y + 6} ${ex} ${ey}`;
  const tips = {
    berry: `<path d="M ${ex} ${ey + 6} C ${ex - 14} ${ey - 4} ${ex - 8} ${ey - 18} ${ex} ${ey - 10} C ${ex + 8} ${ey - 18} ${ex + 14} ${ey - 4} ${ex} ${ey + 6} Z" fill="${hsl(345, 80, 62)}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`,
    veg: `<path d="M ${ex - 4} ${ey + 4} Q ${ex - 2} ${ey - 22} ${ex + 18} ${ey - 24} Q ${ex + 16} ${ey - 2} ${ex - 4} ${ey + 4} Z" fill="${hsl(108, 58, 48)}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`,
    sweet: `<circle cx="${ex + 2}" cy="${ey - 8}" r="12" fill="#fff" stroke="${INK}" stroke-width="3.5"/><path d="M ${ex + 2} ${ey - 8} m -7 0 a 7 7 0 1 1 7 7 a 4 4 0 1 1 -4 -4" fill="none" stroke="${hsl(345, 80, 64)}" stroke-width="3"/>`,
    pizza: `<path d="M ${ex - 9} ${ey + 4} L ${ex + 6} ${ey - 22} L ${ex + 11} ${ey + 6} Z" fill="${hsl(44, 90, 60)}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`,
    fish: `<path d="M ${ex} ${ey} L ${ex + 18} ${ey - 18} Q ${ex + 10} ${ey} ${ex + 20} ${ey + 14} Z" fill="${hsl(196, 72, 58)}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`,
    honey: `<path d="M ${ex + 2} ${ey - 24} C ${ex + 16} ${ey - 6} ${ex + 14} ${ey + 8} ${ex + 2} ${ey + 8} C ${ex - 10} ${ey + 8} ${ex - 12} ${ey - 6} ${ex + 2} ${ey - 24} Z" fill="${hsl(42, 92, 58)}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`,
    icecream: `<circle cx="${ex + 2}" cy="${ey - 8}" r="13" fill="${hsl(160, 70, 80)}" stroke="${INK}" stroke-width="3.5"/><circle cx="${ex - 3}" cy="${ey - 13}" r="2.5" fill="#e03131"/>`,
  };
  return `<path d="${path}" fill="none" stroke="${INK}" stroke-width="17" stroke-linecap="round"/><path d="${path}" fill="none" stroke="${body}" stroke-width="9" stroke-linecap="round"/>${tips[L.tail] || ''}`;
}

// ---- surprises (EXTRAS in monster-pet.js). lv 1-3 makes each bigger, or more of it.
const kOf = (x) => 1 + 0.22 * ((x?.lv || 1) - 1);
const darkOf = (L, d = 20) => hsl(L.hue, Math.min(95, L.sat + 8), Math.max(18, L.light - d));
// where each body shape's left ear sits, on its outline (the right one mirrors it)
const EAR_AT = [[46, 78], [40, 86], [62, 56], [36, 102]];
// an upper body outline per shape, as an ellipse (centre x, centre y, rx, ry), for spikes along it
const BACK = [[100, 124, 64, 80], [100, 124, 78, 72], [100, 118, 46, 88], [100, 146, 86, 62]];
function exEars(L, S, body) {
  const x = L.ex.ears;
  if (!x) return '';
  const [ax, ay] = EAR_AT[L.shape], k = kOf(x), pink = '#ff9fbd';
  const art = {
    pointy: [-26, `<path d="M -18 8 L -5 -40 L 18 8 Z" fill="${body}" ${ink(4)}/><path d="M -9 4 L -5 -24 L 8 4 Z" fill="${pink}" opacity=".75"/>`],
    round: [-22, `<circle cx="0" cy="-14" r="18" fill="${body}" ${ink(4)}/><circle cx="0" cy="-14" r="9" fill="${pink}" opacity=".75"/>`],
    floppy: [8, `<path d="M -12 -6 C -40 -8 -42 32 -24 40 C -12 44 -4 22 8 4 Z" fill="${darkOf(L, 12)}" ${ink(4)}/>`],
    bat: [-32, `<path d="M -18 10 L -24 -30 L -12 -22 L -7 -50 L 4 -28 L 14 -36 L 18 10 Z" fill="${body}" ${ink(4)}/><path d="M -10 4 L -12 -18 L -5 -14 L -3 -32 L 4 -16 L 9 4 Z" fill="${pink}" opacity=".6"/>`],
  }[x.v] || null;
  if (!art) return '';
  return [-1, 1].map((sd) => `<g transform="translate(${sd < 0 ? ax : 200 - ax} ${ay}) scale(${sd < 0 ? 1 : -1} 1) rotate(${art[0]}) scale(${k})">${art[1]}</g>`).join('');
}
function exTuft(L, S) {
  const x = L.ex.tuft;
  if (!x) return '';
  const k = kOf(x), hair = darkOf(L, 24), y = S.top + 8;
  const art = {
    curly: [-14, 0, 14].map((dx, i) => `<path d="M ${dx * 0.6} 4 C ${dx} -16 ${dx * 1.8 + (i - 1) * 6} -26 ${dx * 1.4 + (i - 1) * 10} -32 C ${dx * 1.4 + (i - 1) * 16} -38 ${dx * 1.4 + (i - 1) * 2} -44 ${dx * 1.2 + (i - 1) * 4} -36" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M ${dx * 0.6} 4 C ${dx} -16 ${dx * 1.8 + (i - 1) * 6} -26 ${dx * 1.4 + (i - 1) * 10} -32 C ${dx * 1.4 + (i - 1) * 16} -38 ${dx * 1.4 + (i - 1) * 2} -44 ${dx * 1.2 + (i - 1) * 4} -36" fill="none" stroke="${hair}" stroke-width="5" stroke-linecap="round"/>`).join(''),
    spiky: [-2, -1, 0, 1, 2].map((i) => `<path d="M ${i * 9 - 6} 6 L ${i * 15} ${-30 + Math.abs(i) * 7} L ${i * 9 + 6} 6 Z" fill="${hair}" ${ink(3.5)}/>`).join(''),
    leafy: [-1, 1].map((sd) => `<path d="M 0 6 Q ${sd * 30} -6 ${sd * 22} -36 Q ${sd * 2} -22 0 6 Z" fill="${hsl(110, 58, 46)}" ${ink(3.5)}/><path d="M 0 2 Q ${sd * 14} -12 ${sd * 19} -30" fill="none" stroke="${hsl(110, 60, 30)}" stroke-width="2.5"/>`).join('') + `<path d="M 0 6 L 0 -22" stroke="${hsl(110, 50, 34)}" stroke-width="5" stroke-linecap="round"/>`,
  }[x.v] || '';
  return `<g transform="translate(100 ${y}) scale(${x.v === 'curly' ? 1.2 * k : k})">${art}</g>`;
}
function brows(L, pts) {
  const x = L.ex.brows;
  if (!x) return '';
  const w = 5.5 + 2 * (x.lv - 1);
  return pts.map(([ex, ey, r], i) => {
    const tilt = pts.length === 1 ? 0 : (ex < 100 ? -1 : ex > 100 ? 1 : 0); // outer ends lifted
    if (x.v === 'bushy') return `<path d="M ${ex - r * 1.0} ${ey - r - 7 + tilt * -3} Q ${ex} ${ey - r - 16} ${ex + r * 1.0} ${ey - r - 7 + tilt * 3}" fill="none" stroke="${INK}" stroke-width="${w + 3}" stroke-linecap="round"/>`;
    return `<path d="M ${ex - r * 0.9} ${ey - r - 5 - (tilt < 0 ? 6 : 0)} Q ${ex - r * 0.1} ${ey - r - 15} ${ex + r * 0.9} ${ey - r - 5 - (tilt > 0 ? 6 : 0)}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round"/>`;
  }).join('');
}
function lashes(L, pts) {
  const x = L.ex.lashes;
  if (!x) return '';
  const len = 7 + 3 * (x.lv - 1);
  return pts.map(([ex, ey, r]) => [-38, -12, 14].map((deg) => {
    const a = ((deg - 90) * Math.PI) / 180, x0 = ex + r * Math.cos(a), y0 = ey + r * Math.sin(a);
    return `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} L ${(x0 + len * Math.cos(a)).toFixed(1)} ${(y0 + len * Math.sin(a)).toFixed(1)}" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
  }).join('')).join('');
}
function cheekArt(L, S, cheeks) {
  const x = L.ex.cheeks, y = S.mouthY - 10;
  if (!x) return `<ellipse cx="${100 - cheeks}" cy="${y}" rx="9" ry="6" fill="#ff8fab" opacity=".55"/><ellipse cx="${100 + cheeks}" cy="${y}" rx="9" ry="6" fill="#ff8fab" opacity=".55"/>`;
  const R = 8 + 2 * (x.lv - 1);
  return [100 - cheeks, 100 + cheeks].map((cx) => (x.v === 'star'
    ? `<polygon points="${starPts(cx, y, R, 0.5)}" fill="#ff8fab" opacity=".85"/>`
    : `<path d="M ${cx} ${y + R * 0.8} C ${cx - R * 1.5} ${y - R * 0.2} ${cx - R * 0.6} ${y - R * 1.2} ${cx} ${y - R * 0.35} C ${cx + R * 0.6} ${y - R * 1.2} ${cx + R * 1.5} ${y - R * 0.2} ${cx} ${y + R * 0.8} Z" fill="#ff6b9b" opacity=".8"/>`)).join('');
}
function exWhiskers(L, S, cheeks) {
  const x = L.ex.whiskers;
  if (!x) return '';
  const len = 26 + 6 * (x.lv - 1), n = x.lv >= 3 ? [-16, -5, 6, 17] : [-12, 0, 12], y = S.mouthY - 4;
  return [-1, 1].map((sd) => n.map((deg) => {
    const a = (deg * Math.PI) / 180, x0 = 100 + sd * (cheeks - 4);
    return `<path d="M ${x0} ${y + deg * 0.2} Q ${x0 + sd * len * 0.6} ${y + deg * 0.2 + len * Math.sin(a) * 0.3} ${x0 + sd * len * Math.cos(a)} ${y + len * Math.sin(a)}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
  }).join('')).join('');
}
function exBelly(L, S) {
  const x = L.ex.belly;
  if (!x) return '';
  const [bx, by, , bry] = S.belly, R = 9 + 2.5 * (x.lv - 1), y = by - bry * 0.15;
  if (x.v === 'heart') return `<path d="M ${bx} ${y + R * 0.9} C ${bx - R * 1.6} ${y - R * 0.2} ${bx - R * 0.6} ${y - R * 1.3} ${bx} ${y - R * 0.4} C ${bx + R * 0.6} ${y - R * 1.3} ${bx + R * 1.6} ${y - R * 0.2} ${bx} ${y + R * 0.9} Z" fill="#ff6b9b" ${ink(3)}/>`;
  if (x.v === 'star') return `<polygon points="${starPts(bx, y, R * 1.1, 0.48)}" fill="#ffd43b" ${ink(3)}/>`;
  return `<path d="M ${bx - R * 0.6} ${y - R * 0.1} Q ${bx} ${y + R * 0.8} ${bx + R * 0.6} ${y - R * 0.1}" fill="none" stroke="${darkOf(L, 34)}" stroke-width="${5 + x.lv}" stroke-linecap="round"/>`;
}
function exClaws(L, S) {
  const x = L.ex.claws;
  if (!x) return '';
  const h = 10 + 3 * (x.lv - 1);
  return S.feet.map((fx) => [-12, 0, 12].map((dx) => `<path d="M ${fx + dx - 4.5} 201 L ${fx + dx} ${202 + h} L ${fx + dx + 4.5} 201 Z" fill="#fff" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`).join('')).join('');
}
function exStalk(L, S) {
  const x = L.ex.stalk;
  if (!x) return '';
  const h = 34 + 10 * (x.lv - 1), bx = 100 + S.spread * 0.55, tx = bx + 14, ty = S.top - h;
  return `<path d="M ${bx} ${S.top + 10} Q ${bx + 4} ${S.top - h * 0.5} ${tx} ${ty}" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M ${bx} ${S.top + 10} Q ${bx + 4} ${S.top - h * 0.5} ${tx} ${ty}" fill="none" stroke="${hsl(L.hue, L.sat, L.light)}" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="${tx}" cy="${ty}" r="12" fill="#fff" stroke="${INK}" stroke-width="4"/><circle class="pupil" cx="${tx + 1.5}" cy="${ty + 2}" r="5.5" fill="${INK}"/><circle cx="${tx + 3.6}" cy="${ty - 0.5}" r="1.8" fill="#fff"/>`;
}
function exCrest(L, S) {
  const x = L.ex.crest;
  if (!x) return '';
  const k = kOf(x), [cx, cy, rx, ry] = BACK[L.shape], col = darkOf(L, 18);
  if (x.v === 'frill') {
    const y = S.top + 6;
    return `<g transform="translate(100 ${y}) scale(${k})">${[-2, -1, 0, 1, 2].map((i) => `<circle cx="${i * 13}" cy="${-14 + Math.abs(i) * 5}" r="11" fill="${col}" ${ink(3.5)}/>`).join('')}</g>`;
  }
  // spikes along the right side of its back, pointing out
  return [24, 48, 72].map((deg) => {
    const a = ((deg - 90) * Math.PI) / 180, px = cx + rx * Math.cos(a), py = cy + ry * Math.sin(a);
    const nx = Math.cos(a) / rx, ny = Math.sin(a) / ry, nl = Math.hypot(nx, ny), ux = nx / nl, uy = ny / nl; // the outline's outward normal
    const h = 21 * k, b = 10;
    return `<path d="M ${(px - uy * b - ux * 4).toFixed(1)} ${(py + ux * b - uy * 4).toFixed(1)} L ${(px + ux * h).toFixed(1)} ${(py + uy * h).toFixed(1)} L ${(px + uy * b - ux * 4).toFixed(1)} ${(py - ux * b - uy * 4).toFixed(1)} Z" fill="${col}" ${ink(3.5)}/>`;
  }).join('');
}
function exTail(L, S, body) {
  const x = L.ex.tail2;
  if (!x) return '';
  const k = kOf(x), sx = 200 - S.tail[0], sy = S.tail[1]; // on the left: the tail from its food goes right
  if (x.v === 'puff') return `<g transform="translate(${sx - 14} ${sy - 8}) scale(${1.15 * k})">${[[-9, -7], [7, -9], [-11, 7], [7, 7], [0, -1]].map(([dx, dy]) => `<circle cx="${dx}" cy="${dy}" r="11" fill="${hsl((L.hue + 40) % 360, Math.max(40, L.sat), Math.min(88, L.light + 12))}" ${ink(3.5)}/>`).join('')}</g>`;
  if (x.v === 'curly') {
    const d = `M ${sx + 10} ${sy + 4} C ${sx - 20} ${sy + 6} ${sx - 30} ${sy - 20} ${sx - 16} ${sy - 26} C ${sx - 4} ${sy - 30} ${sx - 2} ${sy - 14} ${sx - 12} ${sy - 14}`;
    return `<g transform="translate(${sx} ${sy}) scale(${1.2 * k}) translate(${-sx} ${-sy})"><path d="${d}" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${body}" stroke-width="8.5" stroke-linecap="round"/></g>`;
  }
  const ex = sx - 36 * k, ey = sy - 34 * k, d = `M ${sx + 10} ${sy + 6} Q ${sx - 30 * k} ${sy + 8} ${ex} ${ey}`;
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${body}" stroke-width="5.5" stroke-linecap="round"/>${[[-7, -4], [0, -9], [7, -3]].map(([dx, dy]) => `<path d="M ${ex} ${ey} l ${dx} ${dy}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M ${ex} ${ey} l ${dx} ${dy}" stroke="${darkOf(L, 22)}" stroke-width="3" stroke-linecap="round"/>`).join('')}`;
}
function exWings(L, S) {
  const x = L.ex.wings;
  if (!x || L.trait === 'wings') return '';
  const k = 0.72 * kOf(x), y = S.arm[0][1] - 40;
  return [-1, 1].map((sd) => `<g transform="translate(${100 + sd * 46} ${y}) scale(${sd * k} ${k})"><path d="M 0 0 C 46 -46 74 -6 60 22 C 46 14 36 28 0 20 Z" fill="#f1f8ff" ${ink(5)}/><path d="M 12 6 Q 34 -14 52 6" fill="none" stroke="#a5d8ff" stroke-width="4"/></g>`).join('');
}
function exNose(L, S) {
  const x = L.ex.nose;
  if (!x) return '';
  const k = kOf(x), y = Math.round((S.eyeY + S.mouthY) / 2 + 2);
  if (x.v === 'round') return `<circle cx="100" cy="${y}" r="${8 * k}" fill="${darkOf(L, 18)}" ${ink(3.5)}/><circle cx="${100 - 2.5 * k}" cy="${y - 3 * k}" r="${2.4 * k}" fill="#fff" opacity=".75"/>`;
  return `<ellipse cx="100" cy="${y}" rx="${13 * k}" ry="${9 * k}" fill="#ffa8c5" ${ink(3.5)}/><ellipse cx="${100 - 4.5 * k}" cy="${y}" rx="${2.4 * k}" ry="${3.4 * k}" fill="${INK}"/><ellipse cx="${100 + 4.5 * k}" cy="${y}" rx="${2.4 * k}" ry="${3.4 * k}" fill="${INK}"/>`;
}
function exStache(L, S) {
  const x = L.ex.stache;
  if (!x) return '';
  const k = kOf(x), y = S.mouthY - 5;
  return `<g transform="translate(100 ${y}) scale(${k})">${[-1, 1].map((sd) => `<path d="M 0 -2 C ${sd * 10} -10 ${sd * 24} -8 ${sd * 26} 0 C ${sd * 27} 7 ${sd * 19} 9 ${sd * 18} 3 C ${sd * 17} -1 ${sd * 10} 2 0 2 Z" fill="${darkOf(L, 34)}" ${ink(3)}/>`).join('')}</g>`;
}
function exGlow(L, S) {
  const x = L.ex.glow;
  if (!x) return '';
  const r = rng(L.seed * 17 + 9), n = 4 + 2 * x.lv;
  return Array.from({ length: n }, () => { const cx = 32 + r() * 136, cy = S.top + 24 + r() * (168 - S.top), R = 3.5 + r() * 3; return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(R + 4).toFixed(1)}" fill="#fff9c4" opacity=".35"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${R.toFixed(1)}" fill="#fffde7"/>`; }).join('');
}
// fuzzy fur: tufts all round the outline (dashes of a thick line, drawn before the body)
function exFuzz(L, S, body) {
  const x = L.ex.fuzz;
  if (!x) return '';
  const w = 13 + 4 * (x.lv - 1);
  return `<path d="${S.d}" fill="none" stroke="${INK}" stroke-width="${w + 5}" stroke-dasharray="1 7" stroke-linecap="round"/><path d="${S.d}" fill="none" stroke="${body}" stroke-width="${w}" stroke-dasharray="1 7" stroke-linecap="round"/>`;
}
function feetArt(L, S, dark) {
  const x = L.ex.feet, big = x?.v === 'big' ? 1.35 + 0.2 * (x.lv - 1) : 1, stripy = x?.v === 'stripy';
  return S.feet.map((fx, i) => {
    const id = `ft${++uid}`, rx = 19 * big, ry = 9 * Math.min(1.4, big);
    const stripes = stripy ? `<defs><clipPath id="${id}"><ellipse cx="${fx}" cy="196" rx="${rx}" ry="${ry}"/></clipPath></defs><g clip-path="url(#${id})">${[-12, -4, 4, 12].map((dx) => `<path d="M ${fx + dx} 184 L ${fx + dx + 4} 208" stroke="${hsl((L.hue + 180) % 360, 70, 64)}" stroke-width="${3 + x.lv}"/>`).join('')}</g>` : '';
    return `<ellipse cx="${fx}" cy="196" rx="${rx}" ry="${ry}" fill="${dark}" stroke="${INK}" stroke-width="4"/>${stripes}<ellipse cx="${fx}" cy="196" rx="${rx}" ry="${ry}" fill="none" stroke="${INK}" stroke-width="4"/>`;
  }).join('');
}

// Every drawing sits in this box (room above for horns and hats, to the right for a tail).
const VB = { x: -14, y: -40, w: 238, h: 250 };
const VIEW = `${VB.x} ${VB.y} ${VB.w} ${VB.h}`;

// Where its mouth is, as fractions of the drawing's box (for flying treats into it).
export function mouthAt(m, look = lookOf(m)) {
  const S = SHAPES[look.shape];
  const y = 200 - (200 - S.mouthY) * look.scale + 8;
  return { x: (100 - VB.x) / VB.w, y: (y - VB.y) / VB.h };
}

// The monster. cls adds classes (e.g. 'mini' for the small pictures on covers); big draws a
// young one nearly full size (on buttons and panels, where there is nothing to compare it with).
export function monsterSVG(m, { look = lookOf(m), cls = '', big = false } = {}) {
  const L = { ex: {}, ...look, ...(big ? { scale: Math.max(0.9, look.scale) } : {}) }, S = SHAPES[L.shape], baby = L.stage === 'baby';
  const body = hsl(L.hue, L.sat, L.light), dark = hsl(L.hue, L.sat + 4, L.light - 16), belly = hsl(L.hue, Math.max(20, L.sat - 16), Math.min(92, L.light + 16));
  const clip = `mclip${++uid}`;
  const [bx, by, brx, bry] = S.belly;
  const cheeks = (L.eyes === 1 ? S.spread + 30 : S.spread + 26);
  const hat = L.hat ? UNLOCKS.find((u) => u.id === L.hat) : null;
  const arms = S.arm.map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="18" fill="${body}" stroke="${INK}" stroke-width="4" transform="rotate(${i ? -28 : 28} ${x} ${y})"/>`).join('');
  const glow = exGlow(L, S), bellyMark = exBelly(L, S);
  return `<svg viewBox="${VIEW}" class="monster-svg ${cls}${L.trait ? ' t-' + L.trait : ''}" aria-hidden="true"><defs><clipPath id="${clip}"><path d="${S.d}"/></clipPath></defs>
  <g transform="translate(100 200) scale(${L.scale}) translate(-100 -200)"><g class="m-body">
    ${L.trait === 'wings' ? wings(S) : ''}${exWings(L, S)}${tail(L, S, body, dark)}${exTail(L, S, body)}${horns(L, S, body)}${exCrest(L, S)}${exEars(L, S, body)}${exTuft(L, S)}${exStalk(L, S)}${L.trait === 'antennae' ? antennae(S) : ''}${arms}
    ${exFuzz(L, S, body)}<path d="${S.d}" fill="${body}"/>
    <ellipse cx="${bx}" cy="${by}" rx="${brx}" ry="${bry}" fill="${belly}" clip-path="url(#${clip})"/>
    ${pattern(L, S, clip)}${traitOverlay(L, S, clip)}${glow || bellyMark ? `<g clip-path="url(#${clip})">${glow}${bellyMark}</g>` : ''}
    <path d="${S.d}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    ${feetArt(L, S, dark)}${exClaws(L, S)}
    ${cheekArt(L, S, cheeks)}
    ${eyes(L, S, baby)}${exNose(L, S)}${exWhiskers(L, S, cheeks)}${exStache(L, S)}${mouth(L, S, baby)}
    ${hat ? hatSVG(hat, L.shape, S) : ''}
  </g></g></svg>`;
}

// ---- hats, drawn like the monster (the emoji stays in a <desc>, for anything that reads it).
// Each is drawn sitting on (0, 0), about 64 wide at its base, then set on the head of each body
// shape: where the top of its head is, and how big a hat it takes.
const HAT_FIT = [{ y: 53, k: 1 }, { y: 59, k: 1 }, { y: 41, k: 0.85 }, { y: 88, k: 1.12 }];
const EARS = [[64, 49], [74, 55], [52, 38], [104, 68]]; // headphones: [height, half the head's width there]
const ink = (w) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const starPts = (x, y, R, k = 0.45) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? R * k : R; return `${(x + rr * Math.cos(a)).toFixed(1)},${(y + rr * Math.sin(a)).toFixed(1)}`; }).join(' ');
const HATS = {
  bow: () => `<g transform="translate(14 -8) rotate(-14)"><path d="M -3 5 L -12 28 L -4 25 L 0 31 L 4 6 Z" fill="#f06595" ${ink(3)}/>
    <path d="M 0 0 C -8 -22 -38 -22 -34 0 C -38 22 -8 22 0 0 Z" fill="#ff6b9b" ${ink(4)}/><path d="M 0 0 C 8 -22 38 -22 34 0 C 38 22 8 22 0 0 Z" fill="#ff6b9b" ${ink(4)}/>
    <path d="M -5 0 C -12 -8 -22 -8 -26 -2 M 5 0 C 12 -8 22 -8 26 -2" stroke="#d6336c" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse cx="0" cy="0" rx="7.5" ry="9" fill="#f06595" ${ink(3.5)}/><ellipse cx="-22" cy="-7" rx="4" ry="6" fill="#fff" opacity=".45" transform="rotate(-30 -22 -7)"/></g>`,
  tophat: () => `<ellipse cx="0" cy="-3" rx="37" ry="9" fill="#343a40" ${ink(4)}/><path d="M -23 -5 L -25 -52 Q 0 -58 25 -52 L 23 -5 Q 0 1 -23 -5 Z" fill="#343a40" ${ink(4)}/>
    <path d="M -23.6 -15 Q 0 -9 23.6 -15 L 24 -25 Q 0 -19 -24 -25 Z" fill="#e03131" ${ink(2.5)}/><ellipse cx="0" cy="-53" rx="25" ry="5.5" fill="#495057" ${ink(3)}/>
    <path d="M -15 -46 L -16 -31" stroke="#868e96" stroke-width="3.5" stroke-linecap="round"/>`,
  crown: () => `<path d="M -29 0 L -33 -36 L -16 -20 L 0 -44 L 16 -20 L 33 -36 L 29 0 Q 0 6 -29 0 Z" fill="#ffd43b" ${ink(4)}/><path d="M 13 -17 L 25 -28 L 24 -5 Z" fill="#fab005" opacity=".75"/>
    <path d="M -30 -9 Q 0 -3 30 -9" stroke="#f08c00" stroke-width="4" fill="none"/><path d="M -22 -26 L -20 -14" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>
    <circle cx="0" cy="-15" r="5" fill="#ff6b6b" ${ink(2.2)}/><circle cx="-17" cy="-12" r="3.6" fill="#4dabf7" ${ink(2)}/><circle cx="17" cy="-12" r="3.6" fill="#51cf66" ${ink(2)}/>
    <circle cx="-33" cy="-38" r="4" fill="#ffd43b" ${ink(2.5)}/><circle cx="0" cy="-46" r="4.5" fill="#ffd43b" ${ink(2.5)}/><circle cx="33" cy="-38" r="4" fill="#ffd43b" ${ink(2.5)}/>`,
  cap: () => `<path d="M 8 -3 C 30 -10 54 -6 62 3 C 46 8 24 6 8 2 Z" fill="#1c7ed6" ${ink(4)}/><path d="M -31 1 C -31 -36 31 -36 31 1 Q 0 6 -31 1 Z" fill="#4dabf7" ${ink(4)}/>
    <path d="M 0 -27 V 2 M -17 -21 Q -11 -10 -13 2 M 17 -21 Q 11 -10 13 2" stroke="#1c7ed6" stroke-width="2.5" fill="none"/>
    <path d="M -24 -14 Q -20 -24 -10 -28" stroke="#fff" stroke-width="3.5" opacity=".55" fill="none" stroke-linecap="round"/><circle cx="0" cy="-28" r="4" fill="#ff6b6b" ${ink(2)}/>`,
  grad: () => `<path d="M -22 -1 L -22 -18 Q 0 -12 22 -18 L 22 -1 Q 0 5 -22 -1 Z" fill="#343a40" ${ink(4)}/><path d="M 0 -36 L 42 -22 L 0 -9 L -42 -22 Z" fill="#495057" ${ink(4)}/>
    <path d="M -4 -32 L -30 -23" stroke="#868e96" stroke-width="3" stroke-linecap="round"/><path d="M 0 -23 Q 24 -21 31 -15 L 31 4" stroke="#ffd43b" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M 27 3 H 35 L 37 15 H 25 Z" fill="#ffd43b" ${ink(2.5)}/><circle cx="0" cy="-23" r="4" fill="#ffd43b" ${ink(2)}/>`,
  flower: () => `<g transform="translate(-16 -10)"><path d="M 6 6 Q 22 4 27 -7 Q 14 -9 6 6 Z" fill="#51cf66" ${ink(2.5)}/>
    ${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-12" rx="9" ry="12" fill="#ffa8c5" ${ink(3.5)} transform="rotate(${a})"/>`).join('')}
    ${[36, 108, 180, 252, 324].map((a) => `<path d="M 0 -7 L 0 -14" stroke="#f06595" stroke-width="2.5" stroke-linecap="round" transform="rotate(${a})"/>`).join('')}<circle r="7.5" fill="#ffd43b" ${ink(3)}/></g>`,
  sunhat: () => `<ellipse cx="0" cy="-5" rx="48" ry="11" fill="#ffe8a3" ${ink(4)}/><path d="M -38 -3 Q -22 2 -8 0 M 10 1 Q 24 2 38 -3" stroke="#e0b84a" stroke-width="2.5" fill="none"/>
    <path d="M -24 -7 C -24 -38 24 -38 24 -7 Q 0 -1 -24 -7 Z" fill="#ffe08a" ${ink(4)}/><path d="M -24.4 -11 Q 0 -5 24.4 -11 L 23.6 -19 Q 0 -13 -23.6 -19 Z" fill="#ff6b9b" ${ink(2.5)}/>
    <g transform="translate(17 -16)">${[0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-5" r="4.2" fill="#fff" ${ink(1.8)} transform="rotate(${a})"/>`).join('')}<circle r="3.4" fill="#ffd43b" ${ink(1.6)}/></g>`,
  mushroom: () => `<path d="M -40 -1 C -42 -42 42 -42 40 -1 Q 0 7 -40 -1 Z" fill="#ff6b6b" ${ink(4)}/><path d="M 22 -30 C 34 -22 38 -12 38 -3 Q 30 0 24 1 C 28 -10 28 -20 22 -30 Z" fill="#e03131" opacity=".6"/>
    <ellipse cx="-17" cy="-22" rx="8" ry="6" fill="#fff" ${ink(2)}/><ellipse cx="11" cy="-29" rx="7" ry="5" fill="#fff" ${ink(2)}/><ellipse cx="25" cy="-12" rx="5" ry="4" fill="#fff" ${ink(2)}/>
    <ellipse cx="-30" cy="-8" rx="4" ry="3" fill="#fff" ${ink(1.8)}/><ellipse cx="-2" cy="-9" rx="4" ry="3" fill="#fff" ${ink(1.8)}/>`,
  starhat: () => `<path d="M -26 -2 Q 0 4 26 -2 L 26 -9 Q 0 -3 -26 -9 Z" fill="#b197fc" ${ink(3)}/><path d="M 0 -6 Q -5 -14 2 -22" stroke="${INK}" stroke-width="3" fill="none"/>
    <g transform="translate(3 -40) rotate(-8)"><polygon points="${starPts(0, 0, 25, 0.46)}" fill="#ffd43b" ${ink(4)}/><polygon points="${starPts(-2, -1, 12, 0.46)}" fill="#fff3bf" opacity=".75"/></g>
    <path d="M 31 -54 l 2 -5 l 2 5 l 5 2 l -5 2 l -2 5 l -2 -5 l -5 -2 Z" fill="#fff59d" ${ink(1.2)}/><path d="M -30 -38 l 1.5 -4 l 1.5 4 l 4 1.5 l -4 1.5 l -1.5 4 l -1.5 -4 l -4 -1.5 Z" fill="#fff59d" ${ink(1.2)}/>`,
  headphones: (shape, S) => {
    const [y, w] = EARS[shape], top = S.top - 20, band = `M ${100 - w + 2} ${y} C ${100 - w} ${top} ${100 + w} ${top} ${100 + w - 2} ${y}`;
    return `<path d="${band}" stroke="${INK}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="${band}" stroke="#4dabf7" stroke-width="6" fill="none" stroke-linecap="round"/>
      ${[-1, 1].map((s) => `<rect x="${100 + s * w - 10}" y="${y - 15}" width="20" height="30" rx="9" fill="#ff6b6b" ${ink(4)}/><rect x="${100 + s * w - 4}" y="${y - 9}" width="8" height="18" rx="4" fill="#ffa8a8"/>`).join('')}`;
  },
  cherries: () => `<path d="M 4 -38 Q -8 -28 -11 -14 M 4 -38 Q 12 -24 13 -12" stroke="#2f9e44" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M 4 -38 Q 18 -48 30 -38 Q 18 -32 4 -38 Z" fill="#51cf66" ${ink(2.5)}/>
    <circle cx="-11" cy="-5" r="11" fill="#e03131" ${ink(3.5)}/><circle cx="14" cy="-3" r="11" fill="#e03131" ${ink(3.5)}/><circle cx="-14" cy="-9" r="3" fill="#fff" opacity=".7"/><circle cx="11" cy="-7" r="3" fill="#fff" opacity=".7"/>`,
  balloonhat: () => `<path d="M 0 -2 Q -10 -18 9 -33" stroke="${INK}" stroke-width="2.5" fill="none"/><path d="M 4 -32 L 9 -38 L 14 -32 Z" fill="#ff6b6b" ${ink(2.5)}/>
    <ellipse cx="9" cy="-60" rx="18" ry="22" fill="#ff6b6b" ${ink(3.5)}/><ellipse cx="2" cy="-69" rx="4.5" ry="7.5" fill="#fff" opacity=".55" transform="rotate(20 2 -69)"/><circle cx="0" cy="-2" r="4" fill="#ff6b6b" ${ink(2)}/>`,
  feather: () => `<path d="M -27 -1 Q 0 5 27 -1 L 27 -9 Q 0 -3 -27 -9 Z" fill="#ffd43b" ${ink(3)}/>
    <g transform="translate(8 -6) rotate(16)"><path d="M 0 0 C -16 -20 -14 -52 4 -70 C 16 -50 16 -20 0 0 Z" fill="#b197fc" ${ink(3.5)}/><path d="M 0 -2 Q 3 -36 4 -66" stroke="#7048e8" stroke-width="2.5" fill="none"/>
    <path d="M -8 -30 L 1 -26 M -9 -44 L 2 -40 M 9 -36 L 3 -32 M 9 -50 L 4 -46" stroke="#7048e8" stroke-width="2" stroke-linecap="round"/></g>`,
  heartbow: () => `<path d="M 0 0 C -32 -18 -32 -46 -13 -48 C -4 -48 0 -42 0 -37 C 0 -42 4 -48 13 -48 C 32 -46 32 -18 0 0 Z" fill="#ff6b9b" ${ink(4)}/>
    <path d="M 0 -37 V -3 M -24 -27 Q 0 -21 24 -27" stroke="#ffd43b" stroke-width="6" fill="none"/><path d="M -18 -38 Q -21 -30 -16 -22" stroke="#fff" stroke-width="3" opacity=".5" fill="none" stroke-linecap="round"/>
    <path d="M 0 -40 C -6 -54 -20 -52 -16 -42 C -14 -38 -6 -38 0 -40 Z M 0 -40 C 6 -54 20 -52 16 -42 C 14 -38 6 -38 0 -40 Z" fill="#ffd43b" ${ink(2.5)}/>`,
};
function hatSVG(hat, shape, S) {
  const art = HATS[hat.id];
  if (!art) return `<text class="m-hat" x="100" y="${S.top + 12}" font-size="60" text-anchor="middle">${hat.emoji}</text>`;
  if (hat.id === 'headphones') return `<g class="m-hat h-headphones"><desc>${hat.emoji}</desc>${art(shape, S)}</g>`;
  const f = HAT_FIT[shape] || HAT_FIT[0];
  return `<g class="m-hat h-${hat.id}" transform="translate(100 ${f.y}) scale(${f.k})"><desc>${hat.emoji}</desc>${art()}</g>`;
}

// ---- rare traits
const sparkleAt = (x, y, R, fill = '#fff') => `<path d="M ${x} ${y - R} Q ${x} ${y} ${x + R} ${y} Q ${x} ${y} ${x} ${y + R} Q ${x} ${y} ${x - R} ${y} Q ${x} ${y} ${x} ${y - R} Z" fill="${fill}"/>`;
const starAt = (x, y, R) => `<polygon points="${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? R * 0.45 : R; return `${(x + rr * Math.cos(a)).toFixed(1)},${(y + rr * Math.sin(a)).toFixed(1)}`; }).join(' ')}" fill="#ffd43b" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
function wings(S) {
  const y = S.arm[0][1] - 34;
  return [-1, 1].map((s) => {
    const x = 100 + s * 46;
    return `<path d="M ${x} ${y} C ${x + s * 46} ${y - 46} ${x + s * 74} ${y - 6} ${x + s * 60} ${y + 22} C ${x + s * 46} ${y + 14} ${x + s * 36} ${y + 28} ${x} ${y + 20} Z" fill="#f1f8ff" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M ${x + s * 12} ${y + 6} Q ${x + s * 34} ${y - 14} ${x + s * 52} ${y + 6}" fill="none" stroke="#a5d8ff" stroke-width="3"/>`;
  }).join('');
}
function antennae(S) {
  return [-1, 1].map((s) => `<path d="M ${100 + s * 12} ${S.top + 8} Q ${100 + s * 16} ${S.top - 24} ${100 + s * 30} ${S.top - 40}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>${starAt(100 + s * 31, S.top - 44, 11)}`).join('');
}
function traitOverlay(L, S, clip) {
  const out = [];
  if (L.trait === 'sparkle' || L.trait === 'gold') {
    const r = rng(L.seed * 13 + 5);
    for (let i = 0; i < (L.trait === 'gold' ? 5 : 8); i++) out.push(sparkleAt(30 + r() * 140, S.top + 22 + r() * (170 - S.top), 5 + r() * 5, i % 2 ? '#fff' : '#fff3bf'));
    if (L.trait === 'gold') out.push(`<path d="M 30 ${S.top + 120} L 120 ${S.top + 10} L 150 ${S.top + 10} L 60 ${S.top + 120} Z" fill="#fff" opacity=".22"/>`);
  }
  if (L.trait === 'rainbow') {
    const [bx, by, brx] = S.belly;
    ['#ff6b6b', '#ffd43b', '#51cf66', '#4dabf7'].forEach((c, i) => out.push(`<path d="M ${bx - brx + 6 + i * 7} ${by + 10} A ${brx - 6 - i * 7} ${brx - 6 - i * 7} 0 0 1 ${bx + brx - 6 - i * 7} ${by + 10}" fill="none" stroke="${c}" stroke-width="6" opacity=".75"/>`));
  }
  return out.length ? `<g clip-path="url(#${clip})">${out.join('')}</g>` : '';
}

// The egg in its nest; cracks show how close it is to hatching. A rare egg shows its trait.
export function eggSVG(m, { cls = '' } = {}) {
  const r = rng(m.seed);
  const hue = lookOf(m).baseHue;
  const spots = Array.from({ length: 6 }, () => `<ellipse cx="${66 + r() * 68}" cy="${78 + r() * 92}" rx="${6 + r() * 8}" ry="${5 + r() * 6}" fill="${hsl(hue, 62, 66)}"/>`).join('');
  const w = m.warm || 0;
  const cracks = [
    'M 62 128 L 74 120 L 80 132 L 92 122 L 98 132',
    'M 104 104 L 112 114 L 122 106 L 128 118 L 138 112',
    'M 70 156 L 84 148 L 92 160 L 106 150 L 116 160 L 128 150',
  ].slice(0, w).map((d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>`).join('');
  const clip = `eclip${++uid}`;
  const egg = 'M 100 52 C 136 52 154 112 154 142 C 154 174 130 192 100 192 C 70 192 46 174 46 142 C 46 112 64 52 100 52 Z';
  return `<svg viewBox="${VIEW}" class="monster-svg egg-svg ${cls}" aria-hidden="true"><defs><clipPath id="${clip}"><path d="${egg}"/></clipPath></defs>
    <g class="m-body egg">
      <ellipse cx="100" cy="196" rx="74" ry="16" fill="#a0703c" stroke="${INK}" stroke-width="4"/>
      ${m.trait === 'wings' ? [-1, 1].map((s) => `<path d="M ${100 + s * 50} 122 C ${100 + s * 84} 96 ${100 + s * 96} 130 ${100 + s * 82} 146 C ${100 + s * 70} 140 ${100 + s * 62} 150 ${100 + s * 50} 144 Z" fill="#f1f8ff" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`).join('') : ''}
      ${m.trait === 'antennae' ? [-1, 1].map((s) => `<path d="M ${100 + s * 10} 56 Q ${100 + s * 14} 34 ${100 + s * 26} 22" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>${starAt(100 + s * 27, 18, 10)}`).join('') : ''}
      <path d="${egg}" fill="${m.trait === 'gold' ? hsl(44, 86, 62) : hsl(hue, 40, 93)}"/>
      <g clip-path="url(#${clip})">${m.trait === 'gold' ? '' : spots}${m.trait === 'rainbow' ? ['#ff6b6b', '#ffd43b', '#51cf66', '#4dabf7'].map((c, i) => `<rect x="40" y="${118 + i * 11}" width="120" height="11" fill="${c}" opacity=".8"/>`).join('') : ''}${m.trait === 'sparkle' || m.trait === 'gold' ? [[78, 140, 9], [122, 110, 7], [116, 162, 6], [90, 176, 5]].map(([x, y, R]) => sparkleAt(x, y, R, '#fff')).join('') : ''}<ellipse cx="82" cy="92" rx="10" ry="18" fill="#fff" opacity=".7" transform="rotate(20 82 92)"/></g>
      <path d="${egg}" fill="none" stroke="${INK}" stroke-width="5"/>
      ${cracks}
      <path d="M 30 192 Q 60 176 84 192 M 116 192 Q 140 176 170 192 M 46 200 Q 100 186 154 200" fill="none" stroke="#7a5230" stroke-width="5" stroke-linecap="round"/>
    </g></svg>`;
}
