// The recorded voice's clips are named by a hash of exactly what they say, so the game can tell
// whether a line has a recording without a list of every sentence. Shared by the game
// (speech.js) and the tool that makes the clips (tools/make-voices.mjs). No DOM here.

export const normalize = (text) => String(text).replace(/[✓✗]/g, '').replace(/\s+/g, ' ').trim();

// ---- What the voice says, which is not always what the screen shows.
// Both voices read this: the recorded voice is made from it, its clips are named by it (so a change
// here records again just the lines it changes), and the device's voice is given it too. The voice
// model reads 3/4 as "three slash four", 8:00 as "eight zero zero", $1.00 as "dollar one point zero
// zero" and cm as "C M", so times, money, fractions and units become words; so do the math symbols
// and a ? or ___ standing for a missing number ("blank"). Pictures are dropped: a line that needs
// them names them itself (whySay). And a few words spelled one way but said two ways are respelled
// the way they're meant ("Mom read her a book" is "red"; bees "liv" in a hive).
const SMALL = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const PARTS = { 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['fourth', 'fourths'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 7: ['seventh', 'sevenths'], 8: ['eighth', 'eighths'], 9: ['ninth', 'ninths'], 10: ['tenth', 'tenths'], 12: ['twelfth', 'twelfths'], 100: ['hundredth', 'hundredths'] };
export function fractionWords(n, d) {
  const p = PARTS[d];
  return p ? `${SMALL[n] ?? n} ${n === 1 ? p[0] : p[1]}` : `${n} over ${d}`;
}
const UNITS = {
  in: ['inch', 'inches'], ft: ['foot', 'feet'], yd: ['yard', 'yards'], mi: ['mile', 'miles'],
  mm: ['millimeter', 'millimeters'], cm: ['centimeter', 'centimeters'], m: ['meter', 'meters'], km: ['kilometer', 'kilometers'],
  g: ['gram', 'grams'], kg: ['kilogram', 'kilograms'], mL: ['milliliter', 'milliliters'], L: ['liter', 'liters'],
  lb: ['pound', 'pounds'], lbs: ['pound', 'pounds'], oz: ['ounce', 'ounces'],
  min: ['minute', 'minutes'], sec: ['second', 'seconds'], hr: ['hour', 'hours'], hrs: ['hour', 'hours'],
};
// "in" is also a word, so it is inches only at the end of a sentence or a phrase, or before a size
// word ("8 in.", "5 in long"), not in "4 in a row" or "5 in each row"
const WORDLIKE = new Set(['in']);
const SIZE_NEXT = /^(\s*([.,;:!?)]|$)|\s+(long|wide|tall|high|deep|by)\b)/;
const PLURAL_NUM = { 1: 'ones', 2: 'twos', 3: 'threes', 4: 'fours', 5: 'fives', 6: 'sixes', 7: 'sevens', 8: 'eights', 9: 'nines', 10: 'tens', 11: 'elevens', 12: 'twelves', 20: 'twenties', 25: 'twenty-fives', 50: 'fifties', 100: 'hundreds', 1000: 'thousands' };
const OPS = { '×': 'times', '÷': 'divided by', '−': 'minus', '+': 'plus', '=': 'equals', '<': 'is less than', '>': 'is greater than', '≤': 'is less than or equal to', '≥': 'is greater than or equal to', '≠': 'does not equal' };
// Words said two ways. "read" is "red" after he, she, Mom or Dad (they'd say "reads" now) unless
// it follows did, can, to...; and in two lines of praise and one story. "live" is "liv" except for
// the few things that are "lyve"; "lives" is "livz" before a place, but not "their lives".
const NOW = /^(did|does|do|didn't|doesn't|don't|will|won't|can|can't|cannot|could|couldn't|would|wouldn't|should|must|might|may|to|let|help|helps|not)$/i;
const RESPELL = [
  [/(^|[^\w'])([\w']+ )?(he|she|He|She|Mom|Dad) read\b/g, (all, pre, aux, who) => (aux && NOW.test(aux.trim()) ? all : `${pre}${aux || ''}${who} red`)],
  [/\b(they read a book|You read it smoother|You read it three times)\b/g, (all) => all.replace('read', 'red')],
  [/\blive\b(?!\s+(babies|young|animals|bait|wire|show|music|concert)\b)/g, 'liv'],
  [/\b(their |our |your |my |his |her |its |whole |nine )?lives(?=\s+(in|on|at|near|under|inside|underground|with|by|there|here|together|alone|for)\b)/g, (all, own) => (own ? all : 'livz')],
];
const n1 = (n) => String(n).replace(/,/g, '') === '1';
const cents = (c) => `${+c} ${+c === 1 ? 'cent' : 'cents'}`;
const dollars = (d) => `${d} ${n1(d) ? 'dollar' : 'dollars'}`;

export function speakable(text) {
  let s = normalize(text);
  for (const [re, to] of RESPELL) s = s.replace(re, to);
  s = s
    // pictures: claps are said (the syllable game), the rest dropped
    .replace(/👏(\s*👏)*/gu, (m) => m.match(/👏/gu).map(() => 'clap').join(', '))
    .replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}️‍⃣]/gu, '')
    // money
    .replace(/\$(\d[\d,]*)\.(\d\d)\b/g, (_, d, c) => (+d === 0 ? cents(c) : c === '00' ? dollars(d) : `${dollars(d)} and ${cents(c)}`))
    .replace(/\$(\d[\d,]*)/g, (_, d) => dollars(d))
    .replace(/\b(\d+)\s?¢/g, (_, c) => cents(c))
    // decimals digit by digit (the voice reads "3.25." as "three. twenty-five")
    .replace(/\b(\d+)\.(\d+)\b/g, (_, w, d) => `${w} point ${d.split('').join(' ')}`)
    // the letter A where the voice would say the word "uh": "Big A and small a", "with a instead of u"
    // (an "a" before "and", "is", "instead"... can't be the word)
    .replace(/\b[Aa]\b(?=\s+(and|or|are|is|was|says|said|as|instead|makes|has)\b)/g, '"A"')
    .replace(/\bletter [Aa]\b/g, 'letter "A"')
    // clock times: 8 o'clock, 9 oh 5, 4 45
    .replace(/\b(1[0-2]|0?[1-9]):([0-5]\d)\b/g, (_, h, m) => `${+h} ${m === '00' ? "o'clock" : m[0] === '0' ? `oh ${m[1]}` : m}`)
    // fractions, with a whole number in front or not (not inside a list like 1/4 1/2)
    .replace(/(^|[^\d/.,])(?:(\d+) )?(\d+)\s?\/\s?(\d+)\b(?!\/)/g, (_, pre, w, n, d) => `${pre}${w ? `${w} and ` : ''}${fractionWords(+n, +d)}`)
    .replace(/½/g, ' one half').replace(/¼/g, ' one fourth').replace(/¾/g, ' three fourths').replace(/⅓/g, ' one third').replace(/⅔/g, ' two thirds')
    // degrees and units after a number
    .replace(/(\d)\s?°\s?([FC])\b/g, (_, d, u) => `${d} degrees ${u === 'F' ? 'Fahrenheit' : 'Celsius'}`)
    .replace(/(\d+)\s?°/g, (_, d) => `${d} ${d === '1' ? 'degree' : 'degrees'}`)
    .replace(/\b(\d[\d,]*(?:\.\d+)?) ?(square |sq\.? |cubic )?(in|ft|yd|mi|mm|cm|m|km|g|kg|mL|L|lbs|lb|oz|min|sec|hrs|hr)\b(²|³)?/g, (all, n, sq, u, pow, at, str) => {
      if (WORDLIKE.has(u) && !sq && !pow && !SIZE_NEXT.test(str.slice(at + all.length))) return all;
      const kind = sq ? (/^c/.test(sq) ? 'cubic ' : 'square ') : pow === '²' ? 'square ' : pow === '³' ? 'cubic ' : '';
      return `${n} ${kind}${UNITS[u][n1(n) ? 0 : 1]}`;
    })
    .replace(/\bsq\.? (units?)\b/g, 'square $1')
    // a missing number: ___ or a ? in a number sentence
    .replace(/_{2,}/g, ' blank ')
    .replace(/([=×÷+−<>≤≥-]\s?)\?/g, '$1blank')
    .replace(/(^|\s)\?(?=\s?[=×÷+−<>≤≥-])/g, '$1blank')
    // math symbols as words (an ASCII hyphen is a minus only between numbers)
    .replace(/(\d)\s?×\s?(?=\d)/g, '$1 times ')
    .replace(/(^|\s)([×÷−+=<>≤≥≠])(?=\s|[.,!?]|$)/g, (_, pre, op) => `${pre}${OPS[op]}`)
    .replace(/(\d|blank) - (?=\d|blank)/g, '$1 minus ')
    // the 2's place is "the two's place"; counting by 10s is "tens" (the voice says "10's" as "ten")
    .replace(/\b(\d+)'s place\b/g, (all, n) => (SMALL[n] ? `${SMALL[n]}'s place` : all))
    .replace(/\b(\d+)'?s\b/g, (all, n) => PLURAL_NUM[n] || all)
    .replace(/(\d)\s?%/g, '$1 percent')
    .replace(/ & /g, ' and ');
  return s.replace(/\(\s*\)/g, '').replace(/\s+/g, ' ').replace(/\s+([,.!?;:])/g, '$1').replace(/[,;:](?=[.!?])/g, '').trim();
}

// cyrb53: a fast 53-bit string hash, written in base 36 (about 11 characters), of what is said
export function clipKey(text) {
  const s = speakable(text);
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}
