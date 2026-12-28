// The Chess game, at a table with an animal across from the child (chess-table.js). What there is to play:
// - a pawn race (v55, pawnrace.js): only pawns, on a small board. About 8 moves, so it is over within a round;
// - chess against the same animals, each of them stronger than the one before;
// - puzzles: checkmate in one move (once learning has opened them: milestones.js);
// - for the youngest, free play: any piece anywhere, nothing to lose, catch all the animal's pieces.
// Each right answer on the first try earns one move (during a level check, every answer does), then the animal moves. A race and a
// chess game are saved on the player, each in its own place, so both go on from round to round.
// Unlocks (chess-rewards.js): beating an animal opens the next one; stars open new boards. The card before a game: chess-start.js.
// Help (v55): 💡 shows first which piece, then where (3 a game); ↩️ takes back the child's last move with the animal's answer to it.
import {
  Chess, FreeBoard, chooseMove, playerFor, OPPONENTS, ALL_OPPONENTS, START_FEN, WHITE, BLACK, PAWN, KNIGHT, BISHOP, ROOK, QUEEN,
  F_CAP, F_EP, F_CASTLE_K, F_CASTLE_Q, F_PROMO, mFrom, mTo, mFlags, mPromo, sqName,
} from './chess.js';
import { PawnRace, RACE_N, raceMove, racePlayer, raceLevelAfter } from './pawnrace.js';
import { BADGES, badgesFor, isOpenIn, boardFor, raceSummary, chessSummary, DRAGON_START, dragonAfter, keepBoard, takeBoard } from './chess-rewards.js';
import { PUZZLES } from './chess-puzzles.js';
import { pieceSVG } from './chess-pieces.js';
import { chessRoomArt } from './art.js';
import { sfx } from './sfx.js';
import { speak, speakParts } from './speech.js';
import { CHESS, GOAL, PIECE_NAMES, TABLE, chessResult, raceResult } from './lines.js';
import { TALK, notice } from './chess-talk.js';
import { Table, friendSVG } from './chess-table.js';
import { startCard, strength } from './chess-start.js';
import { store } from './store.js';
import { optionInner, burst, centerIn, fitLabels, esc, confirmBox, mark, wait } from './ui.js';
import { tapThrough } from './skin.js';

const PUZZLE_OPP = { id: 'puzzles', name: 'Puzzles', level: 0 };
const START_COUNT = { race: [0, RACE_N, 0, 0, 0, 0, 0], game: [0, 8, 2, 2, 2, 1, 1] };
const HINTS = 3; // a game
const nameOfPiece = (p) => PIECE_NAMES[(p & 7) - 1];
const any = (list) => list[Math.floor(Math.random() * list.length)];
const frame = () => new Promise((r) => requestAnimationFrame(() => r()));

// 'free' or 'real'. A grown-up can choose per child ('open' = real chess with every animal
// open, for strong players); automatically, Pre-K gets free play.
export function chessMode(player) {
  const m = player.settings?.chessMode;
  return m === 'free' ? 'free' : m === 'real' || m === 'open' ? 'real' : player.grade < 0 ? 'free' : 'real';
}

// The engine thinks in a worker thread when the browser allows it (smooth screen while Dragon
// looks ahead for up to 2 seconds); otherwise right here.
let worker = null, workerOk = typeof Worker !== 'undefined', seq = 0;
const waiting = new Map();
function engineWorker() {
  if (!workerOk) return null;
  if (!worker) {
    try {
      worker = new Worker(new URL('./chess-worker.js', import.meta.url), { type: 'module' });
      worker.addEventListener('message', (e) => { const f = waiting.get(e.data?.id); if (f) f(e.data.m); });
      worker.addEventListener('error', () => { workerOk = false; worker = null; for (const f of [...waiting.values()]) f(null); });
    } catch { workerOk = false; worker = null; }
  }
  return worker;
}

export class ChessGame {
  constructor(stage, { onPick, player, playEl, answerHost }) {
    this.stage = stage;
    this.onPick = onPick;
    this.player = player;
    this.playEl = playEl;
    this.host = answerHost;
    this.els = [];
    this.turnEveryAnswer = true; // play.js: during a level check, every answer earns a move
    this.firstTry = 'earns a chess move';
    this.cancels = new Set();
    this.aborted = false;
    this.pcs = new Map();
    this.sel = -1;
    this.targets = new Map();
    this.legal = [];
    this.moveDone = null;
    this.status = '';
    this.last = null;
  }
  handles(item) { return item.kind === 'choice' && item.layout !== 'long'; }

  // ------------------------------------------------------------ waiting (cancelled by Home)
  until(setup) {
    return new Promise((resolve) => {
      if (this.aborted) { resolve(null); return; }
      let open = true;
      const cancel = () => finish(null);
      const finish = (v) => { if (!open) return; open = false; this.cancels.delete(cancel); resolve(v); };
      this.cancels.add(cancel);
      setup(finish);
    });
  }
  sleep(ms) { return this.until((done) => setTimeout(() => done(true), ms)); }
  abort() { this.aborted = true; for (const c of [...this.cancels]) c(); }

  // ------------------------------------------------------------ saved games
  // The chess game is in player.chess itself (fen, opp, last, keys, as always), the race in player.chess.race: fen, opp, last,
  // back (for ↩️), hints and undos used (these again, whole, in onBoard: chess-rewards.js), won (who lost to the child last). mode:
  // what was played last.
  loadState() {
    const s = (this.player.chess ||= {});
    s.rec ||= {};
    takeBoard(s, s.mode === 'puzzles');
    if (s.race?.onBoard) takeBoard(s.race, true);
    s.keys ||= [];
    this.state = s;
    this.free = chessMode(this.player) === 'free';
    this.allOpen = this.player.settings?.chessMode === 'open';
    if (this.free) {
      this.setKind('free');
      this.opp = OPPONENTS[0];
      this.game = new FreeBoard(s.free);
      if (this.game.outcome()) this.game = new FreeBoard();
      this.last = s.free?.last || null;
      return;
    }
    // (a child who has never won at chess, or never played, is shown the race first)
    this.setKind(s.mode || (s.fen || Object.values(s.rec).some((r) => r.w > 0) ? 'game' : 'race'));
    this.opp = ALL_OPPONENTS.find((o) => o.id === this.slot.opp) || OPPONENTS[0];
    if (this.kind === 'puzzles') this.opp = PUZZLE_OPP;
    this.game = this.savedGame(this.kind);
    this.last = (this.game && this.slot.last) || null;
  }
  // race, game (chess), puzzles or free: its place in the save, and its board
  setKind(kind) {
    this.kind = kind;
    this.slot = kind === 'race' ? (this.state.race ||= {}) : kind === 'puzzles' ? {} : this.state;
    const n = kind === 'race' ? RACE_N : 8;
    if (n === this.n) return;
    this.n = n;
    if (this.boardEl) this.buildSquares();
  }
  // The game of a kind as it was left, or null when there is none, or it is over
  savedGame(kind) {
    try {
      if (kind === 'puzzles') return new Chess(this.puzzleFen());
      const s = this.state, fen = kind === 'race' ? s.race?.fen : s.fen;
      if (!fen) return null;
      const g = kind === 'race' ? new PawnRace(fen) : new Chess(fen);
      return g.outcome(kind === 'race' ? undefined : this.repeats(g)) ? null : g;
    } catch { return null; }
  }
  // Who a game of this kind is on with, once a move has been made in it (chess-start.js: Keep playing)
  started(kind) {
    const slot = kind === 'race' ? this.state.race : kind === 'game' ? this.state : null, g = slot?.fen ? this.savedGame(kind) : null;
    return g && g.full > 1 ? ALL_OPPONENTS.find((o) => o.id === slot.opp) || null : null;
  }
  repeats(g = this.game) { const k = g.key(); return Math.max(1, this.state.keys.filter((x) => x === k).length); }
  save() {
    const s = this.state, g = this.slot;
    if (this.free) s.free = this.game ? { ...this.game.save(), last: this.last } : null;
    else if (this.kind !== 'puzzles') { g.fen = this.game ? this.game.fen() : null; g.opp = this.opp.id; g.last = this.last; keepBoard(g); }
    store.saveSoon();
  }

