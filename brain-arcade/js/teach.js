// Teach, then practice (the educator's review): a short worked example, 20–40 seconds, before a
// child's question when the skill is new to them, or after they missed it twice in a row. Each
// example is worked step by step on a card while the voice says it (play.js teachFirst). They are
// fixed examples, not made up each time, so the recorded voice has every line, and each one shows a
// way to work it out: count on, make a ten, think addition, skip count, break apart, look back in
// the story, try each word in the sentence...
// Examples are chosen by the question's difficulty (lo, hi) and take turns, so a second showing is
// a different example where there is one.
import * as S from './svg.js';

// ---------------------------------------------------------------- pictures for the steps
const eq = (html, cls = '') => `<div class="t-eq ${cls}">${html}</div>`;
const hl = (s) => `<b class="t-hl">${s}</b>`;
const ok = (s) => `<b class="t-ok">${s}</b>`;
const no = (s) => `<s class="t-no">${s}</s>`;
const stack = (...parts) => `<div class="t-stack">${parts.join('')}</div>`;
const caption = (s) => `<div class="t-cap">${s}</div>`;

// A number line 0..max with hops from `from` (dir +1 or -1), landing marked.
function hopLine(max, from, hops = 0, dir = 1) {
  const W = 360, x0 = 14, u = (W - 2 * x0) / max, y = 58, X = (v) => x0 + v * u;
  let b = `<line x1="${x0}" y1="${y}" x2="${W - x0}" y2="${y}" stroke="#2b2d42" stroke-width="3"/>`;
  for (let v = 0; v <= max; v++) {
    const land = hops && v === from + dir * hops, start = v === from;
    b += `<line x1="${X(v)}" y1="${y - 7}" x2="${X(v)}" y2="${y + 7}" stroke="#2b2d42" stroke-width="2"/>`;
    b += `<text x="${X(v)}" y="${y + 26}" text-anchor="middle" font-size="${max > 12 ? 13 : 16}" font-weight="${land || start ? 800 : 500}" fill="${land ? '#2b8a3e' : start ? '#e8590c' : '#2b2d42'}">${v}</text>`;
  }
  for (let k = 0; k < hops; k++) {
    const a = X(from + dir * k), c = X(from + dir * (k + 1));
    b += `<path d="M ${a} ${y - 6} Q ${(a + c) / 2} ${y - 40} ${c} ${y - 6}" fill="none" stroke="#4dabf7" stroke-width="3"/>`;
    b += `<text x="${(a + c) / 2}" y="${y - 30}" text-anchor="middle" font-size="13" font-weight="700" fill="#1971c2">${k + 1}</text>`;
  }
  b += `<circle cx="${X(from)}" cy="${y}" r="7" fill="#e8590c"/>`;
  if (hops) b += `<circle cx="${X(from + dir * hops)}" cy="${y}" r="7" fill="#2b8a3e"/>`;
  return S.wrap(W, 96, b, 'qsvg t-line');
}

// Two ten frames: `a` red dots, then `b` blue ones; `moved` of the blue fill up the first frame.
function frames(a, bl, moved = 0) {
  const u = 30;
  let b = '';
  const dots = [[...Array(a).fill('#ff6b6b'), ...Array(moved).fill('#4dabf7')], Array(bl - moved).fill('#4dabf7')];
  dots.forEach((list, f) => {
    const y0 = 4 + f * (u * 2 + 14);
    for (let i = 0; i < 10; i++) {
      const x = 4 + (i % 5) * u, y = y0 + Math.floor(i / 5) * u;
      b += `<rect x="${x}" y="${y}" width="${u}" height="${u}" fill="#fff" stroke="#2b2d42" stroke-width="2"/>`;
      if (list[i]) b += `<circle cx="${x + u / 2}" cy="${y + u / 2}" r="${u * 0.36}" fill="${list[i]}"/>`;
    }
  });
  return S.wrap(u * 5 + 8, u * 4 + 22, b, 'qsvg tenframe');
}

// An array of dots, rows × cols; the rows from `split` on in a second colour, with a line between.
function dotsArray(rows, cols, split = 0) {
  const u = 24;
  let b = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) b += `<circle cx="${10 + c * u + u / 2}" cy="${10 + r * u + u / 2 + (split && r >= split ? 10 : 0)}" r="${u * 0.36}" fill="${split && r >= split ? '#4dabf7' : '#9775fa'}"/>`;
  if (split) b += `<line x1="4" y1="${10 + split * u + 5}" x2="${cols * u + 16}" y2="${10 + split * u + 5}" stroke="#e8590c" stroke-width="3" stroke-dasharray="6 4"/>`;
  return S.wrap(cols * u + 20, rows * u + 20 + (split ? 10 : 0), b, 'qsvg array');
}

// Equal groups of an emoji, with a running count under each group (skip counting).
function groups(g, k, e, counts = false) {
  return `<div class="groups">${Array.from({ length: g }, (_, i) => `<span class="t-grp"><span class="grp">${S.emojiGroupHTML(e, k)}</span>${counts ? `<b>${(i + 1) * k}</b>` : ''}</span>`).join('')}</div>`;
}

// Column addition or subtraction: digits in place columns. o: { hl: column index from the right to
// light, res: the answer digits so far (from the right), carry: { col: digit } above the top,
// top: replacement top digits { col: 'new' } for regrouping }.
function columns(a, bNum, op, o = {}) {
  const A = String(a), B = String(bNum), n = Math.max(A.length, B.length);
  const cell = (s, i, cls = '') => `<span class="t-c${o.hl === n - 1 - i ? ' on' : ''}${cls}">${s}</span>`;
  const row = (digits, f) => Array.from({ length: n }, (_, i) => f(digits[i - (n - digits.length)] ?? '', i)).join('');
  const carry = Array.from({ length: n }, (_, i) => `<span class="t-c small${o.hl === n - 1 - i ? ' on' : ''}">${o.carry?.[n - 1 - i] ?? ''}</span>`).join('');
  const top = row(A, (d, i) => (o.top?.[n - 1 - i] != null ? cell(`<s>${d}</s><sup>${o.top[n - 1 - i]}</sup>`, i) : cell(d, i)));
  const res = String(o.res ?? '');
  const out = Array.from({ length: n }, (_, i) => { const k = n - 1 - i; return cell(k < res.length ? res[res.length - 1 - k] : '', i, ' res'); }).join('');
  return `<div class="t-cols" style="--n:${n}"><span class="t-op"></span>${carry}<span class="t-op"></span>${top}<span class="t-op">${op}</span>${row(B, cell)}<span class="t-rule"></span><span class="t-op"></span>${out}</div>`;
}

// A number's digits over their place names, one lit.
function places(num, names, lit) {
  const d = String(num).split('');
  return `<div class="t-places">${d.map((x, i) => `<span class="t-pl${i === lit ? ' on' : ''}"><b>${x}</b><i>${names[i]}</i></span>`).join('')}</div>`;
}

