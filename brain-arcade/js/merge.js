// Three-way merge of two edited copies of one saved record (a child's games on two devices that
// hadn't synced, say an iPad played offline in the car), given the copy both started from. Family
// sync (sync.js) uses it when both sides changed the same record. What only one side changed is
// taken as it is. Where both changed:
//   objects: key by key (a key one side removed, unchanged on the other, stays removed);
//   lists: put together, each item once (items one side removed stay removed; items with a time t
//     in time order), so both devices' answers, stickers and prizes are kept;
//   whole numbers both sides raised: both raises count (stars, questions answered), even when both
//     raised them by the same amount, except levels and bests, which take the higher;
//   times (ms since 1970): the later;
//   anything else, and a few values taken whole (a child's secret code, their settings, school
//   scores, the game on a chess board): the side changed last;
//   the monster being raised (cur) when it's another monster on each side (one device moved it into
//   the castle, say): the side changed last, whole, never half of each (monster-pet.js loadPet()
//   sorts out the castle);
//   a level estimate (lp: log chances over the grid, x10, model.js pack()) both devices moved (v41;
//   before, it came out the wrong length and the level fell back to a 1st-grade guess): both
//   devices' answers count, as the two estimates times each other over the one they both started
//   from (adding up in logs), so a grown-up leaving answers out on one device and play on the other
//   both stay; a skill's last few results (recent): the side changed last, whole.
// No DOM here.
const WHOLE = new Set(['code', 'settings', 'school', 'recent', 'onBoard']);
const HIGHEST = new Set(['leg', 'lap', 'stage', 'level', 'lvl', 'box', 'grade', 'size', 'unlocked', 'best', 'scoreBest', 'record', 'streak', 'max', 'hi', 'rev', 'version', 'shown']);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const key = (v) => JSON.stringify(v);
const same = (a, b) => a === b || key(a) === key(b);

export function merge3(base, mine, theirs, mineNewer = true, name = '') {
  // the same on both sides: that's it, unless it's a count both raised from the same start (10 stars
  // on each device is 20), or holds one (looked at key by key). Something both added that wasn't
  // there before (the same defaults, say) counts once.
  if (same(mine, theirs) && !(isObj(mine) && isObj(base)) && !(typeof mine === 'number' && typeof base === 'number')) return mine;
  if (base !== undefined && same(mine, base)) return theirs;
  if (base !== undefined && same(theirs, base)) return mine;
  const newer = mineNewer ? mine : theirs;
  if (WHOLE.has(name)) return newer;
  if (name === 'cur' && isObj(mine) && isObj(theirs) && mine.id !== theirs.id) return newer;
  if (name === 'lp' && Array.isArray(mine) && Array.isArray(theirs)) return mergeLevel(base, mine, theirs, newer);
  if (isObj(mine) && isObj(theirs)) {
    const b = isObj(base) ? base : {};
    const out = {};
    for (const k of new Set([...Object.keys(mine), ...Object.keys(theirs)])) {
      const inM = k in mine, inT = k in theirs;
      if (inM && inT) out[k] = merge3(b[k], mine[k], theirs[k], mineNewer, k);
      else if (inM) { if (!(k in b) || !same(b[k], mine[k])) out[k] = mine[k]; }
      else if (!(k in b) || !same(b[k], theirs[k])) out[k] = theirs[k];
    }
    return out;
  }
  if (Array.isArray(mine) && Array.isArray(theirs)) {
    const b = new Set((Array.isArray(base) ? base : []).map(key));
    const m = new Set(mine.map(key)), t = new Set(theirs.map(key));
    const out = mine.filter((x) => { const k = key(x); return !(b.has(k) && !t.has(k)); }); // theirs removed it
    for (const x of theirs) { const k = key(x); if (!m.has(k) && !b.has(k)) out.push(x); } // theirs added it
    if (out.length && out.every((x) => isObj(x) && typeof x.t === 'number')) out.sort((x, y) => x.t - y.t);
    return out;
  }
  if (typeof mine === 'number' && typeof theirs === 'number') {
    if (mine > 1e11 || theirs > 1e11) return Math.max(mine, theirs); // a time
    if (HIGHEST.has(name)) return Math.max(mine, theirs);
    const b = typeof base === 'number' ? base : 0;
    if (Number.isInteger(mine) && Number.isInteger(theirs) && Number.isInteger(b) && mine >= b && theirs >= b) return mine + theirs - b; // a count
    return newer;
  }
  return newer;
}

// Two level estimates moved from one they both started from: mine x theirs / base, in packed logs
// (x10), the best at 0 and nothing below -600 (as model.js pack() keeps them). Without a base of the
// same length (a record new on both devices), the side changed last.
function mergeLevel(base, mine, theirs, newer) {
  if (!Array.isArray(base) || base.length !== mine.length || theirs.length !== mine.length) return newer;
  const sum = mine.map((m, i) => m + theirs[i] - base[i]);
  const top = Math.max(...sum);
  return sum.map((x) => Math.max(-600, Math.round(x - top)));
}
