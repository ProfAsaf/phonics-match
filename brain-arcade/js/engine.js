// The adaptive engine: starting levels (from grade and school scores), the placement check,
// choosing each next question, scoring answers, and the numbers the parent report shows.
import { SUBJECTS, STRANDS, SKILL, skillsOf, strandImportance, skillWeight } from './curriculum.js';
import { milestonesFor } from './gen/reading.js';
import * as M from './model.js';
import { expectedNow, schoolYearFraction } from './scale.js';
import { shuffle, weighted, normal, pick, seeded } from './rng.js';
import { learn, recordMastery, factsOf } from './growth.js';
import { typingFor, asDigits } from './typing.js';
import { noteMiss, noteReview, takeReview, fromSnapshot } from './review.js';
import { FACT_SKILLS, chooseFact, isCurrent } from './facts.js';
import { POOLED, fromPool } from './pools.js';
import { dress } from './gen/dressup.js';

const DAY = 86400000;
const STATUS_OFFSET = { above: 0.5, at: 0.1, below: -0.4, wellbelow: -0.9 };
const hasSchool = (player, subject) => (subject === 'math' ? Object.entries(player.school?.ixl || {}).some(([k, v]) => k !== 'date' && Number.isFinite(v))
  : subject === 'reading' ? Object.keys(player.school?.dibels || {}).some((k) => !['date', 'grade'].includes(k)) : false);
export const PLACEMENT_MAX = (player, subject) => (player.grade < 0 ? 14 : player.grade === 0 ? 20 : hasSchool(player, subject) ? 20 : 30);
export const roundLength = (player, settings) => settings?.roundLength || (player.grade <= 0 ? 8 : 10);
export const dayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dayNum = (t = Date.now()) => Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / DAY);

// ---------------------------------------------------------------- starting levels
function monthsSince(dateStr, now) {
  if (!dateStr) return 0;
  const t = Date.parse(dateStr);
  return Number.isFinite(t) ? Math.max(0, Math.min(12, (now - t) / (30.4 * DAY))) : 0;
}
export function schoolPrior(player, strandId, now = Date.now()) {
  const st = STRANDS[strandId];
  const sc = player.school || {};
  if (st.subject === 'math' && sc.ixl) {
    const own = st.ixl ? sc.ixl[st.ixl] : null;
    const lvl = Number.isFinite(own) ? own : sc.ixl.overall;
    if (!Number.isFinite(lvl)) return null;
    return { mean: lvl / 100 + monthsSince(sc.ixl.date, now) * 0.08, sd: Number.isFinite(own) ? 0.4 : 0.6 };
  }
  if (st.subject === 'reading' && sc.dibels) {
    const d = sc.dibels;
    let status = st.dibels ? d[st.dibels] : null, sd = 0.5;
    if (!status && strandId === 'comp' && d.orf) { status = d.orf; sd = 0.7; }
    if (!status || !(status in STATUS_OFFSET)) return null;
    const grade = Number.isFinite(d.grade) ? d.grade : player.grade;
    const at = Date.parse(d.date) || now;
    const expAt = grade + schoolYearFraction(new Date(at));
    return { mean: expAt + STATUS_OFFSET[status] + monthsSince(d.date, now) * 0.08, sd };
  }
  return null;
}
export function priorFor(player, strandId, now = Date.now()) {
  return schoolPrior(player, strandId, now) || { mean: expectedNow(player.grade, new Date(now)), sd: player.grade < 0 ? 0.75 : 1.15, generic: true };
}

export function ensureSubject(player, subject, now = Date.now()) {
  player.subjects ||= {};
  const sub = (player.subjects[subject] ||= { placed: false, rounds: 0, placement: { n: 0, strands: {} }, strands: {} });
  for (const id of SUBJECTS[subject].strands) {
    if (!sub.strands[id]) {
      const p = priorFor(player, id, now);
      sub.strands[id] = { lp: M.pack(M.prior(p.mean, p.sd)), n: 0, last: now, generic: !!p.generic };
    }
  }
  return sub;
}
// Re-seed priors after school scores change, for strands with no answers yet.
export function reseed(player, now = Date.now()) {
  for (const subject of Object.keys(SUBJECTS)) {
    const sub = ensureSubject(player, subject, now);
    for (const id of SUBJECTS[subject].strands) {
      if (sub.strands[id].n === 0) {
        const p = priorFor(player, id, now);
        sub.strands[id] = { lp: M.pack(M.prior(p.mean, p.sd)), n: 0, last: now, generic: !!p.generic };
      }
    }
  }
}

const st8 = (player, strandId) => player.subjects[STRANDS[strandId].subject].strands[strandId];
const lpOf = (ss) => M.unpack(ss.lp) || M.prior(1, 1);

export function strandInfo(player, strandId) {
  const st = STRANDS[strandId];
  ensureSubject(player, st.subject);
  const ss = st8(player, strandId);
  const lp = lpOf(ss);
  const s = M.summarize(lp);
  const pAbove = M.probAbove(lp, st.hi);
  const pBelow = 1 - M.probAbove(lp, st.lo);
  const pIn = M.probBetween(lp, st.lo - 0.3, st.hi + 0.2);
  let state = 'level';
  if (pAbove > 0.8) state = 'mastered';
  else if (pBelow > 0.8) state = 'notyet';
  else if (ss.n < 3 && s.sd > 0.45) state = 'measuring';
  return { id: strandId, ...s, n: ss.n, pAbove, pBelow, pIn, state, last: ss.last, generic: ss.generic && ss.n === 0 };
}

// IXL-style overall level: precision-weighted mean of the strands the child is working inside.
export function overallLevel(player, subject) {
  const infos = SUBJECTS[subject].strands.map((id) => strandInfo(player, id));
  const active = infos.filter((i) => i.state === 'level' || i.state === 'measuring');
  const use = active.length ? active : infos;
  let w = 0, s = 0, v = 0;
  for (const i of use) { const wi = 1 / (i.sd * i.sd + 0.04); w += wi; s += wi * i.mean; }
  const mean = s / w;
  for (const i of use) v += (1 / (i.sd * i.sd + 0.04)) * ((i.mean - mean) ** 2 + i.sd * i.sd);
  return { mean, sd: Math.sqrt(v / w) / Math.sqrt(Math.max(1, use.length / 2)), n: infos.reduce((a, i) => a + i.n, 0) };
}

// Is the child a fluent reader yet? (Used to decide when to read questions aloud.)
export function readingLevel(player) {
  ensureSubject(player, 'reading');
  const p = strandInfo(player, 'phonics'), s = strandInfo(player, 'sight');
  return Math.min(p.mean, s.mean);
}