  // ------------------------------------------------------------ building the screen
  async start() {
    this.loadState();
    this.stage.innerHTML = `<div class="scene chessroom">${chessRoomArt()}<div class="cwrap">
      <div class="cboard"><div class="csqs"></div><div class="cpcs"></div></div>
      <div class="cbar me"><span class="cgoal"></span><span class="ccap"></span><span class="cadv"></span><span class="cmsg"></span>
        <span class="cbtns"><button class="cbtn chint" aria-label="Hint">💡<small>Hint</small><i class="cleft"></i></button><button class="cbtn cundo" aria-label="Take back your move">↩️<small>Undo</small></button><button class="cbtn cnew" aria-label="Play something else">🔄<small>New</small></button></span></div>
    </div><div class="ctalk"><button class="csays"></button></div><div class="cbar opp"><b class="cnm"></b><span class="clvl"></span><span class="ccap"></span></div><div class="fx"></div></div>`;
    const q = (s) => this.stage.querySelector(s);
    this.scene = q('.chessroom');
    this.wrap = q('.cwrap');
    this.boardEl = q('.cboard');
    this.pcsEl = q('.cpcs');
    this.oppBar = q('.cbar.opp');
    this.meBar = q('.cbar.me');
    this.table = new Table(this.scene);
    this.fx = q('.fx');
    this.boardEl.classList.toggle('free', this.free);
    this.scene.classList.toggle('c-free', this.free);
    q('.chint').addEventListener('click', () => this.hint());
    q('.cundo').addEventListener('click', () => this.undo());
    q('.cnew').addEventListener('click', () => this.playElse());
    q('.cgoal').addEventListener('click', () => speak(this.goalLine()));
    this.buildSquares();
    this.bindBoard();
    this.tiles = document.createElement('div');
    this.tiles.className = 'ctiles hidden';
    this.host.appendChild(this.tiles);
    this.fit();
    this.ro = new ResizeObserver(() => { this.fit(); this.sizeTiles(); });
    this.ro.observe(this.stage);
    // the question and its answers come and go (and change size): the board makes room for them
    for (const x of [this.host.querySelector('.qpanel'), this.tiles, this.host.querySelector('.cards'), this.host.querySelector('.spell')]) if (x) this.ro.observe(x);
    this.mo = new MutationObserver(() => this.fit());
    this.mo.observe(this.playEl, { attributes: true, attributeFilter: ['class'] });
    for (const x of [this.tiles, this.host.querySelector('.cards'), this.host.querySelector('.spell')]) if (x) this.mo.observe(x, { attributes: true, attributeFilter: ['class'] });
    if (window.__BA_TEST) window.__BA_TEST.chess = this.testHook();
    this.playEl.classList.add('c-move'); // show the board until the first question
    this.applyBoard();
    this.renderAll();
    if (this.aborted) return; // (new boards wait under the present tree in My World)
    if (!this.game) await this.newGame();
    else if (this.game.turn === BLACK) await this.robotTurn(); // left before the animal moved
    if (!this.aborted) { this.setStatus('answer'); this.table.hush(); }
  }
  buildSquares() {
    const n = this.n, el = this.stage.querySelector('.csqs');
    let h = '';
    for (let row = 0; row < n; row++) {
      for (let f = 0; f < n; f++) {
        h += `<div class="csq ${(row + f + n) % 2 ? 'd' : 'l'}" data-sq="${sqName((n - 1 - row) * 16 + f)}">${f === 0 ? `<i class="crk">${n - row}</i>` : ''}${row === n - 1 ? `<i class="cfl">${'abcdefgh'[f]}</i>` : ''}</div>`;
      }
    }
    el.innerHTML = h;
    this.boardEl.style.setProperty('--n', n);
    this.boardEl.classList.toggle('race', this.kind === 'race'); // (a finish line on the far row)
    this.sqEls = [];
    el.querySelectorAll('.csq').forEach((d, i) => { this.sqEls[(n - 1 - Math.floor(i / n)) * 16 + (i % n)] = d; });
    this.fit();
  }
  // Where everything goes. For the child's move: the animal at the top, across the board, the board in front of it and the bar under that;
  // on a wide screen the animal sits to the left of the board. While a question is up the board stays in view (the educator's review):
  // beside the question on a wide screen, where nothing moves but the question, and between the question and its answers on a tall one,
  // smaller, without its bar. With too little room left (a long passage on a phone) the question covers it (c-cover).
  fit() {
    const r = this.stage.getBoundingClientRect(), W = r.width, H = r.height;
    if (!W || !H || !this.table) return;
    const pe = this.playEl, st = this.stage, sc = this.scene, n = this.n, q = this.host.querySelector('.qpanel');
    const asking = !!pe && !pe.classList.contains('c-move') && !pe.classList.contains('cover-open');
    const wide = matchMedia('(min-aspect-ratio: 5/4) and (min-width: 700px)').matches, two = !wide && W < 560; // (a phone: the bar has two lines)
    // layout positions (offsetTop...), not getBoundingClientRect: the question slides in with a transform, and measuring mid-slide
    // would find no room (summed up the offsetParent chain: the question's wrapper can be its offsetParent, the stage's isn't)
    const at = (e, k) => { let v = 0; for (; e; e = e.offsetParent) v += e[k]; return v; };
    const bar = two ? 94 : H > 900 ? 66 : 56, whole = (x) => Math.floor(x / n) * n, rim = (x) => Math.ceil(x * 0.012) + 3; // (rim: the board's frame, app.css)
    const SEEN = 0.84; // how much of the animal shows above the table's edge
    let bs, top, left = 0, edge, tall, x, talk, plate, cover = false, slim = false, alone = false;
    if (wide) {
      left = q?.offsetWidth ? at(q, 'offsetLeft') + q.offsetWidth - at(st, 'offsetLeft') + 6 : W * 0.4;
      const room = Math.min(W - left - 40, H - bar - 44, 820);
      cover = asking && room < 130;
      bs = Math.max(whole(room), whole(asking && !cover ? 120 : 200));
      top = Math.max(rim(bs) + 2, (H - bs - bar - 8) / 2);
      edge = H * 0.6;
      tall = Math.min(H * 0.52, left * 0.8, (edge - Math.min(96, H * 0.2)) / SEEN);
      x = left / 2;
      alone = asking;
      const head = edge - tall * SEEN * this.table.tall;
      talk = [14, 6, left - 28, head - 14]; // over its head
      plate = [x, edge + H * 0.03];
      sc.style.setProperty('--hx', Math.round((this.table.head - 0.5) * tall * this.table.tall * this.table.wide) + 'px'); // (the tail points at its head)
    } else {
      const calm = () => {
        bs = Math.max(whole(Math.min(W - 44, H - bar - Math.max(96, Math.min(230, H * 0.2)) - 40, 820)), whole(200));
        const f = rim(bs), spare = H - bs - 2 * f - 8 - bar, big = Math.min(W * (two ? 0.6 : 0.54), 340); // spare: what is left above and below the board
        const below = Math.max(8, Math.min((spare - big * SEEN - 30) * 0.45, H * 0.07)), rimTop = spare - below;
        top = rimTop + f;
        edge = rimTop - Math.max(10, bs * 0.03);
        tall = Math.min(big, (edge - 6) / SEEN);
        const half = (tall * this.table.tall * this.table.wide) / 2, ph = two ? 34 : 42;
        x = Math.max(W * 0.29, half + 8);
        plate = [(W - bs) / 2 - f, H - rimTop + 6];
        talk = [x + half + 14, 6, W - (x + half + 14) - 10, rimTop - 6 - ph - 14];
      };
      if (!asking) calm();
      else {
        const a = [this.tiles, this.host.querySelector('.cards'), this.host.querySelector('.spell')].find((e) => e && !e.classList.contains('hidden'));
        const from = at(q, 'offsetTop') + q.offsetHeight - at(st, 'offsetTop');
        // answer tiles have a set height (CSS .ctiles); cards and keys sit at the stage's foot
        const foot = !a ? 0 : a === this.tiles ? Math.max(110, Math.min(240, innerHeight * 0.22)) : at(st, 'offsetTop') + st.offsetHeight - at(a, 'offsetTop');
        const room = H - from - foot;
        bs = Math.min(W - 44, room - 36, 820);
        cover = bs < 130;
        if (cover) calm();
        else {
          slim = true;
          bs = whole(bs);
          top = from + (room - bs) / 2;
          const side = (W - bs) / 2 - rim(bs);
          alone = side < 100; // no room for the animal beside the board
          tall = Math.min(side * 1.15, room * 0.7);
          x = side / 2;
          edge = from + room * 0.72;
        }
      }
    }
    pe?.classList.toggle('c-cover', cover);
    const px = (k, v) => sc.style.setProperty(k, Math.round(v) + 'px');
    for (const [c, on] of Object.entries({ 'c-slim': slim, 'c-wide': wide, 'c-two': two, 'c-big': bar === 66, 'c-asks': asking && !cover, 'c-alone': alone })) sc.classList.toggle(c, on);
    sc.style.padding = `${Math.max(0, Math.round(top))}px 0 0 ${Math.max(0, Math.round(left))}px`;
    px('--gx', x);
    px('--gh', tall);
    px('--tb', H - edge);
    if (talk) { px('--sx', talk[0]); px('--sy', talk[1]); px('--sw', talk[2]); px('--sh', Math.max(40, talk[3])); }
    if (plate) { px('--px', plate[0]); px('--py', plate[1]); }
    this.wrap.style.setProperty('--bs', bs + 'px');
    this.wrap.style.setProperty('--bh', (slim ? 0 : bar) + 'px');
    this.showGoal();
  }
  applyBoard() {
    const b = boardFor(this.state.board, this.player.stars, this.state);
    this.theme = b;
    const st = this.scene.style;
    st.setProperty('--sq-l', b.l);
    st.setProperty('--sq-d', b.d);
    st.setProperty('--frame', b.frame);
    st.setProperty('--bg1', b.bg1);
    st.setProperty('--bg2', b.bg2);
  }
  renderAll() {
    this.pcsEl.innerHTML = '';
    this.pcs.clear();
    if (this.game) {
      for (let sq = 0; sq < 120; sq++) {
        if (sq & 0x88) { sq += 7; continue; }
        const p = this.game.board[sq];
        if (p) this.addPiece(p, sq);
      }
    }
    this.markLast();
    this.markCheck();
    this.updateBars();
  }
  addPiece(p, sq) {
    const el = document.createElement('div');
    el.className = 'cpc';
    el.innerHTML = pieceSVG(p);
    this.place(el, sq);
    this.pcsEl.appendChild(el);
    this.pcs.set(sq, el);
  }
  place(el, sq) { const n = this.n; el.style.left = ((sq & 7) * 100) / n + '%'; el.style.top = ((n - 1 - (sq >> 4)) * 100) / n + '%'; }
  markLast() {
    this.sqEls.forEach((d) => d.classList.remove('last'));
    if (this.game && this.last) for (const sq of this.last) this.sqEls[sq]?.classList.add('last');
  }
  markCheck() {
    this.sqEls.forEach((d) => d.classList.remove('chk'));
    if (this.game?.inCheck()) this.sqEls[this.game.kings[this.game.turn >> 3]]?.classList.add('chk');
  }
  updateBars() {
    const o = this.opp, puzzles = this.kind === 'puzzles', dragon = this.kind === 'game' && !!o.adaptive, lv = this.oppBar.querySelector('.clvl');
    if (this.table.seat(o.id)) this.fit();
    this.oppBar.querySelector('.cnm').textContent = o.name;
    lv.innerHTML = this.free ? '' : puzzles ? `${this.state.puzzle?.solved || 0} solved` : dragon ? `Level ${this.dragonRating()}` : strength(o);
    lv.classList.toggle('num', dragon || puzzles);
    const c = puzzles ? { byWhite: '', byBlack: '' } : this.captured(); // a puzzle starts mid-game: nothing was "caught"
    this.oppBar.querySelector('.ccap').innerHTML = c.byBlack;
    this.meBar.querySelector('.ccap').innerHTML = c.byWhite;
    this.meBar.querySelector('.cadv').textContent = this.free && this.game ? `${16 - this.game.count(BLACK)} of 16` : '';
    this.showGoal();
    this.showHelp();
  }
  // What this game is about, in words, under the board the whole time (a tap says it)
  goalLine() {
    if (this.game?.inCheck() && this.game.turn === WHITE) return CHESS.inCheck;
    return this.free ? GOAL.free(this.opp.name) : { race: GOAL.race, puzzles: CHESS.puzzle }[this.kind] || GOAL.game(this.opp.name);
  }
  showGoal() {
    const el = this.meBar?.querySelector('.cgoal');
    if (!el || !this.opp) return;
    const line = this.goalLine(), check = line === CHESS.inCheck, text = check ? GOAL.check : line === GOAL.race && this.scene.classList.contains('c-two') ? GOAL.raceShort : line;
    if (el.textContent !== text) el.textContent = text;
    el.classList.toggle('red', check);
  }
  // 💡 with how many are left, and ↩️ once there is a move to take back
  showHelp() {
    const h = this.meBar.querySelector('.chint'), left = this.hintsLeft(), puzzle = this.kind === 'puzzles';
    h.querySelector('.cleft').textContent = puzzle ? '' : left;
    h.classList.toggle('none', !left && !this.hinted);
    this.meBar.querySelector('.cundo').classList.toggle('none', puzzle || !this.slot.back);
  }
  // The pieces each side has taken, the strongest first
  captured() {
    if (!this.game) return { byWhite: '', byBlack: '' };
    const count = { [WHITE]: [0, 0, 0, 0, 0, 0, 0], [BLACK]: [0, 0, 0, 0, 0, 0, 0] }, start = START_COUNT[this.kind] || START_COUNT.game;
    for (const p of this.game.board) if (p) count[p & 8][p & 7]++;
    const lost = (side) => [QUEEN, ROOK, BISHOP, KNIGHT, PAWN].map((t) => `<i>${pieceSVG(side | t)}</i>`.repeat(Math.max(0, start[t] - count[side][t]))).join('');
    return { byWhite: lost(BLACK), byBlack: lost(WHITE) };
  }
  setStatus(kind) { // 'yours' (the child's move), 'thinking' (the animal's), 'answer' (a question comes) or ''
    this.status = kind;
    this.meBar.querySelector('.cmsg').textContent = kind === 'yours' ? 'Your move!' : '';
    this.meBar.classList.toggle('turn', kind === 'yours');
    this.oppBar.classList.toggle('turn', kind === 'thinking');
  }
  cover(html) {
    const el = document.createElement('div');
    el.className = 'cover';
    el.innerHTML = html;
    this.scene.appendChild(el);
    return el;
  }

