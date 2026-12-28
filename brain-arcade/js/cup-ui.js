// The cups on the screens (cup.js has the rules, cup-art.js the drawings, css/cup.css the looks):
// - the button at the top of the home screen: the cup, the child's place, the rounds to go
// - the standings: everyone on steps, the first one highest, so that a child who doesn't read yet sees who is in front. They
//   are on every results card, as they were before the round, and then the stars go up and whoever passed someone hops up
// - the sheet behind both: what to do to win, the standings, and the shelf with all eight cups
// - the ending, once the last round is played: the same steps, bigger, who won the cup and why. Until then the results card
//   keeps the standings to itself, so that a child who was in front doesn't take the cup for won
// - in My World, a stand with the cups won.
import { CUPS, NTH, cupOf, cupOver, cupResult, cupsOn, cupsWon, endCup, gapLine, leftLine, loadCup, placeOf, rivalsOf, roundsLeft, shelf, standings, whyLine } from './cup.js';
import { cupSVG } from './cup-art.js';
import { animal, pic } from './pictures.js';
import { store } from './store.js';
import { speak, stopSpeech } from './speech.js';
import { sfx } from './sfx.js';
import { $, $$, anyTap, burst, esc, wait } from './ui.js';
import { CUP } from './lines.js';

const plural = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
const nameOf = (r, player) => (r.you ? player.name : r.name);
const list = (names) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

// The steps. rows: where everyone stands (cup.js standings). Everyone keeps their own column in the page; --p is the place
// from the left and --k how many steps up, so a change of place is a move (css/cup.css). flat: all on the same ground, as
// before the first star; hide: how many stars isn't said yet.
const SIZE = { 'pal-kangaroo': 1.18, 'pal-duck': 1.1, 'pal-robot': 1.08, 'pal-elephant': 0.94, 'pal-axolotl': 0.92, 'pal-snail': 0.92, '🐰': 1.15 }; // so that a thin one and a wide one look as if they go together
function stepsHTML(player, rows, { flat = !rows.some((r) => r.stars > 0), hide = false } = {}) {
  const n = rows.length;
  return `<div class="cs${flat ? ' ready' : ''}" style="--n:${n}" aria-hidden="true">
    ${rows.map((_, k) => `<i class="cs-step s${k + 1}" style="--p:${k};--k:${n - 1 - k}"><b>${k + 1}</b></i>`).join('')}
    ${rows.map((r) => `<span class="cs-who${r.you ? ' you' : ''}" data-id="${r.id}" style="--p:${r.place - 1};--k:${n - r.place};--z:${SIZE[r.you ? player.avatar : r.id] || 1}"><span class="cs-ani">${r.you ? player.avatar : animal(r.id)}</span><span class="cs-plus"></span><span class="cs-stars">${pic('⭐')}<b>${hide ? '?' : r.stars}</b></span><small>${esc(nameOf(r, player))}</small></span>`).join('')}
  </div>`;
}
// From where everyone stood to where they stand now: the new stars, then the places.
async function moveSteps(el, rows, { slow = 1 } = {}) {
  const cs = $('.cs', el), of = (r) => $(`.cs-who[data-id="${r.id}"]`, cs), here = () => document.body.contains(cs), flat = cs.classList.contains('ready');
  for (const r of rows) { const w = of(r); $('.cs-plus', w).textContent = r.plus ? `+${r.plus}` : ''; $('.cs-stars b', w).textContent = r.stars; }
  cs.classList.add('plus');
  sfx.star();
  await wait(1000 * slow);
  if (!here()) return false;
  const moved = rows.filter((r) => +of(r).style.getPropertyValue('--p') !== r.place - 1);
  cs.classList.remove('plus', 'ready');
  for (const r of rows) { const w = of(r); w.style.setProperty('--p', r.place - 1); w.style.setProperty('--k', rows.length - r.place); }
  for (const r of moved) of(r).classList.add('hop');
  if (moved.length || flat) { sfx.tap(); await wait(800 * slow); }
  return here();
}

const dots = (cup) => { const c = cupOf(cup.lvl), done = c.rounds - roundsLeft(cup); return `<span class="cu-dots" aria-hidden="true">${Array.from({ length: c.rounds }, (_, i) => `<i class="${i < done ? 'on' : ''}"></i>`).join('')}</span>`; };
const headHTML = (cup) => `<span class="cu-head">${cupSVG(cup.lvl)}<b>${cupOf(cup.lvl).name}</b>${dots(cup)}</span>`;
const lineHTML = (rows) => { const k = placeOf(rows); return `<b>${NTH[k]} place${k === 1 ? '!' : '.'}</b> ${gapLine(rows)}`; };

