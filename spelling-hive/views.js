/* Screens: bee challenge, progress + word picker, word details, rules, parent settings; then boot. */
(function(){
const A = U.A, I = U.I, esc = U.esc, app = document.getElementById("app");
const pct = x => x == null ? "–" : Math.round(x * 100) + "%";
const niceDate = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, {weekday: "short", month: "short", day: "numeric"}); };
const fmtDay = s => { if (!s) return "–"; const d = E.daysBetween(E.today(), s); return d <= 0 ? "today" : d === 1 ? "tomorrow" : "in " + d + " days"; };

/* ---------- BEE CHALLENGE ---------- */
let B = null;
A.bee = () => U.go("bee");
U.views.bee = function(){
  B = null;
  app.innerHTML = U.top("Bee challenge") + '<main><div class="card" style="margin:0 auto"><h2>Pretend spelling bee</h2>' +
    '<p style="font-size:19px">The pronouncer says a word. Ask for the meaning or a sentence if you want, just like the real bee. Then spell it. You have three hearts.</p>' +
    '<div class="trick"><b>Bee manners</b>Say the word, spell it slowly, then say the word again.</div>' +
    '<p class="mt"><b>Best streak:</b> ' + (S.best || 0) + " words in a row</p>" +
    '<div class="row mt"><button class="btn pri" data-act="beeGo" data-m="aloud" style="min-height:60px;font-size:20px">' + I.mouth + 'Spell out loud</button><button class="btn dark" data-act="beeGo" data-m="type" style="min-height:60px;font-size:20px">' + I.keys + "Type it</button></div>" +
    '<p class="small muted mt">Out loud is how the real bee works. A grown-up can be the judge, or check yourself honestly.</p></div></main>';
};
A.beeGo = b => {
  const started = S.list.filter(w => E.status(w) !== "new"), pool = started.length >= 8 ? started : S.list.slice();
  if (!pool.length) { U.toast("Add words first"); return; }
  B = {mode: b.dataset.m, hearts: 3, score: 0, used: new Set(), missed: [], pool};
  beeWord();
};
function pickBee(){
  const left = B.pool.filter(w => !B.used.has(w)); if (!left.length) { B.used.clear(); return pickBee(); }
  const wt = w => 1 + (E.tricky(w) ? 3 : 0) + (E.status(w) === "learning" ? 1 : 0);
  let r = Math.random() * left.reduce((s, w) => s + wt(w), 0);
  for (const w of left) { r -= wt(w); if (r <= 0) return w; }
  return left[0];
}
function beeFrame(body, kbd){
  app.innerHTML = '<div class="sess"><div class="sbar"><button class="iconbtn" data-act="beeEnd" aria-label="End the bee">' + I.close + '</button><div class="hearts" aria-label="' + B.hearts + ' hearts left">' + [0, 1, 2].map(i => '<span style="color:' + (i < B.hearts ? "var(--bad)" : "rgba(255,255,255,.6)") + '">' + I.heart + "</span>").join("") + '</div><b style="margin-left:auto;font-size:20px">' + B.score + " in a row</b></div>" +
    '<div class="stage">' + body + "</div>" + (kbd ? U.kbdHTML() : "") + "</div>";
}
function beeWord(){
  const w = B.word = pickBee(), info = E.info(w); B.used.add(w);
  U.enterAct = null;
  beeFrame('<div class="card"><p class="center muted">Speller, your word is…</p><div class="tools"><button class="tool big" data-act="bRep">' + I.speaker + "Repeat the word</button></div>" +
    '<div class="tools mt"><button class="tool" data-act="bDef">' + I.book + 'Definition</button><button class="tool" data-act="bSent">' + I.bubble + 'Sentence</button><button class="tool" data-act="bPos">Part of speech</button>' + (info.origin ? '<button class="tool" data-act="bOri">Origin</button>' : "") + '</div><div id="clue"></div>' +
    (B.mode === "aloud" ? '<p class="center mt" style="font-size:19px">Say the word, spell it, say it again.</p><div class="row" style="justify-content:center"><button class="btn dark" data-act="bDone" style="min-height:60px;font-size:20px">I\'m done spelling</button></div>' : "") + "</div>" + (B.mode === "type" ? U.ansHTML() : ""), B.mode === "type");
  const clue = t => { document.getElementById("clue").innerHTML = '<p class="clue">' + t + "</p>"; };
  A.bRep = () => E.sayWord(info.w);
  A.bDef = () => { E.say(E.lines.meaning(info) || "Sorry, I don't have a definition for this word."); clue(esc(info.def || "No definition saved.")); };
  A.bSent = () => { E.say(E.lines.sentence(info)); clue(U.blankSentence(info) || "Listen to the sentence."); };
  A.bPos = () => { E.say(E.lines.pos(info) || "I'm not sure."); clue(esc(info.pos || "Not saved.")); };
  A.bOri = () => { E.say(E.lines.origin(info)); clue("It comes from " + esc(info.origin) + "."); };
  if (B.mode === "type") U.startTyping(v => beeResult(v.toLowerCase() === info.w.toLowerCase(), v));
  else A.bDone = () => { beeFrame('<div class="card center"><p class="muted">Was it exactly this?</p><div class="big-word word">' + esc(info.w) + '</div><div class="row mt" style="justify-content:center"><button class="btn good" data-act="bOk" style="min-height:60px;font-size:20px">' + I.check + 'Spelled it right</button><button class="btn" data-act="bNo" style="min-height:60px;font-size:20px">Made a mistake</button></div></div>'); A.bOk = () => beeResult(true, ""); A.bNo = () => beeResult(false, ""); };
  E.say(E.lines.beeIntro(info));
}
function beeResult(ok, typed){
  const w = B.word, info = E.info(w);
  U.inp = null;
  E.record(w, ok, typed, ok ? E.isDue(w) || E.status(w) === "new" : true, "bee");
  if (ok) { B.score++; if (B.score > (S.best || 0)) { S.best = B.score; E.save(); } E.beep("good"); }
  else { B.hearts--; B.missed.push(info.w); E.beep("bad"); }
  if (B.hearts <= 0) return beeOver();
  const d = typed && !ok ? E.diff(info.w, typed) : {bad: []};
  beeFrame('<div class="card center"><p class="verdict ' + (ok ? "good" : "bad") + ' pop">' + (ok ? "Correct!" : "Oh no! The judge rings the bell.") + "</p>" +
    (typed && !ok ? '<p class="wrote">You spelled <s>' + esc(typed) + "</s></p>" : "") + '<div class="big-word word">' + U.wordHTML(info.w, ok ? [] : info.hard, d.bad) + "</div>" +
    (!ok && (info.fun || info.tip) ? '<div style="text-align:left">' + U.tricks(info) + "</div>" : "") +
    '<div class="row mt" style="justify-content:center"><button class="btn pri" data-act="bNext" style="min-height:60px;font-size:20px">Next word</button></div></div>');
  A.bNext = beeWord; U.enterAct = beeWord;
}
function beeOver(){
  U.enterAct = null; E.beep("great");
  const missed = [...new Set(B.missed)];
  app.innerHTML = U.top("Bee challenge") + '<main><div class="card" style="margin:0 auto"><h2>' + B.score + " word" + (B.score === 1 ? "" : "s") + " spelled!</h2>" +
    (B.score >= (S.best || 0) && B.score ? '<p class="verdict good pop" style="text-align:left">New best!</p>' : '<p class="muted">Best ever: ' + S.best + "</p>") +
    '<p><b>Words that got you:</b> <span class="word">' + missed.map(esc).join(", ") + '</span></p><p class="small muted">They are now marked for extra practice.</p>' +
    '<div class="row mt"><button class="btn pri" data-act="bPractice">Practice these now</button><button class="btn" data-act="bee">Play again</button><button class="btn dark" data-act="home">Home</button></div></div></main>';
  A.bPractice = () => U.startSession("custom", missed, "Bee misses");
}
A.beeEnd = () => { if (B && (B.score || B.missed.length)) beeOver(); else U.go("bee"); };

