/* Core UI: helpers, home screen, keyboard, practice session (learn → test → fix). */
(function(){
const U = window.U = {}, A = U.A = {}, app = document.getElementById("app");
const esc = U.esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const svg = (p, fill) => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="' + (fill ? "currentColor" : "none") + '" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + p + "</svg>";
const I = U.I = {
  speaker: svg('<path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/>'),
  bubble: svg('<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>'),
  book: svg('<path d="M4 5a2 2 0 0 1 2-2h6v17H6a2 2 0 0 0-2 2z"/><path d="M20 5a2 2 0 0 0-2-2h-6v17h6a2 2 0 0 1 2 2z"/>'),
  bulb: svg('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  gear: svg('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>'),
  star: svg('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>', true),
  heart: svg('<path d="M12 20s-7-4.4-9-8.6C1.6 8.3 3.6 5 6.8 5c2 0 3.4 1.1 4.2 2.4h2C13.8 6.1 15.2 5 17.2 5c3.2 0 5.2 3.3 3.8 6.4C19 15.6 12 20 12 20z"/>', true),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  back: svg('<path d="M15 5l-7 7 7 7"/>'),
  del: svg('<path d="M9 5h11v14H9l-6-7z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/>'),
  abc: svg('<path d="M3 17l3-9 3 9M4 14h4M12 8v9h2.5a2.2 2.2 0 0 0 0-4.5H12M12 12.5h2a2 2 0 0 0 0-4.5h-2M21 9.5a3 3 0 1 0 0 6"/>'),
  chunks: svg('<circle cx="5" cy="12" r="2.2" fill="currentColor"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/><circle cx="19" cy="12" r="2.2" fill="currentColor"/>'),
  pencil: svg('<path d="M4 20l4-1L19 8l-3-3L5 16z"/><path d="M14 7l3 3"/>'),
  mouth: svg('<path d="M5 10v4M9 7v10M13 4v16M17 8v8M21 11v2"/>'),
  keys: svg('<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h1M9.5 10h1M13 10h1M16.5 10h1M7 14h10"/>')
};
U.toast = function(msg){ const t = document.createElement("div"); t.className = "toast pop"; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 1900); };
U.name = () => S.settings.name ? S.settings.name : "speller";

/* word with tricky parts (h) and error letters (x) marked */
U.wordHTML = function(word, hard, bad){
  const w = word, low = w.toLowerCase(), mark = Array(w.length).fill("");
  for (const h of hard || []) { const i = low.indexOf(String(h).toLowerCase()); if (i >= 0 && h) for (let k = i; k < i + h.length; k++) mark[k] = "h"; }
  for (const i of bad || []) if (i < w.length) mark[i] = "x";
  let out = "", cur = null, buf = "";
  const flush = () => { if (buf) out += cur ? '<span class="' + cur + '">' + esc(buf) + "</span>" : esc(buf); buf = ""; };
  for (let i = 0; i < w.length; i++) { if (mark[i] !== cur) { flush(); cur = mark[i]; } buf += w[i]; }
  flush();
  return out;
};
U.syl = info => info.syl && info.syl.includes("·") ? '<div class="syl word">' + esc(info.syl) + "</div>" : "";
U.blankSentence = function(info){
  if (!info.sent) return "";
  const re = new RegExp("\\b" + info.w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i");
  return re.test(info.sent) ? esc(info.sent).replace(re, '<span class="blank"></span>') : "";
};
U.ruleChips = info => (info.tags || []).filter(t => RULES[t]).map(t => '<button class="rchip" data-act="rule" data-r="' + t + '">' + esc(RULES[t].name) + "</button>").join("");
A.rule = b => { const r = RULES[b.dataset.r]; U.sheet("<h3>" + esc(r.name) + '</h3><p style="font-size:19px">' + esc(r.hook) + "</p>" + (r.more ? '<p class="muted">' + esc(r.more) + "</p>" : "") + '<div class="row mt"><button class="btn pri" data-act="closeSheet">Got it</button></div>'); };

/* bottom sheet / dialog */
U.sheet = function(html){ U.closeSheet(); const d = document.createElement("div"); d.className = "sheet"; d.innerHTML = '<div class="card pop" role="dialog" aria-modal="true">' + html + "</div>"; d.addEventListener("click", e => { if (e.target === d) U.closeSheet(); }); document.body.appendChild(d); U.sheetEl = d; d.addEventListener("click", onClick); };
U.closeSheet = () => { if (U.sheetEl) { U.sheetEl.remove(); U.sheetEl = null; } };
A.closeSheet = () => U.closeSheet();
U.confirm = function(text, yes, onYes){ U.sheet('<p style="font-size:19px">' + esc(text) + '</p><div class="row mt"><button class="btn dark" data-act="cYes">' + esc(yes) + '</button><button class="btn" data-act="closeSheet">Cancel</button></div>'); A.cYes = () => { U.closeSheet(); onYes(); }; };

/* routing */
U.go = function(view, arg){ E.hush(); U.closeSheet(); U.inp = null; U.view = view; U.arg = arg; (U.views[view] || U.views.home)(arg); window.scrollTo(0, 0); };
U.views = {};
U.top = (title, extra) => '<div class="top"><button class="iconbtn" data-act="home" aria-label="Back to home">' + I.back + "</button><h1>" + esc(title) + "</h1>" + (extra || "") + "</div>";
A.home = () => U.go("home");

/* ---------- HOME ---------- */
U.views.home = function(){
  const due = E.dueList().length, news = E.newList().length, room = Math.max(0, E.newPerDay() - E.introducedToday());
  const newToday = Math.min(room, news), d = E.daysToBee(), streak = E.streak(), tr = E.trickyList().length;
  const counts = {mastered: 0, review: 0, learning: 0, new: 0}; S.list.forEach(w => counts[E.status(w)]++);
  const cram = E.cram(), dueN = Math.min(news ? 15 : E.round(), due), chk = Math.min(news, Math.max(5, E.round() - dueN));
  const items = cram ? dueN + chk : due + newToday * 2, mins = Math.max(3, Math.round(cram ? dueN * 0.6 + chk * 0.35 : items * 0.6));
  const sub = !items ? "All caught up! Tap for bonus practice" : cram
    ? (dueN ? dueN + " to practice" : "") + (dueN && chk ? " · " : "") + (chk ? chk + " quick checks" : "") + " · about " + mins + " min"
    : (due ? due + " to review" : "") + (due && newToday ? " · " : "") + (newToday ? newToday + " new" : "") + " · about " + mins + " min";
  const pc = E.planCounts();
  const plan = !cram ? "" : '<div class="plan"><b>' + (d === 0 ? "Bee day! Practice the shaky words, then relax." : "Bee plan: " + d + " day" + (d === 1 ? "" : "s") + " to go") + "</b><ol>" +
    "<li" + (pc.unchecked ? "" : ' class="done"') + ">Check every word, " + E.round() + " at a time (about " + Math.ceil(S.list.length / E.round()) + " rounds). A word she spells right is done until one final check.</li>" +
    "<li>Each day, do rounds until it says all caught up, with breaks between. Missed words come back in the next round.</li>" +
    "<li>Day before the bee: a Bee challenge using Say, like the real thing.</li></ol>" +
    '<p class="small muted">' + pc.checked + " of " + S.list.length + " checked · knew " + pc.knew + " · practicing " + pc.practicing + (pc.learned ? " · learned " + pc.learned : "") + "</p></div>";
  const mode = S.settings.answer;
  app.innerHTML = '<div class="top"><h1>Hi, ' + esc(U.name()) + "!</h1>" +
    (d !== null && d >= 0 ? '<span class="chip">' + (d === 0 ? "Bee day!" : "Bee in " + d + " day" + (d === 1 ? "" : "s")) + "</span>" : "") +
    (streak ? '<span class="chip">' + streak + "-day streak</span>" : "") +
    '<button class="iconbtn" data-act="parent" aria-label="Parent settings and word list" style="padding:0 12px;gap:6px;display:inline-flex;align-items:center;font-weight:600">' + I.gear + "Parent</button></div>" +
    '<main><div class="home"><div>' +
    '<button class="go" data-act="daily"><b>' + (!items ? "Bonus practice" : cram ? "Start a round" : "Start today's practice") + "</b><span>" + esc(sub) + "</span></button>" + plan +
    '<div class="row mt" role="group" aria-label="How to answer"><span class="small muted">Spell it by</span>' +
    [["type", "Type", I.keys], ["paper", "Write", I.pencil], ["aloud", "Say", I.mouth]].map(([k, l, ic]) => '<button class="tool' + (mode === k ? '" style="background:var(--ink);color:var(--bg);border-color:var(--ink)' : "") + '" data-act="mode" data-m="' + k + '" aria-pressed="' + (mode === k) + '">' + ic + esc(l.split(" ")[0]) + "</button>").join("") + "</div>" +
    '<div class="tiles">' +
    (cram ? tile("learn", "Quick check", news ? news + (news === 1 ? " word" : " words") + " not checked yet" : "Every word checked!")
      : tile("learn", "Learn new words", news ? news + (news === 1 ? " word" : " words") + " not started yet" : "Every word started!")) +
    tile("bee", "Bee challenge", S.best ? "Best: " + S.best + " in a row" : "A pretend spelling bee") +
    tile("tricky", "Tricky words", tr ? tr + (tr === 1 ? " word needs" : " words need") + " extra love" : "None right now") +
    tile("pick", "Pick words", "Choose any words to review") +
    tile("rules", "Rules & tricks", "How to remember spellings") +
    tile("progress", "My progress", counts.mastered + " of " + S.list.length + " mastered") +
    "</div></div>" +
    '<div class="hivebox"><div class="row between"><h3>Fill the hive</h3><span class="sync ' + E.sync.state + '"><i></i>' + esc(E.sync.note) + "</span></div>" +
    U.hiveSVG() +
    '<div class="legend"><span><i style="background:var(--honey)"></i>' + counts.mastered + " mastered</span><span><i style=\"background:color-mix(in srgb,var(--honey) 55%,var(--card))\"></i>" + counts.review + " getting strong</span><span><i style=\"background:var(--honey2)\"></i>" + counts.learning + " learning</span><span><i style=\"background:var(--card)\"></i>" + counts.new + " not started</span></div>" +
    '<p class="small muted" style="margin-top:8px">Each cell is one word. It fills with honey after she spells it right on different days.</p></div>' +
    "</div></main>";
};
function tile(act, title, sub){ return '<button class="tile" data-act="' + act + '"><b>' + esc(title) + "</b><span>" + esc(sub) + "</span></button>"; }
A.mode = b => { S.settings.answer = b.dataset.m; S.settings.u = Date.now(); E.save(); U.go("home"); };

U.hiveSVG = function(){
  const words = S.list.slice(), n = Math.max(words.length, 1);
  const lvl = w => { const p = E.p(w); return p ? (p.i || p.n ? Math.max(1, p.b) : 0) : 0; };
  words.sort((a, b) => lvl(b) - lvl(a));
  const cols = Math.max(6, Math.ceil(Math.sqrt(n * 1.7))), rows = Math.ceil(n / cols), r = 20, w = Math.sqrt(3) * r;
  const W = cols * w + w / 2 + 4, H = rows * 1.5 * r + r / 2 + 4;
  const hex = (cx, cy) => { let p = ""; for (let k = 0; k < 6; k++) { const a = Math.PI / 180 * (60 * k - 30); p += (k ? "L" : "M") + (cx + (r - 1.5) * Math.cos(a)).toFixed(1) + " " + (cy + (r - 1.5) * Math.sin(a)).toFixed(1); } return p + "Z"; };
  const fill = l => l >= 5 ? "var(--honey)" : l >= 3 ? "color-mix(in srgb,var(--honey) 55%,var(--card))" : l >= 1 ? "var(--honey2)" : "var(--card)";
  let cells = "";
  words.forEach((word, i) => {
    const rb = Math.floor(i / cols), row = rows - 1 - rb, inRow = rb === rows - 1 ? words.length - rb * cols : cols, col = i % cols + Math.floor((cols - inRow) / 2);
    const cx = 2 + w / 2 + col * w + (row % 2 ? w / 2 : 0), cy = 2 + r + row * 1.5 * r, l = lvl(word);
    cells += '<path d="' + hex(cx, cy) + '" fill="' + fill(l) + '" stroke="var(--line)" stroke-width="2"><title>' + esc(word) + "</title></path>";
    if (l >= 5) cells += '<path d="M' + (cx - 8).toFixed(1) + " " + (cy - 7).toFixed(1) + "q5 -5 11 -3" + '" stroke="rgba(255,255,255,.75)" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
  });
  return '<svg class="hive" viewBox="0 0 ' + W.toFixed(0) + " " + H.toFixed(0) + '" role="img" aria-label="Honeycomb with one cell per word, filled by how well each word is known">' + cells + "</svg>";
};

/* ---------- ON-SCREEN KEYBOARD ---------- */
U.kbdHTML = function(){
  const extra = S.list.some(w => /'/.test(w)) ? ["'"] : [];
  const rows = S.settings.kb === "abc" ? ["abcdefghi", "jklmnopqr", "stuvwxyz"] : ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
  const key = k => '<button data-k="' + k + '" aria-label="' + k + '">' + k + "</button>";
  return '<div class="kbdwrap"><div class="kbd" aria-label="Letter keys">' + rows.map((r, i) => '<div class="kr">' + r.split("").map(key).join("") + (i === 2 ? extra.map(key).join("") : "") + "</div>").join("") +
    '<div class="kr"><button class="wide" data-k="del" aria-label="Delete">' + I.del + '</button><button class="wide" data-k="clear">Clear</button><button class="chk" data-k="enter">Check</button></div></div></div>';
};
U.ansHTML = () => '<div class="ans empty" id="ans" aria-live="polite"></div>';
U.updAns = function(){
  const el = document.getElementById("ans"); if (!el || !U.inp) return;
  el.classList.toggle("empty", !U.inp.v);
  el.innerHTML = esc(U.inp.v) + (U.inp.v ? '<span class="car"></span>' : "");
};
U.startTyping = function(onEnter){ U.inp = {v: "", onEnter}; U.updAns(); };
function press(k){
  if (!U.inp) return;
  if (k === "del") U.inp.v = U.inp.v.slice(0, -1);
  else if (k === "clear") U.inp.v = "";
  else if (k === "enter") { const v = U.inp.v.trim(), f = U.inp.onEnter; if (v) { U.inp = null; f(v); } else { const el = document.getElementById("ans"); el && el.classList.remove("pop"); void (el && el.offsetWidth); el && el.classList.add("pop"); } return; }
  else if (U.inp.v.length < 30) U.inp.v += k;
  U.updAns();
}
app.addEventListener("pointerdown", e => { const b = e.target.closest(".kbd [data-k]"); if (!b) return; e.preventDefault(); b.classList.add("down"); setTimeout(() => b.classList.remove("down"), 120); press(b.dataset.k); });
for (const ev of ["pointerdown", "touchend", "click"]) document.addEventListener(ev, E.unlockAudio, {capture: true});   // iOS: the first sound must follow a tap
document.addEventListener("keydown", e => {
  E.unlockAudio();
  if (U.sheetEl || e.metaKey || e.ctrlKey || e.altKey) return;
  const t = e.target; if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return;
  if (U.inp) {
    if (/^[a-zA-Z']$/.test(e.key)) { press(e.key.toLowerCase()); e.preventDefault(); }
    else if (e.key === "Backspace") { press("del"); e.preventDefault(); }
    else if (e.key === "Enter") { press("enter"); e.preventDefault(); }
  } else if (e.key === "Enter" && U.enterAct) { e.preventDefault(); U.enterAct(); }
});

/* ---------- PRACTICE SESSION ---------- */
let X = null; // the running session
U.startSession = function(kind, words, label){
  const q = E.buildSession(kind, words);
  if (!q.length) { U.toast(kind === "learn" ? "No new words left. Great job!" : "No words to practice yet"); return; }
  X = U.X = {q, i: 0, kind, label: label || (kind === "learn" ? "Learn new words" : "Practice"), t0: Date.now(), seen: new Set(), first: 0, firstOk: 0, fixed: [], missed: new Set(), mastered: [], extra: {}};
  U.view = "session"; next(true);
};
A.daily = () => U.startSession("daily");
A.learn = () => U.startSession("learn");
A.tricky = () => { const t = E.trickyList(); if (!t.length) { U.toast("No tricky words right now. Nice!"); return; } U.startSession("custom", t.slice(0, S.settings.sessionSize), "Tricky words"); };
A.quit = () => finish(true);

function frame(body, withKbd){
  const total = X.q.length, pct = Math.round(X.i / Math.max(1, total) * 100);
  app.innerHTML = '<div class="sess"><div class="sbar"><button class="iconbtn" data-act="quit" aria-label="Stop and see results">' + I.close + '</button><div class="prog" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + pct + '%"></i></div><b class="small">' + Math.min(X.i + 1, total) + " / " + total + "</b></div>" +
    '<div class="stage">' + body + "</div>" + (withKbd ? U.kbdHTML() : "") + "</div>";
}
function next(firstCall){
  if (!firstCall) X.i++;
  U.enterAct = null; U.inp = null;
  if (X.i >= X.q.length) return finish(false);
  const it = X.q[X.i];
  if (it.k === "learn") learnCard(it.w, "look", null); else testCard(it.w);
}

/* LEARN: look, say, cover, write, check */
function learnCard(w, step, typed){
  const info = E.info(w), bad = typed ? E.diff(info.w, typed).bad : [];
  const steps = '<div class="steps">' + ["Look", "Say it", "Cover", "Write", "Check"].map((s, i) => "<span" + ((step === "look" && i < 2) || (step === "write" && (i === 2 || i === 3)) || (step === "check" && i === 4) ? ' class="on"' : "") + ">" + s + "</span>").join("") + "</div>";
  if (step === "write") {
    frame('<div class="card">' + steps + '<div class="cover">Covered! Spell it from memory.</div><div class="tools mt"><button class="tool" data-act="lSay">' + I.speaker + "Hear it</button></div></div>" + U.ansHTML(), true);
    U.startTyping(v => { const ok = v.toLowerCase() === info.w.toLowerCase(); if (ok) { E.beep("good"); E.markIntroduced(w); learnCard(w, "check", null); } else { E.beep("bad"); learnCard(w, "look", v); } });
    A.lSay = () => E.sayWord(info.w);
    return;
  }
  if (step === "check") {
    frame('<div class="card center">' + steps + '<p class="verdict good pop">You spelled it from memory!</p><div class="big-word word">' + U.wordHTML(info.w, info.hard) + '</div><p class="muted">It will come back in a few minutes to see if it stuck.</p><div class="row mt" style="justify-content:center"><button class="btn pri" data-act="next">Next</button></div></div>');
    A.next = () => next(); U.enterAct = A.next; return;
  }
  frame('<div class="card">' + steps + (typed ? '<p class="why"><b style="color:var(--bad)">Not quite.</b> ' + esc(E.explain(info.w, typed)) + " Look again.</p>" : '<p class="center muted small">New word</p>') +
    '<div class="big-word word">' + U.wordHTML(info.w, info.hard, bad) + "</div>" + (info.syl.includes("·") ? '' + U.syl(info) + "" : "") +
    '<div class="tools mt"><button class="tool" data-act="lSay">' + I.speaker + 'Hear it</button><button class="tool" data-act="lChunks">' + I.chunks + 'Slowly</button><button class="tool" data-act="lSpell">' + I.abc + "Spell it to me</button></div>" +
    (info.def ? '<p class="clue"><b>' + esc(info.pos || "") + "</b> " + esc(info.def) + "</p>" : "") + (info.sent ? '<p class="center muted">' + esc(info.sent) + "</p>" : "") +
    (info.tip ? '<div class="trick"><b>Memory trick</b>' + esc(info.tip) + "</div>" : "") +
    (info.homos.length ? '<p class="center small mt">Sounds like: <b>' + esc(info.homos.join(", ")) + "</b>. Use the sentence to know which one.</p>" : "") +
    '<div class="rulechips">' + U.ruleChips(info) + "</div>" +
    '<p class="center small muted mt">Look at the yellow part. Spell it out loud while you look. Then cover it.</p>' +
    '<div class="row" style="justify-content:center"><button class="btn dark" data-act="lCover">Cover it and write it</button></div></div>');
  A.lSay = () => E.sayWord(info.w); A.lChunks = () => E.sayChunks(info); A.lSpell = () => E.spellOut(info.w);
  A.lCover = () => { E.hush(); learnCard(w, "write", null); };
  U.enterAct = A.lCover;
  if (!typed && S.settings.autoSay) E.sayWord(info.w);
}

/* TEST: hear it, spell it */
function testCard(w){
  const info = E.info(w), mode = S.settings.answer, it = X.q[X.i];
  const first = !X.seen.has(E.key(w)); X.seen.add(E.key(w));
  let hint = 0;
  const say = () => E.say([E.lines.word(info), info.sent]);
  const body = '<div class="card"><p class="center muted small">' + (it.check ? "Quick check · " : "") + (it.re ? "This one came back. You can do it!" : mode === "type" ? "Listen, then spell the word" : mode === "paper" ? "Listen, then write the word on paper" : "Listen, then spell the word out loud") + "</p>" +
    '<div class="tools"><button class="tool big" data-act="tSay">' + I.speaker + "Hear the word</button></div>" +
    '<div class="tools mt"><button class="tool" data-act="tSent">' + I.bubble + 'Sentence</button><button class="tool" data-act="tDef">' + I.book + 'Meaning</button><button class="tool" data-act="tHint">' + I.bulb + 'Hint</button></div><div id="clue"></div></div>' +
    (mode === "type" ? U.ansHTML() : '<div class="row mt" style="justify-content:center"><button class="btn dark" data-act="tReveal" style="min-height:64px;font-size:21px;padding:10px 28px">' + (mode === "paper" ? "I wrote it. Check!" : "I said it. Check!") + "</button></div>");
  frame(body, mode === "type");
  const clue = html => { document.getElementById("clue").innerHTML = html; };
  A.tSay = () => E.sayWord(info.w);
  A.tSent = () => { E.saySentence(info); const b = U.blankSentence(info); clue(b ? '<p class="clue">' + b + "</p>" : '<p class="clue muted">Listen to the sentence.</p>'); };
  A.tDef = () => { const t = info.def ? (info.pos ? info.pos + ": " : "") + info.def : "No meaning saved for this word yet."; E.say(info.def ? E.lines.meaning(info) : E.lines.word(info)); clue('<p class="clue">' + esc(t) + "</p>"); };
  A.tHint = () => { hint++; const n = info.w.length; clue('<p class="clue">' + (hint === 1 ? "It has <b>" + n + " letters</b>" + (info.syl.includes("·") ? " and <b>" + info.syl.split("·").length + " syllables</b>" : "") + "." : 'It starts with <b class="word">' + esc(info.w.slice(0, hint === 2 ? 1 : 2)) + "</b>…") + "</p>"); };
  const done = (ok, typed) => {
    const p0 = E.p(w), wasB = p0 ? p0.b : 0;
    if (hint && ok) { E.record(w, true, typed, false, mode); if (first) { const p = E.ensure(w); if (!p.b) p.b = 1; p.due = E.cram() ? E.today() : E.addDays(E.today(), 1); E.save(); } }
    else E.record(w, ok, typed, first, mode);
    if (first) { X.first++; if (ok && !hint) X.firstOk++; }
    if (!ok) { X.missed.add(info.w); const c = X.extra[w] = (X.extra[w] || 0) + 1; if (c <= 2) X.q.splice(Math.min(X.q.length, X.i + 4), 0, {w, k: "test", re: true}); }
    const p = E.p(w); if (ok && p.b >= 5 && wasB < 5) X.mastered.push(info.w);
    const knew = !!(ok && !hint && first && it.check && p.ck); if (knew) X.knew = (X.knew || 0) + 1;
    feedback(w, ok, typed, ok && p.b >= 5 && wasB < 5, knew);
  };
  if (mode === "type") U.startTyping(v => done(v.toLowerCase() === info.w.toLowerCase(), v));
  else A.tReveal = () => selfCheck(w, done);
  if (S.settings.autoSay) say();
}
function selfCheck(w, done){
  const info = E.info(w);
  frame('<div class="card center"><p class="muted">Check it letter by letter</p><div class="big-word word">' + U.wordHTML(info.w, info.hard) + '</div>' + U.syl(info) + '<div class="row mt" style="justify-content:center"><button class="btn good" data-act="sOk" style="min-height:60px;font-size:20px">' + I.check + 'I got it right</button><button class="btn" data-act="sNo" style="min-height:60px;font-size:20px">I made a mistake</button></div></div>');
  A.sOk = () => done(true, ""); A.sNo = () => done(false, "");
  E.spellOut(info.w);
}

/* FEEDBACK + fix (cover-copy-compare) */
function feedback(w, ok, typed, mastered, knew){
  const info = E.info(w);
  if (ok) {
    E.beep(mastered ? "great" : "good");
    const p = E.p(w);
    frame('<div class="card center"><p class="verdict good pop">' + (mastered ? "Mastered! Full of honey!" : knew ? "You knew it!" : ["Yes!", "Perfect!", "You got it!", "Nailed it!", "Super speller!"][Math.floor(Math.random() * 5)]) + '</p><div class="big-word word">' + U.wordHTML(info.w, []) + '</div>' + U.syl(info) + "" +
      '<div class="lvl" style="justify-content:center;margin-top:10px" aria-label="Level ' + p.b + ' of 6">' + [1, 2, 3, 4, 5, 6].map(k => "<i" + (k <= p.b ? ' class="f"' : "") + "></i>").join("") + "</div>" +
      (knew ? '<p class="muted small mt">Checked off! It comes back once before the bee.</p>' : p.s >= 2 ? '<p class="muted small mt">' + p.s + " right in a row</p>" : "") + '<div class="row mt" style="justify-content:center"><button class="btn pri" data-act="next" style="min-height:60px;font-size:21px;padding:8px 36px">Next</button></div></div>');
    A.next = () => next(); U.enterAct = A.next; return;
  }
  E.beep("bad");
  showFix(w, typed, 0);
}
function showFix(w, typed, tries){
  const info = E.info(w), d = typed ? E.diff(info.w, typed) : {bad: []};
  frame('<div class="card"><p class="verdict bad">' + (tries ? "Still a little off. Look again." : "Almost! Let's fix it.") + "</p>" +
    (typed ? '<p class="wrote">You wrote <s>' + esc(typed) + "</s></p>" : "") +
    '<div class="big-word word">' + U.wordHTML(info.w, info.hard, d.bad) + '</div>' + U.syl(info) + "" +
    (typed ? '<p class="why">' + esc(E.explain(info.w, typed)) + "</p>" : "") +
    (info.tip ? '<div class="trick"><b>Memory trick</b>' + esc(info.tip) + "</div>" : "") +
    '<div class="rulechips">' + U.ruleChips(info) + "</div>" +
    '<div class="tools mt"><button class="tool" data-act="fSay">' + I.speaker + 'Hear it</button><button class="tool" data-act="fSpell">' + I.abc + "Spell it to me</button></div>" +
    '<p class="center small muted mt">Look at the colored letters and say them out loud. Then hide the word and spell it from memory.</p>' +
    '<div class="row" style="justify-content:center"><button class="btn dark" data-act="fHide" style="min-height:56px">Hide it and try again</button></div></div>');
  A.fSay = () => E.sayWord(info.w); A.fSpell = () => E.spellOut(info.w);
  A.fHide = () => fixWrite(w, tries);
  U.enterAct = A.fHide;
  E.spellOut(info.w);
}
function fixWrite(w, tries){
  const info = E.info(w), mode = S.settings.answer;
  E.hush();
  const fixed = () => { X.fixed.push(info.w); E.beep("good"); frame('<div class="card center"><p class="verdict good pop">Fixed it!</p><div class="big-word word">' + U.wordHTML(info.w, []) + '</div><p class="muted">It will come back in a few minutes to check it stuck.</p><div class="row mt" style="justify-content:center"><button class="btn pri" data-act="next">Next</button></div></div>'); A.next = () => next(); U.enterAct = A.next; };
  if (mode !== "type") {
    frame('<div class="card center"><div class="cover">Covered! Write or say it again from memory.</div><div class="row mt" style="justify-content:center"><button class="btn dark" data-act="fShow">Check it</button></div></div>');
    A.fShow = () => { frame('<div class="card center"><div class="big-word word">' + U.wordHTML(info.w, info.hard) + '</div><div class="row mt" style="justify-content:center"><button class="btn good" data-act="fOk">Got it this time</button><button class="btn" data-act="fAgain">Not yet</button></div></div>'); A.fOk = fixed; A.fAgain = () => tries >= 2 ? moveOn() : showFix(w, "", tries + 1); };
    return;
  }
  frame('<div class="card center"><div class="cover">Covered! Spell it from memory.</div></div>' + U.ansHTML(), true);
  U.startTyping(v => { if (v.toLowerCase() === info.w.toLowerCase()) fixed(); else if (tries >= 2) moveOn(); else { E.beep("bad"); showFix(w, v, tries + 1); } });
  function moveOn(){ frame('<div class="card center"><p class="verdict">Let\'s keep going</p><div class="big-word word">' + U.wordHTML(info.w, info.hard) + '</div><p class="muted">This one will come back soon. Tricky words take a few tries, and that is how memory grows.</p><div class="row mt" style="justify-content:center"><button class="btn pri" data-act="next">Next</button></div></div>'); A.next = () => next(); U.enterAct = A.next; }
}

/* END of session */
function finish(early){
  const ms = Date.now() - X.t0; E.addMinutes(ms);
  const missed = [...X.missed], cram = E.cram(), more = cram && (E.dueList().length || E.newList().length), knew = X.knew || 0;
  if (!early || X.first) E.beep("great");
  U.inp = null;
  app.innerHTML = U.top("Practice done!") + '<main><div class="card" style="margin:0 auto"><h2>' + (early ? "Nice work so far" : "Great job, " + esc(U.name()) + "!") + "</h2>" +
    '<div class="stats"><div class="stat"><b>' + X.firstOk + " / " + X.first + "</b><span>right on the first try</span></div>" + (knew ? '<div class="stat"><b>' + knew + "</b><span>checked off</span></div>" : "") + "<div class=\"stat\"><b>" + X.fixed.length + "</b><span>fixed after a mistake</span></div><div class=\"stat\"><b>" + Math.max(1, Math.round(ms / 60000)) + " min</b><span>practice time</span></div><div class=\"stat\"><b>" + E.streak() + "</b><span>day streak</span></div></div>" +
    (X.mastered.length ? '<p><b>Mastered today:</b> <span class="word">' + X.mastered.map(esc).join(", ") + "</span></p>" : "") +
    (missed.length ? '<p><b>Words to watch:</b> <span class="word">' + missed.map(esc).join(", ") + '</span></p><p class="small muted">' + (cram ? "These come back in your next round. Take a short break first, even 10 minutes: spelling them after you have forgotten a little is what makes them stick." : "These will come back tomorrow. Spelling them again later, after you have forgotten a little, is what makes them stick.") + "</p>" : '<p class="muted">No misses on the last try. Wow!</p>') +
    '<div class="row mt">' + (more ? '<button class="btn pri" data-act="daily">Next round</button>' : missed.length ? '<button class="btn pri" data-act="again">Practice the misses now</button>' : "") + '<button class="btn dark" data-act="home">Back to the hive</button></div></div></main>';
  A.again = () => U.startSession("custom", missed, "Words to watch");
  X = U.X = null;
}

/* click routing */
function onClick(e){ const b = e.target.closest("[data-act]"); if (!b || b.disabled) return; const f = A[b.dataset.act]; if (f) { e.preventDefault(); f(b, e); } }
app.addEventListener("click", onClick);
})();