// ---- the home screen
export function cupChip(player) {
  if (!cupsOn(player)) return '';
  const cup = loadCup(player), started = cup.rounds.length > 0, left = roundsLeft(cup), place = placeOf(standings(cup)), name = cupOf(cup.lvl).name;
  if (!left) return `<button class="cup-chip" aria-label="Who won the ${name}?">${cupSVG(cup.lvl)}<span><b>Who won?</b><small>tap to see</small></span></button>`;
  return `<button class="cup-chip" aria-label="${name}: ${started ? `${NTH[place]} place, ` : ''}${plural(left, 'round')} to go">${cupSVG(cup.lvl)}<span><b>${started ? `${NTH[place]}<i> place</i>` : name.replace(' ', '<i> ') + '</i>'}</b><small>${left === 1 ? 'last round!' : `${left} <i>rounds </i>to go`}</small></span></button>`;
}

// One line on the other cards that give stars: a book, a story read out loud, a speed round.
export const cupCounts = (note) => (note ? `<p class="cup-counts">${cupSVG(note.cup.lvl)}<span>For your ${note.next ? 'next cup' : cupOf(note.cup.lvl).name} too!</span></p>` : '');

// ---- the results card. note: what noteCup gave for this round
export function cupStrip(player, note) {
  if (!note) return '';
  const { cup, before, over } = note;
  return `<button class="cup-strip${over ? ' over' : ''}" style="--c:${player.color}">${headHTML(cup)}${stepsHTML(player, before, over ? { flat: true, hide: true } : {})}<span class="cu-line">${over ? `${esc(CUP.overShown)}<em>See who won ▶</em>` : '&nbsp;'}</span></button>`;
}
// Its part after the card came up: the stars and the places move, then the line. Gives what to say about it, if anything.
export async function playStrip(root, player, note) {
  const el = $('.cup-strip', root);
  if (!el || !note) return '';
  if (note.over) return CUP.over;
  if (!(await moveSteps(el, note.after))) return '';
  $('.cu-line', el).innerHTML = lineHTML(note.after);
  const was = placeOf(note.before), now = placeOf(note.after), first = note.cup.rounds.length === 1;
  if (now === 1 && (was !== 1 || first)) return CUP.first;
  if (!first && now < was) return CUP.up(now);
  return note.left === 1 ? CUP.last : '';
}

// After the ending: the same place on the results card shows the next cup, still without stars, and the rest of the card is there.
export function newStrip(root, player) {
  const cup = loadCup(player), was = $('.cup-strip', root);
  if (!was) return;
  was.classList.remove('over');
  $('.results', root).classList.remove('cup-over');
  was.innerHTML = `${headHTML(cup)}${stepsHTML(player, standings(cup))}<span class="cu-line">${plural(roundsLeft(cup), 'round')} to go</span>`;
}

// ---- the sheet: how to win this cup, where everyone stands, and all the cups. A cup that is over: its ending; onEnd: after that
export function openCup(root, player, { intro = false, onEnd } = {}) {
  if (cupDue(player)) { openCupEnd(root, player, onEnd); return; }
  stopSpeech();
  const cup = loadCup(player), c = cupOf(cup.lvl), left = roundsLeft(cup), rows = standings(cup), started = cup.rounds.length > 0;
  const el = document.createElement('div');
  el.className = 'sheet-wrap cup-sheet';
  el.style.setProperty('--c', player.color);
  el.innerHTML = `<div class="sheet"><div class="cu-top"><span class="cu-big">${cupSVG(cup.lvl)}</span><div><h2>${c.name}</h2><p>${esc(CUP.rule(c.rounds))}</p><p class="cu-go">${dots(cup)}<b>${started ? leftLine(left) : `${c.rounds} rounds to go`}</b></p></div></div>
    ${stepsHTML(player, rows)}
    <p class="cu-line">${started ? lineHTML(rows) : `You play against ${esc(list(rivalsOf(cup).map((r) => r.name)))}`}</p>
    <div class="cu-shelf" aria-label="All the cups">${shelf(player).map((s) => `<span class="${s.won ? 'won' : s.lvl === Math.min(cup.lvl, CUPS.length - 1) ? 'now' : ''}">${cupSVG(s.lvl)}<small>${s.name.replace(' Cup', '')}</small>${s.won > 1 ? `<i>×${s.won}</i>` : s.won ? '<i class="ok">✓</i>' : ''}</span>`).join('')}</div>
    <button class="btn primary big cu-ok">${intro ? "Let's go!" : 'OK'}</button></div>`;
  root.appendChild(el);
  speak(intro ? CUP.start : started ? (placeOf(rows) === 1 ? CUP.first : CUP.place(placeOf(rows))) : CUP.start);
  const t0 = performance.now();
  el.addEventListener('click', (e) => {
    if (intro && performance.now() - t0 < 700) return; // (it came by itself: the second tap of two was for the screen before)
    if (e.target === el || e.target.closest('.cu-ok')) { sfx.tap(); stopSpeech(); el.remove(); }
  });
}