// Is a question read aloud without a tap? A listening question always; otherwise as the child's
// setting says, and in "auto" when the child reads below the question's own level (its
// autoSayLevel, 2.0 unless it says, and never past 3rd grade).
export function autoSay(item, player) {
  if (item.listen) return true;
  const mode = player.settings?.readAloud || 'auto';
  if (mode === 'tap') return false;
  if (mode === 'always') return true;
  const lvl = readingLevel(player);
  if (item.readingTest) return lvl < 1.0; // only the instruction, for early readers
  return lvl < Math.min(item.autoSayLevel ?? 2.0, 3.0);
}

// ---------------------------------------------------------------- placement
function strandPlacementDone(player, strandId) {
  const sub = player.subjects[STRANDS[strandId].subject];
  const k = sub.placement.strands[strandId] || 0;
  const i = strandInfo(player, strandId);
  if (i.pIn < 0.25 && k === 0) return true; // far outside this child's range
  if (k >= 8 || (k >= 6 && i.sd < 0.5)) return true;
  if (k >= 3 && i.sd < 0.32) return true;
  if (k >= 2 && (i.pAbove > 0.9 || i.pBelow > 0.9)) return true;
  return false;
}
export function placementDone(player, subject) {
  const sub = ensureSubject(player, subject);
  if (sub.placed) return true;
  if (sub.placement.n >= PLACEMENT_MAX(player, subject)) return true;
  return SUBJECTS[subject].strands.every((id) => strandPlacementDone(player, id));
}
// "Math or reading?" (v40): the subject the card lights up for the child. One whose level check isn't
// done while the other's is comes first. With both checked, the one further behind (the lower level:
// both are on the grade scale) gets about two rounds in three over the last week; within a quarter of a
// grade of each other they take turns. null: nothing to suggest yet (a child who hasn't started either).
export const EVEN_LEVELS = 0.25;
export function pickSubject({ checked, started, level, week, last }) {
  const other = (s) => (s === 'math' ? 'reading' : 'math');
  if (checked.math !== checked.reading) return checked.math ? 'reading' : 'math';
  if (!checked.math) return started.math === started.reading ? null : started.math ? 'math' : 'reading';
  if (Math.abs(level.math - level.reading) <= EVEN_LEVELS) {
    if (week.math !== week.reading) return week.math < week.reading ? 'math' : 'reading';
    return last ? other(last) : 'reading';
  }
  const low = level.math < level.reading ? 'math' : 'reading';
  return week[low] < (2 / 3) * (week.math + week.reading + 1) ? low : other(low);
}
export function suggestSubject(player, now = Date.now()) {
  const checked = {}, started = {}, level = {}, week = { math: 0, reading: 0 };
  for (const s of ['math', 'reading']) {
    const sub = player.subjects?.[s]; // (not made here: a subject the child never opened stays unmade)
    checked[s] = !!sub && placementDone(player, s);
    started[s] = !!sub && (sub.placement?.n || 0) > 0;
    level[s] = checked[s] ? overallLevel(player, s).mean : 0;
  }
  for (let k = 0; k < 7; k++) { const d = player.days?.[dayKey(now - k * DAY)]; if (d) { week.math += d.math || 0; week.reading += d.reading || 0; } }
  return pickSubject({ checked, started, level, week, last: player.lastSubject });
}
export function placementProgress(player, subject) {
  const sub = ensureSubject(player, subject);
  return { n: sub.placement.n, max: PLACEMENT_MAX(player, subject) };
}
// The level check comes in rounds of 10: 3 rounds from 1st grade up, 2 for Pre-K and K.
export function placementRounds(player, subject) {
  const { n, max } = placementProgress(player, subject);
  const of = Math.ceil(max / 10);
  return { done: Math.min(of, Math.floor(n / 10)), of };
}

// Before a strand's first placement question, borrow what the other strands already show.
function borrowPrior(player, subject, strandId) {
  const ss = st8(player, strandId);
  if (ss.n > 0 || !ss.generic) return;
  const measured = SUBJECTS[subject].strands.filter((id) => id !== strandId && st8(player, id).n >= 3).map((id) => strandInfo(player, id));
  if (!measured.length) return;
  const mean = measured.reduce((a, i) => a + i.mean, 0) / measured.length;
  ss.lp = M.pack(M.prior(mean, 0.75));
  ss.generic = false;
}

// ---------------------------------------------------------------- sessions
// clothes: the round is for a game about clothes, so some math is told about capes and crowns (gen/dressup.js); a level check never is.
export function newSession(player, subject, { rng = Math.random, settings = {}, now = Date.now(), placement = null, clothes = false } = {}) {
  const sub = ensureSubject(player, subject, now);
  if (!player.mastered) seedMastered(player, now);
  // Learning (and forgetting) since the last visit: blur each strand a little.
  for (const id of SUBJECTS[subject].strands) {
    const ss = sub.strands[id];
    const days = Math.max(0, (now - (ss.last || now)) / DAY);
    if (days > 0.5) { const lp = lpOf(ss); M.drift(lp, 0.035 * Math.sqrt(days)); ss.lp = M.pack(lp); ss.last = now; }
  }
  const isPlacement = placement ?? !placementDone(player, subject);
  return {
    player, subject, rng, settings, placement: isPlacement, clothes: clothes && !isPlacement, started: now,
    length: isPlacement ? Math.min(10, Math.max(4, PLACEMENT_MAX(player, subject) - sub.placement.n)) : roundLength(player, settings),
    i: 0, queue: [], keys: new Set(), factIds: new Set(), closed: new Set(), results: [], strandsUsed: [], skillsUsed: {}, stars: 0,
  };
}

