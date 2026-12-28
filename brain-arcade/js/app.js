// Screens for kids: who's playing, home (pick a game), math or reading, results, sticker book.
// The grown-up area lives in parent.js.
import { store } from './store.js';
import { CONTENT_FILES } from './content-files.js';
import { setContent, setSoundCheck } from './gen/reading.js';
import * as E from './engine.js';
import { GAMES } from './games.js';
import { homeGames } from './home-games.js';
import { runwayTile } from './runway-book.js';
import { monsterSVG, eggSVG } from './monster-art.js';
import { isEgg, newEgg, loadPet, isGrown, moveOut, castleGrow, NAMES, traitOf } from './monster-pet.js';
import { runRound } from './play.js';
import { speak, stopSpeech, configureSpeech, unlockSpeech, loadClips, recordedVoice } from './speech.js';
import { loadSounds, hasSound } from './sounds.js';
import { openReadAloud, readAloudShown } from './readaloud.js';
import { readAloudAsk } from './readaloud-core.js';
import { openSpeed } from './speed-ui.js';
import { openTogether, goalBarHTML, GOAL_GARDEN } from './together.js';
import { speedShown } from './speed.js';
import { sfx, setSfx, unlockAudio } from './sfx.js';
import { music } from './music.js';
import { $, $$, esc, wait, holdToOpen, burst, anyTap } from './ui.js';
import { hiPickGame, HI_PICK_GAME, MATH_OR_READING, levelIntro, roundDone, NEW_STICKER, GROWTH, TREASURE, TEAM, TOGETHER, READ_ALOUD, SCORES, GIFTS, SESSION, MONSTER, BUDDY } from './lines.js';
import { showGrowth } from './growth-ui.js';
import { growthMoment } from './growth.js';
import { takeScoreNews } from './scores.js';
import { TREASURES, gardenCount, familyAdd, BOOK_STARS } from './family.js';
import { gameArt, gardenHTML, stickerSlot, extraTileArt } from './art.js';
import { pic } from './pictures.js';
import { watchDrawn } from './drawn.js';
import { checkMilestones, markShown, nextMilestone } from './milestones.js';
import { showWorld, statsBar } from './world.js';
import { giftsFor, openGift, queueGift } from './gifts.js';
import { FRIENDS } from './bubble-album.js';
import { teamOn, todayStatus, questStatus, canCheer, sendCheer, teamPlayers, TEAM_STICKERS } from './team.js';
import { STICKER_PAGES } from './stickers.js';
import { openParent } from './parent.js';
import { signIn } from './signin.js';
import { noteCup } from './cup.js';
import { cupChip, cupCounts, cupDue, cupStrip, introDue, newStrip, openCup, openCupEnd, playStrip } from './cup-ui.js';
import { startSync, sync } from './family-sync.js';
import { answerLog } from './answers.js';
import { pieceSVG } from './chess-pieces.js';
import { WHITE, KNIGHT } from './chess.js';

const root = document.getElementById('app');
watchDrawn(); // (our own pictures instead of emoji, on every screen)
let unlocked = false;
function unlock() {
  // every tap (v41): the voice starts again after the iPad slept or a line was refused; otherwise
  // this does nothing. iOS counts the end of a touch, not its start, as a tap that may start sound.
  unlockSpeech();
  if (unlocked) return;
  unlocked = true;
  unlockAudio(); // (the effects wake themselves on later taps: sfx.js)
}
for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) document.addEventListener(ev, unlock, { capture: true, passive: true });

// The picture on each game's button. Monster Munch shows the child's own monster (or its egg), with
// the castle's monsters beside it (those with a new surprise first, then the newest: two on a phone,
// four on a bigger screen), and ✨🏰 when one of them has a new surprise to see.
const SAMPLE_EGG = newEgg(0, 424242);
const GAME_ART = {
  balloons: (p) => gameArt('balloons', p),
  chess: () => `<span class="gt-piece">${pieceSVG(WHITE | KNIGHT)}</span>`,
  monster: (p) => {
    const m = p.pet?.cur || SAMPLE_EGG;
    const [a, b, c, d] = [...(p.pet?.family || [])].reverse().sort((x, y) => (y.newEx ? 1 : 0) - (x.newEx ? 1 : 0)).slice(0, 4);
    const fig = (f, far = false) => (f ? `<i class="gt-fam${far ? ' far' : ''}${f.newEx ? ' new' : ''}">${monsterSVG(f, { big: true })}</i>` : '');
    return `<span class="gt-pets">${fig(c, true)}${fig(a)}<span class="gt-pet">${isEgg(m) ? eggSVG(m) : monsterSVG(m, { big: true })}</span>${fig(b)}${fig(d, true)}</span>${p.pet?.family?.some((f) => f.newEx) ? '<i class="gt-new" aria-label="Something new in the Monster Castle">✨🏰</i>' : ''}`;
  },
  rocket: (p) => gameArt('rocket', p),
  runway: (p) => runwayTile(p),
};

async function loadContent() {
  const c = {};
  await Promise.all(CONTENT_FILES.map(async (f) => {
    const r = await fetch(`content/${f}.json`);
    if (!r.ok) throw new Error(`content/${f}.json: ${r.status}`);
    c[f] = await r.json();
  }));
  setContent(c);
  return c;
}

