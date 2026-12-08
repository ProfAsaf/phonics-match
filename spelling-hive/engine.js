/* Learning engine: word info, spaced-repetition schedule, error analysis, speech, sounds, storage. */
(function(){
const E = window.E = {};

/* ---------- dates ---------- */
const pad = n => String(n).padStart(2, "0");
E.dayStr = (d = new Date()) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
E.today = () => E.dayStr();
E.addDays = (s, n) => { const [y, m, d] = s.split("-").map(Number); return E.dayStr(new Date(y, m - 1, d + n)); };
E.daysBetween = (a, b) => { const p = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d).getTime(); }; return Math.round((p(b) - p(a)) / 864e5); };
E.beeDate = () => S.settings.beeDate || ML.bee || "";
E.daysToBee = () => E.beeDate() ? E.daysBetween(E.today(), E.beeDate()) : null;
/* Bee plan: when the bee is a week away or less, every word gets a quick check first (spell it cold, then fix it on the spot),
   and the time goes to the words she missed. Words she knew cold come back once, for a final check before the bee. */
E.cram = () => { const d = E.daysToBee(); return d !== null && d >= 0 && d <= 7; };
E.round = () => Math.max(20, S.settings.sessionSize || 0);
E.planCounts = () => {
  const o = {unchecked: 0, knew: 0, learned: 0, practicing: 0};
  S.list.forEach(w => { const p = E.p(w); if (!p || (!p.i && !p.n)) o.unchecked++; else if (p.ck) o.knew++; else if (p.b >= 4) o.learned++; else o.practicing++; });
  o.checked = S.list.length - o.unchecked; return o;
};
E.finalDay = w => { const d = E.daysToBee(), span = Math.max(1, d - 1), idx = Math.max(0, S.list.findIndex(x => E.key(x) === E.key(w))); return E.addDays(E.today(), Math.min(Math.max(1, d - 1), 1 + idx % span)); };

/* ---------- word bank ---------- */
const BANK = E.BANK = {};
for (const raw of window.BANK_RAW.split("\n")) {
  const line = raw.replace(/\r$/, "");
  if (!line.trim()) continue;
  const [w, syl, pos, def, sent, tip, hard, tags, origin, say] = line.split("|");
  BANK[w.toLowerCase()] = {w, syl, pos, def, sent, tip, hard: hard ? hard.split(",") : [], tags: tags ? tags.split(" ") : [], origin, say, src: "bank"};
}

/* ---------- state ---------- */
const ML = window.MY_LIST || {v: 1, order: Object.values(BANK).map(b => b.w), known: [], groups: []};
E.MY_LIST = ML;
const DEFAULT_SETTINGS = {name: "", beeDate: "", newPerDay: 0, sessionSize: 15, voice: "", rate: 0.85, kb: "qwerty", sounds: true, autoSay: true, natural: true, answer: "type", teach: true, u: 0};
const S = window.S = {v: 1, settings: {...DEFAULT_SETTINGS}, list: ML.order.slice(), listU: 0, listV: ML.v, seedV: 0, custom: {}, prog: {}, log: {}, best: 0};
E.key = w => w.toLowerCase().trim();

E.info = function(w){
  const k = E.key(w), b = BANK[k], c = S.custom[k];
  const base = c ? {...(b || {}), ...c} : (b ? {...b} : {w});
  base.w = base.w || w;
  if (!base.syl) base.syl = window.chunkWord(base.w);
  if (!b && !c) { const auto = window.detectPatterns(base.w, new Set(S.list.map(E.key))); base.tags = auto.tags; base.hard = auto.parts; }
  else { base.tags = base.tags || []; if (!base.hard || !base.hard.length) base.hard = window.detectPatterns(base.w).parts; }
  base.homos = window.homophonesOf(base.w);
  const ts = window.TIP_SAY && window.TIP_SAY[k];   // the trick as the voice says it, unless the trick was edited
  if (ts && b && base.tip === b.tip) base.tipSay = ts;
  const fun = window.FUN && window.FUN[k];   // her words' funny tricks (words.js): what the screen shows, and what is said
  if (fun) { base.fun = fun.show; base.funSay = fun.say; }
  base.rich = !!(base.tip && base.def);
  return base;
};

/* ---------- schedule ---------- */
const INTERVALS = [0, 1, 2, 4, 7, 14, 30];
E.LEVELS = ["New", "Seen", "Learning", "Getting it", "Strong", "Mastered", "Mastered"];
E.p = w => S.prog[E.key(w)];
E.ensure = w => S.prog[E.key(w)] || (S.prog[E.key(w)] = {b: 0, due: "", n: 0, c: 0, f: 0, l: 0, s: 0, t: 0, i: "", st: 0, x: [], h: {}});
E.status = w => { const p = E.p(w); if (!p || (!p.i && !p.n)) return "new"; if (p.b >= 5) return "mastered"; if (p.b >= 3) return "review"; return "learning"; };
E.isDue = w => { const p = E.p(w); return !!(p && p.i && p.due && p.due <= E.today()); };
E.acc = w => { const p = E.p(w); return p && p.n ? p.c / p.n : null; };
E.tricky = w => { const p = E.p(w); if (!p) return false; return !!(p.st || p.l >= 2 || (p.n >= 3 && p.c / p.n < 0.7) || (p.n && p.s === 0 && p.x.length)); };
E.interval = b => { const d = E.daysToBee(); const cap = d && d > 0 ? Math.max(1, Math.floor(d / 2)) : 999; return Math.min(INTERVALS[Math.min(b, 6)], cap); };