/* ---------- PROGRESS + PICK WORDS ---------- */
const sel = new Set(); let filt = "all";
A.progress = () => U.go("progress");
A.pick = () => { filt = "all"; U.go("progress", {pick: true}); };
U.views.progress = function(arg){
  const counts = {mastered: 0, review: 0, learning: 0, new: 0}; S.list.forEach(w => counts[E.status(w)]++);
  let a7 = 0, c7 = 0, mins = 0;
  for (let k = 0; k < 7; k++) { const L = S.log[E.addDays(E.today(), -k)]; if (L) { a7 += L.a; c7 += L.c; } }
  for (const L of Object.values(S.log)) mins += L.m || 0;
  const days = Array.from({length: 14}, (_, k) => E.addDays(E.today(), k - 13)), maxA = Math.max(5, ...days.map(d => (S.log[d] || {}).a || 0));
  const npd = E.newPerDay(), bee = E.daysToBee(), finishDay = counts.new ? E.addDays(E.today(), Math.ceil(counts.new / npd)) : null;
  app.innerHTML = U.top(arg && arg.pick ? "Pick words to review" : "My progress") + "<main>" +
    (arg && arg.pick ? '<p class="note">Tap the boxes next to words, then press Practice at the bottom.</p>' :
    '<div class="stats"><div class="stat"><b>' + counts.mastered + '</b><span>mastered</span></div><div class="stat"><b>' + (counts.review + counts.learning) + '</b><span>learning</span></div><div class="stat"><b>' + counts.new + '</b><span>not started</span></div><div class="stat"><b>' + (a7 ? pct(c7 / a7) : "–") + '</b><span>right, last 7 days</span></div><div class="stat"><b>' + E.streak() + '</b><span>day streak</span></div><div class="stat"><b>' + Math.ceil(mins / 60) + ' min</b><span>total practice</span></div></div>' +
    (S.settings.teach !== false ? (n => "<p>She has learned <b>" + n + "</b> of " + S.list.length + " words" + (n < S.list.length ? " with Learn the words." : ". Now practice rounds test them with no help.") + "</p>")(S.list.length - E.teachList().length) :
    E.cram() ? (pc => '<p>Bee plan: <b>' + pc.checked + " of " + S.list.length + "</b> words checked. She knew <b>" + pc.knew + "</b> on the first try" + (pc.practicing ? ", <b>" + pc.practicing + "</b> " + (pc.practicing === 1 ? "is" : "are") + " being practiced" : "") + (pc.learned ? ", and she has learned <b>" + pc.learned + "</b> she missed at first" : "") + ".</p>")(E.planCounts()) :
    finishDay ? '<p>At ' + npd + " new words a day, every word will be started by <b>" + esc(niceDate(finishDay)) + "</b>" + (bee !== null ? (E.daysBetween(finishDay, E.beeDate()) >= 3 ? ", in good time for the bee." : ". That's close to the bee: raise new words per day in Parent settings.") : ".") + "</p>" : '<p>Every word has been started. Now it is all about review.</p>') +
    '<h3 class="mt">Words practiced each day</h3><div class="bars" aria-label="Words practiced in the last 14 days">' + days.map(d => { const L = S.log[d] || {a: 0, c: 0}; return '<div class="' + (L.a ? "" : "zero") + '" style="height:' + Math.max(3, L.a / maxA * 100) + '%" title="' + d + ": " + L.a + " tries, " + L.c + ' right"></div>'; }).join("") + '</div><div class="blabels">' + days.map(d => { const [y, m, dd] = d.split("-").map(Number); return "<span>" + "SMTWTFS"[new Date(y, m - 1, dd).getDay()] + "</span>"; }).join("") + "</div>") +
    '<h3 class="mt">Words</h3><div class="filters" role="group" aria-label="Filter words">' + [["all", "All"], ["tricky", "Tricky"], ["due", "Due today"], ["new", "Not started"], ["learning", "Learning"], ["mastered", "Mastered"], ["star", "Starred"]].concat((E.MY_LIST.groups || []).map((g, i) => ["g" + i, g.name])).map(([k, l]) => '<button data-act="filt" data-f="' + k + '" class="' + (filt === k ? "on" : "") + '">' + l + "</button>").join("") + "</div>" +
    '<div class="wlist" id="wlist"></div><div class="sticky"><div class="row"><button class="btn pri" data-act="practiceSel" id="psel">Practice selected</button><button class="btn" data-act="selAll">Select all shown</button><button class="btn" data-act="selNone">Clear</button></div></div></main>';
  drawList();
};
function shown(){
  const L = S.list.slice();
  const grp = /^g\d+$/.test(filt) ? new Set(((E.MY_LIST.groups || [])[+filt.slice(1)] || {words: []}).words.map(E.key)) : null;
  const f = grp ? w => grp.has(E.key(w)) : {all: () => true, tricky: E.tricky, due: E.isDue, new: w => E.status(w) === "new", learning: w => ["learning", "review"].includes(E.status(w)), mastered: w => E.status(w) === "mastered", star: w => (E.p(w) || {}).st}[filt] || (() => true);
  return L.filter(f).sort((a, b) => (E.tricky(b) - E.tricky(a)) || a.localeCompare(b));
}
function drawList(){
  const el = document.getElementById("wlist"); if (!el) return;
  const ws = shown();
  el.innerHTML = ws.length ? ws.map(w => {
    const p = E.p(w) || {b: 0, n: 0, x: []}, k = E.key(w), on = sel.has(k);
    const meta = p.x && p.x.length ? "Tried: " + p.x.slice(-2).join(", ") : p.n ? "Next: " + fmtDay(p.due) : "Not started";
    return '<div class="wrow"><button class="check ' + (on ? "on" : "") + '" data-act="tog" data-w="' + esc(k) + '" aria-pressed="' + on + '" aria-label="Select ' + esc(w) + '">' + (on ? I.check : "") + '</button><button class="wname" data-act="wsheet" data-w="' + esc(k) + '">' + esc(w) + '<div class="lvl">' + [1, 2, 3, 4, 5].map(i => "<i" + (i <= p.b ? ' class="f"' : "") + "></i>").join("") + '</div></button><div class="meta">' + esc(meta) + '</div><div class="acc">' + pct(E.acc(w)) + '</div><button class="star ' + (p.st ? "on" : "") + '" data-act="star" data-w="' + esc(k) + '" aria-label="Mark ' + esc(w) + ' as tricky">' + I.star + "</button></div>";
  }).join("") : '<p class="muted">No words here right now.</p>';
  const b = document.getElementById("psel"); if (b) { b.textContent = "Practice selected (" + sel.size + ")"; b.disabled = !sel.size; }
}
A.filt = b => { filt = b.dataset.f; document.querySelectorAll(".filters button").forEach(x => x.classList.toggle("on", x.dataset.f === filt)); drawList(); };
A.tog = b => { const k = b.dataset.w; sel.has(k) ? sel.delete(k) : sel.add(k); drawList(); };
A.selAll = () => { shown().forEach(w => sel.add(E.key(w))); drawList(); };
A.selNone = () => { sel.clear(); drawList(); };
A.star = b => { const p = E.ensure(b.dataset.w); p.st = p.st ? 0 : 1; p.t = Date.now(); E.save(); drawList(); if (U.sheetEl) wordSheet(b.dataset.w); };
A.practiceSel = () => { const ws = S.list.filter(w => sel.has(E.key(w))); sel.clear(); U.startSession("custom", ws, "Picked words"); };

