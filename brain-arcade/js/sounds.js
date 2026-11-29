// Letter sounds: recordings of each speech sound (/m/, /a/, /sh/ ...) for Blend it and Sound boxes.
// An AI voice can't say a bare sound well, so these are a person's recordings, kept on the device
// and never published:
// - Phonics Match's recordings, when this device has them. It is the same site
//   (profasaf.github.io), so its IndexedDB 'phonics-audio' is readable here; its clips are named
//   s-<sound>. This game only reads it, and never creates or changes it.
// - Or a letter-sounds file imported in the grown-ups' Settings (Phonics Match's Recordings →
//   Export makes one), kept in this game's own IndexedDB.
// Sound ids are Phonics Match's: short vowels a e i o u, the consonants, sh ch th dh (as in this)
// ks (x) kw (qu) ng ngk (nk), ay ee ie oa ue oo ar or er, and the endings iz (-es) ing id (-ed).

export const SOUND_IDS = ['a', 'e', 'i', 'o', 'u', 'b', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'w', 'y', 'z', 'ks', 'kw',
  'sh', 'ch', 'th', 'dh', 'ng', 'ngk', 'ay', 'ee', 'ie', 'oa', 'ue', 'oo', 'ar', 'or', 'er', 'iz', 'ing', 'id'];
const KNOWN = new Set(SOUND_IDS);
const OWN_DB = 'brain-arcade-sounds';
const PM_DB = 'phonics-audio';

let urls = new Map(); // sound id → object URL
let from = { own: 0, pm: 0 };
let loading = null;
let version = 0; // bumps when the sounds change, for callers that cache what's available

const req2p = (r) => new Promise((resolve, reject) => { r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });

// Open a database; with create false, one that doesn't exist yet is left uncreated.
function openDB(name, create) {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') { resolve(null); return; }
    let r;
    try { r = create ? indexedDB.open(name, 1) : indexedDB.open(name); } catch { resolve(null); return; }
    r.onupgradeneeded = () => {
      if (create) r.result.createObjectStore('clips');
      else r.transaction.abort(); // not on this device: don't make an empty one
    };
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => resolve(null);
    r.onblocked = () => resolve(null);
  });
}

// { id → ArrayBuffer } of the s-* clips in a store
async function readClips(db, storeName, pick = (v) => v) {
  const out = new Map();
  if (!db || !db.objectStoreNames.contains(storeName)) return out;
  try {
    const tx = db.transaction(storeName, 'readonly');
    const st = tx.objectStore(storeName);
    const keys = await req2p(st.getAllKeys(IDBKeyRange.bound('s-', 's-￿')));
    for (const k of keys) {
      const id = String(k).slice(2);
      if (!KNOWN.has(id)) continue;
      const v = pick(await req2p(st.get(k)));
      if (v instanceof ArrayBuffer || ArrayBuffer.isView(v)) out.set(id, v);
      else if (v instanceof Blob) out.set(id, await v.arrayBuffer());
    }
  } catch (e) { console.warn('letter sounds', e); }
  return out;
}

// A short tone for each sound, so the UI test can play Blend it without recordings.
function fakeWav(k) {
  const rate = 8000, n = Math.round(rate * 0.25), buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
  const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.round(Math.sin((i / rate) * 2 * Math.PI * (300 + k * 20)) * 6000), true);
  return buf;
}

export function loadSounds({ force = false } = {}) {
  if (loading && !force) return loading;
  loading = (async () => {
    const next = new Map();
    const fake = typeof window !== 'undefined' && window.__BA_TEST?.fakeSounds;
    let own = new Map(), pm = new Map();
    if (fake) SOUND_IDS.slice(0, fake === true ? SOUND_IDS.length : fake).forEach((id, k) => own.set(id, fakeWav(k)));
    else {
      const [a, b] = await Promise.all([openDB(OWN_DB, true), openDB(PM_DB, false)]);
      own = await readClips(a, 'clips', (v) => v?.wav ?? v);
      pm = await readClips(b, 'audio');
      a?.close(); b?.close();
    }
    for (const u of urls.values()) URL.revokeObjectURL(u);
    for (const [id, buf] of pm) next.set(id, buf);
    for (const [id, buf] of own) next.set(id, buf); // an imported file wins
    urls = new Map([...next].map(([id, buf]) => [id, URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }))]));
    from = { own: own.size, pm: [...pm.keys()].filter((id) => !own.has(id)).length };
    version++;
    return urls.size;
  })();
  return loading;
}

export const hasSound = (id) => urls.has(id);
export const soundURL = (id) => urls.get(id) || null;
export const soundsVersion = () => version;
export function soundsInfo() {
  return { n: urls.size, of: SOUND_IDS.length, own: from.own, pm: from.pm, missing: SOUND_IDS.filter((id) => !urls.has(id)) };
}

// A letter-sounds file: Phonics Match's recordings export, {"kind":"phonics-recordings","clips":[{id:"s-a", wav:"<base64>"}...]}.
// Only the letter sounds are taken. Returns how many were saved.
export async function importSounds(text) {
  let d;
  try { d = JSON.parse(text); } catch { throw new Error('That file could not be read. Pick the letter-sounds file (.json) made by Phonics Match.'); }
  const clips = (Array.isArray(d?.clips) ? d.clips : []).filter((c) => /^s-/.test(c?.id) && KNOWN.has(c.id.slice(2)) && typeof c.wav === 'string');
  if (!clips.length) throw new Error('No letter sounds found in that file.');
  const db = await openDB(OWN_DB, true);
  if (!db) throw new Error('This browser can’t save the sounds.');
  const tx = db.transaction('clips', 'readwrite');
  const st = tx.objectStore('clips');
  for (const c of clips) {
    const bytes = Uint8Array.from(atob(c.wav), (ch) => ch.charCodeAt(0));
    st.put({ wav: bytes.buffer, from: String(c.from || 'file').slice(0, 200), t: Date.now() }, c.id);
  }
  await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error); });
  db.close();
  await loadSounds({ force: true });
  return clips.length;
}

// Remove the imported sounds (Phonics Match's own recordings stay as they are).
export async function clearImportedSounds() {
  const db = await openDB(OWN_DB, true);
  if (db) {
    const tx = db.transaction('clips', 'readwrite');
    tx.objectStore('clips').clear();
    await new Promise((r) => { tx.oncomplete = r; tx.onerror = r; tx.onabort = r; });
    db.close();
  }
  return loadSounds({ force: true });
}
