// My World: everything a child has done and found, one tap from their home screen (the level badge).
// The user asked for it on 2026-12-08: the monster room, the stickers, the stars and the growth page
// were too many different places; they wanted "one click where they can see how they're doing and
// things unlocked, and also their monsters and space ships and unlocked chess characters".
// Each card sums up something that is still there one tap further in: the growth page (🌱), the
// sticker book (📒) and the presents (🎁). The Monster Castle's hall is right here (castle.js), as
// in Monster Munch. The level (milestones.js levelOf) is the one number on the home screen.
import { speak, speakParts, stopSpeech } from './speech.js';
import { sfx } from './sfx.js';
import { $, $$, esc } from './ui.js';
import { WORLD } from './lines.js';
import { levelOf, loadMs, unlockOf, isOpen } from './milestones.js';
import { growthSummary } from './growth.js';
import { scoresShown, subjectScores } from './scores.js';
import { loadPet, isEgg, stageOf } from './monster-pet.js';
import { monsterSVG, eggSVG } from './monster-art.js';
import { castleHall, castleTap, castleLife } from './castle.js';
import { loadTrip, target } from './space.js';
import { rocketSVG, planetSVG, alienSVG } from './space-art.js';
import { OPPONENTS, GUESTS } from './chess.js';
import { isUnlocked, BADGES } from './chess-rewards.js';
import { STICKER_EVERY } from './engine.js';

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

// The ring around the level: pale grey, filling with the child's colour on the way to the next surprise.
export const levelRing = (frac) => `<svg viewBox="0 0 48 48" class="lv-ring" aria-hidden="true"><circle class="base" cx="24" cy="24" r="20" stroke-width="6"/>${frac > 0 ? `<circle class="fill" cx="24" cy="24" r="20" stroke-width="6" stroke-linecap="round" pathLength="100" stroke-dasharray="${Math.max(3, Math.round(frac * 100))} 100" transform="rotate(-90 24 24)"/>` : ''}</svg>`;

// The numbers along the top of the home screen: the user asked for more than one (2026-12-08). The
// level, in its ring, then stars, things learned and, from kindergarten up, the two scores (the
// same as the grown-ups' report); a child without scores sees skills mastered and books read
// instead, if any. Five at most, so they fit a phone. The whole row is one button: My World.
export function statsBar(player) {
  const lv = levelOf(player), sum = growthSummary(player);
  const skills = sum.learned.filter((s) => !s.f).length, books = (player.books || []).length;
  const chip = (cls, icon, n, label) => ({ label: `${n} ${label}`, html: `<span class="sb-chip ${cls}"><span class="n"><i>${icon}</i>${n}</span><small>${label}</small></span>` });
  const scores = scoresShown(player) ? ['math', 'reading'].map((s) => subjectScores(player, s)).filter((sc) => sc.ready) : [];
  const chips = [
    { label: `level ${lv.level}`, html: `<span class="sb-chip sb-lv"><span class="lv">${levelRing(lv.frac)}<b>${lv.level}</b></span><small>level</small></span>` },
    chip('sb-stars', '⭐', (player.stars || 0).toLocaleString(), 'stars'),
    chip('sb-learned', '🌱', lv.learned.toLocaleString(), 'learned'),
    ...scores.map((sc) => chip(`sb-score sb-${sc.subject}`, sc.icon, sc.score ?? esc(sc.label), sc.subject)),
    ...(skills ? [chip('sb-skills', '🏅', skills, 'skills')] : []),
    ...(books ? [chip('sb-books', '📚', books, 'books')] : []),
  ].slice(0, 5);
  return `<button class="me-btn stats-bar" aria-label="My World: ${chips.map((c) => c.label).join(', ')}">${chips.map((c) => c.html).join('')}<i class="sb-go" aria-hidden="true">›</i></button>`;
}

