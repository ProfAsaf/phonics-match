// My World: everything a child has done and found, one tap from their home screen (the numbers along
// its top). The user asked for it on 2026-12-08: "one click where they can see how they're doing and
// things unlocked, and also their monsters and space ships and unlocked chess characters". On
// 2026-12-09 they asked for it to be a place, there from the first day: "the 'space' where the
// monsters and everything else are should be there from the start ... at least a meadow should be
// there to start with", "obvious to kids they can click there to see all their things", and
// "everything be in icon in the 'world'". So it is one picture, a meadow (meadow.js), with each thing
// standing in it, to tap:
// - the sun, around the level (milestones.js levelOf): the level, the surprises so far, the numbers
// - the monster being raised, or its egg in a nest (an empty nest before Monster Munch): about it
// - the Monster Castle on the hill, a part more as monsters move in (dashed before the first): who
//   lives there. Its grown-ups are out on the meadow: they stroll, greet and can be carried, and a
//   tap says hello, or the surprise a sparkly one got (castle.js)
// - the rocket on its launch pad (faint before Rocket Ride): where it's flying, the friends met
// - the chess table, with the animals who play: every animal, open or still locked, and the badges
// - the cups won, on a tree stump (a faint one before the first): the cup being played for, and all eight (cup-ui.js)
// - the garden (things learned) and the books (read with a grown-up): the growth page. The
//   signpost (the two scores, from kindergarten up, and skills mastered): the growth page at it
// - the sticker book, open at the newest stickers (stars): the sticker book
// - the model from Royal Runway, once picked, in the last look that walked: the lookbook
// - the presents, while any wait; and the bubble friends from Balloon Pop, floating in the sky
// The hills behind are Balloon Pop's, and grow with the level as Balloon Pop's do (hills.js GROW).
// Every page opened here comes back here.
import { speak, speakParts, stopSpeech } from './speech.js';
import { sfx } from './sfx.js';
import { $, $$, esc, toast } from './ui.js';
import { WORLD, RUNWAY } from './lines.js';
import { myModel, lookbook } from './runway-book.js';
import { levelOf, loadMs, unlockOf, isOpen } from './milestones.js';
import { growthSummary } from './growth.js';
import { scoresShown, subjectScores } from './scores.js';
import { loadPet, isEgg, stageOf, favourites } from './monster-pet.js';
import { monsterSVG, eggSVG } from './monster-art.js';
import { castleWalkers, castleTap, castleLife } from './castle.js';
import { loadTrip, target } from './space.js';
import { rocketSVG, planetSVG, alienSVG } from './space-art.js';
import { OPPONENTS, GUESTS, WHITE, BLACK, KNIGHT, PAWN } from './chess.js';
import { pieceSVG } from './chess-pieces.js';
import { isOpenIn, raceSummary, BADGES } from './chess-rewards.js';
import { skyArt, FLOWER } from './art.js';
import { GROW, growArt } from './hills.js';
import { pic } from './pictures.js';
import { openCup, standHTML } from './cup-ui.js';
import { castleSVG, castleNext, onRidge, PAD, tableSVG, BED, NEST, GHOST_EGG, BOOK, PATH, SUN, TUFT, presentTree } from './meadow.js';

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
  const pet = player.pet ? loadPet(player) : null, fam = pet?.family || [];
  const walk = castleWalkers(fam, innerWidth < 600 ? 6 : 10);
  const grow = growArt(lv.level, GROW.map((g) => g.id), ['castle', 'house']); // the castle is the monsters'; the house would stand in front of it
  root.innerHTML = `<div class="screen world" style="--c:${player.color}">
    <header class="home-top"><button class="back" aria-label="Back">‹</button><div class="me"><span class="av">${player.avatar}</span><b>${esc(player.name)}'s world</b></div></header>
    <div class="w-scene">
      <div class="scene sky w-sky${grow.rainbow ? ' grow-rainbow' : ''}">${skyArt()}<div class="w-ground">${PATH}${groundArt()}</div></div>
      <button class="w-sun w-ring" style="--i:0" aria-label="Level ${lv.level}">${SUN}<span class="lv">${levelRing(lv.frac)}<b>${lv.level}</b></span></button>
      ${bubblesHTML(player)}${chessHTML(player)}${signHTML(player)}${standHTML(player, at('cups', 5))}${gardenHTML(lv)}
      <div class="w-walk">${walk.html}</div>
      <button class="w-thing w-tree w-gifts${gifts ? '' : ' none'}" style="${at('tree', 6)}" aria-label="${gifts ? `Presents: ${gifts}` : 'The present tree'}">${presentTree(gifts)}${gifts ? `<b class="w-tag">🎁 ${gifts}</b>` : ''}</button>
      ${petHTML(pet)}${modelHTML(player)}${booksHTML(player)}${stickerBookHTML(player)}
    </div></div>`;
  const S = $('.w-scene', root), hills = $('.w-sky .hills', S);
  // the hills: what the level grew there, the castle (behind the trees in front of it) and the rocket
  hills.insertAdjacentHTML('beforebegin', `<div class="grow-sky">${grow.sky}</div>`);
  $('.land', hills).insertAdjacentHTML('afterend', castleHTML(fam));
  hills.insertAdjacentHTML('beforeend', grow.ground + rocketHTML(player));

  const tapThen = (fn) => () => { sfx.tap(); stopSpeech(); fn(); };
  const open = (fn) => () => { sfx.tap(); fn(); };
  $('.back', root).addEventListener('click', tapThen(onBack));
  $('.w-sun', S).addEventListener('click', open(() => levelSheet(root, player, lv, { onGrowth, onStickers })));
  $('.w-pet', S).addEventListener('click', open(() => { hop($('.w-pet', S)); petSheet(root, pet); }));
  $('.w-model', S)?.addEventListener('click', open(() => modelSheet(root, player, $('.w-model', S))));
  $('.w-castle', S).addEventListener('click', open(() => castleSheet(root, pet)));
  $('.w-rocket', S).addEventListener('click', open(() => rocketSheet(root, player)));
  $('.w-chess', S).addEventListener('click', open(() => chessSheet(root, player)));
  $('.w-garden', S).addEventListener('click', tapThen(() => onGrowth()));
  $('.w-cups', S)?.addEventListener('click', open(() => openCup(root, player, { onEnd: () => showWorld(root, player, { onBack, onGrowth, onStickers, onGifts, gifts }) })));
  $$('.w-score', S).forEach((b) => b.addEventListener('click', tapThen(() => onGrowth(b.dataset.s))));
  $$('.w-skills, .w-books', S).forEach((b) => b.addEventListener('click', tapThen(() => onGrowth())));
  $('.w-stickers', S).addEventListener('click', tapThen(onStickers));
  $('.w-gifts', S).addEventListener('click', gifts ? tapThen(onGifts) : open(() => { hop($('.w-gifts', S)); treeSheet(root); }));
  $$('.w-bub', S).forEach((b) => b.addEventListener('click', () => { sfx.bubble(); hop(b); }));
  $$('.w-walk .mwalker', S).forEach((b) => b.addEventListener('click', () => castleTap(b, walk.shown[+b.dataset.i], (line) => toast(line, 4200))));
  castleLife($('.w-walk', S)); // they stroll, greet, and can be picked up
  speak(WORLD.open);
}

