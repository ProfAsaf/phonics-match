// The Chess game. Real chess against a computer animal for most children; free play for the
// youngest (any piece anywhere, nothing to lose, catch all the animal's pieces). Each right
// answer on the first try earns one move (during a level check, every answer does), then the
// animal moves. The
// game is saved on the player, so it carries on from round to round.
// Unlocks (chess-rewards.js): beating an animal opens the next one; stars open new boards.
import {
  Chess, FreeBoard, chooseMove, playerFor, OPPONENTS, GUESTS, ALL_OPPONENTS, START_FEN, WHITE, BLACK, PAWN, KNIGHT, BISHOP, ROOK, QUEEN,
  F_CAP, F_EP, F_CASTLE_K, F_CASTLE_Q, F_PROMO, mFrom, mTo, mFlags, mPromo, sqName,
} from './chess.js';
import { BOARDS, BADGES, badgesFor, isUnlocked, boardsOpen, boardFor, DRAGON_START, dragonAfter } from './chess-rewards.js';
import { PUZZLES } from './chess-puzzles.js';
import { isOpen } from './milestones.js';

const PUZZLE_OPP = { id: 'puzzles', name: 'Puzzles', emoji: '🧩', level: 0, blurb: 'Find checkmate in one move' };
import { pieceSVG } from './chess-pieces.js';
import { chessRoomArt } from './art.js';
import { sfx } from './sfx.js';
import { speak, speakParts } from './speech.js';
import { CHESS, chessResult, TEAM } from './lines.js';
import { store } from './store.js';
import { optionInner, burst, centerIn, fitLabels, esc, confirmBox } from './ui.js';