/* ---------- WORD DETAILS ---------- */
A.wsheet = b => wordSheet(b.dataset.w);
function wordSheet(k){
  const w = S.list.find(x => E.key(x) === k) || k, info = E.info(w), p = E.p(w) || {b: 0, n: 0, c: 0, x: [], h: {}, l: 0};
  const hot = Object.entries(p.h || {}).filter(([, n]) => n >= 1).map(([i]) => +i);
  U.sheet('<div class="row between"><span class="muted small">' + esc(E.LEVELS[p.b] || "New") + (E.tricky(w) ? " · tricky" : "") + '</span><button class="iconbtn" data-act="closeSheet" aria-label="Close">' + I.close + "</button></div>" +
    '<div class="big-word word" style="font-size:clamp(40px,8vw,64px)">' + U.wordHTML(info.w, info.hard, hot) + '</div>' + U.syl(info) + "" +
    '<div class="tools mt"><button class="tool" data-act="sSay" data-w="' + esc(k) + '">' + I.speaker + 'Hear it</button><button class="tool" data-act="sSpell" data-w="' + esc(k) + '">' + I.abc + "Spell it</button>" +
      (info.fun ? '<button class="tool" data-act="sFun" data-w="' + esc(k) + '">' + I.smile + "Funny trick</button>" : "") + U.mineTool(w, "sMine", ' data-w="' + esc(k) + '"') + "</div>" +
    (info.def ? '<p class="clue"><b>' + esc(info.pos || "") + "</b> " + esc(info.def) + "</p>" : "") + (info.sent ? '<p class="center muted">' + esc(info.sent) + "</p>" : "") +
    U.tricks(info) + '<div class="rulechips">' + U.ruleChips(info) + "</div>" +
    (hot.length ? '<p class="small center mt">Red letters are where she has slipped before.</p>' : "") +
    '<div class="stats" style="margin-top:14px"><div class="stat"><b>' + (p.n ? p.c + "/" + p.n : "0") + '</b><span>right / tries</span></div><div class="stat"><b>' + (p.l || 0) + '</b><span>times forgotten</span></div><div class="stat"><b style="font-size:22px">' + esc(p.due ? fmtDay(p.due) : "–") + "</b><span>next review</span></div></div>" +
    (p.x && p.x.length ? '<p><b>Her misspellings:</b> <span class="word">' + p.x.map(esc).join(", ") + "</span></p>" : "") +
    '<div class="row mt"><button class="btn pri" data-act="sPractice" data-w="' + esc(k) + '">Practice now</button><button class="btn" data-act="star" data-w="' + esc(k) + '">' + (p.st ? "Unstar" : "Star as tricky") + '</button><button class="btn" data-act="editWord" data-w="' + esc(k) + '">Edit tips</button><button class="btn" data-act="resetWord" data-w="' + esc(k) + '">Reset word</button></div>');
}
A.sSay = b => E.sayWord(E.info(b.dataset.w).w);
A.sSpell = b => E.spellOut(E.info(b.dataset.w).w);
A.sFun = b => E.say(E.lines.fun(E.info(b.dataset.w)));
A.sMine = b => { const k = b.dataset.w; U.mineSheet(S.list.find(x => E.key(x) === k) || k, () => wordSheet(k)); };
A.sPractice = b => { const w = S.list.find(x => E.key(x) === b.dataset.w) || b.dataset.w; U.closeSheet(); U.startSession("custom", [w], "One word"); };
A.resetWord = b => { const k = b.dataset.w; U.confirm("Reset the progress for \"" + k + "\"? It will start over as a new word.", "Reset word", () => { delete S.prog[k]; E.save(); U.go(U.view, U.arg); }); };
A.editWord = b => {
  const k = b.dataset.w, info = E.info(S.list.find(x => E.key(x) === k) || k);
  const f = (id, label, val, area) => '<label class="f">' + label + (area ? '<textarea id="' + id + '" style="min-height:70px">' + esc(val) + "</textarea>" : '<input type="text" id="' + id + '" value="' + esc(val) + '">') + "</label>";
  U.sheet("<h3>Edit " + esc(info.w) + '</h3><div class="form">' + f("eSyl", "Syllables (use · or -)", info.syl) + f("ePos", "Part of speech", info.pos || "") + f("eOri", "Origin", info.origin || "") + f("eHard", "Tricky parts (comma separated)", (info.hard || []).join(", ")) + "</div>" +
    '<div class="form mt" style="grid-template-columns:minmax(0,1fr)">' + f("eDef", "Meaning", info.def || "", 1) + f("eSent", "Sentence (must include the word)", info.sent || "", 1) + f("eTip", "Memory trick", info.tip || "", 1) + "</div>" +
    '<div class="row mt"><button class="btn pri" data-act="saveWord" data-w="' + esc(k) + '">Save</button><button class="btn" data-act="closeSheet">Cancel</button></div>');
};
A.saveWord = b => {
  const k = b.dataset.w, v = id => document.getElementById(id).value.trim(), w = S.list.find(x => E.key(x) === k) || k;
  S.custom[k] = {w, syl: v("eSyl").replace(/-/g, "·"), pos: v("ePos"), origin: v("eOri"), hard: v("eHard").split(",").map(s => s.trim()).filter(s => s && k.includes(s.toLowerCase())), def: v("eDef"), sent: v("eSent"), tip: v("eTip"), tags: E.info(w).tags, src: "parent", u: Date.now()};
  E.save(); U.closeSheet(); U.toast("Saved"); if (U.view === "parent") U.go("parent");
};

