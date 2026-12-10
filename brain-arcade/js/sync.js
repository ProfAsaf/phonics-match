// Family sync: the family's games kept the same on every device, through the family's own small
// Firebase project (Cloud Firestore, with anonymous sign-in), called over plain HTTPS: no Firebase
// library. A device joins with the family code, four words and a number that the first device makes
// up. Anyone with the code can see and change the family's games, so it stays with the grown-ups.
//
// What syncs: each child (a record each: families/<id>/players/<child>) and the family's shared
// things (families/<id>/shared/family: the garden's stars, team days and quests). Every answer
// (answers.js) goes to families/<id>/answers/<child>~<day>, sent after each round of syncing
// (afterCycle) and never read back by sync itself. What stays on each
// device: its settings (voice, sound, music), the letter-sound recordings, and this file's own state
// (localStorage brainArcade.sync, with the last synced copy of each record in brainArcade.syncBase).
//
// A round of syncing (cycle) reads every record, then for each one: the same here and there → done;
// changed only there → taken here; changed only here → sent; changed on both since they last agreed
// → merged (merge.js), kept here and sent. A send names the version it replaces (Firestore's
// updateTime), so if another device wrote in between, it fails and the next round merges again.
// Changes are applied only when the app says it's a safe moment (not in the middle of a round).
// A removed child is sent as a tombstone (gone), so the other devices remove them too.
import { merge3 } from './merge.js';
import { DEFAULT_PLAYER_SETTINGS } from './store.js';

const WORDS = ('apple arrow badge banjo beach berry bison bloom brick brook bunny cabin cactus camel candy canoe cedar chalk cherry cider cliff clock '
  + 'cloud clover comet coral cotton crane crown daisy delta dingo dolphin dragon drum eagle ember falcon fern fiddle flame flute forest fossil '
  + 'frost galaxy garden gecko ginger glacier globe goose grape harbor hazel hedge heron hippo honey igloo island ivy jade jaguar jelly jungle '
  + 'kayak kettle kiwi koala ladder lagoon lemon lilac lily llama lotus magnet mango maple marble meadow melon mint moose moss muffin nectar '
  + 'noodle oak ocean olive orbit otter owl panda papaya parrot peach pearl pebble pepper piano pickle pilot planet plum pony poppy prism '
  + 'puffin pumpkin quail quartz rabbit radar raven reef ribbon river robin rocket ruby saddle sage salmon saturn shell silver sloth snow '
  + 'sparrow spruce squid stone storm sugar summer sunset swan taco tiger tomato topaz tulip tundra turtle valley velvet violet volcano waffle '
  + 'walnut walrus whale willow wolf yak yarn zebra').split(' ');

export const normCode = (s) => String(s || '').toLowerCase().replace(/([a-z])(\d)/g, '$1 $2').replace(/[^a-z0-9]+/g, ' ').trim();
export function newCode(rng = Math.random) {
  const w = () => WORDS[Math.floor(rng() * WORDS.length)];
  return `${w()} ${w()} ${w()} ${w()} ${10 + Math.floor(rng() * 90)}`;
}
export const codeLooksRight = (s) => /^([a-z]+ ){4}\d{2}$/.test(normCode(s));
export async function familyId(code) {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('brain-arcade family:' + normCode(code))));
  return [...h.slice(0, 20)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Firestore's typed fields, for the few kinds a record uses
const enc = (o) => ({ fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? { stringValue: v } : typeof v === 'boolean' ? { booleanValue: v } : { integerValue: String(Math.round(v || 0)) }])) });
function dec(doc) {
  const o = { id: doc.name.split('/').pop(), ut: doc.updateTime };
  for (const [k, v] of Object.entries(doc.fields || {})) o[k] = 'stringValue' in v ? v.stringValue : 'booleanValue' in v ? v.booleanValue : 'integerValue' in v ? Number(v.integerValue) : null;
  return o;
}
const lastT = (p) => Math.max(0, ...(p?.log || []).map((l) => l.t || 0));
function replaceInPlace(target, src) {
  for (const k of Object.keys(target)) if (!(k in src)) delete target[k];
  Object.assign(target, src);
}
const withDefaults = (p) => { p.settings = { ...DEFAULT_PLAYER_SETTINGS, ...p.settings }; return p; };
// JSON with every object's keys in order, so the same record always reads the same
export const canon = (v) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.keys(x).sort().reduce((o, key) => { o[key] = x[key]; return o; }, {}) : x));

