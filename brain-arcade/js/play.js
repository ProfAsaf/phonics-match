// The play screen: question on top (or left), the game world below (or right).
// Right answer: the game celebrates. Wrong: a red ✕ on it, a hint and one more try, then the right
// answer with a green ✓ and a short explanation headed "The answer is". A right answer on the second
// try lights up, but the game's turn (a treat, a chess move, fuel, bubbles) is only for a first try,
// so guessing doesn't pay. During a level check there is one try, no buzzer and no ✕, and every
// answer earns the game's turn; the right answer shows with a ✓ for a moment (v33: a family playing
// couldn't tell a miss, or what the answer was).
// Before a question on a skill that is new to the child (or missed twice in a row), a short worked
// example shows how (teach.js). Some answers are typed: a number pad for math facts, the letter keys
// for spelling (keypad.js).
// Playing together (together.js): two or three children take turns ("seats"), each with their own
// questions, level and subject; the game is shared. While it is a child's turn, player and sess are
// theirs. A right second try (after the hint, with help from the others) earns a teamwork heart.
// A team goal (v34) shows before the first turn and fills in the top bar: a first-try right answer,
// or a right one after help (with a heart), in that child's colour. Full, it's a moment for everyone
// (Balloon Pop's team bubbles, the family rocket's extra fuel) and stars for the family garden.
// The monster each child is raising (monster-pet.js) comes along to every game, in the top bar (its
// "buddy"): a first-try right answer is a treat for it, and it hatches, grows and gets its surprises
// right there. The big moments show after the answer, before the next question (buddyMoment).
import * as E from './engine.js';
import { GAMES } from './games.js';
import { speak, speakParts, speakMix, stopSpeech } from './speech.js';
import { soundURL } from './sounds.js';
import { sayTextOf, sayPartsOf, PRAISE, SECOND_TRY, TRY_AGAIN, FAST, COUNT_TIP, RETELL, TEACH as TEACH_LINES, TOGETHER as TOGETHER_LINES, LOOK, BUDDY } from './lines.js';
import { renderKeypad } from './keypad.js';
import { teachDue, noteTaught } from './teach.js';
import { sceneHTML } from './scenes.js';
import { sfx } from './sfx.js';
import { music } from './music.js';
import { $, esc, wait, optionInner, centerIn, burst, mark, mkHTML } from './ui.js';
import { store } from './store.js';
import { STICKERS } from './stickers.js';
import { pic } from './pictures.js';
import { drawIn } from './drawn.js';
import { familyAdd, dailyTreasure } from './family.js';
import { checkMilestones } from './milestones.js';
import { noteRound, noteTogether, noteTeamGoal } from './team.js';
import { noteCup } from './cup.js';
import { PER_TURNS, partyPlayer, goalNeed, goalBarHTML, GOAL_GARDEN } from './together.js';
import { treat, loadPet, isEgg, stageOf, STAGES, HATCH, menuOf, growthLine, extraLine, lookOf } from './monster-pet.js';
import { monsterSVG, eggSVG } from './monster-art.js';

export { sayTextOf };

const { autoSay } = E; // is a question read aloud without a tap (engine.js)