  // ------------------------------------------------------------ answers (tiles over the board)
  ask() { this.playEl.classList.remove('c-move'); this.table.hush(); this.setStatus('answer'); }
  show(item) {
    this.clear();
    this.tiles.classList.toggle('wide', item.layout === 'word');
    this.tiles.innerHTML = '<div class="ct-grid"></div>';
    const grid = this.tiles.firstChild;
    item.options.forEach((o, i) => {
      const b = document.createElement('button');
      b.className = 'ctile';
      b.style.setProperty('--d', i * 0.05 + 's');
      b.innerHTML = `<span class="ct-in">${optionInner(o)}</span>`;
      b.addEventListener('click', () => { if (!b.disabled && !b.classList.contains('wrong')) this.onPick(i); });
      grid.appendChild(b);
      this.els.push(b);
    });
    this.tiles.classList.remove('hidden');
    this.sizeTiles();
    fitLabels(this.tiles);
  }
  sizeTiles() {
    const n = this.els.length;
    if (!n || !this.tiles || this.tiles.classList.contains('hidden')) return;
    const r = this.tiles.getBoundingClientRect();
    const wide = this.tiles.classList.contains('wide');
    const gap = 14, ratio = wide ? 0.46 : 1;
    const W = r.width - 28, H = r.height - 28;
    let best = null;
    for (let cols = n; cols >= 1; cols--) { // biggest tiles; on a tie, full rows (2×2, not 3+1), then a row over a column
      const rows = Math.ceil(n / cols);
      const w = Math.min((W - gap * (cols - 1)) / cols, (H - gap * (rows - 1)) / rows / ratio, wide ? 340 : 210);
      const empty = rows * cols - n;
      if (!best || w > best.w + 0.5 || (Math.abs(w - best.w) <= 0.5 && empty < best.empty)) best = { cols, w, empty };
    }
    const w = Math.max(wide ? 120 : 64, Math.floor(best.w));
    this.tiles.style.setProperty('--cols', best.cols);
    this.tiles.style.setProperty('--tw', w + 'px');
    this.tiles.style.setProperty('--th', Math.round(w * ratio) + 'px');
  }
  markWrong(i) { const el = this.els[i]; if (!el) return; mark(el, 'wrong'); el.disabled = true; }
  reveal(i) { mark(this.els[i], 'reveal'); }
  lock() { this.els.forEach((e) => { e.disabled = true; }); }
  clear() { this.els.forEach((e) => e.remove()); this.els = []; this.tiles?.classList.add('hidden'); }
  progress() {}
  async markRight(i) { mark(this.els[i], 'right'); await this.sleep(380); await this.turn(); }
  async neutral(i) { this.els[i]?.classList.add('picked'); sfx.soft(); await this.sleep(320); await this.turn(); }
  async reward() { await this.turn(); }
  // right on the second try: the answer lights up, and no move (moves are for a first try)
  async gotIt(i) { mark(this.els[i], 'right'); await this.sleep(900); this.clear(); }

