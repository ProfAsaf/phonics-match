// The parents' dashboard (parent.js draws it): each child on one card, with where they are (the
// report's own levels), the last 7 days, what they practised, what is going well, and a few
// suggestions. The suggestions come from simple rules on the child's own answers, school scores and
// settings, most important first, at most MAX_TIPS. No DOM here, so the tests run it on simulated
// children.
import * as E from './engine.js';
import { SUBJECTS, STRANDS, SKILL, strandImportance } from './curriculum.js';
import { expectedNow, status, gradeLabel, gradeName, levelNumber } from './scale.js';
import { readAloudShown } from './readaloud-core.js';
import { speedShown } from './speed.js';
import { FACT_SKILLS } from './facts.js';

const DAY = 86400000;
export const MAX_TIPS = 3, MAX_GOOD = 2;

// The school's reading screener (DIBELS), in plain words, and the area each part informs.
const DIBELS_WORDS = { lnf: 'naming letters', psf: 'hearing the sounds in words', nwf: 'sounding out new words', wrf: 'reading words', orf: 'reading aloud', maze: 'understanding what they read', vocab: 'word meanings', spell: 'spelling' };
const DIBELS_STRAND = { lnf: 'letters', psf: 'pa', nwf: 'phonics', wrf: 'sight', maze: 'comp', vocab: 'vocab', spell: 'spell' };
const READ_TO_ME_HELPS = new Set(['nwf', 'wrf', 'orf']); // what reading a story aloud practises

// Something to do together away from the screen, for an area at a level (the first that fits).
const AT_HOME = {
  count: [[0, 'count things together (stairs, grapes, toy cars), touching each one as you say its number'], [9, 'count on from a number ("start at 47 and keep going"), and count by 2s, 5s and 10s']],
  oa: [[1, 'play make-ten with fingers: "7 fingers up, how many more make 10?"'], [2.5, 'ask quick adding and taking-away facts within 20 in the car or at dinner'], [9, 'ask times-table facts, and little stories like "4 dogs, how many legs?"']],
  nbt: [[2, 'build numbers with coins: dimes are tens, pennies are ones'], [3.5, 'round prices at the store to the nearest 10 or 100'], [9, 'multiply by 10s and 100s out loud: 6 × 40, 3 × 200']],
  nf: [[2.5, 'cut food into equal parts and name them: halves, thirds, fourths'], [9, 'compare pieces of the same pizza: is 2/4 the same as 1/2? Is 1/3 more than 1/4?']],
  md: [[1, 'compare things: which is longer, heavier, taller?'], [2.5, 'read clocks and count coins together'], [9, 'measure a room for its area and perimeter, or work out how long until dinner']],
  geo: [[1, 'spot shapes around the house: circles, squares, triangles'], [9, 'count sides and corners, and look for right angles at home (the corner of a book)']],
  letters: [[9, 'play "I spy something that starts with /m/", and name the letters on signs']],
  pa: [[9, 'clap the sounds in a word (c-a-t has 3), and play rhyming games']],
  phonics: [[1.5, 'read short words together sound by sound (m-a-p, map), on signs and in books'], [9, 'read longer words together in parts (rab-bit, sun-shine)']],
  sight: [[9, 'point out common words (the, said, was) when you read together']],
  vocab: [[9, 'use a new word at dinner and ask what it means, or play opposites']],
  comp: [[2, 'after a story, ask who was in it, what happened, and why'], [9, 'ask what a chapter was mostly about, in one sentence, and how they know']],
  spell: [[9, 'spell a word out loud together, sound by sound, on a walk']],
};
export const atHome = (strand, level) => (AT_HOME[strand] || []).find(([max]) => level <= max)?.[1] || '';
const sentence = (t) => (/[.?!]$/.test(t) ? t : t + '.'); // (some ideas end in a question)

export const levelText = (g) => (g < 0 ? gradeLabel(g) : `${gradeLabel(g)} · ${levelNumber(g)}`);
const sum = (xs, f) => xs.reduce((a, x) => a + (f(x) || 0), 0);
const list = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const noon = (key) => Date.parse(key + 'T12:00:00'); // a 'yyyy-mm-dd' as that day, here
export const monthDay = (t) => new Date(typeof t === 'string' ? noon(t) : t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const weekday = (key) => new Date(noon(key)).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });

