// The Monster Castle's hall: the grown-up monsters wander about; tap one and it jumps and says hello,
// and one with a new surprise (✨) says what it got, once. Monster Munch's 🏰 and My World (world.js)
// both show it.
import { favourites, extraLine } from './monster-pet.js';
import { monsterSVG } from './monster-art.js';
import { store } from './store.js';
import { speak } from './speech.js';
import { sfx } from './sfx.js';
import { esc } from './ui.js';

// Up to max monsters of the family (pet.family): the ones with a new surprise first, then the newest.
// shown: the monsters in the hall, in the order of the buttons' data-i.
export function castleHall(fam, max = 12) {
  const fresh = fam.filter((f) => f.newEx);
  const shown = [...fresh.slice(-max), ...fam.filter((f) => !f.newEx).slice(-(max - Math.min(max, fresh.length)))].slice(0, max);
  const walkers = shown.map((f, i) => {
    const fav = favourites(f)[0];
    return `<button class="mwalker${f.newEx ? ' fresh' : ''}" data-i="${i}" style="--x:${8 + ((i * 37) % 76)}%;--y:${i % 2 ? 6 : 26}%;--dur:${9 + ((i * 7) % 8)}s;--del:-${(i * 1.7) % 6}s"><span class="mw-say">${esc(f.name || '')} ${fav ? fav.emoji : ''}</span>${monsterSVG(f, { cls: 'mini', big: true })}</button>`;
  }).join('');
  const more = fam.length - shown.length;
  return {
    shown,
    rare: fam.filter((f) => f.trait).length,
    html: `<div class="mhall"><div class="mh-wall">🏰</div>${walkers}</div>${more > 0 ? `<p class="mp-note">and ${more} more in the towers</p>` : ''}<p class="mh-news" aria-live="polite">${fresh.length ? '✨ Tap a sparkly monster to see what’s new!' : ''}</p>`,
  };
}

// A tap on a monster in the hall: b, its button; f, the monster (castleHall's shown[b.dataset.i]);
// news, the line under the hall.
export function castleTap(b, f, news) {
  sfx.giggle();
  b.classList.remove('jump');
  void b.offsetWidth;
  b.classList.add('jump');
  if (!f?.newEx) return;
  const line = extraLine(f.newEx); // what it got, said once
  delete f.newEx;
  store.saveSoon();
  b.classList.remove('fresh');
  if (news) news.textContent = `✨ ${f.name ? line.replace(/^Your monster/, f.name) : line}`;
  speak(line);
}
