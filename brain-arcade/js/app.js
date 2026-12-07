// Screens for kids: who's playing, home (pick a game), math or reading, results, sticker book.
// The grown-up area lives in parent.js.
import { store } from './store.js';
import { CONTENT_FILES } from './content-files.js';
import { setContent, setSoundCheck } from './gen/reading.js';
import * as E from './engine.js';
import { GAMES } from './games.js';
import { monsterSVG, eggSVG } from './monster-art.js';
import { isEgg, newEgg } from './monster-pet.js';
import { runRound } from './play.js';
import { speak, stopSpeech, configureSpeech, unlockSpeech, loadClips, recordedVoice } from './speech.js';
import { loadSounds, hasSound } from './sounds.js';
import { openReadAloud, readAloudShown } from './readaloud.js';
import { readAloudAsk } from './readaloud-core.js';
import { openSpeed } from './speed-ui.js';
import { openTogether } from './together.js';
import { speedShown } from './speed.js';
import { sfx, setSfx, unlockAudio } from './sfx.js';
import { $, $$, esc, wait, holdToOpen, burst } from './ui.js';
import { hiPickGame, HI_PICK_GAME, MATH_OR_READING, levelIntro, roundDone, NEW_STICKER, GROWTH, TREASURE, GARDEN_NEW, TEAM, TOGETHER, READ_ALOUD, SCORES } from './lines.js';
import { showGrowth } from './growth-ui.js';
import { growthMoment } from './growth.js';
import { takeScoreNews } from './scores.js';
import { TREASURES, GARDEN, gardenCount, gardenNext, gardenSpot } from './family.js';
import { FRIENDS } from './bubble-album.js';
import { teamOn, todayStatus, questStatus, canCheer, sendCheer, takeCheers, openPrize, teamPlayers, TEAM_STICKERS } from './team.js';
import { STICKER_PAGES } from './stickers.js';
import { openParent } from './parent.js';
import { pieceSVG } from './chess-pieces.js';
import { WHITE, KNIGHT } from './chess.js';

const root = document.getElementById('app');
let unlocked = false;
function unlock() {
  if (unlocked) return;
  unlocked = true;
  unlockSpeech();
  unlockAudio();
}
document.addEventListener('pointerdown', unlock, { capture: true });

// The picture on each game's button. Monster Munch shows the child's own monster (or its egg).
const SAMPLE_EGG = newEgg(0, 424242);
const GAME_ART = {
  balloons: () => '<span class="gt-emoji">🎈</span>',
  chess: () => `<span class="gt-piece">${pieceSVG(WHITE | KNIGHT)}</span>`,
  monster: (p) => { const m = p.pet?.cur || SAMPLE_EGG; return `<span class="gt-pet">${isEgg(m) ? eggSVG(m) : monsterSVG(m, { big: true })}</span>`; },
  rocket: () => '<span class="gt-emoji">🚀</span>',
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
  const players = store.players;
  root.innerHTML = `
  <div class="screen picker">
    <button class="gear" aria-label="Grown-ups (hold)">⚙️</button>
    <h1 class="logo">Brain <span>Arcade</span></h1>
    ${players.length ? `<p class="sub">Who's playing?</p>
    <div class="who">${players.map((p) => `<button class="who-btn" data-id="${p.id}" style="--c:${p.color}"><span class="av">${p.avatar}</span><b>${esc(p.name)}</b></button>`).join('')}</div>
    ${players.length >= 2 ? '<button class="btn together-btn">🤝 Play together</button>' : ''}`
    : `<div class="welcome"><p>Welcome! A grown-up sets up a player for each child.</p><button class="btn primary big setup">Set up players</button><button class="btn ghost big setupcode">📋 Paste a setup code</button></div>`}
    ${players.length ? teamHTML() : ''}
    ${players.length ? gardenHTML() : ''}
    ${players.length ? '<p class="hint">Grown-ups: hold ⚙️ for 2 seconds</p>' : ''}
  </div>`;
  const fam = store.family;
  if (players.length && (fam.shown ?? 0) < gardenCount(fam.stars)) { fam.shown = gardenCount(fam.stars); store.saveSoon(); }
  holdToOpen($('.gear', root), 1800, () => openParent(root, { onClose: showPicker }));
  $('.setup', root)?.addEventListener('click', () => openParent(root, { onClose: showPicker, startWith: 'add' }));
  $('.setupcode', root)?.addEventListener('click', () => openParent(root, { onClose: showPicker, startWith: 'setup' }));
  $$('.who-btn', root).forEach((b) => b.addEventListener('click', () => { sfx.tap(); showHome(store.player(b.dataset.id)); }));
  $('.together-btn', root)?.addEventListener('click', () => { sfx.tap(); openTogether(root, { onBack: showPicker, onStart: startTogether }); });
}

