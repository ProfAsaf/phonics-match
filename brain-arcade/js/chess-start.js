// The card before a game: what to play (a pawn race, chess, puzzles), then who. It used to be a list of mostly locked animals with tiny boards
// under it (v55: "Simpler start screen"): now the animals that can play are big, only the next one to open is shown locked, and the boards and
// badges are behind one button. No rules here: chess-rewards.js says what is open, chess-ui.js starts what was picked.
import { OPPONENTS, GUESTS, WHITE, PAWN, KING } from './chess.js';
import { BOARDS, BADGES, boardsOpen, isOpenIn } from './chess-rewards.js';
import { isOpen } from './milestones.js';
import { pieceSVG } from './chess-pieces.js';
import { friendSVG } from './chess-table.js';
import { CHESS, KINDS, TEAM } from './lines.js';
import { speak } from './speech.js';
import { sfx } from './sfx.js';
import { confirmBox, esc } from './ui.js';

export const swatch = (b) => `--l:${b.l};--d:${b.d};--f:${b.frame}`;
export const puzzlesOpen = (g) => g.allOpen || isOpen(g.player, 'chess-puzzles');
const recOf = (g, kind) => (kind === 'race' ? g.state.race?.rec : g.state.rec) || {};

// Who can play this kind of game, weakest first, and the next one to open (null: all are)
export function friendsFor(g, kind) {
  const open = OPPONENTS.map((o, i) => g.allOpen || isOpenIn(kind, g.state, i)), next = open.indexOf(false);
  const here = [...OPPONENTS.filter((o, i) => open[i]), ...GUESTS.filter((o) => g.allOpen || isOpen(g.player, o.ms))].sort((a, b) => (a.rating || 0) - (b.rating || 0));
  return { here, next: next < 0 ? null : OPPONENTS[next], before: next > 0 ? OPPONENTS[next - 1] : null };
}
// The first open one not beaten yet, the strongest once all are (with every animal open: Dragon, who keeps up with the child)
export function suggested(g, kind) {
  if (g.allOpen) return OPPONENTS[OPPONENTS.length - 1];
  const open = OPPONENTS.filter((o, i) => isOpenIn(kind, g.state, i)), rec = recOf(g, kind);
  return open.find((o) => !(rec[o.id]?.w > 0)) || open[open.length - 1];
}
// How strong it is: rising bars, green to red (not stars: those are what a child earns)
export const strength = (o) => `<span class="cp-lv lv${o.level}" role="img" aria-label="Strength ${o.level} of 5">${[1, 2, 3, 4, 5].map((i) => `<i${i <= o.level ? ' class="on"' : ''}></i>`).join('')}</span>`;

function friendsHTML(g, kind) {
  if (kind === 'puzzles') {
    const n = g.state.puzzle?.solved || 0;
    return `<button class="cp-opp cp-one" data-id="puzzles"><span class="cp-em">${friendSVG('puzzles')}</span><b>Play ▶</b>${n ? `<span class="cp-w">${n} solved</span>` : ''}</button>`;
  }
  const { here, next, before } = friendsFor(g, kind), rec = recOf(g, kind), waiting = g.started(kind), sug = waiting ? null : suggested(g, kind); // (waiting: a game of this kind that is not over, to go on with)
  const go = waiting ? `<button class="cp-go" data-k="${kind}"><span class="cp-em">${friendSVG(waiting.id)}</span><b>Keep playing ${waiting.name} ▶</b></button>` : '';
  return go + here.map((o) => {
    const w = rec[o.id]?.w || 0, level = o.adaptive && kind === 'game' ? `<span class="cp-lv num">Level ${g.dragonRating()}</span>` : strength(o);
    return `<button class="cp-opp${o === sug ? ' sugg' : ''}" data-id="${o.id}"><span class="cp-em">${friendSVG(o.id)}</span><b>${o.name}</b><span class="cp-row">${level}${w ? `<span class="cp-w">🏆 ${w}</span>` : ''}</span>${!w && o === sug ? '<span class="cp-next">Try me!</span>' : ''}</button>`;
  }).join('') + (next ? `<button class="cp-opp locked" data-id="${next.id}" data-prev="${before.name}"><span class="cp-em">${friendSVG(next.id)}</span><b>${next.name}</b><small>🔒 Beat ${before.name}</small></button>` : '');
}
const KIND_PIC = { race: () => `${pieceSVG(WHITE | PAWN)}<i>🏁</i>`, game: () => pieceSVG(WHITE | KING), puzzles: () => '<i>🧩</i>' };