E.newPerDay = function(){
  if (S.settings.newPerDay) return S.settings.newPerDay;
  const left = S.list.filter(w => E.status(w) === "new").length, d = E.daysToBee();
  if (d && d > 0) return Math.max(4, Math.min(12, Math.ceil(left / Math.max(1, d - 3))));
  return 6;
};
E.introducedToday = () => S.list.filter(w => { const p = E.p(w); return p && p.i === E.today(); }).length;

/* record one spelling attempt. first = first try at this word in this session */
E.record = function(w, ok, typed, first, mode){
  const p = E.ensure(w), today = E.today(), fresh = !p.i && !p.n, cram = E.cram();
  p.n++; if (ok) p.c++; p.t = Date.now(); p.s = ok ? p.s + 1 : 0;
  if (!p.i) p.i = today;
  if (!ok && typed) { p.x.push(typed.slice(0, 30)); if (p.x.length > 5) p.x.shift(); for (const i of E.diff(w, typed).bad) p.h[i] = (p.h[i] || 0) + 1; }
  if (first) {
    if (ok) {
      p.f++;
      if (fresh && cram) { p.b = 3; p.due = E.finalDay(w); p.ck = 1; }   // knew it cold on the quick check
      else if (!p.due || p.due <= today || p.b === 0) {
        p.b = Math.min(6, p.b + 1);
        p.due = !cram ? E.addDays(today, E.interval(p.b)) : p.b >= 4 ? E.addDays(E.beeDate(), 1) : E.addDays(today, 1);
      }
    } else {
      if (p.b >= 2) p.l++;
      delete p.ck;
      p.b = 1; p.due = cram ? today : E.addDays(today, 1);   // bee plan: back in her next round today
    }
  }
  const L = S.log[today] || (S.log[today] = {a: 0, c: 0, nw: 0, m: 0});
  L.a++; if (ok) L.c++;
  E.save();
};
E.markIntroduced = function(w){ const p = E.ensure(w); if (!p.i) { p.i = E.today(); p.t = Date.now(); const L = S.log[E.today()] || (S.log[E.today()] = {a: 0, c: 0, nw: 0, m: 0}); L.nw++; E.save(); } };
E.addMinutes = function(ms){ const L = S.log[E.today()] || (S.log[E.today()] = {a: 0, c: 0, nw: 0, m: 0}); L.m += Math.round(ms / 1000); E.save(); };

E.streak = function(){
  let n = 0, d = E.today();
  const active = L => !!(L && (L.a || L.tg));   // a day she spelled words or learned some
  if (!active(S.log[d])) d = E.addDays(d, -1);
  while (active(S.log[d])) { n++; d = E.addDays(d, -1); }
  return n;
};

E.dueList = () => S.list.filter(E.isDue).sort((a, b) => (E.p(a).due < E.p(b).due ? -1 : E.p(a).due > E.p(b).due ? 1 : E.p(a).b - E.p(b).b));
E.newList = () => S.list.filter(w => E.status(w) === "new");

/* Learn the words: she goes through every word once, in list order, as many at a sitting as she likes (the voice says
   it, spells it, says it again and reads its funny trick; then she spells it covered), before rounds test her with no
   help. p.tg is the day she learned it. A word she skips (p.sk, when) goes to the end of the line, still to learn.
   While words are left (and the parent setting is on), new words come only this way. E.SET: a break is suggested
   after every E.SET words. */
E.SET = 10;
E.teachList = function(){
  const L = S.list.filter(w => !(E.p(w) || {}).tg), sk = w => (E.p(w) || {}).sk || 0;
  return L.filter(w => !sk(w)).concat(L.filter(sk).sort((a, b) => sk(a) - sk(b)));
};
E.learnFirst = () => S.settings.teach !== false && E.teachList().length > 0;
E.skip = function(w){ const p = E.ensure(w); p.sk = Date.now(); p.t = Date.now(); E.save(); };
E.taught = function(w){
  E.markIntroduced(w);
  const p = E.ensure(w), today = E.today();
  delete p.sk;
  if (!p.tg) { p.tg = today; const L = S.log[today] || (S.log[today] = {a: 0, c: 0, nw: 0, m: 0}); L.tg = (L.tg || 0) + 1; }
  if (!p.b) p.b = 1;
  if (!p.due) p.due = today;   // ready for her next round
  p.t = Date.now(); E.save();
};
/* Today's share, so the words are all learned the day before the bee, which is left for rounds. null without a bee date. */
E.teachToday = function(){
  const left = E.teachList().length, d = E.daysToBee(), done = (S.log[E.today()] || {}).tg || 0;
  if (d === null || d < 0) return null;
  const goal = Math.ceil((left + done) / Math.max(1, d - 1));
  return {goal, done, left: Math.min(left, Math.max(0, goal - done))};
};