// Playing together: one Balloon Pop round, turn by turn (play.js seats), then everyone's results.
function startTogether(seats) {
  runRound(root, { players: seats, subject: seats[0].subject, game: 'balloons', onExit: showPicker, onDone: (res) => showTogetherResults(seats, res) });
}
async function showTogetherResults(seats, res) {
  root.innerHTML = `<div class="screen results together-res"><div class="res-card"><div class="res-stars">🤝</div><h2>${esc(TOGETHER.done)}</h2>
    <div class="tg-res">${res.seats.map((r) => `<div class="tg-r" style="--c:${r.player.color}"><span class="av">${r.player.avatar}</span><b>${esc(r.player.name)}</b><small>${r.subject === 'math' ? '🔢' : '📖'} ${r.correct} of ${r.total} right · ⭐ ${r.stars}</small></div>`).join('')}</div>
    ${res.hearts ? `<p class="tg-hearts">❤️ ${res.hearts} teamwork heart${res.hearts === 1 ? '' : 's'}: right after the hint, with a little help</p>` : ''}
    ${res.prize ? `<p class="tg-prize">🎁 ${esc(TOGETHER.prize)} Open it on your home screen.</p>` : ''}
    <div class="row"><button class="btn primary big again">Play again</button><button class="btn ghost big home">Done</button></div></div><div class="fx"></div></div>`;
  sfx.win();
  burst($('.fx', root), innerWidth / 2, innerHeight * 0.3, { n: 30, spread: 220 });
  const talking = speak(TOGETHER.done);
  $('.again', root).addEventListener('click', () => startTogether(seats.map((x) => ({ player: store.player(x.player.id), subject: x.subject }))));
  $('.home', root).addEventListener('click', showPicker);
  if (res.prize) { await talking; if (document.querySelector('.together-res')) speak(TOGETHER.prize); }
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

// The family garden: everyone's stars together. Things that arrived since it was last shown pop in.
function gardenHTML() {
  const fam = store.family, n = gardenCount(fam.stars), fresh = fam.shown ?? 0, next = gardenNext(fam.stars);
  const things = GARDEN.slice(0, n).map((g, i) => { const p = gardenSpot(i); return `<span class="gd-item${i >= fresh ? ' new' : ''}" style="left:${p.x}%;top:${p.y}%;font-size:${p.size}px;z-index:${p.row + 1}" title="${esc(g.name)}">${g.e}</span>`; }).join('');
  return `<div class="garden"><div class="gd-scene">${things}${n ? '' : '<span class="gd-empty">Every star you all earn helps the garden grow!</span>'}</div>
    <p class="gd-cap">🌻 Our family garden · ⭐ ${fam.stars.toLocaleString()}${next ? ` · next ${next.e} at ${next.at.toLocaleString()}` : ' · all grown!'}</p></div>`;
}

function todayBadges(player) {
  const d = player.days?.[E.dayKey()] || {};
  const read = d.reading || d.ra; // a reading round, or a story read to a grown-up
  return `<div class="today"><span class="${d.math ? 'done' : ''}">🔢 Math ${d.math ? '✓' : ''}</span><span class="${read ? 'done' : ''}">📖 Reading ${read ? '✓' : ''}</span><button class="grow-btn">🌱 My growth</button></div>`;
}

export function showHome(player) {
  stopSpeech();
  root.innerHTML = `
  <div class="screen home" style="--c:${player.color}">
    <header class="home-top">
      <button class="back" aria-label="Switch player">‹</button>
      <div class="me"><span class="av">${player.avatar}</span><b>${esc(player.name)}</b></div>
      <button class="stars-btn" aria-label="Sticker book">⭐ <b>${player.stars || 0}</b> <span class="book">📒</span></button>
    </header>
    <div class="games">${Object.entries(GAMES).map(([id, g]) => `<button class="game-tile gt-${id}" data-g="${id}">${GAME_ART[id](player)}<b>${g.name}</b></button>`).join('')}</div>
    <div class="extra-tiles">${readAloudShown(player) ? '<button class="ra-tile"><span>📖👂</span><b>Read to me</b><small>Read a story to a grown-up</small></button>' : ''}${speedShown(player) ? '<button class="sp-tile"><span>⚡</span><b>Speed round</b><small>How many in one minute?</small></button>' : ''}</div>
    ${todayBadges(player)}
  </div>`;
  $('.back', root).addEventListener('click', showPicker);
  $('.stars-btn', root).addEventListener('click', () => showStickers(player));
  $('.grow-btn', root).addEventListener('click', () => { sfx.tap(); showGrowth(root, player, { onBack: () => showHome(player) }); });
  $$('.game-tile', root).forEach((b) => b.addEventListener('click', () => { sfx.tap(); chooseSubject(player, b.dataset.g); }));
  $('.ra-tile', root)?.addEventListener('click', () => { sfx.tap(); openReadAloud(root, player, { onHome: () => showHome(player) }); });
  $('.sp-tile', root)?.addEventListener('click', () => { sfx.tap(); openSpeed(root, player, { onHome: () => showHome(player) }); });
  const cheers = takeCheers(player);
  if (cheers.length || player.team?.prizes?.length) { store.saveSoon(); teamArrivals(player, cheers); return; }
  if (window.__BA_TEST?.readAsk !== false && readAloudAsk(player, readAloudShown(player))) { askReadToMe(player); return; } // the UI test turns it off but in its own check
  if (!player.greeted || Date.now() - player.greeted > 3600e3) { player.greeted = Date.now(); speak(recordedVoice().on && recordedVoice().clips ? HI_PICK_GAME : hiPickGame(player.name)); }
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
  $('.yes', el).addEventListener('click', () => { sfx.tap(); el.remove(); openReadAloud(root, player, { onHome: () => showHome(player) }); });
  $('.later', el).addEventListener('click', () => { sfx.tap(); stopSpeech(); el.remove(); });
}

// Arriving home: cheers from brothers and sisters, then any team prizes to open, one by one.
async function teamArrivals(player, cheers) {
  const home = $('.screen.home', root);
  const sheet = (html) => { const el = document.createElement('div'); el.className = 'sheet-wrap team-sheet'; el.innerHTML = `<div class="sheet">${html}</div>`; root.appendChild(el); return el; };
  const tapped = (el, sel) => new Promise((r) => el.querySelector(sel).addEventListener('click', () => { sfx.tap(); r(); }, { once: true }));
  if (cheers.length) {
    const from = [...new Map(cheers.map((c) => [c.from, c])).values()];
    const el = sheet(`<div class="cheer-got"><div class="cg-avs">${from.map((c) => `<span>${c.avatar}</span>`).join('')}</div><h2>🎉 ${esc(from.map((c) => c.name).join(' and '))} cheered for you!</h2><button class="btn primary big ok">Yay! 💛</button></div>`);
    sfx.star();
    speak(TEAM.cheered);
    await tapped(el, '.ok');
    el.remove();
  }
  while (player.team?.prizes?.length && document.body.contains(home)) {
    const why = player.team.prizes[0];
    const el = sheet(`<div class="tprize"><button class="tp-box">🎁</button><h2>A team prize for you!</h2><p>${why.why === 'quest' ? 'The team finished the team quest!' : why.why === 'together' ? 'You played together!' : 'Your team played on the same day!'}</p><small>Tap the present</small></div>`);
    speak(TEAM.prize);
    await tapped(el, '.tp-box');
    const r = openPrize(player);
    store.save();
    sfx.win();
    el.querySelector('.tprize').innerHTML = `<div class="tp-open"><span class="tp-st">${r.sticker}</span>${r.item ? `<span class="tp-item">${r.item.icon}</span>` : ''}</div>
      <h2>${r.item ? `${esc(r.item.name[0].toUpperCase() + r.item.name.slice(1))}!` : 'A team sticker!'}</h2>
      <p>${r.item ? `And a team sticker ${r.sticker}${r.trophy ? ', and a team trophy 🏆' : ''}.` : `${r.sticker} goes in your sticker book, on the Team page.`}</p>
      <button class="btn primary big ok">${r.more ? 'Next prize ▶' : 'Yay!'}</button>`;
    burst(el, innerWidth / 2, innerHeight * 0.45, { n: 28, spread: 200 });
    await tapped(el, '.ok');
    el.remove();
  }
}

function chooseSubject(player, game) {
  const mode = player.settings?.subjectMode || 'choice';
  if (mode === 'math' || mode === 'reading') return startGame(player, game, mode);
  if (mode === 'alternate') return startGame(player, game, player.lastSubject === 'math' ? 'reading' : 'math');
  const needs = (s) => !E.placementDone(player, s);
  const el = document.createElement('div');
  el.className = 'sheet-wrap';
  el.innerHTML = `<div class="sheet subject-pick"><p>What do you want to play?</p>
    <div class="row">
      <button class="subj math" data-s="math"><span>123</span><b>Math</b>${needs('math') ? '<i>level check</i>' : ''}</button>
      <button class="subj reading" data-s="reading"><span>ABC</span><b>Reading</b>${needs('reading') ? '<i>level check</i>' : ''}</button>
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
      <button class="btn primary big go">Start</button><button class="link back">Not now</button></div></div>`;
    speak(levelIntro(subject, of));
    $('.go', root).addEventListener('click', () => { stopSpeech(); resolve(true); });
    $('.back', root).addEventListener('click', () => { stopSpeech(); resolve(false); });
  });
}