// Placement measures strands two at a time, core strands first, so later strands can start
// from what the earlier ones showed.
const PLACEMENT_ORDER = {
  math: { young: ['count', 'geo', 'md', 'oa', 'nbt', 'nf'], older: ['oa', 'nbt', 'md', 'geo', 'nf', 'count'] },
  reading: { young: ['letters', 'pa', 'vocab', 'comp', 'phonics', 'sight', 'spell'], older: ['phonics', 'comp', 'sight', 'vocab', 'spell', 'pa', 'letters'] },
};
function chooseStrand(sess) {
  const { player, subject, rng } = sess;
  const ids = SUBJECTS[subject].strands;
  if (sess.placement) {
    const order = PLACEMENT_ORDER[subject][player.grade <= 0 ? 'young' : 'older'];
    const open = order.filter((id) => !strandPlacementDone(player, id));
    if (open.length) {
      const k = (id) => player.subjects[subject].placement.strands[id] || 0;
      const early = open.filter((id) => k(id) < 3);
      const pool = (early.length ? early : [...open].sort((a, b) => strandInfo(player, b).sd - strandInfo(player, a).sd)).slice(0, 2);
      const last = sess.strandsUsed[sess.strandsUsed.length - 1];
      return pool.length > 1 && pool[0] === last ? pool[1] : pool[0];
    }
  }
  const focus = sess.settings.focus?.[player.id] || {};
  const recent = sess.strandsUsed.slice(-2);
  const expected = expectedNow(player.grade, new Date(sess.started)); // the session's clock, not the machine's (so a simulated week stays the same week)
  const cands = ids.map((id) => {
    const i = strandInfo(player, id);
    let w = i.pIn * (1 + 1.5 * Math.min(i.sd, 1));
    // time by importance: what matters most at the child's grade, and more where they are behind
    const imp = strandImportance(id, player.grade);
    w *= imp * Math.max(0.7, Math.min(1.8, 1 + 0.6 * (expected - i.mean)));
    if (i.state === 'mastered') w = 0.04;
    // not started yet (the level is below the strand's easiest skills): a strand that matters at this
    // grade keeps coming at its easiest, since that is what the child needs (and the estimate can be off)
    if (i.state === 'notyet') w = imp >= 1.2 && i.pIn > 0.1 ? 0.4 * imp : i.pIn > 0.25 ? 0.05 : 0;
    if (focus[id]) w *= 2.5;
    if (recent[1] === id) w *= 0.15; else if (recent[0] === id) w *= 0.5;
    if (sess.started - (i.last || 0) > 3 * DAY) w *= 1.3;
    // nothing to ask here at this grade or level (a 3rd grader's sight words are all hear-and-tap)
    if (sess.closed.has(id) || !skillsOf(id).some((s) => skillWeight(s, player.grade) > 0)) w = 0;
    return { id, w };
  });
  return weighted(rng, cands).id;
}

// Rated behind but getting it right (v41): in a strand where a child is rated over half a grade
// below where their grade puts them, each answer after 3 right in a row loosens the estimate
// (blurs it by STREAK_SD) before it counts, so right answers move it up quickly instead of a couple
// of points each. The questions stay at the usual aim (mostly answered right). A level that started
// too low (a level check done tired, or stories never heard, 2026-12-10) used
// to keep a child on Pre-K stories for days; one miss and it is back to the usual pace. In a
// simulation (test/stretch.test.mjs) a 1st grader rated early Pre-K but really at the end of K is
// most of the way back after 16 rounds (0.66 of 1.0; v40: 0.09); a child rated right is hardly
// affected (only when their estimate dips below the bar). Only an estimate still sure of itself
// (sd under STREAK_CAP) is loosened: a child really behind gets 3 right in a row half the time at the
// usual aim, and without the cap their level stayed unsure for good (sd near 0.5 instead of 0.3), so
// the dashboard stopped naming it as the area to grow and skills weren't marked learned.
export const STREAK_SD = 0.25, STREAK_CAP = 0.4;
export function onStreak(player, strandId, now = Date.now()) {
  if (strandInfo(player, strandId).mean > expectedNow(player.grade, new Date(now)) - 0.5) return false;
  const ids = new Set(skillsOf(strandId).map((s) => s.id));
  const last = (player.log || []).filter((e) => ids.has(e.s) && countsForLevel(player, e)).slice(-3); // (a second chance in the round says nothing new)
  return last.length === 3 && last.every((e) => e.ok && !e.dk);
}

// v41: answers that don't count for the levels. Answering needs the question heard when it is a story
// read aloud, a word said but not shown (find the word you hear, spell the word you hear), letter
// sounds played (Blend it), or anything asked of a Pre-K child (who can't read it). When none of it
// could be heard (the voice failed and 🔊 didn't bring it back: play.js), the answer is kept but
// marked (ns) and doesn't count. And a grown-up can leave a whole play session out (the report's
// Activity tab): its times are kept in player.skip, [{ t: when, from, to, sub }], and leaveOut()
// works the levels out again without it.
const HEARD = /\.heard$|^spell\.(build|write)$/;
export function needsSound(item, player) {
  return item.passage?.mode === 'listen' || !!item.playSounds || HEARD.test(item.skill || '') || (player?.grade ?? 0) < 0;
}
export const subjectOfSkill = (skillId) => STRANDS[SKILL[skillId]?.strand]?.subject || null;
export const isLeftOut = (player, e) => (player.skip || []).some((w) => e.t >= w.from && e.t <= w.to && (!w.sub || w.sub === subjectOfSkill(e.s)));
export const countsForLevel = (player, e) => e.ag !== 'r' && !e.ns && !isLeftOut(player, e);
export const LOG_MAX = 400; // answers kept in player.log (200 before v41): about a week of play, so a session can be left out later

// The play sessions in the answer log, newest first: one subject's answers with no break longer than
// 10 minutes. { from, to, sub, n, ok, out: left out, can: can be left out (or counted again) }
export function playSessions(player, max = 14) {
  const list = [];
  let cur = null;
  for (const e of player.log || []) {
    const sub = subjectOfSkill(e.s);
    if (!sub) continue;
    if (!cur || cur.sub !== sub || e.t - cur.to > 10 * 60000) list.push((cur = { from: e.t, to: e.t, sub, n: 0, ok: 0, out: true }));
    cur.to = e.t;
    if (e.ag === 'r') continue;
    cur.n++; cur.ok += e.ok ? 1 : 0;
    if (!isLeftOut(player, e)) cur.out = false;
  }
  return list.reverse().slice(0, max).map((x) => ({ ...x, can: !!recountPlan(player, x.sub, x.from, x.to) }));
}

// Leave a play session out of the levels (out = true), or count it again (false). Returns whether it
// could: the levels are worked out again from the answers in the log, so it has to reach back far
// enough (recountPlan).
export function leaveOut(player, { sub, from, to }, out = true, now = Date.now()) {
  const plan = recountPlan(player, sub, from, to);
  if (!plan) return false;
  const before = player.skip || [];
  const after = out
    ? [...before, { t: now, from, to, sub }]
    : before.filter((w) => !(w.sub === sub && w.from <= to && w.to >= from)); // (a window it overlaps, on another device's say-so too)
  if (out === before.some((w) => w.sub === sub && w.from <= from && w.to >= to)) return true; // already so
  recount(player, sub, plan, before, after, now);
  player.skip = after;
  return true;
}