/* ---------- RULES & TRICKS ---------- */
A.rules = () => U.go("rules");
U.views.rules = function(){
  const by = {}; for (const w of S.list) for (const t of E.info(w).tags) if (RULES[t]) (by[t] = by[t] || []).push(w);
  const order = Object.keys(by).sort((a, b) => by[b].length - by[a].length);
  app.innerHTML = U.top("Rules & tricks") + '<main><h2>How to remember any spelling</h2><div class="strats">' + STRATEGIES.map(s => '<div class="strat"><h3>' + esc(s.t) + '</h3><p class="small">' + esc(s.d) + "</p></div>").join("") + "</div>" +
    '<h2>Patterns in her words</h2><p class="muted">Each card shows a pattern and the words on her list that use it. Practicing a group helps the pattern click.</p><div class="rules">' +
    order.map(t => '<div class="rule"><h3>' + esc(RULES[t].name) + '</h3><p class="small">' + esc(RULES[t].hook) + '</p><div class="ws">' + by[t].map(w => '<span class="wchip ' + (E.status(w) === "mastered" ? "mastered" : E.tricky(w) ? "tricky" : "") + '">' + esc(w) + "</span>").join("") + '</div><button class="btn" data-act="ruleGo" data-r="' + t + '">Practice these ' + by[t].length + "</button></div>").join("") +
    '</div><h2 class="mt" style="margin-top:28px">On bee day</h2><div class="panel"><ul style="margin:0;padding-left:1.2em;font-size:18px">' + BEE_TIPS.map(t => "<li>" + esc(t) + "</li>").join("") + "</ul></div></main>";
  A.ruleGo = b => U.startSession("custom", by[b.dataset.r], RULES[b.dataset.r].name);
};