export function showPicker() {
  stopSpeech();
  music.play('home');
  const players = store.players;
  if (players.some((p) => p.pet)) { // (monsters from before surprises get theirs)
    const was = JSON.stringify(players.map((p) => p.pet || null));
    for (const p of players) if (p.pet) loadPet(p);
    if (JSON.stringify(players.map((p) => p.pet || null)) !== was) store.saveSoon();
  }
  root.innerHTML = `
  <div class="screen picker">
    <button class="gear" aria-label="Grown-ups (hold)">⚙️</button>
    <h1 class="logo">Brain <span>Arcade</span></h1>
    ${players.length ? `<p class="sub">Who's playing?</p>
    <div class="who">${players.map((p) => `<button class="who-btn" data-id="${p.id}" style="--c:${p.color}"><span class="av">${p.avatar}</span><b>${esc(p.name)}</b>${petPeek(p)}</button>`).join('')}</div>
    ${players.length >= 2 ? '<button class="btn together-btn">🤝 Play together</button>' : ''}`
    : `<div class="welcome"><p>Welcome! A grown-up sets up a player for each child.</p><button class="btn primary big setup">Set up players</button><button class="btn ghost big setupcode">📋 Paste a setup code</button>${sync.configured() ? '<button class="btn ghost big joinfam">☁️ Join your family (family sync)</button>' : ''}</div>`}
    ${players.length ? teamHTML() : ''}
    ${players.length ? gardenHTML(store.family) : ''}
    ${players.length && !store.settings.gearUsed ? '<p class="hint">Grown-ups: hold ⚙️ for 2 seconds</p>' : ''}
  </div>`;
  const fam = store.family;
  if (players.length && (fam.shown ?? 0) < gardenCount(fam.stars)) { fam.shown = gardenCount(fam.stars); store.saveSoon(); }
  holdToOpen($('.gear', root), 1800, () => { if (!store.settings.gearUsed) { store.settings.gearUsed = true; store.saveSoon(); } openParent(root, { onClose: showPicker }); }); // once a grown-up has used it, the hint goes
  $('.setup', root)?.addEventListener('click', () => openParent(root, { onClose: showPicker, startWith: 'add' }));
  $('.setupcode', root)?.addEventListener('click', () => openParent(root, { onClose: showPicker, startWith: 'setup' }));
  $('.joinfam', root)?.addEventListener('click', () => openParent(root, { onClose: showPicker, startWith: 'sync' }));
  $$('.who-btn', root).forEach((b) => b.addEventListener('click', () => { sfx.tap(); const p = store.player(b.dataset.id); signIn(root, p, { onIn: () => showHome(p), onBack: showPicker }); }));
  $('.together-btn', root)?.addEventListener('click', () => { sfx.tap(); openTogether(root, { onBack: showPicker, onStart: startTogether }); });
}

// Each child's monster (or egg), peeking out from the corner of their button on "Who's playing?"
function petPeek(p) {
  const m = p.pet?.cur;
  if (!m) return '';
  return `<span class="who-pet" aria-hidden="true">${isEgg(m) ? eggSVG(m) : monsterSVG(m, { big: true })}</span>`;
}

// Playing together: one round of Balloon Pop or Rocket Ride, turn by turn (play.js seats), then the
// team's results.
function startTogether(seats, game = 'balloons') {
  runRound(root, { players: seats, subject: seats[0].subject, game, onExit: showPicker, onDone: (res) => showTogetherResults(seats, res) });
}
// One team total (the designer's review: not each child's score side by side), everyone's picture
// together, and the teamwork hearts.
async function showTogetherResults(seats, res) {
  const sum = (k) => res.seats.reduce((a, r) => a + (r[k] || 0), 0);
  // the team's right answers count a miss turned round with help (a heart), as the team goal does (v34);
  // each child's own results (and the report) count first tries only
  const right = sum('correct') + (res.hearts || 0), asked = sum('total'), stars = sum('stars');
  root.innerHTML = `<div class="screen results together-res"><div class="res-card"><div class="res-stars">🤝</div><h2>${esc(TOGETHER.done)}</h2>
    <div class="tg-team">${res.seats.map((r) => `<span class="av" style="--c:${r.player.color}" title="${esc(r.player.name)}">${r.player.avatar}</span>`).join('')}</div>
    <div class="tg-total"><b>${right}</b><span>right answers together</span><small>out of ${asked} · ⭐ ${stars}</small></div>
    ${goalResult(res.goal)}
    ${res.hearts ? `<p class="tg-hearts">❤️ ${res.hearts} teamwork heart${res.hearts === 1 ? '' : 's'}: someone helped, and it worked!</p>` : '<p class="tg-hearts muted">🙋 Next time, help each other: tap your picture when someone needs a hand.</p>'}
    ${res.prize ? `<p class="tg-prize">🎁 ${esc(TOGETHER.prize)} Open it on your home screen.</p>` : ''}
    <div class="row"><button class="btn primary big again">Play again</button><button class="btn ghost big home">Done</button></div></div><div class="fx"></div></div>`;
  sfx.win();
  burst($('.fx', root), innerWidth / 2, innerHeight * 0.3, { n: 30, spread: 220 });
  const talking = speak(TOGETHER.done);
  $('.again', root).addEventListener('click', () => startTogether(seats.map((x) => ({ player: store.player(x.player.id), subject: x.subject })), res.game));
  $('.home', root).addEventListener('click', showPicker);
  if (res.prize) { await talking; if (document.querySelector('.together-res')) speak(TOGETHER.prize); }
}

// The team goal on the results (v34): the meter as it ended, and what reaching it gave the family.
function goalResult(g) {
  if (!g) return '';
  const grew = g.grew?.length ? ` A new ${g.grew.map((x) => x.e).join(' ')} in the garden!` : '';
  const line = g.reached ? `🎉 <b>Team goal reached!</b> +${GOAL_GARDEN} ⭐ for the family garden.${grew}`
    : `${g.got} of ${g.need} for the team goal. ${g.need - g.got <= 2 ? 'So close!' : 'Next time!'}`;
  return `<div class="tg-goal${g.reached ? ' full' : ''}"><div class="team-goal${g.reached ? ' full' : ''}">${goalBarHTML(g, true)}</div><p>${line}</p></div>`;
}