// Where each thing on the meadow stands: [middle, % across; foot, % up from the bottom; width, in
// hundredths of the scene's shorter side], and its turn (i) as the things pop up one by one.
const AT = {
  chess: [17, 27, 23], sign: [56, 28.5, 16], garden: [83, 25, 27], cups: [75.5, 35.5, 14],
  tree: [13, 2.5, 24], pet: [40, 2.5, 26], model: [65.5, 14.5, 15], books: [64, 3.5, 12], book: [85, 2.5, 24],
};
const at = (id, i) => { const [x, b, w] = AT[id]; return `--x:${x}%;--b:${b}%;--w:${w};--i:${i}`; };
const hop = (el) => { el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); setTimeout(() => el.classList.remove('hop'), 700); };

// flowers and tufts of grass about the meadow: [% across, % up the meadow, size]
const GROUND = [[5, 40, 7, 'f'], [29, 47, 6, 'f'], [47, 72, 5, 'f'], [72, 45, 6, 'f'], [96, 33, 7, 'f'], [23, 9, 8, 'f'], [76, 17, 7, 'f'],
  [12, 62, 4, 't'], [36, 30, 5, 't'], [61, 58, 4, 't'], [90, 66, 4, 't'], [52, 20, 5, 't'], [3, 14, 6, 't'], [69, 85, 3, 't'], [21, 80, 3, 't']];