// The last n days, today first (calendar days, so a clock change can't skip one).
function lastDays(now, n) {
  const out = [];
  for (let k = 0; k < n; k++) { const d = new Date(now); d.setDate(d.getDate() - k); out.push(E.dayKey(d.getTime())); }
  return out;
}
const answeredIn = (p, s) => sum(Object.values(p.subjects?.[s]?.strands || {}), (x) => x?.n);
const lastPlayed = (p) => Object.keys(p.days || {}).filter((k) => p.days[k]?.q > 0).sort().pop() || null;

// Where a child is in a subject: the report's overall level, against a typical child of the grade now.
// (Only for a subject already started: the engine's helpers make a subject's record if it's missing.)
export function whereIn(p, s, now = Date.now()) {
  const n = answeredIn(p, s);
  if (!n) return { subject: s, started: false };
  const ex = expectedNow(p.grade, new Date(now)), o = E.overallLevel(p, s);
  const placed = E.placementDone(p, s), pp = placed ? null : E.placementProgress(p, s);
  const gs = placed ? E.growthSince(p, s) : null;
  return { subject: s, started: true, n, level: o.mean, label: gradeLabel(o.mean), text: levelText(o.mean), status: status(o.mean, ex), expected: ex, placed, placedAt: p.subjects[s].placedAt || null, check: pp && { n: pp.n, of: pp.max }, growth: gs?.overall ?? null, rounds: p.subjects[s].rounds || 0 };
}

// The school's reading screener parts that were below, unless the game's own answers now have that
// area on track (8 answers or more). An old screening (over 200 days) says little about now.
export function schoolFlags(p, now = Date.now()) {
  const d = p.school?.dibels;
  if (!d) return null;
  const t = d.date ? noon(d.date) : NaN;
  if (Number.isFinite(t) && now - t > 200 * DAY) return null;
  const ex = expectedNow(p.grade, new Date(now)), started = answeredIn(p, 'reading') > 0, flags = [];
  for (const [m, words] of Object.entries(DIBELS_WORDS)) {
    if (d[m] !== 'below' && d[m] !== 'wellbelow') continue;
    const strand = DIBELS_STRAND[m] || null;
    const i = strand && started ? E.strandInfo(p, strand) : null;
    const st = i && i.n >= 8 ? status(i.mean, ex) : null;
    flags.push({ m, words, level: d[m], strand, onTrack: !!st && (st.key === 'on' || st.key === 'above') });
  }
  return flags.length ? { date: d.date || null, flags } : null;
}

// The last 7 days, from the daily totals (minutes are time on questions).
export function weekOf(p, now = Date.now()) {
  const days = lastDays(now, 7).map((k) => p.days?.[k] || {});
  const q = sum(days, (d) => d.q), ok = sum(days, (d) => d.ok), games = {};
  for (const d of days) for (const [id, n] of Object.entries(d.g || {})) games[id] = (games[id] || 0) + n;
  return { q, ok, pct: q ? ok / q : null, min: Math.round(sum(days, (d) => d.ms) / 60000), days: days.filter((d) => d.q > 0).length, games, rounds: { math: sum(days, (d) => d.math), reading: sum(days, (d) => d.reading) }, readToMe: days.filter((d) => d.ra).length };
}

// Answers since each subject's level check (the check's own questions come from every area, so they
// don't say what a child is working on), in the last `days` days of the kept log (the last 400).
// Not the answers that don't count (v41: no sound, or a play session a grown-up left out).
export function practiceLog(p, now = Date.now(), days = 14) {
  const since = now - days * DAY, from = {};
  for (const s of Object.keys(SUBJECTS)) { const sub = p.subjects?.[s]; from[s] = sub?.placed ? (sub.placedAt || 0) : Infinity; }
  return (p.log || []).filter((l) => { const s = STRANDS[SKILL[l.s]?.strand]?.subject; return s && l.t >= since && l.t >= from[s] && !l.ns && !E.isLeftOut(p, l); });
}
export function workingOn(log) {
  const by = {};
  for (const l of log) {
    const r = (by[l.s] ||= { id: l.s, name: SKILL[l.s].name, subject: STRANDS[SKILL[l.s].strand].subject, n: 0, ok: 0, last: 0 });
    r.n++; if (l.ok) r.ok++;
    r.last = Math.max(r.last, l.t);
  }
  return Object.values(by).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
}

