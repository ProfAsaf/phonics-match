// The kids' growth page (🌱 on the home screen): skills mastered since the level check, the
// collections of things they know (letters, numbers, facts, words), stories read, and totals.
// Never a grade level: those are for the grown-ups' report.
import { growthSummary, collectionsFor, FULL, BASIC_SHAPES } from './growth.js';
import { sightWordTotal } from './gen/reading.js';
import { shapeSVG, solidSVG } from './svg.js';
import { speak, stopSpeech } from './speech.js';
import { GROWTH } from './lines.js';
import { $, $$, esc } from './ui.js';
import { sfx } from './sfx.js';

const SOLIDS = new Set(['cube', 'sphere', 'cylinder', 'cone', 'pyramid', 'prism']);
const day = (t) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const lvl = (n) => (n >= FULL ? 'full' : n ? 'half' : '');
const shapeColor = (n) => (n >= FULL ? '#4dabf7' : n ? '#a5d8ff' : '#e9edf3');
const shapeCell = (id, n) => (SOLIDS.has(id) ? solidSVG(id, shapeColor(n)) : shapeSVG(id, { color: shapeColor(n), stroke: n ? '#364152' : '#c5cbd6' }));
// facts sorted: known first, then the newest (objects keep their keys in the order they were added)
const sortedFacts = (counts) => Object.entries(counts).map(([id, n], i) => ({ id, n, i })).sort((a, b) => (b.n >= FULL) - (a.n >= FULL) || b.i - a.i);

export function showGrowth(root, player, { onBack }) {
  stopSpeech();
  const sum = growthSummary(player, { sightTotal: sightWordTotal() });
  const cols = collectionsFor(player, sum);
  const days = Object.values(player.days || {});
  const q = days.reduce((a, d) => a + (d.q || 0), 0), ok = days.reduce((a, d) => a + (d.ok || 0), 0), played = days.filter((d) => d.q > 0).length;
  root.innerHTML = `<div class="screen growth" style="--c:${player.color}">
    <header class="home-top"><button class="back" aria-label="Back">‹</button><div class="me"><span class="av">${player.avatar}</span><b>${esc(player.name)} is growing!</b></div><span class="g-sprout">🌱</span></header>
    <div class="g-body">
      ${skillsHTML(sum)}
      ${cols.map((c) => colHTML(c, player)).join('')}
      ${storiesHTML(sum)}
      <section class="g-card g-totals"><div><b>${q.toLocaleString()}</b><small>questions answered</small></div><div><b>${ok.toLocaleString()}</b><small>right the first time</small></div><div><b>${played}</b><small>day${played === 1 ? '' : 's'} played</small></div></section>
    </div></div>`;
  $('.back', root).addEventListener('click', () => { stopSpeech(); onBack(); });
  $$('.g-col', root).forEach((el) => el.addEventListener('click', () => {
    const c = cols.find((x) => x.id === el.dataset.id);
    sfx.tap();
    speak(c.say);
    if (c.table || c.words) openDetail(root, c, player);
  }));
  speak(GROWTH.open);
}

// a skill whose recent answers went wrong shows as practising again (🔁) until it's back
function skillsHTML(sum) {
  const all = sum.learned.length, n = sum.learned.filter((s) => !s.f).length;
  const list = sum.learned.slice(0, 8).map((s) => (s.f ? `<li class="again"><span class="medal">🔁</span><b>${esc(s.n)}</b><small>practising again</small></li>`
    : `<li><span class="medal">🏅</span><b>${esc(s.n)}</b><small>${day(s.t)}</small></li>`)).join('');
  return `<section class="g-card g-skills"><h3>🏅 Skills mastered</h3>
    ${all ? `<p class="g-big"><b>${n}</b> new skill${n === 1 ? '' : 's'} since you started!</p><ul class="g-learned">${list}</ul>${all > 8 ? `<p class="muted">and ${all - 8} more</p>` : ''}`
      : '<p class="g-big">Keep playing! Each new skill you master shows up here.</p>'}
    ${sum.known ? `<p class="muted">You already knew ${sum.known} skill${sum.known === 1 ? '' : 's'} when you started.</p>` : ''}</section>`;
}