function pickHTML(g, kind, stay) {
  const kinds = ['race', 'game', ...(puzzlesOpen(g) ? ['puzzles'] : [])];
  return `${stay ? '<button class="cp-x" aria-label="Close">✕</button>' : ''}<h2>What do you want to play?</h2>
    <div class="cp-kinds">${kinds.map((k) => `<button class="cp-kind${k === kind ? ' on' : ''}" data-k="${k}"><span class="ck-pic">${KIND_PIC[k]()}</span><span><b>${KINDS[k].name}</b><small>${KINDS[k].long}</small></span></button>`).join('')}</div>
    <p class="cp-what">${esc(KINDS[kind].what)}</p>
    <div class="cp-list">${friendsHTML(g, kind)}</div>
    <button class="cp-more">🎨 Boards and badges</button>`;
}
function shelfHTML(g) {
  const s = g.state, open = boardsOpen(g.player.stars, s), have = s.badges || {};
  const boards = BOARDS.map((b) => `<button class="cp-board${open.includes(b) ? '' : ' locked'}${b.id === g.theme.id ? ' on' : ''}" data-b="${b.id}"><span class="cb-sw" style="${swatch(b)}"></span><b>${esc(b.name)}</b>${open.includes(b) ? '' : `<small>${b.team ? '🤝 Team prize' : `🔒 ${b.stars} ⭐`}</small>`}</button>`).join('');
  return `<button class="cp-back">‹ Back</button><h2>Pick a board</h2><div class="cp-boards">${boards}</div>
    <h3>Badges <small>${Object.keys(have).length} of ${BADGES.length}</small></h3>
    <div class="cp-blist">${BADGES.map((b) => `<button class="cp-badge${have[b.id] ? ' got' : ''}" data-n="${esc(b.name)}"><i>${b.icon}</i><span>${esc(b.name)}</span></button>`).join('')}</div><p class="cp-bsay"></p>`;
}

// Shows the card and waits: { kind, opp }, { kind, resume: true }, 'stay' (stay: a game is on, the card can be closed) or null (Home).
export function startCard(g, { stay = false } = {}) {
  const s = g.state;
  let kind = g.kind === 'puzzles' && !puzzlesOpen(g) ? 'race' : g.kind || 'race';
  const cover = g.cover(`<div class="cpanel cpick">${pickHTML(g, kind, stay)}</div>`), panel = cover.firstChild;
  const show = (html) => { panel.innerHTML = html; cover.scrollTop = 0; };
  speak(CHESS.whatToPlay);
  return g.until((done) => cover.addEventListener('click', async (e) => {
    const hit = (sel) => e.target.closest(sel);
    if (hit('.cp-x')) { sfx.tap(); done('stay'); return; }
    if (hit('.cp-more')) { sfx.tap(); show(shelfHTML(g)); return; }
    if (hit('.cp-back')) { sfx.tap(); show(pickHTML(g, kind, stay)); return; }
    const badge = hit('.cp-badge');
    if (badge) { // what it is for (on a phone there is only its picture)
      sfx.tap();
      panel.querySelector('.cp-bsay').textContent = badge.dataset.n;
      panel.querySelectorAll('.cp-badge').forEach((x) => x.classList.toggle('on', x === badge));
      speak(badge.dataset.n);
      return;
    }
    const k = hit('.cp-kind');
    if (k) { sfx.tap(); kind = k.dataset.k; show(pickHTML(g, kind, stay)); speak(KINDS[kind].what); return; }
    const bb = hit('.cp-board');
    if (bb) {
      const b = BOARDS.find((x) => x.id === bb.dataset.b);
      if (bb.classList.contains('locked')) { sfx.bad(); speak(b.team ? TEAM.itemHint : CHESS.boardLocked(b.stars, b.name)); return; }
      sfx.tap();
      s.board = b.id;
      g.applyBoard();
      g.save();
      panel.querySelectorAll('.cp-board').forEach((x) => x.classList.toggle('on', x === bb));
      return;
    }
    const go = hit('.cp-go');
    if (go) { sfx.tap(); done({ kind, resume: true }); return; }
    const ob = hit('.cp-opp');
    if (!ob) return;
    if (ob.classList.contains('locked')) {
      sfx.bad();
      speak(CHESS.oppLocked(ob.dataset.prev, OPPONENTS.find((o) => o.id === ob.dataset.id).name));
      ob.classList.remove('nope');
      void ob.offsetWidth;
      ob.classList.add('nope');
      return;
    }
    sfx.tap();
    if (g.started(kind) && ob.dataset.id !== 'puzzles') { // this ends the one that is waiting: sure?
      speak(CHESS.newGame);
      if (!(await confirmBox(CHESS.newGame, { ok: '🔄 New game', cancel: '▶ Keep playing' }))) { done({ kind, resume: true }); return; }
    }
    done({ kind, id: ob.dataset.id });
  })).then((v) => { cover.remove(); return v; });
}
