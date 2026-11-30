// Story pictures: a drawn background (a park, a kitchen, the beach, a forest at night...) with the
// story's characters and things placed in it, like stickers in a picture book. Each story has a
// spec, written for it (content/scenes.json): { bg, time, props: [{ e, x, y, s, flip }] } with x, y
// in percent of the picture (y is where the thing stands) and s its size (1 = about a seventh of
// the picture's height). The backgrounds are drawn here, in SVG, so they need no image files.
// A scene shows the setting and the characters, never the answer to a question about the story.

const W = 320, H = 180;
const SKIES = {
  day: ['#8fd3ff', '#d8f1ff'], sunset: ['#ff9a76', '#ffe0a3'], night: ['#1b2550', '#3d4a8a'], dawn: ['#b4c6ff', '#ffe3c4'], rain: ['#7d8da3', '#c3cedb'], indoor: ['#fdf3e1', '#f6e4c6'],
};
const sky = (t) => { const [a, b] = SKIES[t] || SKIES.day; return `<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sk)"/>`; };
const sun = (t) => (t === 'night' ? `<circle cx="262" cy="34" r="16" fill="#fff6c9"/><circle cx="270" cy="28" r="14" fill="#2a3566"/>${[[40, 22], [92, 40], [150, 18], [205, 44], [300, 70], [24, 64]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#fff"/>`).join('')}`
  : t === 'sunset' ? '<circle cx="250" cy="96" r="26" fill="#ffd27a" opacity=".9"/>' : t === 'indoor' || t === 'rain' ? '' : '<circle cx="270" cy="32" r="17" fill="#ffe066"/><circle cx="270" cy="32" r="24" fill="#ffe066" opacity=".25"/>');
const cloud = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".9"><ellipse cx="0" cy="0" rx="18" ry="9"/><ellipse cx="14" cy="-5" rx="13" ry="10"/><ellipse cx="-12" cy="-3" rx="11" ry="8"/></g>`;
const clouds = (t) => (t === 'day' || t === 'dawn' ? cloud(70, 34) + cloud(180, 22, 0.8) : t === 'sunset' ? cloud(90, 40, 0.9).replace('#fff', '#ffe8d6')
  : t === 'rain' ? [cloud(60, 30, 1.5), cloud(170, 24, 1.3), cloud(270, 34, 1.4)].map((c) => c.replace('#fff', '#9aa8bb')).join('') : '');
// rain falling over the whole picture (in front of the background)
const RAIN = `<g stroke="#e7f0fa" stroke-width="1.6" stroke-linecap="round" opacity=".8">${Array.from({ length: 34 }, (_, i) => { const x = (i * 37) % 330, y = (i * 53) % 170; return `<line x1="${x}" y1="${y}" x2="${x - 4}" y2="${y + 12}"/>`; }).join('')}</g>`;
const hills = (c1, c2, y = 118) => `<path d="M0 ${y} Q60 ${y - 26} 130 ${y - 6} T320 ${y - 10} V180 H0Z" fill="${c1}"/><path d="M0 ${y + 16} Q90 ${y - 4} 180 ${y + 12} T320 ${y + 6} V180 H0Z" fill="${c2}"/>`;
const tree = (x, y, s = 1, c = '#4caf50') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-6" width="6" height="22" rx="2" fill="#8d6e63"/><circle cx="0" cy="-16" r="16" fill="${c}"/><circle cx="-10" cy="-8" r="10" fill="${c}"/><circle cx="10" cy="-8" r="10" fill="${c}"/></g>`;
const pine = (x, y, s = 1, c = '#2e7d32') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="0" width="6" height="12" fill="#795548"/><path d="M0 -36 L18 0 H-18Z" fill="${c}"/><path d="M0 -48 L14 -20 H-14Z" fill="${c}"/></g>`;
const flowers = (y) => [24, 58, 210, 248, 296].map((x, i) => `<circle cx="${x}" cy="${y + (i % 2) * 6}" r="3" fill="${['#ff8fab', '#ffd43b', '#fff', '#b197fc', '#ff8787'][i]}"/>`).join('');
const house = (x, y, s = 1, c = '#ffb4a2') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-22" y="-26" width="44" height="30" fill="${c}"/><path d="M-28 -24 L0 -46 L28 -24Z" fill="#c9514b"/><rect x="-6" y="-12" width="12" height="16" fill="#7c4a2d"/><rect x="-18" y="-20" width="9" height="8" fill="#d0ebff"/><rect x="9" y="-20" width="9" height="8" fill="#d0ebff"/></g>`;
const floor = (c = '#d8b07a', y = 128) => `<rect y="${y}" width="${W}" height="${H - y}" fill="${c}"/><rect y="${y}" width="${W}" height="3" fill="rgba(0,0,0,.08)"/>`;
// a four-pointed sparkle, for the plain background
const sparkle = (x, y, r, c) => `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z" fill="${c}"/>`;
const windowSq = (x, y, t = 'day') => `<rect x="${x}" y="${y}" width="46" height="38" rx="3" fill="${t === 'night' ? '#2a3566' : '#bfe6ff'}" stroke="#fff" stroke-width="4"/><line x1="${x + 23}" y1="${y}" x2="${x + 23}" y2="${y + 38}" stroke="#fff" stroke-width="3"/>`;