const groundArt = () => GROUND.map(([x, y, h, k]) => (k === 'f'
  ? `<i class="pr flower" style="left:${x}%;bottom:${y}%;height:${h}%">${FLOWER}</i>`
  : `<i class="w-tuft" style="left:${x}%;bottom:${y}%;--h:${h}">${TUFT}</i>`)).join('');

// Bubble friends (Balloon Pop) float in the sky: the newest four.
const BUBS = [[42, 4], [58, 12], [70, 22], [52, 24]]; // clear of the sun, the castle's towers and the kite
function bubblesHTML(player) {
  const f = player.balloons?.friends || {}, list = Object.keys(f).filter((e) => f[e] > 0).slice(-BUBS.length);
  return list.map((e, i) => `<button class="w-bub" style="left:${BUBS[i][0]}%;top:${BUBS[i][1]}%;--dl:-${(i * 1.3).toFixed(1)}s;--i:${i + 1}" aria-label="A bubble friend">${e}</button>`).join('');
}

// The Monster Castle stands on the far hill, the rocket on the near one (both inside the hills).
function castleHTML(fam) {
  const n = fam.length;
  return `<button class="w-thing w-castle${n ? '' : ' none'}" style="--x:30%;--b:${onRidge('far', 0.3, 1)}%;--w:27;--i:1" aria-label="${n ? `Monster Castle: ${plural(n, 'monster')}` : 'The Monster Castle, still to come'}">${castleSVG(n)}${n ? `<b class="w-tag">👾 ${n}</b>` : ''}</button>`;
}
function rocketHTML(player) {
  const parts = player.trip ? loadTrip(player).parts : {};
  return `<button class="w-thing w-rocket${player.trip ? '' : ' none'}" style="--x:88%;--b:${onRidge('near', 0.88, 2)}%;--w:17;--i:2" aria-label="${player.trip ? 'My rocket' : 'A rocket, still to come'}"><span class="w-ship">${rocketSVG(parts)}</span><span class="w-pad">${PAD}</span></button>`;
}

// ♞ The animals to play, weakest first: open, or still locked; the wins; the chess badges won.
function chessInfo(player) {
  const s = player.chess || {}, rec = s.rec || {}, all = player.settings?.chessMode === 'open';
  const animals = [...OPPONENTS.map((o, i) => ({ o, open: all || isOpenIn('race', s, i) })), ...GUESTS.map((o) => ({ o, open: all || isOpen(player, o.ms) }))]
    .sort((a, b) => (a.o.rating || 0) - (b.o.rating || 0));
  return { animals, wins: Object.values(rec).reduce((a, r) => a + (r.w || 0), 0) + raceSummary(s).won, badges: BADGES.filter((b) => s.badges?.[b.id]) };
}
function chessHTML(player) {
  const open = chessInfo(player).animals.filter((a) => a.open).slice(-3).reverse(); // the strongest three who play
  return `<button class="w-thing w-chess" style="${at('chess', 3)}" aria-label="Chess friends">${tableSVG()}
    <span class="w-piece p1">${pieceSVG(WHITE | KNIGHT)}</span><span class="w-piece p2">${pieceSVG(BLACK | PAWN)}</span>
    ${open.map(({ o }, i) => `<i class="w-an a${i}">${o.emoji}</i>`).join('')}</button>`;
}