  // ------------------------------------------------------------ one turn: the child moves, the animal replies
  async turn() {
    this.lock();
    this.playEl.classList.add('c-move');
    if (!(await this.sleep(300))) return;
    this.clear();
    for (;;) {
      if (this.aborted) return;
      if (!this.game) { await this.newGame(); continue; }
      const r = this.kind === 'puzzles' ? await this.puzzleTurn() : this.game.turn === BLACK ? 'robot' : await this.kidTurn();
      if (!r) return;
      if (r === 'new') { const pick = this.picked; this.picked = null; await this.newGame(pick); continue; }
      if (this.kind === 'puzzles') return;
      if (r === 'robot') { await this.robotTurn(); continue; }
      if (await this.checkEnd()) return;
      await this.robotTurn();
      if (this.aborted) return;
      // time to see the animal's reply, and to hear it out, before the next question covers the board
      await this.until((done) => { Promise.all([wait(750), this.table.said]).then(() => done(true)); setTimeout(() => done(true), 2600); });
      return;
    }
  }
  async kidTurn() {
    this.legal = this.game.legal();
    this.hinted = null;
    this.setStatus('yours');
    this.showHelp();
    this.greet();
    this.boardEl.classList.add('my-turn');
    const r = await this.until((done) => { this.moveDone = done; });
    this.moveDone = null;
    clearTimeout(this.idleT);
    this.boardEl.classList.remove('my-turn');
    this.deselect();
    this.clearHint();
    if (!r || r === 'new') return r;
    this.setStatus('');
    this.table.hush();
    if (this.kind === 'race' || this.kind === 'game') this.remember();
    const took = await this.play(r.m, r.dropped);
    if (this.kind !== 'puzzles') this.minds(took, r.m);
    return 'moved';
  }
  // What the animal says as the child's move begins: hello, or what it notices (chess-talk.js), and to a child new to this, what to do
  greet() {
    const T = this.table, s = this.state, name = this.opp.name, fresh = this.hello, first = !this.saidTurn;
    this.hello = false;
    this.saidTurn = true;
    if (this.kind === 'puzzles') { if (first) T.say(CHESS.puzzle); }
    else if (this.game.inCheck()) T.say(CHESS.inCheck);
    else if (this.free) { if (first) T.say(CHESS.freeTurn); else T.hush(); }
    else if (fresh) {
      const none = this.kind === 'race' ? !raceSummary(s).of : !chessSummary(s).games;
      T.say(none ? (this.kind === 'race' ? TABLE.firstRace : TABLE.firstGame) : this.slot.won === this.opp.id ? TABLE.again : any(TABLE.hello));
    } else if (first) T.say(TABLE.goOn);
    else {
      const catching = this.lesson(), n = !catching && Math.random() < (TALK[this.opp.id] || 0) ? notice(this.game) : null;
      if (catching) {
        this.slot.slant = (this.slot.slant || 0) + 1;
        this.showHint({ m: catching, step: 2 });
        T.say(TABLE.slant);
      } else if (n && !(n.say === this.noticed && Math.random() < 0.7)) {
        T.say(typeof TABLE[n.say] === 'string' ? TABLE[n.say] : any(TABLE[n.say])(n.piece));
        this.noticed = n.say;
      } else { T.hush(); this.noticed = ''; }
    }
    // the first moves ever: after a while, where to tap
    if (!(s.did >= 3) && !s.games && !this.free) {
      this.idleT = setTimeout(() => { if (!this.moveDone || this.sel >= 0) return;
        for (const m of this.legal) this.sqEls[mFrom(m)].classList.add('can');
        this.table.say(TABLE.tap);
      }, 9000);
    }
  }
  // How pawns catch, shown twice at most, when catching one is the best move, and no more once the child has caught one (slant: how often)
  lesson() {
    if (this.kind !== 'race' || this.slot.slant >= 2 || !this.legal.some((m) => mFlags(m) & F_CAP)) return null;
    const m = raceMove(this.game, { depth: 7, ms: 120 });
    return mFlags(m) & F_CAP ? m : null;
  }
  // What it thinks of the child's move
  minds(took, m) {
    if (took && this.kind === 'race') this.slot.slant = 2;
    if (this.game.inCheck()) { this.table.move('oops'); this.table.say(TABLE.yikes); }
    else if (mFlags(m) & F_PROMO) { this.table.move('oops'); this.table.say(TABLE.crowned); }
    else if (took) { this.table.move('oops'); if (took === 'queen' || Math.random() < 0.6) this.table.say(TABLE.lost(took)); }
  }
  dragonRating() { return this.state.dragon?.r ?? DRAGON_START; }