/* ---------- PARENT ---------- */
A.parent = () => U.go("parent");
const parseList = txt => { const seen = new Set(), out = []; for (let s of txt.split(/[\n,;\t]+/)) { s = s.replace(/^\s*(\d+[.)]|[-*•])\s*/, "").trim().replace(/\s+/g, " "); if (!s || !/^[A-Za-z][A-Za-z' -]{0,29}$/.test(s)) continue; const k = E.key(s); if (!seen.has(k)) { seen.add(k); out.push(s); } } return out; };
U.views.parent = function(){
  const st = S.settings, vs = E.voices(), cur = E.voice(), autoN = (() => { const s = st.newPerDay; st.newPerDay = 0; const n = E.newPerDay(); st.newPerDay = s; return n; })();
  const plain = S.list.filter(w => !E.info(w).rich);
  const src = w => { const k = E.key(w); return S.custom[k] ? (S.custom[k].src === "claude" ? "Claude tips" : "your edits") : E.BANK[k] ? "hand-made tips" : "pattern tips only"; };
  app.innerHTML = U.top("Parent settings", '<span class="sync ' + E.sync.state + '" style="color:var(--honey-ink)"><i></i>' + esc(E.sync.note) + "</span>") + "<main>" +
    '<div class="panel"><h3>Speller</h3><div class="form">' +
    '<label class="f">Name<input type="text" id="pName" value="' + esc(st.name) + '" placeholder="Speller"></label>' +
    '<label class="f">Spelling bee date<input type="date" id="pBee" value="' + esc(E.beeDate()) + '"></label>' +
    '<label class="f">New words per day<select id="pNew"><option value="0">Auto (' + autoN + " a day)</option>" + [3, 4, 5, 6, 8, 10, 12, 15].map(n => '<option value="' + n + '"' + (st.newPerDay === n ? " selected" : "") + ">" + n + "</option>").join("") + "</select></label>" +
    '<label class="f">Words per practice<select id="pSize">' + [10, 15, 20, 25, 30].map(n => '<option value="' + n + '"' + (st.sessionSize === n ? " selected" : "") + ">" + n + "</option>").join("") + "</select></label>" +
    '<label class="f">Keyboard<select id="pKb"><option value="qwerty"' + (st.kb === "qwerty" ? " selected" : "") + '>QWERTY (like a computer)</option><option value="abc"' + (st.kb === "abc" ? " selected" : "") + ">ABC order</option></select></label>" +
    (E.clipCount() ? '<label class="toggle"><input type="checkbox" id="pNat"' + (st.natural !== false ? " checked" : "") + "> Recorded voice (" + E.clipCount() + ' recordings of her words, sentences and letters)</label><p class="small muted" id="offNote"></p>' : "") +
    '<label class="f">' + (E.clipCount() ? "Device voice, for anything not recorded" : "Voice") + '<select id="pVoice">' + (vs.length ? '<option value="">Automatic: best on this device' + (E.autoVoice() ? " (" + esc(E.autoVoice().name) + ")" : "") + "</option>" + vs.map(v => '<option value="' + esc(v.name) + '"' + (st.voice && cur && cur.name === v.name ? " selected" : "") + ">" + esc(v.name + " (" + v.lang + ")") + "</option>").join("") : "<option>Device voice</option>") + "</select></label>" +
    '<label class="f">Speaking speed <input type="range" id="pRate" min="0.6" max="1.2" step="0.05" value="' + st.rate + '" style="accent-color:var(--honey);min-height:44px"></label>' +
    '<div><button class="btn" data-act="testVoice">' + I.speaker + "Test the voice</button></div>" +
    '<label class="toggle"><input type="checkbox" id="pTeach"' + (st.teach !== false ? " checked" : "") + "> Learn every word first (she hears it spelled and hears its trick, then spells it), before rounds test her</label>" +
    '<label class="toggle"><input type="checkbox" id="pAuto"' + (st.autoSay ? " checked" : "") + "> Say each word automatically</label>" +
    '<label class="toggle"><input type="checkbox" id="pSnd"' + (st.sounds ? " checked" : "") + "> Sound effects</label>" +
    '</div><p class="small muted mt">No sound on iPhone or iPad? Turn the volume up and check that silent mode is off.</p></div>' +
    '<div class="panel"><h3>Word list (' + S.list.length + ' words)</h3><p class="small">Paste the school list: one word per line, or separated by commas. Progress is kept for every word, even if you remove it and add it back.</p>' +
    '<textarea id="pList" placeholder="because&#10;friend&#10;beautiful"></textarea><div class="row mt"><button class="btn pri" data-act="addWords">Add these words</button><button class="btn" data-act="replaceWords">Replace the whole list</button><button class="btn" data-act="schoolList">Use her school list</button></div>' +
    (plain.length ? '<div class="note mt"><b>' + plain.length + " word" + (plain.length === 1 ? " has" : "s have") + " only automatic pattern tips.</b> " + (U.hasSample ? 'Claude can write a meaning, sentence, syllables and a memory trick for each. <div class="row mt"><button class="btn dark" data-act="makeAids">Write tips with Claude</button><span id="aidNote" class="small"></span></div>' : "You can add a meaning, sentence and memory trick with Edit tips, or send the list to Claude in chat.") + "</div>" : "") +
    '<details class="mt"><summary>See and edit all ' + S.list.length + ' words</summary><div class="wlist" style="margin-top:8px">' + S.list.map(w => '<div class="wrow" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr) 84px 44px"><button class="wname" data-act="wsheet" data-w="' + esc(E.key(w)) + '">' + esc(w) + '</button><div class="meta">' + src(w) + '</div><button class="btn" data-act="editWord" data-w="' + esc(E.key(w)) + '">Edit</button><button class="star" data-act="rmWord" data-w="' + esc(E.key(w)) + '" aria-label="Remove ' + esc(w) + '" style="color:var(--bad)">' + I.close + "</button></div>").join("") + "</div></details></div>" +
    '<div class="panel"><h3>How the app teaches</h3><ul class="small" style="padding-left:1.2em;margin:0">' +
    "<li><b>Testing beats re-reading.</b> She spells each word from memory (a dictation test) instead of copying it. Retrieval practice beat copying for elementary spellers (Jones et al., 2016).</li>" +
    "<li><b>Spacing.</b> A word comes back after 1, 2, 4, 7 and 14 days when she gets it right, and the next day when she misses it. Spaced drills beat cramming for spelling (Fishman, Keller &amp; Atkinson, 1968). The gaps shrink automatically as the bee gets close.</li>" +
    "<li><b>Successive relearning.</b> A missed word is fixed right away, comes back a few words later in the same session, and again on later days until it sticks (Rawson &amp; Dunlosky).</li>" +
    "<li><b>Learn first, then test.</b> Each word is taught first: the app says it, spells it as each letter lights up, says it again and reads its funny trick: a silly picture or story that holds on to the hard letters (pennies: Y says bye-bye, I-E-S say hi), with the plain spelling pattern shown under it. Then she spells it with the word covered and fixes any slip right away (look, say, cover, write, check: cover-copy-compare, a well-supported spelling routine). Rounds then test the words she has learned, with no help.</li>" +
    "<li><b>Exact feedback, no wrong spellings to stare at.</b> She sees the correct word with the slipped letters marked. The app never shows lists of misspellings to choose from, since seeing wrong spellings can make spelling worse (Brown, 1988).</li>" +
    "<li><b>Spelling voice, syllables, patterns and memory tricks.</b> Saying words as spelled (Wed-nes-day) helps children remember silent and unclear letters (Drake &amp; Ehri, 1984); explicit patterns and word parts also help.</li>" +
    "<li><b>Mastered</b> means spelled right on the first try on about five separate days with growing gaps. <b>Tricky</b> means missed after being learned, under 70% right, or starred.</li></ul></div>" +
    '<div class="panel"><h3>Backup</h3><p class="small">' + esc(E.sync.note) + (E.sync.state === "cloud" ? ". Progress syncs between devices signed in to your Claude account." : ". Progress stays on this device.") + ' You can also keep a copy.' + (E.mineCount() === 1 ? " Her recorded trick stays on this device only. It isn't in the backup, and resetting progress keeps it." : E.mineCount() ? " Her " + E.mineCount() + " recorded tricks stay on this device only. They aren't in the backup, and resetting progress keeps them." : "") + '</p><div class="row"><button class="btn" data-act="copyBk">Copy backup</button><button class="btn" data-act="restoreBk">Restore from a backup</button><button class="btn" data-act="resetAll" style="color:var(--bad)">Reset all progress</button></div></div></main>';
  const save = () => {
    st.name = document.getElementById("pName").value.trim().slice(0, 24); st.beeDate = document.getElementById("pBee").value;
    st.newPerDay = +document.getElementById("pNew").value; st.sessionSize = +document.getElementById("pSize").value; st.kb = document.getElementById("pKb").value;
    if (vs.length) st.voice = document.getElementById("pVoice").value; st.rate = +document.getElementById("pRate").value;
    if (document.getElementById("pNat")) st.natural = document.getElementById("pNat").checked;
    st.teach = document.getElementById("pTeach").checked; st.autoSay = document.getElementById("pAuto").checked; st.sounds = document.getElementById("pSnd").checked; st.u = Date.now(); E.save();
  };
  app.querySelectorAll("main .panel:first-child input, main .panel:first-child select").forEach(el => el.addEventListener("change", save));
  E.offlineAudio().then(n => { const el = document.getElementById("offNote"); if (el && n !== null) el.textContent = n >= E.clipCount() ? "All recordings are saved on this device, so it works offline." : "Saved for offline use so far: " + n + " of " + E.clipCount() + " recordings. The rest save while the app is open with internet."; });
};
A.testVoice = () => { const info = E.info(S.list[0] || "beautiful"); E.say([E.lines.beeIntro(info), E.lines.sentence(info)]); };
A.addWords = () => { const ws = parseList(document.getElementById("pList").value); if (!ws.length) { U.toast("Paste some words first"); return; } const have = new Set(S.list.map(E.key)); const add = ws.filter(w => !have.has(E.key(w))); S.list = S.list.concat(add); S.listU = Date.now(); E.save(); U.toast("Added " + add.length + " word" + (add.length === 1 ? "" : "s")); U.go("parent"); };
A.replaceWords = () => { const ws = parseList(document.getElementById("pList").value); if (!ws.length) { U.toast("Paste the new list first"); return; } U.confirm("Replace the list with these " + ws.length + " words? Progress on old words is kept in case you add them back.", "Replace list", () => { S.list = ws; S.listU = Date.now(); E.save(); U.go("parent"); }); };
A.schoolList = () => U.confirm("Switch back to her 100-word school list (3rd and 4th grade)? Progress on every word is kept.", "Use school list", () => { E.useSchoolList(); U.go("parent"); });
A.rmWord = b => { const k = b.dataset.w; S.list = S.list.filter(w => E.key(w) !== k); S.listU = Date.now(); E.save(); U.go("parent"); };
A.makeAids = async b => {
  const plain = S.list.filter(w => !E.info(w).rich), note = document.getElementById("aidNote");
  b.disabled = true; note.textContent = "Thinking…";
  try { const done = await E.makeAids(plain, t => { note.textContent = t; }); U.toast("Tips written for " + done.length + " words"); U.go("parent"); }
  catch (e) { b.disabled = false; note.textContent = {not_granted: "Claude wasn't allowed to help here.", rate_limited: "Claude is busy. Try again in a few minutes.", invalid_json: "That didn't come back right. Try again.", not_available: "Claude isn't available in this view."}[e && e.code] || "Something went wrong. Try again."; }
};
A.copyBk = async () => { try { await navigator.clipboard.writeText(E.exportJSON()); U.toast("Backup copied. Paste it into a note to keep it."); } catch (e) { U.sheet('<h3>Backup</h3><p class="small">Select all and copy this text:</p><textarea style="min-height:200px">' + esc(E.exportJSON()) + '</textarea><div class="row mt"><button class="btn" data-act="closeSheet">Done</button></div>'); } };
A.restoreBk = () => { U.sheet('<h3>Restore from a backup</h3><p class="small">Paste a backup copied from this app. It replaces the progress on this device and your account.</p><textarea id="bkTxt"></textarea><div class="row mt"><button class="btn pri" data-act="doRestore">Restore</button><button class="btn" data-act="closeSheet">Cancel</button></div>'); };
A.doRestore = () => { try { E.importJSON(document.getElementById("bkTxt").value); U.closeSheet(); U.toast("Restored"); U.go("home"); } catch (e) { U.toast("That doesn't look like a backup"); } };
A.resetAll = () => U.confirm("Erase all progress for every word? Your word list and tips stay. This can't be undone unless you copied a backup.", "Erase progress", () => { E.resetProgress(); U.go("home"); });

/* ---------- BOOT ---------- */
E.loadLocal();
E.seedKnown();
U.go("home");
E.loadClips().then(() => { if (U.view === "parent") U.go("parent"); });
E.loadMine();   // which words have her own recorded trick
E.onSync = () => { document.querySelectorAll(".sync").forEach(el => { el.className = "sync " + E.sync.state; el.lastChild.textContent = E.sync.note; }); };
E.connect(() => { if (["home", "progress", "rules"].includes(U.view)) U.go(U.view, U.arg); });
if (window.claude && window.claude.use) window.claude.use("sample").then(s => { U.hasSample = !!s; if (U.view === "parent") U.go("parent"); }).catch(() => {});
})();