// 🪧 The two scores (from kindergarten up: scores.js, the same as the grown-ups' report) and skills
// mastered, on a signpost; none yet, no signpost.
function signHTML(player) {
  const skills = growthSummary(player).learned.filter((s) => !s.f).length;
  const scores = scoresShown(player) ? ['math', 'reading'].map((s) => subjectScores(player, s)).filter((sc) => sc.ready) : [];
  const boards = [
    ...scores.map((sc) => `<button class="w-board w-score" data-s="${sc.subject}" aria-label="${esc(sc.name)} score">${sc.icon}<b>${sc.score ?? esc(sc.label)}</b></button>`),
    ...(skills ? [`<button class="w-board w-skills" aria-label="${plural(skills, 'skill')} mastered">🏅<b>${skills}</b></button>`] : []),
  ];
  return boards.length ? `<div class="w-thing w-sign" style="${at('sign', 4)}"><i class="w-post"></i>${boards.join('')}</div>` : '';
}

// 🌱 The garden: a flower for every few things learned (two sprouts before the first).
const FLOWERS = ['🌷', '🌼', '🌻', '🌸', '🌺', '🌷', '🌼'];
function gardenHTML(lv) {
  const n = lv.learned ? Math.min(FLOWERS.length, 1 + Math.floor(lv.learned / 8)) : 0, grow = n ? FLOWERS.slice(0, n) : ['🌱', '🌱'];
  return `<button class="w-thing w-garden grow-btn" style="${at('garden', 5)}" aria-label="Things learned: ${lv.learned}">
    <span class="w-plants">${grow.map((e, i) => `<i style="--k:${i};--n:${grow.length}">${e}</i>`).join('')}</span>${BED}<b class="w-tag">🌱 ${lv.learned.toLocaleString()}</b></button>`;
}

// 👾 The monster being raised (as big as it has grown), or its egg in the nest, or an empty nest.
function petHTML(pet) {
  const m = pet?.cur;
  if (!m) return `<button class="w-thing w-pet none" style="${at('pet', 7)}" aria-label="No monster yet"><span class="w-nest">${NEST}</span><span class="w-egg">${GHOST_EGG}</span></button>`;
  if (isEgg(m)) return `<button class="w-thing w-pet egg" style="${at('pet', 7)}" aria-label="My monster egg"><span class="w-nest">${NEST}</span><span class="w-egg">${eggSVG(m)}</span></button>`;
  return `<button class="w-thing w-pet" style="${at('pet', 7)};--sc:${stageOf(m).scale}" aria-label="${esc(m.name || 'My monster')}"><span class="w-mon">${monsterSVG(m, { big: true })}</span>${m.name ? `<b class="w-tag">${esc(m.name)}</b>` : ''}</button>`;
}

// 👗 The model from Royal Runway, in the last look that walked, and how many shows; none picked yet, none here.
function modelHTML(player) {
  const art = myModel(player, { pose: 'wave' }), n = player.runway?.shows || 0;
  return art ? `<button class="w-thing w-model" style="${at('model', 7)}" aria-label="My model">${art}${n ? `<b class="w-tag">${pic('👗')} ${n}</b>` : ''}</button>` : '';
}

// 📚 Books read with a grown-up (on the growth page's bookshelf); none yet, none here.
function booksHTML(player) {
  const n = (player.books || []).length;
  return n ? `<button class="w-thing w-books" style="${at('books', 8)}" aria-label="${plural(n, 'book')} read"><span class="w-books-art">📚</span><b class="w-tag">${n}</b></button>` : '';
}

// 📒 The sticker book, open at the newest stickers, and the stars that bring them.
function stickerBookHTML(player) {
  const st = (player.stickers || []).slice(-4).reverse(), stars = player.stars || 0;
  return `<button class="w-thing w-stickers stars-btn" style="${at('book', 9)}" aria-label="Sticker book: ${plural(stars, 'star')}">${BOOK}${st.map((e, i) => `<i class="w-st s${i}">${e}</i>`).join('')}<b class="w-tag">⭐ ${stars.toLocaleString()}</b></button>`;
}

// ======================================================================== what a tap opens
// A thing's details, on a sheet over the meadow. OK, or a tap beside it, closes it. say: a line, or
// lines one after another.
function sheet(root, cls, html, say) {
  stopSpeech();
  const el = document.createElement('div');
  el.className = `sheet-wrap w-sheet ${cls}`;
  el.innerHTML = `<div class="sheet">${html}<button class="btn primary big w-ok">OK</button></div>`;
  ($('.screen.world', root) || root).appendChild(el); // inside the screen: its colour (--c) reaches the sheet
  const close = () => { stopSpeech(); el.remove(); };
  el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('.w-ok')) { sfx.tap(); close(); } });
  if (Array.isArray(say)) speakParts(say); else if (say) speak(say);
  return { el, close };
}