async function showResults(player, res) {
  const pl = res.placement;
  const doneCheck = res.finishedPlacement;
  const moreCheck = pl && !doneCheck;
  const lc = E.placementRounds(player, res.subject);
  const left = Math.max(1, lc.of - lc.done);
  const { title, line, say: sayDone } = roundDone({ doneCheck, moreCheck, left, correct: res.correct, total: res.total });
  root.innerHTML = `<div class="screen results" style="--c:${player.color}">
    <div class="res-card"><div class="res-stars">${'⭐'.repeat(Math.min(res.stars, 12))}</div>
    <h2>${title}</h2><p>${line}</p>
    <div class="new-sticker hidden"></div>
    <div class="growth-moment hidden"></div>
    <button class="score-news hidden"></button>
    <button class="treasure hidden"></button>
    <div class="garden-news hidden"></div>
    <div class="team-news hidden"></div>
    ${cheerRow(player)}
    <div class="row"><button class="btn primary big again">${moreCheck ? 'Keep going' : 'Play again'}</button><button class="btn ghost big home">Home</button></div></div><div class="fx"></div></div>`;
  sfx.win();
  const fx = $('.fx', root);
  burst(fx, innerWidth / 2, innerHeight * 0.3, { n: 30, spread: 220 });
  let talking = speak(sayDone);
  $('.again', root).addEventListener('click', () => startGame(player, res.game, res.subject));
  $('.home', root).addEventListener('click', () => showHome(player));
  // then a new sticker, and what was learned this round (shown together; their lines are spoken in turn)
  const card = $('.res-card', root);
  const here = () => document.body.contains(card);
  const gm = growthMoment(res.growth);
  const sn = takeScoreNews(player, res.subject, { finished: !!doneCheck, peek: true }); // the score found, or a new high (scores.js); taken once shown
  const sticker = res.newStickers?.[0];
  const treasure = res.treasure, garden = res.garden?.length ? res.garden : null;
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
  const team = res.team?.teamDay || res.team?.questDone ? res.team : null;
  if (!sticker && !gm && !sn && !treasure && !garden && !team) return;
  await wait(1400);
  if (!here()) return;
  if (sticker) {
    const ns = $('.new-sticker', root);
    ns.innerHTML = `<span class="sticker pop">${sticker}</span><b>New sticker!</b>`;
    ns.classList.remove('hidden');
  }
  if (gm) {
    const g = $('.growth-moment', root);
    g.innerHTML = `<b>${gm.icon} ${esc(gm.title)}</b><span>${gm.items.map(esc).join(' · ')}${gm.more ? ` · +${gm.more} more` : ''}</span>`;
    g.classList.remove('hidden');
    g.addEventListener('click', () => showGrowth(root, player, { onBack: () => showHome(player) }));
  }
  if (sn) {
    const sb = $('.score-news', root), num = sn.score ?? esc(sn.label);
    sb.innerHTML = sn.kind === 'here' ? `<b>📊 Your ${sn.name.toLowerCase()} score: ${num}</b><span>${sn.score != null ? `${esc(sn.label)} · ` : ''}tap to see each part</span>`
      : `<b>📊 ${sn.name} score up!</b><span>${sn.from != null ? `${sn.from} → ` : ''}<b>${num}</b></span>`;
    sb.classList.remove('hidden');
    sb.addEventListener('click', () => showGrowth(root, player, { onBack: () => showHome(player), open: sn.subject }));
    takeScoreNews(player, res.subject, { finished: !!doneCheck });
    store.saveSoon();
  }
  if (treasure) {
    const tb = $('.treasure', root);
    tb.innerHTML = '<span class="chest">🎁</span><b>Daily treasure!</b><small>Tap to open</small>';
    tb.classList.remove('hidden');
    tb.addEventListener('click', () => {
      if (tb.classList.contains('open')) return;
      tb.classList.add('open');
      sfx.win();
      tb.innerHTML = `<span class="chest found ${treasure.r ? 'rare' : ''}">${treasure.e}</span><b>You found ${esc(treasure.name)}!</b><small>${treasure.isNew ? `Treasure ${treasure.n} of ${TREASURES.length}` : 'Another one!'}${treasure.r ? ' · a rare one ✨' : ''}</small>`;
      burst($('.fx', root), innerWidth / 2, tb.getBoundingClientRect().top + 30, { n: 24, spread: 160 });
      speak(TREASURE.found);
    }, { once: false });
  }
  if (team) {
    const tn = $('.team-news', root);
    tn.innerHTML = team.questDone ? '<b>🏆 Team quest done!</b><span>Everyone gets a special prize. Open it on your home screen!</span>' : '<b>🤝 Team day!</b><span>You played as a team today, so everyone gets a team prize!</span>';
    tn.classList.remove('hidden');
  }
  if (garden) {
    const gn = $('.garden-news', root);
    gn.innerHTML = `<span>${garden.map((g) => g.e).join(' ')}</span> ${garden.length > 1 ? 'New things are' : `${esc(garden[0].name[0].toUpperCase() + garden[0].name.slice(1))} is`} in the family garden!`;
    gn.classList.remove('hidden');
  }
  sfx.star();
  for (const line of [team && (team.questDone ? TEAM.quest : TEAM.day), sticker && NEW_STICKER, gm && (gm.kind === 'skill' ? GROWTH.skill : GROWTH.facts), sn && SCORES[sn.kind][sn.subject], treasure && TREASURE.chest, garden && GARDEN_NEW].filter(Boolean)) {
    await talking;
    if (!here()) return;
    talking = speak(line);
  }
}