// Which strands a change between from and to touches, and where each starts again: the last day it
// was played before (its point in the history, [day, mean, sd, n]; n since v41) or, with none, its
// starting level. null when the log no longer has every answer since then.
function recountPlan(player, sub, from, to) {
  const log = player.log || [];
  if (!log.length) return null;
  const d0 = dayNum(from);
  const strands = [...new Set(log.filter((e) => e.t >= from && e.t <= to && subjectOfSkill(e.s) === sub).map((e) => SKILL[e.s].strand))];
  if (!strands.length) return null;
  const cut = log.length >= 199; // (a log this long may have lost its oldest answers: 200 were kept before v41)
  const plan = [];
  for (const id of strands) {
    const ss = player.subjects?.[sub]?.strands?.[id];
    if (!ss) return null;
    const pt = [...(player.history?.[id] || [])].reverse().find((h) => h[0] < d0) || null;
    const mine = log.filter((e) => SKILL[e.s]?.strand === id && (!pt || dayNum(e.t) > pt[0]));
    // every answer since the start point is still here: the log reaches back into that day (or, with no
    // start point, the strand's answers here add up to all it ever had)
    if (cut) {
      const counted = mine.filter((e) => countsForLevel(player, e)).length;
      const ok = pt ? (Number.isFinite(pt[3]) ? counted === ss.n - pt[3] : dayNum(log[0].t) <= pt[0]) : counted === ss.n;
      if (!ok) return null;
    }
    plan.push({ id, pt, entries: mine });
  }
  return plan;
}

// A guess's chance (c) and how sharply a question tells levels apart (a), for answers logged before
// v41 kept them: from a question of that skill made up now.
const ASKED = new Map();
function askedLike(skillId, b) {
  if (!ASKED.has(skillId)) {
    let c = SKILL[skillId]?.typed ? 0.02 : 0.25, a = M.DEFAULT_A;
    try {
      const it = SKILL[skillId].gen(b, seeded(7), { recent: new Set(), player: { grade: 1, subjects: {}, skills: {}, log: [] }, fact: null, level: b });
      if (it) { c = it.c ?? (it.kind === 'spell' || !it.options ? 0.02 : 1 / it.options.length); a = it.a ?? M.DEFAULT_A; }
    } catch { /* keep the guess */ }
    ASKED.set(skillId, { c, a });
  }
  return ASKED.get(skillId);
}

// Work the strands in plan out again with the answers that count under `after` instead of `before`,
// the way answer() and newSession() did: a blur for each day away, a small one before each answer (a
// bigger one on a streak), then the answer. The history's points from then on are redone, the
// strand's count of answers corrected, and where the level check left it, if the check was in that
// time (a check left out entirely: where the first day counted afterwards left it). A strand with no
// day before and no school score starts, as in the level check (borrowPrior), near the child's other
// areas: from the grade alone (sd 1.15) a few easy questions answered right left it far too high.
function recount(player, sub, plan, before, after, now) {
  const slip = player.grade < 1 ? 0.08 : 0.05;
  const sb = player.subjects[sub];
  const dayEnd = (d) => (d + 1) * DAY + new Date(d * DAY).getTimezoneOffset() * 60000 - 1;
  const startOf = ({ id, pt, entries }) => pt ? { mean: pt[1] / 100, sd: Math.max(0.05, pt[2] / 100) } : priorFor(player, id, entries[0]?.t ?? now);
  const order = [...plan].sort((x, y) => !!startOf(x).generic - !!startOf(y).generic); // (the ones to borrow from first)
  for (const { id, pt, entries } of order) {
    const ss = sb.strands[id];
    const was = { ...player, skip: before }, now2 = { ...player, skip: after };
    let p0 = startOf({ id, pt, entries });
    if (p0.generic) {
      const others = SUBJECTS[sub].strands.filter((o) => o !== id && sb.strands[o].n >= 3 && !order.slice(order.findIndex((x) => x.id === id)).some((x) => x.id === o && startOf(x).generic)).map((o) => strandInfo(player, o).mean);
      if (others.length) p0 = { mean: others.reduce((a, x) => a + x, 0) / others.length, sd: 0.75 };
    }
    const lp = M.prior(p0.mean, p0.sd);
    let last = pt ? dayEnd(pt[0]) : entries[0]?.t ?? now, nBefore = 0, nAfter = 0;
    const kept = [], points = new Map();
    let atCheck = null, firstDay = null, countedBeforeCheck = false;
    const checkAt = sb.placedAt && (!pt || sb.placedAt > dayEnd(pt[0])) ? sb.placedAt : null;
    for (const e of entries) {
      if (checkAt && atCheck == null && e.t > checkAt) atCheck = M.summarize(lp).mean;
      const days = (e.t - last) / DAY;
      if (days > 0.5) M.drift(lp, 0.035 * Math.sqrt(days));
      last = e.t;
      if (countsForLevel(was, e)) nBefore++;
      if (!countsForLevel(now2, e)) continue;
      nAfter++;
      if (checkAt && e.t <= checkAt) countedBeforeCheck = true;
      M.drift(lp, 0.04);
      const st = kept.slice(-3);
      const sn = M.summarize(lp);
      if (st.length === 3 && st.every((k) => k.ok && !k.dk) && sn.sd < STREAK_CAP && sn.mean <= expectedNow(player.grade, new Date(e.t)) - 0.5) M.drift(lp, STREAK_SD);
      const like = (e.c == null || e.a == null) ? askedLike(e.s, e.b) : null;
      M.observe(lp, e.b, !!e.ok, { a: e.a ?? like.a, c: e.dk ? 0 : e.c ?? like.c, slip });
      kept.push(e);
      const s = M.summarize(lp);
      points.set(dayNum(e.t), [dayNum(e.t), Math.round(s.mean * 100), Math.round(s.sd * 100)]);
      if (checkAt && e.t > checkAt && firstDay == null) firstDay = dayNum(e.t);
    }
    const end = M.summarize(lp);
    if (checkAt && atCheck == null) atCheck = end.mean;
    ss.lp = M.pack(lp);
    ss.n = Math.max(0, ss.n + nAfter - nBefore);
    // the history from the start point on
    const h = (player.history ||= {})[id] || [];
    const nOf = (d) => (pt && Number.isFinite(pt[3]) ? pt[3] : 0) + kept.filter((k) => dayNum(k.t) <= d).length;
    player.history[id] = [...h.filter((x) => (pt ? x[0] <= pt[0] : false)), ...[...points.values()].map((x) => [...x, nOf(x[0])])].sort((x, y) => x[0] - y[0]);
    if (checkAt && sb.placedLevels) {
      const firstDayMean = firstDay != null ? player.history[id].find((x) => x[0] === firstDay)?.[1] / 100 : end.mean;
      sb.placedLevels[id] = Math.round((countedBeforeCheck ? atCheck : firstDayMean) * 100) / 100;
    }
  }
  if (sb.placedLevels && sb.placedOverall != null) {
    const ids = SUBJECTS[sub].strands.filter((id) => Number.isFinite(sb.placedLevels[id]));
    let w = 0, s = 0;
    for (const id of ids) { const wi = 1 / (strandInfo(player, id).sd ** 2 + 0.04); w += wi; s += wi * sb.placedLevels[id]; }
    if (w) sb.placedOverall = Math.round((s / w) * 100) / 100;
  }
}