// Games left after a question or two, again and again (in the last two weeks), and a game that held.
export function quickQuits(p, now = Date.now()) {
  const len = E.roundLength(p, p.settings), recent = Object.entries(p.games || {}).filter(([, g]) => g.rounds && g.last >= now - 14 * DAY);
  const quits = recent.filter(([, g]) => g.rounds >= 2 && g.q / g.rounds < Math.min(3, len / 3)).map(([id, g]) => ({ id, rounds: g.rounds, per: g.q / g.rounds })).sort((a, b) => b.rounds - a.rounds);
  const held = recent.filter(([id, g]) => !quits.some((x) => x.id === id) && g.q / g.rounds >= len * 0.6).sort((a, b) => b[1].q / b[1].rounds - a[1].q / a[1].rounds)[0];
  return { quits, held: held ? { id: held[0], per: held[1].q / held[1].rounds } : null };
}

// Consecutive days with play, ending today (or yesterday, if today has none yet).
function streakOf(p, now) {
  const keys = lastDays(now, 60);
  let k = p.days?.[keys[0]]?.q > 0 ? 0 : 1, n = 0;
  while (k < keys.length && p.days?.[keys[k]]?.q > 0) { n++; k++; }
  return n;
}

// One child's card. names: game ids to names, for the suggestions.
export function digest(p, { now = Date.now(), gameName = (id) => id } = {}) {
  const nm = p.name, ex = expectedNow(p.grade, new Date(now));
  const W = { math: whereIn(p, 'math', now), reading: whereIn(p, 'reading', now) };
  const week = weekOf(p, now), last = lastPlayed(p), working = workingOn(practiceLog(p, now, 14));
  const tips = [], good = [];
  const tip = (pri, icon, text, key) => { if (!tips.some((x) => x.key === key)) tips.push({ pri, icon, text, key }); };
  const card = { id: p.id, name: nm, grade: p.grade, where: W, week, working, lastPlayed: last, tips, good };
  if (!last) {
    tip(100, '👋', `${nm} hasn't played yet. The first rounds in each subject are a short level check that finds where ${nm} is.`, 'new');
    return card;
  }
  const subj = (s) => SUBJECTS[s].name, low = (s) => subj(s).toLowerCase(), other = (s) => (s === 'math' ? 'reading' : 'math');
  const mode = p.settings?.subjectMode || 'choice';

  // a subject not started, because the child picks the other one every time
  for (const s of ['math', 'reading']) {
    if (W[s].started || !W[other(s)].started || mode !== 'choice') continue;
    const n = W[other(s)].rounds;
    tip(90, SUBJECTS[s].icon, `${nm} has picked ${subj(other(s))} every time so far (${plural(n, 'round')}), so ${low(s)} hasn't started. Next time, ask for ${subj(s)}, or set “Math or reading” to “Take turns” in Edit player.`, 'start');
  }
  // both started, but one gets almost all the rounds (two weeks)
  if (mode === 'choice' && W.math.started && W.reading.started) {
    const r = { math: 0, reading: 0 };
    for (const k of lastDays(now, 14)) { r.math += p.days?.[k]?.math || 0; r.reading += p.days?.[k]?.reading || 0; }
    const tot = r.math + r.reading;
    for (const s of ['math', 'reading']) {
      if (tot < 5 || r[s] / tot > 0.2) continue;
      tip(W[s].status.key === 'above' ? 25 : 55, SUBJECTS[s].icon, `Mostly ${low(other(s))} lately: ${r[other(s)]} of ${tot} rounds in two weeks. A ${low(s)} round now and then keeps it growing too (or “Take turns” in Edit player).`, 'balance');
    }
  }
  // the school's reading screener
  const sch = schoolFlags(p, now);
  if (sch) {
    const open = sch.flags.filter((f) => !f.onTrack), fixed = sch.flags.filter((f) => f.onTrack);
    if (open.length) {
      const well = open.filter((f) => f.level === 'wellbelow'), below = open.filter((f) => f.level === 'below');
      const parts = [well.length && `${list(well.map((f) => f.words))} (well below)`, below.length && `${list(below.map((f) => f.words))} (below)`].filter(Boolean).join('; ');
      const ra = readAloudShown(p) && open.some((f) => READ_TO_ME_HELPS.has(f.m));
      tip(well.length ? 85 : 70, '🏫', `The school's reading check${sch.date ? ` (${monthDay(sch.date)})` : ''} flagged ${parts}. The game gives more time to areas where a child is behind${ra ? ', and Read to me practises sounding out and reading aloud directly' : ''}.`, 'school');
    }
    if (fixed.length) good.push({ pri: 60, icon: '🏫', text: `The school flagged ${list(fixed.map((f) => f.words))}${sch.date ? ` (${monthDay(sch.date)})` : ''}; ${nm}'s answers here now have ${fixed.length === 1 ? 'it' : 'them'} on track.` });
  }
  // Read to me: a story read aloud to a grown-up (kindergarten to 2nd grade, unless set)
  const flaggedReading = !!sch?.flags.some((f) => !f.onTrack && READ_TO_ME_HELPS.has(f.m));
  if (readAloudShown(p)) {
    if (!week.readToMe) tip(flaggedReading ? 75 : 60, '👂', `Read to me with ${nm}: about 10 minutes, 3 or 4 days a week. ${nm} reads a short story to you three times while you tap any word they miss. Start it from the “Read to me” tile, or say yes when the game asks for a grown-up.`, 'ra');
  } else if (sch?.flags.some((f) => f.m === 'orf' && !f.onTrack) && p.grade <= 3) {
    tip(50, '👂', `Read to me is off for ${nm}. Turned on in Edit player, it gives short stories to read aloud to you: practice for the reading aloud the school flagged.`, 'ra');
  }
  // the area most behind a typical child of the grade (or, for a child ahead, well behind the rest)
  let weak = null;
  for (const s of ['math', 'reading']) {
    if (!W[s].started || !W[s].placed) continue;
    for (const id of SUBJECTS[s].strands) {
      const i = E.strandInfo(p, id);
      if (i.state !== 'level' || i.n < 5 || i.sd > 0.45) continue; // a few answers say too little
      const behind = ex - i.mean, rel = W[s].level - i.mean, imp = strandImportance(id, p.grade);
      const score = behind >= 0.25 ? 10 + behind * imp : rel >= 0.4 ? rel * imp : 0;
      if (score > (weak?.score || 0)) weak = { id, s, i, behind, score };
    }
  }
  if (weak) {
    const st = STRANDS[weak.id], home = atHome(weak.id, weak.i.mean);
    tip(weak.behind >= 0.25 ? 65 : 35, '🎯', weak.behind >= 0.25
      ? `${st.name} is the area to grow: ${levelText(weak.i.mean)}, while a typical ${gradeName(p.grade)} student is at ${gradeLabel(ex)}.${home ? ` At home: ${sentence(home)}` : ''}`
      : `${st.name} is ${nm}'s lowest area (${gradeLabel(weak.i.mean)}; the rest of ${low(weak.s)} is around ${gradeLabel(W[weak.s].level)}).${home ? ` At home: ${sentence(home)}` : ''}`, 'weak');
  }
  // a hard week (practice only: level checks are meant to be hard), or a very sure one
  const week7 = practiceLog(p, now, 7);
  for (const s of ['math', 'reading']) {
    const xs = week7.filter((l) => STRANDS[SKILL[l.s].strand].subject === s);
    if (xs.length < 15) continue;
    const pct = xs.filter((l) => l.ok).length / xs.length;
    if (pct < 0.6) tip(58, '🧗', `${subj(s)} has been hard this week: ${Math.round(pct * 100)}% right on the first try (the game aims for about 3 in 4). It eases off after misses, and sitting together for a round helps.`, 'hard-' + s);
    else if (pct >= 0.85 && xs.length >= 20) good.push({ pri: 40, icon: '✅', text: `${Math.round(pct * 100)}% right on the first try in ${low(s)} this week.` });
  }
  // one skill missed again and again (practice, two weeks, still coming up this week)
  const stuck = working.filter((w) => w.n >= 8 && w.ok / w.n <= 0.4 && w.last >= now - 7 * DAY).sort((a, b) => a.ok / a.n - b.ok / b.n || b.n - a.n)[0];
  if (stuck) tip(57, '🧩', `${stuck.name} has been hard for ${nm}: ${stuck.ok} of ${stuck.n} right in two weeks. Try a few together${p.settings?.teach !== 'off' ? ' (after two misses in a row, the game also shows a worked example)' : ''}.`, 'stuck');
  // a game left after a question or two, again and again
  const qq = quickQuits(p, now);
  if (qq.quits.length) {
    const g = qq.quits[0], per = Math.max(1, Math.round(g.per));
    tip(45, '🚪', `${nm} left ${gameName(g.id)} after about ${plural(per, 'question')} each time (${g.rounds} times)${qq.held ? `, but stayed with ${gameName(qq.held.id)} for about ${Math.round(qq.held.per)} a round` : ''}. Watching one round together may show what gets in the way.`, 'quit');
  }
  // days without play
  const today = new Date(now); today.setHours(12, 0, 0, 0);
  const since = Math.round((today.getTime() - noon(last)) / DAY);
  if (since >= 4) tip(62, '📅', `No games since ${weekday(last)} (${since} days). Short visits on most days work best: 10 to 15 minutes.`, 'days');
  else if (week.days <= 2 && now - (p.created || now) >= 7 * DAY) tip(40, '📅', `Played on ${plural(week.days, 'day')} this week. 10 to 15 minutes on most days helps more than one long sitting.`, 'days');
  // "Not sure" a lot (practice only: the level check asks for it)
  if (week7.length >= 15) {
    const dk = week7.filter((l) => l.dk).length / week7.length;
    if (dk >= 0.2) tip(30, '🤔', `${nm} tapped “Not sure” on ${Math.round(dk * 100)}% of questions this week. That's allowed (the game then shows the answer), but “have a guess first” helps ${nm} try.`, 'dk');
  }
  // facts right but slow (2nd grade up, when the speed round is on)
  if (p.grade >= 2 && speedShown(p)) {
    const ms = practiceLog(p, now, 14).filter((l) => FACT_SKILLS.has(l.s) && l.ok && !l.dk).map((l) => l.ms).sort((a, b) => a - b);
    const med = ms.length >= 10 ? ms[Math.floor(ms.length / 2)] : 0;
    if (med >= 9000) tip(38, '⚡', `Math facts are mostly right but slow: about ${Math.round(med / 1000)} seconds each. A one-minute Speed round now and then (its tile is on ${nm}'s home screen) builds speed.`, 'speed');
  }
  // real books, for the younger ones
  if (p.grade <= 2 && !(p.books || []).some((b) => b.t >= now - 14 * DAY)) tip(20, '📚', `Reading a real book together counts too: afterwards, tap “We read a book” on ${nm}'s home screen.`, 'book');
  // when there's room: something for home in the area that matters most at the grade (curriculum.js)
  const big = Object.keys(STRANDS).filter((id) => id !== weak?.id && !(answeredIn(p, STRANDS[id].subject) && E.strandInfo(p, id).state === 'mastered'))
    .sort((a, b) => strandImportance(b, p.grade) - strandImportance(a, p.grade))[0];
  if (big) {
    const s = STRANDS[big].subject, lv = answeredIn(p, s) ? E.strandInfo(p, big).mean : ex;
    tip(18, '🏠', `For home: ${sentence(atHome(big, lv))} ${STRANDS[big].name} is a big part of ${gradeName(p.grade)} ${low(s)}.`, 'home');
  }

  // going well
  for (const s of ['math', 'reading']) {
    const w = W[s];
    if (!w.started || !w.placed) continue;
    if (w.growth != null && w.growth >= 0.1 && w.level >= 0) good.push({ pri: 70, icon: '📈', text: `${subj(s)} is up ${Math.round(w.growth * 100)} points since the level check${w.placedAt ? ` (${monthDay(w.placedAt)})` : ''}.` });
    if (w.status.key === 'above') good.push({ pri: 50, icon: '🌟', text: `${subj(s)} is above grade level: ${w.label}, while a typical ${gradeName(p.grade)} student is at ${gradeLabel(ex)}.` });
    if (w.placedAt && w.placedAt >= now - 7 * DAY) good.push({ pri: 45, icon: '✔️', text: `Finished the ${low(s)} level check.` });
  }
  const learned = Object.values(p.mastered || {}).filter((m) => !m.k && !m.f && m.t >= now - 7 * DAY).sort((a, b) => b.t - a.t);
  if (learned.length) good.push({ pri: 65, icon: '🧠', text: `Learned this week: ${learned.slice(0, 3).map((m) => m.n).join(' · ')}${learned.length > 3 ? ` (and ${learned.length - 3} more)` : ''}.` }); // (dots: skill names can have "and" in them)
  const streak = streakOf(p, now);
  if (streak >= 3) good.push({ pri: 35, icon: '🔥', text: `${streak} days in a row.` });

  tips.sort((a, b) => b.pri - a.pri).splice(MAX_TIPS);
  good.sort((a, b) => b.pri - a.pri).splice(MAX_GOOD);
  return card;
}