// After a round: cheer for a brother or sister (once a day each).
function cheerRow(player) {
  if (!teamOn(store.data)) return '';
  const others = teamPlayers(store.data).filter((p) => p.id !== player.id && canCheer(store.data, player, p));
  if (!others.length) return '';
  return `<div class="cheer-row"><small>Cheer someone on:</small>${others.map((p) => `<button class="cheer-btn" data-to="${p.id}">🎉 ${p.avatar} ${esc(p.name)}</button>`).join('')}</div>`;
}

// Team stickers and trophies, from team prizes.
function teamPageHTML(player) {
  const t = player.team || {};
  const have = new Set(t.stickers || []);
  if (!have.size && !(t.trophies || []).length) return '';
  const trophies = (t.trophies || []).map((x) => `<span class="trophy" title="${esc(x.week)}">🏆<i>${x.icon}</i></span>`).join('');
  return `<section class="tr-page team-page"><h3>🤝 Team stickers <span class="count">${have.size} of ${TEAM_STICKERS.length}</span></h3><div class="grid">${TEAM_STICKERS.map((e) => `<span class="slot-st ${have.has(e) ? 'got' : ''}">${have.has(e) ? e : '?'}</span>`).join('')}</div>${trophies ? `<h3>🏆 Team trophies</h3><div class="trophies">${trophies}</div>` : ''}</section>`;
}