/* Build a session queue. Items: {w, k:"teach"|"learn"|"test"} (a "learn" item is a teach card followed by a test later) */
E.buildSession = function(kind, words){
  const size = S.settings.sessionSize;
  let q = [];
  const spread = (reviews, news) => {
    const out = [], r = reviews.map(w => ({w, k: "test"}));
    out.push(...r.splice(0, 2));
    for (const w of news) { out.push({w, k: "learn"}); out.push(...r.splice(0, 2)); }
    out.push(...r);
    for (const w of news) { const at = out.findIndex(it => it.w === w && it.k === "learn"); out.splice(Math.min(out.length, at + 4), 0, {w, k: "test"}); }
    return out;
  };
  const lf = E.learnFirst();
  if (kind === "teach" || (kind === "learn" && lf)) return (words || E.teachList()).map(w => ({w, k: "teach"}));   // she stops when she likes
  if (E.cram() && (kind === "daily" || kind === "learn")) {
    // a round: words to practice mixed with quick checks of words not checked yet (none while she is learning them first)
    const R = E.round(), due = kind === "daily" ? E.dueList().slice(0, E.newList().length && !lf ? 15 : R) : [];
    const checks = lf ? [] : E.newList().slice(0, kind === "learn" ? R : Math.max(5, R - due.length));
    const per = due.length ? Math.max(1, Math.round(checks.length / due.length)) : checks.length;
    let i = 0, j = 0;
    while (i < due.length || j < checks.length) {
      if (i < due.length) q.push({w: due[i++], k: "test"});
      for (let r = 0; r < per && j < checks.length; r++) q.push({w: checks[j++], k: "test", check: true});
    }
    if (!q.length && kind === "daily") return E.buildSession("extra");
    return q;
  }
  if (kind === "daily") {
    const due = E.dueList().slice(0, size);
    const room = Math.max(0, E.newPerDay() - E.introducedToday());
    const news = due.length >= size + 5 || lf ? [] : E.newList().slice(0, Math.min(room, Math.max(2, size + 5 - due.length)));
    q = spread(due, news);
    if (!q.length) return E.buildSession("extra");
  } else if (kind === "learn") {
    q = spread([], E.newList().slice(0, Math.max(3, Math.min(8, E.newPerDay()))));
  } else if (kind === "extra") {
    const seen = S.list.filter(w => E.status(w) !== "new");
    seen.sort((a, b) => score(b) - score(a));
    q = spread(seen.slice(0, size), seen.length < 5 && !lf ? E.newList().slice(0, 5) : []);
  } else {
    const list = (words || []).slice(0, 30);
    q = spread(list.filter(w => E.status(w) !== "new"), list.filter(w => E.status(w) === "new"));
  }
  return q;
};
function score(w){ const p = E.p(w); if (!p) return 0; return (6 - p.b) * 2 + p.l * 3 + (p.st ? 4 : 0) + (p.n ? (1 - p.c / p.n) * 5 : 0) + Math.random(); }
E.trickyList = () => S.list.filter(E.tricky).sort((a, b) => score(b) - score(a));

/* ---------- error analysis (Damerau-Levenshtein alignment) ---------- */
E.diff = function(target, typed){
  const a = target.toLowerCase(), b = (typed || "").toLowerCase(), n = a.length, m = b.length;
  const D = Array.from({length: n + 1}, (_, i) => Array.from({length: m + 1}, (_, j) => i === 0 ? j : j === 0 ? i : 0));
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
    D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) D[i][j] = Math.min(D[i][j], D[i - 2][j - 2] + 1);
  }
  const ops = []; let i = n, j = m;
  while (i > 0 || j > 0) {
    const canMiss = i > 0 && D[i][j] === D[i - 1][j] + 1, canExtra = j > 0 && D[i][j] === D[i][j - 1] + 1;
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] && a[i - 1] !== a[i - 2] && D[i][j] === D[i - 2][j - 2] + 1) { ops.push({t: "swap", i: i - 2}); i -= 2; j -= 2; }
    else if (i > 0 && j > 0 && a[i - 1] === b[j - 1] && D[i][j] === D[i - 1][j - 1]) { i--; j--; }
    else if (canMiss && (a[i - 1] === a[i - 2] || a[i - 1] === a[i])) { ops.push({t: "miss", i: i - 1}); i--; }
    else if (canExtra && (b[j - 1] === b[j - 2] || b[j - 1] === b[j])) { ops.push({t: "extra", i: i, got: b[j - 1]}); j--; }
    else if (i > 0 && j > 0 && D[i][j] === D[i - 1][j - 1] + 1) { ops.push({t: "sub", i: i - 1, got: b[j - 1]}); i--; j--; }
    else if (canMiss) { ops.push({t: "miss", i: i - 1}); i--; }
    else { ops.push({t: "extra", i: i, got: b[j - 1]}); j--; }
  }
  ops.reverse();
  const bad = new Set();
  for (const o of ops) { if (o.t === "swap") { bad.add(o.i); bad.add(o.i + 1); } else if (o.t === "extra") { bad.add(Math.max(0, Math.min(n - 1, o.i - 1))); bad.add(Math.min(n - 1, o.i)); } else bad.add(o.i); }
  return {ops, bad: [...bad].sort((x, y) => x - y), dist: D[n][m]};
};
E.explain = function(target, typed){
  const {ops} = E.diff(target, typed), a = target.toLowerCase(), q = s => "“" + s + "”";
  if (!ops.length) return "";
  if (ops.length > 3) return "Lots of letters were different. Study it closely, chunk by chunk.";
  const msgs = ops.map(o => {
    const c = a[o.i];
    if (o.t === "swap") return "Two letters were switched: it's " + q(a.slice(o.i, o.i + 2)) + ".";
    if (o.t === "miss") return (a[o.i - 1] === c || a[o.i + 1] === c) ? "Don't forget the double " + q(c) + "." : "You left out the " + q(c) + (o.i > 0 ? " after " + q(a.slice(Math.max(0, o.i - 2), o.i)) : " at the start") + ".";
    if (o.t === "extra") return (a[o.i - 1] === o.got || a[o.i] === o.got) ? "Only one " + q(o.got) + " there." : "There's no " + q(o.got) + " " + (o.i >= a.length ? "at the end" : "before " + q(a.slice(o.i, o.i + 2))) + ".";
    return "It's " + q(c) + ", not " + q(o.got) + (o.i > 0 ? ", after " + q(a.slice(Math.max(0, o.i - 2), o.i)) : " at the start") + ".";
  });
  return [...new Set(msgs)].join(" ");
};

