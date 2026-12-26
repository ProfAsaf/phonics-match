// Playing as a team: rewards each child gets when all of them do something, so cheering each other
// on (and reminding a brother or sister to play) pays off for everyone.
// - Team day: when everyone on the team finishes a round on the same day, each of them gets a team
//   prize to open: a team sticker, from a page only team prizes fill.
// - The week's team quest (Monday to Sunday): a goal each child works toward, like "everyone answers
//   40 questions". When all of them get there, each gets a special prize for the game they play most
//   (a team-only hat, bubbles, rocket paint or chess board) and a team trophy.
// - Cheers: after a round a child can cheer a brother or sister (once a day each); the cheer pops up
//   on their home screen. One of the quests is sending cheers.
// The team: every player not taken off it (Edit player), who has played in the last two weeks; team
// play needs at least two. A Pre-K child is a helper: on the team, with all its prizes, but team days
// and quests don't wait for them (a 4-year-old shouldn't be pulled into playing every day). If that
// would leave fewer than two to wait for, everyone counts. Kept in the saved data's family.team and
// each player's team. No DOM here.
import { loadRecord } from './bubble-album.js';
import { loadPet } from './monster-pet.js';
import { loadTrip } from './space.js';
import { homeGames } from './home-games.js';

const DAY = 86400000;
const pad = (n) => String(n).padStart(2, '0');
export const dayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
// the Monday that starts the week, as a day key
export function weekKey(t = Date.now()) {
  const d = new Date(t);
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return dayKey(d.getTime());
}

export const TEAM_STICKERS = ['🤝', '🫶', '💞', '🎉', '🥳', '🎊', '🏅', '🌈', '💪', '🙌', '👏', '🤗', '🥰', '😊', '🌟', '💫', '✨', '🎈', '🎁', '🍰', '🧁', '🍭', '🪅', '🎠', '🎡', '🎢', '🏰', '⛺', '🚂', '🌻', '🍀', '🦋', '🐝', '🐞', '🦄', '🐬'];

// The special prizes, by game (each game keeps them with its own things).
export const TEAM_ITEMS = {
  monster: [{ id: 'heartbow', icon: '💝', name: 'a heart bow for your monster' }, { id: 'teamtrophy', icon: '🏆', name: "a team trophy for your monster's room" }],
  balloons: [{ id: 'hearts', icon: '💗', name: 'heart bubbles for Balloon Pop' }, { id: 'party', icon: '🎉', name: 'party bubbles for Balloon Pop' }],
  rocket: [{ id: 'paint:team', icon: '🎨', name: 'team colors for your rocket' }, { id: 'flame:sparkle', icon: '✨', name: 'a sparkle flame for your rocket' }],
  chess: [{ id: 'hearts', icon: '💗', name: 'a hearts chess board' }, { id: 'team', icon: '🤝', name: 'a team chess board' }],
};

// The quests, one a week in turn. per: how much each child needs (less for Pre-K); counted from rounds
// (or cheers sent).
export const QUESTS = [
  { id: 'questions', icon: '❓', per: 40, small: 24, text: (n) => `Everyone answers ${n} questions` },
  { id: 'stories', icon: '📚', per: 3, small: 3, text: (n) => `Everyone reads or hears ${n} stories` },
  { id: 'cheers', icon: '🎉', per: 2, small: 2, text: (n) => `Everyone cheers for someone ${n} times` },
  { id: 'stars', icon: '⭐', per: 30, small: 18, text: (n) => `Everyone earns ${n} stars` },
  { id: 'games', icon: '🎮', per: 3, small: 2, text: (n) => `Everyone plays ${n} different games` },
  { id: 'learn', icon: '🌱', per: 3, small: 2, text: (n) => `Everyone learns ${n} new things` },
];
export const questOf = (wk) => QUESTS[Math.floor(Date.parse(wk + 'T12:00:00') / (7 * DAY)) % QUESTS.length];
export const targetFor = (q, player) => ((player.grade ?? 1) < 0 ? q.small : q.per);

function state(data) {
  const f = (data.family ||= { stars: 0 });
  const T = (f.team ||= {});
  T.days ||= {};
  T.dayDone ||= [];
  T.cheers ||= {};
  T.teamDays ??= 0;
  T.quests ??= 0;
  return T;
}
function mine(player) {
  const t = (player.team ||= {});
  t.prizes ||= []; t.stickers ||= []; t.items ||= []; t.trophies ||= []; t.cheers ||= [];
  t.sent ??= 0;
  return t;
}
const lastPlayed = (p) => Math.max(0, ...Object.entries(p.days || {}).filter(([, d]) => d.q > 0).map(([k]) => Date.parse(k + 'T12:00:00')));