// c: the chance of a guess being right. A typed answer (c near 0) is harder to get right than a
// four-way choice at the same level, so it is asked a little easier to keep about 80% right.
function targetDifficulty(sess, strandId, c = 0.25) {
  const st = STRANDS[strandId];
  const i = strandInfo(sess.player, strandId);
  const { rng } = sess;
  let b;
  if (sess.placement) b = M.bestB(lpOf(st8(sess.player, strandId)), st.lo, st.hi, { c, slip: 0.06 }) + normal(rng, 0, 0.05);
  else {
    const r = rng();
    let target = r < 0.15 ? 0.93 : r < 0.35 ? 0.6 : 0.8;
    const last2 = sess.results.slice(-2);
    if (last2.length === 2 && last2.every((x) => !x.correct)) target = Math.max(target, 0.9); // two misses: ease off
    const streak = sess.results.slice(-4);
    if (streak.length === 4 && streak.every((x) => x.correct) && target === 0.8) target = 0.7;
    b = M.targetB(i.mean, Math.min(i.sd, 0.6), target, { c }) + normal(rng, 0, 0.1);
  }
  return Math.max(st.lo, Math.min(st.hi, b));
}

// Two-choice questions say little about a child's level, so the level check uses them sparingly.
const LOW_INFO = new Set(['comp.truefalse', 'oa.evenodd', 'nf.compare', 'nf.decimal']);
function chooseSkill(sess, strandId, b) {
  // Blend it needs the letter sounds on the device; in practice, skills not for this grade are left out
  const skills = skillsOf(strandId).filter((s) => (!s.available || s.available(sess.player)) && (sess.placement || skillWeight(s, sess.player.grade) > 0));
  if (!skills.length) return null;
  // in practice a facts skill (facts.js) fits while it is the child's current work, whatever this
  // question's aim: which fact to ask comes from what the child knows
  const lv = strandInfo(sess.player, strandId).mean;
  let fits = skills.filter((s) => (b >= s.lo - 0.05 && b <= s.hi + 0.05) || (!sess.placement && isCurrent(s.id, lv)));
  const gap = (s) => Math.max(0, s.lo - b, b - s.hi);
  // in practice, formats kept for younger children (weight under 0.2 at this grade) give way to a
  // skill for this grade within reach (asked at its easiest): a 1st grader's easy sound work is
  // blending, not rhyming, and one near sentence reading reads a sentence instead of hearing a Pre-K story
  const sw = (s) => skillWeight(s, sess.player.grade);
  if (!sess.placement && fits.length && fits.every((s) => sw(s) < 0.2)) fits = [...fits, ...skills.filter((s) => sw(s) >= 0.2 && !fits.includes(s) && gap(s) <= 1)];
  if (!fits.length) {
    // none fits: the nearest, asked at its easiest or hardest; but in practice, a child past all of a
    // strand's skills gets another strand (a 3rd grader isn't asked 1st-grade phonics to fill time)
    const near = [...skills].sort((x, y) => gap(x) - gap(y))[0];
    if (!sess.placement && b > near.hi + 0.35) return null;
    fits = [near];
  }
  const lastSkill = sess.results[sess.results.length - 1]?.skill;
  const stats = sess.player.skills || {};
  // Skills answered a lot step back so others get a turn, but the core ones (weight over 1) only a little.
  return weighted(sess.rng, fits.map((s) => {
    const sw = sess.placement ? s.weight ?? 1 : skillWeight(s, sess.player.grade);
    const often = 1 + Math.min(sw > 1 ? 0.5 : 3, (stats[s.id]?.n || 0) / 30);
    return { s, w: (sw * (s.id === lastSkill && fits.length > 1 ? 0.2 : 1) * (sess.placement && LOW_INFO.has(s.id) ? 0.25 : 1)) / (1 + (sess.skillsUsed[s.id] || 0)) / often };
  }), (x) => x.w).s;
}

function layoutOf(options) {
  if (options.some((o) => o.svg || o.emoji)) return 'picture';
  const len = Math.max(...options.map((o) => String(o.label).length));
  return len <= 5 ? 'short' : len <= 12 ? 'word' : 'long';
}

let itemSeq = 0;
function finishItem(sess, skill, item, b) {
  delete item.d; // (the numbers it was made from: only for dress())
  item.skill = skill.id;
  item.strand = skill.strand;
  item.subject = sess.subject;
  item.b = Number.isFinite(item.b) ? item.b : b;
  item.kind ||= 'choice';
  item.id = ++itemSeq;
  if (item.kind === 'choice') {
    const right = item.options[0];
    let opts = item.options;
    if (item.sortOptions) opts = [...opts].sort((x, y) => (x.value ?? 0) - (y.value ?? 0));
    else if (!item.fixedOrder) opts = shuffle(sess.rng, opts);
    else if (Number.isInteger(item.rightAt)) { opts = opts.slice(1); opts.splice(item.rightAt, 0, right); } // fixed places, e.g. True | Silly
    item.options = opts;
    item.answer = opts.indexOf(right);
    item.c ??= 1 / opts.length;
    item.layout = layoutOf(opts);
  } else {
    item.c ??= 0.02;
    item.layout = 'spell';
  }
  return item;
}