/* ---------- speech ---------- */
const synth = window.speechSynthesis;
let voices = [], pending = null;
E.hasSpeech = !!(synth && window.SpeechSynthesisUtterance);
E.loadVoices = () => { if (!E.hasSpeech) return []; voices = synth.getVoices().filter(v => /^en(-|_|$)/i.test(v.lang)); return voices; };
if (E.hasSpeech) { E.loadVoices(); synth.onvoiceschanged = E.loadVoices; }
E.voices = () => voices.length ? voices : E.loadVoices();
const PREFER = ["Samantha", "Ava", "Allison", "Susan", "Nicky", "Google US English", "Microsoft Aria", "Microsoft Jenny", "Karen", "Daniel", "Moira", "Tessa"];
/* Automatic voice: US English first, then the best quality installed (an iPad's downloaded Premium or Enhanced voices,
   Edge's Natural ones), then the familiar names. Joke and robot voices are never picked on their own. */
const NOVELTY = /\b(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Eddy|Flo|Fred|Good News|Grandma|Grandpa|Jester|Junior|Kathy|Organ|Ralph|Reed|Rocko|Sandy|Shelley|Superstar|Trinoids|Whisper|Wobble|Zarvox)\b/i;
E.voiceQuality = v => { const s = v.name + " " + (v.voiceURI || ""); return /premium|natural|neural/i.test(s) ? 2 : /enhanced/i.test(s) ? 1 : 0; };
const voiceRank = v => (/en-US/i.test(v.lang) ? 1000 : 0) + E.voiceQuality(v) * 100 + Math.max(0, 40 - (PREFER.findIndex(p => v.name.includes(p)) + 1 || 41));
E.autoVoice = () => { const vs = E.voices().filter(v => !NOVELTY.test(v.name)); return vs.sort((a, b) => voiceRank(b) - voiceRank(a))[0] || E.voices()[0] || null; };
E.voice = () => {
  const vs = E.voices(); if (!vs.length) return null;
  return (S.settings.voice && vs.find(v => v.name === S.settings.voice)) || E.autoVoice();
};
/* The recorded voice: lines recorded ahead of time with Kokoro, a free natural voice (tools/make-voices.mjs), saved as
   audio/<key>.mp3, where key is a hash of exactly what is said, and listed in audio/clips.json (the same scheme as
   Brain Arcade). A line plays from clips only when every part of it has one, so a line never switches voices halfway;
   anything else (words added later, or the Claude copy, which has no clips) uses the device's voice. */
E.normalize = t => String(t == null ? "" : t).replace(/\s+/g, " ").trim();
E.clipKey = function(text){   // cyrb53, written in base 36
  const s = E.normalize(text); let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
};
let clips = null;
E.loadClips = async () => { try { const r = await fetch("audio/clips.json", {cache: "no-cache"}); clips = new Set((await r.json()).keys || []); } catch (e) { clips = new Set(); } return clips.size; };
E.clipCount = () => (clips ? clips.size : 0);
/* how many recordings the offline copy (sw.js) has saved; null where there is no offline copy.
   AUDIO_CACHE must match AUDIO in sw.js (both change when the lines are recorded again). */
