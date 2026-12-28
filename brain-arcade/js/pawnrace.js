// The pawn race (v55): chess with only pawns, on a small board. It is the short game of Chess: a beginner's game against Chick
// took about 26 moves and a round gives 10 at most, so many children never saw the end of one. A race takes about 8.
// Pawns go one step ahead and take on the slant. The first pawn across wins; so does whoever leaves the other one no move.
// The same shape as Chess and FreeBoard (chess.js), so that the screen (chess-ui.js) plays all three. No DOM here.
import { WHITE, BLACK, PAWN, F_CAP, mk, mFrom, mTo, mFlags } from './chess.js';

export const RACE_N = 6; // squares along each side

export class PawnRace {
  constructor(saved = null) {
    this.n = RACE_N;
    this.board = new Array(128).fill(0);
    this.kings = [-1, -1];
    this.turn = WHITE;
    this.full = 1;
    if (!saved) { for (let f = 0; f < RACE_N; f++) { this.board[16 + f] = WHITE | PAWN; this.board[(RACE_N - 2) * 16 + f] = BLACK | PAWN; } return; }
    const [rows, turn, full] = String(saved).split(' '), list = rows.split('/');
    if (list.length !== RACE_N) throw new Error('not a pawn race: ' + saved);
    list.forEach((row, i) => {
      let f = 0;
      for (const c of row) {
        if (c === 'P' || c === 'p') this.board[(RACE_N - 1 - i) * 16 + f++] = (c === 'P' ? WHITE : BLACK) | PAWN;
        else f += +c || NaN;
      }
      if (f !== RACE_N) throw new Error('not a pawn race: ' + saved);
    });
    this.turn = turn === 'b' ? BLACK : WHITE;
    this.full = +full || 1;
  }
  fen() {
    const rows = [];
    for (let r = RACE_N - 1; r >= 0; r--) {
      let row = '', gap = 0;
      for (let f = 0; f < RACE_N; f++) { const p = this.board[r * 16 + f]; if (!p) gap++; else { if (gap) row += gap; gap = 0; row += p & 8 ? 'p' : 'P'; } }
      rows.push(row + (gap || ''));
    }
    return `${rows.join('/')} ${this.turn === WHITE ? 'w' : 'b'} ${this.full}`;
  }
  key() { return this.fen(); }
  inCheck() { return false; }
  squares() { const out = []; for (let r = 0; r < RACE_N; r++) for (let f = 0; f < RACE_N; f++) out.push(r * 16 + f); return out; }
  count(side) { return this.squares().filter((sq) => this.board[sq] && (this.board[sq] & 8) === side).length; }
  legal(side = this.turn) {
    const out = [], step = side === WHITE ? 16 : -16;
    for (const sq of this.squares()) {
      if (!this.board[sq] || (this.board[sq] & 8) !== side) continue;
      const to = sq + step, row = to >> 4;
      if (row < 0 || row >= RACE_N) continue;
      if (!this.board[to]) out.push(mk(sq, to));
      for (const d of [-1, 1]) { const x = to + d, f = (sq & 7) + d; if (f >= 0 && f < RACE_N && this.board[x] && (this.board[x] & 8) !== side) out.push(mk(sq, x, F_CAP)); }
    }
    return out;
  }
  make(m) {
    this.board[mTo(m)] = this.board[mFrom(m)];
    this.board[mFrom(m)] = 0;
    if (this.turn === BLACK) this.full++;
    this.turn ^= 8;
  }
  // over? across: a pawn got to the other side; caught: the other one has no pawns left; stuck: none of theirs can move
  outcome() {
    for (let f = 0; f < RACE_N; f++) {
      if (this.board[(RACE_N - 1) * 16 + f] === (WHITE | PAWN)) return { result: 'across', winner: WHITE };
      if (this.board[f] === (BLACK | PAWN)) return { result: 'across', winner: BLACK };
    }
    if (this.legal().length) return null;
    return { result: this.count(this.turn) ? 'stuck' : 'caught', winner: this.turn ^ 8 };
  }
}

