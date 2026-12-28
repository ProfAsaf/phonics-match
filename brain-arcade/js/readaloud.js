// Read to me: a child reads a story out loud to a grown-up, three times. The grown-up taps any word
// they miss, and the game charts words correct per minute, so the reads can be seen getting
// smoother. Missed words can be heard (tap them) and said again. The stories are decodable at the
// child's phonics step (content/readaloud.json; the rules are in readaloud-core.js). Every two weeks
// it also offers the grown-up the one-minute made-up words check.
import { store } from './store.js';
import * as E from './engine.js';
import { speak, stopSpeech } from './speech.js';
import { sfx } from './sfx.js';
import { music } from './music.js';
import { $, $$, esc, burst } from './ui.js';
import { READ_ALOUD } from './lines.js';
import { familyAdd } from './family.js';
import { sceneHTML } from './scenes.js';
import { READS, STEPS, STEP_NAMES, CHECK_SECONDS, raState, currentStory, storyWords, wordAlone, scoreRead, addRead, checkDue, checkWords, scoreCheck, wordList, scoreList } from './readaloud-core.js';
import { learn } from './growth.js';
import { noteCup } from './cup.js';
import { cupCounts } from './cup-ui.js';

const STARS_PER_READ = 3, STARS_STORY = 5, STARS_CHECK = 3, STARS_LIST = 2;
let content = null;
export async function loadReadAloud() {
  if (!content) {
    const [ra, non, sc, ph] = await Promise.all(['content/readaloud.json', 'content/nonsense1.json', 'content/scenes.json', 'content/phonics1.json'].map(async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(`${u}: ${r.status}`); return r.json(); }));
    content = { stories: ra.stories, sightWords: ra.sightWords || [], nonsense: non.words, scenes: sc.scenes || {}, bank: ph.words || [] };
  }
  return content;
}

export { readAloudShown } from './readaloud-core.js'; // (its rule lives there, with no DOM, for the parents' dashboard)

const when = (t) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const dayKey = () => E.dayKey();