  // ------------------------------------------------------------ help: a hint in two steps, and taking a move back
  hintsLeft() { return this.kind === 'puzzles' ? 1 : Math.max(0, HINTS - (this.slot.hints || 0)); }
  async hint() {
    if (!this.moveDone || this.looking) return;
    sfx.tap();
    if (this.hinted) { this.showHint({ m: this.hinted.m, step: this.kind === 'puzzles' ? 1 : 2 }, true); return; }
    if (!this.hintsLeft()) { this.table.say(TABLE.noHints); return; }
    clearTimeout(this.idleT);
    this.looking = true;
    this.table.hush();
    this.table.think();
    const at = this.game.fen();
    const m = this.kind === 'puzzles' ? PUZZLES[(this.state.puzzle?.i || 0) % PUZZLES.length][1]
      : this.kind === 'race' ? raceMove(this.game, { depth: 9, ms: 250 }) : await this.think({ depth: 3, q: true, ms: 1200, temp: 0, careless: 0 });
    this.looking = false;
    if (m == null || !this.moveDone || this.game.fen() !== at) return; // (moved in the meantime)
    if (this.kind !== 'puzzles') { this.slot.hints = (this.slot.hints || 0) + 1; this.save(); }
    this.showHint({ m, step: 1 }, true);
    this.showHelp();
  }
  // step 1: the piece; 2: where it goes, too
  showHint(h, aloud = false) {
    this.clearHint();
    if (aloud) this.hinted = h;
    const from = mFrom(h.m), to = mTo(h.m), take = !!(mFlags(h.m) & F_CAP);
    if (h.step === 2 && aloud) this.select(from);
    this.sqEls[from]?.classList.add('hint');
    if (h.step === 2) this.sqEls[to]?.classList.add('hint');
    if (aloud) this.table.say(this.kind === 'puzzles' ? TABLE.solves : h.step === 1 ? TABLE.tryThis : take ? TABLE.catchIt : TABLE.here);
  }
  clearHint() { this.sqEls.forEach((d) => d.classList.remove('hint', 'can')); }
  // the board before the child's move, for ↩️: the last few, as text (fen@from-to|...)
  remember() {
    const g = this.slot;
    g.back = [...(g.back || '').split('|').filter(Boolean), `${this.game.fen()}@${(this.last || []).join('-')}`].slice(-8).join('|');
    this.state.did = (this.state.did || 0) + 1;
  }
  undo() {
    const g = this.slot, list = (g.back || '').split('|').filter(Boolean);
    if (!this.moveDone || !list.length || this.kind === 'puzzles') return;
    const [fen, last] = list.pop().split('@');
    sfx.whoosh();
    clearTimeout(this.idleT);
    this.game = this.kind === 'race' ? new PawnRace(fen) : new Chess(fen);
    this.last = last ? last.split('-').map(Number) : null;
    g.back = list.join('|');
    g.undos = (g.undos || 0) + 1;
    if (this.kind === 'game') { this.state.keys = this.state.keys.slice(0, -2); if (!this.state.keys.length) this.state.keys = [this.game.key()]; }
    this.deselect();
    this.hinted = null;
    this.clearHint();
    this.save();
    this.renderAll();
    this.pcsEl.classList.remove('rewind');
    void this.pcsEl.offsetWidth;
    this.pcsEl.classList.add('rewind');
    this.legal = this.game.legal();
    this.table.say(TABLE.back);
  }