// Who is on the team now: not taken off it, and played in the last two weeks.
export function teamPlayers(data, now = Date.now()) {
  return (data.players || []).filter((p) => p.settings?.team !== false && now - lastPlayed(p) < 14 * DAY);
}
export const teamOn = (data, now = Date.now()) => teamPlayers(data, now).length >= 2;
export const isHelper = (p) => (p.grade ?? 1) < 0;
// Who team days and quests wait for: the team without its helpers (if two or more are left).
export function neededPlayers(data, now = Date.now()) {
  const team = teamPlayers(data, now), need = team.filter((p) => !isHelper(p));
  return need.length >= 2 ? need : team;
}

// This week's quest, with each child's progress.
export function questStatus(data, now = Date.now()) {
  const T = state(data), wk = weekKey(now);
  if (T.week?.key !== wk) T.week = { key: wk, counts: {}, games: {}, done: false };
  const q = questOf(wk);
  const team = teamPlayers(data, now), need = new Set(neededPlayers(data, now).map((p) => p.id));
  return { quest: q, week: T.week, team: team.map((p) => ({ id: p.id, name: p.name, avatar: p.avatar, helper: !need.has(p.id), have: Math.min(targetFor(q, p), T.week.counts[p.id] || 0), need: targetFor(q, p) })), done: T.week.done, text: q.text(team.some((p) => (p.grade ?? 1) >= 0) ? q.per : q.small) };
}
// Today: who has played (helper: not waited for), and whether it is a team day yet.
export function todayStatus(data, now = Date.now()) {
  const T = state(data), day = dayKey(now), list = T.days[day] || [], need = new Set(neededPlayers(data, now).map((p) => p.id));
  return { team: teamPlayers(data, now).map((p) => ({ id: p.id, name: p.name, avatar: p.avatar, played: list.includes(p.id), helper: !need.has(p.id) })), done: T.dayDone.includes(day) };
}

function give(player, prize) { mine(player).prizes.push(prize); }

// A finished round (res from engine.finishRound, plus res.game). Returns what happened for the team.
export function noteRound(data, player, res, now = Date.now()) {
  const T = state(data), ev = { teamDay: false, questDone: false };
  const team = teamPlayers(data, now);
  if (team.length < 2 || !team.some((p) => p.id === player.id)) return ev;
  const day = dayKey(now);
  const list = (T.days[day] ||= []);
  if (!list.includes(player.id)) list.push(player.id);
  if (!T.dayDone.includes(day) && neededPlayers(data, now).every((p) => list.includes(p.id))) {
    T.dayDone.push(day);
    T.teamDays++;
    for (const p of team) give(p, { why: 'day', day, t: now });
    ev.teamDay = true;
  }
  const st = questStatus(data, now), w = st.week, q = st.quest;
  if (!w.done) {
    const add = { questions: res.total || 0, stars: res.stars || 0, stories: res.read || 0, learn: (res.growth?.skills?.length || 0) + (res.growth?.facts || []).filter(([s]) => s !== 'stories').length }[q.id];
    if (add) w.counts[player.id] = (w.counts[player.id] || 0) + add;
    if (q.id === 'games' && res.game) {
      const g = (w.games[player.id] ||= []);
      if (!g.includes(res.game)) g.push(res.game);
      w.counts[player.id] = g.length;
    }
    ev.questDone = checkQuest(data, now);
  }
  for (const k of Object.keys(T.days)) if (Date.parse(k + 'T12:00:00') < now - 15 * DAY) delete T.days[k];
  for (const k of Object.keys(T.cheers)) if (Date.parse(k + 'T12:00:00') < now - 15 * DAY) delete T.cheers[k];
  return ev;
}
// Playing together (together.js): each child who played gets a team prize, once a day.
export function noteTogether(data, players, now = Date.now()) {
  const T = state(data);
  T.together ||= { rounds: 0, days: {} };
  T.together.rounds++;
  const day = dayKey(now), got = (T.together.days[day] ||= []);
  let prize = false;
  for (const p of players) if (!got.includes(p.id)) { got.push(p.id); give(p, { why: 'together', day, t: now }); prize = true; }
  for (const k of Object.keys(T.together.days)) if (Date.parse(k + 'T12:00:00') < now - 15 * DAY) delete T.together.days[k];
  return { prize, rounds: T.together.rounds };
}

