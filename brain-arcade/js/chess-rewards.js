// What a child unlocks in Chess (no screen code here):
// - each animal opens up once the child has beaten the one before it (Chick is always open);
// - new board colours come with the stars earned from right answers;
// - Dragon's rating follows the child's results, so it keeps pace as they improve.
import { OPPONENTS, ALL_OPPONENTS, RATING_MIN, RATING_MAX } from './chess.js';

// Dragon starts at 1200. A win moves it up and a loss down; a streak makes the steps bigger
// (60, 90, 135, up to 160) so it catches up quickly with a strong player, and after the first
// few games the base step shrinks to 40 so it settles where the child wins about half the time.
export const DRAGON_START = 1200;
export function dragonAfter(prev, score) {
  const d = { r: DRAGON_START, step: 60, dir: 0, n: 0, hist: [], ...prev };
  const dir = score > 0.5 ? 1 : score < 0.5 ? -1 : 0;
  const base = d.n < 6 ? 60 : 40;
  if (dir) {
    d.step = d.dir === dir ? Math.min(160, Math.round(d.step * 1.5)) : base;
    d.dir = dir;
    d.r = Math.max(RATING_MIN + 100, Math.min(RATING_MAX, d.r + dir * d.step));
  } else { d.step = base; d.dir = 0; }
  d.n++;
  d.hist = [...(d.hist || []).slice(-39), d.r];
  return d;
}

// For the grown-up report: games, wins by animal, and Dragon's rating.
export function chessSummary(state) {
  const rec = state?.rec || {};
  const all = ALL_OPPONENTS.filter((o) => OPPONENTS.includes(o) || rec[o.id]).map((o) => ({ o, ...{ w: 0, l: 0, d: 0, ...rec[o.id] } }));
  const tot = all.reduce((a, x) => ({ w: a.w + x.w, l: a.l + x.l, d: a.d + x.d }), { w: 0, l: 0, d: 0 });
  return { ...tot, games: tot.w + tot.l + tot.d, animals: all, dragon: state?.dragon || null, freeGames: state?.freeGames || 0 };
}

export const BOARDS = [
  { id: 'wood', name: 'Wood', emoji: '🪵', stars: 0, l: '#f0d9b5', d: '#b58863', frame: '#6f4a2a', bg1: '#fbf3e4', bg2: '#e2cba3' },
  { id: 'ocean', name: 'Ocean', emoji: '🌊', stars: 25, l: '#dff1fb', d: '#5fa8d3', frame: '#1d5c8a', bg1: '#effaff', bg2: '#b5dcf3' },
  { id: 'candy', name: 'Candy', emoji: '🍬', stars: 75, l: '#ffe4f0', d: '#ef8fb9', frame: '#a8336b', bg1: '#fff3f8', bg2: '#f6c6dc' },
  { id: 'forest', name: 'Forest', emoji: '🌲', stars: 150, l: '#e8f4d6', d: '#76a957', frame: '#33602a', bg1: '#f3faea', bg2: '#c8e2b0' },
  { id: 'space', name: 'Space', emoji: '🚀', stars: 250, l: '#d6d0fa', d: '#6553b8', frame: '#1f1754', bg1: '#3a2f80', bg2: '#140f36' },
  { id: 'gold', name: 'Gold', emoji: '👑', stars: 400, l: '#fff3c4', d: '#d4a22a', frame: '#7a5600', bg1: '#fffbe6', bg2: '#f1d78a' },
  { id: 'mint', name: 'Mint', emoji: '🍃', stars: 550, l: '#e6fcf5', d: '#63e6be', frame: '#087f5b', bg1: '#f0fff8', bg2: '#c3fae8' },
  { id: 'sunset', name: 'Sunset', emoji: '🌅', stars: 700, l: '#fff4e6', d: '#ff8787', frame: '#c2255c', bg1: '#fff0f6', bg2: '#ffd8a8' },
  { id: 'night', name: 'Night sky', emoji: '🌙', stars: 900, l: '#bac8ff', d: '#4c6ef5', frame: '#141d4f', bg1: '#2b2f6a', bg2: '#0d1030' },
  { id: 'rainbow', name: 'Rainbow', emoji: '🌈', stars: 1200, l: '#fff9db', d: '#b197fc', frame: '#5f3dc4', bg1: '#fff0f6', bg2: '#d0ebff' },
  // team prizes only (team.js)
  { id: 'hearts', name: 'Hearts', emoji: '💗', stars: Infinity, team: true, l: '#fff0f6', d: '#f783ac', frame: '#a61e4d', bg1: '#fff5f9', bg2: '#fcc2d7' },
  { id: 'team', name: 'Team', emoji: '🤝', stars: Infinity, team: true, l: '#e3fafc', d: '#3bc9db', frame: '#0b7285', bg1: '#f3fdff', bg2: '#c5f6fa' },
];

