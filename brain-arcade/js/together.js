// Play together (🤝 on the who's-playing screen): two or three children on one iPad, in Balloon Pop
// (every right answer lets out bubbles that everyone pops together, into a family bubble album) or
// Rocket Ride (the family rocket, fuelled by everyone's answers, flies to the next stop). They take
// turns, each with their own questions at their own level, in the subject each picks; each turn is
// said and shown big. After a first miss the others can help: a helper taps their picture, sees the
// hint and explains it in their own words, and a right answer then earns a teamwork heart for both.
// A team goal (v34) fills as they go, in each child's colour (see goalNeed below).
// The results show the team's totals, not each child's score. Each child's answers count for them as
// in any round; playing together also gives each of them a team prize once a day. Picking who plays,
// their subjects and the game is here; the round is play.js (seats).
import { store } from './store.js';
import * as E from './engine.js';
import { speak, stopSpeech } from './speech.js';
import { TOGETHER } from './lines.js';
import { sfx } from './sfx.js';
import { $, $$, esc } from './ui.js';
import { levelOf } from './milestones.js';

export const PER_TURNS = { 2: 5, 3: 4 }; // questions each: 10 or 12 in all

// The team goal (v34): a meter everyone fills, shown from the start. A first-try right answer fills
// the next part in that child's colour; a right answer after someone helped fills one too, with a
// heart, so a miss is a chance to help rather than a setback. It asks for 3 in 4 of the round's
// questions (8 of 10, 9 of 12): the questions are aimed at about 4 in 5 right on the first try, so a
// team usually gets there, sooner when they help each other. Reaching it is a moment in the shared
// game (team bubbles to pop together, or extra fuel for the family rocket) and stars for the family
// garden.
export const GOAL_SHARE = 0.75;
export const GOAL_GARDEN = 25; // stars for the family garden
export const goalNeed = (questions) => Math.ceil(questions * GOAL_SHARE);
// The meter: { need, segs: [{ c: colour, h: helped }] }; big for the cards, small in the top bar.
export function goalBarHTML(goal, big = false) {
  const segs = Array.from({ length: goal.need }, (_, k) => {
    const s = goal.segs[k];
    return s ? `<i class="on${s.h ? ' help' : ''}" style="--tc:${s.c}"></i>` : '<i></i>';
  }).join('');
  return `<span class="tgoal-ico" aria-hidden="true">🎯</span><span class="tgoal-bar${big ? ' big' : ''}" style="--n:${goal.need}">${segs}</span>`;
}

// Who can play a subject together: the level check for it is done (a team round never runs one).
export const canPlay = (player, subject) => E.placementDone(player, subject);

// The players picked, and the subject each plays: [{ player, subject }].
export function openTogether(root, { onStart, onBack }) {
  stopSpeech();
  const players = store.players;
  const pickedSubject = (p) => (canPlay(p, p.lastSubject === 'math' ? 'reading' : 'math') ? (p.lastSubject === 'math' ? 'reading' : 'math') : canPlay(p, 'math') ? 'math' : 'reading');
  const chosen = new Map(); // id -> subject
  root.innerHTML = `<div class="screen together"><header class="home-top"><button class="back" aria-label="Back">‹</button><div class="me"><b>🤝 Play together</b></div><span></span></header>
    <p class="tg-sub">${esc(TOGETHER.who)}</p>
    <div class="tg-who">${players.map((p) => {
      const any = canPlay(p, 'math') || canPlay(p, 'reading');
      return `<div class="tg-kid${any ? '' : ' locked'}" data-id="${p.id}" style="--c:${p.color}"><button class="tg-pick" ${any ? '' : 'disabled'}><span class="av">${p.avatar}</span><b>${esc(p.name)}</b>${any ? '<i class="tg-check">✓</i>' : '<small>Do a level check first</small>'}</button>
        <div class="tg-subj hidden">${['math', 'reading'].map((s) => `<button class="tg-s" data-s="${s}" ${canPlay(p, s) ? '' : 'disabled'}>${s === 'math' ? '🔢 Math' : '📖 Reading'}</button>`).join('')}</div></div>`;
    }).join('')}</div>
    <div class="tg-go"><div class="tg-games">${TEAM_GAMES.map((g) => `<button class="tg-g" data-g="${g.id}"><span>${g.icon}</span><b>${g.name}</b><small>${g.line}</small></button>`).join('')}</div>
    <button class="btn primary big go" disabled>Let's play! ▶</button></div></div>`;
  speak(TOGETHER.who);
  const go = $('.go', root);
  let game = TEAM_GAMES.some((g) => g.id === store.family.togetherGame) ? store.family.togetherGame : TEAM_GAMES[0].id;
  const drawGames = () => $$('.tg-g', root).forEach((b) => b.classList.toggle('on', b.dataset.g === game));
  $$('.tg-g', root).forEach((b) => b.addEventListener('click', () => { sfx.tap(); game = b.dataset.g; drawGames(); }));
  drawGames();
  const draw = () => {
    $$('.tg-kid', root).forEach((k) => {
      const on = chosen.has(k.dataset.id);
      k.classList.toggle('on', on);
      $('.tg-subj', k).classList.toggle('hidden', !on);
      $$('.tg-s', k).forEach((b) => b.classList.toggle('sel', on && chosen.get(k.dataset.id) === b.dataset.s));
    });
    go.disabled = chosen.size < 2;
  };
  $$('.tg-kid', root).forEach((k) => {
    const p = store.player(k.dataset.id);
    $('.tg-pick', k).addEventListener('click', () => {
      sfx.tap();
      if (chosen.has(p.id)) chosen.delete(p.id);
      else if (chosen.size < 3) chosen.set(p.id, pickedSubject(p));
      draw();
    });
    $$('.tg-s', k).forEach((b) => b.addEventListener('click', () => { sfx.tap(); chosen.set(p.id, b.dataset.s); draw(); }));
  });
  $('.back', root).addEventListener('click', () => { stopSpeech(); onBack(); });
  go.addEventListener('click', () => {
    if (chosen.size < 2) return;
    sfx.tap();
    stopSpeech();
    store.family.togetherGame = game;
    store.saveSoon();
    onStart([...chosen].map(([id, subject]) => ({ player: store.player(id), subject })), game);
  });
  draw();
}

// The games that can be played together.
export const TEAM_GAMES = [
  { id: 'balloons', icon: '🎈', name: 'Balloon Pop', line: 'Pop the bubbles together!' },
  { id: 'rocket', icon: '🚀', name: 'Rocket Ride', line: 'Fly the family rocket!' },
];

// A pretend player for the shared game: the youngest child's grade (big bubbles for a Pre-K child,
// an easy rocket to steer), the most stars among them (bubble themes), and the family's own bubble
// record and album, and its own rocket trip.
export function partyPlayer(players) {
  const fam = store.family;
  return {
    id: 'party', name: 'Team', avatar: '🤝', color: '#20c997',
    grade: Math.min(...players.map((p) => p.grade ?? 1)),
    stars: Math.max(...players.map((p) => p.stars || 0)),
    settings: {}, balloons: (fam.party ||= {}), trip: (fam.partyTrip ||= {}),
    hillsLevel: Math.max(...players.map((p) => levelOf(p).level)), // Balloon Pop's hills (hills.js): the furthest along
    kids: players, // whose monsters walk the hills and whose rocket flies over (hills.js lifeArt)
  };
}
