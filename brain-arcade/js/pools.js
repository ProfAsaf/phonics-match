// Big-number math in the recorded voice. Math with big random numbers, and word problems, can't all
// be recorded (there are millions), so a child who hears the questions read aloud gets these skills
// from a fixed set instead: POOL_K questions at each tenth of a grade up to POOL_TOP, made the same
// way every time (each by its own seeded question maker) and recorded with their hints and
// explanations (tools/speech-catalog.mjs). A child who reads the questions alone, or who has the
// natural voice turned off, keeps the endless variety (engine.js). No DOM here.
//
// POOLED is the math that tools/speech-catalog.mjs records only in part (its "common" skills) and
// that starts below POOL_TOP; the catalog warns if a new skill like that is missing here.
//
// In a game about clothes some of the sets are told about clothes too (gen/dressup.js): the first
// CLOTHES_K questions of each tenth from CLOTHES_FROM up, recorded as well.
import { seeded, shuffle } from './rng.js';
import { dress, DRESSED } from './gen/dressup.js';

export const POOL_K = 24;
export const POOL_TOP = 4.0;
export const CLOTHES_K = 8, CLOTHES_FROM = 1.8;
export const inClothes = (id, step) => DRESSED.includes(id) && step >= CLOTHES_FROM;
export const POOLED = new Set([
  'oa.missing', 'oa.word', 'oa.multword',
  'nbt.place', 'nbt.compare', 'nbt.add', 'nbt.sub', 'nbt.tenmore', 'nbt.expanded', 'nbt.round', 'nbt.mult',
  'md.time', 'md.elapsed', 'md.money', 'md.area',
]);

// the difficulties a skill's set has questions at: every tenth from its lowest to POOL_TOP
export function poolSteps(skill) {
  const out = [];
  for (let t = Math.ceil(skill.lo * 10 - 1e-9); t <= Math.floor(Math.min(skill.hi, POOL_TOP) * 10 + 1e-9); t++) out.push(t / 10);
  return out;
}

function seedOf(id, step, k) { // FNV-1a of the skill, the step and the question's number
  let h = 2166136261;
  for (const ch of `${id}@${step.toFixed(1)}#${k}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}
export const poolQuestion = (skill, step, k) => skill.gen(step, seeded(seedOf(skill.id, step, k)), { recent: new Set() });

// A question from the set nearest difficulty b, one not seen lately if it can; null when the skill
// has no set or b is past it. clothes: told about clothes, while there is one she hasn't seen.
export function fromPool(skill, b, rng, seen = new Set(), clothes = false) {
  if (!POOLED.has(skill.id)) return null;
  const steps = poolSteps(skill);
  if (!steps.length || b > steps[steps.length - 1] + 0.05) return null;
  const step = steps.reduce((best, s) => (Math.abs(s - b) < Math.abs(best - b) ? s : best), steps[0]);
  if (clothes && inClothes(skill.id, step)) {
    for (const k of shuffle(rng, [...Array(CLOTHES_K).keys()])) { const it = dress(skill.id, poolQuestion(skill, step, k)); if (it && !seen.has(it.key)) return { ...it, pooled: true }; }
  }
  let first = null;
  for (const k of shuffle(rng, [...Array(POOL_K).keys()])) {
    const it = poolQuestion(skill, step, k);
    if (!it) continue;
    if (!seen.has(it.key)) return { ...it, pooled: true };
    first ||= it;
  }
  return first && { ...first, pooled: true };
}