export function nextItem(sess) {
  if (sess.i >= sess.length && !sess.queue.length) return null;
  let item = sess.queue.shift();
  const forced = globalThis.__BA_TEST?.skills; // the UI test asks for given skills
  if (!item) { // a missed question coming back (review.js): this round's second chance, or one from an earlier day
    const r = takeReview(sess, sess.started, (id) => !forced?.length || forced.includes(id));
    if (r) item = { ...fromSnapshot(r.snap, sess.rng, r.again), id: ++itemSeq };
  }
  if (!item) {
    const seen = new Set([...(sess.player.seen || []).slice(-150), ...sess.keys]);
    for (let attempt = 0; attempt < 8 && !item; attempt++) {
      const want = forced?.length ? SKILL[forced[(sess.i + attempt) % forced.length]] : null;
      const strandId = want ? want.strand : chooseStrand(sess);
      if (sess.placement) borrowPrior(sess.player, sess.subject, strandId);
      const b = targetDifficulty(sess, strandId);
      const skill = want || chooseSkill(sess, strandId, b);
      if (!skill) { sess.closed.add(strandId); continue; }
      // a number-pad question (math facts, sums, word problems) when the child types answers; it and
      // the other answers a child builds (spelling, sound boxes) are aimed a little easier
      const typed = skill.typed === 'digits' && typingFor(sess.player, 'digits');
      const built = typed || (skill.typed && skill.typed !== 'digits');
      const bb = Math.max(skill.lo, Math.min(skill.hi, built ? targetDifficulty(sess, strandId, 0.02) : b));
      // a math fact in practice: one the child doesn't know yet (or, less often, one to keep), from the
      // growth grid (facts.js), asked at its own difficulty; after two misses, a known one
      const last2 = sess.results.slice(-2);
      const fact = !sess.placement && FACT_SKILLS.has(skill.id)
        ? chooseFact(sess.player, skill.id, { level: strandInfo(sess.player, strandId).mean, rng: sess.rng, avoid: sess.factIds, ease: last2.length === 2 && last2.every((x) => !x.correct), now: sess.started })
        : null;
      let made = null;
      for (let k = 0; k < 4 && !made; k++) {
        let it = skill.gen(fact ? fact.b : bb, sess.rng, { recent: seen, player: sess.player, fact, level: strandInfo(sess.player, strandId).mean });
        if (sess.clothes) it = dress(skill.id, it);
        if (it && !(sess.keys.has(it.key) && k < 3)) made = it;
      }
      // big-number math the child will hear read aloud: from the recorded set instead (pools.js)
      if (made && !fact && POOLED.has(skill.id) && sess.settings?.natural !== false) {
        ensureSubject(sess.player, 'reading', sess.started); // (dated by the round, as simulations need)
        if (autoSay(made, sess.player)) made = fromPool(skill, bb, seeded((sess.started + 7919 * sess.i + attempt) >>> 0), seen, sess.clothes) || made; // its own luck, so the round's stays as it was
      }
      if (made && typed) made = asDigits(made);
      if (made) {
        item = finishItem(sess, skill, made, bb);
        if (made.followUps?.length) {
          // a passage's questions travel together; the level check asks only two of them
          const fu = made.followUps.slice(0, sess.placement ? 1 : 9).map((f) => finishItem(sess, skill, { ...f }, bb));
          sess.queue.push(...fu);
          sess.length = Math.max(sess.length, sess.i + 1 + fu.length);
        }
        delete item.followUps;
      }
    }
    if (!item) return null;
  }
  sess.keys.add(item.key);
  for (const [, id] of factsOf(item)) sess.factIds.add(id);
  sess.i++;
  sess.strandsUsed.push(item.strand);
  sess.skillsUsed[item.skill] = (sess.skillsUsed[item.skill] || 0) + 1;
  item.shownAt = Date.now();
  return item;
}

// ---------------------------------------------------------------- every answer, kept (v37)
// Each scored answer becomes one entry (answers.js keeps them on the device and sends them to the
// family's Firebase; the grown-ups can save them as a spreadsheet). The app hands in where entries go
// (setAnswerSink); simulations and tests leave it unset. The fields, kept short:
//   id  `<child id>.<t>`      k, n  the child's id and name    t  when (ms)
//   sub math | reading        s     the skill (the question's type)
//   b   the question's difficulty, lv the child's level in that area just before it (grade levels)
//   ok  right on the first try (1/0)    ms  how long it took    dk  1: "Not sure"
//   ag  r: a second chance in the round, d: a missed question from an earlier day
//   lc  1: a level check    g  the game    r  the round (when it started)    tg  1: playing together
//   key the question's id   q  the question as shown   qs  as said aloud (when that says more)
//   sh  the words shown with it (a word to read, a sentence; not pictures)
//   ps  the story it is about   a  the right answer   p  what the child tapped or typed
//   t2  the second try after a miss (1/0)   p2  what they tapped then   hp  1: a brother or sister helped
//   x   speed (a speed round's answer) | retell (what the child said a story was about; self: their own check)
//   v   the game's version, dv the device (answers.js adds both)
//   bf  1: filled in from the recent-answers list in the child's record (answers from before v37)
let answerSink = null;
export function setAnswerSink(s) { answerSink = s; }
const clip = (s, n) => {
  const x = String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return x.length > n ? x.slice(0, n - 1) + '…' : x;
};
const r2 = (x) => (Number.isFinite(x) ? Math.round(x * 100) / 100 : undefined);
// An answer card in words: its label, a picture's words (alt), or what it shows (a number of pictures, a number, an emoji).
export function optLabel(o) {
  if (o == null) return '';
  if (typeof o !== 'object') return clip(o, 80);
  if (o.label != null && String(o.label).trim()) return clip(o.label, 80);
  if (o.alt) return clip(o.alt, 80); // a picture's words (gen/math.js)
  if (o.say) return clip(o.say, 80);
  if (o.count != null) return `${o.count}${o.emoji ? ' ' + o.emoji : ''}`;
  if (o.value != null) return clip(o.value, 80);
  if (o.word) return clip(o.word, 80);
  if (o.emoji) return o.emoji;
  return o.svg ? '(picture)' : '';
}
// A typed or built answer in words (sound boxes join their sounds with |: shown as sh-i-p).
const builtText = (item, text) => (item.units ? String(text ?? '').split('|').join('-') : clip(text, 80));
const pickText = (item, response) => (response.dontKnow ? 'Not sure' : item.kind === 'spell' ? builtText(item, response.text) : optLabel(item.options?.[response.choice ?? response.i]));
export const rightText = (item) => (item.kind === 'spell' ? builtText(item, item.units ? item.answerKey : (item.answerText ?? item.answerKey)) : optLabel(item.options?.[item.answer]));
function answerEntry(sess, item, response, correct, level, now) {
  const { player } = sess;
  const e = { id: `${player.id}.${now}`, k: player.id, n: player.name, t: now, sub: sess.subject, s: item.skill, b: r2(item.b), lv: r2(level), ok: correct ? 1 : 0, ms: Math.round(response.ms || 0) };
  if (response.dontKnow) e.dk = 1;
  if (item.again) e.ag = item.again[0];
  if (sess.placement) e.lc = 1;
  if (sess.game) e.g = sess.game;
  if (sess.started) e.r = sess.started;
  if (sess.together) e.tg = 1;
  if (response.snd) e.snd = response.snd; // v41: how the voice went ('ok', 'silent', 'cut'; 'none': not read aloud)
  if (response.noSound) e.nc = 'sound'; // not counted: it couldn't be heard
  if (item.key != null) e.key = String(item.key);
  e.q = clip(item.prompt, 160);
  const said = clip(item.say, 160), shown = clip(item.visual?.html, 100);
  if (said && said !== e.q) e.qs = said;
  if (shown) e.sh = shown;
  if (item.passage?.title) e.ps = clip(item.passage.title, 60);
  e.a = rightText(item);
  if (!response.dontKnow) e.p = pickText(item, response);
  return e;
}
// After a first miss, how the second try went (play.js): kept with the answer. response: the pick
// ({ i } or { text }), or { dontKnow: true }; helped: a brother or sister helped (playing together).
export function noteSecondTry(item, correct, response, helped = false) {
  const e = item.rec;
  if (!e || e.t2 != null) return;
  e.t2 = correct ? 1 : 0;
  e.p2 = pickText(item, response);
  if (helped) e.hp = 1;
  answerSink?.update(e);
}
// What a child said a story was about (play.js's retell: { t, id, title, text, self }).
export function keepRetell(sess, r) {
  const { player } = sess;
  answerSink?.add({ id: `${player.id}.${r.t}`, k: player.id, n: player.name, t: r.t, sub: 'reading', s: 'retell', x: 'retell', key: String(r.id ?? ''), q: clip(r.title, 160), p: clip(r.text, 300), ...(r.self ? { self: r.self } : {}), ...(sess.game ? { g: sess.game } : {}), ...(sess.started ? { r: sess.started } : {}), ...(sess.together ? { tg: 1 } : {}) });
}
// A speed round's answer (speed-ui.js): got is { i } or { text }; started: when the round began.
export function keepSpeed(player, subject, item, got, ok, ms, started, now = Date.now()) {
  const shown = clip(item.visual?.html, 100);
  answerSink?.add({ id: `${player.id}.${now}`, k: player.id, n: player.name, t: now, sub: subject, s: item.skill, x: 'speed', ...(Number.isFinite(item.b) ? { b: r2(item.b) } : {}), ok: ok ? 1 : 0, ms: Math.round(ms || 0), r: started, ...(item.key != null ? { key: String(item.key) } : {}), q: clip(item.prompt, 160), ...(shown ? { sh: shown } : {}), a: item.kind === 'digits' ? clip(item.answerText, 80) : optLabel(item.options?.[item.answer]), p: item.kind === 'digits' ? clip(got.text, 80) : optLabel(item.options?.[got.i]) });
}

