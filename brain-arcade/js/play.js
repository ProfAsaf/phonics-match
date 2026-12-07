// The play screen: question on top (or left), the game world below (or right).
// Right answer: the game celebrates. Wrong: a hint and one more try, then the right answer and a
// short explanation. A right answer on the second try lights up, but the game's turn (a treat, a
// chess move, fuel, bubbles) is only for a first try, so guessing doesn't pay. During a level check
// there is no right/wrong feedback, just "got it".
// Before a question on a skill that is new to the child (or missed twice in a row), a short worked
// example shows how (teach.js). Some answers are typed: a number pad for math facts, the letter keys
// for spelling (keypad.js).
// Playing together (together.js): two or three children take turns ("seats"), each with their own
// questions, level and subject; the game is shared. While it is a child's turn, player and sess are
// theirs. A right second try (after the hint, with help from the others) earns a teamwork heart.
import * as E from './engine.js';
import { GAMES } from './games.js';
import { speak, speakParts, speakMix, stopSpeech } from './speech.js';
import { soundURL } from './sounds.js';
import { sayTextOf, sayPartsOf, PRAISE, SECOND_TRY, TRY_AGAIN, RETELL, TEACH as TEACH_LINES, TOGETHER as TOGETHER_LINES } from './lines.js';
import { renderKeypad } from './keypad.js';
import { teachDue, noteTaught } from './teach.js';
import { sceneHTML } from './scenes.js';
import { sfx } from './sfx.js';
import { $, esc, wait, optionInner, centerIn } from './ui.js';
import { store } from './store.js';
import { STICKERS } from './stickers.js';
import { familyAdd, dailyTreasure } from './family.js';
import { noteRound, noteTogether } from './team.js';
import { PER_TURNS, partyPlayer } from './together.js';

export { sayTextOf };

function autoSay(item, player) {
  if (item.listen) return true;
  const mode = player.settings?.readAloud || 'auto';
  if (mode === 'tap') return false;
  if (mode === 'always') return true;
  const lvl = E.readingLevel(player);
  if (item.readingTest) return lvl < 1.0; // only the instruction, for early readers
  return lvl < Math.min(item.autoSayLevel ?? 2.0, 3.0);
}