// The team: who has played today (everyone it waits for → a team prize each), and the week's
// quest. A helper (Pre-K) shows with a 💛 and no progress to fill: the team never waits for them.
function teamHTML() {
  if (!teamOn(store.data)) return '';
  const td = todayStatus(store.data), qs = questStatus(store.data);
  const who = td.team.map((p) => `<span class="tm-kid${p.played ? ' done' : ''}${p.helper ? ' helper' : ''}" title="${esc(p.name)}">${p.avatar}<i>${p.played ? '✓' : p.helper ? '💛' : ''}</i></span>`).join('');
  const quest = qs.team.map((p) => (p.helper ? `<span class="tq-kid helper"><b>${p.avatar}</b><small>💛 helper</small></span>`
    : `<span class="tq-kid"><b>${p.avatar}</b><span class="tq-bar"><i style="width:${Math.round((100 * p.have) / p.need)}%"></i></span><small>${p.have}/${p.need}</small></span>`)).join('');
  const waitFor = td.team.filter((p) => !p.helper).map((p) => esc(p.name));
  const when = td.team.some((p) => p.helper) ? `${waitFor.slice(0, -1).join(', ')} and ${waitFor[waitFor.length - 1]}` : 'everyone';
  return `<div class="team-panel">
    <div class="tm-row"><b>🤝 Team today</b><span class="tm-kids">${who}</span><small>${td.done ? 'Team day! Everyone got a team prize 🎁' : `When ${when} play${when === 'everyone' ? 's' : ''} today, everyone gets a team prize!`}</small></div>
    <div class="tm-row tq"><b>${qs.quest.icon} Team quest</b><span class="tq-text">${esc(qs.text)} this week${qs.done ? ' · done! 🏆' : ''}</span><span class="tq-kids">${quest}</span></div>
  </div>`;
}

// My World (world.js), and the pages its cards open, which come back to it.
function openWorld(player) {
  const again = () => openWorld(player);
  showWorld(root, player, {
    gifts: giftsFor(player).length,
    onBack: () => showHome(player),
    onGrowth: (open = null) => showGrowth(root, player, { onBack: again, open }),
    onStickers: () => showStickers(player, again),
    onGifts: () => openGifts(player, again),
  });
}

export function showHome(player) {
  music.play('home');
  stopSpeech();
  if (checkMilestones(player).length) store.saveSoon(); // learning outside a round (Read to me, books) counts too
  const gifts = giftsFor(player).length;
  root.innerHTML = `
  <div class="screen home" data-id="${player.id}" style="--c:${player.color}">
    <header class="home-top">
      <button class="back" aria-label="Switch player">‹</button>
      <div class="me"><span class="av">${player.avatar}</span><b>${esc(player.name)}</b></div>${cupChip(player)}
    </header>
    ${statsBar(player)}
    <div class="games">${homeGames(player).map((id) => `<button class="game-tile gt-${id}" data-g="${id}">${GAME_ART[id](player)}<b>${GAMES[id].name}</b></button>`).join('')}</div>
    <div class="extra-tiles">${readAloudShown(player) ? `<button class="ra-tile"><span>${extraTileArt('read')}</span><b>Read to me</b><small>Read a story to a grown-up</small></button>` : ''}${speedShown(player) ? `<button class="sp-tile"><span>${extraTileArt('speed')}</span><b>Speed round</b><small>How many in one minute?</small></button>` : ''}<button class="bk-tile"><span>📚</span><b>We read a book</b><small>A real book, with a grown-up</small></button></div>
  </div>`;
  $('.back', root).addEventListener('click', showPicker);
  $('.me-btn', root).addEventListener('click', () => { sfx.tap(); openWorld(player); });
  $('.cup-chip', root)?.addEventListener('click', () => { sfx.tap(); openCup(root, player, { onEnd: () => showHome(player) }); });
  $$('.game-tile', root).forEach((b) => b.addEventListener('click', () => { sfx.tap(); chooseSubject(player, b.dataset.g); }));
  $('.ra-tile', root)?.addEventListener('click', () => { sfx.tap(); openReadAloud(root, player, { onHome: () => showHome(player) }); });
  $('.sp-tile', root)?.addEventListener('click', () => { sfx.tap(); openSpeed(root, player, { onHome: () => showHome(player) }); });
  $('.bk-tile', root).addEventListener('click', () => { sfx.tap(); bookSheet(player, { onDone: () => showHome(player) }); });
  // The monster (it eats in every game): a name for one that hatched in a game, a grown one moving
  // into the castle, and surprises for the monsters living there (said if nothing else is).
  let castleNews = false;
  if (player.pet) {
    const pet = loadPet(player), m = pet.cur;
    if (!isEgg(m) && !m.name) { nameSheet(player); return; }
    if (isGrown(m)) { movedOutSheet(player); return; }
    const grew = castleGrow(pet);
    if (grew.length) {
      for (const g of grew) g.m.newEx = g.extra;
      store.saveSoon();
      const tile = $('.gt-monster', root);
      if (tile) tile.innerHTML = `${GAME_ART.monster(player)}<b>${GAMES.monster.name}</b>`;
      castleNews = true;
    }
  }
  if (cupDue(player)) { openCupEnd(root, player, () => showHome(player)); return; } // (its last round was a book, or played on another device)
  if (introDue(player)) { player.cup.hello = 1; store.saveSoon(); openCup(root, player, { intro: true }); return; } // the first cup, once
  if (window.__BA_TEST?.readAsk !== false && readAloudAsk(player, readAloudShown(player))) { askReadToMe(player); return; } // the UI test turns it off but in its own check
  if (gifts && Date.now() - (player.giftSaid || 0) > 600e3) { player.giftSaid = Date.now(); speak(GIFTS.box); return; } // presents waiting: said, not popped up
  if (castleNews) { speak(BUDDY.castle); return; }
  if (!player.greeted || Date.now() - player.greeted > 3600e3) { player.greeted = Date.now(); speak(recordedVoice().on && recordedVoice().clips ? HI_PICK_GAME : hiPickGame(player.name)); }
}