// onBack: home. onGrowth(subject?): the growth page (a subject: its scores open). onStickers: the
// sticker book. onGifts: the presents. Each of those comes back here. gifts: presents waiting.
export function showWorld(root, player, { onBack, onGrowth, onStickers, onGifts, gifts = 0 }) {
  stopSpeech();
  const lv = levelOf(player);
  const pet = player.pet ? loadPet(player) : null;
  const hall = pet?.family.length ? castleHall(pet.family) : null;
  root.innerHTML = `<div class="screen world" style="--c:${player.color}">
    <header class="home-top"><button class="back" aria-label="Back">‹</button><div class="me"><span class="av">${player.avatar}</span><b>${esc(player.name)}'s world</b></div></header>
    <div class="w-body">
      ${levelCard(player, lv, gifts)}
      ${doingCard(player, lv)}
      ${monstersCard(pet, hall)}
      ${rocketCard(player)}
      ${chessCard(player)}
      ${stickersCard(player)}
    </div></div>`;
  const tapThen = (fn) => () => { sfx.tap(); stopSpeech(); fn(); };
  $('.back', root).addEventListener('click', tapThen(onBack));
  $('.w-ring', root).addEventListener('click', () => { sfx.tap(); speakParts([WORLD.levelIs(lv.level), WORLD.toNext(lv.left)]); });
  $('.w-gifts', root)?.addEventListener('click', tapThen(onGifts));
  $$('.w-score', root).forEach((b) => b.addEventListener('click', tapThen(() => onGrowth(b.dataset.s))));
  $$('.grow-btn, .w-learned, .w-skills, .w-books', root).forEach((b) => b.addEventListener('click', tapThen(() => onGrowth())));
  $$('.stars-btn, .w-stars', root).forEach((b) => b.addEventListener('click', tapThen(onStickers)));
  const news = $('.w-monsters .mh-news', root);
  $$('.w-monsters .mwalker', root).forEach((b) => b.addEventListener('click', () => castleTap(b, hall.shown[+b.dataset.i], news)));
  castleLife($('.w-monsters .mhall', root)); // they stroll, greet, and can be picked up
  speak(WORLD.open);
}

// The level, the surprises it has brought so far, and the presents waiting.
function levelCard(player, lv, gifts) {
  const got = loadMs(player).got.map((g) => unlockOf(g.id)).filter(Boolean);
  return `<section class="w-card w-level">
    <button class="w-ring" aria-label="Level ${lv.level}">${levelRing(lv.frac)}<b>${lv.level}</b></button>
    <div class="w-lv"><h2>Level ${lv.level}</h2><p>${plural(lv.left, 'more thing', 'more things')} to learn for your next surprise!</p>
      ${got.length ? `<div class="w-got" aria-label="Surprises so far">${got.map((u) => `<span title="${esc(u.title)}">${u.icon}</span>`).join('')}</div>` : '<p class="muted small">Every letter, fact, word, story and book you learn counts.</p>'}</div>
    ${gifts ? `<button class="w-gifts"><i>🎁</i> Open your presents <b>${gifts}</b></button>` : ''}
  </section>`;
}

// 📈 The numbers: stars, things learned, the two scores (from kindergarten up: scores.js, the same as
// the grown-ups' report), skills mastered and books read. Each opens the growth page (stars: the stickers).
function doingCard(player, lv) {
  const sum = growthSummary(player), skills = sum.learned.filter((s) => !s.f).length, books = (player.books || []).length;
  const stat = (cls, icon, n, label, s = '') => `<button class="w-stat ${cls}"${s ? ` data-s="${s}"` : ''}><span>${icon}</span><b>${n}</b><small>${label}</small></button>`;
  const scores = scoresShown(player) ? ['math', 'reading'].map((s) => { const sc = subjectScores(player, s); return sc.ready ? stat('w-score', sc.icon, sc.score ?? esc(sc.label), `${sc.name} score`, s) : ''; }).join('') : '';
  return `<section class="w-card w-doing"><h3>📈 How I'm doing</h3><div class="w-stats">
    ${stat('w-stars', '⭐', (player.stars || 0).toLocaleString(), 'stars')}
    ${stat('w-learned', '🌱', lv.learned.toLocaleString(), 'things learned')}
    ${scores}
    ${skills ? stat('w-skills', '🏅', skills, skills === 1 ? 'skill mastered' : 'skills mastered') : ''}
    ${books ? stat('w-books', '📚', books, books === 1 ? 'book read' : 'books read') : ''}
    </div><button class="w-more grow-btn">🌱 See everything I learned</button></section>`;
}