  // ------------------------------------------------------------ puzzles: find the checkmate (two tries); Owl shows them
  puzzleFen() { const P = (this.state.puzzle ||= { i: 0, solved: 0 }); return PUZZLES[P.i % PUZZLES.length][0]; }
  async puzzleTurn() {
    const s = this.state, P = (s.puzzle ||= { i: 0, solved: 0 }), T = this.table;
    const [fen, sol] = PUZZLES[P.i % PUZZLES.length];
    const reset = () => { this.game = new Chess(fen); this.last = null; this.renderAll(); };
    if (this.game.fen() !== fen) reset();
    this.saidTurn = false;
    let solved = false;
    for (let tries = 0; tries < 2 && !solved; tries++) {
      const r = await this.kidTurn();
      if (!r || r === 'new') return r;
      if (this.game.outcome()?.result === 'checkmate') {
        solved = true;
        P.solved++;
        sfx.win();
        const rr = this.fx.getBoundingClientRect();
        burst(this.fx, rr.width / 2, rr.height * 0.4, { n: 30, spread: 200 });
        T.move('hop');
        T.say(CHESS.puzzleSolved);
        this.award(badgesFor(s, { puzzles: P.solved }));
        this.updateBars();
      } else {
        sfx.bad();
        T.say(tries ? CHESS.puzzleShow : CHESS.puzzleAgain);
        if (!(await this.sleep(1300))) return null;
        reset();
        if (tries) { if (!(await this.sleep(500))) return null; await this.play(sol); }
      }
    }
    P.i++;
    this.save();
    if (!(await this.sleep(1700))) return null;
    this.game = new Chess(this.puzzleFen()); // the next one, ready for the next right answer
    this.last = null;
    T.hush();
    this.renderAll();
    return 'moved';
  }