// ---- the ending. The cup is settled once the winner is on the screen: closed before that, the ending comes again.
export async function openCupEnd(root, player, onDone) {
  const end = cupDue(player) ? cupResult(player) : null;
  if (!end) { onDone?.(); return; }
  stopSpeech();
  const { lvl } = end;
  const el = document.createElement('div');
  el.className = 'cup-end';
  el.style.setProperty('--c', player.color);
  el.innerHTML = `<div class="ce-in"><span class="ce-cup">${cupSVG(lvl)}</span><h2>Who won the ${cupOf(lvl).name}?</h2>${stepsHTML(player, end.before, { flat: true })}<div class="ce-out"></div></div><div class="fx"></div>`;
  root.appendChild(el);
  const here = () => document.body.contains(el);
  await wait(1100);
  if (!here() || !(await moveSteps(el, end.rows, { slow: 1.3 }))) return;
  await wait(500);
  if (!here()) return;
  endCup(player);
  store.save();
  const winner = end.rows[0], nx = cupOf(end.next), same = end.won && end.next !== lvl && nx === cupOf(lvl);
  el.classList.add(end.won ? 'is-won' : 'is-not');
  const top = $(`.cs-who[data-id="${winner.id}"]`, el);
  top.classList.add('winner');
  if (!end.won) $('.cs-ani', top).insertAdjacentHTML('beforeend', `<span class="cs-cup">${cupSVG(lvl)}</span>`); // the cup goes to the animal that won it
  $('h2', el).textContent = end.won ? CUP.wonShown(cupOf(lvl).name) : `${winner.name} won the ${cupOf(lvl).name}`;
  const out = $('.ce-out', el);
  out.innerHTML = `<p>${whyLine(end.rows).replace(/\d(st|nd|rd|th)/, '<b>$&</b>')}</p>
    <div class="ce-next">${cupSVG(end.next)}<div><b>${end.won ? (same ? `The ${nx.name} again` : `Next: the ${nx.name}`) : `Try the ${nx.name} again`}</b><small>${plural(nx.rounds, 'round')}, everyone starts at 0</small></div></div>
    <button class="btn primary big ce-ok">Let's go! ▶</button>`;
  out.classList.add('in');
  if (end.won) { sfx.win(); burst($('.fx', el), innerWidth / 2, innerHeight * 0.3, { n: 46, spread: 300 }); speak(CUP.won[Math.min(lvl, CUPS.length - 1)]); } else { sfx.star(); speak(CUP.missed(end.place)); }
  anyTap(el, '.ce-ok', () => { sfx.tap(); stopSpeech(); el.remove(); onDone?.(); });
}

// ---- My World: the cups won on a stand, the highest in front (a faint one until the first)
export function standHTML(player, style) {
  if (!cupsOn(player)) return '';
  const lvls = [...new Set((loadCup(player).won || []).map((w) => Math.min(w.lvl, CUPS.length - 1)))].sort((a, b) => b - a), n = cupsWon(player);
  return `<button class="w-thing w-cups${n ? '' : ' none'}" style="${style}" aria-label="${n ? plural(n, 'cup') : 'My cups'}">${lvls.slice(1, 3).map((l, i) => cupSVG(l, { cls: `behind b${i}` })).join('')}${cupSVG(lvls[0] ?? player.cup.lvl, { cls: 'front' })}<i class="w-stand"></i>${n ? `<b class="w-tag">${pic('🏆')} ${n}</b>` : ''}</button>`;
}
export const cupDue = (player) => cupsOn(player) && cupOver(player.cup);
export const introDue = (player) => cupsOn(player) && !cupOver(loadCup(player)) && !player.cup.hello;
