// Read to me, without the screens: the decodable stories' steps, checking a story is decodable,
// choosing the next story, scoring a read (words correct per minute), and the made-up words check
// every two weeks. A child reads each story aloud three times while a grown-up listens and taps the
// words they miss. No DOM here (the screens are in readaloud.js).
import { STEP_G } from './gen/reading.js';
import { dayKey } from './engine.js';

export const READS = 3; // reads of each story
export const CHECK_EVERY_DAYS = 14; // the made-up words check
export const CHECK_SECONDS = 60;
export const ASK_DAYS = 4; // Read to me first, on about 4 days a week
const DAY = 86400000;

// On the home screen from kindergarten to 2nd grade, unless a grown-up turns it on or off.
export function readAloudShown(player) {
  const s = player.settings?.readToMe || 'auto';
  return s === 'on' || (s === 'auto' && player.grade >= 0 && player.grade <= 2);
}

// Read to me first (the educator's review, 2026-12-07: about 10 minutes, 3 or 4 days a week, first
// in the session, with the game calling the grown-up). When a child it is on for (shown) opens their
// games on a day with no Read to me and no round yet, and fewer than ASK_DAYS of the 6 days before had
// a Read to me, the game asks them to get a grown-up. It asks once a day; a grown-up can turn it off.
export function readAloudAsk(player, shown, now = Date.now()) {
  if (!shown || player.settings?.readToMeAsk === 'off') return false;
  const today = dayKey(now), days = player.days || {};
  if (player.raAsked === today || days[today]?.ra || days[today]?.q) return false;
  let n = 0;
  for (let k = 1; k < 7; k++) if (days[dayKey(now - k * DAY)]?.ra) n++;
  return n < ASK_DAYS;
}

// The Phonics Match steps, in teaching order, with what each one adds.
export const STEPS = ['1A', '1B', '2A', '2B', '2C', '3A', '3B', '3C', '3D', '4A', '4B', '4C', '5A', '5B', '5C', '6A', '6B', '6C', '6D', '6E', '7A', '7B', '7C'];
export const STEP_NAMES = {
  '1A': 'short a', '1B': 'short i', '2A': 'short o', '2B': 'short u', '2C': 'short e', '3A': 'sh and ch', '3B': 'th and wh', '3C': 'ck, ff, ll, ss, qu',
  '3D': 'ng and nk', '4A': 'blends with s and l', '4B': 'blends with r', '4C': 'blends at the end', '5A': 'a with silent e', '5B': 'i with silent e',
  '5C': 'o and u with silent e', '6A': 'ee and ea', '6B': 'ai and ay', '6C': 'oa and ow', '6D': 'ar and or', '6E': 'er, ir, ur', '7A': 'endings -s and -es',
  '7B': 'endings -ing and -ed', '7C': 'two-syllable words',
};
const idx = (step) => STEPS.indexOf(step);

// The names in the stories (the word bank's, and Mom and Dad), which keep their capital when a
// missed word is shown on its own; every other word is shown (and spoken) in small letters.
export const NAME_WORDS = new Set(['Sam', 'Pam', 'Tim', 'Kim', 'Tom', 'Gus', 'Ben', 'Meg', 'Mom', 'Dad', 'I']);
export const wordAlone = (bare) => (NAME_WORDS.has(bare) ? bare : bare.toLowerCase());

