// The speed round's screens (rules in speed.js): pick math or reading (with the child's best), a
// 3-2-1, one minute of questions with a bar that runs down, then the score, the best, the last ten
// minutes as bars, and the stars. A miss shows the answer for a moment and moves on.
import { SECONDS, speedSubjects, speedItem, recordRun } from './speed.js';
import { renderKeypad } from './keypad.js';
import { speak, speakParts, stopSpeech } from './speech.js';
import { SPEED } from './lines.js';
import { sfx } from './sfx.js';
import { store } from './store.js';
import { keepSpeed } from './engine.js';
import { cupCounts } from './cup-ui.js';
import { $, $$, esc, wait, optionInner, burst, mark, anyTap } from './ui.js';

const ICON = { math: '🔢', reading: '📖' }, NAME = { math: 'Math', reading: 'Reading' };

export function openSpeed(root, player, { onHome, subject = null }) {
  stopSpeech();
  const subjects = speedSubjects(player);
  const best = (s) => player.speed?.[s]?.best || 0;
  const frame = (inner, cls = '') => {
    root.innerHTML = `<div class="screen speed ${cls}" style="--c:${player.color}"><header class="home-top"><button class="back" aria-label="Back">‹</button><div class="me"><b>⚡ Speed round</b></div><span></span></header>${inner}</div>`;
    $('.back', root).addEventListener('click', () => { stopSpeech(); quit(); });
  };
  let quit = () => onHome();
  if (subject || subjects.length === 1) return intro(subject || subjects[0]);
  frame(`<div class="sp-pick"><p>${esc(SPEED.pick)}</p><div class="row">${subjects.map((s) => `<button class="sp-subj" data-s="${s}"><span>${ICON[s]}</span><b>${NAME[s]}</b><small>${best(s) ? `Your best: ${best(s)}` : 'New!'}</small></button>`).join('')}</div></div>`);
  speak(SPEED.pick);
  $$('.sp-subj', root).forEach((b) => b.addEventListener('click', () => { sfx.tap(); intro(b.dataset.s); }));

  function intro(s) {
    frame(`<div class="sp-card"><div class="sp-big">⚡</div><h2>${NAME[s]}: one minute!</h2><p>${esc(SPEED.intro)}</p>${best(s) ? `<p class="sp-best">Your best: <b>${best(s)}</b></p>` : ''}<button class="btn primary big go">Start ▶</button></div>`);
    speak(SPEED.intro);
    anyTap(root.firstElementChild, '.go', () => { sfx.tap(); run(s); }); // or a tap anywhere (v40)
  }

  async function run(s) {
    let alive = true;
    quit = () => { alive = false; onHome(); };
    frame(`<div class="sp-run"><div class="sp-bar"><i></i></div><div class="sp-score"><b>0</b><small>right</small></div>
      <div class="sp-q"></div><div class="sp-a spell"></div><div class="sp-count hidden"></div></div>`, 'running');
    const bar = $('.sp-bar i', root), score = $('.sp-score b', root), qEl = $('.sp-q', root), aEl = $('.sp-a', root), countEl = $('.sp-count', root);
    // 3, 2, 1, go
    speak(SPEED.go);
    countEl.classList.remove('hidden');
    for (const n of ['3', '2', '1']) { if (!alive) return; countEl.textContent = n; sfx.tap(); await wait(650); }
    countEl.classList.add('hidden');
    const secs = window.__BA_TEST?.speedSecs || SECONDS; // the UI test runs a shorter one
    const t0 = performance.now(), end = t0 + secs * 1000;
    const tick = () => { if (!alive) return; const left = Math.max(0, end - performance.now()); bar.style.width = (100 * left) / (secs * 1000) + '%'; bar.classList.toggle('low', left < 10000); if (left > 0) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    const answers = [], recent = new Set(), started = Date.now();
    let right = 0, pad = null;
    while (alive && performance.now() < end) {
      const it = speedItem(player, s, Math.random, recent);
      if (!it) break;
      recent.add(it.key);
      if (recent.size > 25) recent.delete(recent.values().next().value);
      if (window.__BA_TEST) window.__BA_TEST.speedItem = it;
      const shown = performance.now();
      qEl.innerHTML = it.kind === 'digits' ? `<div class="sp-prompt num">${esc(it.prompt)}</div>` // a fact, big; for reading the word or sentence is big and the instruction small
        : `<div class="sp-instr">${esc(it.prompt)}</div><div class="sp-visual">${it.visual?.html || it.visual?.svg || ''}</div>`;
      // the answer, or the end of the minute
      const got = await new Promise((resolve) => {
        const timer = setTimeout(() => resolve(null), Math.max(0, end - performance.now()));
        const done = (v) => { clearTimeout(timer); resolve(v); };
        pad?.destroy();
        pad = null;
        if (it.kind === 'digits') {
          aEl.innerHTML = '';
          pad = renderKeypad(aEl, { input: 'digits', slots: true, answerText: it.answerText }, { onSubmit: (text) => done({ text }) });
        } else {
          aEl.className = 'sp-a sp-opts';
          aEl.innerHTML = it.options.map((o, i) => `<button class="card sp-opt" data-i="${i}">${optionInner(o)}</button>`).join('');
          $$('.sp-opt', aEl).forEach((b) => b.addEventListener('click', () => done({ i: +b.dataset.i })));
        }
      });
      if (!got || !alive) break;
      const ms = performance.now() - shown;
      const ok = it.kind === 'digits' ? got.text === it.answerText : got.i === it.answer;
      answers.push({ key: it.key, skill: it.skill, ok, ms });
      keepSpeed(player, s, it, got, ok, ms, started); // kept for good with the answers (answers.js)
      if (ok) {
        right++;
        score.textContent = right;
        sfx.good();
        if (it.kind === 'digits') pad.show('right'); else mark($(`.sp-opt[data-i="${got.i}"]`, aEl), 'right');
        await wait(220);
      } else {
        sfx.soft();
        // the same marks as a round (v33): a red ✕ on the miss, a green ✓ on the answer
        if (it.kind === 'digits') { pad.wrongShown(got.text); await wait(350); pad.show('reveal', got.text); } else { mark($(`.sp-opt[data-i="${got.i}"]`, aEl), 'wrong'); mark($(`.sp-opt[data-i="${it.answer}"]`, aEl), 'reveal'); }
        await wait(800);
      }
    }
    pad?.destroy();
    if (!alive) return;
    const res = recordRun(player, { subject: s, right, tried: answers.length, answers });
    store.save();
    finish(s, res, right, answers.length);
  }

  function finish(s, res, right, tried) {
    quit = () => onHome();
    const max = Math.max(...res.runs.map((r) => r.n), 1);
    frame(`<div class="sp-card done"><div class="sp-big">${res.isBest ? '🏆' : '⏱️'}</div><h2>Time!</h2>
      <p class="sp-result"><b>${right}</b> right${tried > right ? ` out of ${tried}` : ''}</p>
      ${res.isBest ? '<p class="sp-new">A new best!</p>' : res.first ? '<p class="sp-new">Your first speed round!</p>' : `<p class="sp-best">Your best: <b>${res.best}</b></p>`}
      ${res.runs.length > 1 ? `<div class="sp-chart" aria-label="Your last speed rounds">${res.runs.map((r, i) => `<span style="--h:${Math.round((100 * r.n) / max)}%" class="${i === res.runs.length - 1 ? 'now' : ''}"><i></i><b>${r.n}</b></span>`).join('')}</div>` : ''}
      <p class="sp-stars">+${res.stars} ⭐${res.fast.length ? ` · ⚡ ${res.fast.length} new fast ${s === 'math' ? 'fact' : 'word'}${res.fast.length === 1 ? '' : 's'}` : ''}</p>${cupCounts(res.cup)}
      <div class="row"><button class="btn primary big again">Again ▶</button><button class="btn ghost big home">Home</button></div></div><div class="fx"></div>`, 'finished');
    sfx.win();
    if (res.isBest) burst($('.fx', root), innerWidth / 2, innerHeight * 0.3, { n: 30, spread: 220 });
    speakParts(res.isBest ? [SPEED.time(right), SPEED.best] : [SPEED.time(right)]);
    $('.again', root).addEventListener('click', () => { sfx.tap(); run(s); }); // the rules were just read (v40)
    $('.home', root).addEventListener('click', () => { stopSpeech(); onHome(); });
  }
}