const AUDIO_CACHE = "spelling-hive-audio-2";
E.offlineAudio = async () => {
  if (!clips || !clips.size || !("caches" in window) || !(navigator.serviceWorker && navigator.serviceWorker.controller)) return null;
  try { const have = new Set((await (await caches.open(AUDIO_CACHE)).keys()).map(r => r.url.split("/").pop().replace(".mp3", ""))); return [...clips].filter(k => have.has(k)).length; } catch (e) { return null; }
};
E.hasClip = t => !!clips && clips.has(E.clipKey(t));
const player = typeof Audio !== "undefined" ? new Audio() : null;   // one player, reused: iOS lets it play later once a tap has started it
const SILENT = "data:audio/wav;base64,UklGRmQBAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YUAB" + "A".repeat(430) + "==";   // 20 ms of silence
let seq = 0, cutPlaying = null;
/* iOS lets a page start sound only from a tap, and a finger's pointerdown doesn't count (touchend and click do).
   Once the player has played it may play again at any time, so every tap tries until it has; the device voice too. */
E.unlockAudio = () => {
  if (player && !E.audioOk && !E.audioTrying && player.paused) {
    E.audioTrying = true;
    const done = ok => { E.audioTrying = false; if (ok) E.audioOk = true; };
    try { player.src = SILENT; const p = player.play(); if (p) p.then(() => done(true), () => done(false)); else done(true); } catch (e) { done(false); }
  }
  if (E.hasSpeech && !E.speechOk) {
    if (synth.speaking) E.speechOk = true;
    else if (!synth.pending) try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; u.onstart = u.onend = () => { E.speechOk = true; }; synth.speak(u); } catch (e) {}
  }
};
/* play one sound file on the shared player; resolves false if it can't play. max (ms) is a safety net. */
function playSrc(src, my, rate, max){
  return new Promise(resolve => {
    let done = false;
    const finish = ok => { if (done) return; done = true; player.onended = player.onerror = null; clearTimeout(t); if (cutPlaying === cut) cutPlaying = null; resolve(ok); };
    const cut = () => finish(true); cutPlaying = cut;
    const t = setTimeout(() => finish(true), max);
    player.onended = () => finish(true); player.onerror = () => finish(false);
    player.src = src;
    player.playbackRate = rate;
    const p = player.play(); if (p) p.then(() => { E.audioOk = true; }, () => finish(false));
    if (my !== seq) finish(true);
  });
}
function playClip(text, my){
  return playSrc("audio/" + E.clipKey(text) + ".mp3", my, Math.max(0.7, Math.min(1.3, (S.settings.rate || 0.85) / 0.85)), 4000 + E.normalize(text).length * 140);
}
function device(text, rate, my, wasBusy, onend){
  if (!E.hasSpeech || !text) { onend(); return; }
  const u = new SpeechSynthesisUtterance(text), v = E.voice();
  if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "en-US";
  u.rate = rate || S.settings.rate; u.pitch = 1;
  u.onend = onend;
  const go = () => { if (my === seq) { try { synth.speak(u); } catch (e) { onend(); } } };
  if (wasBusy) pending = setTimeout(go, 90); else go();   // Safari can drop an utterance queued right after cancel()
}
/* Say one line, or several parts in order: E.say(text) or E.say([word, sentence], {rate, gap, sep, device, onend}).
   rate is for the device voice (the recordings are made at their own pace); gap is the pause between recorded parts,
   sep joins the parts for the device voice; device, when given, is what the device voice says for each part instead
   (the recordings say "A", which some device voices read as "uh", so they get "ay"). With recordings, gaps (one per
   part) sets each pause on its own, and onpart(i) runs as part i starts (Learn lights up each letter as it is said). */
