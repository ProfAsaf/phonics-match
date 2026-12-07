// Spaced review (the educator's review: "missed items come back a few questions later and the next
// day"). A question missed on the first try (or answered "Not sure") comes back:
// - once in the same round, two questions later: a second chance right after the explanation. It
//   doesn't move the level estimate or the growth page, since the answer was just shown;
// - on later days: the next day, then 4 days after a right answer; right both times, it's done. A
//   miss starts it over. Up to three of these a round (two in a round of 8), three questions apart
//   and not as the round's first two: with one a round, the list couldn't keep up (the educator's
//   review, 2026-12-07: in simulation 2 of about 80 saved misses finished both checks and over half
//   were dropped). Only questions at or near the child's level go on this list: a stretch question
//   (a step above, asked on purpose now and then) is often missed, and comes back on its own as the
//   child grows. When the list is full, the one furthest above the child's level now goes first
//   (if any is a stretch now), then the oldest.
// Not passages (they come back when the story is read again), and never in a level check. The
// question comes back as it was (the same numbers, words and pictures), with its answers in a new
// order.
import { shuffle } from './rng.js';

const DAY = 86400000;
export const REVIEW_STEPS = [1, 4]; // days to the next time, after 0 or 1 right answers
const MAX_KEEP = 30, MAX_BYTES = 9000, MAX_AGE_DAYS = 45, SAME_ROUND = 2, FROM_BEFORE = 3, APART = 3, STRETCH = 0.3;
export const dayNum = (t = Date.now()) => Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / DAY);
const DROP = new Set(['id', 'shownAt', 'scored', 'again']);

// What it takes to ask the question again (null for passages and very large pictures).
export function snapshot(item) {
  if (item.passage) return null;
  const s = {};
  for (const [k, v] of Object.entries(item)) if (!DROP.has(k) && typeof v !== 'function') s[k] = v;
  const json = JSON.stringify(s);
  return json.length <= MAX_BYTES ? JSON.parse(json) : null;
}

// A first try missed: a second chance later in this round (when the round has room), and, unless
// it was a stretch question, a place in the review list for the coming days. levelOf(strand): the
// child's level now, to choose which to drop when the list is full.
export function noteMiss(sess, item, now = Date.now(), { stretch = false, levelOf = null } = {}) {
  if (sess.placement || item.passage) return;
  const snap = snapshot(item);
  if (!snap) return;
  sess.reask ||= [];
  if (!item.again && sess.reask.length + (sess.reasked || 0) < SAME_ROUND && sess.i + 2 < sess.length) sess.reask.push({ at: sess.i + 2, snap });
  const list = (sess.player.review ||= []);
  if (stretch && !list.some((r) => r.key === item.key && r.skill === item.skill)) return;
  const old = list.find((r) => r.key === item.key && r.skill === item.skill);
  if (old) { old.stage = 0; old.due = dayNum(now) + 1; old.misses = (old.misses || 1) + 1; return; }
  list.push({ key: item.key, skill: item.skill, subject: sess.subject, item: snap, stage: 0, due: dayNum(now) + 1, added: now, misses: 1 });
  prune(list, now, levelOf);
}

// A question from an earlier day, answered: on to the next, longer gap, or done; a miss starts it over.
export function noteReview(player, item, correct, now = Date.now()) {
  const list = player.review || [];
  const r = list.find((x) => x.key === item.key && x.skill === item.skill);
  if (!r) return;
  r.last = now;
  if (!correct) { r.stage = 0; r.due = dayNum(now) + 1; r.misses = (r.misses || 1) + 1; return; }
  r.stage++;
  if (r.stage >= REVIEW_STEPS.length) { list.splice(list.indexOf(r), 1); player.reviewDone = (player.reviewDone || 0) + 1; return; }
  r.due = dayNum(now) + REVIEW_STEPS[r.stage];
}

// The next question to ask again, if one is due: this round's second chance first (two questions
// after the miss), then one from an earlier day (the oldest due), spaced out in the round.
// allow(skillId): whether that skill may be asked now.
export function takeReview(sess, now = Date.now(), allow = () => true) {
  if (sess.placement) return null;
  const k = (sess.reask || []).findIndex((x) => sess.i >= x.at && allow(x.snap.skill));
  if (k >= 0) { const [x] = sess.reask.splice(k, 1); sess.reasked = (sess.reasked || 0) + 1; return { snap: x.snap, again: 'round' }; }
  if ((sess.reviewed || 0) >= FROM_BEFORE || sess.i < 2 || sess.i < (sess.reviewedAt ?? -APART) + APART) return null;
  const today = dayNum(now);
  const due = (sess.player.review || []).filter((r) => r.subject === sess.subject && r.due <= today && !sess.keys.has(r.key) && allow(r.skill));
  if (!due.length) return null;
  const r = due.sort((a, b) => a.due - b.due || a.added - b.added)[0];
  sess.reviewed = (sess.reviewed || 0) + 1;
  sess.reviewedAt = sess.i;
  return { snap: r.item, again: 'day' };
}

// The question again, as a fresh copy: its answers (or letter tiles) in a new order.
export function fromSnapshot(snap, rng, again) {
  const it = JSON.parse(JSON.stringify(snap));
  it.again = again;
  if (it.kind === 'choice' && !it.fixedOrder && !it.sortOptions && it.options?.length > 1) {
    const right = it.options[it.answer];
    it.options = shuffle(rng, it.options);
    it.answer = it.options.indexOf(right);
  }
  if (it.tiles?.length > 1) {
    const order = shuffle(rng, it.tiles.map((_, i) => i));
    it.tiles = order.map((i) => snap.tiles[i]);
    if (snap.tileSounds) it.tileSounds = order.map((i) => snap.tileSounds[i]);
  }
  return it;
}

// What the grown-ups' report shows: how many are waiting, and how the comebacks went lately.
export function reviewSummary(player, now = Date.now()) {
  const list = player.review || [], today = dayNum(now);
  const since = now - 14 * DAY;
  const back = (player.log || []).filter((l) => l.ag && l.t >= since);
  return {
    waiting: list.length, dueNow: list.filter((r) => r.due <= today).length, done: player.reviewDone || 0,
    round: { n: back.filter((l) => l.ag === 'r').length, ok: back.filter((l) => l.ag === 'r' && l.ok).length },
    day: { n: back.filter((l) => l.ag === 'd').length, ok: back.filter((l) => l.ag === 'd' && l.ok).length },
  };
}

function prune(list, now, levelOf) {
  const today = dayNum(now);
  for (let i = list.length - 1; i >= 0; i--) if (today - dayNum(list[i].added) > MAX_AGE_DAYS) list.splice(i, 1);
  // too many: the one furthest above the child's level now (when it is a stretch), else the oldest
  const above = (r) => (levelOf && Number.isFinite(r.item?.b) && r.item.strand ? r.item.b - levelOf(r.item.strand) : -Infinity);
  while (list.length > MAX_KEEP) {
    const far = list.reduce((o, r, i) => (above(r) > above(list[o]) ? i : o), 0);
    list.splice(above(list[far]) > STRETCH ? far : list.reduce((o, r, i) => (r.added < list[o].added ? i : o), 0), 1);
  }
}
