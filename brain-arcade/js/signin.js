// Signing in on "Who's playing?": a child taps their picture, then their secret code, three pictures
// in order that they made up themselves the first time. It keeps brothers and sisters off each
// other's games (the questions adapt to each child, and each child sees their own scores). It is a
// "this is me" check, not a lock: a grown-up can see a code, have the child make a new one, or turn
// codes off in the grown-up area. Automatic: on from Kindergarten; a Pre-K child taps their picture
// and plays, as before (a grown-up can turn it on).
import { store } from './store.js';
import { speak, stopSpeech } from './speech.js';
import { sfx } from './sfx.js';
import { $, $$, esc, wait } from './ui.js';
import { CODE, CODE_SHOWN } from './lines.js';
import { dayKey } from './engine.js';

export const CODE_PICS = [['dog', '🐶'], ['cat', '🐱'], ['frog', '🐸'], ['fish', '🐟'], ['apple', '🍎'], ['flower', '🌸'], ['car', '🚗'], ['rocket', '🚀'], ['star', '⭐']];
export const CODE_LEN = 3;
const PIC = Object.fromEntries(CODE_PICS);
export const codeOn = (p) => p.settings?.code === 'on' || (p.settings?.code !== 'off' && (p.grade ?? 1) >= 0);
export const hasCode = (p) => Array.isArray(p.code) && p.code.length === CODE_LEN && p.code.every((c) => PIC[c]);
export const codeText = (p) => (hasCode(p) ? p.code.map((c) => PIC[c]).join(' ') : '');
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

// The way in: straight through when codes are off for this child, or they chose "Not now" today
// before making one. (The UI test turns codes off, except in its own sign-in check.)
export function signIn(root, player, { onIn, onBack }) {
  const skip = window.__BA_TEST?.codes === false || !codeOn(player) || (!hasCode(player) && player.codeLater === dayKey());
  if (skip) { onIn(); return; }
  codeScreen(root, player, { onIn, onBack });
}

function codeScreen(root, player, { onIn, onBack }) {
  let step = hasCode(player) ? 'enter' : 'make', picks = [], first = null, misses = 0, busy = false;
  root.innerHTML = `<div class="screen code-screen" style="--c:${player.color}">
    <header class="home-top"><button class="back" aria-label="Back">‹</button><div class="me"><span class="av">${player.avatar}</span><b>${esc(player.name)}</b></div></header>
    <div class="code-card">
      <h2 class="code-title"></h2>
      <div class="code-slots">${'<i></i>'.repeat(CODE_LEN)}</div>
      <div class="code-pics">${CODE_PICS.map(([id, e]) => `<button class="code-pic" data-id="${id}" aria-label="${id}">${e}</button>`).join('')}</div>
      <p class="code-note">${step === 'make' ? esc(CODE_SHOWN.makeNote) : ''}</p>
      ${step === 'make' ? `<button class="btn ghost code-later">${esc(CODE_SHOWN.later)}</button>` : ''}
    </div></div>`;
  const title = $('.code-title', root), slotsEl = $('.code-slots', root), slots = $$('.code-slots i', root), note = $('.code-note', root);
  // while making a code the child sees their pictures; while signing in, stars (someone may be watching)
  const show = () => slots.forEach((s, i) => { s.textContent = picks[i] ? (step === 'enter' ? '⭐' : PIC[picks[i]]) : ''; s.classList.toggle('on', !!picks[i]); });
  const ask = (text) => { title.textContent = text; speak(text); };
  const nope = () => { sfx.bad(); slotsEl.classList.remove('shake'); void slotsEl.offsetWidth; slotsEl.classList.add('shake'); };
  ask(step === 'make' ? CODE.make : CODE.enter);
  $('.back', root).addEventListener('click', () => { sfx.tap(); stopSpeech(); onBack(); });
  $('.code-later', root)?.addEventListener('click', () => { sfx.tap(); stopSpeech(); player.codeLater = dayKey(); store.saveSoon(); onIn(); });
  $$('.code-pic', root).forEach((b) => b.addEventListener('click', async () => {
    if (busy || picks.length >= CODE_LEN || !b.isConnected) return;
    sfx.tap();
    picks.push(b.dataset.id);
    show();
    if (picks.length < CODE_LEN) return;
    busy = true;
    await wait(300);
    // a miss shakes the boxes, then they empty and the words change: from then on taps count again
    if (step === 'enter') {
      if (same(picks, player.code)) { sfx.good(); stopSpeech(); onIn(); return; }
      misses++;
      nope();
      await wait(450);
      ask(CODE.wrong);
      if (misses >= 3) note.textContent = CODE_SHOWN.forgot;
    } else if (step === 'make') {
      first = picks;
      step = 'again';
      ask(CODE.again);
      note.textContent = '';
      $('.code-later', root)?.remove();
    } else if (same(picks, first)) { // made: show it once more, big, until they tap Got it
      player.code = first;
      delete player.codeLater;
      store.save();
      sfx.win();
      title.textContent = CODE.made;
      speak(CODE.made);
      $('.code-pics', root).remove();
      note.innerHTML = `<button class="btn primary big code-ok">${esc(CODE_SHOWN.ok)}</button>`;
      $('.code-ok', root).addEventListener('click', () => { sfx.tap(); stopSpeech(); onIn(); });
      return;
    } else {
      nope();
      await wait(450);
      step = 'make';
      first = null;
      ask(CODE.nomatch);
    }
    picks = [];
    show();
    busy = false;
  }));
}