// The words of a story as the screen shows them: each with its text and the bare word.
export const storyWords = (text) => text.split(/\s+/).filter(Boolean).map((raw) => ({ raw, bare: raw.replace(/[^A-Za-z']/g, '') }));
export const storyLength = (text) => storyWords(text).length;

// Problems that make a story not decodable at its step (empty when it is).
export function storyProblems(story, { bank, sightWords }) {
  const probs = [];
  if (idx(story.step) < 0) return [`unknown step ${story.step}`];
  const byWord = new Map(bank.map((w) => [w.word.toLowerCase(), w]));
  const sightAt = new Map(sightWords.map((s) => [s.word, s.step]));
  for (const part of [story.title, story.text]) {
    if (!part) { probs.push('missing title or text'); continue; }
    // start: a new sentence (needs a capital); 'either' after a quote that ends in ! or ? ("Stop!"
    // said Ben.); false mid-sentence. A quote that opens starts its own sentence.
    let start = true;
    const next = (raw) => (/[.!?]["”]$/.test(raw) ? 'either' : /[.!?]$/.test(raw));
    for (const raw of part.split(/\s+/).filter(Boolean)) {
      const t = raw.replace(/^["“(]+/, '').replace(/[,.!?;:"”)]+$/, '');
      if (!/^[A-Za-z]+$/.test(t)) { probs.push(`"${raw}" has a character the checker can't read`); start = next(raw); continue; }
      const entry = byWord.get(t.toLowerCase());
      const isName = t === 'Mom' || t === 'Dad' || (entry?.name && entry.word === t);
      const capital = /^[A-Z]/.test(t);
      const opens = /^["“]/.test(raw), mustCap = start === true || opens, mayCap = start !== false || opens;
      if (mustCap && !capital) probs.push(`"${t}" starts a sentence without a capital`);
      if (!mayCap && capital && !isName && t !== 'I') probs.push(`"${t}" has a capital mid-sentence`);
      const o = mayCap && capital && !isName && t !== 'I' ? t.toLowerCase() : t;
      const sight = sightAt.get(o) ?? sightAt.get(o.toLowerCase());
      if (sight) { if (idx(sight) > idx(story.step)) probs.push(`sight word "${o}" is taught at ${sight}, after ${story.step}`); }
      else if (isName && (t === 'Mom' || t === 'Dad')) { /* names */ }
      else if (!entry || !entry.real || (entry.name && entry.word !== o)) probs.push(`"${o}" is not in the word bank`);
      else if (idx(entry.step) > idx(story.step)) probs.push(`"${o}" is step ${entry.step}, after ${story.step}`);
      start = next(raw);
    }
  }
  return [...new Set(probs)];
}

// The step a child's stories come from at first: the highest step at or below their phonics level.
export function stepForLevel(level) {
  let best = STEPS[0];
  for (const s of STEPS) if ((STEP_G[s] ?? 9) <= level && idx(s) > idx(best)) best = s;
  return best;
}

// The child's Read to me record, made on first use.
export function raState(player, phonicsLevel) {
  player.readAloud ||= { step: stepForLevel(phonicsLevel ?? 0.35), cur: null, stories: {}, checks: [] };
  const ra = player.readAloud;
  ra.stories ||= {};
  ra.checks ||= [];
  return ra;
}

// The story being read, or the next one: a story at the child's step they haven't finished, else
// the nearest easier step, else the next harder one; when all are read, the one read longest ago.
export function currentStory(ra, stories) {
  if (ra.cur) { const s = stories.find((x) => x.id === ra.cur); if (s) return s; }
  const done = (s) => !!ra.stories[s.id]?.done;
  const at = idx(ra.step);
  const order = [at, ...Array.from({ length: at }, (_, k) => at - 1 - k), ...Array.from({ length: STEPS.length - at - 1 }, (_, k) => at + 1 + k)];
  for (const i of order) {
    const fresh = stories.filter((s) => s.step === STEPS[i] && !done(s));
    if (fresh.length) return fresh[0];
  }
  const near = stories.filter((s) => Math.abs(idx(s.step) - at) <= 1);
  return [...(near.length ? near : stories)].sort((a, b) => (ra.stories[a.id]?.done || 0) - (ra.stories[b.id]?.done || 0))[0];
}

// One read: words up to the last one read, less the ones missed, per minute of reading.
export function scoreRead({ words, missed = [], last = words - 1, secs }) {
  const read = Math.max(1, Math.min(words, last + 1));
  const errors = missed.filter((i) => i <= last).length;
  const right = Math.max(0, read - errors);
  const s = Math.max(5, secs);
  return { read, errors, right, secs: Math.round(s), wcpm: Math.round((right * 60) / s), acc: Math.round((100 * right) / read) };
}

// Save a read. After the last of the three, the story is done, and the next story's step moves by
// how the first (cold) read went: 97% or more of the words right → one step harder; under 90% →
// one step easier.
export function addRead(ra, story, rec, now = Date.now()) {
  const st = (ra.stories[story.id] ||= { step: story.step, title: story.title, reads: [] });
  if (st.done) { (st.past ||= []).push(st.reads); st.reads = []; st.done = null; } // a finished story, read again from the start
  st.reads.push({ t: now, ...rec });
  ra.cur = story.id;
  let finished = false, moved = 0;
  if (st.reads.length >= READS && !st.done) {
    st.done = now;
    finished = true;
    ra.cur = null;
    const cold = st.reads[0].acc;
    const at = idx(ra.step);
    if (cold >= 97 && at < STEPS.length - 1 && idx(story.step) >= at) { ra.step = STEPS[at + 1]; moved = 1; }
    else if (cold < 90 && at > 0) { ra.step = STEPS[at - 1]; moved = -1; }
  }
  return { reads: st.reads, finished, moved };
}

// For the report: each finished or started story's first and last reads, oldest first.
export function readSeries(ra) {
  return Object.entries(ra?.stories || {}).filter(([, s]) => s.reads?.length)
    .map(([id, s]) => ({ id, title: s.title || id, step: s.step, t: s.reads[0].t, cold: s.reads[0], hot: s.reads.length > 1 ? s.reads[s.reads.length - 1] : null, n: s.reads.length, done: s.done || null }))
    .sort((a, b) => a.t - b.t);
}

// ---- The made-up words check: one minute of made-up three-letter words (consonant, short vowel,
// consonant), like the DIBELS nonsense-word part, every two weeks. The grown-up taps any sound read
// wrong, and marks a word read sound by sound but never blended. Scores: correct letter sounds, and
// whole words read right.
export function checkDue(ra, now = Date.now()) {
  const last = ra?.checks?.at(-1);
  if (!last) return { due: true, first: true, next: null };
  const next = last.t + CHECK_EVERY_DAYS * DAY;
  return { due: now >= next, first: false, next };
}

// The words for one check: a seeded shuffle of the made-up CVC words, so each check differs.
export function checkWords(nonsense, seed = Date.now()) {
  const pool = nonsense.filter((w) => w.letters.length === 3 && w.sounds.length === 3 && idx(w.step) >= 0 && idx(w.step) <= idx('2C') && /^[a-z]+$/.test(w.word));
  let s = (Math.floor(seed) % 2147483647) || 7;
  const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
  const out = [...pool];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  for (let i = 1; i < out.length; i++) if (out[i].word[0] === out[i - 1].word[0]) { const k = out.findIndex((w, j) => j > i && w.word[0] !== out[i - 1].word[0]); if (k > 0) [out[i], out[k]] = [out[k], out[i]]; }
  return out.slice(0, 60).map((w) => ({ word: w.word, letters: w.letters }));
}

// marks: [{ wrong: [unit indexes], slow: bool }] per word; last: the last word read. Finishing the
// list early scales the counts to a minute.
export function scoreCheck(words, marks, last, secs = CHECK_SECONDS) {
  let cls = 0, whole = 0, sounds = 0;
  for (let i = 0; i <= Math.min(last, words.length - 1); i++) {
    const m = marks[i] || {}, n = words[i].letters.length, wrong = new Set(m.wrong || []).size;
    sounds += n;
    cls += n - wrong;
    if (!wrong && !m.slow) whole++;
  }
  const scale = secs > 0 && secs < CHECK_SECONDS ? CHECK_SECONDS / secs : 1;
  return { cls: Math.round(cls * scale), whole: Math.round(whole * scale), words: Math.min(last, words.length - 1) + 1, sounds, secs: Math.round(secs) };
}

// ---- Word lists (the educator's review, 2026-12-07: grown-up-scored 10-word lists read aloud). Ten
// real words for the child's step: six with the step's own letter pattern, two from the two steps
// before, and two sight words taught by then, in a seeded shuffle so each list differs. The child reads
// them out loud and the grown-up taps the ones read wrong. Early steps with few words of their own take
// more from the steps before.
export const LIST_WORDS = 10;
export function wordList(bank, sightWords, step, seed = Date.now()) {
  const at = Math.max(0, idx(step));
  let s = (Math.floor(seed) % 2147483647) || 7;
  const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
  const shuffle = (a) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  const real = bank.filter((w) => w.real && !w.name && /^[a-z]+$/.test(w.word));
  const here = shuffle(real.filter((w) => idx(w.step) === at)).map((w) => w.word);
  const before = shuffle(real.filter((w) => idx(w.step) < at && idx(w.step) >= at - 2)).map((w) => w.word);
  const sight = shuffle(sightWords.filter((w) => idx(w.step) <= at && /^[a-z]{2,}$/.test(w.word))).map((w) => w.word);
  const out = [];
  const take = (list, n) => { for (const w of list) { if (n <= 0 || out.length >= LIST_WORDS) break; if (!out.includes(w)) { out.push(w); n--; } } };
  take(here, 6);
  take(before, LIST_WORDS - 2 - out.length);
  take(sight, 2);
  take([...here, ...before, ...sight], LIST_WORDS - out.length); // a short step: fill from the rest
  return shuffle(out);
}
// A list read: the words read right, out of how many, and the ones missed (for the report and practice).
export function scoreList(words, missed) {
  const miss = [...new Set(missed)].filter((i) => i >= 0 && i < words.length).sort((a, b) => a - b);
  return { right: words.length - miss.length, of: words.length, missed: miss.map((i) => words[i]) };
}