// getData(): the saved data ({ players, family }); onChange(ids): called after changes from other
// devices were applied (save, and redraw what's on screen); canApply(): whether now is a safe moment;
// storage: localStorage (or a stand-in in tests); fetchFn: fetch; config: { apiKey, projectId } (or a function
// that gives it, read each time); afterCycle: after each round of syncing that ran (answers.js sends
// the answers waiting on this device; its troubles are its own, never sync's).
export function createSync({ getData, onChange = () => {}, canApply = () => true, storage, fetchFn, config, now = () => Date.now(), rng = Math.random, afterCycle = null }) {
  const STATE = 'brainArcade.sync', BASES = 'brainArcade.syncBase';
  let state = null, running = null, timer = null;
  const st = () => {
    if (!state) { try { state = JSON.parse(storage.getItem(STATE)) || {}; } catch { state = {}; } }
    state.dev ||= 'd' + Math.floor(rng() * 1e12).toString(36);
    state.deleted ||= {};
    return state;
  };
  const saveState = () => { try { storage.setItem(STATE, JSON.stringify(st())); } catch { /* full */ } };
  const loadBases = () => { try { return JSON.parse(storage.getItem(BASES)) || {}; } catch { return {}; } };
  const saveBases = (b) => { try { storage.setItem(BASES, JSON.stringify(b)); } catch { /* full */ } };
  const cfg = () => (typeof config === 'function' ? config() : config) || {};
  const configured = () => !!(cfg().apiKey && cfg().projectId);
  const on = () => configured() && !!st().fid;

  // ---------------------------------------------------------------- sign-in and requests
  // a request that couldn't go out at all (no internet) says so in words a grown-up can use
  const net = (url, opts) => fetchFn(url, opts).catch(() => { throw Object.assign(new Error('no internet connection'), { offline: true }); });
  async function token(fresh = false) {
    const s = st();
    if (!fresh && s.idToken && s.idExp > now() + 60000) return s.idToken;
    if (s.refresh) {
      const r = await net(`https://securetoken.googleapis.com/v1/token?key=${cfg().apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(s.refresh)}` });
      if (r.ok) {
        const j = await r.json();
        Object.assign(s, { idToken: j.id_token, refresh: j.refresh_token, idExp: now() + Number(j.expires_in) * 1000 });
        saveState();
        return s.idToken;
      }
    }
    const r = await net(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${cfg().apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }) });
    if (!r.ok) throw new Error(`Could not sign in to the family's games (${r.status}). Is Anonymous sign-in turned on in Firebase?`);
    const j = await r.json();
    Object.assign(s, { idToken: j.idToken, refresh: j.refreshToken, idExp: now() + Number(j.expiresIn) * 1000 });
    saveState();
    return s.idToken;
  }
  async function call(method, path, body, query = '', again = true) {
    const url = `https://firestore.googleapis.com/v1/projects/${cfg().projectId}/databases/(default)/documents/${path}${query}`;
    const r = await net(url, { method, headers: { Authorization: 'Bearer ' + (await token()), 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    if (r.status === 401 && again) { await token(true); return call(method, path, body, query, false); }
    if (r.status === 404) return null;
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      const e = new Error(j.error?.message || `HTTP ${r.status}`);
      e.status = r.status;
      e.code = j.error?.status;
      throw e;
    }
    return j;
  }
  const isConflict = (e) => e.code === 'FAILED_PRECONDITION' || e.code === 'ALREADY_EXISTS' || e.status === 409;
  const put = (path, doc, ut) => call('PATCH', path, enc(doc), ut ? `?currentDocument.updateTime=${encodeURIComponent(ut)}` : '?currentDocument.exists=false');

  // ---------------------------------------------------------------- one round of syncing
  async function cycleOnce(force) {
    if (!force && !canApply()) return { skipped: 'busy' }; // (asked again once the records have arrived)
    const s = st(), fid = s.fid;
    const list = (await call('GET', `families/${fid}/players`, null, '?pageSize=300'))?.documents || [];
    const sharedDoc = await call('GET', `families/${fid}/shared/family`);
    if (!force && !canApply()) return { skipped: 'busy' };
    if (st().fid !== fid) return { skipped: 'left' };
    const data = getData(), bases = loadBases(), sends = [], changed = [];
    const remote = new Map(list.map((d) => { const x = dec(d); return [x.id, x]; }));
    const local = new Map(data.players.map((p) => [p.id, p]));
    const adopt = !!s.adopt;
    // One record (obj, changed in place) against its copy there (r). Compared as canon() text, the
    // same whatever order its keys were written in. fix: fills in what a record here always has.
    const plan = (key, path, r, obj, fix, mineNewer) => {
      const base = bases[key], mine = canon(obj);
      const send = (d) => sends.push({ path, ut: r ? r.ut : null, doc: { d, rev: (r?.rev || 0) + 1, t: now(), dev: s.dev }, done: () => { bases[key] = d; } });
      if (!r) { send(mine); return; }
      const got = fix(JSON.parse(r.d)), theirs = canon(got);
      if (mine === theirs) { bases[key] = mine; return; }
      if (adopt || mine === base) { replaceInPlace(obj, got); bases[key] = theirs; changed.push(key); return; } // changed only there
      if (theirs === base) { send(mine); return; } // changed only here
      replaceInPlace(obj, fix(merge3(base ? JSON.parse(base) : undefined, JSON.parse(mine), got, mineNewer(got)))); // both
      changed.push(key);
      send(canon(obj));
    };
    for (const id of new Set([...local.keys(), ...remote.keys(), ...Object.keys(s.deleted)])) {
      const r = remote.get(id), p = local.get(id), path = `families/${fid}/players/${id}`;
      if (s.deleted[id]) { // removed on this device: tell the others
        if (r && !r.gone) sends.push({ path, ut: r.ut, doc: { d: '', rev: (r.rev || 0) + 1, t: now(), gone: true, dev: s.dev }, done: () => { delete bases[id]; delete s.deleted[id]; } });
        else { delete s.deleted[id]; delete bases[id]; }
        continue;
      }
      if (r?.gone) { if (p) { data.players = data.players.filter((x) => x.id !== id); changed.push(id); } delete bases[id]; continue; }
      if (r && !p) { const got = withDefaults(JSON.parse(r.d)); data.players.push(got); bases[id] = canon(got); changed.push(id); continue; }
      plan(id, path, r, p, withDefaults, (got) => lastT(p) >= lastT(got));
    }
    // the family's shared things: the same, for one record
    data.family ||= { stars: 0 };
    const fr = sharedDoc ? dec(sharedDoc) : null;
    plan('#family', `families/${fid}/shared/family`, fr, data.family, (x) => x, () => false); // what isn't added up (the last team game picked): the copy there's
    s.adopt = false;
    saveBases(bases);
    saveState();
    if (changed.length) onChange(changed);
    let conflicts = 0;
    for (const x of sends) {
      try { await put(x.path, x.doc, x.ut); x.done(); } catch (e) { if (isConflict(e)) conflicts++; else throw e; }
    }
    saveBases(bases);
    s.last = now();
    s.error = '';
    saveState();
    return { changed, sent: sends.length - conflicts, conflicts };
  }
  // a few seconds after a save (several saves in a row: one round of syncing)
  function soon(ms = 5000) {
    if (!on()) return;
    clearTimeout(timer);
    timer = setTimeout(() => cycle(), ms);
    timer?.unref?.(); // (in Node, for the tests: a waiting retry doesn't keep the process alive)
  }
  async function cycle({ force = false } = {}) {
    if (!on()) return { skipped: 'off' };
    if (running && force) await running; // Sync now: not the answer of a round that was waiting anyway
    if (running) return running;
    running = (async () => {
      try {
        let res = await cycleOnce(force);
        if (res.conflicts) res = await cycleOnce(force); // someone wrote in between: merge again
        if (res.skipped === 'busy') soon(20000); // in the middle of a round: again in a little while
        // (waited for at most 20 s: a stalled upload carries on by itself and never holds up syncing)
        if (!res.skipped && afterCycle) await Promise.race([Promise.resolve().then(afterCycle).catch(() => {}), new Promise((r) => setTimeout(r, 20000))]);
        return res;
      } catch (e) {
        st().error = e.message;
        saveState();
        return { error: e.message };
      } finally { running = null; }
    })();
    return running;
  }

  return {
    configured, on,
    code: () => st().code || '',
    // for answers.js: the family's place in Firestore, and a signed-in request there (null for 404)
    familyPath: () => (on() ? `families/${st().fid}` : null),
    request: (method, path, body = null, query = '') => call(method, path, body, query),
    status: () => ({ on: on(), code: st().code || '', last: st().last || 0, error: st().error || '' }),
    soon,
    cycle,
    removed(id) { if (!on()) return; st().deleted[id] = now(); saveState(); },
    // Start: this device's games become the family's, under a new code.
    async start() {
      if (!configured()) throw new Error('Family sync is not set up in this version.');
      for (let k = 0; k < 3; k++) {
        const code = newCode(rng), fid = await familyId(code);
        try { await put(`families/${fid}`, { made: now() }, null); } catch (e) { if (isConflict(e)) continue; throw e; }
        Object.assign(st(), { code, fid, adopt: false, deleted: {}, last: 0, error: '' });
        saveBases({});
        saveState();
        await cycle({ force: true });
        return code;
      }
      throw new Error('Could not make a family code. Try again.');
    },
    // Join: the family's games replace this device's (after the grown-up has agreed to that). Nothing
    // here changes until the family's games have arrived.
    async join(code) {
      if (!configured()) throw new Error('Family sync is not set up in this version.');
      if (!codeLooksRight(code)) throw new Error('A family code is four words and a number, like "maple tiger cloud river 42".');
      const fid = await familyId(code);
      if (!(await call('GET', `families/${fid}`))) throw new Error('No family has that code. Check the four words and the number.');
      const list = (await call('GET', `families/${fid}/players`, null, '?pageSize=300'))?.documents || [];
      const shared = await call('GET', `families/${fid}/shared/family`);
      const data = getData(), bases = {};
      data.players = list.map(dec).filter((r) => !r.gone && r.d).map((r) => { const p = withDefaults(JSON.parse(r.d)); bases[r.id] = canon(p); return p; });
      const fam = shared ? dec(shared) : null;
      data.family = fam?.d ? JSON.parse(fam.d) : { stars: 0 };
      if (fam?.d) bases['#family'] = canon(data.family);
      Object.assign(st(), { code: normCode(code), fid, adopt: false, deleted: {}, last: now(), error: '' });
      saveBases(bases);
      saveState();
      onChange(['*']);
      return { players: data.players.length };
    },
    leave() { const s = st(); for (const k of ['code', 'fid', 'adopt', 'last', 'error']) delete s[k]; s.deleted = {}; saveBases({}); saveState(); },
  };
}