// Playing together, the team goal reached (play.js): counted for the family. Returns how many so far.
export function noteTeamGoal(data) {
  const T = state(data);
  T.goals = (T.goals || 0) + 1;
  return T.goals;
}

// When every child the quest waits for has reached its goal: a special prize each (helpers too).
function checkQuest(data, now) {
  const T = state(data), st = questStatus(data, now);
  if (st.done || st.team.length < 2 || !st.team.filter((p) => !p.helper).every((p) => p.have >= p.need)) return false;
  T.week.done = true;
  T.quests++;
  for (const p of teamPlayers(data, now)) give(p, { why: 'quest', quest: st.quest.id, week: st.week.key, t: now });
  return true;
}

// Cheers: once a day from each child to each other child.
export function canCheer(data, from, to, now = Date.now()) {
  if (!from || !to || from.id === to.id) return false;
  return !(state(data).cheers[dayKey(now)] || []).includes(`${from.id}>${to.id}`);
}
export function sendCheer(data, from, to, now = Date.now()) {
  if (!canCheer(data, from, to, now)) return { sent: false };
  const T = state(data), list = (T.cheers[dayKey(now)] ||= []);
  list.push(`${from.id}>${to.id}`);
  mine(to).cheers.push({ from: from.id, name: from.name, avatar: from.avatar, t: now });
  mine(to).cheers = mine(to).cheers.slice(-20);
  mine(from).sent++;
  let questDone = false;
  const st = questStatus(data, now);
  if (st.quest.id === 'cheers' && !st.done) { T.week.counts[from.id] = (T.week.counts[from.id] || 0) + 1; questDone = checkQuest(data, now); }
  return { sent: true, questDone };
}
// The cheers a child hasn't seen yet (and marks them seen).
export function takeCheers(player) {
  const t = mine(player), got = t.cheers.slice();
  t.cheers = [];
  t.cheered = (t.cheered || 0) + got.length;
  return got;
}

// ---- prizes
const favouriteGames = (player) => { // the games on this child's home screen first, the most played before the others
  const g = player.games || {}, home = homeGames(player);
  return Object.keys(TEAM_ITEMS).sort((a, b) => home.includes(b) - home.includes(a) || (g[b]?.rounds || 0) - (g[a]?.rounds || 0));
};
export function hasItem(player, game, id) {
  if (game === 'balloons') return !!player.balloons?.teamThemes?.includes(id);
  if (game === 'monster') return !!player.pet?.teamItems?.includes(id);
  if (game === 'rocket') return !!player.trip?.owned?.includes(id);
  if (game === 'chess') return !!player.chess?.teamBoards?.includes(id);
  return false;
}
function grant(player, game, id) {
  if (game === 'balloons') { const r = loadRecord(player); (r.teamThemes ||= []).push(id); }
  if (game === 'monster') { const p = loadPet(player); (p.teamItems ||= []).push(id); }
  if (game === 'rocket') { const t = loadTrip(player); t.owned.push(id); }
  if (game === 'chess') { const c = (player.chess ||= {}); (c.teamBoards ||= []).push(id); }
}
// Open the next team prize. Returns what was inside: { why, sticker, item: { game, icon, name } | null, trophy }.
export function openPrize(player, rng = Math.random) {
  const t = mine(player), p = t.prizes.shift();
  if (!p) return null;
  const left = TEAM_STICKERS.filter((e) => !t.stickers.includes(e));
  const sticker = (left.length ? left : TEAM_STICKERS)[Math.floor(rng() * (left.length || TEAM_STICKERS.length))];
  t.stickers.push(sticker);
  let item = null, trophy = null;
  if (p.why === 'quest') {
    for (const game of favouriteGames(player)) {
      const it = TEAM_ITEMS[game].find((x) => !hasItem(player, game, x.id));
      if (it) { grant(player, game, it.id); item = { game, ...it }; t.items.push(`${game}:${it.id}`); break; }
    }
    const q = QUESTS.find((x) => x.id === p.quest) || QUESTS[0];
    trophy = { quest: q.id, icon: q.icon, week: p.week };
    t.trophies.push(trophy);
  }
  return { why: p.why, day: p.day, sticker, item, trophy, more: t.prizes.length };
}