function colHTML(c, player) {
  const count = `<span class="g-count"><b>${c.have}</b>${c.total ? ` of ${c.total}` : ''}</span>`;
  let body;
  if (c.table) {
    const fast = player.fast?.[c.id] || {};
    body = `<div class="g-mini" style="--n:${c.table.cols.length}">${c.table.rows.map((r) => c.table.cols.map((col) => { const id = c.table.id(r, col); return `<i class="${lvl(c.counts[id])}${fast[id] ? ' fast' : ''}"></i>`; }).join('')).join('')}</div>`;
  } else if (c.words) {
    const ws = sortedFacts(c.counts).slice(0, 18);
    body = ws.length ? `<div class="g-words">${ws.map((w) => `<span class="${lvl(w.n)}">${esc(w.id)}</span>`).join('')}${c.have > ws.length ? '<span class="more">…</span>' : ''}</div>` : '<p class="muted">Not yet. Keep playing!</p>';
  } else {
    const young = (player.grade ?? 1) < 1;
    const cells = c.id === 'shapes' ? c.cells.filter((id) => c.counts[id] || !young || BASIC_SHAPES.has(id)) : c.cells;
    body = `<div class="g-cells g-${c.id}">${cells.map((id) => `<span class="${lvl(c.counts[id])}" title="${esc(c.label(id))}">${c.id === 'shapes' ? shapeCell(id, c.counts[id]) : esc(c.label(id))}</span>`).join('')}</div>`;
  }
  return `<button class="g-card g-col" data-id="${c.id}"><h3><span>${c.icon} ${esc(c.name)}</span>${count}</h3>${body}</button>`;
}

function storiesHTML(sum) {
  if (!sum.reads.length) return '';
  return `<section class="g-card g-stories"><h3><span>📚 Stories</span><span class="g-count"><b>${sum.reads.length}</b></span></h3>
    ${sum.wordsRead ? `<p class="g-big"><b>${sum.wordsRead.toLocaleString()}</b> words read!</p>` : ''}
    <ul>${sum.reads.slice(0, 6).map((r) => `<li><span class="st-ico">${r.emoji || (r.mode === 'listen' ? '👂' : '📖')}</span><b>${esc(r.title)}</b>${r.n > 1 ? `<small>${r.n} times</small>` : ''}</li>`).join('')}</ul>
    ${sum.reads.length > 6 ? `<p class="muted">and ${sum.reads.length - 6} more</p>` : ''}</section>`;
}

// The whole collection: a table for adding and times, otherwise every fact or word.
// fast (⚡): right within a few seconds in a speed round (speed.js)
function openDetail(root, c, player) {
  const el = document.createElement('div');
  el.className = 'sheet-wrap';
  const fast = player?.fast?.[c.id] || {};
  const anyFast = Object.keys(fast).length > 0;
  let body;
  if (c.table?.grid) {
    const t = c.table;
    body = `<div class="g-tablewrap"><table class="g-table"><tr><th>${c.id === 'add' ? '+' : '×'}</th>${t.cols.map((x) => `<th>${x}</th>`).join('')}</tr>${t.rows.map((r) => `<tr><th>${r}</th>${t.cols.map((col) => { const id = t.id(r, col), n = c.counts[id] || 0; return `<td class="${lvl(n)}">${n ? t.show(r, col) : ''}${fast[id] ? '<sup>⚡</sup>' : ''}</td>`; }).join('')}</tr>`).join('')}</table></div>`;
  } else {
    const fs = sortedFacts(c.counts).filter((f) => !c.table || c.table.rows.some((r) => c.table.cols.some((col) => c.table.id(r, col) === f.id)));
    body = fs.length ? `<div class="g-words big">${fs.map((f) => `<span class="${lvl(f.n)}">${esc(c.label(f.id))}${fast[f.id] ? ' ⚡' : ''}</span>`).join('')}</div>` : '<p class="muted">Not yet. Keep playing!</p>';
  }
  el.innerHTML = `<div class="sheet g-sheet"><button class="x" aria-label="Close">✕</button><h3>${c.icon} ${esc(c.name)} <span class="g-count"><b>${c.have}</b>${c.total ? ` of ${c.total}` : ''}</span></h3>
    ${body}<p class="muted small"><i class="key full"></i> right two times or more · <i class="key half"></i> right once (get it right again to make it dark)${anyFast ? ' · ⚡ fast in a speed round' : ''}</p></div>`;
  root.appendChild(el);
  el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('.x')) { stopSpeech(); el.remove(); } });
}