// 👾 The monster being raised, and the castle's hall with the grown-ups.
function monstersCard(pet, hall) {
  if (!pet) return '<section class="w-card w-monsters"><h3>👾 My monsters</h3><p class="muted">Play Monster Munch to get a monster egg!</p></section>';
  const m = pet.cur, fam = pet.family, egg = isEgg(m);
  const name = egg ? 'Your egg' : esc(m.name || 'Your monster');
  const now = egg ? 'is keeping warm' : { baby: 'is a baby', kid: 'is a little monster', big: 'is a big monster' }[stageOf(m).id] || 'is all grown up';
  return `<section class="w-card w-monsters"><h3><span>👾 My monsters</span>${fam.length ? `<small>${plural(fam.length, 'monster')} in the castle${hall.rare ? ` · ${hall.rare} rare ✨` : ''}</small>` : ''}</h3>
    <div class="w-pet"><span class="w-pet-art">${egg ? eggSVG(m) : monsterSVG(m, { big: true })}</span><p><b>${name}</b><small>${now}</small></p></div>
    ${hall ? hall.html : `<p class="muted">When ${egg ? 'your monster' : name} grows up, it moves into the Monster Castle 🏰.</p>`}
  </section>`;
}

// 🚀 The rocket as built, where it's flying, and the friends met on the way.
function rocketCard(player) {
  if (!player.trip) return '<section class="w-card w-rocket"><h3>🚀 My rocket</h3><p class="muted">Play Rocket Ride to build your rocket!</p></section>';
  const t = loadTrip(player), to = target(t), parts = Math.max(0, t.owned.length - 4); // past the four it starts with
  const friends = t.friends.slice(-6).reverse();
  return `<section class="w-card w-rocket"><h3><span>🚀 My rocket</span>${parts ? `<small>${plural(parts, 'new part')}</small>` : ''}</h3>
    <div class="w-rkt"><span class="w-ship">${rocketSVG(t.parts)}</span><span class="w-to">${planetSVG(to.id)}</span></div>
    <p>Flying to <b>${esc(to.short || to.name)}</b>${t.friends.length ? ` · met ${plural(t.friends.length, 'space friend')}` : ''}</p>
    ${friends.length ? `<div class="w-aliens">${friends.map((f) => `<span title="${esc(f.name)}">${alienSVG(f, { cls: 'mini' })}</span>`).join('')}</div>` : ''}
  </section>`;
}

// ♞ The animals to play, weakest first: open, or still locked (🔒); and the chess badges won.
function chessCard(player) {
  const s = player.chess || {}, rec = s.rec || {}, all = player.settings?.chessMode === 'open';
  const animals = [...OPPONENTS.map((o, i) => ({ o, open: all || isUnlocked(rec, i) })), ...GUESTS.map((o) => ({ o, open: all || isOpen(player, o.ms) }))]
    .sort((a, b) => (a.o.rating || 0) - (b.o.rating || 0));
  const wins = Object.values(rec).reduce((a, r) => a + (r.w || 0), 0);
  const badges = BADGES.filter((b) => s.badges?.[b.id]);
  return `<section class="w-card w-chess"><h3><span>♞ Chess friends</span>${wins ? `<small>${plural(wins, 'win')}</small>` : ''}</h3>
    <div class="w-animals">${animals.map(({ o, open }) => `<span class="w-animal${open ? '' : ' locked'}"><i>${o.emoji}</i><small>${open ? esc(o.name) : '🔒'}</small></span>`).join('')}</div>
    ${badges.length ? `<div class="w-badges" aria-label="Chess badges">${badges.map((b) => `<span title="${esc(b.name)}">${b.icon}</span>`).join('')}</div>` : ''}
  </section>`;
}

// 📒 Stickers, treasures, bubble friends and team prizes: the newest, how many, and the book.
function stickersCard(player) {
  const stickers = player.stickers || [], next = STICKER_EVERY - ((player.stars || 0) % STICKER_EVERY);
  const counts = [
    [stickers.length, 'sticker'], [new Set((player.treasures || []).map((x) => x.e)).size, 'treasure'],
    [Object.keys(player.balloons?.friends || {}).length, 'bubble friend'], [(player.team?.stickers || []).length, 'team sticker'],
    [(player.team?.trophies || []).length, 'trophy', 'trophies'],
  ].filter(([n]) => n).map(([n, one, many]) => plural(n, one, many));
  return `<section class="w-card w-stickers"><h3>📒 Stickers & treasures</h3>
    ${stickers.length ? `<div class="w-strip">${stickers.slice(-14).reverse().map((e) => `<span>${e}</span>`).join('')}</div>` : ''}
    <p>${counts.join(' · ') || 'No stickers yet: every star brings you closer!'}</p>
    <p class="muted small">⭐ ${plural(next, 'more star')} for a new sticker</p>
    <button class="w-more stars-btn">📒 Open my sticker book</button></section>`;
}