  // ------------------------------------------------------------ badges
  // quiet: the card that comes next lists them
  award(ids, quiet = false) {
    if (!ids?.length) return;
    const s = this.state;
    s.badges ||= {};
    for (const id of ids) s.badges[id] = Date.now();
    (this.newBadges ||= []).push(...ids);
    store.saveSoon();
    if (quiet) return;
    const b = BADGES.find((x) => x.id === ids[ids.length - 1]);
    this.toast(`🏅 New badge: ${b.icon} ${b.name}!`);
    sfx.star();
  }
  toast(text) {
    let t = this.scene.querySelector('.ctoast');
    if (!t) { t = document.createElement('div'); t.className = 'ctoast'; this.scene.appendChild(t); }
    t.textContent = text;
    t.classList.remove('show');
    void t.offsetWidth;
    t.classList.add('show');
    clearTimeout(this.toastT);
    this.toastT = setTimeout(() => t.classList.remove('show'), 2600);
  }
  // Ask the engine for the animal's move (in the worker when there is one).
  think(params) {
    const fen = this.game.fen(), seen = this.state.keys.slice();
    const local = () => chooseMove(new Chess(fen), params, { seen: new Set(seen) });
    const w = engineWorker();
    if (!w) return Promise.resolve(local());
    return new Promise((resolve) => {
      const id = ++seq;
      const timer = setTimeout(() => finish(null), (params.ms || 1000) + 8000);
      const finish = (m) => { clearTimeout(timer); waiting.delete(id); resolve(m == null ? local() : m); };
      waiting.set(id, finish);
      w.postMessage({ id, fen, params, seen });
    });
  }
  async robotTurn() {
    const T = this.table, race = this.kind === 'race';
    this.setStatus('thinking');
    if (!(await this.sleep(this.free || race ? 300 : 380))) return;
    if (!this.free) T.think();
    await frame();
    const t0 = performance.now();
    const m = this.free ? this.game.animalMove() : race ? raceMove(this.game, racePlayer(this.opp, this.slot.level))
      : await this.until((done) => this.think(playerFor(this.opp, this.opp.adaptive ? this.dragonRating() : this.opp.rating)).then(done));
    const left = (this.free ? 250 : 550) - (performance.now() - t0);
    if (left > 0 && !(await this.sleep(left))) return;
    if (this.aborted) return;
    if (m == null) { if (this.free) { this.game.pass(); this.save(); this.setStatus('answer'); } return; }
    if (!T.text) T.hush(); // (the three dots)
    if (!this.free) T.move('nod');
    const took = await this.play(m);
    if (await this.checkEnd()) return;
    if (this.game.inCheck()) { sfx.check(); T.move('hop'); T.say(CHESS.check); }
    else if (took) { T.move('hop'); if (took === 'queen' || Math.random() < 0.5) T.say(TABLE.got(took)); }
    this.setStatus('answer');
  }
  // Move a piece on the board (with captures, castling, en passant and promotion) and save. Gives the name of the piece it took, if any.
  async play(m, dropped = false) {
    const g = this.game, from = mFrom(m), to = mTo(m), fl = mFlags(m);
    const mover = g.board[from];
    if (this.kind === 'game' && !(mover & 8)) this.award(badgesFor(this.state, { castle: !!(fl & (F_CASTLE_K | F_CASTLE_Q)), promote: !!(fl & F_PROMO), ep: !!(fl & F_EP) }));
    const capSq = fl & F_EP ? to + (mover & 8 ? 16 : -16) : fl & F_CAP ? to : -1;
    const el = this.pcs.get(from), took = capSq >= 0 ? nameOfPiece(g.board[capSq]) : '';
    g.make(m);
    if (capSq >= 0) {
      const v = this.pcs.get(capSq);
      this.pcs.delete(capSq);
      if (v) { v.classList.add('taken'); setTimeout(() => v.remove(), 420); }
    }
    this.pcs.delete(from);
    if (el) {
      this.pcs.set(to, el);
      el.classList.remove('dragging');
      if (dropped) { el.style.transition = 'none'; el.style.transform = ''; this.place(el, to); void el.offsetWidth; el.style.transition = ''; }
      else { el.style.transform = ''; this.place(el, to); }
      el.classList.add('moving');
      setTimeout(() => el.classList.remove('moving'), 380);
      if (fl & F_PROMO) setTimeout(() => { el.innerHTML = pieceSVG(g.board[to]); }, dropped ? 0 : 260);
    }
    if (fl & (F_CASTLE_K | F_CASTLE_Q)) {
      const rf = fl & F_CASTLE_K ? from + 3 : from - 4, rt = fl & F_CASTLE_K ? from + 1 : from - 1;
      const rook = this.pcs.get(rf);
      if (rook) { this.pcs.delete(rf); this.pcs.set(rt, rook); this.place(rook, rt); }
    }
    if (capSq >= 0) {
      sfx.capture();
      if (!(mover & 8)) { // the child caught something: sparkles
        const c = centerIn(this.sqEls[capSq], this.fx);
        setTimeout(() => burst(this.fx, c.x, c.y, { n: 12, chars: ['✨', '⭐'], spread: 70 }), dropped ? 0 : 250);
      }
    } else sfx.move();
    this.last = [from, to];
    if (this.kind === 'game') {
      const s = this.state;
      if ((mover & 7) === PAWN || capSq >= 0) s.keys = [];
      s.keys.push(g.key());
    }
    this.save();
    this.markLast();
    this.markCheck();
    this.updateBars();
    await this.sleep(dropped ? 160 : 380);
    return took;
  }
  async checkEnd() {
    const race = this.kind === 'race', s = this.state, g = this.slot, out = this.game.outcome(this.kind === 'game' ? this.repeats() : undefined);
    if (!out) return false;
    const kind = this.free ? 'caught' : out.winner === WHITE ? 'win' : out.winner === BLACK ? 'loss' : 'draw', won = kind === 'win';
    let unlocked = null, dragon = null;
    if (this.free) s.freeGames = (s.freeGames || 0) + 1;
    else {
      const i = OPPONENTS.findIndex((o) => o.id === this.opp.id), next = i >= 0 ? OPPONENTS[i + 1] : null;
      const was = !next || this.allOpen || isOpenIn(this.kind, s, i + 1);
      const rec = ((g.rec ||= {})[this.opp.id] ||= { w: 0, l: 0, d: 0 });
      rec[kind[0]]++;
      g.won = won ? this.opp.id : '';
      if (!was && isOpenIn(this.kind, s, i + 1)) unlocked = next;
      if (this.opp.adaptive && race) g.level = raceLevelAfter(g.level, won); // Dragon keeps pace: up after a win, down after a loss
      else if (this.opp.adaptive) {
        const before = this.dragonRating(), helped = won && (g.hints || 0) + (g.undos || 0) >= 3; // (won with a lot of help: it stays as it is)
        if (!helped) s.dragon = dragonAfter(s.dragon, won ? 1 : kind === 'loss' ? 0 : 0.5);
        dragon = { before, after: this.dragonRating(), helped };
      }
      s.games = (s.games || 0) + 1;
      if (!race) s.keys = [];
    }
    if (race && won) this.award(badgesFor(s, { race: true }), true);
    else if (won || kind === 'caught') {
      const last = !this.free && this.last ? this.game.board[this.last[1]] & 7 : 0;
      const moves = this.free ? 99 : +this.game.fen().split(' ')[5] || 0;
      this.award(badgesFor(s, { kind, opp: this.opp.id, mateBy: { [KNIGHT]: 'knight', [PAWN]: 'pawn' }[last] || '', moves, dragonBefore: dragon?.before ?? 0 }), true);
    }
    if (race && out.result === 'across') { // the pawn that made it across
      this.pcs.get(this.last?.[1])?.classList.add('across');
      if (won) sfx.star();
      this.table.move(won ? 'oops' : 'hop');
      await this.sleep(1000);
    }
    this.game = null;
    this.last = null;
    g.back = '';
    this.save();
    store.save();
    this.setStatus('');
    this.showGoal(); // (no "Save your king!" once it is over)
    this.table.hush();
    if (this.aborted) return true;
    await this.showResult(kind, out.result, unlocked, dragon);
    if (this.aborted) return true;
    await this.newGame();
    return true;
  }
  async showResult(kind, how, unlocked, dragon) {
    const o = this.opp, won = kind === 'win' || kind === 'caught';
    const [big, title, line] = this.kind === 'race' ? raceResult(won, how, o) : chessResult(kind, how, o);
    let extra = unlocked ? `<div class="cr-unlock"><span>${friendSVG(unlocked.id)}</span><b>You unlocked ${esc(unlocked.name)}!</b></div>` : '';
    const sayMore = [unlocked ? CHESS.unlocked(unlocked.name) : null];
    if (dragon) {
      const up = dragon.after > dragon.before, down = dragon.after < dragon.before;
      const note = up ? 'It will play stronger next time!' : down ? 'It will go a little easier next time.' : dragon.helped ? 'You had some help, so it stays the same.' : 'It stays the same.';
      extra += `<div class="cr-rating"><span>${o.emoji}</span><span>Dragon's level <b>${dragon.before}</b> ${up || down ? `→ <b class="${up ? 'up' : 'down'}">${dragon.after}</b>` : ''}</span><small>${note}</small></div>`;
      sayMore.push(up || down ? CHESS.dragon(dragon.after, note) : CHESS.dragonSame(dragon.helped));
    }
    const fresh = (this.newBadges || []).splice(0);
    if (fresh.length) {
      extra += `<div class="cr-badges"><b>New badge${fresh.length > 1 ? 's' : ''}:</b>${fresh.map((id) => { const b = BADGES.find((x) => x.id === id); return `<span><i>${b.icon}</i>${esc(b.name)}</span>`; }).join('')}</div>`;
      sayMore.push(CHESS.badge);
    }
    const cover = this.cover(`<div class="cpanel cres ${kind}"><div class="cr-big">${kind === 'loss' ? friendSVG(o.id) : big}</div><h2>${esc(title)}</h2><p>${esc(line)}</p>${extra}<button class="btn primary big cgo">New game ▶</button></div>`);
    if (won) {
      sfx.win();
      const r = this.fx.getBoundingClientRect();
      burst(this.fx, r.width / 2, r.height * 0.4, { n: 36, spread: 240 });
    } else sfx.soft();
    speakParts([`${title}! ${line}`, ...sayMore]);
    await tapThrough(this, cover, '.cgo'); // the button, or a tap anywhere on the card (v40)
    cover.remove();
  }
  // pick: from the start card (chess-start.js), if it was asked already
  async newGame(pick = null) {
    this.setStatus('');
    this.table.hush();
    if (this.free) { this.game = new FreeBoard(); this.last = null; }
    else {
      pick ||= await startCard(this);
      if (!pick) return;
      this.state.mode = pick.kind;
      this.setKind(pick.kind);
      const g = this.slot, id = pick.resume ? g.opp : pick.id;
      this.opp = this.kind === 'puzzles' ? PUZZLE_OPP : ALL_OPPONENTS.find((o) => o.id === id) || OPPONENTS[0];
      this.game = pick.resume || this.kind === 'puzzles' ? this.savedGame(this.kind) : null;
      this.last = (this.game && g.last) || null;
      if (!this.game) { // a new one
        this.game = this.kind === 'race' ? new PawnRace() : new Chess(START_FEN);
        Object.assign(g, { back: '', hints: 0, undos: 0 });
        if (this.kind === 'game') this.state.keys = [this.game.key()];
        this.hello = true;
      }
    }
    this.saidTurn = false;
    this.noticed = '';
    this.save();
    this.renderAll();
    this.fit();
  }
  // 🔄: something else, or someone else. What is on stays as it is until another game of its kind begins.
  async playElse() {
    if (!this.moveDone) return;
    clearTimeout(this.idleT);
    let pick = null;
    if (this.free) {
      speak(CHESS.newBoard); // said, with pictures on the buttons (v40)
      if (!(await confirmBox(CHESS.newBoard, { ok: '🔄 New game', cancel: '▶ Keep playing' }))) return;
    } else {
      pick = await startCard(this, { stay: true });
      if (!pick || pick === 'stay' || (pick.resume && pick.kind === this.kind)) return;
    }
    if (!this.moveDone) return;
    const done = this.moveDone;
    this.moveDone = null;
    this.picked = pick;
    done('new');
  }
  pickPromotion() {
    const cover = this.cover(`<div class="cpanel cpromo"><h2>Your pawn made it! Pick a piece:</h2><div class="cpr-row">${[QUEEN, ROOK, BISHOP, KNIGHT].map((t) => `<button class="cpr" data-t="${t}">${pieceSVG(WHITE | t)}</button>`).join('')}</div></div>`);
    speak(CHESS.promote);
    return this.until((done) => cover.addEventListener('click', (e) => { const b = e.target.closest('.cpr'); if (b) done(+b.dataset.t); }))
      .then((v) => { cover.remove(); return v; });
  }