export async function runRound(root, { player, players = null, subject, game, placement = null, onExit, onDone }) {
  const settings = store.settings;
  const team = players?.length > 1 ? players : null; // [{ player, subject }]: playing together
  const seats = (team || [{ player, subject }]).map((x) => ({
    player: x.player, subject: x.subject,
    sess: E.newSession(x.player, x.subject, { settings: { ...settings, focus: { [x.player.id]: x.player.settings?.focus || {} } }, placement: team ? false : placement, clothes: GAMES[game].clothes }),
  }));
  for (const st of seats) { st.sess.game = game; if (team) { st.sess.length = PER_TURNS[seats.length] || 4; st.sess.together = true; } }
  let seat = seats[0], sess = seat.sess;
  player = seat.player;
  const turns = []; // playing together: each answer in order, for the dots
  let hearts = 0, helper = null; // teamwork hearts, and who is helping with this question
  const heartsBy = {}; // player id -> hearts (the helper and the one helped each get one)
  // the team goal (v34): how many it needs, and what filled it so far ({ c: colour, h: after help })
  const goal = team ? { need: goalNeed(seats.reduce((a, x) => a + x.sess.length, 0)), segs: [], reached: false } : null;
  let goalNews = false; // just filled: its moment comes after this answer's turn in the game
  const lc = E.placementRounds(player, subject);
  music.play(game); // each game has its own tune
  root.innerHTML = `
  <div class="play g-${game}${sess.placement ? ' placing' : ''}${team ? ' together' : ''} starting">
    <header class="hud">
      <button class="hud-btn home" aria-label="Home">${pic('🏠')}</button>
      <div class="dots"></div>
      ${team ? `<div class="team-goal" role="img"></div><div class="turn-chip"></div><div class="hud-hearts hidden" aria-label="Teamwork hearts">${pic('❤️')} <b>0</b></div>` : ''}
      ${game !== 'monster' ? '<button class="hud-buddy" aria-label="Your monster"></button>' : ''}
      <div class="hud-stars"><span>${pic('⭐')}</span><b>${team ? 0 : player.stars || 0}</b></div>
    </header>
    <div class="qwrap">
      <section class="qpanel">
        ${sess.placement ? `<div class="ribbon">Level check · round ${Math.min(lc.of, lc.done + 1)} of ${lc.of} · just do your best</div>` : ''}
        <div class="passage hidden"></div>
        <div class="qtop"><button class="speak" aria-label="Read it to me">${pic('🔊')}</button><div class="prompt"></div></div>
        <div class="qhint hidden" aria-live="polite"></div>
        <div class="context hidden"></div>
        <div class="visual"></div>
        <div class="qtools"><button class="notsure">${pic('🤔')} Not sure</button></div>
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
    turn: $('.turn-chip', root), hearts: $('.hud-hearts', root), buddy: $('.hud-buddy', root), goal: $('.hud .team-goal', root), panel: $('.qpanel', root),
  };
  if (!settings.showDontKnow) el.notsure.classList.add('hidden');
  // (v56) A finger that was down before a question or a card came up (steering a flight, popping bubbles) lifts on whatever lies under it
  // by then. That is no tap on it: it typed a digit into the next answer, or closed a card nobody had seen. Nor does an answer take a tap in
  // its first moment, meant for what was there before. A button the finger went down on works (🏠, the castle), and so do a keyboard and
  // a click with no finger.
  let downAt = 0, downOn = null, upAt = 0;
  const cameUp = () => { upAt = performance.now(); }, comeUp = (card) => { el.play.appendChild(card); cameUp(); };
  el.play.addEventListener('pointerdown', (e) => { downAt = performance.now(); downOn = e.target.closest('button'); }, true);
  el.play.addEventListener('click', (e) => {
    if (!downAt || !e.detail) return;
    const answer = e.target.closest('.cards, .spell') || skin.els?.some((x) => x.contains(e.target)), b = e.target.closest('button');
    if (answer ? downAt < upAt + 200 : downAt < upAt && (!b || b !== downOn)) { e.stopPropagation(); e.preventDefault(); }
  }, true);
  // While answer cards or keys are up, the game's corner buttons (Rocket Ride's map and garage, the
  // monster's dress-up and castle) stay at the foot of its world, above them (v35: they used to hide).
  // The answers dock at the foot of the game, and the game's world moves up above them, at full
  // strength (it used to sit washed out under the cards and keys): --dock is the panel's height.
  let dockH = -1;
  function dock() {
    const p = [el.cards, el.spell].find((x) => !x.classList.contains('hidden'));
    const h = p && !el.play.classList.contains('g-chess') ? Math.round(p.getBoundingClientRect().height) : 0;
    if (h === dockH) return;
    dockH = h;
    el.play.style.setProperty('--dock', h + 'px');
    el.play.classList.toggle('docked', h > 0);
    skin?.docked?.(h);
  }
  const covering = new MutationObserver(() => { el.play.classList.toggle('covered', !el.cards.classList.contains('hidden') || !el.spell.classList.contains('hidden')); dock(); });
  for (const x of [el.cards, el.spell]) covering.observe(x, { attributes: true, attributeFilter: ['class'] });
  const docking = new ResizeObserver(dock);
  for (const x of [el.cards, el.spell]) docking.observe(x);

  // The question's picture gets the room its card has left. A hint, a long question or a short screen leaves less, so the
  // picture is drawn smaller: an svg by its height, down to its least in app.css; the others by --fit, down to 0.7. Past
  // that the card scrolls. It never lies over the question, 🔊, the hint or Not sure (v43: on a phone ten circles covered
  // "80 ÷ 10 = ?", and most clocks their hint).
  function fitPicture() {
    const pic = el.visual.firstElementChild;
    if (!pic) return;
    pic.style.maxHeight = '';
    el.visual.style.removeProperty('--fit');
    for (let k = 0, fit = 1; k < 4; k++) { // (letters that wrap, or a card that centres what it holds, need a second look)
      const over = el.panel.scrollHeight - el.panel.clientHeight, h = parseFloat(getComputedStyle(pic).height);
      if (over < 1 || !h) return;
      if (pic.matches('svg')) pic.style.maxHeight = `${h - over}px`;
      else el.visual.style.setProperty('--fit', fit = Math.max(0.7, fit * (1 - over / h) - 0.01));
    }
  }
  const fitting = new ResizeObserver(fitPicture); // (the screen turned; the hint came up; the question took a second line)
  for (const x of [el.play, el.prompt, el.context, el.hint]) fitting.observe(x);

  let resolvePick = null;
  const pick = (r) => { if (resolvePick) { const f = resolvePick; resolvePick = null; f(r); } };
  const nextPick = () => new Promise((r) => { resolvePick = r; });
  const skin = GAMES[game].make(el.stage, { onPick: (i) => pick({ type: 'choice', i }), player: team ? partyPlayer(seats.map((x) => x.player)) : player, playEl: el.play, answerHost: el.qwrap });

  drawBuddy();
  let exiting = false;
  $('.home', root).addEventListener('click', () => { exiting = true; stopSpeech(); skin.abort?.(); pick({ type: 'exit' }); });
  await skin.start(seats.reduce((a, x) => a + x.sess.length, 0));
  el.notsure.addEventListener('click', () => pick({ type: 'dontknow' }));
  let current = null, lastPassage = null, gate = null;
  el.speakBtn.addEventListener('click', () => { if (current) waitHeard(speakItem(current, true)); });

  function drawDots() {
    const n = team ? Math.max(turns.length + 1, seats.reduce((a, x) => a + Math.max(x.sess.length, x.sess.i), 0)) : Math.max(sess.length, sess.i);
    el.dots.style.cssText = `--n:${n};--row:${n > 10 ? Math.ceil(n / 2) : n}`; // (--row: how many on a line on a phone)
    if (team) { // everyone's turns in one row, each answer in its child's colour
      el.dots.innerHTML = Array.from({ length: n }, (_, k) => (k < turns.length ? `<i class="${turns[k].ok ? 'ok' : 'miss'}" style="--tc:${turns[k].color}"></i>` : `<i class="${k === turns.length ? 'now' : ''}"></i>`)).join('');
      return;
    }
    el.dots.innerHTML = Array.from({ length: n }, (_, k) => `<i class="${k < sess.results.length ? (sess.placement ? 'done' : sess.results[k].correct ? 'ok' : 'miss') : k === sess.results.length ? 'now' : ''}"></i>`).join('');
  }
  // Playing together: the team goal's meter, in the top bar in place of the dots (v34)
  function drawGoal(fresh = false) {
    if (!goal) return;
    el.goal.innerHTML = goalBarHTML(goal);
    el.goal.setAttribute('aria-label', `Team goal: ${goal.segs.length} of ${goal.need}`);
    el.goal.classList.toggle('full', goal.reached);
    if (fresh) [...el.goal.querySelectorAll('.tgoal-bar i.on')].pop()?.classList.add('fresh');
  }
  function fillGoal(color, helped = false) {
    if (!goal || goal.reached) return;
    goal.segs.push({ c: color, h: helped });
    if (goal.segs.length >= goal.need) { goal.reached = true; goalNews = true; }
    drawGoal(true);
  }
  drawGoal();

  // Says a question (and its story, the first time); resolves with how it went (speech.js): 'ok',
  // 'cut', 'silent', or 'none' (not read aloud). When no sound could play, 🔊 pulses for a tap: on an
  // iPad that tap starts the sound again (v41).
  function speakItem(item, manual = false) {
    const how = sayItem(item, manual);
    how.then((h) => {
      if (h === 'ok') item.heard = true; // (kept with the answer: soundOf)
      else if (h === 'silent') item.silent = true;
      else if (h === 'cut') item.spoke = true;
      if (current !== item || (h !== 'ok' && h !== 'silent')) return;
      el.play.classList.toggle('no-sound', h === 'silent');
      if (h === 'silent') note('🔇 No sound? Tap 🔊');
    });
    return how;
  }
  function sayItem(item, manual) {
    const p = item.passage;
    if (p && p.mode === 'listen' && (lastPassage !== p.id || manual)) {
      lastPassage = p.id;
      return speakParts([p.text, ...sayPartsOf(item)], { rate: (settings.rate || 0.95) * 0.95 }); // the story, then its question
    }
    if (p) lastPassage = p.id;
    if (item.playSounds) return speakMix([...sayPartsOf(item), { wait: 150 }, ...soundSteps(item)]).then((done) => (done ? 'ok' : 'cut')); // Blend it: the question, then the sounds
    if (manual || autoSay(item, player)) return speakParts([...sayPartsOf(item), ...countTip(item)]);
    return Promise.resolve('none');
  }
  // How the voice went for a question, kept with its answer (v41): 'ok' (heard, perhaps after 🔊),
  // 'silent' (no sound could play), 'cut' (stopped early) or 'none' (not read aloud). A question that
  // has to be heard (engine.js needsSound) and couldn't be doesn't count for the level.
  function soundOf(item) {
    const snd = item.heard ? 'ok' : item.silent ? 'silent' : item.spoke ? 'cut' : 'none';
    return snd === 'silent' && E.needsSound(item, player) ? { snd, noSound: true } : { snd };
  }
  // The answers wait until the question has been said: always for Pre-K (a tap before it is a
  // guess), and for everyone while a listening story is told (v41: a 1st grader who answered 4 s
  // into a 12 s story was guessing, and their level fell). 🔊 pulses meanwhile. A replay (🔊, Hear
  // the story) starts the wait again; with no sound at all the answers open at once ('silent'). A
  // listening story can take a minute or more. (Also for any question that has to be heard, like
  // "find the word you hear": not before it has been said.) Put away while it was being said (the
  // iPad locked): the answers stay shut, and the next tap on one says it again (the tap that starts
  // the sound again, speech.js) (v41).
  function waitHeard(spoken) {
    const g = gate;
    if (!g || g.open || g.item !== current) return;
    const n = ++g.n; // the latest reading is the one to wait for
    g.away = false;
    Promise.race([spoken, wait(g.item.passage?.mode === 'listen' ? 90000 : 12000)]).then((how) => {
      if (gate !== g || g.open || n !== g.n) return;
      if (how === 'cut' && document.hidden) { g.away = true; return; }
      g.open = true;
      el.play.classList.remove('listen-first');
    });
  }
  // Pre-K and kindergarten: the first counting question of a round says the pictures can be tapped
  let tipped = false;
  function countTip(item) {
    if (tipped || item.skill !== 'count.objects' || (player.grade ?? 0) > 0) return [];
    tipped = true;
    return [COUNT_TIP];
  }
  // Counting pictures: a tap marks each one with its number, said out loud (counting by touching
  // each thing once), and a second tap takes the mark off.
  let counted = [];
  el.visual.addEventListener('click', (e) => {
    const x = e.target.closest('.egroup .e');
    if (!x || x.classList.contains('crossed')) return;
    const k = counted.indexOf(x);
    if (k >= 0) { counted.splice(k, 1); x.classList.remove('counted'); delete x.dataset.n; sfx.tap(); }
    else { counted.push(x); x.classList.add('counted'); speak(String(counted.length)); }
    counted.forEach((c, i) => { c.dataset.n = i + 1; });
  });
  // The shortest time the words on the screen could be read in (about 550 words a minute, far faster
  // than a child reads) for reading questions the voice doesn't read out, with a story, or with many
  // words to read: an answer before then is a guess, and isn't counted. A story counts the first time
  // it shows.
  const words = (s) => String(s ?? '').split(/\s+/).filter(Boolean).length;
  function readMs(item) {
    if (item.subject !== 'reading' || item.kind !== 'choice' || autoSay(item, player)) return 0;
    const story = item.passage?.mode === 'read' && lastPassage !== item.passage.id ? words(item.passage.text) : 0;
    const q = words(item.prompt) + words(item.context) + item.options.reduce((a, o) => a + words(o.label), 0);
    if (!story && q < 14) return 0;
    return (500 + 110 * (story + q)) * (window.__BA_TEST?.readScale ?? 1); // (tests read faster)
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

  // The question card: what is asked, with its passage or sentence and its picture.
  function fillCard(item) {
    // a missed question coming back (review.js) says so
    el.prompt.innerHTML = (item.again ? `<span class="again-tag">${pic('🔁')} ${item.again === 'round' ? 'One more time' : 'From before'}</span>` : '') + esc(item.prompt);
    el.prompt.classList.toggle('long', item.prompt.length > 70);
    const p = item.passage;
    el.passage.classList.toggle('hidden', !p);
    if (p) {
      el.passage.className = `passage ${p.mode}`;
      el.passage.innerHTML = p.mode === 'listen'
        ? `${p.scene ? sceneHTML(p.scene, { cls: 'story-scene' }) : ''}<div class="story-card">${p.scene ? '' : `<span class="story-emoji">${pic(p.emoji || '📖')}</span>`}<b>Story time</b><button class="btn small hear">${pic('🔊')} Hear the story</button></div>`
        : `${p.setTitle ? `<div class="set-tag">${pic('📚')} ${esc(p.setTitle)} · part ${p.part} of 3</div>` : ''}<h3>${p.emoji ? `${pic(p.emoji)} ` : ''}${esc(p.title)}</h3>${p.text.split(/\n\n+/).map((t) => `<p>${esc(t)}</p>`).join('')}`;
      $('.hear', el.passage)?.addEventListener('click', () => { lastPassage = null; waitHeard(speakItem(item, true)); });
      if (lastPassage !== p.id) el.passage.scrollTop = 0;
    }
    el.context.classList.toggle('hidden', !item.context);
    if (item.context) el.context.textContent = item.context;
    el.visual.innerHTML = item.visual?.svg || item.visual?.html || '';
    el.visual.classList.toggle('empty', !item.visual);
    el.play.dataset.layout = item.layout;
    el.play.classList.toggle('has-passage', !!p && p.mode === 'read');
    el.hint.classList.add('hidden');
    drawIn(el.panel); // (its pictures are there when it is measured)
    fitPicture();
  }
  if (window.__BA_TEST) window.__BA_TEST.card = { fill: fillCard, render, hint: (item) => { showHint(item, { say: false }); fitPicture(); } }; // (ui-test.mjs pictures)

  function render(item) {
    current = item;
    cameUp();
    counted = [];
    el.play.classList.remove('listen-first', 'no-sound');
    el.play.classList.toggle('prek', (player.grade ?? 0) < 0); // bigger buttons (at least 56px)
    el.play.classList.remove('starting'); // the question card stays hidden while a game opens (its menus, a new egg...)
    skin.ask?.(item);
    fillCard(item);
    el.cards.classList.add('hidden');
    el.spell.classList.add('hidden');
    spellState?.destroy?.();
    spellState = null;
    // Answers the game doesn't draw itself (keys, letter tiles, cards) dock below it, and the game
    // watches them come in (skin.thinking, skin.typing): the monster's eyes follow, the rocket's next
    // fuel light charges, a balloon fills up.
    if (item.kind === 'spell' && item.input) { renderKeys(item); skin.thinking?.(true, 'keys'); return; }
    if (item.kind === 'spell') { renderSpell(item); skin.thinking?.(true, 'tiles'); return; }
    if (skin.handles(item)) return skin.show(item);
    el.cards.classList.remove('hidden');
    el.cards.innerHTML = item.options.map((o, i) => `<button class="card" data-i="${i}">${optionInner(o)}</button>`).join('');
    el.cards.querySelectorAll('.card').forEach((b) => b.addEventListener('click', () => { if (!b.disabled) pick({ type: 'choice', i: +b.dataset.i }); }));
    skin.thinking?.(true, 'cards');
  }

  let spellState = null;
  // a typed answer: the number pad or the letter keys
  function renderKeys(item) {
    spellState = renderKeypad(el.spell, item, { onSubmit: (text) => pick({ type: 'spell', text }), onType: (n) => skin.typing?.(n) });
  }
  function renderSpell(item) {
    const ans = item.units || item.answerText.split('');
    el.spell.className = `spell${item.units ? ' units' : ''}`;
    el.spell.innerHTML = `<div class="slots">${ans.map(() => '<span class="slot"></span>').join('')}</div>
      <div class="tiles">${item.tiles.map((t, i) => `<button class="tile" data-i="${i}">${esc(t)}</button>`).join('')}</div>
      <button class="undo" aria-label="Take back a letter">⌫</button>`;
    spellState = { item, typed: [] };
    const slots = [...el.spell.querySelectorAll('.slot')], slotRow = $('.slots', el.spell);
    const unmark = () => { slots.forEach((s) => s.classList.remove('wrong')); slotRow.querySelector('.mk')?.remove(); };
    const draw = () => slots.forEach((s, k) => { s.textContent = spellState.typed[k]?.ch || ''; s.classList.toggle('filled', !!spellState.typed[k]); });
    el.spell.querySelectorAll('.tile').forEach((t) => t.addEventListener('click', () => {
      if (t.disabled || spellState.typed.length >= slots.length) return;
      const url = item.tileSounds && soundURL(item.tileSounds[+t.dataset.i]);
      if (url) speakMix([{ url, gap: 0 }]); else sfx.tap(); // Sound boxes: each tile says its sound
      t.disabled = true;
      spellState.typed.push({ ch: t.textContent, tile: t });
      draw();
      skin.typing?.(spellState.typed.length);
      if (spellState.typed.length === slots.length) setTimeout(() => pick({ type: 'spell', text: spellState.typed.map((x) => x.ch).join(item.units ? '|' : '') }), url ? 600 : 250);
    }));
    $('.undo', el.spell).addEventListener('click', () => { const x = spellState.typed.pop(); if (x) { x.tile.disabled = false; draw(); skin.typing?.(spellState.typed.length); } });
    spellState.reset = (keepRight) => {
      unmark();
      const keep = keepRight ? spellState.typed.filter((x, k) => x.ch === ans[k] && spellState.typed.slice(0, k).every((y, j) => y.ch === ans[j])) : [];
      spellState.typed.slice(keep.length).forEach((x) => { x.tile.disabled = false; });
      spellState.typed = spellState.typed.slice(0, keep.length);
      draw();
    };
    // a wrong word: its letters from the first wrong one turn red, with a ✕, until the next try (v33)
    spellState.wrongShown = () => {
      const bad = spellState.typed.findIndex((x, k) => x.ch !== ans[k]);
      slots.forEach((s, k) => s.classList.toggle('wrong', bad >= 0 && k >= bad));
      if (!slotRow.querySelector('.mk')) slotRow.insertAdjacentHTML('beforeend', mkHTML(false));
    };
    // the right word, in green with a ✓ (cls: 'right', or 'reveal' after a miss)
    spellState.show = (cls) => { unmark(); slots.forEach((s, k) => { s.textContent = ans[k]; s.classList.add(cls); }); slotRow.insertAdjacentHTML('beforeend', mkHTML(true)); };
  }

  function flyStar(fromEl) {
    if (!fromEl) return;
    const a = fromEl.getBoundingClientRect(), b = $('.hud-stars', root).getBoundingClientRect();
    const s = document.createElement('div');
    s.className = 'flystar';
    s.innerHTML = pic('⭐');
    s.style.left = a.left + a.width / 2 + 'px';
    s.style.top = a.top + a.height / 2 + 'px';
    document.body.appendChild(s);
    requestAnimationFrame(() => { s.style.transform = `translate(${b.left + 12 - (a.left + a.width / 2)}px, ${b.top + 10 - (a.top + a.height / 2)}px) scale(.6)`; s.style.opacity = '0.3'; });
    setTimeout(() => { s.remove(); el.stars.textContent = team ? seats.reduce((a, x) => a + x.sess.stars, 0) : player.stars || 0; el.stars.parentElement.classList.add('bump'); setTimeout(() => el.stars.parentElement.classList.remove('bump'), 300); }, 650); // together: the stars of this round, all of them
  }

  // ---- the monster buddy
  // Bigger as it grows (a baby at 80% of a grown-up's size, so it isn't lost up there), or its egg.
  function drawBuddy() {
    if (!el.buddy) return;
    const m = loadPet(player).cur;
    const look = isEgg(m) ? null : lookOf(m);
    el.buddy.innerHTML = isEgg(m) ? eggSVG(m) : monsterSVG(m, { look: { ...look, scale: 0.8 + ((look.scale - 0.62) * 0.2) / 0.38 } });
    el.buddy.classList.toggle('egg', isEgg(m));
    el.buddy.setAttribute('aria-label', isEgg(m) ? 'Your monster egg' : m.name || 'Your monster');
  }
  const buddyT = {};
  function buddyDo(classes, ms = 900) {
    if (!el.buddy) return;
    for (const c of classes) { el.buddy.classList.remove(c); clearTimeout(buddyT[c]); }
    void el.buddy.offsetWidth;
    for (const c of classes) { el.buddy.classList.add(c); buddyT[c] = setTimeout(() => el.buddy?.classList.remove(c), ms); }
  }
  // A treat: a bite of what it eats flies over from the answer (a sparkle onto an egg). Hatching,
  // a new size or a surprise waits in buddyNews for the moment after the answer.
  let buddyNews = null;
  function buddyTreat(fromEl) {
    if (!el.buddy) return;
    const r = treat(player);
    store.saveSoon();
    const m = loadPet(player).cur;
    if (r.hatched) buddyNews = { m, lines: [BUDDY.hatched], who: player };
    else if (r.grew) buddyNews = { m, lines: [growthLine(m, r.grew), extraLine(r.extra)].filter(Boolean), who: player };
    else if (r.extra) buddyNews = { m, lines: [extraLine(r.extra)], who: player };
    const foods = r.ate ? menuOf(r.ate).foods : null;
    const bit = foods ? foods[Math.floor(Math.random() * foods.length)] : '✨';
    const land = () => {
      if (r.hatched || r.grew || r.extra) drawBuddy();
      if (r.hatched) { sfx.crack(); buddyDo(['popin', 'happy'], 1200); }
      else if (r.warmed) buddyDo(['wobble'], 700);
      else { sfx.chomp(); buddyDo(r.grew ? ['growing', 'happy'] : ['chomp', 'happy'], r.grew ? 1000 : 800); }
    };
    if (!fromEl) { land(); return; }
    const a = fromEl.getBoundingClientRect(), b = el.buddy.getBoundingClientRect();
    const s = document.createElement('div');
    s.className = 'flystar flybite';
    s.textContent = bit;
    s.style.left = a.left + a.width / 2 + 'px';
    s.style.top = a.top + a.height / 2 + 'px';
    document.body.appendChild(s);
    requestAnimationFrame(() => { s.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top + b.height * 0.55 - (a.top + a.height / 2)}px) scale(.45)`; s.style.opacity = '0.4'; });
    setTimeout(() => { s.remove(); land(); }, 650);
  }
  // A tap on the buddy: it giggles, and a note says how long until it grows.
  el.buddy?.addEventListener('click', () => {
    const m = loadPet(player).cur, st = stageOf(m), k = STAGES.findIndex((x) => x.id === st.id), next = STAGES[k + 1];
    sfx.giggle();
    buddyDo(isEgg(m) ? ['wobble'] : ['tickle', 'happy'], 800);
    if (isEgg(m)) note(`🥚 ${HATCH - (m.warm || 0)} more right answer${HATCH - (m.warm || 0) === 1 ? '' : 's'} to hatch!`);
    else if (next) note(`${m.name || 'Your monster'}: ${next.from - m.fed} more treat${next.from - m.fed === 1 ? '' : 's'} to grow!`);
    else note(`${m.name || 'Your monster'} is all grown up! 🏰`);
  });
  // The big moment, after the answer: the monster up close, what happened said and shown. A tap goes
  // on sooner; Home still works.
  async function buddyMoment() {
    const news = buddyNews;
    buddyNews = null;
    if (!news || exiting || !news.lines.length) return 'done';
    if (window.__BA_TEST) (window.__BA_TEST.buddyLog ||= []).push(news.lines.join(' '));
    stopSpeech();
    const card = document.createElement('div');
    card.className = 'buddy-moment';
    card.innerHTML = `<div class="bm-in"><div class="bm-pet">${monsterSVG(news.m, { big: true })}</div>${news.lines.map((t) => `<p>${esc(t)}</p>`).join('')}</div>`;
    comeUp(card);
    sfx.win();
    const c = centerIn($('.bm-pet', card), card);
    burst(card, c.x, c.y, { n: 16, chars: ['✨', '⭐', '💖'], spread: 150 });
    const said = speakParts(news.lines);
    const how = await new Promise((r) => {
      Promise.all([said.catch(() => {}), wait(2200)]).then(() => setTimeout(() => r('done'), 700));
      setTimeout(() => r('done'), 12000); // in case the voice never finishes
      card.addEventListener('click', () => r('done'), { once: true });
      const arm = (x) => { if (x.type === 'exit') r('exit'); else resolvePick = arm; };
      resolvePick = arm;
    });
    resolvePick = null;
    stopSpeech();
    card.classList.add('out');
    setTimeout(() => card.remove(), 300);
    return how;
  }

  async function showWhy(item) {
    const right = item.units ? `<span class="why-units">${item.units.map((u) => `<span class="snd">${esc(u)}</span>`).join('')}</span>`
      : item.input === 'digits' ? `<span class="o-label m">${esc(Number(item.answerText).toLocaleString('en-US'))}</span>`
        : item.kind === 'spell' ? `<span class="o-label m read">${esc(item.answerText)}</span>` : optionInner(item.options[item.answer]);
    // headed "The answer is", with a ✓ (v33: the answer alone, with no words, wasn't clearly the answer)
    el.why.innerHTML = `<div class="why-card"><div class="why-head">${mkHTML(true)}<span>The answer is</span></div><div class="why-ans">${right}</div><p>${esc(item.why || '')}</p><button class="btn primary next">Next ▶</button></div>`;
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
  // The right answer with a green ✓ (v33), after a miss or "Not sure": on the game's piece or the card,
  // or in the typed answer's place (was: what the child typed, crossed out in front of it).
  function revealAnswer(item, was) {
    if (item.kind === 'choice') { if (skin.handles(item)) skin.reveal(item.answer); else mark(optionEl(item.answer), 'reveal'); }
    else spellState?.show('reveal', was);
  }
  // A level check (v33): still one try, with no buzzer and no ✕ (it goes past what a child has learned,
  // on purpose), but the answer shows for a moment, so a child and a grown-up watching can tell: a ✓
  // on the child's pick, or their pick fades and the ✓ goes on the right answer. r: the answer given
  // (null for "Not sure").
  async function showLevelAnswer(item, r, correct) {
    if (correct) { if (r.type === 'choice') mark(optionEl(r.i), 'right'); else spellState?.show('right'); }
    else { if (r?.type === 'choice') mark(optionEl(r.i), 'missed'); revealAnswer(item, r?.type === 'spell' ? r.text : undefined); }
    await wait(correct ? 600 : 1600);
  }

  async function playItem(item) {
    if (window.__BA_TEST) window.__BA_TEST.item = item;
    helper = null;
    render(item);
    drawDots();
    const t0 = performance.now(), since = () => Math.round(performance.now() - t0);
    const fastMs = readMs(item), story = item.passage?.mode === 'read' && lastPassage !== item.passage.id; // before speakItem notes the story as seen
    const telling = item.passage?.mode === 'listen' && lastPassage !== item.passage.id; // a listening story told now (not its second question)
    const spoken = speakItem(item);
    if (window.__BA_TEST) window.__BA_TEST.readyAt = t0 + fastMs; // tests wait this long before answering
    // the answers wait for the question (Pre-K) or the story (everyone): waitHeard
    gate = item.kind === 'choice' && ((player.grade ?? 0) < 0 || telling || E.needsSound(item, player)) ? { item, open: false, n: 0, story: telling } : null;
    if (gate) { el.play.classList.add('listen-first'); waitHeard(spoken); }
    let scored = false, tries = 0;
    for (;;) {
      const r = await nextPick();
      if (r.type === 'exit') return 'exit';
      const ms = Math.round(performance.now() - t0);
      if (r.type === 'choice' && gate?.item === item && !gate.open) {
        note(gate.story ? '👂 Listen to the story first!' : '👂 Listen first!');
        if (gate.away) waitHeard(speakItem(item, true)); // back after the iPad was put away: say it again
        continue;
      }
      if (r.type === 'choice' && !scored && ms < fastMs) { // too fast to have read it: not counted
        note('👀 Read it all first!');
        speak(story ? FAST.story : FAST.question);
        el.cards.classList.add('shake'); setTimeout(() => el.cards.classList.remove('shake'), 500);
        sess.tooFast = (sess.tooFast || 0) + 1;
        continue;
      }
      if (r.type === 'dontknow') {
        stopSpeech();
        if (!scored) { E.answer(sess, item, { dontKnow: true, ms, ...soundOf(item) }); scored = true; store.saveSoon(); if (team) { turns.push({ ok: false, color: player.color }); drawDots(); } }
        else if (tries === 1) E.noteSecondTry(item, false, { dontKnow: true }, !!(team && helper)); // "Not sure" after a miss
        if (sess.placement) { onQuestion(ms); sfx.soft(); await showLevelAnswer(item, null, false); skin.clear(); skin.thinking?.(false, 'turn'); await moveAfterAnswer(); return 'next'; }
        revealAnswer(item);
        skin.thinking?.(false, 'miss');
        await showWhy(item);
        onQuestion(since());
        skin.clear();
        return 'next';
      }
      const correct = r.type === 'spell' ? r.text === (item.answerKey ?? item.answerText) : r.i === item.answer;
      if (!scored) {
        const ans = E.answer(sess, item, { ...(r.type === 'spell' ? { text: r.text } : { choice: r.i }), ms, ...soundOf(item) });
        skin.special = !!(correct && (ans?.learnedNow || item.again)); // a learning moment: a fact just turned solid, or an earlier miss answered right (Balloon Pop's golden bubble)
        scored = true; store.saveSoon(); if (team) { turns.push({ ok: correct, color: player.color }); drawDots(); }
      }
      stopSpeech();
      if (sess.placement) {
        onQuestion(ms);
        flyStar(r.type === 'choice' ? optionEl(r.i) : el.spell);
        buddyTreat(r.type === 'choice' ? optionEl(r.i) : el.spell);
        sfx.soft();
        await showLevelAnswer(item, r, correct);
        // the game's turn: the right answer pops, is eaten, flies to the rocket...
        if (r.type === 'choice' && skin.handles(item)) await skin.neutral(correct ? r.i : item.answer);
        else { skin.thinking?.(false, 'turn'); await moveAfterAnswer(); }
        return 'next';
      }
      if (correct) {
        sfx.good();
        if (tries === 0) { flyStar(r.type === 'choice' ? optionEl(r.i) : el.spell); buddyTreat(r.type === 'choice' ? optionEl(r.i) : el.spell); fillGoal(player.color); }
        else buddyDo(['happy'], 1200);
        if (Math.random() < 0.35 || tries > 0) speak(tries ? SECOND_TRY : PRAISE[Math.floor(Math.random() * PRAISE.length)]);
        if (tries) { // the second try: the answer lights up, without the game's turn (once a round, a note says why)
          E.noteSecondTry(item, true, r, !!(team && helper));
          skin.thinking?.(false, 'got');
          if (team && helper) { // teamwork: right after a brother or sister helped, a heart for both
            hearts++;
            for (const id of new Set([helper, player.id])) heartsBy[id] = (heartsBy[id] || 0) + 1;
            el.hearts.classList.remove('hidden'); $('b', el.hearts).textContent = hearts; el.hearts.classList.add('bump'); setTimeout(() => el.hearts.classList.remove('bump'), 300);
            note(TOGETHER_LINES.heart);
            fillGoal(player.color, true); // a miss turned round by helping counts for the team goal too
          }
          else if (!noted && skin.firstTry) { noted = true; note(`✓ That's it! A first-try answer ${skin.firstTry}.`); }
          if (r.type === 'spell') { spellState.show('right'); await wait(900); }
          else if (skin.handles(item)) await skin.gotIt(r.i);
          else { mark(optionEl(r.i), 'right'); await wait(900); }
          onQuestion(since());
          return 'next';
        }
        onQuestion(ms);
        if (r.type === 'spell') { spellState.show('right'); await wait(500); skin.thinking?.(false, 'right'); el.spell.classList.add('hidden'); await skin.reward(); }
        else if (skin.handles(item)) await skin.markRight(r.i);
        else { mark(optionEl(r.i), 'right'); await wait(400); skin.thinking?.(false, 'right'); el.cards.classList.add('hidden'); await skin.reward(); }
        return 'next';
      }
      tries++;
      if (tries === 2) E.noteSecondTry(item, false, r, !!(team && helper)); // missed again
      sfx.bad();
      buddyDo(['hmm'], 900);
      const left = item.kind === 'choice' ? item.options.length - tries : 2; // a built answer (typed, tiles) gets a second try too
      // a red ✕ on the wrong pick; a typed or built answer turns red with a ✕
      if (r.type === 'choice') { if (skin.handles(item)) skin.markWrong(r.i); else { const c = mark(optionEl(r.i), 'wrong'); if (c) c.disabled = true; } }
      else { el.spell.classList.add('shake'); setTimeout(() => el.spell.classList.remove('shake'), 500); spellState?.wrongShown?.(r.text); }
      if (tries >= 2 || left <= 1) {
        if (r.type === 'spell') await wait(600); // the red answer first, then the right one in its place
        revealAnswer(item, r.type === 'spell' ? r.text : undefined);
        await wait(350);
        skin.thinking?.(false, 'miss');
        await showWhy(item);
        onQuestion(since());
        skin.clear();
        return 'next';
      }
      // the hint comes up at once (playing together: the others can help), while a typed answer stays
      // red with its ✕ a moment longer
      if (team) askForHelp(item);
      else showHint(item);
      if (r.type === 'spell') { await wait(1100); spellState.reset(true); }
    }
  }

  // After a first miss: a way to work it out (not the answer), shown and said. Passage questions also
  // light up the part of the text where the answer is (look), and the voice says to look there.
  function showHint(item, { say = true } = {}) {
    const lookEl = markLook(item);
    if (!item.hint && !lookEl) { // no hint to give: say to try again, and show it (v33: a miss must show, even with the sound off)
      el.hint.innerHTML = `<span>${pic('🔄')}</span>Not quite. Try again!`;
      el.hint.classList.remove('hidden');
      if (say) speak(TRY_AGAIN);
      return;
    }
    el.hint.innerHTML = `<span>${pic('💡')}</span>${esc(lookEl ? LOOK.shown : item.hint)}`;
    el.hint.classList.remove('hidden');
    if (say) speakParts(lookEl ? [LOOK.say] : item.hintAgain ? [item.hintSay || item.hint, ...sayPartsOf(item)] : [item.hintSay || item.hint]);
  }
  function markLook(item) {
    const p = item.passage;
    if (!item.look || !p || p.mode !== 'read') return null;
    for (const para of el.passage.querySelectorAll('p')) {
      const at = para.textContent.indexOf(item.look);
      if (at < 0) continue;
      const t = para.textContent;
      para.innerHTML = `${esc(t.slice(0, at))}<mark class="look">${esc(item.look)}</mark>${esc(t.slice(at + item.look.length))}`;
      const m = $('mark.look', para);
      m.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return m;
    }
    return null;
  }

  // Playing together, after a first miss: the others can help. Tapping your picture shows you the
  // hint to explain in your own words (it's said aloud only for a child still learning to read), and
  // a right answer after help earns a teamwork heart for both. "Just the hint" shows it as usual.
  function askForHelp(item) {
    const others = seats.filter((s) => s.player.id !== player.id);
    el.hint.innerHTML = `<div class="helpbar"><b>${pic('🙋')} ${esc(TOGETHER_LINES.helpShown)}</b><span class="hb-kids">${others.map((s) => `<button class="hb-kid" data-id="${s.player.id}" style="--c:${s.player.color}"><span class="av">${s.player.avatar}</span>${esc(s.player.name)}</button>`).join('')}</span><button class="hb-hint">${pic('💡')} ${esc(TOGETHER_LINES.justHint)}</button></div>`;
    el.hint.classList.remove('hidden');
    speak(TOGETHER_LINES.help);
    el.hint.querySelectorAll('.hb-kid').forEach((b) => b.addEventListener('click', () => {
      const h = store.player(b.dataset.id);
      if (!h) return;
      sfx.tap();
      stopSpeech();
      helper = h.id;
      const lookEl = markLook(item);
      const text = lookEl ? LOOK.shown : item.hint || TOGETHER_LINES.noHint;
      el.hint.innerHTML = `<span class="av">${h.avatar}</span><span><b>${esc(h.name)}, ${esc(TOGETHER_LINES.explain)}</b> ${esc(text)}</span>`;
      if ((h.grade ?? 1) < 1) speak(lookEl ? LOOK.say : item.hintSay || item.hint || TRY_AGAIN);
    }, { once: true }));
    $('.hb-hint', el.hint).addEventListener('click', () => { sfx.tap(); stopSpeech(); showHint(item); }, { once: true });
  }

  // After the last question about a passage (2nd grade up, once a round): tell it in one sentence,
  // out loud or typed, then compare with a model summary. Not scored; a grown-up sees the typed
  // ones in the report.
  async function retell(p) {
    const t0 = performance.now();
    const box = document.createElement('div');
    box.className = 'retell';
    box.innerHTML = `<div class="retell-card"><h3>${pic('🗣️')} Tell it in one sentence</h3><p>What was <b>${esc(p.title)}</b> mostly about? Say it out loud, or type it.</p>
      <textarea rows="2" maxlength="300" placeholder="It was about…" autocapitalize="sentences"></textarea>
      <div class="row"><button class="btn primary done">Done ▶</button><button class="link skip">Skip</button></div></div>`;
    comeUp(box);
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
        <div class="row"><button class="btn yes">${pic('👍')} Yes</button><button class="btn no">${pic('🤔')} Not quite</button></div>`;
      speak(RETELL.check);
      how = await tap(['.yes', '.no']);
      self = how === '.yes' ? 'yes' : how === '.no' ? 'no' : null;
    }
    resolvePick = null;
    stopSpeech();
    box.remove();
    if (how !== '.skip' && how !== 'exit') {
      const rt = { t: Date.now(), id: p.id, title: p.title, text, self };
      (player.retells ||= []).push(rt);
      if (player.retells.length > 50) player.retells.splice(0, player.retells.length - 50);
      E.keepRetell(sess, rt); // kept for good with the answers (answers.js)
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
    box.innerHTML = `<div class="teach-card"><div class="t-head"><span>${pic('👀')} ${esc(TEACH_LINES.watch)}</span><button class="link skip">Skip</button></div>
      <h3>${esc(ex.title)}</h3><div class="t-body"></div><p class="t-say"></p><div class="t-dots">${ex.steps.map(() => '<i></i>').join('')}</div>
      <div class="row"><button class="btn again hidden">↺ Again</button><button class="btn primary next">Next ▶</button></div></div>`;
    comeUp(box);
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
  let turn = -1, announce = false;
  function nextQuestion() {
    if (!team) return E.nextItem(sess);
    if (turn >= 0 && sess.queue.length) return E.nextItem(sess);
    for (let k = 1; k <= seats.length; k++) {
      const i = (turn + k) % seats.length, it = E.nextItem(seats[i].sess);
      if (!it) continue;
      announce = i !== turn;
      turn = i;
      seat = seats[i]; sess = seat.sess; player = seat.player;
      drawBuddy();
      el.turn.innerHTML = `<span class="av">${player.avatar}</span><b>${esc(player.name)}</b>`;
      el.turn.style.setProperty('--c', player.color);
      el.turn.classList.remove('pop'); void el.turn.offsetWidth; el.turn.classList.add('pop');
      el.play.style.setProperty('--turn', player.color);
      return it;
    }
    return null;
  }

  // Playing together: whose turn it is, shown big (their picture and name) and said ("Fox's turn!":
  // by their picture, since names are never recorded). A tap goes on sooner.
  async function announceTurn() {
    stopSpeech();
    const card = document.createElement('div');
    card.className = 'turn-card';
    card.style.setProperty('--c', player.color);
    card.innerHTML = `<div class="tc-in"><span class="tc-av">${player.avatar}</span><b>${esc(player.name)}</b><small>${esc(TOGETHER_LINES.yourTurn)}</small></div>`;
    comeUp(card);
    sfx.soft();
    speak(TOGETHER_LINES.turn(player.avatar));
    const how = await new Promise((r) => {
      const t = setTimeout(() => r('done'), 1800);
      card.addEventListener('click', () => { clearTimeout(t); r('done'); }, { once: true });
      const arm = (x) => { if (x.type === 'exit') { clearTimeout(t); r('exit'); } else resolvePick = arm; };
      resolvePick = arm;
    });
    resolvePick = null;
    card.classList.add('out');
    setTimeout(() => card.remove(), 300);
    return how;
  }

  // The team goal's cards (v34): before the first turn, and when it's full. Each stays until its line
  // has been said (at least min ms, at most max); a tap goes on sooner, and 🏠 still leaves.
  async function goalCard(cls, inner, say, min, max) {
    stopSpeech();
    const card = document.createElement('div');
    card.className = `goal-card ${cls}`;
    card.innerHTML = `<div class="gc-in">${inner}</div><div class="fx"></div>`;
    comeUp(card);
    const spoken = speak(say);
    if (cls === 'done') burst($('.fx', card), innerWidth / 2, innerHeight * 0.38, { n: 40, spread: 260 });
    const how = await new Promise((r) => {
      const t = setTimeout(() => r('done'), max);
      Promise.all([spoken, wait(min)]).then(() => { clearTimeout(t); r('done'); });
      card.addEventListener('click', () => { clearTimeout(t); r('done'); }, { once: true });
      const arm = (x) => { if (x.type === 'exit') { clearTimeout(t); r('exit'); } else resolvePick = arm; };
      resolvePick = arm;
    });
    resolvePick = null;
    card.classList.add('out');
    setTimeout(() => card.remove(), 300);
    return how;
  }
  function goalIntro() {
    sfx.soft();
    return goalCard('intro', `<b class="gc-title">${esc(TOGETHER_LINES.goalTitle)}</b><div class="team-goal">${goalBarHTML(goal, true)}</div>
      <b class="gc-need">${esc(TOGETHER_LINES.goalNeed(goal.need))}</b><small>${esc(TOGETHER_LINES.goalHelp)}</small>`, TOGETHER_LINES.goalIntro(goal.need), 2600, 7000);
  }
  // Full: stars for the family garden (now, so leaving early can't lose them), everyone's moment, then
  // the shared game's (Balloon Pop's team bubbles, the family rocket's extra fuel).
  async function goalMoment() {
    goal.grew = familyAdd(store.family, GOAL_GARDEN);
    goal.count = noteTeamGoal(store.data);
    store.saveSoon();
    sfx.win();
    if (window.__BA_TEST) window.__BA_TEST.goal = { at: goal.segs.length, helped: goal.segs.filter((s) => s.h).length, garden: goal.grew.length, count: goal.count };
    const how = await goalCard('done', `<b class="gc-title">${pic('🎉')} ${esc(TOGETHER_LINES.goalDone)}</b><div class="team-goal full">${goalBarHTML(goal, true)}</div>
      <b class="gc-need">${esc(TOGETHER_LINES.goalDoneSub)}</b>`, TOGETHER_LINES.goalSay[game] || TOGETHER_LINES.goalDone, 2400, 6500);
    if (how === 'exit' || exiting) return 'exit';
    await skin.teamGoal?.(seats.length);
    return exiting ? 'exit' : 'done';
  }

  let item;
  if (team && (await goalIntro()) === 'exit') exiting = true;
  while (!exiting && (item = nextQuestion())) {
    if (announce) { announce = false; if ((await announceTurn()) === 'exit') break; }
    const pid = item.passage?.id;
    if (!sess.placement && !item.again && !(pid && pid === lastTaughtFor)) { // not a passage's later questions, nor a question coming back (it checks what stuck)
      const ex = teachDue(player, item, { placement: sess.placement, shown, level: E.strandInfo(player, item.strand).mean, hi: E.SKILL[item.skill]?.hi });
      lastTaughtFor = pid || null;
      if (ex && (await teachFirst(ex)) === 'exit') break;
    }
    const res = await playItem(item);
    if (res === 'exit') break;
    if (buddyNews && (await buddyMoment()) === 'exit') { exiting = true; break; }
    if (goalNews) { goalNews = false; if ((await goalMoment()) === 'exit') { exiting = true; break; } }
    const p = item.passage;
    if (p?.mode === 'read' && p.summary && !sess.retold && !sess.placement && player.grade >= 2 && sess.queue[0]?.passage?.id !== p.id) { sess.retold = true; await retell(p); }
    store.saveSoon();
  }
  stopSpeech();
  spellState?.destroy?.();
  covering.disconnect();
  docking.disconnect(); fitting.disconnect();
  el.play.classList.remove('covered', 'docked');
  if (exiting) {
    for (const st of seats) if (st.sess.results.length) { const r = E.finishRound(st.sess, STICKERS); familyAdd(store.family, r.stars); noteCup(st.player, { s: r.stars, q: r.total, full: false }); }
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
      noteCup(st.player, { s: r.stars, q: r.total, full: false }); // (the stars count, but it is no whole round of their own)
      checkMilestones(st.player); // anything learning opened waits in that child's gift box
      return { player: st.player, subject: st.subject, ...r };
    });
    const together = noteTogether(store.data, seats.map((x) => x.player));
    store.save();
    skin.destroy();
    onDone?.({ together: true, seats: out, hearts, heartsBy, prize: together.prize, game,
      goal: { need: goal.need, segs: goal.segs, got: goal.segs.length, reached: goal.reached, grew: goal.grew || [], count: goal.count || 0 } });
    return;
  }
  drawDots();
  el.cards.classList.add('hidden');
  el.spell.classList.add('hidden');
  await skin.finish(sess.placement ? null : { asked: sess.results.length, right: sess.results.filter((r) => r.correct).length });
  const result = E.finishRound(sess, STICKERS);
  result.garden = familyAdd(store.family, result.stars);
  result.treasure = dailyTreasure(player, E.dayKey(), Math.random, { earned: !!result.growth?.skills?.length });
  result.milestones = checkMilestones(player); // new play that learning opened (milestones.js)
  result.team = noteRound(store.data, player, { ...result, game });
  result.cup = noteCup(player, { s: result.stars, q: result.total, opens: result.finishedPlacement }); // where everyone stood and stands (cup.js)
  store.save();
  await skin.encore?.(); // Royal Runway's show: the round is saved first, so leaving during it loses nothing
  skin.destroy();
  onDone?.({ ...result, placement: sess.placement, subject, game });
}