// Badges for things done in chess (kept in player.chess.badges as id → when).
export const BADGES = [
  { id: 'win1', icon: '🏆', name: 'First checkmate' },
  ...ALL_OPPONENTS.map((o) => ({ id: `beat-${o.id}`, icon: o.emoji, name: `Beat ${o.name}` })),
  { id: 'castle', icon: '🏰', name: 'Castled your king' },
  { id: 'promote', icon: '👑', name: 'Turned a pawn into a new piece' },
  { id: 'enpassant', icon: '✨', name: 'Took a pawn en passant' },
  { id: 'knightmate', icon: '🐴', name: 'Checkmate with a knight' },
  { id: 'pawnmate', icon: '♟️', name: 'Checkmate with a pawn' },
  { id: 'quick', icon: '⚡', name: 'Won in fewer than 25 moves' },
  { id: 'wins5', icon: '🥉', name: '5 wins' }, { id: 'wins20', icon: '🥈', name: '20 wins' }, { id: 'wins50', icon: '🥇', name: '50 wins' },
  { id: 'dragon1400', icon: '🔥', name: 'Beat Dragon at level 1400 or more' },
  { id: 'puzzle1', icon: '🧩', name: 'Solved a puzzle' }, { id: 'puzzle10', icon: '🧠', name: '10 puzzles solved' }, { id: 'puzzle50', icon: '🎓', name: '50 puzzles solved' },
  { id: 'caught', icon: '🧺', name: 'Caught all 16 pieces' },
];
// The badges a moment earns that the child doesn't have yet. ev: { castle, promote, ep } for a move;
// { kind, opp, mateBy, moves, dragonBefore } for a finished game; { puzzles } after a puzzle.
export function badgesFor(state, ev) {
  const has = state.badges || {};
  const wins = Object.values(state.rec || {}).reduce((a, r) => a + (r.w || 0), 0);
  const want = [];
  if (ev.castle) want.push('castle');
  if (ev.promote) want.push('promote');
  if (ev.ep) want.push('enpassant');
  if (ev.kind === 'caught') want.push('caught');
  if (ev.kind === 'win') {
    want.push('win1', `beat-${ev.opp}`);
    if (ev.mateBy === 'knight') want.push('knightmate');
    if (ev.mateBy === 'pawn') want.push('pawnmate');
    if (ev.moves < 25) want.push('quick');
    if (ev.opp === 'dragon' && ev.dragonBefore >= 1400) want.push('dragon1400');
  }
  if (wins >= 5) want.push('wins5');
  if (wins >= 20) want.push('wins20');
  if (wins >= 50) want.push('wins50');
  if (ev.puzzles >= 1) want.push('puzzle1');
  if (ev.puzzles >= 10) want.push('puzzle10');
  if (ev.puzzles >= 50) want.push('puzzle50');
  return [...new Set(want)].filter((id) => !has[id] && BADGES.some((b) => b.id === id));
}

// Is the i-th animal open for a child with this win record ({ chick: { w, l, d }, ... })?
export const isUnlocked = (rec, i) => i <= 0 || (rec?.[OPPONENTS[i - 1]?.id]?.w || 0) > 0;
export const boardsOpen = (stars, state = null) => BOARDS.filter((b) => (b.team ? !!state?.teamBoards?.includes(b.id) : (stars || 0) >= b.stars));
// The board to show: the one picked, if it's open; otherwise the plain wooden one.
export const boardFor = (pickedId, stars, state = null) => boardsOpen(stars, state).find((b) => b.id === pickedId) || BOARDS[0];
