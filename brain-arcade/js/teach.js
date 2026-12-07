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

// ---------------------------------------------------------------- the examples
// steps: { html, say, mix? } — mix: the voice and letter sounds in order, instead of say alone.
const OTTERS = ['Sea otters float on their backs in the ocean.', 'They use rocks to crack open shells.', 'At night, they hold paws so they don\'t drift apart.', 'Their thick fur keeps them warm in cold water.'];
const GARDEN = ["Lena's garden was dry.", 'It had not rained for two weeks.', 'Lena filled a bucket at the pond.', 'She watered every plant before dinner.'];

const HEARD = [{
  lo: -9, hi: 99, title: 'Look at every letter', steps: [
    { html: words(['ship', 'shop', 'chip']), say: 'Tap the word ship. Look at each word.' },
    { html: words(['ship', 'shop', 'chip'], { parts: { 0: [0, 2], 1: [0, 2] }, marks: { 2: 'no' } }), say: 'Ship starts with s, h. So does shop. Chip starts with c, h, so it is not chip.' },
    { html: words(['ship', 'shop', 'chip'], { parts: { 0: [2, 3], 1: [2, 3] }, marks: { 0: 'ok', 1: 'no', 2: 'no' } }), say: 'Now look at the middle. Ship has an i. Shop has an o. So the word is ship.' },
  ],
}];
const SPELL = [
  {
    lo: -9, hi: 1.6, title: 'A letter for each sound', steps: [
      { html: stack(`<div class="bigemoji small">🐸</div>`, letters(['', '', '', ''], 'empty')), say: "Let's spell frog. Say it slowly, and listen for each sound." },
      { html: stack(`<div class="bigemoji small">🐸</div>`, letters(['f', 'r', 'o', 'g'])), mix: ['Frog has four sounds.', snd('f', 0), snd('r', 1), snd('o', 2), snd('g', 3), 'Write a letter for each sound: f, r, o, g.'] },
      { html: stack(`<div class="bigemoji small">🐸</div>`, eq(ok('frog'), 'read')), say: 'Frog is spelled f, r, o, g.' },
    ],
  },
  {
    lo: 1.6, hi: 99, title: 'Sounds with two letters', steps: [
      { html: stack(`<div class="bigemoji small">🌧️</div>`, letters(['r', '?', 'n'])), say: "Let's write rain. It has three sounds. The middle sound is a long a." },
      { html: words(['rain', 'train', 'paint'], { parts: { 0: [1, 3], 1: [2, 4], 2: [1, 3] } }), say: 'In the middle of a word, the long a sound is often spelled a, i, like in rain, train and paint.' },
      { html: stack(`<div class="bigemoji small">🌧️</div>`, eq(ok('rain'), 'read')), say: 'So rain is spelled r, a, i, n. Think about the sounds, and the spelling patterns you know.' },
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