// The treasures from the daily chests, on the first page of the sticker book.
function treasuresHTML(player) {
  const have = new Set((player.treasures || []).map((x) => x.e));
  if (!have.size) return '<section class="tr-page"><h3>🎁 Treasures</h3><p class="muted">Finish a game each day to open a treasure chest!</p></section>';
  return `<section class="tr-page"><h3>🎁 Treasures <span class="count">${have.size} of ${TREASURES.length}</span></h3><div class="grid">${TREASURES.map((t) => `<span class="slot-st ${have.has(t.e) ? 'got' : ''} ${t.r ? 'rare' : ''}" title="${have.has(t.e) ? esc(t.name) : ''}">${have.has(t.e) ? t.e : '?'}</span>`).join('')}</div></section>`;
}

// Balloon Pop's album: the friends freed from bubbles (rare ones glow).
function bubbleFriendsHTML(player) {
  const f = player.balloons?.friends || {};
  const n = Object.keys(f).length;
  if (!n) return '';
  return `<section class="tr-page"><h3>🫧 Bubble friends <span class="count">${n} of ${FRIENDS.length}</span></h3><div class="grid">${FRIENDS.map((x) => `<span class="slot-st ${f[x.e] ? 'got' : ''} ${x.r === 2 ? 'rare' : ''}">${f[x.e] ? x.e : '?'}</span>`).join('')}</div></section>`;
}