// A monster that hatched in another game gets its name at home (or in Monster Munch, whichever
// comes first): three names to pick from, and more.
const shuffled = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function nameSheet(player) {
  stopSpeech();
  const m = loadPet(player).cur, t = traitOf(m.trait);
  let pool = shuffled(NAMES);
  const el = document.createElement('div');
  el.className = 'sheet-wrap pet-sheet';
  el.innerHTML = `<div class="sheet"><div class="ps-pet">${monsterSVG(m, { big: true })}</div><h2>Your egg hatched! What's its name?</h2>${t ? `<p>✨ A rare monster, with ${esc(t.name)}!</p>` : ''}
    <div class="ps-names"></div><button class="btn ghost ps-more">🔀 Other names</button></div>`;
  root.appendChild(el);
  const fill = () => { if (pool.length < 3) pool = shuffled(NAMES); $('.ps-names', el).innerHTML = pool.splice(0, 3).map((n) => `<button class="btn big ps-name" data-n="${esc(n)}">${esc(n)}</button>`).join(''); };
  fill();
  speak(MONSTER.hatched);
  el.addEventListener('click', (e) => {
    const b = e.target.closest('.ps-name, .ps-more');
    if (!b) return;
    sfx.tap();
    if (b.classList.contains('ps-more')) { fill(); return; }
    m.name = b.dataset.n;
    store.save();
    el.remove();
    const tile = $('.gt-monster', root);
    if (tile) tile.innerHTML = `${GAME_ART.monster(player)}<b>${GAMES.monster.name}</b>`;
    const hi = speak(MONSTER.hiIm(m.name)), home = $('.home', root);
    if (cupDue(player)) hi.then(() => { if (document.body.contains(home) && !$('.sheet-wrap, .cup-end', root)) showHome(player); }); // (a cup ended in the same round: now who won it)
  });
}
// A grown-up monster moves into the Monster Castle, and a new egg arrives.
function movedOutSheet(player) {
  stopSpeech();
  const pet = loadPet(player), m = pet.cur, name = esc(m.name || 'Your monster');
  const el = document.createElement('div');
  el.className = 'sheet-wrap pet-sheet';
  el.innerHTML = `<div class="sheet"><div class="ps-pet">${monsterSVG(m, { big: true })}</div><h2>${name} is all grown up!</h2>
    <p>${name} moved into the Monster Castle 🏰. Visit any time in Monster Munch!</p><p><b>And look: a new egg!</b></p>
    <button class="btn primary big ps-ok">Hello, egg! 🥚</button></div>`;
  root.appendChild(el);
  if (m.name) speak(MONSTER.movedOut(m.name));
  anyTap(el, '.ps-ok', () => { sfx.tap(); moveOut(pet); store.save(); el.remove(); showHome(player); }); // or a tap anywhere (v40)
}

// The gift box: everything the results cards didn't show, one present at a time (gifts.js). The
// presents wait under the tree in My World (v36: no longer along the top of the home screen) and open
// from there. Close it any time; what is left stays for later.
async function openGifts(player, back = () => showHome(player)) {
  stopSpeech();
  const el = document.createElement('div');
  el.className = 'sheet-wrap gift-sheet';
  el.innerHTML = '<div class="sheet"><div class="gift-in"></div><button class="link later">Later</button></div>';
  root.appendChild(el);
  const inner = $('.gift-in', el);
  let closed = false;
  const close = () => { if (closed) return; closed = true; stopSpeech(); el.remove(); store.save(); back(); };
  $('.later', el).addEventListener('click', () => { sfx.tap(); close(); });
  const tapped = (sel) => new Promise((r) => inner.querySelector(sel).addEventListener('click', () => { sfx.tap(); r(); }, { once: true }));
  let first = true;
  while (!closed) {
    const list = giftsFor(player);
    if (!list.length) break;
    inner.innerHTML = `<button class="gift-box-big" aria-label="Open the present">🎁</button><h2>${list.length === 1 ? 'A present!' : `${list.length} presents!`}</h2><small>Tap the present to open it</small>`;
    if (first) { speak(GIFTS.open); first = false; }
    await tapped('.gift-box-big');
    if (closed) return;
    const r = openGift(player, list[0]);
    store.save();
    if (!r) continue;
    sfx.win();
    const more = giftsFor(player).length;
    inner.innerHTML = `<div class="gift-open${r.rare ? ' rare' : ''}">${r.icons.map((e) => `<span>${e}</span>`).join('')}</div><h2>${esc(r.title)}</h2>${r.text ? `<p>${esc(r.text)}</p>` : ''}
      <button class="btn primary big ok">${more ? `Next present ▶ <small>(${more})</small>` : 'Yay!'}</button>`;
    burst(el, innerWidth / 2, innerHeight * 0.4, { n: r.rare ? 34 : 24, spread: 200 });
    speak(r.say);
    await tapped('.ok');
    stopSpeech();
  }
  close();
}