// ---------------------------------------------------------------- how the animals play
// A small search of its own: the board as 36 squares, 1 for the side whose turn it was at the start, -1 for the other
const N = RACE_N, WIN = 1e6;
function movesOf(b, s) {
  const out = [], d = s > 0 ? N : -N;
  for (let i = 0; i < N * N; i++) {
    if (b[i] !== s) continue;
    const to = i + d, f = i % N;
    if (to < 0 || to >= N * N) continue;
    if (f > 0 && b[to - 1] === -s) out.push(i * 64 + to - 1);
    if (f < N - 1 && b[to + 1] === -s) out.push(i * 64 + to + 1);
    if (!b[to]) out.push(i * 64 + to);
  }
  return out;
}
const across = (to, s) => (s > 0 ? to >= N * (N - 1) : to < N);
function worth(b, s) { let v = 0; for (let i = 0; i < N * N; i++) if (b[i]) { const r = Math.floor(i / N), adv = b[i] > 0 ? r : N - 1 - r; v += b[i] * (10 + adv * adv); } return v * s; }
function look(b, s, depth, a, z, clock) {
  const ms = movesOf(b, s);
  if (!ms.length) return -WIN - depth;
  if (!depth) return worth(b, s);
  if ((++clock.n & 1023) === 0 && Date.now() > clock.end) clock.late = true;
  if (clock.late) return 0;
  let best = -Infinity;
  for (const m of ms) {
    const from = m >> 6, to = m & 63;
    let v;
    if (across(to, s)) v = WIN + depth;
    else { const was = b[to]; b[to] = s; b[from] = 0; v = -look(b, -s, depth - 1, -z, -a, clock); b[from] = s; b[to] = was; }
    if (v > best) best = v;
    if (v > a) a = v;
    if (a >= z) break;
  }
  return best;
}
// The move an animal makes: it looks `depth` moves ahead, and `slip` of the time it plays whatever comes to mind. A win that is
// right there it takes, but for Chick, who misses it now and then (`miss`).
export function raceMove(game, { depth = 2, slip = 0, miss = 0, ms = 160 } = {}, rng = Math.random) {
  const legal = game.legal();
  if (legal.length < 2) return legal[0] ?? null;
  const me = game.turn, home = me === WHITE ? RACE_N - 1 : 0, win = legal.find((m) => mTo(m) >> 4 === home);
  if (win != null && !(miss && rng() < miss)) return win;
  const any = () => legal[Math.floor(rng() * legal.length)];
  if (!depth || rng() < slip) return any();
  const flip = me === BLACK, at = (sq) => { const r = sq >> 4, f = sq & 7; return (flip ? N - 1 - r : r) * N + f; }; // (the side to move always goes up)
  const b = new Array(N * N).fill(0);
  for (const sq of game.squares()) if (game.board[sq]) b[at(sq)] = (game.board[sq] & 8) === me ? 1 : -1;
  const clock = { n: 0, end: Date.now() + ms, late: false };
  let best = legal.slice();
  for (let d = 1; d <= depth && !clock.late; d++) {
    let top = -Infinity, pick = [];
    for (const m of legal) {
      const c = b.slice(), from = at(mFrom(m)), to = at(mTo(m));
      c[to] = 1; c[from] = 0;
      const v = -look(c, -1, d - 1, -Infinity, Infinity, clock);
      if (clock.late) break;
      if (v > top + 1e-9) { top = v; pick = [m]; } else if (Math.abs(v - top) < 1e-9) pick.push(m);
    }
    if (!clock.late && pick.length) best = pick;
    if (Math.abs(top) >= WIN) break; // it is decided
  }
  return best[Math.floor(rng() * best.length)];
}
// Weakest first, like in chess (chess.js OPPONENTS). Dragon keeps up with the child: level goes up after a win and down after a loss.
const PLAYS = { chick: { depth: 1, slip: 0.9, miss: 0.5 }, turtle: { depth: 1, slip: 0.3 }, monkey: { depth: 2, slip: 0.3 }, fox: { depth: 2, slip: 0.15 }, lion: { depth: 3, slip: 0.15 }, owl: { depth: 4, slip: 0.1 }, bear: { depth: 5, slip: 0.08 } };
export const RACE_LEVELS = 10, RACE_START = 4;
export function racePlayer(opp, level = RACE_START) {
  if (!opp.adaptive) return PLAYS[opp.id] || PLAYS.fox;
  const q = Math.max(1, Math.min(RACE_LEVELS, level)) / RACE_LEVELS;
  return { depth: 2 + Math.round(q * 6), slip: 0.3 * (1 - q) };
}
export const raceLevelAfter = (level, won) => Math.max(1, Math.min(RACE_LEVELS, (level || RACE_START) + (won ? 1 : -1)));
export const isTake = (m) => !!(mFlags(m) & F_CAP);