const VALUE = [0, 1, 3, 3, 5, 9, 0];
const START_COUNT = [0, 8, 2, 2, 2, 1, 1];
const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
const swatch = (b) => `--l:${b.l};--d:${b.d};--f:${b.frame}`;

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

  // ------------------------------------------------------------ saved game
  loadState() {
    const s = (this.player.chess ||= {});
    s.rec ||= {};
    s.keys ||= [];
    this.state = s;
    this.free = chessMode(this.player) === 'free';
    this.allOpen = this.player.settings?.chessMode === 'open';
    this.game = null;
    if (this.free) {
      this.opp = OPPONENTS[0];
      this.game = new FreeBoard(s.free);
      if (this.game.outcome()) this.game = new FreeBoard();
      this.last = s.free?.last || null;
    } else {
      this.opp = ALL_OPPONENTS.find((o) => o.id === s.opp) || OPPONENTS[0];
      this.puzzleMode = s.mode === 'puzzles';
      if (this.puzzleMode) { this.opp = PUZZLE_OPP; s.fen = this.puzzleFen(); }
      if (s.fen) { try { this.game = new Chess(s.fen); } catch { this.game = null; } }
      if (this.game && this.game.outcome(this.repeats())) this.game = null;
      if (!this.game) s.fen = null;
      this.last = s.last || null;
    }
  }
  repeats() { const k = this.game.key(); return Math.max(1, this.state.keys.filter((x) => x === k).length); }
  save() {
    const s = this.state;
    if (this.free) s.free = this.game ? { ...this.game.save(), last: this.last } : null;
    else { s.fen = this.game ? this.game.fen() : null; if (!this.puzzleMode) s.opp = this.opp.id; s.last = this.last; }
    store.saveSoon();
  }

  // ------------------------------------------------------------ building the screen
  async start() {
    this.loadState();
    this.stage.innerHTML = `<div class="scene chessroom">${chessRoomArt()}<div class="cwrap">
      <div class="cbar opp"><span class="cav"></span><b class="cnm"></b><span class="clvl"></span><span class="ccap"></span><span class="cmsg"></span></div>
      <div class="cboard"><div class="csqs"></div><div class="cpcs"></div><div class="cflash hidden"></div></div>
      <div class="cbar me"><span class="cav"></span><b class="cnm"></b><span class="ccap"></span><span class="cadv"></span><span class="cmsg"></span><button class="cnew" aria-label="Start a new game">🏳️</button></div>
    </div><div class="fx"></div></div>`;
    const q = (s) => this.stage.querySelector(s);
    this.scene = q('.chessroom');
    this.wrap = q('.cwrap');
    this.boardEl = q('.cboard');
    this.pcsEl = q('.cpcs');
    this.oppBar = q('.cbar.opp');
    this.meBar = q('.cbar.me');
    this.flashEl = q('.cflash');
    this.fx = q('.fx');
    this.boardEl.classList.toggle('free', this.free);
    q('.cnew').addEventListener('click', () => this.askNewGame());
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
    if (this.aborted) return; // (new boards are shown in the home screen's gift box)
    if (!this.game) await this.newGame();
    else if (this.game.turn === BLACK) await this.robotTurn(); // left before the animal moved
    if (!this.aborted) this.setStatus('answer');
  }
  buildSquares() {
    let h = '';
    for (let row = 0; row < 8; row++) {
      for (let f = 0; f < 8; f++) {
        const sq = (7 - row) * 16 + f;
        h += `<div class="csq ${(row + f) % 2 ? 'd' : 'l'}" data-sq="${sqName(sq)}">${f === 0 ? `<i class="crk">${8 - row}</i>` : ''}${row === 7 ? `<i class="cfl">${'abcdefgh'[f]}</i>` : ''}</div>`;
      }
    }
    const el = this.stage.querySelector('.csqs');
    el.innerHTML = h;
    this.sqEls = [];
    el.querySelectorAll('.csq').forEach((d, i) => { this.sqEls[(7 - (i >> 3)) * 16 + (i & 7)] = d; });
  }
  // The board stays in view while a question is up (the educator's review: the game's world in view):
  // it shrinks into the room the question and its answers leave, beside them on a wide screen and
  // between them on a tall one, and grows back for the move. With too little room left (a long
  // passage on a phone), the question covers it as before (c-cover).
  fit() {
    const r = this.stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const bar = r.width < 500 ? 40 : 48;
    const room = (w, h) => Math.min(w - 44, h - 2 * bar - 52, 820); // room for the frame and the two bars
    const pe = this.playEl;
    const asking = !!pe && !pe.classList.contains('c-move') && !pe.classList.contains('cover-open');
    let top = 0, bottom = 0, left = 0;
    if (asking) {
      // layout positions (offsetTop...), not getBoundingClientRect: the question slides in with a
      // transform, and measuring mid-slide would find no room
      // (summed up the offsetParent chain: the question's wrapper can be its offsetParent, the stage's isn't)
      const q = this.host.querySelector('.qpanel'), st = this.stage;
      const at = (e, k) => { let v = 0; for (; e; e = e.offsetParent) v += e[k]; return v; };
      if (matchMedia('(min-aspect-ratio: 5/4) and (min-width: 700px)').matches) left = at(q, 'offsetLeft') + q.offsetWidth - at(st, 'offsetLeft') + 6; // question and answers on the left
      else {
        const a = [this.tiles, this.host.querySelector('.cards'), this.host.querySelector('.spell')].find((x) => x && !x.classList.contains('hidden'));
        top = at(q, 'offsetTop') + q.offsetHeight - at(st, 'offsetTop');
        // answer tiles have a set height (CSS .ctiles); cards and keys sit at the stage's foot
        bottom = !a ? 0 : a === this.tiles ? Math.max(110, Math.min(240, innerHeight * 0.22)) : at(st, 'offsetTop') + st.offsetHeight - at(a, 'offsetTop');
      }
    }
    let avail = room(r.width - left, r.height - top - bottom), slim = false;
    if (asking && !left && avail < 200) { // a phone: the two name bars step aside during the question, for a bigger board
      const s = Math.min(r.width - 44, r.height - top - bottom - 36, 820);
      if (s > avail) { slim = true; avail = s; }
    }
    const cover = asking && avail < 130;
    if (!asking || cover) { slim = false; top = bottom = left = 0; avail = room(r.width, r.height); }
    pe?.classList.toggle('c-cover', cover);
    this.scene.classList.toggle('c-slim', slim);
    this.scene.style.padding = `${Math.max(0, top)}px 0 ${Math.max(0, bottom)}px ${Math.max(0, left)}px`;
    this.scene.style.setProperty('--cl', Math.max(0, left) + 'px'); // the room's lamp follows the board (app.css)
    this.wrap.style.setProperty('--bs', Math.max(asking && !cover ? 120 : 200, Math.floor(avail / 8) * 8) + 'px');
    this.wrap.style.setProperty('--bh', (slim ? 0 : bar) + 'px');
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
  // Stars from right answers open new boards: show off the newest one and switch to it.
  async newBoards() {
    const s = this.state, open = boardsOpen(this.player.stars, this.state);
    const seen = (s.boardsSeen ||= ['wood']);
    const fresh = open.filter((b) => !seen.includes(b.id));
    if (!fresh.length) return;
    const b = fresh[fresh.length - 1];
    s.boardsSeen = open.map((x) => x.id);
    s.board = b.id;
    this.applyBoard();
    this.save();
    const cover = this.cover(`<div class="cpanel cnewboard"><div class="cnb-sw" style="${swatch(b)}"></div><h2>New board unlocked!</h2><p>${b.emoji} ${esc(b.name)}, for earning ${b.stars} stars</p><button class="btn primary big cboard-ok">Play on it ▶</button></div>`);
    sfx.star();
    speak(CHESS.boardUnlocked(b.name));
    await this.until((done) => cover.querySelector('.cboard-ok').addEventListener('click', () => { sfx.tap(); done(true); }, { once: true }));
    cover.remove();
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
  place(el, sq) { el.style.left = (sq & 7) * 12.5 + '%'; el.style.top = (7 - (sq >> 4)) * 12.5 + '%'; }
  markLast() {
    this.sqEls.forEach((d) => d.classList.remove('last'));
    if (this.game && this.last) for (const sq of this.last) this.sqEls[sq]?.classList.add('last');
  }
  markCheck() {
    this.sqEls.forEach((d) => d.classList.remove('chk'));
    if (this.game && this.game.inCheck()) this.sqEls[this.game.kings[this.game.turn >> 3]]?.classList.add('chk');
  }
  updateBars() {
    const set = (bar, sel, v, html = false) => { const e = bar.querySelector(sel); if (html) e.innerHTML = v; else e.textContent = v; };
    set(this.oppBar, '.cav', this.opp.emoji);
    set(this.oppBar, '.cnm', this.opp.name);
    set(this.oppBar, '.clvl', this.free ? '' : this.puzzleMode ? `${this.state.puzzle?.solved || 0} solved` : this.opp.adaptive ? String(this.dragonRating()) : '★'.repeat(this.opp.level));
    this.oppBar.querySelector('.clvl').classList.toggle('num', !this.free && !!this.opp.adaptive);
    set(this.meBar, '.cav', this.player.avatar || '🙂');
    set(this.meBar, '.cnm', this.player.name);
    const c = this.puzzleMode ? { byWhite: '', byBlack: '', adv: 0 } : this.captured(); // a puzzle starts mid-game: nothing was "caught"
    set(this.oppBar, '.ccap', c.byBlack, true);
    set(this.meBar, '.ccap', c.byWhite, true);
    set(this.meBar, '.cadv', this.free ? (this.game ? `${16 - this.game.count(BLACK)}/16` : '') : c.adv > 0 ? `+${c.adv}` : '');
  }
  // Pieces each side has taken, and how far ahead the child is in points.
  captured() {
    if (!this.game) return { byWhite: '', byBlack: '', adv: 0 };
    const count = { [WHITE]: [0, 0, 0, 0, 0, 0, 0], [BLACK]: [0, 0, 0, 0, 0, 0, 0] };
    for (let sq = 0; sq < 120; sq++) {
      if (sq & 0x88) { sq += 7; continue; }
      const p = this.game.board[sq];
      if (p) count[p & 8][p & 7]++;
    }
    const lost = (side) => [QUEEN, ROOK, BISHOP, KNIGHT, PAWN].map((t) => pieceSVG(side | t).repeat(Math.max(0, START_COUNT[t] - count[side][t]))).join('');
    const mat = (side) => [PAWN, KNIGHT, BISHOP, ROOK, QUEEN].reduce((a, t) => a + count[side][t] * VALUE[t], 0);
    return { byWhite: lost(BLACK), byBlack: lost(WHITE), adv: mat(WHITE) - mat(BLACK) };
  }
  setStatus(kind) {
    this.status = kind;
    const me = this.meBar.querySelector('.cmsg'), op = this.oppBar.querySelector('.cmsg');
    me.className = op.className = 'cmsg';
    me.textContent = op.textContent = '';
    this.meBar.classList.toggle('turn', kind === 'yours' || kind === 'incheck');
    this.oppBar.classList.toggle('turn', kind === 'thinking');
    if (kind === 'yours') me.textContent = this.puzzleMode ? 'Mate in one!' : 'Your move!';
    else if (kind === 'incheck') { me.textContent = 'Check!'; me.classList.add('red'); }
    else if (kind === 'thinking') op.textContent = this.free ? 'hopping…' : 'thinking…';
  }
  flash(text) { this.flashEl.textContent = text; this.flashEl.classList.toggle('hidden', !text); }
  cover(html) {
    const el = document.createElement('div');
    el.className = 'cover';
    el.innerHTML = html;
    this.scene.appendChild(el);
    return el;
  }

  // ------------------------------------------------------------ answers (tiles over the board)
  ask() { this.playEl.classList.remove('c-move'); this.flash(''); this.setStatus('answer'); }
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
  markWrong(i) { const el = this.els[i]; if (!el) return; el.classList.add('wrong'); el.disabled = true; }
  reveal(i) { this.els[i]?.classList.add('reveal'); }
  lock() { this.els.forEach((e) => { e.disabled = true; }); }
  clear() { this.els.forEach((e) => e.remove()); this.els = []; this.tiles?.classList.add('hidden'); }
  progress() {}
  async markRight(i) { this.els[i]?.classList.add('right'); await this.sleep(380); await this.turn(); }
  async neutral(i) { this.els[i]?.classList.add('picked'); sfx.soft(); await this.sleep(320); await this.turn(); }
  async reward() { await this.turn(); }
  // right on the second try: the answer lights up, and no move (moves are for a first try)
  async gotIt(i) { this.els[i]?.classList.add('right'); await this.sleep(900); this.clear(); }

  // ------------------------------------------------------------ one turn: the child moves, the animal replies
  async turn() {
    this.lock();
    this.playEl.classList.add('c-move');
    if (!(await this.sleep(300))) return;
    this.clear();
    for (;;) {
      if (this.aborted) return;
      if (!this.game) { await this.newGame(); continue; }
      if (this.puzzleMode) {
        const r = await this.puzzleTurn();
        if (r === 'new') { this.game = null; this.last = null; this.save(); continue; }
        return;
      }
      if (this.game.turn === BLACK) { await this.robotTurn(); continue; }
      const r = await this.kidTurn();
      if (!r) return;
      if (r === 'new') { this.game = null; this.state.keys = []; this.last = null; this.save(); continue; }
      if (await this.checkEnd()) return;
      await this.robotTurn();
      if (this.aborted) return;
      await this.sleep(750); // time to see the animal's reply before the next question covers the board
      return;
    }
  }
  async kidTurn() {
    this.legal = this.game.legal();
    const check = this.game.inCheck();
    this.setStatus(check ? 'incheck' : 'yours');
    if (check) speak(CHESS.inCheck);
    else if (!this.saidTurn) speak(this.free ? CHESS.freeTurn(this.opp.name) : CHESS.yourMove);
    this.saidTurn = true;
    this.boardEl.classList.add('my-turn');
    const r = await this.until((done) => { this.moveDone = done; });
    this.moveDone = null;
    this.boardEl.classList.remove('my-turn');
    this.deselect();
    if (!r || r === 'new') return r;
    this.setStatus('');
    await this.play(r.m, r.dropped);
    return 'moved';
  }
  dragonRating() { return this.state.dragon?.r ?? DRAGON_START; }

  // ------------------------------------------------------------ puzzles: find the checkmate (two tries)
  puzzleFen() { const P = (this.state.puzzle ||= { i: 0, solved: 0 }); return PUZZLES[P.i % PUZZLES.length][0]; }
  async puzzleTurn() {
    const s = this.state, P = (s.puzzle ||= { i: 0, solved: 0 });
    const [fen, sol] = PUZZLES[P.i % PUZZLES.length];
    const reset = () => { this.game = new Chess(fen); this.last = null; this.renderAll(); };
    if (this.game.fen() !== fen) reset();
    this.saidTurn = true;
    this.flash('🧩 Find checkmate in one move!');
    speak(CHESS.puzzle);
    clearTimeout(this.flashT);
    this.flashT = setTimeout(() => { if (this.flashEl.textContent.startsWith('🧩')) this.flash(''); }, 2200); // then out of the way of the pieces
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
        this.flash(`Checkmate! ${P.solved} puzzle${P.solved === 1 ? '' : 's'} solved ⭐`);
        speak(CHESS.puzzleSolved);
        this.award(badgesFor(s, { puzzles: P.solved }));
      } else {
        sfx.bad();
        this.flash(tries ? 'Here is the checkmate:' : 'Not checkmate. Look again!');
        speak(tries ? CHESS.puzzleShow : CHESS.puzzleAgain);
        if (!(await this.sleep(1100))) return null;
        reset();
        if (tries) { if (!(await this.sleep(400))) return null; await this.play(sol); }
      }
    }
    P.i++;
    this.save();
    store.saveSoon();
    if (!(await this.sleep(1700))) return null;
    this.game = new Chess(this.puzzleFen()); // the next one, ready for the next right answer
    this.last = null;
    this.renderAll();
    this.flash('');
    return 'moved';
  }

  // ------------------------------------------------------------ badges
  award(ids) {
    if (!ids?.length) return;
    const s = this.state;
    s.badges ||= {};
    for (const id of ids) s.badges[id] = Date.now();
    (this.newBadges ||= []).push(...ids);
    const b = BADGES.find((x) => x.id === ids[ids.length - 1]);
    this.toast(`🏅 New badge: ${b.icon} ${b.name}!`);
    sfx.star();
    store.saveSoon();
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
    this.setStatus('thinking');
    if (!(await this.sleep(this.free ? 300 : 380))) return;
    await frame();
    const t0 = performance.now();
    const m = this.free ? this.game.animalMove()
      : await this.until((done) => this.think(playerFor(this.opp, this.opp.adaptive ? this.dragonRating() : this.opp.rating)).then(done));
    const left = (this.free ? 250 : 450) - (performance.now() - t0);
    if (left > 0 && !(await this.sleep(left))) return;
    if (this.aborted) return;
    if (m == null) { if (this.free) { this.game.pass(); this.save(); this.setStatus('answer'); } return; }
    await this.play(m);
    if (await this.checkEnd()) return;
    if (this.game.inCheck()) { sfx.check(); speak(CHESS.check); this.setStatus('incheck'); }
    else this.setStatus('answer');
  }
  // Move a piece on the board (with captures, castling, en passant and promotion) and save.
  async play(m, dropped = false) {
    const g = this.game, from = mFrom(m), to = mTo(m), fl = mFlags(m);
    const mover = g.board[from];
    if (!this.free && !(mover & 8)) this.award(badgesFor(this.state, { castle: !!(fl & (F_CASTLE_K | F_CASTLE_Q)), promote: !!(fl & F_PROMO), ep: !!(fl & F_EP) }));
    const capSq = fl & F_EP ? to + (mover & 8 ? 16 : -16) : fl & F_CAP ? to : -1;
    const el = this.pcs.get(from);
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
        if (this.free && Math.random() < 0.5) speak(CHESS.caught[Math.floor(Math.random() * CHESS.caught.length)]);
      }
    } else sfx.move();
    this.last = [from, to];
    if (!this.free) {
      const s = this.state;
      if ((mover & 7) === PAWN || capSq >= 0) s.keys = [];
      s.keys.push(g.key());
    }
    this.save();
    this.markLast();
    this.markCheck();
    this.updateBars();
    await this.sleep(dropped ? 160 : 380);
  }
  async checkEnd() {
    const out = this.free ? this.game.outcome() : this.game.outcome(this.repeats());
    if (!out) return false;
    let kind, unlocked = null, dragon = null;
    if (this.free) {
      kind = 'caught';
      this.state.freeGames = (this.state.freeGames || 0) + 1;
    } else {
      kind = out.result === 'checkmate' ? (out.winner === WHITE ? 'win' : 'loss') : 'draw';
      const i = OPPONENTS.findIndex((o) => o.id === this.opp.id);
      const nextWasOpen = isUnlocked(this.state.rec, i + 1);
      const rec = (this.state.rec[this.opp.id] ||= { w: 0, l: 0, d: 0 });
      rec[kind[0]]++;
      if (kind === 'win' && i >= 0 && OPPONENTS[i + 1] && !nextWasOpen && !this.allOpen && isUnlocked(this.state.rec, i + 1)) unlocked = OPPONENTS[i + 1];
      if (this.opp.adaptive) { // Dragon keeps pace: up after a win, down after a loss
        const before = this.dragonRating();
        this.state.dragon = dragonAfter(this.state.dragon, kind === 'win' ? 1 : kind === 'loss' ? 0 : 0.5);
        dragon = { before, after: this.state.dragon.r };
      }
      this.state.games = (this.state.games || 0) + 1;
      this.state.keys = [];
    }
    if (kind === 'win' || kind === 'caught') {
      const last = !this.free && this.last ? this.game.board[this.last[1]] & 7 : 0;
      const moves = this.free ? 99 : +this.game.fen().split(' ')[5] || 0;
      this.award(badgesFor(this.state, { kind, opp: this.opp.id, mateBy: { [KNIGHT]: 'knight', [PAWN]: 'pawn' }[last] || '', moves, dragonBefore: dragon?.before ?? 0 }));
    }
    this.game = null;
    this.last = null;
    this.save();
    store.save();
    this.setStatus('');
    await this.showResult(kind, out.result, unlocked, dragon);
    if (this.aborted) return true;
    await this.newGame();
    return true;
  }
  async showResult(kind, how, unlocked, dragon) {
    const o = this.opp;
    const [big, title, line] = chessResult(kind, how, o);
    let extra = unlocked ? `<div class="cr-unlock"><span>${unlocked.emoji}</span><b>You unlocked ${esc(unlocked.name)}!</b></div>` : '';
    const sayMore = [unlocked ? CHESS.unlocked(unlocked.name) : null];
    if (dragon) {
      const up = dragon.after > dragon.before, down = dragon.after < dragon.before;
      const note = up ? 'It will play stronger next time!' : down ? 'It will go a little easier next time.' : 'It stays the same.';
      extra += `<div class="cr-rating"><span>${o.emoji}</span><span>Dragon's level <b>${dragon.before}</b> ${up || down ? `→ <b class="${up ? 'up' : 'down'}">${dragon.after}</b>` : ''}</span><small>${note}</small></div>`;
      sayMore.push(CHESS.dragon(dragon.after, note));
    }
    const fresh = (this.newBadges || []).splice(0);
    if (fresh.length) {
      extra += `<div class="cr-badges">${fresh.map((id) => { const b = BADGES.find((x) => x.id === id); return `<span><i>${b.icon}</i>${esc(b.name)}</span>`; }).join('')}</div>`;
      sayMore.push(CHESS.badge);
    }
    const cover = this.cover(`<div class="cpanel cres ${kind}"><div class="cr-big">${big}</div><h2>${esc(title)}</h2><p>${esc(line)}</p>${extra}<button class="btn primary big cgo">New game ▶</button></div>`);
    if (kind === 'win' || kind === 'caught') {
      sfx.win();
      const r = this.fx.getBoundingClientRect();
      burst(this.fx, r.width / 2, r.height * 0.4, { n: 36, spread: 240 });
    } else sfx.soft();
    speakParts([`${title}! ${line}`, ...sayMore]);
    await this.until((done) => cover.querySelector('.cgo').addEventListener('click', () => { sfx.tap(); done(true); }, { once: true }));
    cover.remove();
  }
  // The first open animal not beaten yet (with every animal open: Dragon, which adapts).
  suggested() {
    const rec = this.state.rec;
    if (this.allOpen) return OPPONENTS[OPPONENTS.length - 1];
    const open = OPPONENTS.filter((o, i) => isUnlocked(rec, i));
    return open.find((o) => !(rec[o.id]?.w > 0)) || open[open.length - 1];
  }
  async newGame() {
    this.setStatus('');
    this.flash('');
    if (this.free) {
      this.game = new FreeBoard();
    } else {
      const pick = await this.pickOpponent();
      if (!pick) return;
      this.puzzleMode = pick === PUZZLE_OPP;
      this.state.mode = this.puzzleMode ? 'puzzles' : 'game';
      this.opp = pick;
      this.game = new Chess(this.puzzleMode ? this.puzzleFen() : START_FEN);
      this.state.keys = [this.game.key()];
    }
    this.last = null;
    this.saidTurn = false;
    this.save();
    this.renderAll();
  }
  pickOpponent() {
    const s = this.state, rec = s.rec, sug = this.suggested(), stars = this.player.stars || 0;
    const lv = (o) => `<span class="cp-lv">${'★'.repeat(o.level)}<i>${'★'.repeat(5 - o.level)}</i></span>`;
    const rating = (o) => (o.random ? '' : `<span class="cp-r">${o.adaptive ? this.dragonRating() : o.rating}</span>`);
    const opps = OPPONENTS.map((o, i) => {
      if (!this.allOpen && !isUnlocked(rec, i)) {
        const prev = OPPONENTS[i - 1].name;
        return `<button class="cp-opp locked" data-id="${o.id}" data-prev="${prev}"><span class="cp-em">${o.emoji}</span><span class="cp-txt"><b>${o.name}</b><small>🔒 Beat ${prev} to unlock</small></span><span class="cp-side">${lv(o)}</span></button>`;
      }
      const w = rec[o.id]?.w || 0;
      const blurb = o.adaptive ? `Matches your level · now ${this.dragonRating()}` : o.blurb;
      return `<button class="cp-opp${o.id === sug.id ? ' sugg' : ''}" data-id="${o.id}"><span class="cp-em">${o.emoji}</span><span class="cp-txt"><b>${o.name}</b><small>${esc(blurb)}</small></span><span class="cp-side"><span class="cp-top">${rating(o)}${lv(o)}</span>${w ? `<span class="cp-w">🏆 ${w}</span>` : o.id === sug.id ? '<span class="cp-next">Try me!</span>' : ''}</span></button>`;
    }).join('');
    const openBoards = boardsOpen(stars, s);
    const boards = BOARDS.map((b) => {
      const open = openBoards.includes(b);
      return `<button class="cp-board${open ? '' : ' locked'}${b.id === this.theme.id ? ' on' : ''}" data-b="${b.id}" style="${swatch(b)}" aria-label="${b.name} board">${open ? '' : `<i>${b.team ? '🤝' : `🔒${b.stars}⭐`}</i>`}</button>`;
    }).join('');
    const P = s.puzzle || { solved: 0 };
    const guests = GUESTS.filter((o) => this.allOpen || isOpen(this.player, o.ms)).map((o) => {
      const w = rec[o.id]?.w || 0;
      return `<button class="cp-opp cp-guest" data-id="${o.id}"><span class="cp-em">${o.emoji}</span><span class="cp-txt"><b>${o.name}</b><small>🌱 ${esc(o.blurb)}</small></span><span class="cp-side"><span class="cp-top">${rating(o)}${lv(o)}</span>${w ? `<span class="cp-w">🏆 ${w}</span>` : ''}</span></button>`;
    }).join('');
    const puzzles = !this.allOpen && !isOpen(this.player, 'chess-puzzles') ? '' : `<button class="cp-opp cp-puzzles" data-id="puzzles"><span class="cp-em">🧩</span><span class="cp-txt"><b>Puzzles</b><small>Find checkmate in one move${P.solved ? ` · ${P.solved} solved` : ''}</small></span></button>`;
    const have = s.badges || {};
    const shelf = `<div class="cp-badges"><button class="cp-bbtn">🏅 Badges <b>${Object.keys(have).length}</b> of ${BADGES.length} ▾</button><div class="cp-blist">${BADGES.map((b) => `<span class="${have[b.id] ? 'got' : ''}"><i>${b.icon}</i>${esc(b.name)}</span>`).join('')}</div></div>`;
    const cover = this.cover(`<div class="cpanel cpick"><h2>Who do you want to play?</h2><div class="cp-list">${opps}${guests}${puzzles}</div><div class="cp-boards"><span>Board</span>${boards}</div>${shelf}<p class="cp-note">You play white and go first. Answer a question to make each move. Beat an animal to unlock the next one!</p></div>`);
    speak(CHESS.whoToPlay);
    return this.until((done) => cover.addEventListener('click', (e) => {
      if (e.target.closest('.cp-bbtn')) { sfx.tap(); cover.querySelector('.cp-badges').classList.toggle('open'); return; }
      const bb = e.target.closest('.cp-board');
      if (bb) {
        const b = BOARDS.find((x) => x.id === bb.dataset.b);
        if (bb.classList.contains('locked')) { sfx.bad(); speak(b.team ? TEAM.itemHint : CHESS.boardLocked(b.stars, b.name)); return; }
        sfx.tap();
        s.board = b.id;
        this.applyBoard();
        this.save();
        cover.querySelectorAll('.cp-board').forEach((x) => x.classList.toggle('on', x === bb));
        return;
      }
      const ob = e.target.closest('.cp-opp');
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
      done(ob.dataset.id === 'puzzles' ? PUZZLE_OPP : ALL_OPPONENTS.find((o) => o.id === ob.dataset.id));
    })).then((v) => { cover.remove(); return v; });
  }
  async askNewGame() {
    if (!this.moveDone) return;
    const msg = this.free ? 'Start a new game? All the pieces go back to the start.' : 'Start a new game? This one will end.';
    const ok = await confirmBox(msg, { ok: 'New game', cancel: 'Keep playing' });
    if (ok && this.moveDone) { const d = this.moveDone; this.moveDone = null; d('new'); }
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
    const f = Math.floor(((x - r.left) / r.width) * 8), row = Math.floor(((y - r.top) / r.height) * 8);
    return f < 0 || f > 7 || row < 0 || row > 7 ? -1 : (7 - row) * 16 + f;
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
    if (this.game) this.flash('Game saved! It keeps going next round.');
    await this.sleep(1800);
    this.clear();
  }
  destroy() {
    this.abort();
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
      engine: () => (worker && workerOk ? 'worker' : 'main thread'),
      phase: () => (this.moveDone ? 'move' : this.status),
      moves: () => (this.moveDone ? this.legal.map((m) => [sqName(mFrom(m)), sqName(mTo(m)), mFlags(m)]) : []),
      fen: () => this.game?.fen() || null,
      puzzle: () => (this.puzzleMode ? { ...(this.state.puzzle || {}), sol: PUZZLES[(this.state.puzzle?.i || 0) % PUZZLES.length][1] } : null),
      badges: () => Object.keys(this.state.badges || {}),
    };
  }
}
