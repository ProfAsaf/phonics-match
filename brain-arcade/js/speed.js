// Speed round: one minute, as many as you can, of questions the child already knows, to make them
// quick and automatic. The school measures the 1st grader is behind on are all timed (reading
// words, made-up words, reading a story aloud), and fact fluency is the other half of knowing a
// fact. Personal bests only (never one child against another), and nothing is lost for a miss.
// - Math: facts typed on the number pad, checked as soon as the answer has its digits. The kind of
//   fact follows the child's level: adding within 10, then adding and taking away within 20, then
//   times tables, then times tables and dividing. Which facts: ones the child has got right before,
//   from the growth grid (facts.js), light and slow ones more, so they become solid and quick (the
//   educator's review: by level alone, a 1st grader got three-number sums).
// - Reading, up to 2nd grade: read a word, tap its picture (words a little below the child's
//   phonics level). From 2nd grade: pick the word that makes sense in a sentence, like the school's
//   timed Maze test.
// A fact or word answered right within a few seconds counts as fast (⚡ on the growth page).
import * as E from './engine.js';
import { SKILL } from './curriculum.js';
import { factsOf } from './growth.js';
import { FACT_SKILLS, chooseSpeedFact } from './facts.js';
import { noteCup } from './cup.js';

export const SECONDS = 60;
const FAST_MS = { math: 3000, reading: 3500 };
const KEEP = 30;

// Shown on the home screen from Kindergarten, once the subject's level check is done (the questions
// come from the child's level), and for reading once the child reads a little; the grown-up can
// turn it off.
export function speedShown(player) {
  if (player.settings?.speed === 'off' || (player.grade ?? 1) < 0) return false;
  return speedSubjects(player).length > 0;
}
export function speedSubjects(player) {
  const mode = player.settings?.subjectMode, placed = (s) => !!player.subjects?.[s]?.placed;
  const out = [];
  if (mode !== 'reading' && placed('math')) out.push('math');
  if (mode !== 'math' && placed('reading') && E.readingLevel(player) >= 0.35) out.push('reading'); // from the first decodable words (cat, map)
  return out;
}

// The kind of question, from the child's level in the strand (a step below it, so nearly all are
// known): [skill, difficulty].
export function speedPlan(player, subject) {
  if (subject === 'math') {
    const m = E.strandInfo(player, 'oa').mean;
    if (m < 1.0) return [['oa.add', Math.max(0.3, Math.min(0.55, m - 0.2))]];
    if (m < 2.0) return [['oa.add', Math.min(1.2, m - 0.4)], ['oa.sub', Math.min(1.3, m - 0.4)]];
    if (m < 3.1) return [['oa.add', 1.45], ['oa.sub', 1.7]];
    if (m < 3.4) return [['oa.mult', Math.min(3.6, m - 0.4)]];
    return [['oa.mult', Math.min(3.6, m - 0.4)], ['oa.div', Math.min(3.9, m - 0.2)]];
  }
  const p = E.readingLevel(player), comp = E.strandInfo(player, 'comp').mean;
  if (comp >= 2.2 && p >= 1.8) return [['comp.maze', Math.max(0.9, comp - 0.6)]];
  return [['phonics.readpic', Math.max(0.35, Math.min(2.3, p - 0.2))]];
}

// One question: { skill, key, prompt, kind: 'digits' | 'pick', answerText | options + answer, visual }.
const KEY_SKILL = { ad: 'oa.add', sb: 'oa.sub', mu: 'oa.mult', dv: 'oa.div' };
const factIds = (keys) => new Set([...keys].flatMap((k) => factsOf({ skill: KEY_SKILL[String(k).slice(0, 2)], key: k }).map(([, id]) => id)));
export function speedItem(player, subject, rng, recent = new Set()) {
  const plan = speedPlan(player, subject);
  const avoid = subject === 'math' ? factIds(recent) : null, lv = E.strandInfo(player, 'oa').mean;
  for (let k = 0; k < 12; k++) {
    const [id, b] = plan[Math.floor(rng() * plan.length)];
    const skill = SKILL[id];
    const fact = FACT_SKILLS.has(id) ? chooseSpeedFact(player, id, { level: lv, rng, avoid: k < 10 ? avoid : new Set() }) : null;
    // without a fact (none known yet): by level, adding kept to two numbers
    const it = skill.gen(fact ? fact.b : Math.max(skill.lo, Math.min(id === 'oa.add' ? 1.5 : skill.hi, b + (rng() - 0.5) * 0.3)), rng, { recent, player, fact });
    if (!it || (recent.has(it.key) && k < 10)) continue;
    const base = { skill: id, key: it.key, subject };
    if (subject === 'math') {
      const v = it.options[0].value;
      if (!Number.isInteger(v)) continue;
      return { ...base, kind: 'digits', prompt: it.prompt.replace(/ = \?$/, ''), answerText: String(v) };
    }
    const right = it.options[0];
    const opts = [...it.options];
    for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
    return { ...base, kind: 'pick', prompt: it.prompt, visual: it.visual, options: opts, answer: opts.indexOf(right) };
  }
  return null;
}

// A finished minute: { subject, right, tried, answers: [{ key, skill, ok, ms }] }. Keeps the run,
// marks fast facts and words, and gives stars (one for every six right: one to five).
export function recordRun(player, run, now = Date.now()) {
  const s = ((player.speed ||= {})[run.subject] ||= { runs: [], best: 0 });
  const prevBest = s.best;
  s.runs.push({ t: now, n: run.right, tried: run.tried });
  if (s.runs.length > KEEP) s.runs.splice(0, s.runs.length - KEEP);
  s.best = Math.max(s.best, run.right);
  const fast = [];
  for (const a of run.answers) {
    if (!a.ok || a.ms > FAST_MS[run.subject]) continue;
    for (const [set, id] of factsOf({ skill: a.skill, key: a.key })) {
      const f = ((player.fast ||= {})[set] ||= {});
      if (!f[id]) fast.push([set, id]);
      f[id] = now;
    }
  }
  const stars = Math.min(5, Math.max(1, Math.floor(run.right / 6)));
  player.stars = (player.stars || 0) + stars;
  const cup = noteCup(player, { s: stars, q: stars, full: false }, now); // (extra stars: a minute is no whole round of the cup)
  const d = ((player.days ||= {})[E.dayKey(now)] ||= { q: 0, ok: 0, ms: 0, math: 0, reading: 0 });
  d.sp = (d.sp || 0) + 1;
  return { best: s.best, isBest: run.right > prevBest && s.runs.length > 1, first: s.runs.length === 1, stars, cup, fast, runs: s.runs.slice(-10) };
}

// For the grown-ups' report.
export function speedSummary(player) {
  return Object.fromEntries(Object.entries(player.speed || {}).map(([subject, s]) => {
    const last = s.runs.slice(-5), first = s.runs.slice(0, 3);
    const avg = (l) => (l.length ? l.reduce((a, r) => a + r.n, 0) / l.length : 0);
    return [subject, { best: s.best, runs: s.runs.length, recent: last.map((r) => r.n), firstAvg: avg(first), lastAvg: avg(last), acc: last.length ? last.reduce((a, r) => a + r.n, 0) / Math.max(1, last.reduce((a, r) => a + r.tried, 0)) : null }];
  }));
}