E.say = function(parts, o){
  o = o || {};
  const raw = Array.isArray(parts) ? parts : [parts], dev = o.device || raw, list = [], talk = [];
  const at = [];   // where each part that is said came from in parts (for gaps and onpart)
  raw.forEach((p, i) => { const t = E.normalize(p); if (t) { list.push(t); talk.push(E.normalize(dev[i]) || t); at.push(i); } });
  const busy = E.hasSpeech && (synth.speaking || synth.pending);
  E.hush();
  const my = seq, onend = () => { if (my === seq && o.onend) o.onend(); };
  if (!list.length) { onend(); return; }
  if (S.settings.natural !== false && player && list.every(E.hasClip)) {
    (async () => {
      for (let i = 0; i < list.length; i++) {
        if (my !== seq) return;
        if (o.onpart) o.onpart(at[i]);
        if (!(await playClip(list[i], my))) { if (my === seq) device(talk.slice(i).join(o.sep || ". "), o.rate, my, false, onend); return; }   // can't play it (say, offline and never saved): the device says the rest
        if (i < list.length - 1) await new Promise(r => setTimeout(r, o.gaps ? o.gaps[at[i]] : o.gap == null ? 420 : o.gap));
      }
      onend();
    })();
    return;
  }
  device(talk.join(o.sep || ". "), o.rate, my, busy, onend);
};
E.hush = () => { seq++; clearTimeout(pending); if (E.hasSpeech) synth.cancel(); try { player && player.pause(); } catch (e) {} if (cutPlaying) cutPlaying(); };
E.spoken = info => info.say || info.w;
/* What gets said, line by line: tools/make-voices.mjs records exactly these */
E.lines = {
  word: info => E.spoken(info),
  sentence: info => info.sent || ("The word is " + E.spoken(info) + "."),
  meaning: info => info.def || "",
  pos: info => info.pos || "",
  beeIntro: info => "Your word is " + E.spoken(info) + ".",
  origin: info => info.origin ? "It comes from " + info.origin : "",
  tip: info => info.tipSay || String(info.tip || "").replace(/\s*\+\s*/g, ", plus ").replace(/[()"“”]/g, ""),
  fun: info => info.funSay || "",
  turn: () => "Your turn!",
  chunks: info => info.syl.split("·"),
  letters: w => w.toUpperCase().split("").map(ch => ch === "'" ? "apostrophe" : ch === "-" ? "hyphen" : ch)
};
E.sayWord = w => E.say(E.lines.word(E.info(w)));
E.saySentence = info => E.say(E.lines.sentence(info));
E.spellOut = (w, rate) => E.say(E.lines.letters(w), {rate: rate || Math.max(0.6, S.settings.rate - 0.15), gap: 150, sep: ", ", device: window.letterNames(w).split(", ")});
E.sayChunks = info => E.say(E.lines.chunks(info), {rate: Math.max(0.6, S.settings.rate - 0.2)});

/* ---------- HER OWN TRICKS: she records, in her own voice, how she'll remember a word ----------
   They stay on this device (IndexedDB "spelling-hive-mine"), apart from her progress: not synced, not in a backup,
   and "Erase progress" leaves them alone. Each is {buf: ArrayBuffer, type, ms, t}, under the word's key
   (an ArrayBuffer, not a Blob: older Safari couldn't keep Blobs in IndexedDB). */
const MINE_DB = "spelling-hive-mine", MINE = "tricks";
let mineDb = null, mine = new Set();
function mineOpen(){
  if (!mineDb) {
    mineDb = new Promise((res, rej) => {
      const r = indexedDB.open(MINE_DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(MINE);
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); r.onblocked = () => rej(new Error("blocked"));
    });
    mineDb.catch(() => { mineDb = null; });
  }
  return mineDb;
}
function mineDo(mode, f){
  return mineOpen().then(db => new Promise((res, rej) => {
    const tx = db.transaction(MINE, mode), req = f(tx.objectStore(MINE));
    tx.oncomplete = () => res(req && req.result); tx.onerror = tx.onabort = () => rej(tx.error || new Error("failed"));
  }));
}
E.loadMine = async () => { try { mine = new Set(await mineDo("readonly", st => st.getAllKeys())); } catch (e) { mine = new Set(); } return mine.size; };
E.hasMine = w => mine.has(E.key(w));
E.mineCount = () => mine.size;
E.saveMine = async (w, blob, ms) => {
  const buf = await (blob.arrayBuffer ? blob.arrayBuffer() : new Response(blob).arrayBuffer());
  await mineDo("readwrite", st => st.put({buf, type: blob.type || "", ms, t: Date.now()}, E.key(w)));
  mine.add(E.key(w));
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}   // ask the browser to keep them
};
E.delMine = async w => { await mineDo("readwrite", st => st.delete(E.key(w))); mine.delete(E.key(w)); };
/* play her trick for w; onend(ok) once it's done (not if something else starts talking first) */
E.playMine = async (w, onend) => {
  E.hush();
  const my = seq;
  let r = null; try { r = await mineDo("readonly", st => st.get(E.key(w))); } catch (e) {}
  if (my !== seq) return;
  if (!r || !r.buf || !player) { if (onend) onend(false); return; }
  const url = URL.createObjectURL(new Blob([r.buf], {type: r.type}));
  const ok = await playSrc(url, my, 1, (r.ms || 30000) + 5000);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  if (my === seq && onend) onend(ok);
};
/* recording: E.recStart({max, live, onstop(blob, ms)}) asks for the microphone (and throws if it can't have it); it
   gives up quietly if live() turns false while the device asks. E.recStop() ends it and keeps it (onstop gets it);
   E.recCancel() ends it and drops it. The microphone is let go of as soon as it ends, so sound plays normally again. */
E.canRecord = () => {
  try {
    const fp = document.featurePolicy;   // Chrome says when a page (like one shown inside another site) may not use the microphone
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder && window.indexedDB) && !(fp && fp.allowsFeature && !fp.allowsFeature("microphone"));
  } catch (e) { return false; }
};
let rec = null;
E.recording = () => !!rec;
function recEnd(me){
  clearTimeout(me.timer);
  me.stream.getTracks().forEach(t => t.stop());
  try { if (navigator.audioSession) navigator.audioSession.type = "auto"; } catch (e) {}   // iOS: back to normal playback
  if (rec === me) rec = null;
}
E.recStart = async o => {
  E.hush(); E.recCancel();
  const stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true, autoGainControl: true}});
  if (o.live && !o.live()) { stream.getTracks().forEach(t => t.stop()); return false; }
  const type = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t));
  let mr;
  try { mr = new MediaRecorder(stream, type ? {mimeType: type} : undefined); } catch (e) { stream.getTracks().forEach(t => t.stop()); throw e; }
  const chunks = [], me = {mr, stream, t0: Date.now(), drop: false};
  mr.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
  mr.onstop = () => {
    recEnd(me);
    if (!me.drop && o.onstop) o.onstop(chunks.length ? new Blob(chunks, {type: mr.mimeType || type || chunks[0].type || ""}) : null, Date.now() - me.t0);
  };
  mr.onerror = () => E.recStop();
  rec = me;
  me.timer = setTimeout(E.recStop, o.max || 30000);
  mr.start();
  return true;
};
E.recStop = () => { const me = rec; if (!me) return; try { if (me.mr.state !== "inactive") me.mr.stop(); else recEnd(me); } catch (e) { recEnd(me); } };
E.recCancel = () => { if (rec) { rec.drop = true; E.recStop(); } };