// 📚 A real book read with a grown-up (the educator's review: stars for real books, a session that
// hands off to real reading). A grown-up holds the button to say yes; the title is optional. The book
// goes on the bookshelf (the growth page), in the report, and counts toward learning milestones.
const COVERS = ['📕', '📗', '📘', '📙', '📒', '📓'];
function bookSheet(player, { onDone }) {
  stopSpeech();
  const el = document.createElement('div');
  el.className = 'sheet-wrap book-sheet';
  let cover = COVERS[(player.books?.length || 0) % COVERS.length];
  el.innerHTML = `<div class="sheet"><div class="bk-art">📚</div><h2>Did you read a book with a grown-up?</h2>
    <label class="bk-title-l">Grown-up: the book's title (you can skip it)<input class="bk-title" maxlength="60" autocomplete="off"></label>
    <div class="bk-covers">${COVERS.map((c) => `<button class="bk-cover${c === cover ? ' on' : ''}" data-c="${c}" aria-label="Book colour">${c}</button>`).join('')}</div>
    <button class="btn primary big bk-yes"><span class="bk-fill"></span><b>Grown-up: hold to say yes ✓</b></button>
    <button class="link bk-no">Not yet</button></div>`;
  root.appendChild(el);
  speak(SESSION.book);
  el.querySelectorAll('.bk-cover').forEach((b) => b.addEventListener('click', () => { sfx.tap(); cover = b.dataset.c; el.querySelectorAll('.bk-cover').forEach((x) => x.classList.toggle('on', x === b)); }));
  $('.bk-no', el).addEventListener('click', () => { sfx.tap(); stopSpeech(); el.remove(); });
  holdToOpen($('.bk-yes', el), 1200, () => {
    const title = $('.bk-title', el).value.trim().slice(0, 60);
    (player.books ||= []).push({ t: Date.now(), title, cover });
    player.stars = (player.stars || 0) + BOOK_STARS;
    familyAdd(store.family, BOOK_STARS);
    const d = ((player.days ||= {})[E.dayKey()] ||= { q: 0, ok: 0, ms: 0, math: 0, reading: 0 });
    d.book = (d.book || 0) + 1;
    const note = d.book === 1 ? noteCup(player, { s: BOOK_STARS, q: BOOK_STARS }) : null; // the day's first book is a round of the cup, with all its stars (only the first: a cup is no reason to say yes to books nobody read)
    store.save();
    sfx.win();
    $('.sheet', el).innerHTML = `<div class="bk-art">${cover}</div><h2>${title ? `“${esc(title)}” is on your bookshelf!` : 'Your book is on your bookshelf!'}</h2><p class="bk-stars">+${BOOK_STARS} ⭐</p>${cupCounts(note)}<p class="muted">Books you read: ${player.books.length}. See them on 🌱 My growth.</p><button class="btn primary big ok">Yay!</button>`;
    burst(el, innerWidth / 2, innerHeight * 0.4, { n: 30, spread: 220 });
    speak(SESSION.shelf);
    $('.ok', el).addEventListener('click', () => { sfx.tap(); stopSpeech(); el.remove(); onDone?.(); });
  });
}

// Read to me first: on about 4 days a week, before the day's first round, the game asks the child to
// get a grown-up (readaloud-core.js says when). Once a day, whichever button they tap.
function askReadToMe(player) {
  player.raAsked = E.dayKey();
  store.saveSoon();
  const el = document.createElement('div');
  el.className = 'sheet-wrap ra-ask';
  el.innerHTML = `<div class="sheet"><div class="ra-ask-art">📖👂</div><h2>Read to me first!</h2><p>Get a grown-up to listen to you read a story.</p>
    <button class="btn primary big yes">👂 A grown-up is here</button><button class="link later">Not now</button></div>`;
  root.appendChild(el);
  speak(READ_ALOUD.first);
  $('.yes', el).addEventListener('click', () => { sfx.tap(); el.remove(); openReadAloud(root, player, { onHome: () => showHome(player), straight: true }); });
  $('.later', el).addEventListener('click', () => { sfx.tap(); stopSpeech(); el.remove(); });
}

function chooseSubject(player, game) {
  const mode = player.settings?.subjectMode || 'choice';
  if (mode === 'math' || mode === 'reading') return startGame(player, game, mode);
  if (mode === 'alternate') return startGame(player, game, player.lastSubject === 'math' ? 'reading' : 'math');
  const tip = E.suggestSubject(player); // v40: it glows, with a hand pointing at it (engine.js says which)
  const needs = (s) => !E.placementDone(player, s);
  const cls = (s) => `subj ${s}${tip === s ? ' suggested' : ''}`;
  const el = document.createElement('div');
  el.className = 'sheet-wrap';
  el.innerHTML = `<div class="sheet subject-pick"><p>What do you want to play?</p>
    <div class="row">
      <button class="${cls('math')}" data-s="math"><span>123</span><b>Math</b>${needs('math') ? '<i>level check</i>' : ''}</button>
      <button class="${cls('reading')}" data-s="reading"><span>ABC</span><b>Reading</b>${needs('reading') ? '<i>level check</i>' : ''}</button>
    </div><button class="link cancel">Back</button></div>`;
  root.appendChild(el);
  speak(MATH_OR_READING);
  el.addEventListener('click', (e) => {
    if (e.target === el || e.target.closest('.cancel')) { el.remove(); stopSpeech(); return; }
    const s = e.target.closest('.subj')?.dataset.s;
    if (s) { sfx.tap(); el.remove(); startGame(player, game, s); }
  });
}