// Score the first try at an item. response: { choice, text, dontKnow, ms }
export function answer(sess, item, response, now = Date.now()) {
  const correct = !response.dontKnow && (item.kind === 'spell' ? response.text === (item.answerKey ?? item.answerText) : response.choice === item.answer);
  if (item.scored) return { correct, scored: false };
  item.scored = true;
  const { player } = sess;
  // A second chance in the same round (review.js) comes right after the answer was shown, so it says
  // nothing new about the child's level: no change to the estimate, the skill's record or the growth
  // page. A question from an earlier day counts like any other. So does one that couldn't be heard
  // (v41, response.noSound: needsSound() and no sound played): kept, marked, and it comes back.
  const fresh = item.again !== 'round' && !response.noSound;
  const levelNow = STRANDS[item.strand] ? strandInfo(player, item.strand).mean : null; // before this answer moves it
  const levelBefore = fresh && !correct ? levelNow : null;
  if (fresh) {
    const ss = st8(player, item.strand);
    const lp = lpOf(ss);
    M.drift(lp, 0.04);
    const slip = player.grade < 1 ? 0.08 : 0.05;
    const how = { a: item.a ?? M.DEFAULT_A, c: response.dontKnow ? 0 : item.c, slip };
    if (M.summarize(lp).sd < STREAK_CAP && onStreak(player, item.strand, now)) M.drift(lp, STREAK_SD); // rated behind but getting it right: let it move
    M.observe(lp, item.b, correct, how);
    ss.lp = M.pack(lp);
    ss.n++;
    ss.last = now;
    ss.generic = false;
    // per-skill record
    player.skills ||= {};
    const sk = (player.skills[item.skill] ||= { n: 0, ok: 0, recent: [] });
    sk.n++; sk.ok += correct ? 1 : 0; sk.last = now;
    sk.recent = [...sk.recent.slice(-7), correct ? 1 : 0];
  }
  // missed questions come back; ones from before move on to a longer gap
  if (item.again === 'day') noteReview(player, item, correct, now);
  else if (!correct) noteMiss(sess, item, now, { stretch: levelBefore != null && item.b > levelBefore + 0.3, levelOf: (id) => strandInfo(player, id).mean });
  // what was asked, so content isn't repeated soon
  if (!item.again) player.seen = [...(player.seen || []).slice(-299), item.key];
  // daily activity
  player.days ||= {};
  const d = (player.days[dayKey(now)] ||= { q: 0, ok: 0, ms: 0, math: 0, reading: 0 });
  d.q++; d.ok += correct ? 1 : 0; d.ms += Math.min(response.ms || 0, 60000);
  // placement counters
  const sub = player.subjects[sess.subject];
  if (sess.placement) {
    sub.placement.n++;
    sub.placement.strands[item.strand] = (sub.placement.strands[item.strand] || 0) + 1;
  }
  // a short answer log (for the parent's "recent answers")
  // (v41: with the guess chance c and, when not the usual, a, so the levels can be worked out again
  // from it: leaveOut())
  player.log = [...(player.log || []).slice(-(LOG_MAX - 1)), { t: now, s: item.skill, b: Math.round(item.b * 100) / 100, ok: correct ? 1 : 0, ms: response.ms | 0, dk: response.dontKnow ? 1 : 0, ...(item.again ? { ag: item.again[0] } : {}),
    c: Math.round((item.c ?? 0.25) * 1000) / 1000, ...(item.a != null && item.a !== M.DEFAULT_A ? { a: item.a } : {}), ...(response.noSound ? { ns: 1 } : {}) }];
  // every answer, kept whole (answers.js): the question, what was tapped, the right answer...
  if (answerSink) { item.rec = answerEntry(sess, item, response, correct, levelNow, now); answerSink.add(item.rec); }
  const star = sess.placement || correct ? 1 : 0;
  sess.stars += star;
  player.stars = (player.stars || 0) + star;
  sess.results.push({ correct, skill: item.skill, strand: item.strand, b: item.b, ms: response.ms, dontKnow: !!response.dontKnow });
  // the child's collections (letters, facts, words, stories) for the growth page
  const learned = fresh ? learn(player, item, correct, sess, now) : [];
  if (learned.length) (sess.newFacts ||= []).push(...learned);
  // learnedNow: this answer made a fact solid (not just a story read), for a golden bubble
  return { correct, scored: true, star, learnedNow: learned.some(([set]) => set !== 'stories') };
}