/* ---------- sound effects ---------- */
let ac = null;
E.beep = function(kind){
  if (!S.settings.sounds) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const notes = kind === "good" ? [660, 880] : kind === "great" ? [523, 659, 784, 1047] : [330, 262];
    notes.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.11;
      o.type = kind === "bad" ? "triangle" : "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.25);
    });
  } catch (e) {}
};

/* ---------- storage: this device + your Claude account (syncs iPad and iPhone) ---------- */
const LS = "spellbee.v1";
let dbDoc = null, lastSaved = "", saveTimer = null, writing = Promise.resolve();
E.sync = {state: "local", note: "Saved on this device"};
const compact = () => JSON.stringify({v: 1, settings: S.settings, list: S.list, listU: S.listU, listV: S.listV, seedV: S.seedV, custom: S.custom, prog: S.prog, log: S.log, best: S.best});
/* a saved list wins if a parent edited it, or if it is already the current school list; an untouched older default is replaced */
const keepList = o => Array.isArray(o.list) && o.list.length && ((o.listU || 0) > 0 || (o.listV || 1) >= ML.v);
function apply(o){
  if (!o) return;
  Object.assign(S.settings, DEFAULT_SETTINGS, o.settings || {});
  if (keepList(o)) { S.list = o.list; S.listU = o.listU || 0; S.listV = o.listV || 1; } else { S.list = ML.order.slice(); S.listU = 0; S.listV = ML.v; }
  S.seedV = o.seedV || 0; S.custom = o.custom || {}; S.prog = o.prog || {}; S.log = o.log || {}; S.best = o.best || 0;
  tidy();
}
/* Run after every load and sync, so an older copy from another device can't undo it:
   - an older list that holds exactly the school words takes the current order;
   - a word an older version started as "already known" (and no longer in MY_LIST.known) goes back to new,
     or, if she has practiced it since, keeps its record but starts over in box 1. */
const schoolSet = new Set(ML.order.map(E.key));
const justSchool = l => Array.isArray(l) && l.length === schoolSet.size && l.every(w => schoolSet.has(E.key(w)));
function tidy(){
  if ((S.listV || 1) < ML.v && justSchool(S.list)) { S.list = ML.order.slice(); S.listV = ML.v; if (S.listU) S.listU = Date.now(); }
  const keep = new Set((ML.known || []).map(E.key)), tomorrow = E.addDays(E.today(), 1);
  for (const [k, p] of Object.entries(S.prog)) {
    if (!p || !p.known || keep.has(k)) continue;
    if (!p.n) { delete S.prog[k]; continue; }
    delete p.known; p.b = Math.min(p.b || 0, 1); p.l = 0; if (!p.due || p.due > tomorrow) p.due = tomorrow; p.t = Date.now();
  }
}
function merge(o){
  if (!o) return;
  if ((o.settings && o.settings.u || 0) > (S.settings.u || 0)) Object.assign(S.settings, o.settings);
  if ((o.listU || 0) > (S.listU || 0) && Array.isArray(o.list)) { S.list = o.list; S.listU = o.listU; S.listV = o.listV || 1; }
  S.seedV = Math.max(S.seedV || 0, o.seedV || 0);
  for (const [k, c] of Object.entries(o.custom || {})) if (!S.custom[k] || (c.u || 0) > (S.custom[k].u || 0)) S.custom[k] = c;
  for (const [k, p] of Object.entries(o.prog || {})) if (!S.prog[k] || (p.t || 0) > (S.prog[k].t || 0)) S.prog[k] = p;
  for (const [d, L] of Object.entries(o.log || {})) { const M = S.log[d]; S.log[d] = M ? {a: Math.max(M.a, L.a), c: Math.max(M.c, L.c), nw: Math.max(M.nw, L.nw), m: Math.max(M.m, L.m), tg: Math.max(M.tg || 0, L.tg || 0)} : L; }
  S.best = Math.max(S.best || 0, o.best || 0);
  tidy();
}
E.loadLocal = () => { try { const raw = localStorage.getItem(LS); if (raw) apply(JSON.parse(raw)); } catch (e) {} };
/* Words in MY_LIST.known (none at the moment: every word on her sheets starts new) skip the new-word lesson:
   they start as review words, due a few per day so she proves she knows them. */
