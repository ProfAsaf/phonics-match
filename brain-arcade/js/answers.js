// Every answer, kept (v37). Each scored answer (engine.js answerEntry: the question, what the child
// tapped or typed, the right answer, right or wrong, the second try, how long it took, how hard it
// was and the child's level just before) is kept here for good, along with speed-round answers and
// retells. The grown-ups can save them all as a spreadsheet (parent.js "📊 Every answer"), and
// tools/family-pull.mjs downloads them to a computer.
//
// Where they're kept:
//  - on the device where the child answered, in IndexedDB ('brain-arcade-answers'; localStorage is
//    too small, and is shared with the other games on the same website);
//  - with family sync on, in the family's Firebase too: one record per child per day,
//    families/<family>/answers/<child id>~<yyyy-mm-dd>, holding that day's answers from every
//    device. Each upload reads the record, adds what it doesn't have yet, and writes it back naming
//    the version it read (Firestore's updateTime), so two devices never write over each other's
//    answers. Records waiting to go up are listed in localStorage (brainArcade.answers); if the
//    upload can't happen (offline, or Firebase's rules don't allow answers yet), they wait.
// The last answers in each child's own record (player.log, which syncs with the rest: 200, and 400
// from v41) fill in
// what isn't here: answers from before v37, or from a device still on an older version. Those lines
// have no question text (bf: 1).
import { SKILL, STRANDS, SUBJECTS } from './curriculum.js';
import { dayKey, isLeftOut } from './engine.js';
import { gradeLabel } from './scale.js';
import { VERSION } from './version.js';

export const DB_NAME = 'brain-arcade-answers';
const STORE = 'answers';
const STATE = 'brainArcade.answers';
const GAME_NAMES = { balloons: 'Balloon Pop', chess: 'Chess', monster: 'Monster Munch', rocket: 'Rocket Ride', runway: 'Royal Runway' };

// ---------------------------------------------------------------- entries
export const docOf = (e) => `${e.k}~${dayKey(e.t)}`;
const splitDoc = (doc) => { const i = doc.lastIndexOf('~'); return [doc.slice(0, i), doc.slice(i + 1)]; };
const dayRange = (day) => { const [y, m, d] = day.split('-').map(Number); return [new Date(y, m - 1, d).getTime(), new Date(y, m - 1, d + 1).getTime()]; };
// Two copies of one answer (the same child, the same moment): one kept whole on the device where it
// was answered beats one filled in from the recent-answers list; then the one that knows the second try.
const fullness = (e) => (e.bf ? 0 : 10) + (e.t2 != null ? 2 : 0) + (e.p != null ? 1 : 0);
export function mergeEntries(...lists) {
  const by = new Map();
  for (const list of lists) for (const e of list || []) {
    if (!e?.id || !Number.isFinite(e.t)) continue;
    const have = by.get(e.id);
    if (!have || fullness(e) > fullness(have)) by.set(e.id, e);
  }
  return [...by.values()].sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}
const sameList = (a, b) => a.length === b.length && a.every((e, i) => e.id === b[i].id && fullness(e) === fullness(b[i]));

// The recent-answers list (engine.js keeps each child's last 200) and the retells (the last 50), as
// entries. A level check's answers are the ones from before the check ended.
export function fromLogs(players) {
  const out = [];
  for (const p of players || []) {
    for (const l of p.log || []) {
      if (!Number.isFinite(l?.t)) continue;
      const sub = STRANDS[SKILL[l.s]?.strand]?.subject, sj = sub ? p.subjects?.[sub] : null;
      const lc = !!sj && !l.ag && (sj.placed ? !!sj.placedAt && l.t <= sj.placedAt : true);
      out.push({ id: `${p.id}.${l.t}`, k: p.id, n: p.name, t: l.t, ...(sub ? { sub } : {}), s: l.s, b: l.b, ok: l.ok ? 1 : 0, ms: l.ms, ...(l.dk ? { dk: 1 } : {}), ...(l.ag ? { ag: l.ag } : {}), ...(lc ? { lc: 1 } : {}), bf: 1 });
    }
    for (const r of p.retells || []) {
      if (!Number.isFinite(r?.t)) continue;
      out.push({ id: `${p.id}.${r.t}`, k: p.id, n: p.name, t: r.t, sub: 'reading', s: 'retell', x: 'retell', key: String(r.id ?? ''), q: r.title || '', p: r.text || '', ...(r.self ? { self: r.self } : {}), bf: 1 });
    }
  }
  return out;
}