export async function openReadAloud(root, player, { onHome, straight = false }) {
  stopSpeech();
  music.stop(); // the child reads out loud: no music (the home screen starts it again)
  let c;
  try { c = await loadReadAloud(); } catch (e) { root.innerHTML = `<div class="screen loading"><p>Could not load the stories. ${esc(e.message)}</p><button class="btn primary">Back</button></div>`; $('button', root).addEventListener('click', onHome); return; }
  const ra = raState(player, E.strandInfo(player, 'phonics').mean);
  let tick = null;
  const stopTick = () => { clearInterval(tick); tick = null; };
  const testSecs = () => window.__BA_TEST?.checkSecs;

  function screen(cls, inner) {
    stopTick();
    root.innerHTML = `<div class="screen ra ${cls}" style="--c:${player.color}">${inner}</div>`;
    return root.firstElementChild;
  }
  const top = (title, right = '') => `<header class="home-top ra-top"><button class="back" aria-label="Back">‹</button><div class="me"><b>${title}</b></div><span class="ra-right">${right}</span></header>`;
  const readsOf = (story) => { const st = ra.stories[story.id]; return st && !st.done ? st.reads.length : 0; };
  const pips = (n) => `<span class="ra-pips" aria-label="Read ${Math.min(n + 1, READS)} of ${READS}">${Array.from({ length: READS }, (_, k) => `<i class="${k < n ? 'done' : k === n ? 'now' : ''}"></i>`).join('')}</span>`;
  let note = null; // the cup after the stars given last
  function give(stars, story = false) {
    player.stars = (player.stars || 0) + stars;
    familyAdd(store.family, stars);
    const d = ((player.days ||= {})[dayKey()] ||= { q: 0, ok: 0, ms: 0, math: 0, reading: 0 });
    d.ra = (d.ra || 0) + 1;
    note = noteCup(player, { s: stars, q: stars, full: story }); // in the cup, a story read is a round with all its stars; the lists only add theirs
  }

  // ---- the story card: which story, and how many reads so far
  function intro() {
    const story = currentStory(ra, c.stories);
    const n = readsOf(story);
    const due = checkDue(ra);
    const started = Object.keys(ra.stories).length > 0;
    const el = screen('intro', `${top('📖 Read to me', `<span class="stars-btn">⭐ <b>${player.stars || 0}</b></span>`)}
      <div class="ra-body">
        <div class="ra-card">
          <div class="ra-emoji">${story.emoji || '📖'}</div>
          <h2 class="read">${esc(story.title)}</h2>
          <div class="ra-count">${pips(n)}<small>${n ? `Read ${n + 1} of ${READS}` : `Read it ${READS} times`}</small></div>
          <p class="ra-say">Read this story out loud to a grown-up. 👂</p>
          <button class="btn primary big go">👂 A grown-up is listening</button>
        </div>
        <div class="ra-wl"><span class="ra-wl-icon">📝</span><span><b>Word list</b><small>Read 10 words out loud to a grown-up.</small></span><button class="btn wl-go">Read the words</button></div>
        ${started && due.due ? `<div class="ra-due"><b>⏰ Time for the made-up words check</b><span>For a grown-up: one minute, every two weeks.</span><button class="btn check">Start the check</button></div>` : ''}
        <div class="ra-links"><button class="link pick">Grown-up: choose another story</button>${started && !due.due ? `<button class="link check">Made-up words check (next one ${when(due.next)})</button>` : ''}</div>
      </div>`);
    $('.back', el).addEventListener('click', () => { stopSpeech(); onHome(); });
    $('.go', el).addEventListener('click', () => { sfx.tap(); readStory(story); });
    $('.pick', el).addEventListener('click', () => { sfx.tap(); picker(story); });
    $('.wl-go', el).addEventListener('click', () => { sfx.tap(); listRead(); });
    $$('.check', el).forEach((b) => b.addEventListener('click', () => { sfx.tap(); check(); }));
    speak(n ? READ_ALOUD.again : READ_ALOUD.intro);
  }

  // ---- reading: the grown-up starts the clock, taps missed words, and taps Finished
  function readStory(story) {
    const words = storyWords(story.text);
    const n = readsOf(story);
    const el = screen('reading', `${top(esc(story.title), pips(n))}
      <div class="ra-text read">${words.map((w, i) => `<span class="rw" data-i="${i}">${esc(w.raw)}</span>`).join(' ')}</div>
      <footer class="ra-bar">
        <span class="ra-tip">Grown-up: tap <b>Start</b> when they begin reading. Tap any word they miss or skip (tap again to undo).</span>
        <span class="ra-time" aria-label="Time">0:00</span>
        <button class="btn primary start">▶ Start</button>
        <button class="btn primary done hidden">✓ Finished</button>
        <button class="btn ghost stop hidden">They stopped early</button>
      </footer>`);
    const timeEl = $('.ra-time', el), tip = $('.ra-tip', el);
    const missed = new Set();
    let phase = 'ready', t0 = 0, secs = 0;
    const show = () => { const s = Math.floor(secs); timeEl.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
    $('.back', el).addEventListener('click', () => { stopSpeech(); intro(); });
    $('.ra-bar .start', el).addEventListener('click', (e) => {
      if (phase !== 'ready') return;
      stopSpeech();
      phase = 'running';
      t0 = performance.now();
      e.currentTarget.classList.add('hidden');
      $('.ra-bar .done', el).classList.remove('hidden');
      $('.ra-bar .stop', el).classList.remove('hidden');
      tip.innerHTML = 'Tap a word they miss or skip. Tap <b>Finished</b> at the end.';
      tick = setInterval(() => { secs = (performance.now() - t0) / 1000; show(); }, 250);
    });
    $$('.rw', el).forEach((w) => w.addEventListener('click', () => {
      const i = +w.dataset.i;
      if (phase === 'running') { if (missed.has(i)) { missed.delete(i); w.classList.remove('miss'); } else { missed.add(i); w.classList.add('miss'); } }
      else if (phase === 'last') finish(i);
    }));
    $('.ra-bar .done', el).addEventListener('click', () => { if (phase === 'running') finish(words.length - 1); });
    $('.ra-bar .stop', el).addEventListener('click', () => {
      if (phase !== 'running') return;
      secs = (performance.now() - t0) / 1000;
      stopTick();
      phase = 'last';
      el.classList.add('pick-last');
      tip.innerHTML = '<b>Tap the last word they read.</b>';
      $('.ra-bar .done', el).classList.add('hidden');
      $('.ra-bar .stop', el).classList.add('hidden');
    });
    function finish(last) {
      if (phase === 'running') secs = (performance.now() - t0) / 1000;
      phase = 'done';
      stopTick();
      const score = scoreRead({ words: words.length, missed: [...missed], last, secs });
      const missedWords = [...new Set([...missed].filter((i) => i <= last).sort((a, b) => a - b).map((i) => wordAlone(words[i].bare)).filter(Boolean))];
      result(story, { ...score, missed: missedWords });
    }
    speak(READ_ALOUD.start);
  }

  // ---- after a read: the bars so far, the missed words to hear and say, read again
  function result(story, rec) {
    const { reads, finished } = addRead(ra, story, rec);
    const stars = STARS_PER_READ + (finished ? STARS_STORY : 0);
    give(stars, true);
    // on the growth page too: the story (read N times) and the words read
    const g = ((player.reads ||= {})[`ra-${story.id}`] ||= { title: story.title, emoji: story.emoji || '', mode: 'aloud', w: storyWords(story.text).length, n: 0 });
    g.n++;
    g.last = Date.now();
    player.wordsRead = (player.wordsRead || 0) + rec.read;
    store.save();
    const k = reads.length, first = reads[0];
    const top3 = Math.max(...reads.map((r) => r.wcpm), 1);
    const bars = Array.from({ length: READS }, (_, i) => {
      const r = reads[i];
      return `<div class="ra-col${r ? '' : ' empty'}${i === k - 1 ? ' now' : ''}"><div class="ra-v" style="height:${r ? Math.max(10, Math.round((100 * r.wcpm) / top3)) : 6}%">${r ? `<b>${r.wcpm}</b>` : ''}</div><small>Read ${i + 1}</small></div>`;
    }).join('');
    const better = k > 1 && rec.wcpm > first.wcpm;
    const line = finished ? READ_ALOUD.three : better ? READ_ALOUD.faster : k === 1 ? READ_ALOUD.done : READ_ALOUD.again;
    const el = screen('result', `${top(esc(story.title), pips(finished ? READS : k))}
      <div class="ra-body">
        <div class="ra-res">
          <div class="ra-head">${c.scenes[story.id] ? sceneHTML(c.scenes[story.id], { cls: 'ra-scene' }) : ''}
          <h2>${finished ? '🎉 You read it 3 times!' : `⭐ Read ${k} done!`}</h2></div>
          <div class="ra-chart" aria-label="Words read correctly per minute">${bars}</div>
          <p class="ra-units">words read right in a minute</p>
          ${better ? `<p class="ra-better">🚀 ${rec.wcpm - first.wcpm} more words a minute than the first read!</p>` : ''}
          <p class="ra-stars">+${stars} ⭐</p>${cupCounts(note)}
          ${rec.missed.length ? `<div class="ra-missed"><small>Words to practise: tap one to hear it, then say it.</small><div>${rec.missed.map((w) => `<button class="mw read">${esc(w)}</button>`).join('')}</div></div>` : ''}
          ${finished && story.why?.length ? `<div class="ra-talk"><b>💬 Talk about the story</b><small>Grown-up, ask (tap a question for an answer that fits):</small>${story.why.map((w) => `<details><summary>${esc(w.q)}</summary><span>${esc(w.a)}</span></details>`).join('')}</div>` : ''}
          <p class="ra-grown muted small">For grown-ups: ${rec.wcpm} words correct per minute, ${rec.acc}% of words right (${rec.right} of ${rec.read} in ${rec.secs} s).${finished && reads.length >= 2 ? ` First read ${first.wcpm}, last read ${rec.wcpm}.` : ''}</p>
          <div class="row">${finished ? '<button class="btn primary big home">🏠 Home</button>' : '<button class="btn primary big again">Read it again ▶</button><button class="btn ghost big home">Stop for today</button>'}</div>
        </div>
      </div>
      <div class="fx"></div>`);
    sfx.win();
    burst($('.fx', el), innerWidth / 2, innerHeight * 0.3, { n: finished ? 34 : 18, spread: 200 });
    $('.back', el).addEventListener('click', () => { stopSpeech(); intro(); });
    $('.again', el)?.addEventListener('click', () => { sfx.tap(); readStory(story); });
    $('.home', el).addEventListener('click', () => { stopSpeech(); onHome(); });
    $$('.mw', el).forEach((b) => b.addEventListener('click', () => { sfx.tap(); speak(b.textContent.trim()); }));
    speak(finished && story.why?.length ? READ_ALOUD.talk : line);
  }

  // ---- a word list: ten words read out loud; the grown-up taps the ones read wrong. Each word also
  // counts on the growth page (words you read, sight words), like an answer in the games.
  function listRead() {
    const words = wordList(c.bank, c.sightWords, ra.step, Date.now());
    const sight = new Set(c.sightWords.map((w) => w.word));
    const missed = new Set();
    const el = screen('wlist', `${top('📝 Word list')}
      <p class="ra-tip check-tip">Grown-up: they read each word out loud, in any order. Tap a word they read wrong (tap again to undo), then tap <b>Done</b>.</p>
      <div class="wl-grid">${words.map((w, i) => `<button class="wl-w read" data-i="${i}">${esc(w)}</button>`).join('')}</div>
      <footer class="ra-bar"><span class="ra-tip">Tap the words they miss.</span><button class="btn primary done">✓ Done</button></footer>`);
    $('.back', el).addEventListener('click', () => { stopSpeech(); intro(); });
    $$('.wl-w', el).forEach((b) => b.addEventListener('click', () => {
      const i = +b.dataset.i;
      if (missed.has(i)) missed.delete(i); else missed.add(i);
      b.classList.toggle('miss', missed.has(i));
    }));
    $('.ra-bar .done', el).addEventListener('click', () => {
      const score = scoreList(words, [...missed]);
      (ra.lists ||= []).push({ t: Date.now(), step: ra.step, ...score });
      const now = Date.now();
      words.forEach((w, i) => learn(player, { skill: sight.has(w) ? 'sight.heard' : 'phonics.readpic', key: `wl${w}` }, !missed.has(i), {}, now));
      give(STARS_LIST);
      store.save();
      listResult(score);
    });
    speak(READ_ALOUD.list);
  }

  function listResult(score) {
    const past = (ra.lists || []).slice(-6).reverse();
    const el = screen('wl-res', `${top('📝 Word list')}
      <div class="ra-body"><div class="ra-res">
        <h2>⭐ ${score.right} of ${score.of} words read right!</h2>
        ${score.missed.length ? `<div class="ra-missed"><small>Words to practise: tap one to hear it, then say it.</small><div>${score.missed.map((w) => `<button class="mw read">${esc(w)}</button>`).join('')}</div></div>` : '<p class="ra-better">🎉 Every word right!</p>'}
        <p class="ra-stars">+${STARS_LIST} ⭐</p>${cupCounts(note)}
        ${past.length > 1 ? `<p class="ra-grown muted small">For grown-ups: the latest lists (step, words right).</p><table class="ra-table"><tr><th>Date</th><th>Step</th><th>Right</th></tr>${past.map((x) => `<tr><td>${when(x.t)}</td><td>${x.step}</td><td>${x.right} of ${x.of}</td></tr>`).join('')}</table>` : ''}
        <div class="row"><button class="btn primary big again">Another list</button><button class="btn ghost big ok">Back to the story</button></div>
      </div></div><div class="fx"></div>`);
    sfx.win();
    burst($('.fx', el), innerWidth / 2, innerHeight * 0.3, { n: score.missed.length ? 14 : 26, spread: 180 });
    $('.back', el).addEventListener('click', intro);
    $('.ok', el).addEventListener('click', () => { stopSpeech(); intro(); });
    $('.again', el).addEventListener('click', () => { sfx.tap(); listRead(); });
    $$('.mw', el).forEach((b) => b.addEventListener('click', () => { sfx.tap(); speak(b.textContent.trim()); }));
    speak(score.missed.length ? READ_ALOUD.done : READ_ALOUD.listAll);
  }

  // ---- the grown-up picks another story (by step)
  function picker(cur) {
    const el = screen('pick', `${top('Choose a story')}
      <div class="ra-body"><p class="muted small">Stories go in phonics order: each one uses only the letter patterns and sight words taught by its step. ★ is the step ${esc(player.name)} reads at now; it moves up when a first read is 97% right or better, and down when it's under 90%.</p>
      ${STEPS.map((s) => {
        const list = c.stories.filter((x) => x.step === s);
        if (!list.length) return '';
        return `<h4>${s === ra.step ? '★ ' : ''}${s} · ${esc(STEP_NAMES[s])}</h4><div class="ra-list">${list.map((x) => {
          const st = ra.stories[x.id];
          const badge = st?.done ? '✓' : st?.reads?.length ? `${st.reads.length}/${READS}` : '';
          return `<button class="ra-item${x.id === cur.id ? ' on' : ''}" data-id="${x.id}"><span>${x.emoji || '📖'}</span><b>${esc(x.title)}</b><small>${badge}</small></button>`;
        }).join('')}</div>`;
      }).join('')}</div>`);
    $('.back', el).addEventListener('click', intro);
    $$('.ra-item', el).forEach((b) => b.addEventListener('click', () => { ra.cur = b.dataset.id; store.save(); intro(); }));
  }

  // ---- the made-up words check: one minute, the grown-up marks sounds read wrong
  function check() {
    const words = checkWords(c.nonsense, Date.now());
    const marks = words.map(() => ({ wrong: new Set(), slow: false }));
    const total = testSecs() || CHECK_SECONDS;
    const el = screen('check', `${top('Made-up words check')}
      <p class="ra-tip check-tip">Grown-up: say “These are made-up words. Read each one the best you can.” Then tap <b>Start</b>. Tap a letter whose sound they got wrong. Tap 🐢 if they said the sounds one by one but didn’t blend the word.</p>
      <div class="nw-grid">${words.map((w, i) => `<div class="nw" data-w="${i}"><span class="nw-word read">${w.letters.map((u, j) => `<span class="nu" data-u="${j}">${esc(u)}</span>`).join('')}</span><button class="nw-slow" aria-label="Said the sounds but didn't blend">🐢</button></div>`).join('')}</div>
      <footer class="ra-bar"><span class="ra-tip run-tip">One minute.</span><span class="ra-time">${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}</span><button class="btn primary start">▶ Start the minute</button><button class="btn ghost early hidden">They read them all</button></footer>`);
    const timeEl = $('.ra-time', el), tip = $('.run-tip', el);
    let phase = 'ready', t0 = 0;
    $('.back', el).addEventListener('click', () => { stopSpeech(); intro(); });
    $('.ra-bar .start', el).addEventListener('click', (e) => {
      if (phase !== 'ready') return;
      stopSpeech();
      phase = 'running';
      t0 = performance.now();
      e.currentTarget.classList.add('hidden');
      $('.ra-bar .early', el).classList.remove('hidden');
      tip.textContent = 'Tap the sounds they get wrong.';
      tick = setInterval(() => {
        const left = Math.max(0, total - (performance.now() - t0) / 1000);
        const s = Math.ceil(left);
        timeEl.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
        if (left <= 0) {
          stopTick();
          phase = 'last';
          sfx.win();
          timeEl.textContent = 'Time!';
          tip.innerHTML = '<b>Time! Tap the last word they read.</b>';
          $('.ra-bar .early', el).classList.add('hidden');
          el.classList.add('pick-last');
        }
      }, 200);
    });
    $('.ra-bar .early', el).addEventListener('click', () => { if (phase === 'running') finish(words.length - 1, (performance.now() - t0) / 1000); });
    $$('.nw', el).forEach((tile) => tile.addEventListener('click', (e) => {
      const i = +tile.dataset.w;
      if (phase === 'last') { finish(i, total); return; }
      if (phase !== 'running') return;
      if (e.target.closest('.nw-slow')) { marks[i].slow = !marks[i].slow; tile.classList.toggle('slow', marks[i].slow); return; }
      const u = e.target.closest('.nu');
      if (!u) return;
      const j = +u.dataset.u;
      if (marks[i].wrong.has(j)) marks[i].wrong.delete(j); else marks[i].wrong.add(j);
      u.classList.toggle('wrong', marks[i].wrong.has(j));
    }));
    function finish(last, secs) {
      phase = 'done';
      stopTick();
      const score = scoreCheck(words, marks.map((m) => ({ wrong: [...m.wrong], slow: m.slow })), last, secs >= total - 0.5 ? CHECK_SECONDS : (secs * CHECK_SECONDS) / total);
      const prev = ra.checks.at(-1);
      ra.checks.push({ t: Date.now(), ...score });
      give(STARS_CHECK);
      store.save();
      checkResult(score, prev);
    }
    speak(READ_ALOUD.check);
  }

  function checkResult(score, prev) {
    const past = ra.checks.slice(-6);
    const el = screen('check-res', `${top('Made-up words check')}
      <div class="ra-body"><div class="ra-res">
        <h2>⭐ Great job reading those silly words!</h2>
        <div class="flu-res"><div><b>${score.cls}</b><small>letter sounds right in a minute</small></div><div><b>${score.whole}</b><small>whole words read right</small></div></div>
        ${prev ? `<p>Last check (${when(prev.t)}): ${prev.cls} sounds and ${prev.whole} whole words.</p>` : ''}
        ${past.length > 1 ? `<table class="ra-table"><tr><th>Date</th><th>Sounds</th><th>Whole words</th></tr>${past.map((x) => `<tr><td>${when(x.t)}</td><td>${x.cls}</td><td>${x.whole}</td></tr>`).join('')}</table>` : ''}
        <p class="muted small">Like the DIBELS nonsense-word part: made-up words (consonant, short vowel, consonant) show whether a child can sound out a word they have never seen. "Letter sounds right" counts every sound said right, alone or blended; "whole words" counts words read as one word with every sound right. The next check is in two weeks; the report's Reading tab shows them all.</p>
        <div class="row"><button class="btn primary big ok">Back to the story</button></div>
      </div></div>`);
    sfx.win();
    $('.back', el).addEventListener('click', intro);
    $('.ok', el).addEventListener('click', intro);
  }

  // From "Read to me first" (a grown-up just said they're here): straight to the story, unless the
  // two-week made-up words check is due (it's on the story card). v40.
  if (straight && !(Object.keys(ra.stories).length && checkDue(ra).due)) readStory(currentStory(ra, c.stories));
  else intro();
}