E.seedKnown = function(){
  if ((S.seedV || 0) >= ML.v) return;
  const yesterday = E.addDays(E.today(), -1);
  (ML.known || []).forEach((w, i) => {
    const k = E.key(w);
    if (!S.prog[k] && S.list.some(x => E.key(x) === k)) S.prog[k] = {b: 2, due: E.addDays(E.today(), Math.floor(i / 6)), n: 0, c: 0, f: 0, l: 0, s: 0, t: 1, i: yesterday, st: 0, x: [], h: {}, known: 1};
  });
  S.seedV = ML.v; E.save();
};
E.useSchoolList = () => { S.list = ML.order.slice(); S.listU = Date.now(); S.listV = ML.v; E.save(); };
E.save = function(){
  const json = compact();
  try { localStorage.setItem(LS, json); } catch (e) {}
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { if (!dbDoc || json === lastSaved) return; writing = writing.then(async () => {
    const now = compact(); if (now === lastSaved) return;
    try { await dbDoc.set(JSON.parse(now)); lastSaved = now; setSync("cloud", "Saved to your Claude account"); }
    catch (e) { setSync("local", e && e.code === "quota_exceeded" ? "Account storage is full; saved on this device" : "Saved on this device (account sync paused)"); }
  }); }, 1200);
};
function setSync(state, note){ E.sync = {state, note}; E.onSync && E.onSync(); }
E.connect = async function(onChange){
  try {
    if (!window.claude || !window.claude.use) return;
    const [db, user] = await Promise.all([window.claude.use("db"), window.claude.use("user")]);
    if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    dbDoc = db.doc("data/users/" + id + "/state");
    const pull = async () => {
      const timer = setTimeout(() => setSync("local", "Can't reach your account yet; saved on this device"), 10000);
      try { const snap = await dbDoc.get(); clearTimeout(timer); if (snap.exists) { merge(snap.data()); try { localStorage.setItem(LS, compact()); } catch (e) {} onChange && onChange(); } lastSaved = snap.exists ? JSON.stringify(snap.data()) : ""; setSync("cloud", "Saved to your Claude account"); E.save(); }
      catch (e) { clearTimeout(timer); setSync("local", "Saved on this device"); }
    };
    await pull();
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") pull(); });
  } catch (e) {}
};
E.exportJSON = () => compact();
E.importJSON = txt => { const o = JSON.parse(txt); if (!o || typeof o !== "object" || !o.prog) throw new Error("Not a backup"); apply(o); S.settings.u = Date.now(); S.listU = Date.now(); E.save(); };
E.resetProgress = () => { S.prog = {}; S.log = {}; S.best = 0; S.settings.u = Date.now(); E.save(); };

/* ---------- Claude-made study aids for new words ---------- */
E.makeAids = async function(words, onNote){
  const sample = window.claude && window.claude.use ? await window.claude.use("sample") : null;
  if (!sample) throw {code: "not_available"};
  const tagList = Object.keys(window.RULES).join(", ");
  const out = [];
  for (let i = 0; i < words.length; i += 20) {
    const batch = words.slice(i, i + 20);
    onNote && onNote("Writing tips for " + batch.length + " words…");
    const prompt = "You are helping a 3rd or 4th grader study for a school spelling bee. For each word below, write kid-friendly study aids.\n" +
      "Reply with only a JSON array, one object per word, in this exact shape:\n" +
      '[{"w":"because","syl":"be·cause","pos":"conjunction","def":"for the reason that","sent":"I wore my coat because it was cold outside.","tip":"Big Elephants Can Always Understand Small Elephants: B-E-C-A-U-S-E.","hard":["au"],"tags":["vowelTeam","schwa"],"origin":"Middle English"}]\n' +
      "Rules: syl uses the middle dot · between syllables. def is under 12 simple words. sent is a natural sentence under 15 words that contains the exact word. tip is one short, memorable trick a child would like (a word hidden inside, a silly sentence, a spelling-voice pronunciation, or the rule that explains it). hard lists 1-3 exact substrings of the word that are easy to misspell. tags are 1-3 from: " + tagList + ". origin is the language it comes from, short.\n\nWords:\n" + batch.join("\n");
    const arr = await sample.json(prompt, {modelTier: "default"});
    if (Array.isArray(arr)) for (const o of arr) {
      if (!o || typeof o.w !== "string") continue;
      const k = E.key(o.w); if (!batch.map(E.key).includes(k)) continue;
      const clean = v => typeof v === "string" ? v.slice(0, 300) : "";
      S.custom[k] = {w: batch.find(b => E.key(b) === k), syl: clean(o.syl), pos: clean(o.pos), def: clean(o.def), sent: clean(o.sent), tip: clean(o.tip),
        hard: Array.isArray(o.hard) ? o.hard.filter(h => typeof h === "string" && k.includes(h.toLowerCase())).slice(0, 3) : [],
        tags: Array.isArray(o.tags) ? o.tags.filter(t => window.RULES[t]).slice(0, 3) : [], origin: clean(o.origin), src: "claude", u: Date.now()};
      out.push(k);
    }
  }
  E.save();
  return out;
};
})();