export const STICKER_EVERY = 24; // halved in v24 (the designer's review: too many look-alike rewards)
export function finishRound(sess, stickerPool, now = Date.now()) {
  const { player, subject } = sess;
  const sub = player.subjects[subject];
  sub.rounds++;
  const d = (player.days ||= {})[dayKey(now)] ||= { q: 0, ok: 0, ms: 0, math: 0, reading: 0 };
  d[subject] = (d[subject] || 0) + 1;
  // which game the round was played in, for the grown-ups' report (minutes capped, in case the iPad was left on)
  if (sess.game) {
    const g = ((player.games ||= {})[sess.game] ||= { rounds: 0, ms: 0, q: 0 });
    g.rounds++;
    g.q += sess.results.length;
    const ms = Math.max(0, Math.min(now - sess.started, 30 * 60000));
    g.ms += ms;
    g.last = now;
    // time on the questions (play.js counts it), against the round's whole time
    if (sess.learnMs != null) { g.tms = (g.tms || 0) + ms; g.qms = (g.qms || 0) + Math.min(sess.learnMs, ms); }
    (d.g ||= {})[sess.game] = (d.g[sess.game] || 0) + 1;
  }
  // history: one point per strand per day
  player.history ||= {};
  for (const id of new Set(sess.strandsUsed)) {
    const i = strandInfo(player, id);
    const h = (player.history[id] ||= []);
    const pt = [dayNum(now), Math.round(i.mean * 100), Math.round(i.sd * 100), i.n]; // (n since v41)
    if (h.length && h[h.length - 1][0] === pt[0]) h[h.length - 1] = pt; else h.push(pt);
  }
  let finishedPlacement = false;
  if (sess.placement && placementDone(player, subject) && !sub.placed) {
    sub.placed = true; sub.placedAt = now; finishedPlacement = true;
    // where the child stood when the check ended, for "since the level check" in the report
    sub.placedLevels = Object.fromEntries(SUBJECTS[subject].strands.map((id) => [id, Math.round(strandInfo(player, id).mean * 100) / 100]));
    sub.placedOverall = Math.round(overallLevel(player, subject).mean * 100) / 100;
  }
  // skills mastered this round (shown in the child's own answers); during a level check they count
  // as already known
  const learned = [];
  const strandOf = (skillId) => SKILL[skillId]?.strand;
  for (const id of new Set(sess.strandsUsed)) {
    if (!sess.placement && strandInfo(player, id).sd > 0.45) continue; // not sure enough yet
    learned.push(...recordMastery(player, id, skillStatus(player, id), { known: !!sess.placement, now, strandOf }));
  }
  // stickers
  const newStickers = [];
  player.stickers ||= [];
  const due = Math.floor((player.stars || 0) / STICKER_EVERY);
  while (player.stickers.length < due) {
    const left = stickerPool.filter((s) => !player.stickers.includes(s));
    if (!left.length) break;
    const s = pick(Math.random, left); // not the questions' generator: rewards never change which questions come
    player.stickers.push(s);
    newStickers.push(s);
  }
  player.lastSubject = subject;
  return { newStickers, finishedPlacement, correct: sess.results.filter((r) => r.correct).length, total: sess.results.length, stars: sess.stars, read: sess.readIds?.size || 0, growth: { skills: learned, facts: sess.newFacts || [] } };
}

// Growth since the subject's level check, in grade levels: overall and by strand (strands the
// child is working inside). Checks finished before the levels were saved use the first daily history
// point after the check. null before the check is done.
export function growthSince(player, subject) {
  const sub = player.subjects?.[subject];
  if (!sub?.placed) return null;
  const d0 = sub.placedAt ? dayNum(sub.placedAt) : null;
  const at = (id) => sub.placedLevels?.[id] ?? (d0 != null ? (player.history?.[id] || []).find((p) => p[0] >= d0)?.[1] / 100 : undefined);
  const strands = {};
  for (const id of SUBJECTS[subject].strands) {
    const a = at(id), i = strandInfo(player, id);
    if (Number.isFinite(a) && (i.state === 'level' || i.state === 'measuring')) strands[id] = i.mean - a;
  }
  const ds = Object.values(strands);
  const overall = sub.placedOverall != null ? overallLevel(player, subject).mean - sub.placedOverall : ds.length ? ds.reduce((x, y) => x + y, 0) / ds.length : null;
  return { since: sub.placedAt || null, overall, strands };
}

// Skills mastered before growth was tracked (or before any play) count as known from the start.
function seedMastered(player, now) {
  player.mastered = {};
  for (const subject of Object.keys(player.subjects || {})) {
    for (const id of SUBJECTS[subject]?.strands || []) if (player.subjects[subject].strands?.[id]) recordMastery(player, id, skillStatus(player, id), { known: true, now });
  }
}

// Start a fresh level check for a subject (keeps the history; widens the current estimates).
export function restartPlacement(player, subject) {
  const sub = ensureSubject(player, subject);
  sub.placed = false;
  sub.placement = { n: 0, strands: {} };
  for (const id of SUBJECTS[subject].strands) { const ss = sub.strands[id]; const lp = lpOf(ss); M.drift(lp, 0.45); ss.lp = M.pack(lp); }
}

// For the report: where each skill stands relative to the child's level in its strand.
export function skillStatus(player, strandId) {
  const i = strandInfo(player, strandId);
  const list = milestonesFor(strandId) || skillsOf(strandId);
  return list.map((s) => {
    const rec = player.skills?.[s.id];
    let status = i.mean >= s.hi - 0.05 ? 'mastered' : i.mean >= s.lo ? 'working' : i.mean >= s.lo - 0.5 ? 'next' : 'later';
    const acc = rec?.recent?.length ? rec.recent.reduce((a, x) => a + x, 0) / rec.recent.length : null;
    return { id: s.id, name: s.name, lo: s.lo, hi: s.hi, status, n: rec?.n || 0, acc };
  });
}

export { SKILL };