function showStickers(player) {
  const have = new Set(player.stickers || []);
  const next = E.STICKER_EVERY - ((player.stars || 0) % E.STICKER_EVERY);
  root.innerHTML = `<div class="screen book" style="--c:${player.color}">
    <header class="home-top"><button class="back">‹</button><div class="me"><b>${esc(player.name)}'s stickers</b></div><span class="count">${have.size}</span></header>
    <p class="next">⭐ ${next} more star${next === 1 ? '' : 's'} for a new sticker</p>
    <div class="pages">${teamPageHTML(player)}${treasuresHTML(player)}${bubbleFriendsHTML(player)}${STICKER_PAGES.map((pg) => `<section><h3>${pg.name}</h3><div class="grid">${pg.items.map((s) => `<span class="slot-st ${have.has(s) ? 'got' : ''}">${have.has(s) ? s : '?'}</span>`).join('')}</div></section>`).join('')}</div></div>`;
  $('.back', root).addEventListener('click', () => showHome(player));
}

async function boot() {
  store.load();
  if (window.__BA_TEST) window.__BA_TEST.store = store; // the UI test reads and sets saved games
  configureSpeech(store.settings);
  loadClips(); // the recorded voice's list of clips (until it arrives, the device voice speaks)
  setSoundCheck(hasSound);
  loadSounds(); // the letter sounds on this device (for Blend it and Sound boxes), if any
  setSfx(store.settings.sfx);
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
  if ('serviceWorker' in navigator && !/^(localhost|127\.)/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {});
}
window.addEventListener('pagehide', () => store.save());
document.addEventListener('visibilitychange', () => { if (document.hidden) store.save(); });
boot();