  // ------------------------------------------------------------ touching the board: tap-tap or drag
  bindBoard() {
    const b = this.boardEl;
    b.addEventListener('pointerdown', (e) => this.onDown(e));
    b.addEventListener('pointermove', (e) => this.onMove(e));
    b.addEventListener('pointerup', (e) => this.onUp(e));
    b.addEventListener('pointercancel', (e) => this.onUp(e, true));
  }
  sqAt(x, y) {
    const r = this.boardEl.getBoundingClientRect();
    const n = this.n, f = Math.floor(((x - r.left) / r.width) * n), row = Math.floor(((y - r.top) / r.height) * n);
    return f < 0 || f >= n || row < 0 || row >= n ? -1 : (n - 1 - row) * 16 + f;
  }
  onDown(e) {
    if (!this.moveDone || e.button > 0) return;
    const sq = this.sqAt(e.clientX, e.clientY);
    if (sq < 0) return;
    if (this.sel >= 0 && this.targets.has(sq)) { this.tryMove(sq); return; }
    const p = this.game.board[sq];
    if (p && !(p & 8)) {
      if (this.sel !== sq) this.select(sq);
      this.drag = { sq, x: e.clientX, y: e.clientY, id: e.pointerId, moved: false };
      try { this.boardEl.setPointerCapture(e.pointerId); } catch { /* not needed */ }
      return;
    }
    this.deselect();
  }
  onMove(e) {
    const d = this.drag;
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 8) return;
    d.moved = true;
    const el = this.pcs.get(d.sq);
    if (!el) return;
    el.classList.add('dragging');
    el.style.transform = `translate(${dx}px, ${dy}px) scale(1.15)`;
  }
  onUp(e, cancelled = false) {
    const d = this.drag;
    if (!d || e.pointerId !== d.id) return;
    this.drag = null;
    if (!d.moved) return;
    const sq = cancelled ? -1 : this.sqAt(e.clientX, e.clientY);
    if (sq >= 0 && this.targets.has(sq)) { this.tryMove(sq, true); return; }
    const el = this.pcs.get(d.sq);
    if (el) { el.classList.remove('dragging'); el.style.transform = ''; }
  }
  select(sq) {
    this.deselect();
    this.sqEls.forEach((d) => d.classList.remove('can'));
    this.sel = sq;
    this.sqEls[sq].classList.add('sel');
    for (const m of this.legal) {
      if (mFrom(m) !== sq) continue;
      const to = mTo(m);
      if (!this.targets.has(to)) this.targets.set(to, []);
      this.targets.get(to).push(m);
      this.sqEls[to].classList.add(mFlags(m) & F_CAP ? 'tcap' : 'tgt');
    }
    sfx.tap();
  }
  deselect() {
    if (this.sel >= 0) this.sqEls[this.sel].classList.remove('sel');
    for (const to of this.targets.keys()) this.sqEls[to].classList.remove('tgt', 'tcap');
    this.targets.clear();
    this.sel = -1;
  }
  async tryMove(to, dropped = false) {
    const moves = this.targets.get(to);
    const done = this.moveDone;
    if (!moves || !done) return;
    this.moveDone = null; // ignore extra taps while this move happens
    let m = moves[0];
    if (moves.length > 1) {
      const el = this.pcs.get(this.sel);
      if (el) { el.classList.remove('dragging'); el.style.transform = ''; }
      dropped = false;
      const t = await this.pickPromotion();
      if (!t) return;
      m = moves.find((x) => mPromo(x) === t) || moves[0];
    }
    done({ m, dropped });
  }

  // ------------------------------------------------------------ end of round / leaving
  async finish() {
    this.lock();
    this.playEl.classList.add('c-move');
    this.setStatus('');
    if (this.game && this.kind !== 'puzzles' && (this.free || this.started(this.kind))) this.table.say(TABLE.later);
    await this.until((done) => { Promise.all([wait(1200), this.table.said]).then(() => done(true)); setTimeout(() => done(true), 2800); });
    this.clear();
  }
  destroy() {
    this.abort();
    clearTimeout(this.idleT);
    this.ro?.disconnect();
    this.mo?.disconnect();
    this.tiles?.remove();
    this.playEl?.classList.remove('c-move', 'c-cover');
    this.stage.innerHTML = '';
    if (window.__BA_TEST?.chess) delete window.__BA_TEST.chess;
  }
  testHook() {
    return {
      mode: () => (this.free ? 'free' : 'real'),
      kind: () => this.kind,
      engine: () => (worker && workerOk ? 'worker' : 'main thread'),
      phase: () => (this.moveDone ? 'move' : this.status),
      moves: () => (this.moveDone ? this.legal.map((m) => [sqName(mFrom(m)), sqName(mTo(m)), mFlags(m)]) : []),
      fen: () => this.game?.fen() || null,
      says: () => this.table.text,
      puzzle: () => (this.kind === 'puzzles' ? { ...(this.state.puzzle || {}), sol: PUZZLES[(this.state.puzzle?.i || 0) % PUZZLES.length][1] } : null),
      badges: () => Object.keys(this.state.badges || {}),
    };
  }
}
