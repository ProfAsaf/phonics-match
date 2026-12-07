// The child's own scores (📊 on the 🌱 My growth page, and news on the results card): the same
// numbers as the grown-ups' report, on the same IXL-like scale (100 points a grade, so 372 is late
// 3rd grade), for each subject and each area, with the rise since the level check. They show once
// the subject's level check is done, from kindergarten up (Edit player: settings.showScores).
// Each child sees only their own. Unlike the report there is no "typical for the grade" line or
// colour, and no ▼: a round moves an estimate up and down by a few points, so the results card
// only ever says a score went up, when it passes the highest one it announced by UP_BY points.
// No DOM here (unit-tested).
import * as E from './engine.js';
import { SUBJECTS, STRANDS } from './curriculum.js';
import { gradeLabel, levelNumber } from './scale.js';

export const UP_BY = 5;

// auto: from kindergarten (below it the scale has no numbers, only "Late Pre-K")
export function scoresShown(player) {
  const s = player?.settings?.showScores;
  return s === 'on' || (s !== 'off' && (player?.grade ?? 1) >= 0);
}

const pts = (d) => (d == null ? null : Math.round(d * 100));

// One subject, as the child sees it. ready: the level check is done.
export function subjectScores(player, subject) {
  const sub = player.subjects?.[subject];
  const base = { subject, name: SUBJECTS[subject].name, icon: SUBJECTS[subject].icon, ready: false };
  if (!sub) return { ...base, started: false };
  if (!sub.placed) { const r = E.placementRounds(player, subject); return { ...base, started: (sub.placement?.n || 0) > 0, done: r.done, of: r.of }; }
  const o = E.overallLevel(player, subject), gs = E.growthSince(player, subject);
  const ixl = player.school?.ixl;
  return {
    ...base, ready: true, g: o.mean, score: levelNumber(o.mean), label: gradeLabel(o.mean),
    up: pts(gs?.overall), start: gs?.overall != null ? o.mean - gs.overall : null, since: gs?.since ?? null,
    school: subject === 'math' && Number.isFinite(ixl?.overall) ? { score: ixl.overall, date: ixl.date || '' } : null,
    areas: SUBJECTS[subject].strands.map((id) => {
      const st = STRANDS[id], i = E.strandInfo(player, id), d = gs?.strands[id];
      const state = i.state === 'mastered' ? 'done' : i.state === 'notyet' ? 'later' : i.n === 0 ? 'unmeasured' : 'level';
      return { id, kid: st.kid, name: st.name, state, g: i.mean, score: levelNumber(i.mean), label: gradeLabel(i.mean), unsure: i.sd > 0.45, up: pts(d), start: d != null ? i.mean - d : null };
    }),
  };
}

// What the results card says about the subject's score after a round, or null. 'here' the first
// time (the level check just finished, or scores are new to this child); 'up' when the score
// passes the highest one announced by UP_BY points or more. Remembers it in player.scoreBest,
// unless peek (the results card peeks first and takes it once the news is on screen).
export function takeScoreNews(player, subject, { finished = false, peek = false } = {}) {
  if (!scoresShown(player) || !player.subjects?.[subject]?.placed) return null;
  const g = E.overallLevel(player, subject).mean, now = Math.round(g * 100);
  const best = player.scoreBest?.[subject];
  const news = { subject, name: SUBJECTS[subject].name, g, score: levelNumber(g), label: gradeLabel(g) };
  const keep = () => { if (!peek) (player.scoreBest ||= {})[subject] = now; };
  if (finished || best == null) { keep(); return { ...news, kind: 'here' }; }
  if (now < best + UP_BY) return null;
  keep();
  return { ...news, kind: 'up', from: best >= 0 ? best : null };
}