// A grid of unit squares, rows × cols; one row lit.
function grid(rows, cols, litRow = -1) {
  const u = 30;
  let b = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) b += `<rect x="${6 + c * u}" y="${6 + r * u}" width="${u}" height="${u}" fill="${r === litRow ? '#ffd43b' : '#74c0fc'}" stroke="#2b2d42" stroke-width="1.5"/>`;
  return S.wrap(cols * u + 12, rows * u + 12, b, 'qsvg grid');
}
// A rectangle with all four sides labelled.
function sides(w, h) {
  const s = 22, W = w * s, H = h * s;
  const t = (x, y, v) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="16" font-weight="700" fill="#e8590c">${v}</text>`;
  const b = `<rect x="34" y="26" width="${W}" height="${H}" fill="#b2f2bb" stroke="#2b2d42" stroke-width="4"/>${t(34 + W / 2, 18, w)}${t(34 + W / 2, 26 + H + 22, w)}${t(18, 26 + H / 2 + 5, h)}${t(34 + W + 16, 26 + H / 2 + 5, h)}`;
  return S.wrap(W + 68, H + 56, b, 'qsvg rectdim');
}

// Emoji in a row, numbered under as they are counted (up to `upto`).
function counted(e, n, upto = 0, last = false) {
  return `<div class="t-count">${Array.from({ length: n }, (_, i) => `<span class="${i < upto ? 'on' : ''}${last && i === n - 1 ? ' last' : ''}">${e}<b>${i < upto ? i + 1 : ''}</b></span>`).join('')}</div>`;
}

// Words as big tiles; marks: { index: 'ok' | 'no' }; parts: { index: [from, to] } letters to light.
function words(list, { marks = {}, parts = {} } = {}) {
  return `<div class="t-words">${list.map((w, i) => {
    const [a, z] = parts[i] || [0, 0];
    const inner = z ? `${w.slice(0, a)}<b class="t-hl">${w.slice(a, z)}</b>${w.slice(z)}` : w;
    return `<span class="t-word ${marks[i] || ''}">${inner}</span>`;
  }).join('')}</div>`;
}
// Letters (or letter groups) in boxes, for sounding out; each can light up as its sound plays.
const letters = (list, cls = '') => `<div class="t-letters ${cls}">${list.map((l, i) => `<span class="t-l" data-i="${i}">${l}</span>`).join('')}</div>`;
// Pictures with their words.
const pics = (list) => `<div class="t-pics">${list.map((p) => `<span class="t-pic ${p.mark || ''}"><span>${p.e}</span><b>${p.w}</b></span>`).join('')}</div>`;
// A short passage, its sentences lit as they matter, and the question under it.
const story = (sentences, lit = [], q = '') => `<div class="t-story">${sentences.map((s, i) => `<span class="${lit.includes(i) ? 't-hl' : ''}">${s}</span>`).join(' ')}</div>${q ? `<div class="t-q">${q}</div>` : ''}`;
const sentence = (html) => `<div class="t-sent">${html}</div>`;
const snd = (id, at) => ({ snd: id, at }); // a letter sound (sounds.js), lighting letter `at`

// ---- more pictures, for the skills asked less often
const fr = (n, d) => `<span class="t-frac"><i>${n}</i><i>${d}</i></span>`; // a fraction written the school way
const svgText = (x, y, s, size = 18, fill = '#2b2d42') => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="${size}" font-weight="700" fill="${fill}">${s}</text>`;
const sized = (svg, w, h = w) => svg.replace('<svg ', `<svg style="width:${w}px;height:${h}px;max-width:none" `); // a picture at a set size (several in a row)
const row = (...parts) => `<div style="display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:wrap">${parts.join('')}</div>`;
const labeled = (pic, text) => `<span style="display:inline-flex;flex-direction:column;align-items:center;gap:2px">${pic}<b style="font-size:18px">${text}</b></span>`;
// Number tiles in a row (one can be lit); '?' is the gap to fill.
const tiles = (list, lit = -1) => `<div class="seq" style="gap:6px;flex-wrap:nowrap">${list.map((v, i) => { const long = String(v).length > 2; return `<span class="seq-tile${v === '?' ? ' q' : ''}" style="min-width:${long ? 54 : 44}px;height:48px;font-size:${long ? 22 : 26}px;padding:0 4px${i === lit ? ';background:#fff4e6;box-shadow:0 0 0 3px #ff922b inset' : ''}">${v}</span>`; }).join('')}</div>`;

// A whole cut into n equal parts: the first k in one colour, then j more in a second.
function bar(n, k, { color = '#ff6b6b', j = 0, color2 = '#4dabf7' } = {}) {
  const W = 300, h = 36, w = W / n;
  let b = '';
  for (let i = 0; i < n; i++) b += `<rect x="${(4 + i * w).toFixed(1)}" y="4" width="${w.toFixed(1)}" height="${h}" fill="${i < k ? color : i < k + j ? color2 : '#fff'}" stroke="#2b2d42" stroke-width="2.5"/>`;
  return S.wrap(W + 8, h + 8, b, 'qsvg t-line');
}

// Number tiles with a jump labelled above each step: 5 → 10 → 15.
function jumps(list, step) {
  const n = list.length, sp = 334 / n, bw = Math.min(46, sp - 12), y = 44;
  let b = '';
  list.forEach((v, i) => {
    const cx = 8 + sp * (i + 0.5), q = v === '?';
    b += `<rect x="${cx - bw / 2}" y="${y}" width="${bw}" height="46" rx="10" fill="${q ? '#fff3bf' : '#f1f3f5'}" stroke="${q ? '#ffd43b' : '#ced4da'}" stroke-width="3"/>${svgText(cx, y + 24, v, String(v).length > 2 ? 20 : 26, q ? '#e67700' : '#2b2d42')}`;
    if (i) {
      const px = cx - sp;
      b += `<path d="M ${px} ${y - 2} Q ${(px + cx) / 2} ${y - 38} ${cx} ${y - 2}" fill="none" stroke="#4dabf7" stroke-width="3"/>${svgText((px + cx) / 2, y - 26, step, 15, '#1971c2')}`;
    }
  });
  return S.wrap(350, 100, b, 'qsvg t-line');
}

// Dots, loose in a row or put in pairs (a dot left alone is orange).
function pairsPic(n, paired = false) {
  const dot = (x, c = '#9775fa') => `<circle cx="${x}" cy="30" r="11" fill="${c}"/>`;
  let b = '', W;
  if (!paired) { for (let i = 0; i < n; i++) b += dot(20 + i * 30); W = n * 30 + 10; }
  else {
    const pairs = Math.floor(n / 2), lone = n % 2, bw = 58, gap = 8;
    for (let i = 0; i < pairs; i++) { const x0 = 4 + i * (bw + gap); b += `<rect x="${x0}" y="6" width="${bw}" height="48" rx="14" fill="#f3f0ff" stroke="#9775fa" stroke-width="3"/>${dot(x0 + 17)}${dot(x0 + 41)}`; }
    if (lone) { const x0 = 4 + pairs * (bw + gap); b += `<rect x="${x0}" y="6" width="${bw}" height="48" rx="14" fill="#fff4e6" stroke="#ff922b" stroke-width="3" stroke-dasharray="6 4"/>${dot(x0 + bw / 2, '#ff922b')}`; }
    W = (pairs + lone) * (bw + gap) + 4;
  }
  return S.wrap(W, 60, b, 'qsvg t-line');
}

// A shape with n sides; the sides numbered as they are counted (up to `upto`), the corners dotted.
function polyCount(n, upto = 0, corners = false) {
  const cx = 80, cy = 80, R = 52;
  const P = Array.from({ length: n }, (_, i) => { const a = ((-90 + (360 / n) * i + (n === 4 ? 45 : 0)) * Math.PI) / 180; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
  let b = `<polygon points="${P.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="#d0ebff" stroke="#2b2d42" stroke-width="4" stroke-linejoin="round"/>`;
  for (let i = 0; i < upto; i++) {
    const [x1, y1] = P[i], [x2, y2] = P[(i + 1) % n];
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, d = Math.hypot(mx - cx, my - cy) || 1;
    b += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#4dabf7" stroke-width="7" stroke-linecap="round"/>`;
    b += `<circle cx="${(mx + ((mx - cx) / d) * 21).toFixed(1)}" cy="${(my + ((my - cy) / d) * 21).toFixed(1)}" r="11" fill="#1971c2"/>${svgText((mx + ((mx - cx) / d) * 21).toFixed(1), (my + ((my - cy) / d) * 21).toFixed(1), i + 1, 15, '#fff')}`;
  }
  if (corners) for (const [x, y] of P) b += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="#e8590c" stroke="#fff" stroke-width="2"/>`;
  return S.wrap(160, 160, b, 'qsvg');
}

// A rectangle cut in two for a times fact: a rows, p1 + p2 columns.
function areaModel(a, p1, p2, prod = false) {
  const W = 290, w1 = Math.max(90, Math.round((W * p1) / (p1 + p2))), w2 = W - w1, x0 = 40, y0 = 28, H = 64;
  let b = `<rect x="${x0}" y="${y0}" width="${w1}" height="${H}" fill="#a5d8ff" stroke="#2b2d42" stroke-width="3"/><rect x="${x0 + w1}" y="${y0}" width="${w2}" height="${H}" fill="#ffd8a8" stroke="#2b2d42" stroke-width="3"/>`;
  b += svgText(x0 + w1 / 2, 12, p1, 20, '#e8590c') + svgText(x0 + w1 + w2 / 2, 12, p2, 20, '#e8590c') + svgText(18, y0 + H / 2, a, 20, '#e8590c');
  if (prod) b += svgText(x0 + w1 / 2, y0 + H / 2, `${a} × ${p1} = ${a * p1}`, 18) + svgText(x0 + w1 + w2 / 2, y0 + H / 2, `${a} × ${p2} = ${a * p2}`, 15);
  return S.wrap(x0 + W + 8, y0 + H + 8, b, 'qsvg t-line');
}
// Equal groups drawn as a thing with a number under it (boxes of 6).
const boxes = (g, e, label) => `<div class="groups" style="flex-wrap:nowrap;gap:10px">${Array.from({ length: g }, () => `<span class="t-grp"><span style="font-size:36px">${e}</span><b>${label}</b></span>`).join('')}</div>`;
const big1 = (e) => `<div class="bigemoji small">${e}</div>`;
const PLACES3 = ['hundreds', 'tens', 'ones'], PLACES4 = ['thousands', 'hundreds', 'tens', 'ones'];

// ---------------------------------------------------------------- the examples
// steps: { html, say, mix? } — mix: the voice and letter sounds in order, instead of say alone.
const OTTERS = ['Sea otters float on their backs in the ocean.', 'They use rocks to crack open shells.', 'At night, they hold paws so they don\'t drift apart.', 'Their thick fur keeps them warm in cold water.'];
const GARDEN = ["Lena's garden was dry.", 'It had not rained for two weeks.', 'Lena filled a bucket at the pond.', 'She watered every plant before dinner.'];

const HEARD = [{
  lo: -9, hi: 99, title: 'Look at every letter', steps: [
    { html: words(['ship', 'shop', 'chip']), say: 'Tap the word ship. Look at each word.' },
    { html: words(['ship', 'shop', 'chip'], { parts: { 0: [0, 2], 1: [0, 2] }, marks: { 2: 'no' } }), say: 'Ship starts with S, H. So does shop. Chip starts with C, H, so it is not chip.' },
    { html: words(['ship', 'shop', 'chip'], { parts: { 0: [2, 3], 1: [2, 3] }, marks: { 0: 'ok', 1: 'no', 2: 'no' } }), say: 'Now look at the middle. Ship has an I. Shop has an O. So the word is ship.' },
  ],
}];
const SPELL = [
  {
    lo: -9, hi: 1.6, title: 'A letter for each sound', steps: [
      { html: stack(`<div class="bigemoji small">🐸</div>`, letters(['', '', '', ''], 'empty')), say: "Let's spell frog. Say it slowly, and listen for each sound." },
      { html: stack(`<div class="bigemoji small">🐸</div>`, letters(['f', 'r', 'o', 'g'])), mix: ['Frog has four sounds.', snd('f', 0), snd('r', 1), snd('o', 2), snd('g', 3), 'Write a letter for each sound: f, r, o, g.'] },
      { html: stack(`<div class="bigemoji small">🐸</div>`, eq(ok('frog'), 'read')), say: 'Frog is spelled F, R, O, G.' },
    ],
  },
  {
    lo: 1.6, hi: 99, title: 'Sounds with two letters', steps: [
      { html: stack(`<div class="bigemoji small">🌧️</div>`, letters(['r', '?', 'n'])), say: "Let's write rain. It has three sounds. The middle sound is a long \"A\"." },
      { html: words(['rain', 'train', 'paint'], { parts: { 0: [1, 3], 1: [2, 4], 2: [1, 3] } }), say: 'In the middle of a word, the long "A" sound is often spelled with the letters "A" and I, like in rain, train and paint.' },
      { html: stack(`<div class="bigemoji small">🌧️</div>`, eq(ok('rain'), 'read')), say: 'So rain is spelled R, "A", I, N. Think about the sounds, and the spelling patterns you know.' },
    ],
  },
];

export const TEACH = {
  'count.objects': [{
    lo: -9, hi: 99, title: 'Touch and count', steps: [
      { html: counted('🦆', 5), say: "Let's count the ducks. Touch each one, and say one number for each duck." },
      { html: counted('🦆', 5, 5), say: 'One, two, three, four, five.' },
      { html: counted('🦆', 5, 5, true), say: 'The last number we said is five. So there are five ducks! Count each one just once.' },
    ],
  }],
  'oa.add': [
    {
      lo: -9, hi: 1.0, title: 'Count on', steps: [
        { html: stack(eq(`${hl('5')} + 3`), hopLine(10, 5)), say: 'Five plus three. Start with the bigger number, five.' },
        { html: stack(eq(`${hl('5')} + 3`), hopLine(10, 5, 3)), say: 'Now count on three more: six, seven, eight.' },
        { html: stack(eq(`5 + 3 = ${ok('8')}`), hopLine(10, 5, 3)), say: 'We stopped at eight. So five plus three is eight.' },
      ],
    },
    {
      lo: 1.0, hi: 99, title: 'Make a ten', steps: [
        { html: stack(eq('8 + 5'), frames(8, 5)), say: 'Eight plus five. Eight is close to ten. It needs two more to make ten.' },
        { html: stack(eq(`8 + ${hl('2')} = 10`), frames(8, 5, 2)), say: 'Move two of the five into the frame. Now it is full: ten. Three are left.' },
        { html: stack(eq(`10 + 3 = ${ok('13')}`), frames(8, 5, 2)), say: 'Ten and three more is thirteen. So eight plus five is thirteen.' },
      ],
    },
    {
      lo: 1.2, hi: 99, title: 'Use a double', steps: [
        { html: eq('6 + 7'), say: 'Six plus seven. Do you know six plus six? It is a double: twelve.' },
        { html: stack(eq('6 + 6 = 12'), eq(`6 + 7 = 12 + ${hl('1')}`)), say: 'Seven is one more than six. So six plus seven is one more than twelve.' },
        { html: eq(`6 + 7 = ${ok('13')}`), say: 'Six plus seven is thirteen.' },
      ],
    },
  ],
  'oa.sub': [
    {
      lo: -9, hi: 1.2, title: 'Count back', steps: [
        { html: stack(eq(`${hl('9')} − 3`), hopLine(10, 9)), say: 'Nine minus three. Start at nine.' },
        { html: stack(eq(`${hl('9')} − 3`), hopLine(10, 9, 3, -1)), say: 'Count back three: eight, seven, six.' },
        { html: stack(eq(`9 − 3 = ${ok('6')}`), hopLine(10, 9, 3, -1)), say: 'We landed on six. So nine minus three is six.' },
      ],
    },
    {
      lo: 1.2, hi: 99, title: 'Think addition', steps: [
        { html: eq('13 − 5 = ?'), say: 'Thirteen minus five. Think addition: five plus what makes thirteen?' },
        { html: stack(eq(`5 + ${hl('5')} = 10`), eq(`10 + ${hl('3')} = 13`)), say: 'Five plus five makes ten. Three more makes thirteen. So we added five and three. That is eight.' },
        { html: stack(eq('5 + 8 = 13'), eq(`13 − 5 = ${ok('8')}`)), say: 'Five plus eight is thirteen. So thirteen minus five is eight.' },
      ],
    },
  ],
  'oa.word': [
    {
      lo: -9, hi: 1.5, title: 'More or fewer?', steps: [
        { html: stack(sentence('Mia has 4 apples. She gets 3 more. How many apples does Mia have now?'), S.emojiGroupHTML('🍎', 4)), say: 'Mia has four apples. She gets three more. How many apples does Mia have now?' },
        { html: stack(sentence(`Mia has 4 apples. She ${hl('gets 3 more')}.`), S.emojiSumHTML([{ e: '🍎', n: 4 }, '+', { e: '🍎', n: 3 }])), say: 'She gets more, so she will have more than before. That means add: four plus three.' },
        { html: eq(`4 + 3 = ${ok('7')}`), say: 'Four plus three is seven. Mia has seven apples now.' },
      ],
    },
    {
      lo: 1.5, hi: 99, title: 'How many more?', steps: [
        { html: sentence('Ben has 9 shells. Ava has 5 shells. How many more shells does Ben have than Ava?'), say: 'Ben has nine shells. Ava has five. How many more shells does Ben have than Ava?' },
        { html: `<div class="t-match"><div><b>Ben</b>${S.emojiGroupHTML('🐚', 5)}<span class="t-extra">${S.emojiGroupHTML('🐚', 4)}</span></div><div><b>Ava</b>${S.emojiGroupHTML('🐚', 5)}</div></div>`, say: "Line them up. Ben's extra shells are the ones Ava can't match. To find them, take away: nine minus five." },
        { html: eq(`9 − 5 = ${ok('4')}`), say: 'Nine minus five is four. Ben has four more shells than Ava.' },
      ],
    },
  ],
  'oa.mult': [
    {
      lo: -9, hi: 3.2, title: 'Equal groups', steps: [
        { html: stack(eq('3 × 4'), groups(3, 4, '🍪')), say: 'Three times four means three groups of four.' },
        { html: stack(eq('3 × 4'), groups(3, 4, '🍪', true)), say: 'Count by fours, one group at a time: four, eight, twelve.' },
        { html: eq(`3 × 4 = ${ok('12')}`), say: 'So three times four is twelve.' },
      ],
    },
    {
      lo: 3.2, hi: 99, title: 'Break it apart', steps: [
        { html: stack(eq('7 × 6'), dotsArray(7, 6)), say: 'Seven times six is seven rows of six. Break it into facts you know.' },
        { html: stack(eq(`${hl('5 × 6 = 30')} and 2 × 6 = 12`), dotsArray(7, 6, 5)), say: 'Five rows of six is thirty. Two rows of six is twelve.' },
        { html: eq(`30 + 12 = ${ok('42')}`), say: 'Put them back together: thirty plus twelve is forty-two. So seven times six is forty-two.' },
      ],
    },
    {
      lo: 3.4, hi: 99, title: 'Nines: ten, then one less', steps: [
        { html: eq('9 × 7'), say: 'Nine times seven. Nine is one less than ten.' },
        { html: eq(`10 × 7 = ${hl('70')}`), say: 'Ten sevens is seventy.' },
        { html: eq(`70 − 7 = ${ok('63')}`), say: 'Nine sevens is one seven less: seventy minus seven is sixty-three. So nine times seven is sixty-three.' },
      ],
    },
  ],
  'oa.div': [
    {
      lo: -9, hi: 3.5, title: 'Share it equally', steps: [
        { html: stack(eq('12 ÷ 3'), S.emojiGroupHTML('🍓', 12)), say: 'Twelve divided by three. Share twelve strawberries into three equal groups.' },
        { html: stack(eq('12 ÷ 3'), groups(3, 4, '🍓')), say: 'Give one to each group, again and again, until none are left. Each group gets four.' },
        { html: stack(eq(`12 ÷ 3 = ${ok('4')}`), caption('Check: 3 × 4 = 12')), say: 'So twelve divided by three is four. Check it: three times four is twelve.' },
      ],
    },
    {
      lo: 3.5, hi: 99, title: 'Think multiplication', steps: [
        { html: eq('56 ÷ 8 = ?'), say: 'Fifty-six divided by eight. Think: eight times what makes fifty-six?' },
        { html: stack(eq('8 × 5 = 40'), eq('8 × 6 = 48'), eq(hl('8 × 7 = 56'))), say: 'Eight times five is forty. Eight times six is forty-eight. Eight times seven is fifty-six!' },
        { html: eq(`56 ÷ 8 = ${ok('7')}`), say: 'So fifty-six divided by eight is seven.' },
      ],
    },
  ],
  'nbt.place': [
    {
      lo: -9, hi: 2.6, title: 'Each digit has a place', steps: [
        { html: places(347, ['hundreds', 'tens', 'ones'], -1), say: 'What is the value of the four in three hundred forty-seven? Each digit has a place: hundreds, tens and ones.' },
        { html: places(347, ['hundreds', 'tens', 'ones'], 1), say: 'The four is in the tens place. So it means four tens.' },
        { html: eq(`4 tens = ${ok('40')}`), say: 'Four tens is forty. The value of the four is forty.' },
      ],
    },
    {
      lo: 2.6, hi: 99, title: 'Name the places', steps: [
        { html: places('5632', ['thousands', 'hundreds', 'tens', 'ones'], -1), say: 'What is the value of the six in five thousand, six hundred thirty-two? Name the places from the right: ones, tens, hundreds, thousands.' },
        { html: places('5632', ['thousands', 'hundreds', 'tens', 'ones'], 1), say: 'The six is in the hundreds place.' },
        { html: eq(`6 hundreds = ${ok('600')}`), say: 'Six hundreds is six hundred. So the six is worth six hundred.' },
      ],
    },
  ],
  'nbt.add': [
    {
      lo: -9, hi: 1.75, title: 'Ones, then tens', steps: [
        { html: columns(34, 25, '+'), say: 'Thirty-four plus twenty-five. Line up the tens and the ones.' },
        { html: columns(34, 25, '+', { hl: 0, res: '9' }), say: 'Add the ones first: four plus five is nine.' },
        { html: columns(34, 25, '+', { hl: 1, res: '59' }), say: 'Then the tens: three plus two is five. The answer is fifty-nine.' },
      ],
    },
    {
      lo: 1.75, hi: 99, title: 'Carry a ten', steps: [
        { html: columns(36, 27, '+', { hl: 0 }), say: 'Thirty-six plus twenty-seven. Start with the ones: six plus seven is thirteen.' },
        { html: columns(36, 27, '+', { hl: 0, res: '3', carry: { 1: '1' } }), say: 'Thirteen is one ten and three ones. Write the three. Carry the ten over to the tens.' },
        { html: columns(36, 27, '+', { hl: 1, res: '63', carry: { 1: '1' } }), say: 'Now the tens: one plus three plus two is six. So the answer is sixty-three.' },
      ],
    },
  ],
  'nbt.sub': [
    {
      lo: -9, hi: 1.85, title: 'Ones, then tens', steps: [
        { html: columns(58, 23, '−'), say: 'Fifty-eight minus twenty-three. Line up the places, and start with the ones.' },
        { html: columns(58, 23, '−', { hl: 0, res: '5' }), say: 'Eight minus three is five.' },
        { html: columns(58, 23, '−', { hl: 1, res: '35' }), say: 'Five tens minus two tens is three tens. The answer is thirty-five.' },
      ],
    },
    {
      lo: 1.85, hi: 99, title: 'Trade a ten', steps: [
        { html: columns(52, 18, '−', { hl: 0 }), say: 'Fifty-two minus eighteen. Ones first: two minus eight? There are not enough ones.' },
        { html: columns(52, 18, '−', { hl: 0, top: { 1: '4', 0: '12' } }), say: 'Trade one ten for ten ones. Now there are four tens and twelve ones.' },
        { html: columns(52, 18, '−', { hl: 1, top: { 1: '4', 0: '12' }, res: '34' }), say: 'Twelve minus eight is four. Four tens minus one ten is three tens. The answer is thirty-four.' },
      ],
    },
  ],
  'nf.equalparts': [{
    lo: -9, hi: 99, title: 'Equal means the same size', steps: [
      { html: `<div class="t-pair">${S.fractionSVG({ shape: 'rect', parts: 2, shaded: 0 })}${S.fractionSVG({ shape: 'rect', parts: [1, 2], shaded: 0 })}</div>`, say: 'Equal parts are exactly the same size. Look at these two.' },
      { html: `<div class="t-pair"><span class="t-okbox">${S.fractionSVG({ shape: 'rect', parts: 2, shaded: 1, color: '#51cf66' })}</span>${S.fractionSVG({ shape: 'rect', parts: [1, 2], shaded: 0 })}</div>`, say: 'This one is cut into two equal parts. Each part is one half.' },
      { html: `<div class="t-pair">${S.fractionSVG({ shape: 'rect', parts: 2, shaded: 0 })}<span class="t-nobox">${S.fractionSVG({ shape: 'rect', parts: [1, 2], shaded: 0 })}</span></div>`, say: 'This one has two parts too, but one part is bigger. Those are not halves.' },
      { html: S.fractionSVG({ shape: 'circle', parts: 4, shaded: 1, color: '#ffa94d' }), say: 'This circle has four equal parts. They are called fourths. One part shaded is one fourth.' },
    ],
  }],
  'nf.name': [{
    lo: -9, hi: 99, title: 'Bottom: all the parts. Top: the shaded ones.', steps: [
      { html: S.fractionSVG({ shape: 'rect', parts: 4, shaded: 3, color: '#ff6b6b' }), say: 'What fraction is shaded? First, count all the equal parts: four.' },
      { html: stack(S.fractionSVG({ shape: 'rect', parts: 4, shaded: 3, color: '#ff6b6b' }), eq(`<span class="t-frac"><i>?</i><i>${hl('4')}</i></span>`)), say: 'Four is the bottom number. It tells how many equal parts make the whole.' },
      { html: stack(S.fractionSVG({ shape: 'rect', parts: 4, shaded: 3, color: '#ff6b6b' }), eq(`<span class="t-frac"><i>${ok('3')}</i><i>4</i></span>`)), say: 'Now count the shaded parts: three. That is the top number. So three fourths is shaded.' },
    ],
  }],
  'nf.numberline': [{
    lo: -9, hi: 99, title: 'Count the jumps', steps: [
      { html: S.numberLineSVG({ min: 0, max: 1, div: 4, labels: 'whole' }), say: 'This number line goes from zero to one. It is cut into four equal jumps.' },
      { html: S.numberLineSVG({ min: 0, max: 1, div: 4, labels: 'all', fracLabels: true }), say: 'So each jump is one fourth. Count them: one fourth, two fourths, three fourths, four fourths.' },
      { html: S.numberLineSVG({ min: 0, max: 1, div: 4, labels: 'all', fracLabels: true, points: [{ v: 3 / 4 }] }), say: 'A dot three jumps from zero is at three fourths.' },
    ],
  }],
  'md.area': [
    {
      lo: -9, hi: 3.45, title: 'Area: squares that cover it', steps: [
        { html: grid(3, 5), say: 'Area is how many squares cover a shape.' },
        { html: grid(3, 5, 0), say: 'This rectangle has three rows. Each row has five squares.' },
        { html: stack(grid(3, 5), eq(`3 × 5 = ${ok('15')}`)), say: 'Three rows of five is fifteen. The area is fifteen square units.' },
      ],
    },
    {
      lo: 3.45, hi: 99, title: 'Perimeter: all the way around', steps: [
        { html: sides(6, 4), say: 'Perimeter is the distance all the way around the outside.' },
        { html: stack(sides(6, 4), eq('6 + 4 + 6 + 4')), say: 'Add all four sides: six plus four plus six plus four.' },
        { html: stack(sides(6, 4), eq(`6 + 4 + 6 + 4 = ${ok('20')}`)), say: 'That is twenty. The perimeter is twenty units. Area counts the squares inside. Perimeter goes around the edge.' },
      ],
    },
  ],
  'md.time': [
    {
      lo: -9, hi: 1.6, title: 'The short hand and the long hand', steps: [
        { html: S.clockSVG(3, 0), say: 'A clock has two hands. The short hand shows the hour. It points to three.' },
        { html: S.clockSVG(3, 0), say: "The long hand shows the minutes. It points to twelve. That means o'clock." },
        { html: stack(S.clockSVG(3, 0), eq(ok('3:00'))), say: "So it is three o'clock." },
      ],
    },
    {
      lo: 1.6, hi: 99, title: 'Count the minutes by fives', steps: [
        { html: S.clockSVG(4, 25), say: 'The short hand is just past the four. So the hour is four.' },
        { html: stack(S.clockSVG(4, 25), caption('5, 10, 15, 20, 25')), say: 'For the minutes, count by fives from the twelve to the long hand: five, ten, fifteen, twenty, twenty-five.' },
        { html: stack(S.clockSVG(4, 25), eq(ok('4:25'))), say: 'So it is four twenty-five.' },
      ],
    },
  ],
  'pa.rhyme': [{
    lo: -9, hi: 99, title: 'Rhymes sound the same at the end', steps: [
      { html: pics([{ e: '🐱', w: 'cat' }, { e: '🎩', w: 'hat', mark: 'ok' }]), say: 'Cat. Hat. They rhyme! They sound the same at the end.' },
      { html: pics([{ e: '🐱', w: 'cat' }, { e: '🐶', w: 'dog', mark: 'no' }]), say: 'Cat. Dog. They do not rhyme. They end with different sounds.' },
      { html: pics([{ e: '🐱', w: 'cat' }, { e: '🦇', w: 'bat', mark: 'ok' }, { e: '🐶', w: 'dog' }]), say: 'To find a rhyme, say each word after cat, and listen to the end. Cat, bat. Cat, dog. Bat rhymes!' },
    ],
  }],
  'pa.blend': [{
    lo: -9, hi: 99, title: 'Say the sounds faster', steps: [
      { html: letters(['m', 'a', 'p']), mix: ['Listen to the sounds.', snd('m', 0), snd('a', 1), snd('p', 2)] },
      { html: letters(['m', 'a', 'p']), mix: ['Now say them faster, and faster.', { ...snd('m', 0), gap: 120 }, { ...snd('a', 1), gap: 120 }, { ...snd('p', 2), gap: 120 }] },
      { html: stack(letters(['m', 'a', 'p']), '<div class="bigemoji small">🗺️</div>'), say: 'Map! Those sounds make the word map.' },
    ],
  }],
  'phonics.readpic': [{
    lo: -9, hi: 99, title: 'Sound it out', steps: [
      { html: letters(['s', 'u', 'n']), mix: ["Let's read this word. Point to each letter, and say its sound.", snd('s', 0), snd('u', 1), snd('n', 2)] },
      { html: letters(['s', 'u', 'n']), say: 'Now put the sounds together, and say them fast: sun.' },
      { html: stack(eq(ok('sun'), 'read'), '<div class="bigemoji small">☀️</div>'), say: 'The word is sun. Now find the picture of the sun.' },
    ],
  }],
  'phonics.heard': HEARD,
  'sight.heard': HEARD,
  'spell.build': SPELL,
  'spell.write': SPELL,
  'vocab.item': [{ // only for words met in a sentence (not "Tap the dog", opposites or word parts)
    lo: -9, hi: 99, types: ['context', 'multimeaning'], title: 'Look for clues', steps: [
      { html: sentence('The <u>enormous</u> elephant was as big as a truck.'), say: 'What does enormous mean? Read the whole sentence: the enormous elephant was as big as a truck.' },
      { html: sentence(`The <u>enormous</u> elephant was ${hl('as big as a truck')}.`), say: 'Look for clues. The elephant was as big as a truck.' },
      { html: stack(sentence(`The <u>enormous</u> elephant was ${hl('as big as a truck')}.`), eq(`enormous = ${ok('very big')}`)), say: 'So enormous must mean very big. The words around a word can tell you what it means.' },
    ],
  }],
  'comp.maze': [{
    lo: -9, hi: 99, title: 'Try each word', steps: [
      { html: stack(sentence('The dog wagged its <span class="blank">?</span>'), words(['sky', 'ran', 'tail'])), say: 'Which word fits? The dog wagged its blank. Try each word in the sentence.' },
      { html: stack(sentence(`The dog wagged its ${no('sky')}.`), words(['sky', 'ran', 'tail'], { marks: { 0: 'no', 1: 'no' } })), say: 'The dog wagged its sky? No, that makes no sense. The dog wagged its ran? No.' },
      { html: stack(sentence(`The dog wagged its ${ok('tail')}.`), words(['sky', 'ran', 'tail'], { marks: { 0: 'no', 1: 'no', 2: 'ok' } })), say: 'The dog wagged its tail. Yes! That makes sense.' },
    ],
  }],
  'comp.passage': [
    {
      lo: -9, hi: 99, title: 'Look back in the story', steps: [
        { html: story(GARDEN, [], 'Why did Lena water the plants?'), say: 'Read the question first: why did Lena water the plants? Then look back in the story to find the answer.' },
        { html: story(GARDEN, [0, 1], 'Why did Lena water the plants?'), say: 'Here are the clues: the garden was dry, and it had not rained for two weeks.' },
        { html: story(GARDEN, [0, 1], `${ok('It had not rained, so the garden was dry.')}`), say: 'So she watered the plants because it had not rained, and the garden was dry. The answer is in the story. Look back to find it.' },
      ],
    },
    {
      lo: 2.0, hi: 99, title: 'What is it mostly about?', steps: [
        { html: story(OTTERS, [], 'What is this mostly about?'), say: 'What is it mostly about? Not just one small part, but the whole thing.' },
        { html: story(OTTERS, [0, 1, 2, 3], 'What is this mostly about?'), say: 'Every sentence tells how sea otters live: floating, eating, sleeping and staying warm.' },
        { html: story(OTTERS, [0, 1, 2, 3], ok('How sea otters live in the ocean')), say: 'So it is mostly about how sea otters live in the ocean. Holding paws is only one part.' },
      ],
    },
    {
      lo: 2.5, hi: 99, title: 'Which sentence proves it?', steps: [
        { html: story(OTTERS, [], 'Which sentence shows that sea otters use tools?'), say: 'Which sentence shows that sea otters use tools? Read each sentence, and ask: does this prove it?' },
        { html: story(OTTERS, [1], 'Which sentence shows that sea otters use tools?'), say: 'Using a rock to crack a shell is using a tool. This sentence proves it.' },
        { html: story(OTTERS, [1], ok('They use rocks to crack open shells.')), say: 'The other sentences are true, but they do not show tools. Pick the sentence that proves it.' },
      ],
    },
  ],
  // ---- skills asked less often (the educator's review, 2026-12-08)
  'oa.missing': [
    {
      lo: -9, hi: 1.5, title: 'Count up to find it', steps: [
        { html: stack(eq(`5 + ${hl('?')} = 9`), hopLine(10, 5)), say: 'Five plus what number makes nine? Start at five, the number we know.' },
        { html: stack(eq(`5 + ${hl('?')} = 9`), hopLine(10, 5, 4)), say: 'Count up to nine, and count your hops: six, seven, eight, nine. That is four hops.' },
        { html: stack(eq(`5 + ${ok('4')} = 9`), hopLine(10, 5, 4)), say: 'Four hops. So five plus four makes nine. The missing number is four.' },
      ],
    },
    {
      lo: 1.4, hi: 2.0, title: 'Go up to ten first', steps: [
        { html: eq(`8 + ${hl('?')} = 14`), say: 'Eight plus what number makes fourteen? Count up from eight, in two jumps.' },
        { html: stack(eq(`8 + ${hl('2')} = 10`), eq(`10 + ${hl('4')} = 14`)), say: 'First go up to ten. That is two. Then go from ten up to fourteen. That is four more.' },
        { html: stack(eq('2 + 4 = 6'), eq(`8 + ${ok('6')} = 14`)), say: 'Two and four make six. So eight plus six makes fourteen. The missing number is six.' },
      ],
    },
    {
      lo: 2.0, hi: 99, title: 'Count up by tens', steps: [
        { html: eq(`40 + ${hl('?')} = 90`), say: 'Forty plus what number makes ninety? These are tens, so count up by tens.' },
        { html: jumps(['40', '50', '60', '70', '80', '90'], '+10'), say: 'Count by tens: fifty, sixty, seventy, eighty, ninety. That is five jumps of ten.' },
        { html: stack(eq('5 tens = 50'), eq(`40 + ${ok('50')} = 90`)), say: 'Five tens is fifty. So forty plus fifty makes ninety. The missing number is fifty.' },
      ],
    },
    {
      lo: -9, hi: 99, title: 'Subtract by counting up', steps: [
        { html: stack(eq(`13 − ${hl('?')} = 8`), hopLine(14, 8)), say: 'Thirteen minus what number is eight? Think addition: start at eight, and count up to thirteen.' },
        { html: hopLine(14, 8, 5), say: 'Count up from eight to thirteen: nine, ten, eleven, twelve, thirteen. That is five hops.' },
        { html: stack(eq(`13 − ${ok('5')} = 8`), eq('8 + 5 = 13')), say: 'Five hops. So thirteen minus five is eight. The missing number is five.' },
      ],
    },
  ],
  'oa.evenodd': [
    {
      lo: -9, hi: 2.3, title: 'Make pairs', steps: [
        { html: stack(eq('Is 7 even or odd?'), pairsPic(7)), say: 'Is seven even or odd? Make pairs, two at a time, and see if one is left over.' },
        { html: stack(pairsPic(7, true), caption('3 pairs and 1 left over')), say: 'Three pairs, and one is left over with no partner. So seven is odd.' },
        { html: stack(pairsPic(8, true), caption('4 pairs, none left over')), say: 'Eight makes four pairs, with none left over. So eight is even. Even numbers have a partner for everyone.' },
      ],
    },
    {
      lo: 2.3, hi: 99, title: 'Look at the last digit', steps: [
        { html: eq('Is 48 even or odd?'), say: 'Is forty-eight even or odd? For a big number, only the last digit matters.' },
        { html: stack(tiles(['0', '2', '4', '6', '8']), caption('even'), tiles(['1', '3', '5', '7', '9']), caption('odd')), say: 'Even numbers end in zero, two, four, six or eight. Odd numbers end in one, three, five, seven or nine.' },
        { html: stack(eq(`48 ends in ${hl('8')}`), eq(`so 48 is ${ok('even')}`)), say: 'Forty-eight ends in eight. So forty-eight is even.' },
      ],
    },
  ],
  'oa.groups': [
    {
      lo: -9, hi: 2.4, title: 'Add the groups', steps: [
        { html: stack(eq('3 groups of 4'), groups(3, 4, '🍪')), say: 'Three groups of four. How many in all? Add the groups, one at a time.' },
        { html: stack(eq('4 + 4 + 4'), groups(3, 4, '🍪', true)), say: 'Four, plus four, plus four. Count on: four, eight, twelve.' },
        { html: eq(`4 + 4 + 4 = ${ok('12')}`), say: 'There are twelve in all. The addition sentence adds four, three times.' },
      ],
    },
    {
      lo: 2.4, hi: 99, title: 'Count the rows', steps: [
        { html: stack(eq('4 rows of 5'), dotsArray(4, 5)), say: 'Four rows of five. Count by fives, one row at a time.' },
        { html: stack(caption('5, 10, 15, 20'), dotsArray(4, 5)), say: 'Five, ten, fifteen, twenty.' },
        { html: eq(`5 + 5 + 5 + 5 = ${ok('20')}`), say: 'So four rows of five make twenty in all.' },
      ],
    },
  ],
  'oa.multword': [
    {
      lo: -9, hi: 99, title: 'Equal groups: multiply', steps: [
        { html: sentence('Mia has 4 boxes with 6 crayons in each box. How many crayons in all?'), say: 'Mia has four boxes with six crayons in each box. How many crayons in all?' },
        { html: stack(boxes(4, '📦', '6'), eq(`${hl('4')} groups of ${hl('6')}`)), say: 'Four boxes, with the same number in each. Equal groups means multiply: four times six.' },
        { html: eq(`4 × 6 = ${ok('24')}`), say: 'Four times six is twenty-four. Mia has twenty-four crayons.' },
      ],
    },
    {
      lo: -9, hi: 99, title: 'Share equally: divide', steps: [
        { html: sentence('Sam puts 28 apples into 4 baskets, the same number in each. How many apples go in each basket?'), say: 'Sam puts twenty-eight apples into four baskets, the same number in each. How many apples go in each basket?' },
        { html: stack(boxes(4, '🧺', '?'), eq('28 ÷ 4')), say: 'Sharing into equal groups means divide: twenty-eight divided by four. Think: four times what makes twenty-eight?' },
        { html: stack(eq('4 × 7 = 28'), eq(`28 ÷ 4 = ${ok('7')}`)), say: 'Four times seven is twenty-eight. So there are seven apples in each basket.' },
      ],
    },
    {
      lo: 3.8, hi: 99, title: 'Two steps, one at a time', steps: [
        { html: sentence('Ava buys 5 bags with 6 stickers in each bag. Then she gives away 4. How many stickers are left?'), say: 'Ava buys five bags with six stickers in each bag. Then she gives away four. How many stickers are left?' },
        { html: eq(`Step 1: 5 × 6 = ${hl('30')}`), say: 'This has two steps. Step one: how many stickers in all? Five times six is thirty.' },
        { html: stack(eq('Step 1: 5 × 6 = 30'), eq(`Step 2: 30 − 4 = ${ok('26')}`)), say: 'Step two: she gives away four. Thirty minus four is twenty-six. Ava has twenty-six stickers left.' },
      ],
    },
  ],
  'oa.mult10': [{
    lo: -9, hi: 99, title: 'Do the fact, then count the tens', steps: [
      { html: stack(eq('6 × 40'), S.blocksSVG({ t: 4 })), say: 'Six times forty. Forty is four tens. So think of six groups of four tens.' },
      { html: stack(eq(`6 × 4 = ${hl('24')}`), caption('so 24 tens')), say: 'First do the easy fact: six times four is twenty-four. That means twenty-four tens.' },
      { html: stack(eq(`24 tens = ${ok('240')}`), caption('6 × 40 = 240')), say: 'Twenty-four tens is two hundred forty. So six times forty is two hundred forty.' },
    ],
  }],
  'oa.factors': [
    {
      lo: -9, hi: 4.26, title: 'Multiples: count by the number', steps: [
        { html: eq('Is 21 a multiple of 7?'), say: 'A multiple of seven is a number you land on when you count by sevens. Is twenty-one a multiple of seven?' },
        { html: stack(tiles(['7', '14', '21', '28']), caption('count by 7s')), say: 'Count by sevens: seven, fourteen, twenty-one, twenty-eight.' },
        { html: stack(tiles(['7', '14', '21', '28'], 2), eq(`7 × 3 = ${ok('21')}`)), say: 'We land on twenty-one. So twenty-one is a multiple of seven. Three sevens make twenty-one.' },
      ],
    },
    {
      lo: 4.26, hi: 4.58, title: 'Factors: multiply to get the number', steps: [
        { html: stack(eq('Factor of 24?'), tiles(['5', '6', '7', '9'])), say: 'Which of these is a factor of twenty-four? A factor multiplies with another number to make twenty-four. Try each one.' },
        { html: stack(eq(no('5 × 4 = 20')), eq(no('5 × 5 = 25'))), say: 'Try five. Five times four is twenty. Five times five is twenty-five. We skip over twenty-four, so five is not a factor.' },
        { html: stack(tiles(['5', '6', '7', '9'], 1), eq(`6 × 4 = ${ok('24')}`)), say: 'Try six. Six times four is exactly twenty-four. So six is a factor of twenty-four.' },
      ],
    },
    {
      lo: 4.58, hi: 99, title: 'Prime: only one and itself', steps: [
        { html: eq('Is 13 prime?'), say: 'A prime number has only two factors: one, and itself. Is thirteen prime?' },
        { html: stack(eq('13 ÷ 2 = 6 R 1'), eq('13 ÷ 3 = 4 R 1'), eq('13 ÷ 4 = 3 R 1')), say: 'Try dividing. Thirteen divided by two leaves one left over. By three, one left over. By four, one left over too.' },
        { html: eq(`13 = 1 × 13: ${ok('prime')}`), say: 'Nothing divides it evenly except one and thirteen. So thirteen is prime. Nine is not prime, because three times three is nine.' },
      ],
    },
  ],
  'oa.pattern': [
    {
      lo: -9, hi: -0.1, title: 'Find the part that repeats', steps: [
        { html: tiles(['🔴', '🔵', '🔴', '🔵', '🔴', '?']), say: 'What comes next in the pattern? Look for the part that repeats.' },
        { html: stack(tiles(['🔴', '🔵', '🔴', '🔵', '🔴', '?']), caption('repeats: 🔴 🔵')), say: 'It goes red, blue, red, blue, red. The part that repeats is red, blue.' },
        { html: tiles(['🔴', '🔵', '🔴', '🔵', '🔴', '🔵'], 5), say: 'After red comes blue. So blue is next.' },
      ],
    },
    {
      lo: -0.1, hi: 2.2, title: 'Find the jump', steps: [
        { html: tiles(['5', '10', '15', '20', '?']), say: 'What number comes next? Look at how much it changes each time.' },
        { html: jumps(['5', '10', '15', '20'], '+5'), say: 'Five to ten is five more. Ten to fifteen is five more. It goes up by five each time.' },
        { html: jumps(['15', '20', '25'], '+5'), say: 'Twenty plus five is twenty-five. So twenty-five is next.' },
      ],
    },
    {
      lo: 2.2, hi: 99, title: 'What is the rule?', steps: [
        { html: stack(tiles(['4', '11', '18', '25']), caption('What is the rule?')), say: 'What is the rule? Find how much it changes from one number to the next.' },
        { html: jumps(['4', '11', '18', '25'], '+7'), say: 'Eleven minus four is seven. Eighteen minus eleven is seven too. It adds seven each time.' },
        { html: stack(eq(`Rule: ${ok('add 7')}`), eq('25 + 7 = 32')), say: 'So the rule is add seven. And the next number is thirty-two.' },
      ],
    },
    {
      lo: 2.0, hi: 99, title: 'Patterns that count down', steps: [
        { html: stack(tiles(['50', '45', '40', '35', '?'])), say: 'What comes next? The numbers get smaller, so the pattern takes away.' },
        { html: jumps(['50', '45', '40', '35'], '−5'), say: 'Fifty to forty-five is five less. Forty-five to forty is five less. The rule is subtract five.' },
        { html: stack(eq('35 − 5 = 30'), eq(`next: ${ok('30')}`)), say: 'Thirty-five minus five is thirty. So thirty is next.' },
      ],
    },
  ],
  'nbt.tensones': [
    {
      lo: -9, hi: 1.05, title: 'Ten and some more', steps: [
        { html: stack(eq('10 and 4 more'), S.blocksSVG({ t: 1, o: 4 })), say: 'Ten and four more. The long block is ten. Each little block is one.' },
        { html: stack(S.blocksSVG({ t: 1, o: 4 }), caption('10 … 11, 12, 13, 14')), say: 'Start at ten, and count on the little blocks: eleven, twelve, thirteen, fourteen.' },
        { html: stack(eq(`10 + 4 = ${ok('14')}`), S.blocksSVG({ t: 1, o: 4 })), say: 'Ten and four more is fourteen.' },
      ],
    },
    {
      lo: 1.05, hi: 99, title: 'Count the tens, then the ones', steps: [
        { html: stack(S.blocksSVG({ t: 3, o: 6 }), caption('long = 10, small = 1')), say: 'What number do the blocks show? Each long block is ten. Each small block is one.' },
        { html: stack(S.blocksSVG({ t: 3, o: 6 }), caption('10, 20, 30')), say: 'Count the long blocks by tens: ten, twenty, thirty.' },
        { html: stack(eq(`30 + 6 = ${ok('36')}`), S.blocksSVG({ t: 3, o: 6 })), say: 'Now count on the six small blocks: thirty-one, thirty-two, up to thirty-six. The blocks show thirty-six.' },
      ],
    },
  ],
  'nbt.compare': [
    {
      lo: -9, hi: 2.6, title: 'Biggest place first', steps: [
        { html: eq('47 ○ 52'), say: 'Which is greater, forty-seven or fifty-two? Compare the biggest place first. That is the tens.' },
        { html: stack(places('47', ['tens', 'ones'], 0), places('52', ['', ''], 0)), say: 'Four tens, or five tens? Five tens is more.' },
        { html: stack(eq(`47 ${ok('<')} 52`), caption('the open side faces the bigger number')), say: 'So forty-seven is less than fifty-two. The open side of the sign faces the bigger number.' },
      ],
    },
    {
      lo: 2.6, hi: 99, title: 'Start at the left, go right', steps: [
        { html: eq('3,482 ○ 3,519'), say: 'Compare three thousand four hundred eighty-two with three thousand five hundred nineteen. Start with the biggest place, and move right.' },
        { html: stack(places('3482', PLACES4, 0), places('3519', ['', '', '', ''], 0)), say: 'The thousands are the same: three and three. So look at the hundreds next.' },
        { html: stack(places('3482', PLACES4, 1), places('3519', ['', '', '', ''], 1)), say: 'Four hundreds is less than five hundreds. So the first number is less.' },
      ],
    },
  ],
  'nbt.tenmore': [
    {
      lo: -9, hi: 2.0, title: 'Only the tens digit changes', steps: [
        { html: stack(eq('10 more than 47'), places('47', ['tens', 'ones'], -1)), say: 'What is ten more than forty-seven? Look at the tens and the ones.' },
        { html: stack(places('47', ['tens', 'ones'], 0), caption('4 tens → 5 tens')), say: 'Ten more is one more ten. So the tens digit goes up by one: four tens becomes five tens. The ones stay the same.' },
        { html: stack(places('57', ['tens', 'ones'], 0), eq(`47 + 10 = ${ok('57')}`)), say: 'Forty-seven plus ten is fifty-seven.' },
      ],
    },
    {
      lo: 2.0, hi: 99, title: 'Only the hundreds digit changes', steps: [
        { html: stack(eq('100 less than 640'), places('640', PLACES3, -1)), say: 'What is one hundred less than six hundred forty? Now the hundreds digit is the one that changes.' },
        { html: stack(places('640', PLACES3, 0), caption('6 hundreds → 5 hundreds')), say: 'One hundred less is one fewer hundred. Six hundreds becomes five hundreds. The tens and ones stay the same.' },
        { html: stack(places('540', PLACES3, 0), eq(`640 − 100 = ${ok('540')}`)), say: 'Six hundred forty minus one hundred is five hundred forty.' },
      ],
    },
  ],
  'nbt.expanded': [
    {
      lo: -9, hi: 99, title: 'Say what each digit is worth', steps: [
        { html: stack(eq('538'), places('538', PLACES3, -1)), say: 'Write five hundred thirty-eight in expanded form. Break it into hundreds, tens and ones.' },
        { html: stack(places('538', PLACES3, 0), caption('5 hundreds = 500')), say: 'The five is in the hundreds place. That is five hundred. Then look at the tens: the three is three tens, thirty.' },
        { html: eq(`538 = ${ok('500 + 30 + 8')}`), say: 'The eight is eight ones. So five hundred thirty-eight is five hundred, plus thirty, plus eight.' },
      ],
    },
    {
      lo: -9, hi: 99, title: 'Put the parts in their places', steps: [
        { html: eq('400 + 60 + 7'), say: 'What number is four hundred plus sixty plus seven? Put each part in its place.' },
        { html: stack(eq('400 = 4 hundreds'), eq('60 = 6 tens'), eq('7 = 7 ones')), say: 'Four hundred is four hundreds. Sixty is six tens. Seven is seven ones.' },
        { html: stack(places('467', PLACES3, -1), eq(`= ${ok('467')}`)), say: 'Write the digits in their places: four, six, seven. The number is four hundred sixty-seven.' },
      ],
    },
  ],
  'nbt.round': [
    {
      lo: -9, hi: 3.3, title: 'Which ten is closer?', steps: [
        { html: stack(eq('Round 37 to the nearest 10'), S.numberLineSVG({ min: 0, max: 1, div: 10, labels: 'none', tickLabelFn: (v, i) => (i === 0 ? '30' : i === 10 ? '40' : i === 5 ? '35' : null) })), say: 'Round thirty-seven to the nearest ten. Which ten is it closest to?' },
        { html: S.numberLineSVG({ min: 0, max: 1, div: 10, labels: 'none', points: [{ v: 0.7, label: '37' }], tickLabelFn: (v, i) => (i === 0 ? '30' : i === 10 ? '40' : i === 5 ? '35' : null) }), say: 'Thirty-seven is between thirty and forty. Find it on the number line. Is it past the halfway mark, thirty-five?' },
        { html: stack(eq(`37 → ${ok('40')}`), caption('ones digit 5 or more: round up')), say: 'It is past halfway, so it is closer to forty. Look at the ones digit: five or more, round up. Four or less, stay down.' },
      ],
    },
    {
      lo: 3.3, hi: 99, title: 'Look at the next digit to the right', steps: [
        { html: stack(eq('Round 468 to the nearest 100'), places('468', PLACES3, 0)), say: 'Round four hundred sixty-eight to the nearest hundred. We are keeping the hundreds. Look at the digit just to its right.' },
        { html: stack(places('468', PLACES3, 1), caption('6 tens: 5 or more, round up')), say: 'That is the tens digit. It is six. Six is five or more, so round up: the four hundreds becomes five hundreds.' },
        { html: eq(`468 → ${ok('500')}`), say: 'The tens and ones turn into zeros. Four hundred sixty-eight rounds to five hundred. Thousands work the same way.' },
      ],
    },
  ],
  'nbt.mult': [
    {
      lo: -9, hi: 4.15, title: 'Break the big number apart', steps: [
        { html: stack(eq('6 × 14'), areaModel(6, 10, 4)), say: 'Six times fourteen. Break fourteen into ten and four.' },
        { html: areaModel(6, 10, 4, true), say: 'Six times ten is sixty. Six times four is twenty-four.' },
        { html: stack(eq(`60 + 24 = ${ok('84')}`), caption('6 × 14 = 84')), say: 'Add the parts: sixty plus twenty-four is eighty-four. So six times fourteen is eighty-four.' },
      ],
    },
    {
      lo: 4.15, hi: 4.6, title: 'Hundreds, tens and ones', steps: [
        { html: eq('7 × 231'), say: 'Seven times two hundred thirty-one. Break it into hundreds, tens and ones.' },
        { html: stack(eq('7 × 200 = 1,400'), eq('7 × 30 = 210'), eq('7 × 1 = 7')), say: 'Seven times two hundred is fourteen hundred. Seven times thirty is two hundred ten. Seven times one is seven.' },
        { html: eq(`1,400 + 210 + 7 = ${ok('1,617')}`), say: 'Add them up: fourteen hundred, plus two hundred ten, plus seven. That is one thousand, six hundred seventeen.' },
      ],
    },
    {
      lo: 4.6, hi: 99, title: 'Multiply by the tens, then the ones', steps: [
        { html: eq('23 × 14'), say: 'Twenty-three times fourteen. Break fourteen into ten and four.' },
        { html: stack(eq('23 × 10 = 230'), eq('23 × 4 = 92')), say: 'Twenty-three times ten is two hundred thirty. Twenty-three times four is ninety-two.' },
        { html: eq(`230 + 92 = ${ok('322')}`), say: 'Add the parts: two hundred thirty plus ninety-two is three hundred twenty-two.' },
      ],
    },
  ],
  'nbt.div': [
    {
      lo: -9, hi: 4.6, title: 'Take out big chunks', steps: [
        { html: eq('96 ÷ 4'), say: 'Ninety-six divided by four. Take out big chunks that you know: how many fours fit in ninety-six?' },
        { html: stack(eq('4 × 20 = 80'), eq('96 − 80 = 16'), eq('4 × 4 = 16')), say: 'Four times twenty is eighty. Ninety-six minus eighty leaves sixteen. Four times four is sixteen.' },
        { html: eq(`20 + 4 = ${ok('24')}`), say: 'Twenty groups of four, then four more groups. That is twenty-four groups. So ninety-six divided by four is twenty-four.' },
      ],
    },
    {
      lo: 4.6, hi: 99, title: 'Chunks, and what is left over', steps: [
        { html: eq('87 ÷ 6'), say: 'Eighty-seven divided by six. Take out chunks of six, and see what is left over.' },
        { html: stack(eq('6 × 10 = 60'), eq('87 − 60 = 27'), eq('6 × 4 = 24'), eq('27 − 24 = 3')), say: 'Six times ten is sixty. That leaves twenty-seven. Six times four is twenty-four. That leaves three.' },
        { html: eq(`87 ÷ 6 = ${ok('14 R 3')}`), say: 'Ten and four make fourteen, with three left over. So eighty-seven divided by six is fourteen, remainder three.' },
      ],
    },
  ],
  'nf.equiv': [
    {
      lo: -9, hi: 3.7, title: 'Cut it into more parts', steps: [
        { html: stack(S.stripsSVG([{ n: 2, k: 1, color: '#ff6b6b' }]), eq(fr(1, 2))), say: 'One half. Now cut each half in two. What happens to the amount?' },
        { html: S.stripsSVG([{ n: 2, k: 1, color: '#ff6b6b' }, { n: 4, k: 2, color: '#4dabf7' }]), say: 'The whole is cut into four parts, and two of them are shaded. It covers the same amount.' },
        { html: eq(`${fr(1, 2)} = ${ok(fr(2, 4))}`), say: 'We made twice as many parts, and took twice as many. So one half equals two fourths.' },
      ],
    },
    {
      lo: 3.7, hi: 99, title: 'Do the same to top and bottom', steps: [
        { html: eq(`${fr(2, 3)} = ${fr(hl('?'), 12)}`), say: 'Two thirds equals how many twelfths? Look at how the bottom number changed.' },
        { html: stack(eq('3 × 4 = 12'), caption('multiply by 4')), say: 'The bottom went from three to twelve. Three times four is twelve. So multiply the top by four too.' },
        { html: eq(`${fr(2, 3)} = ${ok(fr(8, 12))}`), say: 'Two times four is eight. So two thirds equals eight twelfths. Whatever you do to the bottom, do to the top.' },
      ],
    },
  ],
  'nf.compare': [
    {
      lo: -9, hi: 3.6, title: 'Same size parts: count them', steps: [
        { html: eq(`${fr(3, 8)} ○ ${fr(5, 8)}`), say: 'Which is greater, three eighths or five eighths? The parts are the same size, eighths.' },
        { html: stack(bar(8, 3), bar(8, 5, { color: '#4dabf7' })), say: 'Shade them. Three parts, or five parts of the same size? Five parts cover more.' },
        { html: eq(`${fr(5, 8)} ${ok('>')} ${fr(3, 8)}`), say: 'Same size parts, so more parts is greater. Five eighths is greater than three eighths.' },
      ],
    },
    {
      lo: 3.6, hi: 4.2, title: 'Same top: look at the part size', steps: [
        { html: eq(`${fr(1, 3)} ○ ${fr(1, 5)}`), say: 'Which is greater, one third or one fifth? Each has just one part. But the parts are different sizes.' },
        { html: stack(bar(3, 1), bar(5, 1, { color: '#4dabf7' })), say: 'Cut a whole into three parts, and each part is big. Cut it into five parts, and each part is smaller.' },
        { html: eq(`${fr(1, 3)} ${ok('>')} ${fr(1, 5)}`), say: 'So one third is greater than one fifth. With the same top number, the smaller bottom number is the greater fraction.' },
      ],
    },
    {
      lo: 4.2, hi: 99, title: 'Make the bottoms the same', steps: [
        { html: eq(`${fr(2, 3)} ○ ${fr(3, 4)}`), say: 'Which is greater, two thirds or three fourths? The bottoms are different, so make them the same.' },
        { html: stack(eq(`${fr(2, 3)} = ${fr(8, 12)}`), eq(`${fr(3, 4)} = ${fr(9, 12)}`)), say: 'Twelve works for both. Two thirds is eight twelfths. Three fourths is nine twelfths.' },
        { html: eq(`${fr(3, 4)} ${ok('>')} ${fr(2, 3)}`), say: 'Nine twelfths is more than eight twelfths. So three fourths is greater than two thirds.' },
      ],
    },
  ],
  'nf.add': [
    {
      lo: -9, hi: 4.4, title: 'Same bottom: add the tops', steps: [
        { html: stack(eq(`${fr(2, 8)} + ${fr(3, 8)}`), bar(8, 2)), say: 'Two eighths plus three eighths. The parts are the same size, eighths.' },
        { html: stack(bar(8, 2, { j: 3 }), caption('2 parts + 3 parts = 5 parts')), say: 'Put the parts together. Two parts and three parts make five parts.' },
        { html: eq(`${fr(2, 8)} + ${fr(3, 8)} = ${ok(fr(5, 8))}`), say: 'Add the tops, and keep the bottom. Five eighths. Subtracting works the same way: take the tops away, and keep the bottom.' },
      ],
    },
    {
      lo: 4.4, hi: 99, title: 'A whole number times a fraction', steps: [
        { html: stack(eq(`3 × ${fr(2, 5)}`), bar(5, 2), bar(5, 2), bar(5, 2)), say: 'Three times two fifths means three groups of two fifths.' },
        { html: eq(`${fr(2, 5)} + ${fr(2, 5)} + ${fr(2, 5)}`), say: 'Add them: two fifths, plus two fifths, plus two fifths. They are all fifths, so add the tops: two, four, six.' },
        { html: eq(`3 × ${fr(2, 5)} = ${ok(fr(6, 5))}`), say: 'That is six fifths. Multiply the top by three, and keep the bottom.' },
      ],
    },
  ],
  'nf.decimal': [
    {
      lo: -9, hi: 4.6, title: 'Tenths are the first place', steps: [
        { html: stack(eq(fr(3, 10)), bar(10, 0)), say: 'Which decimal equals three tenths? Picture a whole cut into ten equal parts.' },
        { html: stack(bar(10, 3), eq(fr(3, 10))), say: 'Three tenths shades three of the ten parts. The first place after the decimal point is the tenths place.' },
        { html: eq(`${fr(3, 10)} = ${ok('0.3')}`), say: 'So three tenths is written zero point three.' },
      ],
    },
    {
      lo: 4.6, hi: 99, title: 'Compare place by place', steps: [
        { html: eq('0.7 ○ 0.45'), say: 'Which is greater, zero point seven or zero point four five? Line up the places.' },
        { html: stack(eq(`0.${hl('7')}0`), eq(`0.${hl('4')}5`)), say: 'Write seven tenths as zero point seven zero, so both have two places. Compare the tenths first: seven tenths, or four tenths?' },
        { html: eq(`0.7 ${ok('>')} 0.45`), say: 'Seven tenths is more than four tenths. So zero point seven is greater. A longer decimal is not always bigger.' },
      ],
    },
  ],
  'md.measure': [
    {
      lo: -9, hi: 1.3, title: 'Line up and count the cubes', steps: [
        { html: S.cubesMeasureSVG({ n: 5, len: 5, kind: 'crayon' }), say: 'How many cubes long is the crayon? Put the cubes right under it, with the ends lined up and no gaps.' },
        { html: stack(S.cubesMeasureSVG({ n: 5, len: 5, kind: 'crayon' }), caption('1, 2, 3, 4, 5')), say: 'Touch each cube, and count: one, two, three, four, five.' },
        { html: stack(S.cubesMeasureSVG({ n: 5, len: 5, kind: 'crayon' }), eq(`${ok('5')} cubes`)), say: 'The crayon is five cubes long.' },
      ],
    },
    {
      lo: 1.3, hi: 2.0, title: 'Start at zero on the ruler', steps: [
        { html: S.rulerSVG({ units: 6, unit: 'in', start: 0, end: 4, kind: 'pencil' }), say: 'How long is the pencil? Line up one end of the pencil with the zero on the ruler.' },
        { html: stack(S.rulerSVG({ units: 6, unit: 'in', start: 0, end: 4, kind: 'pencil' }), caption('1, 2, 3, 4')), say: 'Now look at the other end. Count the inches it covers: one, two, three, four.' },
        { html: stack(S.rulerSVG({ units: 6, unit: 'in', start: 0, end: 4, kind: 'pencil' }), eq(`${ok('4')} inches`)), say: 'The pencil is four inches long.' },
      ],
    },
    {
      lo: 2.0, hi: 99, title: 'Not at zero? Subtract', steps: [
        { html: S.rulerSVG({ units: 6, unit: 'in', start: 2, end: 5, kind: 'pencil' }), say: 'This pencil does not start at zero. It starts at two, and ends at five.' },
        { html: stack(S.rulerSVG({ units: 6, unit: 'in', start: 2, end: 5, kind: 'pencil' }), eq('5 − 2')), say: 'Take the start away from the end: five minus two. Or count the jumps from two to five.' },
        { html: stack(S.rulerSVG({ units: 6, unit: 'in', start: 2, end: 5, kind: 'pencil' }), eq(`5 − 2 = ${ok('3')}`)), say: 'The pencil is three inches long.' },
      ],
    },
  ],
  'md.elapsed': [
    {
      lo: -9, hi: 3.7, title: 'Jump to the next hour', steps: [
        { html: stack(S.clockSVG(4, 20), eq('starts 4:20')), say: 'The movie starts at four twenty, and lasts fifty minutes. What time does it end? First jump to the next hour.' },
        { html: stack(eq('4:20 → 5:00 = 40 min'), eq(`50 − 40 = ${hl('10')} min left`)), say: "From four twenty to five o'clock is forty minutes. Fifty minutes is ten more than that." },
        { html: stack(S.clockSVG(5, 10), eq(ok('5:10'))), say: 'Ten minutes after five is five ten. The movie ends at five ten.' },
      ],
    },
    {
      lo: 3.7, hi: 99, title: 'An hour, then the rest', steps: [
        { html: eq('2:15 + 75 min'), say: 'It starts at two fifteen, and lasts seventy-five minutes. Split the time into an hour and the minutes that are left.' },
        { html: stack(eq('75 = 60 + 15'), eq('2:15 + 1 hour = 3:15')), say: 'Seventy-five minutes is one hour and fifteen minutes. One hour after two fifteen is three fifteen.' },
        { html: stack(S.clockSVG(3, 30), eq(`3:15 + 15 min = ${ok('3:30')}`)), say: 'Fifteen more minutes makes three thirty. It ends at three thirty.' },
      ],
    },
  ],
  'md.money': [
    {
      lo: -9, hi: 2.4, title: 'Count on, biggest coin first', steps: [
        { html: S.coinsSVG(['q', 'd', 'd', 'n', 'p']), say: 'How much money is this? Start with the biggest coin, and count on.' },
        { html: stack(S.coinsSVG(['q', 'd', 'd', 'n', 'p']), caption('25, 35, 45, 50, 51')), say: 'A quarter is twenty-five. Each dime is ten more: thirty-five, forty-five. The nickel is five more: fifty. The penny is one more: fifty-one.' },
        { html: eq(ok('51¢')), say: 'The coins are worth fifty-one cents. Count the biggest coins first, then the smaller ones.' },
      ],
    },
    {
      lo: 2.4, hi: 3.2, title: 'The dollar first', steps: [
        { html: S.coinsSVG([{ bill: 1 }, 'q', 'd', 'd']), say: 'How much money is this? Start with the dollar bill. One dollar is one hundred cents.' },
        { html: stack(S.coinsSVG([{ bill: 1 }, 'q', 'd', 'd']), caption('100, 125, 135, 145')), say: 'Now count on the coins. A quarter makes one hundred twenty-five. A dime makes one thirty-five. Another dime makes one forty-five.' },
        { html: eq(ok('$1.45')), say: 'That is one dollar and forty-five cents.' },
      ],
    },
    {
      lo: 3.2, hi: 99, title: 'Make change: count up', steps: [
        { html: stack(eq('Price 65¢'), eq('Pay $1.00')), say: 'You buy a toy car for sixty-five cents, and pay one dollar. Count up from the price to find your change.' },
        { html: stack(eq('65¢ + 5¢ = 70¢'), eq('70¢ + 30¢ = $1.00')), say: 'From sixty-five to seventy is five cents. From seventy up to one dollar is thirty cents.' },
        { html: eq(`5¢ + 30¢ = ${ok('35¢')}`), say: 'Five and thirty make thirty-five. Your change is thirty-five cents.' },
      ],
    },
  ],
  'md.graph': [
    {
      lo: -9, hi: 1.8, title: 'Read the top of the bar', steps: [
        { html: S.barGraphSVG({ bars: [{ emoji: '🍎', value: 6 }, { emoji: '🍌', value: 3 }, { emoji: '🍇', value: 5 }], max: 7, step: 1, title: 'Favorite fruit' }), say: 'This graph shows favorite fruits. Each bar is one fruit. How many kids chose apples?' },
        { html: stack(S.barGraphSVG({ bars: [{ emoji: '🍎', value: 6 }, { emoji: '🍌', value: 3 }, { emoji: '🍇', value: 5 }], max: 7, step: 1, title: 'Favorite fruit' }), caption('top of the apple bar → 6')), say: 'Find the apple bar. Look at the top of the bar, and read across to the number on the side. It is six.' },
        { html: stack(S.barGraphSVG({ bars: [{ emoji: '🍎', value: 6 }, { emoji: '🍌', value: 3 }, { emoji: '🍇', value: 5 }], max: 7, step: 1, title: 'Favorite fruit' }), eq(`6 − 3 = ${ok('3')}`)), say: 'To compare, subtract. Six apples minus three bananas is three. So three more kids chose apples. The tallest bar has the most.' },
      ],
    },
    {
      lo: 1.8, hi: 99, title: 'Read the key first', steps: [
        { html: S.picGraphHTML({ rows: [{ emoji: '🍎', value: 8, icon: '🟦' }, { emoji: '🍌', value: 4, icon: '🟦' }, { emoji: '🍇', value: 6, icon: '🟦' }], key: 2, keyEmoji: '🟦' }), say: 'Read the key first. Each square stands for two kids, not one.' },
        { html: S.picGraphHTML({ rows: [{ emoji: '🍎', value: 8, icon: '🟦' }, { emoji: '🍌', value: 4, icon: '🟦' }, { emoji: '🍇', value: 6, icon: '🟦' }], key: 2, keyEmoji: '🟦' }), say: 'Count by twos along the apple row: two, four, six, eight. So eight kids chose apples.' },
        { html: stack(S.picGraphHTML({ rows: [{ emoji: '🍎', value: 8, icon: '🟦' }, { emoji: '🍌', value: 4, icon: '🟦' }, { emoji: '🍇', value: 6, icon: '🟦' }], key: 2, keyEmoji: '🟦' }), eq(`8 − 4 = ${ok('4')}`)), say: 'Bananas has two squares, which is four. Eight minus four is four. So four more kids chose apples than bananas.' },
      ],
    },
  ],
  'md.units': [
    {
      lo: -9, hi: 3.0, title: 'Think of something you know', steps: [
        { html: sentence('How tall is a door? 7 inches, 7 feet, or 7 miles?'), say: 'How tall is a door? Seven inches, seven feet, or seven miles? Think about things you know.' },
        { html: pics([{ e: '✏️', w: 'pencil: inches' }, { e: '🚪', w: 'door: ?' }, { e: '🚗', w: 'trip: miles' }]), say: 'A pencil is about seven inches. That is too small for a door. A mile is how far a car drives. That is far too big.' },
        { html: eq(`7 ${ok('feet')}`), say: 'So a door is about seven feet tall. Picture the real thing, and pick the unit that fits.' },
      ],
    },
    {
      lo: 3.0, hi: 99, title: 'Multiply to a smaller unit', steps: [
        { html: eq('3 feet = ? inches'), say: 'Three feet equals how many inches? Start with how many inches one foot is.' },
        { html: stack(eq('1 foot = 12 inches'), caption('3 feet = 3 groups of 12')), say: 'One foot is twelve inches. We have three feet, so we have three groups of twelve.' },
        { html: stack(eq('3 × 12 = 36'), eq(`3 feet = ${ok('36')} inches`)), say: 'Three times twelve is thirty-six. So three feet is thirty-six inches. A smaller unit means more of them, so multiply.' },
      ],
    },
  ],
  'geo.sides': [{
    lo: -9, hi: 99, title: 'Count every side once', steps: [
      { html: polyCount(5), say: 'How many sides does this shape have? Sides are the straight lines. Count each side just once.' },
      { html: polyCount(5, 5), say: 'One, two, three, four, five. Touch each side as you count, so you do not skip one or count one twice.' },
      { html: stack(polyCount(5, 5, true), caption('5 sides, 5 corners')), say: 'Five sides. The corners, where two sides meet, are also five. A shape has as many corners as sides.' },
    ],
  }],
  'geo.polygons': [{
    lo: -9, hi: 99, title: 'Count the sides, then use the name', steps: [
      { html: polyCount(6), say: 'What is the name of this shape? Count its sides first.' },
      { html: stack(caption('3 sides: triangle'), caption('4 sides: quadrilateral'), caption('5 sides: pentagon'), caption('6 sides: hexagon'), caption('8 sides: octagon')), say: 'The name comes from the number of sides. Three, triangle. Four, quadrilateral. Five, pentagon. Six, hexagon. Eight, octagon.' },
      { html: stack(polyCount(6, 6), eq(`6 sides = ${ok('hexagon')}`)), say: 'This shape has six sides. Six sides makes a hexagon.' },
    ],
  }],
  'geo.quads': [
    {
      lo: -9, hi: 3.5, title: 'Check the clue', steps: [
        { html: row(labeled(sized(S.shapeSVG('parallelogram', { color: '#74c0fc' }), 88), 'parallelogram'), labeled(sized(S.shapeSVG('trapezoid', { color: '#ffa94d' }), 88), 'trapezoid'), labeled(sized(S.shapeSVG('rhombus', { color: '#69db7c' }), 88), 'rhombus')), say: 'All of these have four sides. They are quadrilaterals. To tell them apart, check the clues.' },
        { html: row(labeled(sized(S.shapeSVG('trapezoid', { color: '#ffa94d' }), 110), 'one pair'), labeled(sized(S.shapeSVG('parallelogram', { color: '#74c0fc' }), 110), 'two pairs')), say: 'Parallel sides never touch, like train tracks. A trapezoid has exactly one pair of parallel sides. A parallelogram has two pairs.' },
        { html: row(labeled(sized(S.shapeSVG('rhombus', { color: '#69db7c' }), 110), '4 equal sides'), labeled(sized(S.shapeSVG('rectangle', { color: '#f783ac' }), 110), '4 square corners')), say: 'A rhombus has four equal sides. A rectangle has four square corners. Check the clue for the shape you want.' },
      ],
    },
    {
      lo: 3.5, hi: 99, title: 'A square is special', steps: [
        { html: sized(S.shapeSVG('square', { color: '#74c0fc' }), 110), say: 'A square is always a rectangle, and a rhombus too. Let us see why.' },
        { html: stack(sized(S.shapeSVG('square', { color: '#74c0fc' }), 110), caption('4 square corners → rectangle')), say: 'A square has four square corners. That is what a rectangle needs. So a square is a rectangle.' },
        { html: stack(sized(S.shapeSVG('square', { color: '#74c0fc' }), 110), caption('4 equal sides → rhombus')), say: 'A square also has four equal sides. That is what a rhombus needs. So a square is a rhombus too.' },
      ],
    },
  ],
  'geo.symmetry': [{
    lo: -9, hi: 99, title: 'Fold it: do the halves match?', steps: [
      { html: sized(S.symmetrySVG('heart', 'v'), 120), say: 'A line of symmetry cuts a shape into two halves that match. Imagine folding the shape on the line.' },
      { html: `<div class="t-pair"><span class="t-okbox">${S.symmetrySVG('heart', 'v')}</span><span class="t-nobox">${S.symmetrySVG('heart', 'h')}</span></div>`, say: 'Fold the heart on the up and down line. The left half lands right on the right half. They match! Fold it the sideways way, and the top does not match the bottom.' },
      { html: `<div class="t-pair"><span class="t-okbox">${S.symmetrySVG('rectangle', 'h')}</span><span class="t-nobox">${S.symmetrySVG('rectangle', 'd')}</span></div>`, say: 'A rectangle folds on its middle line. But a line from corner to corner does not make halves that match.' },
    ],
  }],
  'geo.angles': [{
    lo: -9, hi: 99, title: 'Compare to a square corner', steps: [
      { html: stack(S.angleSVG(90), caption('right angle')), say: 'A right angle is a square corner, like the corner of a piece of paper. It is ninety degrees.' },
      { html: row(labeled(sized(S.angleSVG(40), 150, 100), 'acute'), labeled(sized(S.angleSVG(130), 150, 100), 'obtuse')), say: 'Smaller than a square corner is acute. Think of a little, cute angle. Bigger than a square corner is obtuse.' },
      { html: stack(S.angleSVG(180), caption('straight angle')), say: 'A straight angle is a flat line. It is one hundred eighty degrees. To tell angles apart, compare each one to a square corner.' },
    ],
  }],
  'count.compare': [
    {
      lo: -9, hi: 0.05, title: 'Match them up', steps: [
        { html: `<div class="t-match"><div><b>A</b>${S.emojiGroupHTML('🍎', 5)}</div><div><b>B</b>${S.emojiGroupHTML('🍎', 3)}</div></div>`, say: 'Which group has more? Match them up, one to one, to find out.' },
        { html: `<div class="t-match"><div><b>A</b>${S.emojiGroupHTML('🍎', 3)}<span class="t-extra">${S.emojiGroupHTML('🍎', 2)}</span></div><div><b>B</b>${S.emojiGroupHTML('🍎', 3)}</div></div>`, say: 'Each apple in group B has a partner in group "A". Group A has two apples left over, with no partner.' },
        { html: stack(eq(`${ok('5')} is more than 3`), caption('the group with extras has more')), say: 'The group with extras has more. Five is more than three.' },
      ],
    },
    {
      lo: 0.05, hi: 99, title: 'Who comes later when you count?', steps: [
        { html: stack(eq('7 or 12?'), hopLine(20, 7)), say: 'Which number is bigger, seven or twelve? Think about counting.' },
        { html: hopLine(20, 7, 5), say: 'Count up from seven: eight, nine, ten, eleven, twelve. We get to twelve by counting on.' },
        { html: stack(eq(`${ok('12')} is bigger`), hopLine(20, 7, 5)), say: 'The number you say later is bigger. Twelve comes after seven, so twelve is bigger.' },
      ],
    },
  ],
  'count.next': [
    {
      lo: -9, hi: 0.17, title: 'Say the numbers in order', steps: [
        { html: tiles(['3', '4', '5', '?']), say: 'What number comes next? Say the numbers out loud: three, four, five.' },
        { html: stack(tiles(['3', '4', '5', '?']), caption('3, 4, 5, …')), say: 'What do we say after five? Keep counting in order.' },
        { html: tiles(['3', '4', '5', '6'], 3), say: 'After five comes six. So six is next.' },
      ],
    },
    {
      lo: 0.17, hi: 0.36, title: 'Just before', steps: [
        { html: tiles(['?', '9']), say: 'What number comes just before nine? Count up to nine, and see what you say right before it.' },
        { html: tiles(['6', '7', '8', '9']), say: 'Count: six, seven, eight, nine. Eight is what we say right before nine.' },
        { html: tiles(['6', '7', '8', '9'], 2), say: 'Just before means the number right before it. It is eight.' },
      ],
    },
    {
      lo: 0.36, hi: 99, title: 'Count by tens', steps: [
        { html: tiles(['30', '40', '50', '?']), say: 'What comes next? Thirty, forty, fifty. Look at how it changes each time.' },
        { html: jumps(['30', '40', '50'], '+10'), say: 'It goes up by ten each time. The tens digit gets bigger by one.' },
        { html: jumps(['40', '50', '60'], '+10'), say: 'Fifty plus ten is sixty. So sixty comes next.' },
      ],
    },
  ],
  'count.tenframe': [
    {
      lo: -9, hi: 0.1, title: 'The top row is five', steps: [
        { html: S.tenFrameSVG(8), say: 'How many dots? Look at the ten frame. A full top row is five.' },
        { html: stack(S.tenFrameSVG(8), caption('5 and 3 more')), say: 'The top row is full: that is five. Now count on the bottom row: six, seven, eight.' },
        { html: stack(eq(`5 + 3 = ${ok('8')}`), S.tenFrameSVG(8)), say: 'Five and three more is eight. You do not have to count every dot.' },
      ],
    },
    {
      lo: 0.1, hi: 99, title: 'A full frame is ten', steps: [
        { html: S.tenFrameSVG(14), say: 'How many dots? One full ten frame is ten.' },
        { html: stack(S.tenFrameSVG(14), caption('10 and 4 more')), say: 'The first frame is full. That is ten. Then count on the extra dots: eleven, twelve, thirteen, fourteen.' },
        { html: stack(eq(`10 + 4 = ${ok('14')}`), S.tenFrameSVG(14)), say: 'Ten and four more is fourteen.' },
      ],
    },
  ],
  'oa.addpics': [{
    lo: -9, hi: 99, title: 'Put them together and count', steps: [
      { html: S.emojiSumHTML([{ e: '🍎', n: 3 }, '+', { e: '🍎', n: 2 }]), say: 'Three apples and two more apples. How many in all?' },
      { html: counted('🍎', 5, 5), say: 'Put them all together. Touch each one, and count: one, two, three, four, five.' },
      { html: stack(eq(`3 + 2 = ${ok('5')}`), counted('🍎', 5, 5, true)), say: 'There are five in all. Or start at three, and count on: four, five.' },
    ],
  }],
  'oa.subpics': [{
    lo: -9, hi: 99, title: 'Cross out, then count what is left', steps: [
      { html: S.emojiGroupHTML('🍎', 7), say: 'There are seven apples. Three go away. How many are left?' },
      { html: S.emojiGroupHTML('🍎', 7, { cross: 3 }), say: 'Cross out three apples. These are the ones that went away.' },
      { html: stack(S.emojiGroupHTML('🍎', 7, { cross: 3 }), eq(`7 − 3 = ${ok('4')}`)), say: 'Now count the apples that are not crossed out: one, two, three, four. Four are left.' },
    ],
  }],
  'md.compare': [
    {
      lo: -9, hi: 99, title: 'Think about the real thing', steps: [
        { html: pics([{ e: '🐘', w: 'elephant' }, { e: '🐭', w: 'mouse' }]), say: 'Which one is bigger? The pictures look the same size. So think about the real animals.' },
        { html: pics([{ e: '🐘', w: 'elephant', mark: 'ok' }, { e: '🐭', w: 'mouse', mark: 'no' }]), say: 'A real elephant is huge. A real mouse is tiny. So the elephant is bigger.' },
        { html: stack(pics([{ e: '🌳', w: 'tree', mark: 'ok' }, { e: '🌷', w: 'flower' }]), caption('taller')), say: 'Try another: which is taller, a tree or a flower? A tree is taller. Picture the real thing, not the little picture.' },
      ],
    },
    {
      lo: -0.3, hi: 99, title: 'Line up one end', steps: [
        { html: stack(S.lengthSVG(3, 8, 'pencil'), S.lengthSVG(6, 8, 'pencil'), S.lengthSVG(4, 8, 'pencil')), say: 'Which pencil is the longest? They all start at the same place on the left.' },
        { html: stack(S.lengthSVG(3, 8, 'pencil'), S.lengthSVG(6, 8, 'pencil'), S.lengthSVG(4, 8, 'pencil'), caption('look at the other end')), say: 'Now look at the other end of each one. The one that goes the furthest is the longest.' },
        { html: stack(S.lengthSVG(3, 8, 'pencil'), `<span class="t-okbox">${S.lengthSVG(6, 8, 'pencil')}</span>`, S.lengthSVG(4, 8, 'pencil')), say: 'The middle one reaches the furthest. So it is the longest. The first one stops soonest, so it is the shortest.' },
      ],
    },
  ],
  'letters.sound': [
    {
      lo: -9, hi: 99, title: 'Say it, and hear the first sound', steps: [
        { html: stack(big1('🐟'), caption('What letter does fish start with?')), say: 'What letter does fish start with? Say fish slowly, and listen for the first sound.' },
        { html: stack(big1('🐟'), letters(['f'])), mix: ['Fish. Listen to the first sound.', snd('f', 0)] },
        { html: stack(big1('🐟'), eq(ok('f'), 'read')), say: 'That sound comes from the letter F. So fish starts with F.' },
      ],
    },
    {
      lo: -9, hi: 99, title: 'Say it, and hear the last sound', steps: [
        { html: stack(big1('🐱'), caption('What letter does cat end with?')), say: 'What letter does cat end with? Say cat slowly, and listen for the last sound.' },
        { html: stack(big1('🐱'), letters(['c', 'a', 't'])), mix: ['Cat. Listen to the last sound.', snd('t', 2)] },
        { html: stack(big1('🐱'), eq(`ca${ok('t')}`, 'read')), say: 'That sound comes from the letter T. So cat ends with T.' },
      ],
    },
  ],
  'pa.first': [{
    lo: -9, hi: 99, title: 'Listen to the first sound', steps: [
      { html: pics([{ e: '☀️', w: 'sun' }]), say: 'Which one starts with the same sound as sun? Say sun, and listen to the first sound.' },
      { html: stack(pics([{ e: '☀️', w: 'sun' }]), letters(['s', 'u', 'n'])), mix: ['Sun starts with', snd('s', 0), 'Now say each picture, and listen for that sound.'] },
      { html: pics([{ e: '☀️', w: 'sun' }, { e: '🧦', w: 'sock', mark: 'ok' }, { e: '🐱', w: 'cat', mark: 'no' }]), say: 'Sock starts with the same sound as sun. Cat starts with a different sound. So sock is the one.' },
    ],
  }],
  'pa.last': [{
    lo: -9, hi: 99, title: 'Listen to the last sound', steps: [
      { html: pics([{ e: '🐱', w: 'cat' }]), say: 'Which one ends with the same sound as cat? Say cat, and listen to the last sound.' },
      { html: stack(pics([{ e: '🐱', w: 'cat' }]), letters(['c', 'a', 't'])), mix: ['Cat ends with', snd('t', 2), 'Now say each picture, and listen to how it ends.'] },
      { html: pics([{ e: '🐱', w: 'cat' }, { e: '🎩', w: 'hat', mark: 'ok' }, { e: '🐶', w: 'dog', mark: 'no' }]), say: 'Hat ends with the same sound as cat. Dog ends with a different sound. So hat is the one.' },
    ],
  }],
  'pa.middle': [{
    lo: -9, hi: 99, title: 'Listen to the middle sound', steps: [
      { html: pics([{ e: '🐱', w: 'cat' }]), say: 'Which one has the same middle sound as cat? The middle sound is between the first sound and the last sound.' },
      { html: stack(pics([{ e: '🐱', w: 'cat' }]), letters(['c', 'a', 't'])), mix: ['Cat. The middle sound is', snd('a', 1), 'Now say each picture, and listen to the middle.'] },
      { html: pics([{ e: '🐱', w: 'cat' }, { e: '👜', w: 'bag', mark: 'ok' }, { e: '🐷', w: 'pig', mark: 'no' }]), say: 'Bag has the same middle sound as cat. Pig has a different one. So bag is the one.' },
    ],
  }],
  'pa.count': [{
    lo: -9, hi: 99, title: 'One finger for each sound', steps: [
      { html: stack(big1('🚢'), caption('How many sounds in ship?')), say: 'How many sounds are in ship? Say it slowly, and put up a finger for each sound.' },
      { html: letters(['sh', 'i', 'p']), mix: ['Say ship slowly.', snd('sh', 0), snd('i', 1), snd('p', 2)] },
      { html: stack(letters(['sh', 'i', 'p']), eq(`${ok('3')} sounds`)), say: 'Three sounds. The letters S and H together make just one sound. Count sounds, not letters.' },
    ],
  }],
  'pa.change': [{
    lo: -9, hi: 99, title: 'Swap one sound', steps: [
      { html: pics([{ e: '🐱', w: 'cat' }]), say: 'Say cat. Now change the first sound to the H sound. What new word do you get?' },
      { html: letters(['h', 'a', 't']), mix: ['Take away the first sound. Put in h. Now say all the sounds.', snd('h', 0), snd('a', 1), snd('t', 2)] },
      { html: pics([{ e: '🐱', w: 'cat' }, { e: '🎩', w: 'hat', mark: 'ok' }]), say: 'Hat! Change one sound, and you get a new word. Cat becomes hat.' },
    ],
  }],
  'pa.segment': [
    {
      lo: -9, hi: 0.9, title: 'One box for each sound', steps: [
        { html: stack(big1('☀️'), letters(['', '', ''], 'empty')), say: 'Let us break sun into sounds. Say it slowly. We will put one sound in each box.' },
        { html: letters(['s', 'u', 'n']), mix: ['Sun has three sounds.', snd('s', 0), snd('u', 1), snd('n', 2)] },
        { html: stack(letters(['s', 'u', 'n']), eq(`${ok('3')} boxes`)), say: 'Three sounds, three boxes. Say it fast to check: sun.' },
      ],
    },
    {
      lo: 0.9, hi: 99, title: 'Two letters, one sound', steps: [
        { html: stack(big1('🚢'), letters(['', '', ''], 'empty')), say: 'Let us break ship into sounds. Say it slowly. How many sounds do you hear?' },
        { html: letters(['sh', 'i', 'p']), mix: ['Three sounds.', snd('sh', 0), snd('i', 1), snd('p', 2)] },
        { html: stack(letters(['sh', 'i', 'p']), caption('two letters can make one sound')), say: 'S and H make one sound together, so they share one box. Other letter pairs, like C and H, or E and E, work the same way.' },
      ],
    },
  ],
  'phonics.real': [{
    lo: -9, hi: 99, title: 'Sound it out, then ask: do I know it?', steps: [
      { html: words(['mip', 'map', 'mup']), say: 'Which one is a real word? Sound out each word, then ask: do I know this word?' },
      { html: words(['mip', 'map', 'mup'], { marks: { 0: 'no', 2: 'no' } }), say: 'Mip. I have never heard that word. Mup. That is not a word either.' },
      { html: stack(words(['mip', 'map', 'mup'], { marks: { 0: 'no', 1: 'ok', 2: 'no' } }), big1('🗺️')), say: 'Map! I know that word. A map shows where places are. So map is the real word.' },
    ],
  }],
  'comp.sentpic': [{
    lo: -9, hi: 99, title: 'Read it, then check each picture', steps: [
      { html: sentence('I see a red bus.'), say: 'Read the sentence slowly, one word at a time. I see a red bus.' },
      { html: stack(sentence(`I see a ${hl('red bus')}.`), caption('What is it about?')), say: 'Find the important words. This sentence is about a bus.' },
      { html: stack(sentence(`I see a ${hl('red bus')}.`), pics([{ e: '🚌', w: 'bus', mark: 'ok' }, { e: '🚗', w: 'car', mark: 'no' }, { e: '🚲', w: 'bike', mark: 'no' }])), say: 'Now check each picture. A car? No, the sentence says bus. A bike? No. The bus picture matches.' },
    ],
  }],
  'comp.truefalse': [{
    lo: -9, hi: 99, title: 'Could it really happen?', steps: [
      { html: sentence('A cat can drive a bus.'), say: 'Read the sentence slowly. Then ask: could this really happen?' },
      { html: stack(sentence('A cat can drive a bus.'), pics([{ e: '👎', w: 'silly', mark: 'ok' }])), say: 'Can a cat drive a bus? No! That could not really happen. So it is silly.' },
      { html: stack(sentence('A fish can swim in the sea.'), pics([{ e: '👍', w: 'true', mark: 'ok' }])), say: 'Try another. A fish can swim in the sea. That can really happen. So it is true.' },
    ],
  }],
  'spell.choose': [
    {
      lo: -9, hi: 2.0, title: 'Match the spelling to the sounds', steps: [
        { html: words(['rane', 'rain', 'ran']), say: 'Which spelling of rain is right? Say rain slowly, and listen for each sound.' },
        { html: words(['rane', 'rain', 'ran'], { parts: { 1: [1, 3] } }), say: 'Rain has three sounds. The long "A" sound in the middle is often spelled with the letters "A" and I. Ran is a different word.' },
        { html: words(['rane', 'rain', 'ran'], { marks: { 0: 'no', 1: 'ok', 2: 'no' } }), say: 'R, "A", I, N matches the sounds of rain. So that is the right spelling.' },
      ],
    },
    {
      lo: 2.0, hi: 99, title: 'Find the tricky part', steps: [
        { html: words(['frend', 'freind', 'friend']), say: 'Which spelling of friend is right? Say it slowly, and think about the tricky part.' },
        { html: words(['frend', 'freind', 'friend'], { parts: { 2: [2, 4] } }), say: 'The tricky part is the middle: I, then E. Here is a trick: friend ends with the word end.' },
        { html: words(['frend', 'freind', 'friend'], { marks: { 0: 'no', 1: 'no', 2: 'ok' } }), say: 'Friend is spelled F, R, I, E, N, D. It has the word end at the end. Pick the one that looks right.' },
      ],
    },
  ],
};

// ---------------------------------------------------------------- when to teach, and which example
const HOURS = 3600e3;
// A worked example is due before this question when the skill is new to the child (fewer than three
// answers ever, and never shown how), or their last two answers on it were wrong (and it wasn't
// shown in the last 18 hours). Never during the level check, at most two a round, not for a skill
// that is all below the child's level (a 3rd grader's first plain addition: level, the child's
// level in the strand, against hi, the top of the skill's range), and not when the grown-up turned
// it off. Returns the example, or null.
export function teachDue(player, item, { placement = false, shown = 0, level = null, hi = null, now = Date.now() } = {}) {
  if (placement || shown >= 2 || player.settings?.teach === 'off') return null;
  const list = TEACH[item.skill];
  if (!list) return null;
  const sk = player.skills?.[item.skill], rec = player.taught?.[item.skill];
  const fresh = !rec && (sk?.n || 0) < 3;
  const missed = (sk?.recent || []).slice(-2).join('') === '00' && (!rec || now - rec.last > 18 * HOURS);
  if (!fresh && !missed) return null;
  if (fresh && level != null && hi != null && level - hi > 0.3) return null; // easy for this child
  return pickExample(item.skill, item.b, rec, item.vocabType);
}

// The example whose range fits difficulty b (the nearest one if none does), taking turns with the
// ones already shown. An example made for some kinds of question only (types) is not shown for others.
export function pickExample(skillId, b = 0, rec = null, type = null) {
  const list = (TEACH[skillId] || []).map((ex, i) => ({ ex, i })).filter(({ ex }) => !ex.types || ex.types.includes(type));
  if (!list.length) return null;
  const fit = list.filter(({ ex }) => b >= ex.lo && b < ex.hi);
  const pool = fit.length ? fit : [[...list].sort((x, y) => Math.min(Math.abs(b - x.ex.lo), Math.abs(b - x.ex.hi)) - Math.min(Math.abs(b - y.ex.lo), Math.abs(b - y.ex.hi)))[0]];
  const seen = rec?.seen || [];
  const fresh = pool.filter(({ i }) => !seen.includes(i));
  const pickFrom = fresh.length ? fresh : pool;
  const { ex, i } = pickFrom[0]; // in the order written: the basic way first (look back), then the others
  return { ...ex, skill: skillId, index: i };
}

// After a worked example: how it went ('done', or 'skip' if the child skipped it).
export function noteTaught(player, ex, how, now = Date.now()) {
  const rec = ((player.taught ||= {})[ex.skill] ||= { n: 0, seen: [], skips: 0 });
  rec.n++;
  rec.last = now;
  if (how === 'skip') rec.skips++;
  if (!rec.seen.includes(ex.index)) rec.seen.push(ex.index);
  return rec;
}

// Every line the worked examples say (for the recorded voice).
export function teachLines() {
  const out = new Set();
  for (const list of Object.values(TEACH)) for (const ex of list) for (const st of ex.steps) (st.mix || [st.say]).forEach((x) => { if (typeof x === 'string') out.add(x); });
  return [...out];
}
export const teachSkills = () => Object.keys(TEACH);