// ☀️ The level, the surprises it has brought, and the numbers: stars (the sticker book), things
// learned, the two scores, skills mastered and books read (the growth page).
function levelSheet(root, player, lv, { onGrowth, onStickers }) {
  const got = loadMs(player).got.map((g) => unlockOf(g.id)).filter(Boolean);
  const skills = growthSummary(player).learned.filter((s) => !s.f).length, books = (player.books || []).length;
  const stat = (cls, icon, n, label, data = '') => `<button class="w-stat ${cls}"${data}><span>${icon}</span><b>${n}</b><small>${label}</small></button>`;
  const scores = scoresShown(player) ? ['math', 'reading'].map((s) => { const sc = subjectScores(player, s); return sc.ready ? stat('w-score', sc.icon, sc.score ?? esc(sc.label), `${sc.name} score`, ` data-s="${s}"`) : ''; }).join('') : '';
  const { el, close } = sheet(root, 'ws-level', `<div class="ws-head"><span class="lv ws-ring">${levelRing(lv.frac)}<b>${lv.level}</b></span>
      <div><h2>Level ${lv.level}</h2><p>${plural(lv.left, 'more thing', 'more things')} to learn for your next surprise!</p></div></div>
    ${got.length ? `<div class="w-got" aria-label="Surprises so far">${got.map((u) => `<span title="${esc(u.title)}">${u.icon}</span>`).join('')}</div>` : '<p class="muted">Every letter, fact, word, story and book you learn counts.</p>'}
    <div class="w-stats">
      ${stat('w-stars', '⭐', (player.stars || 0).toLocaleString(), 'stars', ' data-go="stickers"')}
      ${stat('w-learned', '🌱', lv.learned.toLocaleString(), 'things learned')}
      ${scores}
      ${skills ? stat('w-skills', '🏅', skills, skills === 1 ? 'skill mastered' : 'skills mastered') : ''}
      ${books ? stat('w-books', '📚', books, books === 1 ? 'book read' : 'books read') : ''}
    </div>`, [WORLD.levelIs(lv.level), WORLD.toNext(lv.left)]);
  $$('.w-stat', el).forEach((b) => b.addEventListener('click', () => { sfx.tap(); close(); if (b.dataset.go === 'stickers') onStickers(); else onGrowth(b.dataset.s || null); }));
}

// 👾 The monster: what it is now, what it likes, and what comes next.
// 🎁 The present tree, with nothing under it yet (presents open from the meadow, app.js openGifts).
function treeSheet(root) {
  return sheet(root, 'ws-tree', `<div class="ws-art ws-tree">${presentTree(3)}</div><h2>The present tree</h2><p>Presents for you land under it: new things for your games, surprises as you learn, and team prizes!</p>`, WORLD.tree);
}

function petSheet(root, pet) {
  const m = pet?.cur;
  if (!m) return sheet(root, 'ws-pet', `<div class="ws-art ws-nest"><span class="w-nest">${NEST}</span><span class="w-egg">${GHOST_EGG}</span></div><h2>A nest for your monster</h2><p>Play Monster Munch to get a monster egg!</p>`, WORLD.noPet);
  if (isEgg(m)) return sheet(root, 'ws-pet', `<div class="ws-art ws-egg">${eggSVG(m)}</div><h2>Your monster egg</h2><p>Answer questions to keep it warm, and it hatches!</p>`, WORLD.egg);
  const name = esc(m.name || 'Your monster'), fav = favourites(m).slice(0, 3);
  const now = { baby: 'is a baby', kid: 'is a little monster', big: 'is a big monster' }[stageOf(m).id] || 'is all grown up';
  return sheet(root, 'ws-pet', `<div class="ws-art">${monsterSVG(m, { big: true })}</div><h2>${name}</h2>
    <p>${name} ${now}.${fav.length ? ` Loves ${fav.map((f) => f.emoji).join(' ')}` : ''}</p>
    <p class="muted">Feed it in Monster Munch to help it grow. When it grows up, it moves into the Monster Castle 🏰.</p>`, WORLD.pet);
}