async function startGame(player, game, subject) {
  E.ensureSubject(player, subject);
  const sub = player.subjects[subject];
  if (!E.placementDone(player, subject) && sub.placement.n === 0) {
    const ok = await placementIntro(player, subject);
    if (!ok) return showHome(player);
  }
  runRound(root, {
    player, subject, game,
    onExit: () => showHome(player),
    onDone: (res) => showResults(player, res),
  });
}

function placementIntro(player, subject) {
  const { of } = E.placementRounds(player, subject);
  return new Promise((resolve) => {
    root.innerHTML = `<div class="screen intro" style="--c:${player.color}">
      <div class="intro-card"><div class="big">🧭</div><h2>Let's find your ${subject} level!</h2>
      <p>It takes ${of} short rounds. Some questions will be easy and some will be tricky. That's on purpose! Just do your best. If you don't know, tap <b>🤔 Not sure</b>.</p>
      <button class="btn primary big go">Start ▶</button></div></div>`;
    speak(levelIntro(subject, of));
    // v40: no "Not now" (a second question for a child who just chose): Start, or a tap anywhere, begins.
    // The round's ‹ still goes home.
    anyTap(root.firstElementChild, '.go', () => { stopSpeech(); resolve(true); });
  });
}

// The results card: the round's title, ONE highlight (the designer's review: one calm moment per
// round), and how far to the next learning surprise. The highlight is the most important of: new play
// that learning opened, a skill mastered, the score news, facts learned, team news, a new sticker, the
// daily treasure. The other prizes wait under the present tree in My World (gifts.js). After the day's
// planned rounds (a grown-up setting, 2 by default), the card ends the session: time to read.
const SESSION_ROUNDS = 2;
export const sessionRounds = (player) => { const v = player.settings?.sessionRounds ?? 'auto'; return v === 'off' ? 0 : v === 'auto' ? SESSION_ROUNDS : +v || 0; };
function roundsToday(player) { const d = player.days?.[E.dayKey()] || {}; return (d.math || 0) + (d.reading || 0); }