// ---------------------------------------------------------------- spreadsheets (CSV)
const two = (n) => String(n).padStart(2, '0');
const clock = (t) => { const d = new Date(t); return `${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`; };
const pts = (x) => (Number.isFinite(x) ? Math.round(x * 100) : '');
const grade = (x) => (Number.isFinite(x) ? gradeLabel(x) : '');
const cell = (v) => { const s = v == null ? '' : String(v); return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
// with a byte-order mark first, so Excel reads the emoji and accents right
const csv = (rows) => '﻿' + rows.map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
const partOf = (e) => (e.x === 'speed' ? 'speed round' : e.x === 'retell' ? 'retell' : e.lc ? 'level check' : e.ag === 'r' ? 'second chance (same round)' : e.ag === 'd' ? 'missed before (earlier day)' : 'practice');
export const ANSWER_COLUMNS = [
  ['child', (e) => e.n || e.k],
  ['date', (e) => dayKey(e.t)],
  ['time', (e) => clock(e.t)],
  ['subject', (e) => SUBJECTS[e.sub]?.name || e.sub || ''],
  ['area', (e) => (e.x === 'retell' ? STRANDS.comp?.name || 'Comprehension' : STRANDS[SKILL[e.s]?.strand]?.name || '')],
  ['question type', (e) => (e.x === 'retell' ? 'Retell: what the story was about' : SKILL[e.s]?.name || e.s || '')],
  ['part', partOf],
  // v41: whether it moved the child's level (not: a second chance in the same round, a question that
  // couldn't be heard, or a play session a grown-up left out)
  ['counted for level', (e, c) => (e.x || e.ok == null ? '' : e.ag === 'r' ? 'no: second chance' : e.nc === 'sound' ? 'no: no sound' : c.leftOut(e) ? 'no: left out by a grown-up' : 'yes')],
  ['game', (e) => GAME_NAMES[e.g] || e.g || ''],
  ['together', (e) => (e.tg ? 'yes' : '')],
  ['story', (e) => e.ps || ''],
  ['question', (e) => e.q || ''],
  ['shown', (e) => e.sh || ''],
  ['said aloud', (e) => e.qs || ''],
  ['voice', (e) => ({ ok: 'played', silent: 'no sound', cut: 'cut short' })[e.snd] || ''], // v41: how the read-aloud went
  ['right answer', (e) => e.a ?? ''],
  ['tapped', (e) => (e.dk ? 'Not sure' : e.p ?? '')],
  ['right first try', (e) => (e.x === 'retell' || e.ok == null ? '' : e.ok ? 1 : 0)],
  ['second try', (e) => (e.t2 == null ? '' : e.t2 ? 'right' : 'wrong')],
  ['second tapped', (e) => e.p2 ?? ''],
  ['helped', (e) => (e.hp ? 'yes' : '')],
  ['seconds', (e) => (Number.isFinite(e.ms) ? (e.ms / 1000).toFixed(1) : '')],
  ['difficulty', (e) => pts(e.b)],
  ['difficulty grade', (e) => grade(e.b)],
  ['level before', (e) => pts(e.lv)],
  ['level before grade', (e) => grade(e.lv)],
  ['self check', (e) => e.self || ''],
  ['round', (e) => (e.r ? `${dayKey(e.r)} ${clock(e.r).slice(0, 5)}` : '')],
  ['skill id', (e) => e.s || ''],
  ['question id', (e) => e.key || ''],
  ['device', (e) => e.dv || ''],
  ['version', (e) => e.v || ''],
  ['note', (e) => (e.bf ? 'from the recent-answers list (no question text)' : '')],
];
const byChild = (a, b) => (a.n || a.k || '').localeCompare(b.n || b.k || '') || a.t - b.t;
// players: the children's records, for the play sessions a grown-up left out (player.skip)
export function answersCSV(entries, players = []) {
  const kids = new Map(players.map((p) => [p.id, p]));
  const c = { leftOut: (e) => { const p = kids.get(e.k); return !!p && isLeftOut(p, e); } };
  return csv([ANSWER_COLUMNS.map(([h]) => h), ...[...entries].sort(byChild).map((e) => ANSWER_COLUMNS.map(([, f]) => f(e, c)))]);
}

// Read to me (every read of every story, and the made-up words checks) and the grown-ups' one-minute
// read-aloud checks, from the children's own records (kept there in full).
export const READ_COLUMNS = ['child', 'date', 'time', 'what', 'story', 'step or passage grade', 'read', 'words read', 'errors', 'words right', 'seconds', 'words correct per minute', 'accuracy %', 'missed words', 'letter sounds right (a minute)', 'whole words (a minute)', 'words tried', 'reads like'];
export function readsCSV(players) {
  const rows = [];
  for (const p of players || []) {
    const row = (t, cells) => rows.push({ n: p.name, t, cells: [p.name, dayKey(t), clock(t), ...cells] });
    const ra = p.readAloud;
    for (const [id, s] of Object.entries(ra?.stories || {})) {
      for (const series of [...(s.past || []), s.reads || []]) {
        series.forEach((r, i) => row(r.t, ['Read to me', s.title || id, s.step || '', i + 1, r.read, r.errors, r.right, r.secs, r.wcpm, r.acc, (r.missed || []).join(' '), '', '', '', '']));
      }
    }
    for (const c of ra?.checks || []) row(c.t, ['Made-up words check', '', '', '', '', '', '', c.secs, '', '', '', c.cls, c.whole, c.words, '']);
    for (const f of p.fluency || []) row(f.t, ['One-minute read-aloud check', f.title || f.id || '', grade(f.g), '', f.words ?? '', f.errors ?? '', f.words != null && f.errors != null ? f.words - f.errors : '', 60, f.wcpm, f.acc, '', '', '', '', grade(f.ge)]);
  }
  rows.sort((a, b) => (a.n || '').localeCompare(b.n || '') || a.t - b.t);
  return rows.length ? csv([READ_COLUMNS, ...rows.map((r) => r.cells)]) : '';
}

// ---------------------------------------------------------------- where entries are kept on a device
export function memoryStore() {
  const m = new Map();
  return {
    put: async (list) => { for (const e of list) m.set(e.id, JSON.parse(JSON.stringify(e))); },
    all: async () => [...m.values()],
    keys: async () => [...m.keys()],
    range: async (k, t0, t1) => [...m.values()].filter((e) => e.k === k && e.t >= t0 && e.t < t1),
    clear: async () => m.clear(),
  };
}
// IndexedDB, keyed by entry id, with an index on (child, time). Without IndexedDB (or if it can't
// open), entries are kept in memory until the page closes.
export function idbStore(name = DB_NAME) {
  const mem = memoryStore();
  let dbp = null;
  const open = () => (dbp ||= new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') { resolve(null); return; }
    let r;
    try { r = indexedDB.open(name, 1); } catch { resolve(null); return; }
    r.onupgradeneeded = () => { r.result.createObjectStore(STORE, { keyPath: 'id' }).createIndex('kt', ['k', 't']); };
    r.onsuccess = () => {
      const db = r.result;
      db.onclose = () => { dbp = null; };
      db.onversionchange = () => { db.close(); dbp = null; };
      resolve(db);
    };
    r.onerror = () => resolve(null);
    r.onblocked = () => resolve(null);
  }));
  const run = async (mode, fn, fallback, again = true) => {
    const db = await open();
    if (!db) return fallback();
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const req = fn(tx.objectStore(STORE));
        tx.oncomplete = () => resolve(req?.result);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error || new Error('aborted'));
      });
    } catch (e) {
      if (!again) throw e;
      dbp = null; // the connection was lost (iOS does this to a page left in the background): open it again
      return run(mode, fn, fallback, false);
    }
  };
  return {
    put: (list) => run('readwrite', (os) => { for (const e of list) os.put(e); }, () => mem.put(list)),
    all: () => run('readonly', (os) => os.getAll(), () => mem.all()),
    keys: () => run('readonly', (os) => os.getAllKeys(), () => mem.keys()),
    range: (k, t0, t1) => run('readonly', (os) => os.index('kt').getAll(IDBKeyRange.bound([k, t0], [k, t1], false, true)), () => mem.range(k, t0, t1)),
    clear: () => run('readwrite', (os) => os.clear(), () => mem.clear()),
  };
}