// 👗 The lookbook: every look that walked, the rank, and the choice of model.
function modelSheet(root, player, thing) {
  const s = sheet(root, 'ws-model', '<div class="rw-pages"></div>', player.runway.looks?.length ? RUNWAY.world : '');
  lookbook($('.rw-pages', s.el), player, { onModel: () => { $('.rw-doll', thing).outerHTML = myModel(player, { pose: 'wave' }); } });
  return s;
}

// 🏰 The Monster Castle: who lives there, and how many more make it grow.
function castleSheet(root, pet) {
  const fam = pet?.family || [], n = fam.length, next = castleNext(n);
  const art = `<div class="ws-art ws-castle">${castleSVG(n)}</div>`;
  if (!n) {
    const who = pet?.cur && !isEgg(pet.cur) && pet.cur.name ? esc(pet.cur.name) : 'your monster';
    return sheet(root, 'ws-castle-sheet', `${art}<h2>The Monster Castle</h2><p>When ${who} grows up, it moves in here, and the castle starts to grow!</p>`, WORLD.castleSoon);
  }
  const rare = fam.filter((f) => f.trait).length;
  return sheet(root, 'ws-castle-sheet', `${art}<h2>The Monster Castle</h2>
    <p>${plural(n, 'monster lives', 'monsters live')} here${rare ? ` (${rare} rare ✨)` : ''}.${next ? ` When ${plural(next - n, 'more moves', 'more move')} in, the castle grows!` : ''}</p>
    <div class="ws-fam">${[...fam].reverse().slice(0, 40).map((f) => `<span>${monsterSVG(f, { cls: 'mini', big: true })}<small>${esc(f.name || '')}</small></span>`).join('')}</div>`, WORLD.castle);
}

// 🚀 The rocket as built, where it's flying, and the friends met on the way.
function rocketSheet(root, player) {
  if (!player.trip) return sheet(root, 'ws-rocket', `<div class="w-rkt none"><span class="w-ship">${rocketSVG()}</span></div><h2>A rocket, still to come</h2><p>Play Rocket Ride to build your rocket!</p>`, WORLD.noRocket);
  const t = loadTrip(player), to = target(t), parts = Math.max(0, t.owned.length - 4); // past the four it starts with
  const met = [...t.friends].reverse();
  const bits = [t.flights ? plural(t.flights, 'trip') : '', parts ? plural(parts, 'new part') : '', met.length ? `met ${plural(met.length, 'space friend')}` : ''].filter(Boolean);
  return sheet(root, 'ws-rocket', `<div class="w-rkt"><span class="w-ship">${rocketSVG(t.parts)}</span><span class="w-to">${planetSVG(to.id)}</span></div>
    <h2>Flying to ${esc(to.short || to.name)}</h2>${bits.length ? `<p>${bits.join(' · ')}</p>` : ''}
    ${met.length ? `<div class="w-aliens">${met.slice(0, 24).map((f) => `<span>${alienSVG(f, { cls: 'mini' })}<small>${esc(f.name)}</small></span>`).join('')}</div>` : ''}`, WORLD.rocket);
}

// ♞ Every chess animal, open or still locked, the wins, and the badges.
function chessSheet(root, player) {
  const { animals, wins, badges } = chessInfo(player);
  return sheet(root, 'ws-chess', `<h2>♞ Chess friends</h2>${wins ? `<p>${plural(wins, 'win')} so far</p>` : '<p>Who will you play first?</p>'}
    <div class="w-animals">${animals.map(({ o, open }) => `<span class="w-animal${open ? '' : ' locked'}"><i>${o.emoji}</i><small>${open ? esc(o.name) : '🔒'}</small></span>`).join('')}</div>
    ${badges.length ? `<div class="w-badges" aria-label="Chess badges">${badges.map((b) => `<span title="${esc(b.name)}">${b.icon}</span>`).join('')}</div>` : ''}`, WORLD.chess);
}