async function showResults(player, res) {
  music.play('home');
  const pl = res.placement;
  const doneCheck = res.finishedPlacement;
  const moreCheck = pl && !doneCheck;
  const lc = E.placementRounds(player, res.subject);
  const left = Math.max(1, lc.of - lc.done);
  const { title, line, say: sayDone } = roundDone({ doneCheck, moreCheck, left, correct: res.correct, total: res.total });
  // the one highlight
  const fresh = res.milestones || [];
  const gm = growthMoment(res.growth);
  const sn = takeScoreNews(player, res.subject, { finished: !!doneCheck, peek: true }); // the score found, or a new high (scores.js); taken once shown
  const stickers = res.newStickers || [];
  const treasure = res.treasure;
  const team = res.team?.teamDay || res.team?.questDone ? res.team : null;
  const pick = fresh.length ? 'unlock' : gm?.kind === 'skill' ? 'skill' : sn ? 'score' : gm ? 'facts' : team ? 'team' : stickers.length ? 'sticker' : treasure ? 'treasure' : null;
  for (const e of pick === 'sticker' ? stickers.slice(1) : stickers) queueGift(player, { k: 'sticker', e });
  if (treasure && pick !== 'treasure') queueGift(player, { k: 'treasure', ...treasure });
  // It counts as told once it is on the card, not before (v57: a child who tapped on in the first 3 s never heard of it). Until then a surprise
  // waits in the gift box, as any others do, and a new high score comes on a later card.
  const told = () => {
    if (pick === 'unlock') markShown(player, fresh[0].id);
    if (pick === 'score') takeScoreNews(player, res.subject, { finished: !!doneCheck });
    store.saveSoon();
  };
  if (pick === 'score' && doneCheck) told(); // (a level check just done: its score is what later ones are held against, seen or not)
  store.saveSoon();
  const waiting = giftsFor(player).length - (pick === 'unlock' ? 1 : 0);
  const nm = nextMilestone(player);
  const ending = !moreCheck && sessionRounds(player) > 0 && roundsToday(player) >= sessionRounds(player);
  const ra = readAloudShown(player);
  root.innerHTML = `<div class="screen results${(player.grade ?? 0) < 0 ? ' prek' : ''}${res.cup ? ` has-cup${res.cup.over ? ' cup-over' : ''}` : ''}" style="--c:${player.color}">
    <div class="res-card"><div class="rc-a"><div class="res-stars">${pic('⭐').repeat(Math.min(res.stars, 12))}</div>
    <h2>${title}</h2><p>${line}</p>
    ${cupStrip(player, res.cup)}
    <div class="res-high hidden"></div></div><div class="rc-b">
    <p class="res-next">${pic('🌱')} ${nm.left} more thing${nm.left === 1 ? '' : 's'} to learn for your next surprise${waiting ? ` · ${pic('🎁')} ${waiting} under your tree` : ''}</p>
    ${ending ? `<div class="res-session"><b>${pic('📖')} Time to read!</b><span>${ra ? 'Read a story to a grown-up, or read a book together.' : 'Read a book with a grown-up.'}</span><div class="row">${ra ? `<button class="btn primary big rs-ra">${pic('📖')}${pic('👂')} Read to me</button>` : ''}<button class="btn ${ra ? '' : 'primary '}big rs-book">${pic('📚')} We read a book</button></div></div>` : ''}
    ${cheerRow(player)}
    <div class="row">${ending ? `<button class="btn ghost big again">▶ One more round</button><button class="btn ghost big home">${pic('🏠')} Home</button>` : `<button class="btn primary big again">▶ ${moreCheck ? 'Keep going' : 'Play again'}</button><button class="btn ghost big home">${pic('🏠')} Home</button>`}</div></div></div><div class="fx"></div></div>`;
  sfx.win();
  const fx = $('.fx', root);
  burst(fx, innerWidth / 2, innerHeight * 0.3, { n: 30, spread: 220 });
  let talking = speak(sayDone);
  const read = ending ? (ra ? SESSION.read : SESSION.readBook) : '';
  $('.again', root).addEventListener('click', () => startGame(player, res.game, res.subject));
  $('.home', root).addEventListener('click', () => showHome(player));
  // the last round of a cup: the one thing to tap is who won it, and then the rest of the card comes (what's next, Home)
  let hush = false; // once that is open, what the card had still to say stays unsaid
  $('.cup-strip', root)?.addEventListener('click', () => { hush = true; sfx.tap(); openCup(root, player, { onEnd: () => { newStrip(root, player); if (read) speak(read); } }); });
  $('.rs-ra', root)?.addEventListener('click', () => { sfx.tap(); openReadAloud(root, player, { onHome: () => showHome(player) }); });
  $('.rs-book', root)?.addEventListener('click', () => { sfx.tap(); bookSheet(player, { onDone: () => showHome(player) }); });
  const card = $('.res-card', root);
  const here = () => document.body.contains(card);
  $$('.cheer-btn', root).forEach((b) => b.addEventListener('click', () => {
    const to = store.player(b.dataset.to);
    const r = sendCheer(store.data, player, to);
    if (!r.sent) return;
    sfx.star();
    b.disabled = true;
    b.innerHTML = `💌 Sent to ${esc(to.name)}!`;
    speak(r.questDone ? TEAM.quest : TEAM.cheerSent);
    store.save();
  }));
  const lines = [], news = [], hl = $('.res-high', root);
  if (pick) { // filled in right away, but out of sight: with its place kept, no button moves away under a finger when it comes
    hl.classList.add(`hl-${pick}`, 'kept');
    if (pick === 'unlock') {
      const u = fresh[0];
      hl.innerHTML = `<span class="hl-ic">${u.icon}</span><b>${pic('🌱')} ${esc(u.title)}</b><span>${esc(u.text)}</span>`;
      news.push(u.say);
    } else if (pick === 'skill' || pick === 'facts') {
      hl.innerHTML = `<b>${gm.icon} ${esc(gm.title)}</b><span>${gm.items.map(esc).join(' · ')}${gm.more ? ` · +${gm.more} more` : ''}</span>`;
      hl.addEventListener('click', () => showGrowth(root, player, { onBack: () => showHome(player) }));
      news.push(gm.kind === 'skill' ? GROWTH.skill : GROWTH.facts);
    } else if (pick === 'score') {
      const num = sn.score ?? esc(sn.label);
      hl.innerHTML = sn.kind === 'here' ? `<b>${pic('📊')} Your ${sn.name.toLowerCase()} score: ${num}</b><span>${sn.score != null ? `${esc(sn.label)} · ` : ''}tap to see each part</span>`
        : `<b>${pic('📊')} ${sn.name} score up!</b><span>${sn.from != null ? `${sn.from} → ` : ''}<b>${num}</b></span>`;
      hl.addEventListener('click', () => showGrowth(root, player, { onBack: () => showHome(player), open: sn.subject }));
      news.push(SCORES[sn.kind][sn.subject]);
    } else if (pick === 'team') {
      hl.innerHTML = team.questDone ? `<b>${pic('🏆')} Team quest done!</b><span>Everyone gets a special prize. It is under the tree in your world!</span>` : '<b>🤝 Team day!</b><span>You played as a team today, so everyone gets a team prize!</span>';
      news.push(team.questDone ? TEAM.quest : TEAM.day);
    } else if (pick === 'sticker') {
      hl.innerHTML = `<span class="sticker pop">${stickers[0]}</span><b>New sticker!</b>`;
      news.push(NEW_STICKER);
    } else if (pick === 'treasure') {
      hl.innerHTML = `<span class="chest">${pic('🎁')}</span><b>Daily treasure!</b><small>Tap to open</small>`;
      hl.addEventListener('click', () => {
        if (hl.classList.contains('open')) return;
        hl.classList.add('open');
        sfx.win();
        hl.innerHTML = `<span class="chest found ${treasure.r ? 'rare' : ''}">${treasure.e}</span><b>You found ${esc(treasure.name)}!</b><small>${treasure.isNew ? `Treasure ${treasure.n} of ${TREASURES.length}` : 'Another one!'}${treasure.r ? ' · a rare one, for the skill you mastered ✨' : ''}</small>`;
        burst($('.fx', root), innerWidth / 2, hl.getBoundingClientRect().top + 30, { n: 24, spread: 160 });
        speak(TREASURE.found);
      });
      news.push(TREASURE.chest);
    }
  }
  if (res.cup) {
    await wait(700);
    const t = await playStrip(root, player, res.cup);
    if (!here()) return;
    if (t) lines.push(t);
  }
  if (pick) {
    await wait(res.cup ? 500 : 1400);
    if (!here()) return;
    hl.classList.remove('hidden');
    told();
    lines.push(...news);
    if (!hush) sfx.star();
  }
  if (read && !res.cup?.over) lines.push(read);
  for (const t of lines) {
    await talking;
    if (!here() || hush) return;
    talking = speak(t);
  }
}