// ---------------------------------------------------------------- the family's copy (Firestore)
const toDoc = (o) => ({ fields: { d: { stringValue: o.d }, rev: { integerValue: String(o.rev) }, t: { integerValue: String(o.t) }, dev: { stringValue: o.dev } } });
const fromDoc = (doc) => ({ d: doc?.fields?.d?.stringValue || '', rev: Number(doc?.fields?.rev?.integerValue || 0), ut: doc?.updateTime });
const parse = (d) => { try { const x = JSON.parse(d || '[]'); return Array.isArray(x) ? x : []; } catch { return []; } };
const isConflict = (e) => e?.code === 'FAILED_PRECONDITION' || e?.code === 'ALREADY_EXISTS' || e?.status === 409;
const whyNot = (e) => (e?.status === 403 || e?.code === 'PERMISSION_DENIED' ? 'rules' : e?.offline ? 'offline' : String(e?.message || e));
// A promise that gives up after ms (a stalled connection would otherwise keep a grown-up waiting)
export const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Object.assign(new Error('no answer from the internet'), { offline: true })), ms))]);
// req: a signed-in Firestore request (sync.js request: method, path, body, query; null for 404)
export async function familyEntries(req, fam) {
  const out = [];
  let token = '';
  for (let page = 0; page < 500; page++) {
    const j = await req('GET', `${fam}/answers`, null, `?pageSize=300${token ? `&pageToken=${encodeURIComponent(token)}` : ''}`);
    for (const d of j?.documents || []) out.push(...parse(fromDoc(d).d));
    token = j?.nextPageToken || '';
    if (!token) break;
  }
  return out;
}