export async function runRound(root, { player, players = null, subject, game, placement = null, onExit, onDone }) {
  const settings = store.settings;
  const team = players?.length > 1 ? players : null; // [{ player, subject }]: playing together
  const seats = (team || [{ player, subject }]).map((x) => ({
    player: x.player, subject: x.subject,
    sess: E.newSession(x.player, x.subject, { settings: { ...settings, focus: { [x.player.id]: x.player.settings?.focus || {} } }, placement: team ? false : placement }),
  }));
  for (const st of seats) { st.sess.game = game; if (team) st.sess.length = PER_TURNS[seats.length] || 4; }
  let seat = seats[0], sess = seat.sess;
  player = seat.player;
  const turns = []; // playing together: each answer in order, for the dots
  let hearts = 0;
  const lc = E.placementRounds(player, subject);
  root.innerHTML = `
  <div class="play g-${game}${sess.placement ? ' placing' : ''}${team ? ' together' : ''} starting">
    <header class="hud">
      <button class="hud-btn home" aria-label="Home">🏠</button>
      <div class="dots"></div>
      ${team ? '<div class="turn-chip"></div><div class="hud-hearts hidden" aria-label="Teamwork hearts">❤️ <b>0</b></div>' : ''}
      <div class="hud-stars"><span>⭐</span><b>${team ? 0 : player.stars || 0}</b></div>
    </header>
    <div class="qwrap">
      <section class="qpanel">
        ${sess.placement ? `<div class="ribbon">Level check · round ${Math.min(lc.of, lc.done + 1)} of ${lc.of} · just do your best</div>` : ''}
        <div class="passage hidden"></div>
        <div class="qtop"><button class="speak" aria-label="Read it to me">🔊</button><div class="prompt"></div></div>
        <div class="qhint hidden" aria-live="polite"></div>
        <div class="context hidden"></div>
        <div class="visual"></div>
        <div class="qtools"><button class="notsure">🤔 Not sure</button></div>
      </section>
      <div class="cards hidden"></div>
      <div class="spell hidden"></div>
    </div>
    <section class="stage"></section>
    <div class="why hidden"></div>
    <div class="pnote hidden" aria-live="polite"></div>
  </div>`;
  const el = {
    play: $('.play', root), dots: $('.dots', root), stars: $('.hud-stars b', root), prompt: $('.prompt', root), passage: $('.passage', root),
    context: $('.context', root), visual: $('.visual', root), stage: $('.stage', root), cards: $('.cards', root), spell: $('.spell', root),
    why: $('.why', root), notsure: $('.notsure', root), speakBtn: $('.speak', root), qwrap: $('.qwrap', root), note: $('.pnote', root), hint: $('.qhint', root),
    turn: $('.turn-chip', root), hearts: $('.hud-hearts', root),
  };
  if (!settings.showDontKnow) el.notsure.classList.add('hidden');
  // While answer cards or keys cover the game, its corner buttons (Rocket Ride's map and garage, the
  // monster's dress-up and castle) can't be reached, so they hide until the game shows again.
  const covering = new MutationObserver(() => el.play.classList.toggle('covered', !el.cards.classList.contains('hidden') || !el.spell.classList.contains('hidden')));
  for (const x of [el.cards, el.spell]) covering.observe(x, { attributes: true, attributeFilter: ['class'] });

  let resolvePick = null;
  const pick = (r) => { if (resolvePick) { const f = resolvePick; resolvePick = null; f(r); } };
  const nextPick = () => new Promise((r) => { resolvePick = r; });
  const skin = GAMES[game].make(el.stage, { onPick: (i) => pick({ type: 'choice', i }), player: team ? partyPlayer(seats.map((x) => x.player)) : player, playEl: el.play, answerHost: el.qwrap });

  let exiting = false;
  $('.home', root).addEventListener('click', () => { exiting = true; stopSpeech(); skin.abort?.(); pick({ type: 'exit' }); });
  await skin.start(seats.reduce((a, x) => a + x.sess.length, 0));
  el.notsure.addEventListener('click', () => pick({ type: 'dontknow' }));
  let current = null, lastPassage = null;
  el.speakBtn.addEventListener('click', () => { if (current) speakItem(current, true); });

  function drawDots() {
    if (team) { // everyone's turns in one row, each answer in its child's colour
      const n = Math.max(turns.length + 1, seats.reduce((a, x) => a + Math.max(x.sess.length, x.sess.i), 0));
      el.dots.innerHTML = Array.from({ length: n }, (_, k) => (k < turns.length ? `<i class="${turns[k].ok ? 'ok' : 'miss'}" style="--tc:${turns[k].color}"></i>` : `<i class="${k === turns.length ? 'now' : ''}"></i>`)).join('');
      return;
    }
    const n = Math.max(sess.length, sess.i);
    el.dots.innerHTML = Array.from({ length: n }, (_, k) => `<i class="${k < sess.results.length ? (sess.placement ? 'done' : sess.results[k].correct ? 'ok' : 'miss') : k === sess.results.length ? 'now' : ''}"></i>`).join('');
  }

  function speakItem(item, manual = false) {
    const p = item.passage;
    if (p && p.mode === 'listen' && (lastPassage !== p.id || manual)) {
      lastPassage = p.id;
      return speakParts([p.text, ...sayPartsOf(item)], { rate: (settings.rate || 0.95) * 0.95 }); // the story, then its question
    }
    if (p) lastPassage = p.id;
    if (item.playSounds) return speakMix([...sayPartsOf(item), { wait: 150 }, ...soundSteps(item)]); // Blend it: the question, then the sounds
    if (manual || autoSay(item, player)) return speakParts(sayPartsOf(item));
    return Promise.resolve();
  }

  // A word's letter sounds, each lighting up its letters (or its box) as it plays.
  function soundSteps(item, els = [...el.visual.querySelectorAll('.snd')]) {
    return item.sounds.map((id, i) => ({ url: soundURL(id), before: () => els[i]?.classList.add('on'), after: () => els[i]?.classList.remove('on'), gap: 450 })).filter((x) => x.url);
  }
  const canSound = (item) => item.sounds?.length && item.sounds.every((id) => soundURL(id));
  // a tap on one of Blend it's letters plays its sound again
  el.visual.addEventListener('click', (e) => {
    const b = e.target.closest('.snd');
    if (!b || !current?.sounds) return;
    const url = soundURL(b.dataset.snd);
    if (url) speakMix([{ url, before: () => b.classList.add('on'), after: () => b.classList.remove('on'), gap: 0 }]);
  });

  function render(item) {
    current = item;
    el.play.classList.remove('starting'); // the question card stays hidden while a game opens (its menus, a new egg...)
    skin.ask?.(item);
    // a missed question coming back (review.js) says so
    el.prompt.innerHTML = (item.again ? `<span class="again-tag">🔁 ${item.again === 'round' ? 'One more time' : 'From before'}</span>` : '') + esc(item.prompt);
    el.prompt.classList.toggle('long', item.prompt.length > 70);
    const p = item.passage;
    el.passage.classList.toggle('hidden', !p);
    if (p) {
      el.passage.className = `passage ${p.mode}`;
      el.passage.innerHTML = p.mode === 'listen'
        ? `${p.scene ? sceneHTML(p.scene, { cls: 'story-scene' }) : ''}<div class="story-card">${p.scene ? '' : `<span class="story-emoji">${p.emoji || '📖'}</span>`}<b>Story time</b><button class="btn small hear">🔊 Hear the story</button></div>`
        : `${p.setTitle ? `<div class="set-tag">📚 ${esc(p.setTitle)} · part ${p.part} of 3</div>` : ''}<h3>${p.emoji ? p.emoji + ' ' : ''}${esc(p.title)}</h3>${p.text.split(/\n\n+/).map((t) => `<p>${esc(t)}</p>`).join('')}`;
      $('.hear', el.passage)?.addEventListener('click', () => { lastPassage = null; speakItem(item, true); });
      if (lastPassage !== p.id) el.passage.scrollTop = 0;
    }
    el.context.classList.toggle('hidden', !item.context);
    if (item.context) el.context.textContent = item.context;
    el.visual.innerHTML = item.visual?.svg || item.visual?.html || '';
    el.visual.classList.toggle('empty', !item.visual);
    el.play.dataset.layout = item.layout;
    el.play.classList.toggle('has-passage', !!p && p.mode === 'read');
    el.cards.classList.add('hidden');
    el.spell.classList.add('hidden');
    el.hint.classList.add('hidden');
    spellState?.destroy?.();
    spellState = null;
    if (item.kind === 'spell' && item.input) return renderKeys(item);
    if (item.kind === 'spell') return renderSpell(item);
    if (skin.handles(item)) return skin.show(item);
    el.cards.classList.remove('hidden');
    el.cards.innerHTML = item.options.map((o, i) => `<button class="card" data-i="${i}">${optionInner(o)}</button>`).join('');
    el.cards.querySelectorAll('.card').forEach((b) => b.addEventListener('click', () => { if (!b.disabled) pick({ type: 'choice', i: +b.dataset.i }); }));
  }

  let spellState = null;
  // a typed answer: the number pad or the letter keys
  function renderKeys(item) {
    spellState = renderKeypad(el.spell, item, { onSubmit: (text) => pick({ type: 'spell', text }) });
  }
  function renderSpell(item) {
    const ans = item.units || item.answerText.split('');
    el.spell.className = `spell${item.units ? ' units' : ''}`;
    el.spell.innerHTML = `<div class="slots">${ans.map(() => '<span class="slot"></span>').join('')}</div>
      <div class="tiles">${item.tiles.map((t, i) => `<button class="tile" data-i="${i}">${esc(t)}</button>`).join('')}</div>
      <button class="undo" aria-label="Take back a letter">⌫</button>`;
    spellState = { item, typed: [] };
    const slots = [...el.spell.querySelectorAll('.slot')];
    const draw = () => slots.forEach((s, k) => { s.textContent = spellState.typed[k]?.ch || ''; s.classList.toggle('filled', !!spellState.typed[k]); });
    el.spell.querySelectorAll('.tile').forEach((t) => t.addEventListener('click', () => {
      if (t.disabled || spellState.typed.length >= slots.length) return;
      const url = item.tileSounds && soundURL(item.tileSounds[+t.dataset.i]);
      if (url) speakMix([{ url, gap: 0 }]); else sfx.tap(); // Sound boxes: each tile says its sound
      t.disabled = true;
      spellState.typed.push({ ch: t.textContent, tile: t });
      draw();
      if (spellState.typed.length === slots.length) setTimeout(() => pick({ type: 'spell', text: spellState.typed.map((x) => x.ch).join(item.units ? '|' : '') }), url ? 600 : 250);
    }));
    $('.undo', el.spell).addEventListener('click', () => { const x = spellState.typed.pop(); if (x) { x.tile.disabled = false; draw(); } });
    spellState.reset = (keepRight) => {
      const keep = keepRight ? spellState.typed.filter((x, k) => x.ch === ans[k] && spellState.typed.slice(0, k).every((y, j) => y.ch === ans[j])) : [];
      spellState.typed.slice(keep.length).forEach((x) => { x.tile.disabled = false; });
      spellState.typed = spellState.typed.slice(0, keep.length);
      draw();
    };
    spellState.show = (cls) => { slots.forEach((s, k) => { s.textContent = ans[k]; s.classList.add(cls); }); };
  }

  function flyStar(fromEl) {
    if (!fromEl) return;
    const a = fromEl.getBoundingClientRect(), b = $('.hud-stars', root).getBoundingClientRect();
    const s = document.createElement('div');
    s.className = 'flystar';
    s.textContent = '⭐';
    s.style.left = a.left + a.width / 2 + 'px';
    s.style.top = a.top + a.height / 2 + 'px';
    document.body.appendChild(s);
    requestAnimationFrame(() => { s.style.transform = `translate(${b.left + 12 - (a.left + a.width / 2)}px, ${b.top + 10 - (a.top + a.height / 2)}px) scale(.6)`; s.style.opacity = '0.3'; });
    setTimeout(() => { s.remove(); el.stars.textContent = team ? seats.reduce((a, x) => a + x.sess.stars, 0) : player.stars || 0; el.stars.parentElement.classList.add('bump'); setTimeout(() => el.stars.parentElement.classList.remove('bump'), 300); }, 650); // together: the stars of this round, all of them
  }

  async function showWhy(item) {
    const right = item.units ? `<span class="why-units">${item.units.map((u) => `<span class="snd">${esc(u)}</span>`).join('')}</span>`
      : item.input === 'digits' ? `<span class="o-label m">${esc(Number(item.answerText).toLocaleString('en-US'))}</span>`
        : item.kind === 'spell' ? `<span class="o-label m read">${esc(item.answerText)}</span>` : optionInner(item.options[item.answer]);
    el.why.innerHTML = `<div class="why-card"><div class="why-ans">${right}</div><p>${esc(item.why || '')}</p><button class="btn primary next">Next ▶</button></div>`;
    el.why.classList.remove('hidden');
    const sayWhy = item.whySay || item.why;
    if (item.whySounds && canSound(item)) speakMix([...soundSteps(item, item.units ? [...el.why.querySelectorAll('.why-units .snd')] : undefined), { wait: 150 }, item.word]); // the sounds, then the word
    else if (sayWhy && (autoSay({ ...item, listen: false, readingTest: false, autoSayLevel: 9 }, player) || item.listen)) speak(sayWhy);
    await new Promise((r) => {
      $('.next', el.why).addEventListener('click', r, { once: true });
      const arm = (x) => { if (x.type === 'exit') r(); else resolvePick = arm; }; // stray taps don't disarm Home
      resolvePick = arm;
    });
    resolvePick = null;
    stopSpeech();
    el.why.classList.add('hidden');
  }

  const optionEl = (i) => (skin.handles(current) ? skin.els[i] : el.cards.querySelector(`[data-i="${i}"]`));
  // a short note at the foot of the screen (not spoken)
  let noteT = 0, noted = false;
  function note(text) {
    el.note.textContent = text;
    el.note.classList.remove('hidden');
    clearTimeout(noteT);
    noteT = setTimeout(() => el.note.classList.add('hidden'), 2800);
  }
  // Time on the questions (reading, answering, a second try, the explanation), as against the
  // game's turns, for the grown-ups' "Games picked".
  const onQuestion = (ms) => { sess.learnMs = (sess.learnMs || 0) + Math.min(ms, 120000); };
  // During a level check every answer earns the game's turn (a chess move, bubbles, food...),
  // since no right or wrong is shown.
  async function moveAfterAnswer() {
    if (!skin.turnEveryAnswer) return;
    el.cards.classList.add('hidden');
    el.spell.classList.add('hidden');
    await skin.reward();
  }

  async function playItem(item) {
    if (window.__BA_TEST) window.__BA_TEST.item = item;
    render(item);
    drawDots();
    const t0 = performance.now(), since = () => Math.round(performance.now() - t0);
    speakItem(item);
    let scored = false, tries = 0;
    for (;;) {
      const r = await nextPick();
      if (r.type === 'exit') return 'exit';
      const ms = Math.round(performance.now() - t0);
      if (r.type === 'dontknow') {
        stopSpeech();
        if (!scored) { E.answer(sess, item, { dontKnow: true, ms }); scored = true; store.saveSoon(); if (team) { turns.push({ ok: false, color: player.color }); drawDots(); } }
        if (sess.placement) { onQuestion(ms); sfx.soft(); skin.clear(); await moveAfterAnswer(); return 'next'; }
        if (item.kind === 'choice') { skin.handles(item) ? skin.reveal(item.answer) : optionEl(item.answer)?.classList.add('reveal'); }
        else spellState?.show('right');
        await showWhy(item);
        onQuestion(since());
        skin.clear();
        return 'next';
      }
      const correct = r.type === 'spell' ? r.text === (item.answerKey ?? item.answerText) : r.i === item.answer;
      if (!scored) { E.answer(sess, item, r.type === 'spell' ? { text: r.text, ms } : { choice: r.i, ms }); scored = true; store.saveSoon(); if (team) { turns.push({ ok: correct, color: player.color }); drawDots(); } }
      stopSpeech();
      if (sess.placement) {
        onQuestion(ms);
        flyStar(r.type === 'choice' ? optionEl(r.i) : el.spell);
        if (r.type === 'choice' && skin.handles(item)) await skin.neutral(r.i);
        else { sfx.soft(); await wait(300); await moveAfterAnswer(); }
        return 'next';
      }
      if (correct) {
        sfx.good();
        if (tries === 0) flyStar(r.type === 'choice' ? optionEl(r.i) : el.spell);
        if (Math.random() < 0.35 || tries > 0) speak(tries ? SECOND_TRY : PRAISE[Math.floor(Math.random() * PRAISE.length)]);
        if (tries) { // the second try: the answer lights up, without the game's turn (once a round, a note says why)
          if (team) { hearts++; el.hearts.classList.remove('hidden'); $('b', el.hearts).textContent = hearts; el.hearts.classList.add('bump'); setTimeout(() => el.hearts.classList.remove('bump'), 300); note(TOGETHER_LINES.heart); } // teamwork: right after the hint
          else if (!noted && skin.firstTry) { noted = true; note(`✓ That's it! A first-try answer ${skin.firstTry}.`); }
          if (r.type === 'spell') { spellState.show('right'); await wait(900); }
          else if (skin.handles(item)) await skin.gotIt(r.i);
          else { optionEl(r.i)?.classList.add('right'); await wait(900); }
          onQuestion(since());
          return 'next';
        }
        onQuestion(ms);
        if (r.type === 'spell') { spellState.show('right'); await wait(500); el.spell.classList.add('hidden'); await skin.reward(); }
        else if (skin.handles(item)) await skin.markRight(r.i);
        else { optionEl(r.i)?.classList.add('right'); await wait(400); el.cards.classList.add('hidden'); await skin.reward(); }
        return 'next';
      }
      tries++;
      sfx.bad();
      const left = item.kind === 'choice' ? item.options.length - tries : 2; // a built answer (typed, tiles) gets a second try too
      if (r.type === 'choice') { if (skin.handles(item)) skin.markWrong(r.i); else { const c = optionEl(r.i); c?.classList.add('wrong'); if (c) c.disabled = true; } }
      else { el.spell.classList.add('shake'); setTimeout(() => el.spell.classList.remove('shake'), 500); spellState?.wrongShown?.(r.text); }
      if (tries >= 2 || left <= 1) {
        if (item.kind === 'choice') { skin.handles(item) ? skin.reveal(item.answer) : optionEl(item.answer)?.classList.add('reveal'); }
        else spellState.show('right');
        await wait(350);
        await showWhy(item);
        onQuestion(since());
        skin.clear();
        return 'next';
      }
      if (r.type === 'spell') { await wait(450); spellState.reset(true); }
      if (item.hint) { // a way to work it out (not the answer), shown and said
        el.hint.innerHTML = `<span>💡</span>${esc(item.hint)}`;
        el.hint.classList.remove('hidden');
        speakParts(item.hintAgain ? [item.hintSay || item.hint, ...sayPartsOf(item)] : [item.hintSay || item.hint]);
      } else speak(TRY_AGAIN);
    }
  }

  // After the last question about a passage (2nd grade up, once a round): tell it in one sentence,
  // out loud or typed, then compare with a model summary. Not scored; a grown-up sees the typed
  // ones in the report.
  async function retell(p) {
    const t0 = performance.now();
    const box = document.createElement('div');
    box.className = 'retell';
    box.innerHTML = `<div class="retell-card"><h3>🗣️ Tell it in one sentence</h3><p>What was <b>${esc(p.title)}</b> mostly about? Say it out loud, or type it.</p>
      <textarea rows="2" maxlength="300" placeholder="It was about…" autocapitalize="sentences"></textarea>
      <div class="row"><button class="btn primary done">Done ▶</button><button class="link skip">Skip</button></div></div>`;
    el.play.appendChild(box);
    speak(RETELL.ask);
    const tap = (sels) => new Promise((r) => {
      sels.forEach((s) => box.querySelector(s)?.addEventListener('click', () => r(s), { once: true }));
      const arm = (x) => { if (x.type === 'exit') r('exit'); else resolvePick = arm; };
      resolvePick = arm;
    });
    let how = await tap(['.done', '.skip']);
    const text = box.querySelector('textarea')?.value.trim().slice(0, 300) || '';
    let self = null;
    if (how === '.done') {
      box.querySelector('.retell-card').innerHTML = `<p class="muted">Here's one way to say it:</p><p class="model">${esc(p.summary)}</p>${text ? `<p class="mine">Yours: “${esc(text)}”</p>` : ''}<p>Did yours tell the big idea?</p>
        <div class="row"><button class="btn yes">👍 Yes</button><button class="btn no">🤔 Not quite</button></div>`;
      speak(RETELL.check);
      how = await tap(['.yes', '.no']);
      self = how === '.yes' ? 'yes' : how === '.no' ? 'no' : null;
    }
    resolvePick = null;
    stopSpeech();
    box.remove();
    if (how !== '.skip' && how !== 'exit') {
      (player.retells ||= []).push({ t: Date.now(), id: p.id, title: p.title, text, self });
      if (player.retells.length > 50) player.retells.splice(0, player.retells.length - 50);
    }
    onQuestion(performance.now() - t0);
  }

  // A worked example before the question (teach.js): steps shown one at a time while the voice says
  // each (with letter sounds where a step has them). Next ▶ goes on without waiting; Skip leaves.
  let shown = 0, lastTaughtFor = null;
  async function teachFirst(ex) {
    const t0 = performance.now();
    stopSpeech();
    const box = document.createElement('div');
    box.className = 'teach';
    box.innerHTML = `<div class="teach-card"><div class="t-head"><span>👀 ${esc(TEACH_LINES.watch)}</span><button class="link skip">Skip</button></div>
      <h3>${esc(ex.title)}</h3><div class="t-body"></div><p class="t-say"></p><div class="t-dots">${ex.steps.map(() => '<i></i>').join('')}</div>
      <div class="row"><button class="btn again hidden">↺ Again</button><button class="btn primary next">Next ▶</button></div></div>`;
    el.play.appendChild(box);
    const body = $('.t-body', box), sayEl = $('.t-say', box), next = $('.next', box), again = $('.again', box), dots = [...box.querySelectorAll('.t-dots i')];
    let k = -1, timer = 0, finish;
    const ended = new Promise((r) => { finish = r; });
    const last = () => k >= ex.steps.length - 1;
    function show(i) {
      clearTimeout(timer);
      k = i;
      const st = ex.steps[i];
      body.innerHTML = st.html;
      sayEl.textContent = (st.mix || [st.say]).filter((x) => typeof x === 'string').join(' ');
      dots.forEach((d, j) => d.classList.toggle('on', j <= i));
      next.textContent = last() ? `${TEACH_LINES.yourTurn} ▶` : 'Next ▶';
      next.classList.toggle('go', last());
      again.classList.toggle('hidden', !last());
      const lit = (at, on) => body.querySelector(`.t-l[data-i="${at}"]`)?.classList.toggle('on', on);
      // a letter sound plays while its letter lights up; with no recording on this device, the letter
      // lights up alone, for the child to say
      const steps = (st.mix || [st.say]).map((x) => (typeof x === 'string' ? x : { url: soundURL(x.snd), before: () => lit(x.at, true), after: () => lit(x.at, false), hold: 650, gap: x.gap ?? 350 }));
      const me = i, t1 = performance.now(), chars = sayEl.textContent.length;
      speakMix(steps).then((done) => {
        // on to the next step after a breath (and time to read it, if nothing was said aloud)
        const pause = Math.max(900, 1200 + chars * 45 - (performance.now() - t1));
        if (done && k === me && !last()) timer = setTimeout(() => { if (k === me) show(me + 1); }, pause);
      });
    }
    next.addEventListener('click', () => { if (last()) finish('done'); else show(k + 1); });
    again.addEventListener('click', () => show(0));
    $('.skip', box).addEventListener('click', () => finish(k >= ex.steps.length - 1 ? 'done' : 'skip'));
    const arm = (x) => { if (x.type === 'exit') finish('exit'); else resolvePick = arm; }; // Home still works
    resolvePick = arm;
    show(0);
    const how = await ended;
    clearTimeout(timer);
    resolvePick = null;
    stopSpeech();
    box.remove();
    if (how !== 'exit') noteTaught(player, ex, how);
    onQuestion(performance.now() - t0);
    shown++;
    return how;
  }

  // The next question: the same child's (alone, or a passage's next question), or the next child in
  // turn who has questions left.
  let turn = -1;
  function nextQuestion() {
    if (!team) return E.nextItem(sess);
    if (turn >= 0 && sess.queue.length) return E.nextItem(sess);
    for (let k = 1; k <= seats.length; k++) {
      const i = (turn + k) % seats.length, it = E.nextItem(seats[i].sess);
      if (!it) continue;
      turn = i;
      seat = seats[i]; sess = seat.sess; player = seat.player;
      el.turn.innerHTML = `<span class="av">${player.avatar}</span><b>${esc(player.name)}</b>`;
      el.turn.style.setProperty('--c', player.color);
      el.turn.classList.remove('pop'); void el.turn.offsetWidth; el.turn.classList.add('pop');
      el.play.style.setProperty('--turn', player.color);
      return it;
    }
    return null;
  }

  let item;
  while (!exiting && (item = nextQuestion())) {
    const pid = item.passage?.id;
    if (!sess.placement && !item.again && !(pid && pid === lastTaughtFor)) { // not a passage's later questions, nor a question coming back (it checks what stuck)
      const ex = teachDue(player, item, { placement: sess.placement, shown, level: E.strandInfo(player, item.strand).mean, hi: E.SKILL[item.skill]?.hi });
      lastTaughtFor = pid || null;
      if (ex && (await teachFirst(ex)) === 'exit') break;
    }
    const res = await playItem(item);
    if (res === 'exit') break;
    const p = item.passage;
    if (p?.mode === 'read' && p.summary && !sess.retold && !sess.placement && player.grade >= 2 && sess.queue[0]?.passage?.id !== p.id) { sess.retold = true; await retell(p); }
    store.saveSoon();
  }
  stopSpeech();
  spellState?.destroy?.();
  covering.disconnect();
  el.play.classList.remove('covered');
  if (exiting) {
    for (const st of seats) if (st.sess.results.length) { const r = E.finishRound(st.sess, STICKERS); familyAdd(store.family, r.stars); }
    store.save();
    skin.destroy();
    onExit?.();
    return;
  }
  if (team) { // each child's round counts for them; playing together gives a team prize once a day
    el.cards.classList.add('hidden');
    el.spell.classList.add('hidden');
    await skin.finish();
    const out = seats.map((st) => {
      const r = E.finishRound(st.sess, STICKERS);
      r.garden = familyAdd(store.family, r.stars);
      r.team = noteRound(store.data, st.player, { ...r, game });
      return { player: st.player, subject: st.subject, ...r };
    });
    const together = noteTogether(store.data, seats.map((x) => x.player));
    store.save();
    skin.destroy();
    onDone?.({ together: true, seats: out, hearts, prize: together.prize, game });
    return;
  }
  drawDots();
  el.cards.classList.add('hidden');
  el.spell.classList.add('hidden');
  await skin.finish();
  const result = E.finishRound(sess, STICKERS);
  result.garden = familyAdd(store.family, result.stars);
  result.treasure = dailyTreasure(player, E.dayKey());
  result.team = noteRound(store.data, player, { ...result, game });
  store.save();
  skin.destroy();
  onDone?.({ ...result, placement: sess.placement, subject, game });
}