// After a round: cheer for a brother or sister (once a day each).
function cheerRow(player) {
  if (!teamOn(store.data)) return '';
  const others = teamPlayers(store.data).filter((p) => p.id !== player.id && canCheer(store.data, player, p));
  if (!others.length) return '';
  return `<div class="cheer-row"><small>Cheer <i>someone </i>on:</small>${others.map((p) => `<button class="cheer-btn" data-to="${p.id}">🎉 ${p.avatar} ${esc(p.name)}</button>`).join('')}</div>`;
}

// Team stickers and trophies, from team prizes.
function teamPageHTML(player) {
  const t = player.team || {};
  const have = new Set(t.stickers || []);
  if (!have.size && !(t.trophies || []).length) return '';
  const trophies = (t.trophies || []).map((x) => `<span class="trophy" title="${esc(x.week)}">🏆<i>${x.icon}</i></span>`).join('');
  return `<section class="tr-page team-page"><h3>🤝 Team stickers <span class="count">${have.size} of ${TEAM_STICKERS.length}</span></h3><div class="grid">${TEAM_STICKERS.map((e) => stickerSlot(e, have.has(e))).join('')}</div>${trophies ? `<h3>🏆 Team trophies</h3><div class="trophies">${trophies}</div>` : ''}</section>`;
}

// The treasures from the daily chests, on the first page of the sticker book.
function treasuresHTML(player) {
  const have = new Set((player.treasures || []).map((x) => x.e));
  if (!have.size) return '<section class="tr-page"><h3>🎁 Treasures</h3><p class="muted">Finish a game each day to open a treasure chest!</p></section>';
  return `<section class="tr-page"><h3>🎁 Treasures <span class="count">${have.size} of ${TREASURES.length}</span></h3><div class="grid">${TREASURES.map((t) => stickerSlot(t.e, have.has(t.e), { rare: !!t.r, title: t.name })).join('')}</div></section>`;
}

// Balloon Pop's album: the friends freed from bubbles (rare ones glow).
function bubbleFriendsHTML(player) {
  const f = player.balloons?.friends || {};
  const n = Object.keys(f).length;
  if (!n) return '';
  return `<section class="tr-page"><h3>🫧 Bubble friends <span class="count">${n} of ${FRIENDS.length}</span></h3><div class="grid">${FRIENDS.map((x) => stickerSlot(x.e, !!f[x.e], { rare: x.r === 2 })).join('')}</div></section>`;
}

function showStickers(player, back = () => showHome(player)) {
  const have = new Set(player.stickers || []);
  const next = E.STICKER_EVERY - ((player.stars || 0) % E.STICKER_EVERY);
  root.innerHTML = `<div class="screen book" style="--c:${player.color}">
    <header class="home-top"><button class="back">‹</button><div class="me"><b>${esc(player.name)}'s stickers</b></div><span class="count">${have.size}</span></header>
    <p class="next">⭐ ${next} more star${next === 1 ? '' : 's'} for a new sticker</p>
    <div class="pages">${teamPageHTML(player)}${treasuresHTML(player)}${bubbleFriendsHTML(player)}${STICKER_PAGES.map((pg) => `<section><h3>${pg.name}</h3><div class="grid">${pg.items.map((s) => stickerSlot(s, have.has(s))).join('')}</div></section>`).join('')}</div></div>`;
  $('.back', root).addEventListener('click', () => { sfx.tap(); back(); });
}

async function boot() {
  store.load();
  if (window.__BA_TEST) window.__BA_TEST.store = store; // the UI test reads and sets saved games
  // every answer, kept (answers.js), starting with what the children's recent-answers lists hold
  E.setAnswerSink(answerLog);
  answerLog.fill(store.players);
  configureSpeech(store.settings);
  loadClips(); // the recorded voice's list of clips (until it arrives, the device voice speaks)
  setSoundCheck(hasSound);
  loadSounds(); // the letter sounds on this device (for Blend it and Sound boxes), if any
  setSfx(store.settings.sfx);
  music.setOn(store.settings.music !== false); // starts with the first tap (browsers wait for one)
  root.innerHTML = '<div class="screen loading"><h1 class="logo">Brain <span>Arcade</span></h1><p>Loading…</p></div>';
  try {
    await loadContent();
  } catch (e) {
    root.innerHTML = `<div class="screen loading"><p>Could not load the game files. ${esc(e.message)}</p></div>`;
    return;
  }
  showPicker();
  // A link ending in #setup opens the paste-a-setup-code screen directly (also when already open).
  const maybeSetup = () => {
    if (location.hash !== '#setup') return;
    history.replaceState(null, '', location.pathname + location.search);
    stopSpeech();
    openParent(root, { onClose: showPicker, startWith: 'setup' });
  };
  maybeSetup();
  window.addEventListener('hashchange', maybeSetup);
  // (not on a local server, except for the UI test's ?sw, which checks the clip cache)
  if ('serviceWorker' in navigator && (!/^(localhost|127\.)/.test(location.hostname) || /[?&]sw\b/.test(location.search))) navigator.serviceWorker.register('sw.js').catch(() => {});
  startSync();
}
// Changes from the family's other devices arrived (family-sync.js): redraw "Who's playing?", or the
// home screen of a child whose games changed (sync waits while anything is open on top of it).
window.addEventListener('ba-synced', (e) => {
  const ids = e.detail || [];
  if (document.querySelector('.screen.picker')) { showPicker(); return; }
  const home = document.querySelector('.screen.home');
  if (!home || !(ids.includes('*') || ids.includes(home.dataset.id) || ids.includes('#family'))) return;
  const p = store.player(home.dataset.id);
  if (p) showHome(p); else showPicker();
});
window.addEventListener('pagehide', () => store.save());
document.addEventListener('visibilitychange', () => { if (document.hidden) store.save(); if (document.hidden) music.pause(); else music.resume(); });
boot();
