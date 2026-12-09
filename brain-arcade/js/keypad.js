// Answers the child types (the educator's review: production, not recognition). Two keyboards:
// - digits: a number pad (1–9, 0) for math facts and sums, with ⌫ and ✓;
// - letters: the whole alphabet in ABC order (easier to find than QWERTY, and it fits a phone with
//   big keys), for spelling.
// With slots (the word's length shown, as the letter tiles do) the answer is checked when the last
// slot fills; without them the child taps ✓. A hardware keyboard works too.
import { sfx } from './sfx.js';
import { esc, mkHTML } from './ui.js';

const ABC = 'abcdefghijklmnopqrstuvwxyz'.split('');
const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

// host: the .spell panel. item: { input: 'digits' | 'letters', answerText, slots }. onSubmit(text);
// onType(n): how many characters are typed now, after each key (the game watches them go in).
export function renderKeypad(host, item, { onSubmit, onType = () => {} }) {
  const digits = item.input === 'digits';
  const ans = String(item.answerText);
  const slots = !!item.slots;
  const max = slots ? ans.length : digits ? 7 : 16;
  host.classList.remove('hidden', 'units');
  host.classList.add('typed', digits ? 'pad' : 'abc');
  host.innerHTML = `${slots ? `<div class="slots">${[...ans].map(() => '<span class="slot"></span>').join('')}</div>` : `<div class="typed-line${digits ? ' num' : ''}" aria-live="polite"><span class="typed-text"></span><span class="caret"></span></div>`}
    <div class="keys ${digits ? 'digits' : 'letters'}">${(digits ? DIGITS : ABC).map((k) => `<button class="kp" data-k="${k}">${k}</button>`).join('')}</div>
    <div class="key-row"><button class="undo" aria-label="Take back">⌫</button>${slots ? '' : '<button class="kp-ok" aria-label="Check my answer" disabled>✓</button>'}</div>`;
  const st = { typed: '', locked: false };
  const lock = (v) => { st.locked = v; host.dataset.locked = v ? '1' : ''; }; // locked: checking, or shown
  const slotEls = [...host.querySelectorAll('.slot')];
  const textEl = host.querySelector('.typed-text'), okBtn = host.querySelector('.kp-ok');
  const line = textEl?.parentElement, slotRow = host.querySelector('.slots');
  const shown = (s) => (digits && s.length > 3 ? Number(s).toLocaleString('en-US') : s); // 1,234 as it is typed
  // the ✕ or ✓ by the answer (v33), and a wrong answer's red, go at the next try
  const unmark = () => { host.querySelectorAll('.typed-line > .mk, .slots > .mk').forEach((m) => m.remove()); line?.classList.remove('wrong'); slotEls.forEach((s) => s.classList.remove('wrong')); };
  function draw() {
    if (slots) slotEls.forEach((s, k) => { s.textContent = st.typed[k] || ''; s.classList.toggle('filled', k < st.typed.length); });
    else { textEl.textContent = shown(st.typed); okBtn.disabled = !st.typed.length; }
  }
  function press(k) {
    if (st.locked || st.typed.length >= max) return;
    if (digits && st.typed === '0') st.typed = ''; // no leading zeros
    st.typed += k;
    sfx.tap();
    draw();
    onType(st.typed.length);
    if (slots && st.typed.length === max) { lock(true); setTimeout(() => onSubmit(st.typed), 250); }
  }
  function back() { if (st.locked) return; st.typed = st.typed.slice(0, -1); draw(); onType(st.typed.length); }
  function submit() { if (st.locked || !st.typed.length) return; lock(true); onSubmit(st.typed); }
  host.querySelectorAll('.kp').forEach((b) => b.addEventListener('click', () => press(b.dataset.k)));
  host.querySelector('.undo').addEventListener('click', back);
  okBtn?.addEventListener('click', submit);
  // a hardware keyboard (an iPad keyboard case, a computer), while no card covers the question
  const onKey = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector('.why:not(.hidden), .teach, .retell')) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if ((digits ? /^[0-9]$/ : /^[a-z]$/).test(k)) { e.preventDefault(); press(k); }
    else if (k === 'Backspace') { e.preventDefault(); back(); }
    else if (k === 'Enter' && !slots) { e.preventDefault(); submit(); }
  };
  document.addEventListener('keydown', onKey);
  draw();
  return {
    item,
    // after a wrong try: keep what was right from the start (a spelling's first letters), clear the rest
    reset(keepRight) {
      let keep = 0;
      if (keepRight && !digits) while (keep < st.typed.length && st.typed[keep] === ans[keep]) keep++;
      st.typed = st.typed.slice(0, keep);
      unmark();
      lock(false);
      draw();
      onType(st.typed.length);
    },
    // the right answer, in green with a ✓: cls 'right' (the child's own) or 'reveal' (shown after a
    // miss; was: what the child typed, crossed out in front of it)
    show(cls, was) {
      lock(true);
      unmark();
      if (slots) { slotEls.forEach((s, k) => { s.textContent = ans[k]; s.classList.add(cls); }); slotRow.insertAdjacentHTML('beforeend', mkHTML(true)); }
      else {
        textEl.innerHTML = `${was ? `<s class="was">${esc(shown(was))}</s>` : ''}${esc(shown(ans))}`;
        line.classList.add(cls);
        line.insertAdjacentHTML('beforeend', mkHTML(true));
        okBtn.disabled = true;
      }
    },
    // a wrong answer stays, in red with a ✕, until the next try (a spelling: its letters from the first
    // wrong one); it used to flash red for half a second and go, too quick to notice
    wrongShown(text) {
      unmark();
      if (slots) { const bad = [...text].findIndex((c, k) => c !== ans[k]); slotEls.forEach((s, k) => s.classList.toggle('wrong', bad >= 0 && k >= bad)); slotRow.insertAdjacentHTML('beforeend', mkHTML(false)); }
      else { textEl.textContent = shown(text); line.classList.add('wrong'); line.insertAdjacentHTML('beforeend', mkHTML(false)); okBtn.disabled = true; }
    },
    destroy() { document.removeEventListener('keydown', onKey); host.classList.remove('typed', 'pad', 'abc'); delete host.dataset.locked; },
  };
}