// Each background: (time) => svg body.
export const BACKGROUNDS = {
  park: (t) => sky(t) + sun(t) + clouds(t) + hills('#9ad46a', '#7cc456') + tree(40, 118, 1.1) + tree(282, 112, 0.9, '#66bb6a') + flowers(150),
  meadow: (t) => sky(t) + sun(t) + clouds(t) + hills('#b5e48c', '#99d98c', 122) + flowers(156) + flowers(168),
  farm: (t) => sky(t) + sun(t) + clouds(t) + hills('#c5e17a', '#a3cf62') + `<g transform="translate(250 120)"><rect x="-26" y="-34" width="52" height="38" fill="#d64545"/><path d="M-30 -32 L0 -54 L30 -32Z" fill="#8c2f2f"/><rect x="-9" y="-16" width="18" height="20" fill="#fff"/></g>` + `<path d="M0 150 H320" stroke="#c49a6c" stroke-width="3" stroke-dasharray="10 6"/>`,
  forest: (t) => sky(t) + sun(t) + hills('#6aa84f', '#4e8f3a', 124) + pine(30, 120, 1.2) + pine(70, 126, 1) + pine(250, 122, 1.25, '#1b5e20') + pine(292, 128, 1) + tree(150, 120, 0.8, '#388e3c'),
  beach: (t) => sky(t) + sun(t) + clouds(t) + `<rect y="96" width="${W}" height="34" fill="#4dabf7"/><path d="M0 104 Q40 98 80 104 T160 104 T240 104 T320 104" stroke="#d0ebff" stroke-width="2" fill="none"/><path d="M0 128 Q80 118 160 126 T320 122 V180 H0Z" fill="#f6dca4"/>`,
  ocean: () => `<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4dc4ff"/><stop offset="1" stop-color="#1864ab"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sk)"/>` + [[40, 50], [120, 30], [230, 60], [290, 26]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="none" stroke="#d0ebff"/>`).join('') + `<path d="M0 160 Q60 146 120 158 T240 152 T320 156 V180 H0Z" fill="#e9c46a"/><path d="M30 160 q-6 -20 2 -36 M38 160 q8 -18 0 -30" stroke="#2f9e44" stroke-width="4" fill="none"/><path d="M280 158 q-4 -24 6 -40" stroke="#2f9e44" stroke-width="4" fill="none"/>`,
  pond: (t) => sky(t) + sun(t) + clouds(t) + hills('#9ad46a', '#86c75b') + `<ellipse cx="170" cy="150" rx="96" ry="20" fill="#4dabf7"/><ellipse cx="150" cy="146" rx="20" ry="3" fill="#a5d8ff"/>` + `<path d="M60 150 q-3 -22 3 -30 M66 150 q3 -18 -1 -26" stroke="#2f9e44" stroke-width="3" fill="none"/>`,
  garden: (t) => sky(t) + sun(t) + clouds(t) + `<rect y="120" width="${W}" height="60" fill="#8fd16a"/>` + `<path d="M0 116 H320" stroke="#c08b5c" stroke-width="10"/>` + [20, 60, 100, 140, 180, 220, 260, 300].map((x) => `<rect x="${x - 3}" y="98" width="6" height="22" fill="#e0b083"/>`).join('') + flowers(150) + flowers(164),
  snow: (t) => sky(t === 'day' ? 'dawn' : t) + sun(t) + hills('#f1f5f9', '#e2e8f0', 120) + pine(40, 122, 1.1, '#2f6f4f') + pine(276, 118, 1.2, '#2f6f4f') + [[60, 40], [140, 70], [210, 30], [250, 80], [100, 90], [300, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#fff"/>`).join(''),
  town: (t) => sky(t) + sun(t) + clouds(t) + house(56, 124, 1.1) + house(150, 122, 0.95, '#ffd8a8') + house(250, 124, 1.15, '#b2f2bb') + `<rect y="128" width="${W}" height="52" fill="#adb5bd"/><path d="M0 154 H320" stroke="#f8f9fa" stroke-width="3" stroke-dasharray="14 10"/>`,
  home: (t) => `<rect width="${W}" height="${H}" fill="#fdf0d5"/>` + windowSq(40, 30, t) + windowSq(234, 30, t) + `<rect x="130" y="40" width="50" height="34" rx="3" fill="#e9c46a" opacity=".5"/>` + floor('#c99a6b') + `<rect x="110" y="104" width="100" height="30" rx="10" fill="#e76f51"/><rect x="104" y="94" width="18" height="40" rx="8" fill="#d35f43"/><rect x="198" y="94" width="18" height="40" rx="8" fill="#d35f43"/>`,
  kitchen: (t) => `<rect width="${W}" height="${H}" fill="#e9f5ef"/>` + windowSq(137, 22, t) + `<rect x="0" y="86" width="${W}" height="44" fill="#ffffff"/><rect x="0" y="82" width="${W}" height="6" fill="#adb5bd"/>` + [20, 80, 230, 290].map((x) => `<rect x="${x - 22}" y="92" width="44" height="34" rx="3" fill="#a5d8ff"/><circle cx="${x + 14}" cy="109" r="2" fill="#495057"/>`).join('') + floor('#dee2e6', 130),
  bedroom: (t) => `<rect width="${W}" height="${H}" fill="#e5dbff"/>` + windowSq(40, 26, t) + floor('#b197fc', 130) + `<rect x="170" y="98" width="120" height="34" rx="6" fill="#fff"/><rect x="170" y="90" width="30" height="16" rx="6" fill="#fff8e1"/><rect x="200" y="100" width="90" height="32" rx="6" fill="#74c0fc"/><rect x="162" y="80" width="10" height="56" rx="3" fill="#8d6e63"/>`,
  school: (t) => `<rect width="${W}" height="${H}" fill="#fff4e6"/><rect x="70" y="20" width="180" height="70" rx="4" fill="#2f5d50" stroke="#a0522d" stroke-width="6"/><path d="M90 46 h40 M90 60 h70" stroke="#e9ecef" stroke-width="3"/>` + windowSq(268, 28, t) + floor('#e3b778', 128) + [70, 160, 250].map((x) => `<rect x="${x - 26}" y="112" width="52" height="8" fill="#a0522d"/><rect x="${x - 22}" y="120" width="5" height="20" fill="#a0522d"/><rect x="${x + 17}" y="120" width="5" height="20" fill="#a0522d"/>`).join(''),
  store: (t) => `<rect width="${W}" height="${H}" fill="#fff9db"/><rect x="0" y="0" width="${W}" height="20" fill="#ff8787"/>${[0, 40, 80, 120, 160, 200, 240, 280].map((x) => `<rect x="${x}" y="0" width="20" height="20" fill="#fff"/>`).join('')}` + [44, 86].map((y) => `<rect x="20" y="${y}" width="280" height="6" fill="#ced4da"/>`).join('') + [30, 60, 90, 130, 170, 210, 250, 280].map((x, i) => `<rect x="${x}" y="${30 + (i % 2) * 42}" width="16" height="14" rx="2" fill="${['#ffa94d', '#69db7c', '#4dabf7', '#f783ac'][i % 4]}"/>`).join('') + floor('#e9ecef', 128),
  space: () => `<rect width="${W}" height="${H}" fill="#14163a"/>` + [[30, 20], [80, 60], [140, 26], [200, 70], [250, 18], [300, 52], [60, 120], [180, 110], [280, 130], [120, 150]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#fff"/>`).join('') + `<circle cx="70" cy="44" r="18" fill="#ffa94d"/><ellipse cx="70" cy="44" rx="30" ry="6" fill="none" stroke="#ffd8a8" stroke-width="3"/><path d="M0 160 Q160 130 320 160 V180 H0Z" fill="#868e96"/>`,
  playground: (t) => sky(t) + sun(t) + clouds(t) + `<rect y="126" width="${W}" height="54" fill="#8fd16a"/>` + `<g stroke="#e8590c" stroke-width="4" fill="none"><path d="M40 126 L60 70 L80 126"/><path d="M60 70 H120"/><path d="M100 70 L120 126 M120 70 L140 126"/></g><path d="M92 72 v30 M112 72 v30" stroke="#495057" stroke-width="2"/><rect x="86" y="100" width="32" height="5" fill="#495057"/>` + `<path d="M220 126 L250 76 H270 L270 126" fill="#4dabf7"/><path d="M250 76 L300 126" stroke="#ffd43b" stroke-width="8"/>`,
  sky: (t) => sky(t) + sun(t) + cloud(60, 60, 1.4) + cloud(200, 110, 1.2) + cloud(270, 40, 0.9),
  // no place at all: for a story whose question asks where it happens
  plain: (t) => `<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t === 'night' ? '#3b3f77' : '#efe9ff'}"/><stop offset="1" stop-color="${t === 'night' ? '#6f6aa8' : '#fff1e2'}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sk)"/>`
    + [[44, 40, 9, '#ffc9de'], [126, 24, 6, '#ffe066'], [206, 52, 8, '#b2f2bb'], [286, 30, 10, '#a5d8ff'], [250, 84, 5, '#d0bfff'], [80, 86, 5, '#ffd8a8']].map(([x, y, r, c]) => sparkle(x, y, r, t === 'night' ? '#fff3bf' : c)).join('')
    + `<path d="M0 126 Q80 114 160 124 T320 118 V180 H0Z" fill="${t === 'night' ? '#4c4a86' : '#f8e3c6'}"/><path d="M0 142 Q100 132 200 141 T320 137 V180 H0Z" fill="${t === 'night' ? '#403e74' : '#f1d4ad'}"/>`,
};
export const BG_NAMES = Object.keys(BACKGROUNDS);

// The picture: the background, then the things in it, back to front (higher y in front). Each
// picture's gradient gets its own id, since several can be on one page.
let seq = 0;
export function sceneHTML(spec, { cls = '' } = {}) {
  if (!spec || !BACKGROUNDS[spec.bg]) return '';
  const t = SKIES[spec.time] ? spec.time : 'day', id = `sk${++seq}`;
  const props = [...(spec.props || [])].sort((a, b) => a.y - b.y);
  const bg = BACKGROUNDS[spec.bg](t).replace('id="sk"', `id="${id}"`).replace('url(#sk)', `url(#${id})`) + (t === 'rain' && spec.bg !== 'plain' ? RAIN : '');
  return `<div class="scene-pic ${cls}"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${bg}</svg>${props.map((p) => `<span class="sp-prop" style="left:${p.x}%;top:${p.y}%;--s:${p.s ?? 1}${p.flip ? ';--f:-1' : ''}">${p.e}</span>`).join('')}</div>`;
}