// ---------------------------------------------------------------- the answer log
// db: memoryStore() or idbStore(); storage: localStorage (or a stand-in), for what waits to go up.
export function createAnswerLog({ db = memoryStore(), storage = null, now = () => Date.now(), version = VERSION } = {}) {
  let state = null, chain = Promise.resolve(), busy = null;
  const st = () => {
    if (!state) { try { state = JSON.parse(storage?.getItem(STATE) || 'null') || {}; } catch { state = {}; } }
    state.dv ||= 'd' + Math.floor(Math.random() * 2 ** 40).toString(36);
    state.dirty ||= {};
    return state;
  };
  const save = () => { try { storage?.setItem(STATE, JSON.stringify(st())); } catch { /* full */ } };
  // writes to the device's store, one after another
  const later = (fn) => (chain = chain.then(fn).catch((e) => { st().err = 'device: ' + (e?.message || e); save(); }));
  const keep = (list) => {
    if (!list.length) return;
    const s = st();
    for (const d of new Set(list.map(docOf))) s.dirty[d] = (s.dirty[d] || 0) + 1;
    save();
    const copies = list.map((e) => ({ ...e }));
    later(() => db.put(copies));
  };
  const log = {
    // engine.js's sink: a new answer, and the same answer again once its second try is known
    add(e) { e.v ??= version; e.dv ??= st().dv; keep([e]); },
    update(e) { keep([e]); },
    // what the children's recent-answers lists have that isn't kept here yet (answers from before v37,
    // or from a device on an older version)
    async fill(players) {
      await chain;
      let have;
      try { have = new Set((await db.keys()) || []); } catch { return 0; } // the device's store can't be read now: the next start tries again
      const add = fromLogs(players).filter((e) => !have.has(e.id));
      keep(add);
      return add.length;
    },
    async local() { await chain; return (await db.all()) || []; },
    // Every answer there is: the family's (with sync on), this device's, and the recent-answers lists.
    // With sync on, only this family's children's answers from this device.
    async gather({ players, req = null, fam = null }) {
      await chain;
      const ids = new Set((players || []).map((p) => p.id));
      let theirs = [], err = '', mine = [];
      try { mine = ((await db.all()) || []).filter((e) => !fam || ids.has(e.k)); } catch { /* the device's store could not be read: the family's copy and the logs still are */ }
      if (req && fam) { try { theirs = await within(familyEntries(req, fam), 25000); } catch (e) { err = whyNot(e); } }
      return { entries: mergeEntries(theirs, mine, fromLogs(players)), err, family: !!(req && fam) && !err };
    },
    // Send what's waiting to the family's records (after each round of family sync). kids: the ids of
    // the family's children (answers of any other child stay on this device).
    upload({ req, fam, kids = null }) {
      if (!req || !fam) return Promise.resolve({ skipped: true });
      if (busy) return busy;
      busy = (async () => {
        await chain;
        const s = st();
        let sent = 0;
        for (const doc of Object.keys(s.dirty)) {
          const n = s.dirty[doc], [k, day] = splitDoc(doc);
          if (kids && !kids.has(k)) continue;
          const mine = (await db.range(k, ...dayRange(day))) || [];
          const path = `${fam}/answers/${doc}`;
          for (let tries = 0; mine.length; tries++) {
            const have = await req('GET', path);
            const old = have ? fromDoc(have) : null, theirs = mergeEntries(parse(old?.d));
            const merged = mergeEntries(theirs, mine);
            if (old && sameList(merged, theirs)) break; // nothing new for the family
            try {
              await req('PATCH', path, toDoc({ d: JSON.stringify(merged), rev: (old?.rev || 0) + 1, t: now(), dev: s.dv }), old ? `?currentDocument.updateTime=${encodeURIComponent(old.ut)}` : '?currentDocument.exists=false');
              sent += merged.length - theirs.length;
              break;
            } catch (e) {
              if (tries < 3 && isConflict(e)) continue; // another device wrote it in between: read it again
              throw e;
            }
          }
          if (s.dirty[doc] === n) delete s.dirty[doc]; // (unless more came in meanwhile)
          save();
        }
        s.err = '';
        s.sentAt = now();
        save();
        return { sent };
      })().catch((e) => { st().err = whyNot(e); save(); return { error: st().err }; }).finally(() => { busy = null; });
      return busy;
    },
    status() { const s = st(); return { waiting: Object.keys(s.dirty).length, err: s.err || '', sentAt: s.sentAt || 0 }; },
    // Erase everything (parent.js): this device's answers go too (the family's copy stays)
    async clear() { await chain; await db.clear(); const s = st(); s.dirty = {}; s.err = ''; save(); },
    idle: () => Promise.all([chain, busy]),
  };
  return log;
}

// The game's own log (the browser's IndexedDB); in Node (tests, tools), a log kept in memory.
const inBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';
export const answerLog = createAnswerLog(inBrowser ? { db: idbStore(), storage: window.localStorage } : {});
if (inBrowser && window.__BA_TEST) window.__BA_TEST.answers = answerLog;
