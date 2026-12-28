// What the animal across the table notices, for what it says (v55: it used to be a tiny picture on a bar, and said nothing), and
// what the 💡 hint is worth. The words are in lines.js (TABLE). No DOM here: chess-ui.js draws the animal and its speech bubble.
import { Chess, WHITE, BLACK, PAWN, KNIGHT, BISHOP, ROOK, QUEEN, F_CAP, F_EP, mFrom, mTo, mFlags } from './chess.js';
import { PawnRace, RACE_N } from './pawnrace.js';

const VALUE = [0, 1, 3, 3, 5, 9, 0];
export const PIECES = { [PAWN]: 'pawn', [KNIGHT]: 'knight', [BISHOP]: 'bishop', [ROOK]: 'rook', [QUEEN]: 'queen' };
const copy = (g, turn) => {
  if (g instanceof PawnRace) { const x = new PawnRace(g.fen()); x.turn = turn; return x; }
  const f = g.fen().split(' ');
  if ((turn === WHITE ? 'w' : 'b') !== f[1]) { f[1] = turn === WHITE ? 'w' : 'b'; f[3] = '-'; }
  return new Chess(f.join(' '));
};
// What the side can take for nothing, or for less than it is worth: [{ m, piece, worth }], the best first
export function loose(g, side) {
  let x;
  try { x = copy(g, side); if (x.inCheck() && side !== g.turn) return []; } catch { return []; }
  const out = [];
  for (const m of x.legal()) {
    if (!(mFlags(m) & F_CAP) || mFlags(m) & F_EP) continue;
    const piece = x.board[mTo(m)] & 7, by = x.board[mFrom(m)] & 7, after = copy(x, side);
    after.make(m);
    const back = after.legal().some((r) => mTo(r) === mTo(m));
    const worth = VALUE[piece] - (back ? VALUE[by] : 0);
    if (worth > 0) out.push({ m, piece: PIECES[piece], worth });
  }
  return out.sort((a, b) => b.worth - a.worth);
}
// How far a side's best pawn of a race still has to go with nothing in its way (no pawn ahead, none that could take it): 1, 2, ... or 0
export function clearRun(g, side) {
  let best = 0;
  for (const sq of g.squares()) {
    if (g.board[sq] !== (side | PAWN)) continue;
    const step = side === WHITE ? 1 : -1, end = side === WHITE ? RACE_N - 1 : 0, f = sq & 7;
    let free = true;
    for (let r = (sq >> 4) + step; r !== end + step && free; r += step) for (const x of [f - 1, f, f + 1]) if (x >= 0 && x < RACE_N && g.board[r * 16 + x] && (g.board[r * 16 + x] & 8) !== side) free = false;
    const far = Math.abs(end - (sq >> 4));
    if (free && far && (!best || far < best)) best = far;
  }
  return best;
}
// What there is to say before the child's move: { say: 'mine' | 'yours' | 'near' | 'close', piece }, or null. The weaker animals
// give a lot away, Dragon nothing (talk: how often, 0 to 1).
export const TALK = { chick: 0.9, turtle: 0.75, monkey: 0.6, fox: 0.5, lion: 0.3, owl: 0.3, bear: 0.2, dragon: 0 };
export function notice(g) {
  if (g instanceof PawnRace) {
    const theirs = clearRun(g, BLACK), ours = clearRun(g, WHITE);
    if (ours && ours <= 2 && (!theirs || ours <= theirs)) return { say: 'near' }; // the child is nearly across
    const mine = loose(g, WHITE);
    if (mine.length) return { say: 'mine', piece: 'pawn' };
    if (loose(g, BLACK).length) return { say: 'yours', piece: 'pawn' };
    if (theirs && theirs <= 2) return { say: 'close' }; // the animal is
    return null;
  }
  const mine = loose(g, WHITE)[0], yours = loose(g, BLACK)[0];
  if (mine && (!yours || mine.worth >= yours.worth)) return { say: 'mine', piece: mine.piece };
  return yours ? { say: 'yours', piece: yours.piece } : null;
}
