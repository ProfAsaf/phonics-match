// The grown-up area: players, reports (grade levels by strand, skills, history, activity, Read to
// me), school scores, settings (with the letter sounds), backups, and a one-minute read-aloud
// fluency check.
import { store } from './store.js';
import * as E from './engine.js';
import { SUBJECTS, STRANDS, DIBELS_MEASURES, IXL_STRANDS } from './curriculum.js';
import { gradeLabel, levelNumber, expectedNow, status, GRADE_CHOICES, gradeName, schoolYearFraction } from './scale.js';
import { englishVoices, configureSpeech, speak, currentVoiceName, stopSpeech, recordedVoice } from './speech.js';
import { VOICE_TEST } from './lines.js';
import { setSfx, sfx } from './sfx.js';
import { music } from './music.js';
import { $, $$, esc, toast, confirmBox, wait } from './ui.js';
import { loadFluency, fluencyNorm, fluencyGE } from './fluency.js';
import { soundsInfo, importSounds, clearImportedSounds } from './sounds.js';
import { readSeries, checkDue, STEP_NAMES, READS } from './readaloud-core.js';
import { readAloudShown } from './readaloud.js';
import { chessSummary } from './chess-rewards.js';
import { reviewSummary } from './review.js';
import { speedSummary } from './speed.js';
import { GAMES } from './games.js';
import { scoresShown } from './scores.js';
import { nextMilestone, loadMs } from './milestones.js';
import { BOOK_STARS } from './family.js';
import { hasCode, codeText } from './signin.js';
import { sync } from './family-sync.js';
import { answerLog, answersCSV, readsCSV, within } from './answers.js';
import { digest, monthDay } from './dashboard.js';
import { RUNWAY_SIZES, dressUpNow, pickDressUp, pickSize, runwaySize, sizeForGrade } from './home-games.js';

const AVATARS = ['🦊', '🐼', '🐯', '🦁', '🐸', '🐵', '🐨', '🐧', '🦄', '🐙', '🦖', '🐶', '🐱', '🐰', '🐻', '🐲'];
const COLORS = ['#ff6b6b', '#ffa94d', '#f7c531', '#51cf66', '#4dabf7', '#9775fa', '#f783ac', '#20c997'];
const SCALE = [-1, 5.5];
let root, onClose, shown = '';

export function openParent(r, opts = {}) {
  root = r;
  shown = '';
  onClose = opts.onClose;
  stopSpeech();
  music.stop(); // quiet in the grown-up area (and its reading checks)
  if (opts.startWith === 'add') return editPlayer(null);
  if (opts.startWith === 'setup') return setupCodeScreen(() => { store.save(); onClose?.(); });
  if (opts.startWith === 'sync') return syncScreen(() => { store.save(); onClose?.(); });
  parentHome();
}

function frame(title, body, { back = parentHome, cls = '' } = {}) {
  root.innerHTML = `<div class="screen parent ${cls}"><header class="p-top"><button class="p-back">‹</button><h2>${title}</h2><button class="p-close">Done</button></header><div class="p-body">${body}</div></div>`;
  if (title !== shown) for (const el of [document.scrollingElement, root]) if (el) el.scrollTop = 0; // another page starts at its top (the same one, drawn again, stays where the grown-up is)
  shown = title;
  $('.p-back', root).addEventListener('click', () => back());
  $('.p-close', root).addEventListener('click', () => { store.save(); onClose?.(); });
  return $('.p-body', root);
}

const levelText = (g) => (g < 0 ? gradeLabel(g) : `${gradeLabel(g)} · ${levelNumber(g)}`);

function parentHome() {
  const ps = store.players;
  const body = frame('Grown-ups', `
    ${ps.length ? '<button class="p-dash"><span class="av">📋</span><span class="info"><b>Parents\' dashboard</b><small>The week at a glance: where each child is, what they practised, and suggestions</small></span><span class="chev">›</span></button>' : ''}
    <div class="p-cards">${ps.map((p) => {
      const ex = expectedNow(p.grade);
      const sub = (s) => {
        if (!p.subjects?.[s]?.strands || !Object.values(p.subjects[s].strands).some((x) => x.n > 0)) return `<span class="muted">${SUBJECTS[s].name}: not played yet</span>`;
        const o = E.overallLevel(p, s), st = status(o.mean, ex);
        return `<span><i class="dot" style="background:${st.color}"></i>${SUBJECTS[s].name}: <b>${levelText(o.mean)}</b></span>`;
      };
      return `<button class="p-kid" data-id="${p.id}" style="--c:${p.color}"><span class="av">${p.avatar}</span><span class="info"><b>${esc(p.name)}</b><small>${gradeName(p.grade)} · typical level now: ${gradeLabel(ex)}</small>${sub('math')}${sub('reading')}</span><span class="chev">›</span></button>`;
    }).join('')}</div>
    ${ps.length ? '<section class="p-dress"></section>' : ''}
    <div class="p-actions">
      <button class="btn primary add">+ Add a player</button>
      <button class="btn setupcode">📋 Paste a setup code</button>
      <button class="btn fluency">📖 Read-aloud check</button>
      <button class="btn settings">⚙️ Settings</button>
      <button class="btn answers">📊 Every answer</button>
      <button class="btn backup">💾 Backup</button>
      ${sync.configured() ? '<button class="btn famsync">☁️ Family sync</button>' : ''}
    </div>
    <p class="fine">Levels use a grade scale like IXL's diagnostic: 270 means "ready for late-2nd-grade skills". They are estimates from the questions answered here, not a standardized test; the band on each bar shows how sure the estimate is. From kindergarten up, each child also sees their own numbers on their 🌱 My growth page (Edit player can turn that off).</p>`, { back: () => { store.save(); onClose?.(); } });
  $$('.p-kid', body).forEach((b) => b.addEventListener('click', () => report(store.player(b.dataset.id))));
  if (ps.length) dressUpRows($('.p-dress', body));
  $('.p-dash', body)?.addEventListener('click', dashboardScreen);
  $('.add', body).addEventListener('click', () => editPlayer(null));
  $('.setupcode', body).addEventListener('click', () => setupCodeScreen(parentHome));
  $('.fluency', body).addEventListener('click', () => fluencyStart());
  $('.settings', body).addEventListener('click', settingsScreen);
  $('.answers', body).addEventListener('click', answersScreen);
  $('.backup', body).addEventListener('click', backupScreen);
  $('.famsync', body)?.addEventListener('click', () => syncScreen(parentHome));
}

// Dress-up or Balloon Pop (v46): a row for each child, and one tap changes their home screen (home-games.js), with family
// sync on their own tablet too. With dress-up on, a second row says which version of Royal Runway they play.
const DRESS = [['off', '🎈', 'Balloon Pop'], ['on', '👗', 'Dress-up'], ['both', '🎈👗', 'Both']];
const SIZE = {
  little: ['Littlest', 'Nothing to read: listen for a color, find three things in it, then see who has more.'],
  easy: ['Easy', 'A short invitation with two wishes, three things to pick from, and shorter days.'],
  full: ['Full', 'The whole game: longer invitations with three wishes, more classmates, and more math.'],
};
function dressUpRows(el) {
  const seg = (k, p, list, now) => `<div class="p-seg" role="group">${list.map(([v, label]) => `<button data-k="${k}" data-id="${p.id}" data-v="${v}" class="${v === now ? 'on' : ''}" aria-pressed="${v === now}">${label}</button>`).join('')}</div>`;
  const draw = () => {
    el.innerHTML = `<h3>👗 Dress-up or 🎈 Balloon Pop?</h3><p class="p-sub">Tap to switch a child's home screen${sync.on() ? ', on every device' : ''}.</p>
      ${store.players.map((p) => {
        const now = dressUpNow(p), size = runwaySize(p);
        return `<div class="pd-kid" data-id="${p.id}"><b><i>${p.avatar}</i>${esc(p.name)} <small>${gradeName(p.grade)}</small></b>${seg('dressUp', p, DRESS.map(([v, icon, name]) => [v, `<i>${icon}</i>${name}`]), now)}
          ${now === 'off' ? '' : `<div class="pd-size"><span>Version</span>${seg('dressSize', p, RUNWAY_SIZES.map((v) => [v, SIZE[v][0]]), size)}</div><small class="pd-what">${SIZE[size][1]}${size === sizeForGrade(p.grade) ? ' <em>Fits their grade.</em>' : ''}</small>`}</div>`;
      }).join('')}`;
  };
  draw();
  el.addEventListener('click', (e) => {
    const b = e.target.closest('.p-seg button'), p = b && store.player(b.dataset.id);
    if (!p || b.classList.contains('on')) return;
    p.settings = (b.dataset.k === 'dressUp' ? pickDressUp : pickSize)(p, b.dataset.v);
    store.save();
    draw();
    $(`.pd-kid[data-id="${p.id}"] button[data-k="${b.dataset.k}"].on`, el)?.focus({ preventScroll: true }); // (the row is drawn again: whoever uses a keyboard or VoiceOver stays where they were)
    toast(b.dataset.k === 'dressUp' ? { off: `${p.name} has Balloon Pop now`, on: `${p.name} has the dress-up game now`, both: `${p.name} has both games now` }[b.dataset.v] : `${p.name} plays the ${SIZE[b.dataset.v][0].toLowerCase()} version now`);
  });
}

// ---------------------------------------------------------------- parents' dashboard (dashboard.js)
// Every child on one card: where they are, the last 7 days, what they practised, what's going well,
// and up to three suggestions. The names lead to the full reports (and back here). With family sync
// on, each opening first asks the family's copy for the latest (v40: a child may be playing on a
// tablet right now) and draws again with what arrived; fresh: when that last answered.
function dashboardScreen({ fresh = 0 } = {}) {
  const now = Date.now(), ps = store.players;
  const syncing = sync.on();
  const clock = (t) => new Date(t).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  const cards = ps.map((p) => [p, digest(p, { now, gameName: (id) => GAMES[id]?.name || id })]);
  const played = cards.filter(([, c]) => c.week.q);
  const row = (p, c, s) => {
    const w = c.where[s], sub = SUBJECTS[s];
    if (!w.started) return `<div class="d-row"><span class="d-subj">${sub.icon} ${sub.name}</span><span class="d-lvl muted">Not started yet</span></div>`;
    const ixl = s === 'math' && Number.isFinite(p.school?.ixl?.overall) ? ` · school IXL ${p.school.ixl.overall}${p.school.ixl.date ? ` (${monthDay(p.school.ixl.date)})` : ''}` : '';
    const meta = w.placed ? (w.growth != null && Math.abs(w.growth) >= 0.05 ? `${delta(w.growth)} since the level check` : 'level check done') : `level check: ${w.check.n} of ${w.check.of} questions, so this may still move`;
    return `<div class="d-row"><span class="d-subj">${sub.icon} ${sub.name}</span><span class="d-lvl"><b>${w.text}</b><span class="chip" style="background:${w.status.color}">${w.status.label}</span></span><small class="d-meta">${meta}${ixl}</small></div>`;
  };
  const week = (c) => {
    const w = c.week;
    if (!w.q) return `<span class="muted">${c.lastPlayed ? `No games in the last 7 days (last on ${monthDay(c.lastPlayed)}).` : 'Not played yet.'}</span>`;
    const games = Object.entries(w.games).sort((a, b) => b[1] - a[1]).map(([id, n]) => `${GAMES[id]?.icon || '🎮'} ${esc(GAMES[id]?.name || id)} ×${n}`).join(', ');
    return `<b>Last 7 days:</b> ${w.days} day${w.days === 1 ? '' : 's'} · ${w.min} min on questions · ${w.q} questions · ${Math.round(w.pct * 100)}% right on the first try${games ? ` · ${games}` : ''}`;
  };
  const work = (c) => {
    const top = c.working.slice(0, 3);
    if (top.length) return `<p class="d-work"><b>Practising:</b> ${top.map((x) => `${esc(x.name)} <small>(${x.ok} of ${x.n} right)</small>`).join(' · ')}</p>`;
    if (!c.week.q) return '';
    // a finished check with no practice yet says so (practice starts with that subject's next round)
    const done = ['math', 'reading'].filter((s) => c.where[s].placed).map((s) => SUBJECTS[s].name.toLowerCase());
    const next = done.length === 2 ? 'both level checks are done, so practice starts with the next round'
      : done.length ? `the ${done[0]} level check is done, so ${done[0]} practice starts with the next ${done[0]} round` : 'practice starts after the level check';
    return `<p class="d-work"><b>Practising:</b> <span class="muted">only level-check questions so far (from every area); ${next}</span></p>`;
  };
  const items = (xs) => xs.map((x) => `<li><span class="d-ic">${x.icon}</span><span>${esc(x.text)}</span></li>`).join('');
  const body = frame('📋 Parents\' dashboard', `
    <p class="p-sub">The last 7 days, from ${syncing ? "the family's games" : `this device's copy of everyone's games${sync.configured() ? ' (family sync keeps it up to date)' : ''}`}. ${played.length ? `${played.length} of ${ps.length} played: ${played.reduce((a, [, c]) => a + c.week.q, 0)} questions, ${played.reduce((a, [, c]) => a + c.week.min, 0)} minutes on questions.` : 'Nobody has played in the last 7 days.'}${syncing ? ` <span class="d-sync">${fresh ? `Up to date as of ${clock(fresh)}. <button class="link d-again">🔄 Check again</button>` : 'Checking for the latest from the other devices…'}</span>` : ''}</p>
    <div class="d-cards">${cards.map(([p, c]) => `<section class="d-kid" style="--c:${p.color}">
      <button class="d-head" data-id="${p.id}"><span class="av">${p.avatar}</span><span class="d-name"><b>${esc(c.name)}</b><small>${gradeName(p.grade)}</small></span><span class="d-more">Full report ›</span></button>
      <div class="d-where">${row(p, c, 'math')}${row(p, c, 'reading')}</div>
      <p class="d-week">${week(c)}</p>${work(c)}
      ${c.good.length ? `<ul class="d-list d-good">${items(c.good)}</ul>` : ''}
      <h4 class="d-h">Suggestions</h4>
      <ul class="d-list d-tips">${c.tips.length ? items(c.tips) : '<li><span class="d-ic">👍</span><span>Nothing to change right now: keep going.</span></li>'}</ul>
    </section>`).join('')}</div>
    <p class="fine">Levels are the reports' own estimates. Suggestions come from simple rules, most important first and at most three a child: a subject not started yet, the school's reading check, Read to me this week, the area furthest behind once the level check is done, a hard week (under 60% right), a game left early again and again, days without play, “Not sure” a lot, slow math facts, and books read together. “For home” ideas are for the area that matters most at the child's grade.</p>`);
  $$('.d-head', body).forEach((b) => b.addEventListener('click', () => report(store.player(b.dataset.id), 'math', dashboardScreen)));
  $('.d-again', body)?.addEventListener('click', () => dashboardScreen());
  if (!syncing || fresh) return;
  sync.cycle({ force: true }).then((r) => {
    if (!body.isConnected) return; // (gone on to something else)
    const note = $('.d-sync', body);
    if (r?.skipped) { note?.remove(); return; }
    if (r?.error) {
      if (note) note.innerHTML = `Couldn't reach the family's games just now (${esc(r.error)}), so this may be behind. <button class="link d-again">🔄 Try again</button>`;
      $('.d-again', body)?.addEventListener('click', () => dashboardScreen());
      return;
    }
    const keep = [document.scrollingElement, root].map((el) => [el, el?.scrollTop || 0]); // drawn again where the grown-up is
    dashboardScreen({ fresh: Date.now() });
    for (const [el, y] of keep) if (el) el.scrollTop = y;
  });
}

// ---------------------------------------------------------------- report
const X = (g) => 8 + ((Math.max(SCALE[0], Math.min(SCALE[1], g)) - SCALE[0]) / (SCALE[1] - SCALE[0])) * 284;
function barSVG(info, st, ex, base) {
  let s = `<svg viewBox="0 0 300 34" class="lvlbar">`;
  s += `<rect x="8" y="12" width="284" height="10" rx="5" fill="#eef1f6"/>`;
  s += `<rect x="${X(st.lo)}" y="12" width="${X(st.hi) - X(st.lo)}" height="10" rx="5" fill="#dfe5ef"/>`;
  for (let g = -1; g <= 5; g++) s += `<line x1="${X(g)}" y1="10" x2="${X(g)}" y2="24" stroke="#c3cad8" stroke-width="1"/><text x="${X(g) + 2}" y="33" font-size="7.5" fill="#8a93a6">${g < 0 ? 'PK' : g === 0 ? 'K' : g}</text>`;
  s += `<line x1="${X(ex)}" y1="4" x2="${X(ex)}" y2="28" stroke="#36405a" stroke-width="1.6" stroke-dasharray="2 2"/>`;
  if (base != null) s += `<rect x="${X(base) - 4}" y="13" width="8" height="8" transform="rotate(45 ${X(base)} 17)" fill="#fff" stroke="#6c757d" stroke-width="1.6"/>`;
  if (info.state === 'mastered') s += `<rect x="${X(st.lo)}" y="12" width="${X(st.hi) - X(st.lo)}" height="10" rx="5" fill="#3aa757" opacity=".85"/>`;
  else if (info.state !== 'notyet') {
    const c = status(info.mean, ex).color;
    s += `<rect x="${X(info.q10)}" y="13" width="${Math.max(3, X(info.q90) - X(info.q10))}" height="8" rx="4" fill="${c}" opacity=".35"/>`;
    s += `<circle cx="${X(info.mean)}" cy="17" r="6.5" fill="${c}" stroke="#fff" stroke-width="2"/>`;
  }
  return s + '</svg>';
}
function baselineFor(player, strandId) {
  const p = E.schoolPrior(player, strandId);
  return p ? p.mean : null;
}

function report(player, tab = 'math', back = parentHome) {
  const ex = expectedNow(player.grade);
  const tabs = ['math', 'reading', 'activity'];
  const body = frame(`${player.avatar} ${esc(player.name)}`, `
    <div class="p-sub">${gradeName(player.grade)} · a typical ${gradeName(player.grade)} student is at <b>${gradeLabel(ex)}</b> right now <button class="link edit">Edit player & school scores</button></div>
    <div class="tabs">${tabs.map((t) => `<button class="tab ${t === tab ? 'on' : ''}" data-t="${t}">${t === 'math' ? '🔢 Math' : t === 'reading' ? '📖 Reading' : '📅 Activity'}</button>`).join('')}</div>
    <div class="tab-body"></div>`, { back });
  $('.edit', body).addEventListener('click', () => editPlayer(player));
  $$('.tab', body).forEach((b) => b.addEventListener('click', () => report(player, b.dataset.t, back)));
  const tb = $('.tab-body', body);
  if (tab === 'activity') return activityTab(player, tb);
  const subject = tab;
  E.ensureSubject(player, subject);
  const o = E.overallLevel(player, subject);
  const stO = status(o.mean, ex);
  const pp = E.placementProgress(player, subject);
  const placed = E.placementDone(player, subject);
  const answered = SUBJECTS[subject].strands.reduce((a, id) => a + player.subjects[subject].strands[id].n, 0);
  const ixlOverall = subject === 'math' && Number.isFinite(player.school?.ixl?.overall) ? player.school.ixl.overall : null;
  const gs = E.growthSince(player, subject);
  const when = (t) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const learned = Object.values(player.mastered || {}).filter((m) => !m.k && STRANDS[m.s]?.subject === subject).sort((a, b) => b.t - a.t);
  const nLearned = learned.filter((m) => !m.f).length;
  tb.innerHTML = `
    <div class="overall" style="--sc:${stO.color}">
      <div><small>Overall ${subject} level</small><b>${answered ? levelText(o.mean) : 'Not measured yet'}</b>
      ${answered ? `<span class="chip" style="background:${stO.color}">${stO.label}</span>` : ''}</div>
      <div class="ov-meta">${placed ? `Level check done${player.subjects[subject].placedAt ? ' ' + new Date(player.subjects[subject].placedAt).toLocaleDateString() : ''}` : `Level check: ${pp.n} of about ${pp.max} questions`}
      · ${answered} answers${ixlOverall ? ` · school IXL (Sept): ${ixlOverall}` : ''}</div>
      ${gs && gs.overall != null ? `<div class="ov-growth">${delta(gs.overall)} points since the level check${gs.since ? ` on ${when(gs.since)}` : ''}${nLearned ? ` · ${nLearned} skill${nLearned === 1 ? '' : 's'} learned` : ''}</div>` : ''}
    </div>
    <div class="legend"><span><i class="lg-dot"></i> estimate (band = likely range)</span><span><i class="lg-exp"></i> typical for grade now</span><span><i class="lg-base"></i> from school scores</span></div>
    ${scoresShown(player) ? `<p class="muted small sc-note">📊 ${esc(player.name)} sees these numbers too, on their own 🌱 My growth page once the level check is done: the overall level, each area, and the ▲ rise since the level check. Not the “typical for grade” line, the colours or the ▼ drops. After a round, the game tells them when a score reaches a new high.</p>` : ''}
    <div class="strands">${SUBJECTS[subject].strands.map((id) => {
      const st = STRANDS[id], info = E.strandInfo(player, id);
      const txt = info.state === 'mastered' ? '<span class="ok">Mastered ✓</span>' : info.state === 'notyet' ? '<span class="muted">Not started yet</span>' : info.n === 0 ? `<span class="muted">${info.generic ? 'Not measured yet' : 'Starting guess: ' + levelText(info.mean)}</span>` : `<b>${levelText(info.mean)}</b>${info.sd > 0.45 ? ' <span class="muted">(still measuring)</span>' : ''}`;
      return `<button class="strand" data-id="${id}"><div class="s-head"><span>${st.name}</span><span>${txt}${gs?.strands[id] != null ? ' ' + delta(gs.strands[id]) : ''}</span></div>${barSVG(info, st, ex, info.state === 'level' || info.state === 'measuring' ? baselineFor(player, id) : null)}</button>`;
    }).join('')}</div>
    ${learned.length ? `<div class="learned-sum"><h4>Skills learned since the level check (${nLearned})</h4><p class="muted small">${learned.map((m) => `${esc(m.n)} (${when(m.t)}${m.f ? ', practising again' : ''})`).join(' · ')}</p>
      <p class="muted small">A skill counts as learned when the level estimate passes it and ${esc(player.name)}'s own answers show it: three in four right at that level, on two different days. For skills with a facts grid (adding, taking away, times tables, dividing, letters, letter sounds, numbers), three quarters of the facts each right on two different days. "Practising again" means recent answers at that level were mostly wrong.</p></div>` : ''}
    <div class="p-actions"><button class="btn redo">Redo the ${subject} level check</button></div>
    ${subject === 'reading' ? readAloudSummary(player) + booksSummary(player) + retellSummary(player) + fluencySummary(player) : ''}`;
  $$('.strand', tb).forEach((b) => b.addEventListener('click', () => strandSheet(player, b.dataset.id)));
  $('.redo', tb).addEventListener('click', async () => {
    if (await confirmBox(`Start a new ${subject} level check for ${player.name}? Their history stays; the next ${subject} game starts with the check.`, { ok: 'Start new check' })) {
      E.restartPlacement(player, subject); store.save(); report(player, subject, back);
    }
  });
}

// A change in level on the report's 100-points-a-grade scale: ▲ 30, ▼ 10, or ±0.
function delta(d) {
  const pts = Math.round(d * 100);
  if (Math.abs(pts) < 5) return '<span class="dlt same">±0</span>';
  return `<span class="dlt ${pts > 0 ? 'up' : 'down'}">${pts > 0 ? '▲' : '▼'} ${Math.abs(pts)}</span>`;
}

function sparkSVG(hist) {
  if (!hist || hist.length < 2) return '<p class="muted">The history line appears after a few days of play.</p>';
  const pts = hist.slice(-60);
  const xs = pts.map((p) => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs) || x0 + 1;
  const ys = pts.flatMap((p) => [(p[1] - p[2]) / 100, (p[1] + p[2]) / 100]);
  let y0 = Math.floor(Math.min(...ys) * 2) / 2, y1 = Math.ceil(Math.max(...ys) * 2) / 2;
  if (y1 - y0 < 1) { y0 -= 0.5; y1 += 0.5; }
  const X2 = (x) => 30 + ((x - x0) / Math.max(1, x1 - x0)) * 260, Y = (y) => 90 - ((y - y0) / (y1 - y0)) * 80;
  const band = pts.map((p) => `${X2(p[0])},${Y((p[1] + p[2]) / 100)}`).join(' ') + ' ' + [...pts].reverse().map((p) => `${X2(p[0])},${Y((p[1] - p[2]) / 100)}`).join(' ');
  let s = `<svg viewBox="0 0 300 104" class="spark">`;
  for (let g = Math.ceil(y0); g <= y1; g += 0.5) s += `<line x1="30" y1="${Y(g)}" x2="290" y2="${Y(g)}" stroke="#e3e7ef"/><text x="2" y="${Y(g) + 3}" font-size="8" fill="#8a93a6">${g < 0 ? 'PK' : g.toFixed(1)}</text>`;
  s += `<polygon points="${band}" fill="#4dabf7" opacity=".2"/><polyline points="${pts.map((p) => `${X2(p[0])},${Y(p[1] / 100)}`).join(' ')}" fill="none" stroke="#1c7ed6" stroke-width="2.5"/>`;
  const d = (n) => new Date(n * 86400000).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  s += `<text x="30" y="102" font-size="8" fill="#8a93a6">${d(x0)}</text><text x="290" y="102" font-size="8" fill="#8a93a6" text-anchor="end">${d(x1)}</text>`;
  return s + '</svg>';
}

function strandSheet(player, id) {
  const st = STRANDS[id], info = E.strandInfo(player, id);
  const sk = E.skillStatus(player, id);
  const label = { mastered: '✓ Mastered', working: '▶ Working on', next: '○ Coming next', later: '· Later' };
  const row = (s) => `<li class="${s.status}"><b>${esc(s.name)}</b><small>${gradeLabel(s.lo)} to ${gradeLabel(s.hi)}${s.n ? ` · ${s.n} tries${s.acc != null ? `, ${Math.round(s.acc * 100)}% right recently` : ''}` : ''}</small></li>`;
  const el = document.createElement('div');
  el.className = 'sheet-wrap';
  el.innerHTML = `<div class="sheet strand-sheet"><button class="x">✕</button><h3>${st.name}</h3><p class="muted">${st.about}</p>
    <p>${info.state === 'mastered' ? 'Everything in this area is mastered.' : info.state === 'notyet' ? 'Not started yet (this area begins later).' : `Level: <b>${levelText(info.mean)}</b> · likely between ${gradeLabel(info.q10)} and ${gradeLabel(info.q90)} · ${info.n} answers`}</p>
    ${sparkSVG(player.history?.[id])}
    ${['working', 'next'].map((g) => sk.some((s) => s.status === g) ? `<h4>${label[g]}</h4><ul class="skills">${sk.filter((s) => s.status === g).map(row).join('')}</ul>` : '').join('')}
    ${sk.some((s) => s.status === 'mastered') ? `<h4>${label.mastered} (${sk.filter((s) => s.status === 'mastered').length})</h4><p class="muted small">${sk.filter((s) => s.status === 'mastered').map((s) => esc(s.name)).join(' · ')}</p>` : ''}
    ${sk.some((s) => s.status === 'later') ? `<h4>${label.later} (${sk.filter((s) => s.status === 'later').length})</h4><p class="muted small">${sk.filter((s) => s.status === 'later').map((s) => esc(s.name)).join(' · ')}</p>` : ''}</div>`;
  root.appendChild(el);
  el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('.x')) el.remove(); });
}

function activityTab(player, tb) {
  const days = player.days || {};
  const today = new Date();
  const list = [];
  for (let k = 13; k >= 0; k--) { const d = new Date(today); d.setDate(d.getDate() - k); const key = E.dayKey(d.getTime()); list.push({ d, ...(days[key] || { q: 0, ok: 0, ms: 0 }) }); }
  const maxQ = Math.max(10, ...list.map((x) => x.q));
  const week = list.slice(-7);
  const wq = week.reduce((a, x) => a + x.q, 0), wok = week.reduce((a, x) => a + x.ok, 0), wms = week.reduce((a, x) => a + x.ms, 0);
  let streak = 0;
  for (let k = list.length - 1; k >= 0 && list[k].q > 0; k--) streak++;
  const skillName = (id) => E.SKILL[id]?.name || id;
  tb.innerHTML = `
    <div class="stats"><div><b>${wq}</b><small>questions this week</small></div><div><b>${wq ? Math.round((wok / wq) * 100) : 0}%</b><small>right on the first try</small></div><div><b>${Math.round(wms / 60000)}</b><small>minutes answering</small></div><div><b>${streak}</b><small>day streak</small></div></div>
    <svg viewBox="0 0 300 110" class="daybars">${list.map((x, i) => `<rect x="${8 + i * 20.5}" y="${92 - (x.q / maxQ) * 80}" width="15" height="${(x.q / maxQ) * 80}" rx="3" fill="#4dabf7"/><rect x="${8 + i * 20.5}" y="${92 - (x.ok / maxQ) * 80}" width="15" height="${(x.ok / maxQ) * 80}" rx="3" fill="#1c7ed6"/><text x="${15.5 + i * 20.5}" y="104" font-size="7.5" text-anchor="middle" fill="#8a93a6">${x.d.getDate()}</text>`).join('')}</svg>
    <p class="muted small">Light bars: questions per day. Dark: right on the first try.</p>
    ${sessionsHTML(player)}
    ${gamesHTML(player)}
    ${areasHTML(player)}
    ${taughtHTML(player)}
    ${reviewHTML(player)}
    ${speedHTML(player)}
    ${chessHTML(player)}
    <h4>Recent answers</h4>
    <ul class="recent">${(player.log || []).slice(-25).reverse().map((l) => `<li class="${l.ok ? 'ok' : 'miss'}"><span>${l.ok ? '✓' : l.dk ? '🤔' : '✗'}</span><b>${esc(skillName(l.s))}</b><small>${gradeLabel(l.b)} · ${Math.round(l.ms / 100) / 10}s${l.ns ? ' · no sound: not counted' : l.ag !== 'r' && E.isLeftOut(player, l) ? ' · not counted' : ''}</small></li>`).join('') || '<li class="muted">No answers yet.</li>'}</ul>`;
  wireSessions(player, tb);
}

// v41: the play sessions in the answer log, each of which a grown-up can leave out of the levels (a
// tired evening, no sound, someone else playing) or count again. The answers stay in the records;
// only the levels are worked out again (engine.js leaveOut()).
const clockOf = (t) => new Date(t).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
const dayOf = (t) => new Date(t).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
function sessionsHTML(player) {
  const list = E.playSessions(player);
  if (!list.length) return '';
  return `<h4>Play sessions</h4>
    <p class="muted small">If a session doesn't show what ${esc(player.name)} can do (no sound, too tired, someone else playing), tap <b>Don't count</b>: its answers stay in the records but stop moving the levels. <b>Count again</b> puts them back.</p>
    <p class="sess-note small" hidden></p>
    <ul class="sessions">${list.map((x, i) => `<li class="${x.out ? 'out' : ''}">
      <div><b>${x.sub === 'math' ? '🔢 Math' : '📖 Reading'}</b> · ${dayOf(x.from)}, ${clockOf(x.from)}${x.to - x.from > 60000 ? `–${clockOf(x.to)}` : ''}
      <small>${x.n} answer${x.n === 1 ? '' : 's'}${x.n ? ` · ${Math.round((100 * x.ok) / x.n)}% right first try` : ''}${x.out ? ' · not counted' : ''}</small></div>
      ${x.can ? `<button class="btn small sess" data-i="${i}">${x.out ? 'Count again' : "Don't count"}</button>` : '<small class="muted">too far back to change</small>'}</li>`).join('')}</ul>`;
}
function wireSessions(player, tb) {
  const list = E.playSessions(player);
  $$('.sess', tb).forEach((b) => b.addEventListener('click', async () => {
    const x = list[+b.dataset.i];
    const what = `${x.sub === 'math' ? 'math' : 'reading'} on ${dayOf(x.from)}, ${clockOf(x.from)} (${x.n} answers)`;
    if (!x.out && !(await confirmBox(`Don't count ${player.name}'s ${what}? The ${x.sub} levels are worked out again without those answers. You can count them again later.`, { ok: "Don't count" }))) return;
    const ids = SUBJECTS[x.sub].strands, before = Object.fromEntries(ids.map((id) => [id, E.strandInfo(player, id).mean]));
    if (!E.leaveOut(player, x, !x.out)) { toast('Those answers are too far back to change now.'); return; }
    store.save();
    activityTab(player, tb);
    const moved = ids.map((id) => [id, Math.round((E.strandInfo(player, id).mean - before[id]) * 100)]).filter(([, d]) => Math.abs(d) >= 5);
    const n = $('.sess-note', tb);
    n.hidden = false;
    n.innerHTML = `${x.out ? 'Counted again.' : 'Not counted any more.'} ${moved.length ? moved.map(([id, d]) => `${esc(STRANDS[id].name)} ${d > 0 ? '▲' : '▼'} ${Math.abs(d)}`).join(' · ') : 'The levels hardly moved.'}`;
  }));
}

// Where the questions went lately (the last 200 answers), by area. The game gives more time to what
// matters most at the child's grade, and to the areas where the child is behind (curriculum.js).
function areasHTML(player) {
  const log = player.log || [];
  if (log.length < 10) return '';
  const by = { math: {}, reading: {} };
  for (const l of log) { const st = E.SKILL[l.s]?.strand, sub = STRANDS[st]?.subject; if (sub) by[sub][st] = (by[sub][st] || 0) + 1; }
  const rows = (sub) => {
    const list = Object.entries(by[sub]).sort((a, b) => b[1] - a[1]), tot = list.reduce((a, [, n]) => a + n, 0);
    return tot ? `<ul class="gamepicks"><li class="muted small">${SUBJECTS[sub].icon} ${SUBJECTS[sub].name} · ${tot} answers</li>${list.map(([id, n]) => `<li><span class="gp-name">${esc(STRANDS[id].name)}</span><span class="gp-bar"><i style="width:${Math.round((100 * n) / tot)}%"></i></span><small>${Math.round((100 * n) / tot)}%</small></li>`).join('')}</ul>` : '';
  };
  return `<h4>Recent questions by area</h4>${rows('math')}${rows('reading')}
    <p class="muted small">Out of the last ${log.length} answers. More time goes to what matters most in ${gradeName(player.grade)} (in math the core work of the grade, in reading the foundations early on and comprehension later) and to the areas where ${esc(player.name)} is behind. Focus areas in Edit player add more.</p>`;
}

// Worked examples shown (teach.js): which skills, how often, and how the next answers went.
function taughtHTML(player) {
  const t = Object.entries(player.taught || {});
  if (!t.length) return '';
  const list = t.sort((a, b) => (b[1].last || 0) - (a[1].last || 0)).slice(0, 12);
  const after = (id, since) => (player.log || []).filter((l) => l.s === id && l.t > since && !l.dk);
  return `<h4>Shown how (worked examples)</h4><ul class="taught">${list.map(([id, r]) => {
    const a = after(id, r.last), ok = a.filter((l) => l.ok).length;
    const when = new Date(r.last).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    return `<li><b>${esc(E.SKILL[id]?.name || id)}</b><small>${r.n === 1 ? 'once' : `${r.n} times`}, last on ${when}${r.skips ? ` (skipped ${r.skips === 1 ? 'once' : `${r.skips} times`})` : ''}${a.length ? ` · since then ${ok} of ${a.length} right` : ''}</small></li>`;
  }).join('')}</ul>
    <p class="muted small">A short example of how to work it out, before a question on a skill that is new to ${esc(player.name)}, or after two misses in a row on it. Edit player can turn them off.</p>`;
}

// Spaced review (review.js): missed questions waiting to come back, and how the comebacks went.
function reviewHTML(player) {
  const r = reviewSummary(player);
  if (!r.waiting && !r.round.n && !r.day.n && !r.done) return '';
  const pct = (x) => (x.n ? ` (${x.ok} of ${x.n} right)` : '');
  return `<h4>Coming back (missed questions)</h4>
    <p class="small">${r.waiting} waiting${r.dueNow ? `, ${r.dueNow} due now` : ''}. In the last two weeks: ${r.round.n} second chances in the same round${pct(r.round)}, ${r.day.n} back on a later day${pct(r.day)}.${r.done ? ` ${r.done} learned (right twice, days apart).` : ''}</p>
    <p class="muted small">A question missed on the first try comes back two questions later, then the next day, and 4 days after that; right both times, it's done. One from an earlier day a round. Questions well above the child's level (asked now and then as a stretch) aren't kept.</p>`;
}

// Speed rounds (speed.js): one minute of easy questions, best and recent scores.
function speedHTML(player) {
  const all = speedSummary(player);
  const rows = Object.entries(all).filter(([, x]) => x.runs);
  if (!rows.length) return '';
  return `<h4>Speed rounds (right in one minute)</h4><ul class="taught">${rows.map(([s, x]) => `<li><b>${s === 'math' ? '🔢 Math facts' : '📖 Reading'}: best ${x.best}</b><small>${x.runs} round${x.runs === 1 ? '' : 's'} · last ${x.recent.join(', ')}${x.runs >= 6 ? ` · first three averaged ${Math.round(x.firstAvg)}, last five ${Math.round(x.lastAvg)}` : ''}${x.acc != null ? ` · ${Math.round(100 * x.acc)}% right lately` : ''}</small></li>`).join('')}</ul>
    <p class="muted small">Easy questions a step below ${esc(player.name)}'s level, as many as they can in a minute. They build speed: ${player.grade <= 2 ? 'reading words at a glance, which the school measures in a minute too' : 'facts and sentences read at a glance'}. Personal bests only. Edit player can turn it off.</p>`;
}

// Which games the child picks, and for how long: what is holding them.
function gamesHTML(player) {
  const all = player.games || {};
  const week = {};
  const today = new Date();
  for (let k = 0; k < 7; k++) {
    const d = new Date(today);
    d.setDate(d.getDate() - k);
    for (const [id, n] of Object.entries(player.days?.[E.dayKey(d.getTime())]?.g || {})) week[id] = (week[id] || 0) + n;
  }
  const ids = Object.keys(GAMES).filter((id) => all[id]?.rounds).sort((a, b) => all[b].rounds - all[a].rounds);
  if (!ids.length) return '<h4>Games picked</h4><p class="muted small">Which games get picked shows up here after a round or two.</p>';
  const max = Math.max(...ids.map((id) => all[id].rounds));
  return `<h4>Games picked</h4><ul class="gamepicks">${ids.map((id) => {
    const g = all[id];
    const onQ = g.tms > 60000 ? ` · ${Math.round((100 * g.qms) / g.tms)}% on questions` : '';
    return `<li><span class="gp-name">${GAMES[id].icon} ${GAMES[id].name}</span><span class="gp-bar"><i style="width:${Math.round((100 * g.rounds) / max)}%"></i></span><small>${g.rounds} round${g.rounds === 1 ? '' : 's'} · ${Math.round(g.ms / 60000)} min${onQ}${week[id] ? ` · ${week[id]} this week` : ''}</small></li>`;
  }).join('')}</ul>`;
}

// Chess: games and wins by animal, and Dragon's rating, which sits near the child's playing strength.
function chessHTML(player) {
  const c = chessSummary(player.chess), r = c.races;
  if (!c.games && !c.freeGames && !r.of) return '<h4>Chess</h4><p class="muted small">No chess games finished yet.</p>';
  const d = c.dragon, n = esc(player.name);
  return `<h4>Chess</h4><div class="chess-sum">
    ${c.games ? `<p>${c.games} game${c.games === 1 ? '' : 's'}: <b>${c.w}</b> won, ${c.l} lost, ${c.d} drawn. Wins: ${c.animals.filter((x) => x.w).map((x) => `${x.o.emoji} ${x.w}`).join(' · ') || 'none yet'}.</p>` : ''}
    ${d ? `<p>🐉 Dragon's level: <b>${d.r}</b> after ${d.n} game${d.n === 1 ? '' : 's'} (${d.hist.slice(-8).join(' → ')}). It goes up when ${n} wins and down when ${n} loses, so it settles near ${n}'s playing strength. The numbers are rough, on a scale like chess sites' ratings.</p>` : ''}
    ${r.of ? `<p>Pawn races (short games with only pawns): ${r.of} finished, <b>${r.won}</b> won.</p>` : ''}
    ${c.freeGames ? `<p>Free play: caught all the pieces ${c.freeGames} time${c.freeGames === 1 ? '' : 's'}.</p>` : ''}
  </div>`;
}

// Read to me: each story's first (cold) read and its last read, in words correct per minute, and
// the made-up words checks. The first reads, on stories never seen, show fluency growing; the last
// reads show the practice paying off.
function readAloudSummary(player) {
  const ra = player.readAloud;
  const rows = readSeries(ra), checks = ra?.checks || [], lists = ra?.lists || [];
  const name = esc(player.name);
  if (!rows.length && !checks.length && !lists.length) return `<div class="flu-sum ra-sum"><h4>📖 Read to me</h4><p class="muted">No stories read aloud yet. ${readAloudShown(player) ? `“📖 Read to me” is on ${name}'s home screen: they read a short story to you three times while you tap the words they miss.` : `Turn on “📖 Read to me” for ${name} in Edit player.`}</p></div>`;
  const last = rows.slice(-12);
  let chart = '';
  if (last.length) {
    const max = Math.max(20, ...last.flatMap((r) => [r.cold.wcpm, r.hot?.wcpm || 0])) * 1.15;
    const X = (i) => 22 + (last.length === 1 ? 128 : (i * 268) / (last.length - 1)), Y = (v) => 98 - (v / max) * 86;
    const line = (pts, color) => (pts.length > 1 ? `<polyline points="${pts.map(([x, y]) => `${x},${y}`).join(' ')}" fill="none" stroke="${color}" stroke-width="2"/>` : '') + pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="${color}"/>`).join('');
    const cold = last.map((r, i) => [X(i), Y(r.cold.wcpm)]), hot = last.map((r, i) => (r.hot ? [X(i), Y(r.hot.wcpm)] : null)).filter(Boolean);
    const ticks = [0, Math.round(max / 2), Math.round(max * 0.9)];
    chart = `<svg viewBox="0 0 300 112" class="ra-svg">${ticks.map((t) => `<line x1="20" x2="294" y1="${Y(t)}" y2="${Y(t)}" stroke="#eef1f6"/><text x="2" y="${Y(t) + 3}" font-size="7.5" fill="#8a93a6">${t}</text>`).join('')}${line(cold, '#4dabf7')}${line(hot, '#2f9e44')}${last.map((r, i) => `<text x="${X(i)}" y="109" font-size="7" text-anchor="middle" fill="#8a93a6">${esc(r.step)}</text>`).join('')}</svg>
      <div class="legend"><span><i class="lg-dot" style="background:#4dabf7"></i> first read of each story</span><span><i class="lg-dot" style="background:#2f9e44"></i> last read</span></div>`;
  }
  const when = (t) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const due = checkDue(ra);
  return `<div class="flu-sum ra-sum"><h4>📖 Read to me (words correct per minute)</h4>
    ${ra?.step ? `<p class="muted small">Stories now come from step ${esc(ra.step)}, ${esc(STEP_NAMES[ra.step] || '')}. The step goes up after a first read that is 97% right or better, and down after one under 90%.</p>` : ''}
    ${chart}
    <ul>${rows.slice(-6).reverse().map((r) => `<li><b>${esc(r.title)}</b> <span class="muted">(${esc(r.step)})</span> · read ${r.n} of ${READS} · first ${r.cold.wcpm} wcpm, ${r.cold.acc}%${r.hot ? ` → last ${r.hot.wcpm} wcpm, ${r.hot.acc}%` : ''} · ${when(r.t)}</li>`).join('')}</ul>
    ${lists.length ? `<h4>📝 Word lists (10 words, read aloud)</h4><table class="ra-table"><tr><th>Date</th><th>Step</th><th>Right</th><th>Missed</th></tr>${lists.slice(-8).reverse().map((x) => `<tr><td>${when(x.t)}</td><td>${esc(x.step)}</td><td>${x.right} of ${x.of}</td><td>${esc((x.missed || []).join(', '))}</td></tr>`).join('')}</table>` : ''}
    <h4>🔤 Made-up words check</h4>
    ${checks.length ? `<table class="ra-table"><tr><th>Date</th><th>Letter sounds right (a minute)</th><th>Whole words</th></tr>${checks.slice(-8).reverse().map((x) => `<tr><td>${when(x.t)}</td><td>${x.cls}</td><td>${x.whole}</td></tr>`).join('')}</table>` : ''}
    <p class="muted small">${checks.length ? `Next check: ${due.due ? 'due now' : when(due.next)}. ` : 'No checks yet. '}Every two weeks, Read to me offers a one-minute check like the DIBELS nonsense-word part: you mark the sounds read wrong. These are ${name}'s own numbers over time; the game's words are not the school's, so compare trends, not the numbers.</p></div>`;
}

// Real books read with a grown-up (📚 on the child's home screen, or the results card after the day's
// planned rounds), and the learning milestones: the count that opens new play (milestones.js).
function booksSummary(player) {
  const books = player.books || [], when = (t) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const nm = nextMilestone(player), got = loadMs(player).got;
  const week = books.filter((b) => b.t > Date.now() - 7 * 86400000).length;
  return `<div class="flu-sum bk-sum"><h4>📚 Books read with a grown-up</h4>
    ${books.length ? `<p>${books.length} book${books.length === 1 ? '' : 's'} so far, ${week} this week. Each one is ${BOOK_STARS} stars and goes on the bookshelf on the child's growth page.</p><ul>${books.slice(-6).reverse().map((b) => `<li>${b.cover || '📕'} ${b.title ? `<b>${esc(b.title)}</b>` : '<span class="muted">(no title)</span>'} · ${when(b.t)}</li>`).join('')}</ul>`
    : '<p class="muted">None yet. After the day\'s planned rounds (2 by default, in Edit player), the results card suggests Read to me or a real book; the child can also tap 📚 on the home screen. You hold the button to say yes.</p>'}
    <h4>🌱 Learning surprises</h4><p class="muted small">New play opens with learning, not stars or chance: ${nm.learned} things learned so far (facts that turned solid, stories read, books, skills mastered), ${got.length} surprise${got.length === 1 ? '' : 's'} opened, the next in ${nm.left} more.</p></div>`;
}

// After a passage (2nd grade up), the child tells it in one sentence, then compares with a model.
function retellSummary(player) {
  const r = player.retells || [];
  if (!r.length) return '';
  const when = (t) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const yes = r.filter((x) => x.self === 'yes').length, judged = r.filter((x) => x.self).length;
  return `<div class="flu-sum"><h4>🗣️ One-sentence retells</h4><ul>${r.slice(-6).reverse().map((x) => `<li><b>${esc(x.title)}</b> · ${when(x.t)}: ${x.text ? `“${esc(x.text)}”` : '<span class="muted">said out loud</span>'}${x.self ? ` · ${x.self === 'yes' ? '👍 got the big idea' : '🤔 not quite'}` : ''}</li>`).join('')}</ul>
    <p class="muted small">After a story or article (2nd grade up, once a round), ${esc(player.name)} tells what it was mostly about in one sentence, then sees a model sentence and says whether theirs got the big idea${judged ? `: ${yes} of ${judged} times, yes` : ''}. Typed ones show here; ask about the spoken ones.</p></div>`;
}

function fluencySummary(player) {
  const f = player.fluency || [];
  if (!f.length) return '<div class="flu-sum"><h4>Read-aloud fluency</h4><p class="muted">No read-aloud checks yet. Use “📖 Read-aloud check” on the Grown-ups page (1 minute, with you listening).</p></div>';
  return `<div class="flu-sum"><h4>Read-aloud fluency (words correct per minute)</h4><ul>${f.slice(-8).reverse().map((x) => `<li><b>${x.wcpm} wcpm</b> · ${x.acc}% accurate · ${esc(x.title)} (${gradeLabel(x.g)} passage) · ${new Date(x.t).toLocaleDateString()}${x.ge != null ? ` · reads like <b>${gradeLabel(x.ge)}</b>` : ''}</li>`).join('')}</ul></div>`;
}

// ---------------------------------------------------------------- edit player + school scores
function editPlayer(player) {
  const isNew = !player;
  const p = player || { name: '', grade: 1, avatar: AVATARS[store.players.length % AVATARS.length], color: COLORS[store.players.length % COLORS.length], settings: { subjectMode: 'choice', readAloud: 'auto', focus: {} } };
  const sc = p.school || {};
  const ixl = sc.ixl || {}, dib = sc.dibels || {};
  const chip = (m, v) => ['wellbelow', 'below', 'at', 'above'].map((k) => `<button type="button" class="st-chip st-${k} ${dib[m] === k ? 'on' : ''}" data-m="${m}" data-v="${k}">${{ wellbelow: 'Well below', below: 'Below', at: 'At', above: 'Above' }[k]}</button>`).join('');
  const body = frame(isNew ? 'New player' : `Edit ${esc(p.name)}`, `
    ${isNew ? '<p class="have-code">Have a setup code? <button type="button" class="btn small paste-instead">📋 Paste it instead</button></p>' : ''}
    <form class="pform">
      <label>Name <input name="name" value="${esc(p.name)}" maxlength="20" autocomplete="off" required></label>
      <label>Grade <select name="grade">${GRADE_CHOICES.map((g) => `<option value="${g.grade}" ${g.grade === p.grade ? 'selected' : ''}>${g.label}</option>`).join('')}</select></label>
      <div class="lbl">Picture</div><div class="avs">${AVATARS.map((a) => `<button type="button" class="av-pick ${a === p.avatar ? 'on' : ''}" data-a="${a}">${a}</button>`).join('')}</div>
      <div class="lbl">Color</div><div class="cols">${COLORS.map((c) => `<button type="button" class="col-pick ${c === p.color ? 'on' : ''}" data-c="${c}" style="background:${c}"></button>`).join('')}</div>
      <label>Math or reading <select name="subjectMode">
        <option value="choice" ${p.settings.subjectMode === 'choice' ? 'selected' : ''}>Child picks each time</option>
        <option value="alternate" ${p.settings.subjectMode === 'alternate' ? 'selected' : ''}>Take turns (math, then reading…)</option>
        <option value="math" ${p.settings.subjectMode === 'math' ? 'selected' : ''}>Math only</option>
        <option value="reading" ${p.settings.subjectMode === 'reading' ? 'selected' : ''}>Reading only</option></select></label>
      <label>Read questions aloud <select name="readAloud">
        <option value="auto" ${p.settings.readAloud === 'auto' ? 'selected' : ''}>Automatic (until they read well)</option>
        <option value="always" ${p.settings.readAloud === 'always' ? 'selected' : ''}>Always</option>
        <option value="tap" ${p.settings.readAloud === 'tap' ? 'selected' : ''}>Only when they tap the speaker</option></select></label>
      <label>🔒 Secret picture code <select name="code">
        <option value="auto" ${!['on', 'off'].includes(p.settings.code) ? 'selected' : ''}>Automatic (from Kindergarten: they make up 3 pictures the first time, then tap them to play)</option>
        <option value="on" ${p.settings.code === 'on' ? 'selected' : ''}>On at any grade</option>
        <option value="off" ${p.settings.code === 'off' ? 'selected' : ''}>Off: one tap on their picture</option></select></label>
      ${isNew ? '' : hasCode(p) ? `<p class="code-have">Their code: <b>${codeText(p)}</b> <button type="button" class="btn small code-new">Make a new one</button></p>` : '<p class="muted small code-have">No code yet: they make one up the next time they tap their picture.</p>'}
      <label>📖 Read to me on the home screen <select name="readToMe">
        <option value="auto" ${!['on', 'off'].includes(p.settings.readToMe) ? 'selected' : ''}>Automatic (Kindergarten to 2nd grade)</option>
        <option value="on" ${p.settings.readToMe === 'on' ? 'selected' : ''}>On</option>
        <option value="off" ${p.settings.readToMe === 'off' ? 'selected' : ''}>Off</option></select></label>
      <label>📖 Ask for Read to me first <select name="readToMeAsk">
        <option value="on" ${p.settings.readToMeAsk !== 'off' ? 'selected' : ''}>On (about 4 days a week, before the first round)</option>
        <option value="off" ${p.settings.readToMeAsk === 'off' ? 'selected' : ''}>Off</option></select></label>
      <label>📚 Time to read, after this many rounds a day <select name="sessionRounds">
        <option value="auto" ${!['off', '1', '3', '4'].includes(String(p.settings.sessionRounds ?? 'auto')) ? 'selected' : ''}>2 rounds (then the results card suggests Read to me or a real book)</option>
        <option value="1" ${String(p.settings.sessionRounds) === '1' ? 'selected' : ''}>1 round</option>
        <option value="3" ${String(p.settings.sessionRounds) === '3' ? 'selected' : ''}>3 rounds</option>
        <option value="4" ${String(p.settings.sessionRounds) === '4' ? 'selected' : ''}>4 rounds</option>
        <option value="off" ${p.settings.sessionRounds === 'off' ? 'selected' : ''}>Off (no suggestion)</option></select></label>
      <label>⌨️ Typed answers <select name="typeAnswers">
        <option value="auto" ${!['on', 'off'].includes(p.settings.typeAnswers) ? 'selected' : ''}>Automatic (a number pad for math facts from Kindergarten, the letter keys for spelling from 1st grade)</option>
        <option value="on" ${p.settings.typeAnswers === 'on' ? 'selected' : ''}>On at any grade</option>
        <option value="off" ${p.settings.typeAnswers === 'off' ? 'selected' : ''}>Off: pick from answer choices</option></select></label>
      <label>⚡ Speed round on the home screen <select name="speed">
        <option value="auto" ${p.settings.speed !== 'off' ? 'selected' : ''}>On (from Kindergarten)</option>
        <option value="off" ${p.settings.speed === 'off' ? 'selected' : ''}>Off</option></select></label>
      <label>🏆 Cups to win <select name="cups">
        <option value="on" ${p.settings.cups !== 'off' ? 'selected' : ''}>On (after the first level check: a few rounds against animals the game plays, never against a brother or sister)</option>
        <option value="off" ${p.settings.cups === 'off' ? 'selected' : ''}>Off</option></select></label>
      <label>📊 Scores for ${isNew ? 'the child' : esc(p.name)} <select name="showScores">
        <option value="auto" ${!['on', 'off'].includes(p.settings.showScores) ? 'selected' : ''}>Automatic (from Kindergarten: their own levels, the same numbers as this report, on their My growth page)</option>
        <option value="on" ${p.settings.showScores === 'on' ? 'selected' : ''}>On at any grade</option>
        <option value="off" ${p.settings.showScores === 'off' ? 'selected' : ''}>Off: levels only in this report</option></select></label>
      <label>👀 Show how first <select name="teach">
        <option value="on" ${p.settings.teach !== 'off' ? 'selected' : ''}>On: a short worked example when a skill is new, or after two misses</option>
        <option value="off" ${p.settings.teach === 'off' ? 'selected' : ''}>Off</option></select></label>
      <label>Chess game <select name="chessMode">
        <option value="auto" ${!['free', 'real'].includes(p.settings.chessMode) ? 'selected' : ''}>Automatic (free play in Pre-K, real chess from K up)</option>
        <option value="free" ${p.settings.chessMode === 'free' ? 'selected' : ''}>Free play: move any piece anywhere, nothing to lose</option>
        <option value="real" ${p.settings.chessMode === 'real' ? 'selected' : ''}>Real chess: beat each animal to unlock the next</option>
        <option value="open" ${p.settings.chessMode === 'open' ? 'selected' : ''}>Real chess, every animal open (for strong players)</option></select></label>
      <label>👗 Royal Runway, the dress-up game <select name="dressUp">
        <option value="auto" ${!['on', 'both', 'off'].includes(p.settings.dressUp) ? 'selected' : ''}>Automatic (from 3rd grade, in Balloon Pop's place)</option>
        <option value="on" ${p.settings.dressUp === 'on' ? 'selected' : ''}>On at any grade, in Balloon Pop's place</option>
        <option value="both" ${p.settings.dressUp === 'both' ? 'selected' : ''}>On, and keep Balloon Pop too</option>
        <option value="off" ${p.settings.dressUp === 'off' ? 'selected' : ''}>Off: Balloon Pop instead</option></select></label>
      <label>👗 Royal Runway: which version <select name="dressSize">
        <option value="auto" ${!RUNWAY_SIZES.includes(p.settings.dressSize) ? 'selected' : ''}>Automatic (littlest up to Kindergarten, easy in 1st and 2nd grade, full from 3rd)</option>
        ${RUNWAY_SIZES.map((v) => `<option value="${v}" ${p.settings.dressSize === v ? 'selected' : ''}>${SIZE[v][0]} (${SIZE[v][1][0].toLowerCase()}${SIZE[v][1].slice(1, -1)})</option>`).join('')}</select></label>
      <label class="chk"><input type="checkbox" name="team" ${p.settings.team === false ? '' : 'checked'}> On the family team: team days, the weekly team quest and cheers (untick for a test player). A Pre-K child is a helper: they get the team prizes, but team days and quests don't wait for them.</label>
      <details ${isNew ? 'open' : ''}><summary>School scores (optional, makes the first level check faster and more accurate)</summary>
        <p class="muted small">From the IXL LevelUp Diagnostic and mCLASS DIBELS reports. Leave blank what you don't have.</p>
        <h4>IXL math levels</h4>
        <label>Date of the IXL report <input type="date" name="ixlDate" value="${esc(ixl.date || '')}"></label>
        <div class="ixl-grid">${IXL_STRANDS.map((s) => `<label>${s.name}<input type="number" inputmode="numeric" min="0" max="1300" step="10" name="ixl_${s.id}" value="${Number.isFinite(ixl[s.id]) ? ixl[s.id] : ''}"></label>`).join('')}</div>
        <h4>DIBELS reading</h4>
        <div class="row2"><label>Date of the DIBELS report <input type="date" name="dibDate" value="${esc(dib.date || '')}"></label>
        <label>Grade when tested <select name="dibGrade">${GRADE_CHOICES.map((g) => `<option value="${g.grade}" ${g.grade === (dib.grade ?? p.grade) ? 'selected' : ''}>${g.label}</option>`).join('')}</select></label></div>
        <p class="muted small">For each measure, tap the color band the report shows (red = well below, yellow = below, green = at, blue = above benchmark). Tap again to clear.</p>
        <div class="dib">${DIBELS_MEASURES.map((m) => `<div class="dib-row"><span>${m.name}</span><div class="chips">${chip(m.id)}</div></div>`).join('')}</div>
      </details>
      ${isNew ? '' : `<details><summary>Focus areas (asked more often)</summary><div class="focus">${Object.entries(STRANDS).map(([id, st]) => `<label class="chk"><input type="checkbox" name="focus_${id}" ${p.settings.focus?.[id] ? 'checked' : ''}> ${st.name} <small>(${SUBJECTS[st.subject].name})</small></label>`).join('')}</div></details>`}
      <div class="p-actions"><button class="btn primary save" type="submit">${isNew ? 'Add player' : 'Save'}</button>${isNew ? '' : '<button type="button" class="btn restart">↺ Start over</button><button type="button" class="btn danger del">Delete player</button>'}</div>
    </form>`, { back: () => (player ? report(player) : parentHome()) });
  const f = $('form', body);
  $('.paste-instead', body)?.addEventListener('click', () => setupCodeScreen(parentHome));
  $$('.av-pick', f).forEach((b) => b.addEventListener('click', () => { $$('.av-pick', f).forEach((x) => x.classList.remove('on')); b.classList.add('on'); }));
  $$('.col-pick', f).forEach((b) => b.addEventListener('click', () => { $$('.col-pick', f).forEach((x) => x.classList.remove('on')); b.classList.add('on'); }));
  $$('.st-chip', f).forEach((b) => b.addEventListener('click', () => { const on = b.classList.contains('on'); $$(`.st-chip[data-m="${b.dataset.m}"]`, f).forEach((x) => x.classList.remove('on')); if (!on) b.classList.add('on'); }));
  $('.code-new', f)?.addEventListener('click', () => {
    player.code = null;
    player.codeLater = null;
    store.save();
    $('.code-have', f).outerHTML = '<p class="muted small code-have">They will make up a new code the next time they tap their picture.</p>';
  });
  $('.restart', f)?.addEventListener('click', async () => {
    if (!(await confirmBox(`Start ${p.name} over? This erases their answers, levels, history, stars, stickers, cups and chess games. School scores and settings stay.`, { ok: 'Start over', danger: true }))) return;
    for (const k of ['subjects', 'skills', 'history', 'log', 'days', 'seen', 'fluency', 'readAloud', 'lastSubject', 'greeted', 'chess', 'taught', 'review', 'reviewDone', 'speed', 'fast', 'scoreBest', 'cup']) delete player[k];
    player.stars = 0;
    player.stickers = [];
    E.reseed(player);
    store.save();
    toast(`${p.name} starts fresh`);
    report(player);
  });
  $('.del', f)?.addEventListener('click', async () => {
    if (await confirmBox(`Delete ${p.name} and all of their progress? This cannot be undone.`, { ok: 'Delete', danger: true })) { store.removePlayer(p.id); parentHome(); }
  });
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(f);
    const name = String(fd.get('name') || '').trim();
    if (!name) return toast('Please enter a name');
    const ixlNew = { date: fd.get('ixlDate') || '' };
    let anyIxl = false;
    for (const s of IXL_STRANDS) { const v = parseFloat(fd.get('ixl_' + s.id)); if (Number.isFinite(v)) { ixlNew[s.id] = v; anyIxl = true; } }
    const dibNew = { date: fd.get('dibDate') || '', grade: +fd.get('dibGrade') };
    let anyDib = false;
    for (const m of DIBELS_MEASURES) { const on = $(`.st-chip.on[data-m="${m.id}"]`, f); if (on) { dibNew[m.id] = on.dataset.v; anyDib = true; } }
    const fields = {
      name, grade: +fd.get('grade'), avatar: $('.av-pick.on', f)?.dataset.a || p.avatar, color: $('.col-pick.on', f)?.dataset.c || p.color,
      school: { ...(anyIxl ? { ixl: ixlNew } : {}), ...(anyDib ? { dibels: dibNew } : {}) },
    };
    const settings = { ...p.settings, subjectMode: fd.get('subjectMode'), readAloud: fd.get('readAloud'), code: fd.get('code') || 'auto', readToMe: fd.get('readToMe') || 'auto', readToMeAsk: fd.get('readToMeAsk') || 'on', sessionRounds: fd.get('sessionRounds') || 'auto', typeAnswers: fd.get('typeAnswers') || 'auto', teach: fd.get('teach') || 'on', speed: fd.get('speed') || 'auto', cups: fd.get('cups') || 'on', showScores: fd.get('showScores') || 'auto', chessMode: fd.get('chessMode') || 'auto', dressUp: fd.get('dressUp') || 'auto', dressSize: fd.get('dressSize') || 'auto', team: !!fd.get('team') };
    if (!isNew) { settings.focus = {}; for (const id of Object.keys(STRANDS)) if (fd.get('focus_' + id)) settings.focus[id] = true; }
    let target;
    if (isNew) target = store.addPlayer({ ...fields, settings });
    else { Object.assign(player, fields, { settings }); target = player; }
    E.reseed(target);
    store.save();
    toast(isNew ? `${name} added` : 'Saved');
    isNew ? parentHome() : report(target);
  });
}

// ---------------------------------------------------------------- setup code
function setupCodeScreen(back = parentHome) {
  const body = frame('Paste a setup code', `
    <p>A setup code adds players with their grade and school scores already filled in. Paste the whole code (it starts with { and ends with }). Players already here with the same name get their scores updated and keep their progress.</p>
    <textarea class="setup-text" rows="9" placeholder='{"players": [ ... ]}' autocapitalize="off" autocorrect="off" spellcheck="false"></textarea>
    <div class="p-actions"><button class="btn primary go">Add players</button></div>`, { back });
  $('.go', body).addEventListener('click', () => {
    try {
      const { added, updated } = store.mergeSetup($('.setup-text', body).value);
      for (const p of [...added, ...updated]) E.reseed(p);
      store.save();
      const names = (list) => list.map((p) => p.name).join(', ');
      toast([added.length ? `Added ${names(added)}` : '', updated.length ? `Updated ${names(updated)}` : ''].filter(Boolean).join(' · ') || 'Nothing to add', 3200);
      parentHome();
    } catch (err) { toast(err.message, 4200); }
  });
}

// ---------------------------------------------------------------- settings & backup
function settingsScreen() {
  const s = store.settings;
  const vs = englishVoices();
  const body = frame('Settings', `
    <form class="pform">
      <label class="chk"><input type="checkbox" name="natural" ${s.natural !== false ? 'checked' : ''}> Natural recorded voice</label>
      <p class="muted small">${recordedVoice().clips ? `${recordedVoice().clips.toLocaleString()} questions and lines are recorded in a natural voice (Kokoro, a free AI voice). ` : ''}Anything without a recording, like math with random numbers or a child’s name, uses the device voice below.</p>
      <label>Device voice <select name="voice"><option value="">Automatic (${esc(currentVoiceName() || 'device default')})</option>${vs.map((v) => `<option value="${esc(v.name)}" ${s.voice === v.name ? 'selected' : ''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('')}</select></label>
      <p class="muted small">On an iPad or iPhone, nicer voices can be downloaded in Settings → Accessibility → Read &amp; Speak (called Spoken Content before iOS 26) → Voices → English: look for “Enhanced” or “Premium”. Reopen the game, then pick the voice here.</p>
      <label>Speaking speed <input type="range" name="rate" min="0.7" max="1.2" step="0.05" value="${s.rate}"></label>
      <button type="button" class="btn test">🔊 Test the voice</button>
      <label class="chk"><input type="checkbox" name="sfx" ${s.sfx ? 'checked' : ''}> Sound effects</label>
      <label class="chk"><input type="checkbox" name="music" ${s.music !== false ? 'checked' : ''}> Background music (soft, and quieter while the voice speaks; never during Read to me)</label>
      <label class="chk"><input type="checkbox" name="showDontKnow" ${s.showDontKnow ? 'checked' : ''}> Show the “🤔 Not sure” button</label>
      <label>Questions per game <select name="roundLength">${[0, 6, 8, 10, 12, 15].map((n) => `<option value="${n}" ${+s.roundLength === n ? 'selected' : ''}>${n ? n : 'Automatic (8 for Pre-K/K, 10 for older)'}</option>`).join('')}</select></label>
      <div class="p-actions"><button class="btn primary" type="submit">Save</button></div>
    </form>
    <div class="snd-set"><h4>🔤 Letter sounds</h4><p class="snd-status"></p>
      <p class="muted small">Blend it and Sound boxes play each letter's sound (/m/, /a/, /sh/…). An AI voice can't say a bare sound well, so these are a person's recordings, kept on this device and never put online. If Phonics Match has its letter sounds in this browser, they are used automatically (it is the same website). Apps added to the Home Screen each keep their own storage, though, so if they don't show up here, import a letter-sounds file: Phonics Match makes one (Grown-ups → Recordings → Export recordings), and only the letter sounds are taken from it. Without them, Blend it is left out, and Sound boxes still work, without the sounds.</p>
      <div class="p-actions"><label class="btn imp-snd">⬆️ Import a letter-sounds file<input type="file" accept="application/json,.json" hidden></label><button type="button" class="btn clr-snd">Remove imported sounds</button></div></div>`);
  const f = $('form', body);
  const showSounds = () => {
    const i = soundsInfo();
    $('.snd-status', body).innerHTML = i.n ? `<b>${i.n} of ${i.of}</b> letter sounds on this device${i.pm ? ` · ${i.pm} from Phonics Match` : ''}${i.own ? ` · ${i.own} imported` : ''}.${i.missing.length && i.missing.length < 20 ? ` Missing: ${i.missing.join(', ')}.` : ''}` : '<b>No letter sounds on this device yet.</b>';
    $('.clr-snd', body).classList.toggle('hidden', !i.own);
  };
  showSounds();
  $('.imp-snd input', body).addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try { const n = await importSounds(await file.text()); toast(`Saved ${n} letter sounds`); } catch (err) { toast(err.message, 4200); }
    e.target.value = '';
    showSounds();
  });
  $('.clr-snd', body).addEventListener('click', async () => {
    if (!(await confirmBox('Remove the letter sounds imported here? Phonics Match’s own recordings stay as they are.', { ok: 'Remove' }))) return;
    await clearImportedSounds();
    showSounds();
  });
  const apply = () => { const fd = new FormData(f); configureSpeech({ voice: fd.get('voice'), rate: +fd.get('rate'), natural: !!fd.get('natural') }); };
  $('.test', f).addEventListener('click', () => { apply(); speak(VOICE_TEST); });
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(f);
    Object.assign(s, { natural: !!fd.get('natural'), voice: fd.get('voice'), rate: +fd.get('rate'), sfx: !!fd.get('sfx'), music: !!fd.get('music'), showDontKnow: !!fd.get('showDontKnow'), roundLength: +fd.get('roundLength') });
    configureSpeech(s);
    setSfx(s.sfx);
    music.setOn(s.music);
    music.stop(); // (the grown-up area stays quiet; the music comes back on the next screen)
    store.save();
    toast('Saved');
    parentHome();
  });
}

// ---------------------------------------------------------------- every answer (answers.js)
// Every question each child has answered, as a spreadsheet, through the share sheet where there is
// one (an iPad or phone: Save to Files, Mail, AirDrop...) or downloaded. With family sync on, the
// family's answers from every device.
async function answersScreen() {
  const body = frame('📊 Every answer', `
    <p>Every question each child has answered, one line each: when, the question, what they tapped, the right answer, right or wrong, the second try, how many seconds it took, and how hard it was. Read to me reads and read-aloud checks come in a second file.</p>
    <p class="ans-count">Getting the answers…</p>
    <div class="p-actions"><button class="btn primary ans-save" disabled>📤 Save or send the spreadsheet</button></div>
    <p class="fine">Spreadsheet files (CSV) that open in Numbers, Excel or Google Sheets. On an iPad or phone, “Save to Files” can put them in Dropbox or iCloud Drive.</p>`, { cls: 'answers-screen' });
  const fam = sync.on() ? sync.familyPath() : null;
  const got = await answerLog.gather({ players: store.players, req: fam ? sync.request : null, fam });
  if (!body.isConnected) return; // left meanwhile
  const { entries } = got;
  const kids = [...new Set(entries.map((e) => e.n || e.k))];
  const when = (t) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const why = (err) => (err === 'rules' ? "Firebase's rules don't allow it yet" : err === 'offline' ? 'no internet connection' : esc(err));
  const st = answerLog.status();
  const where = !fam ? 'on this device' : got.family ? 'from every device in the family' : `from this device and the recent-answers lists only: the family's copy could not be read (${why(got.err)})`;
  $('.ans-count', body).innerHTML = entries.length
    ? `<b>${entries.length.toLocaleString()} answers</b> from ${esc(kids.join(', '))}, ${when(entries[0].t) === when(entries.at(-1).t) ? `on ${when(entries[0].t)}` : `${when(entries[0].t)} to ${when(entries.at(-1).t)}`}, ${where}.${fam && st.waiting && st.err ? ` <span class="muted">Some of this device's answers are still waiting to go to the family (${why(st.err)}); they are in this file.</span>` : ''}`
    : 'No answers yet.';
  const btn = $('.ans-save', body);
  btn.disabled = !entries.length;
  btn.addEventListener('click', async () => {
    const day = E.dayKey();
    const files = [{ name: `brain-arcade-answers-${day}.csv`, text: answersCSV(entries, store.players) }];
    const reads = readsCSV(store.players);
    if (reads) files.push({ name: `brain-arcade-read-to-me-${day}.csv`, text: reads });
    if (window.__BA_TEST) { window.__BA_TEST.lastExport = files; return; } // (the UI test reads the files instead)
    await shareFiles(files);
  });
}
async function shareFiles(files) {
  const asFiles = files.map((f) => new File([f.text], f.name, { type: 'text/csv' }));
  if (navigator.canShare?.({ files: asFiles })) {
    try { await navigator.share({ files: asFiles, title: 'Brain Arcade answers' }); return; } catch (e) { if (e?.name === 'AbortError') return; } // (closed without choosing: fine)
  }
  for (const f of asFiles) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(f);
    a.download = f.name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    await wait(400);
  }
}

function backupScreen() {
  const body = frame('Backup', `
    <p>Progress is saved on this device only. Safari can clear a website's storage if it isn't used for a while, so add the game to the Home Screen (Share → Add to Home Screen) and keep a backup now and then.</p>
    <div class="p-actions"><button class="btn primary exp">⬇️ Save a backup file</button>
    <label class="btn imp">⬆️ Load a backup file<input type="file" accept="application/json,.json" hidden></label>
    <button class="btn danger reset">Erase everything</button></div>`);
  $('.exp', body).addEventListener('click', () => {
    const blob = new Blob([store.exportText()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `brain-arcade-backup-${E.dayKey()}.json`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  });
  $('.imp input', body).addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      if (!(await confirmBox('Replace everything on this device with this backup?', { ok: 'Replace', danger: true }))) return;
      store.importText(text);
      toast('Backup loaded');
      parentHome();
    } catch (err) { toast(err.message || 'That file could not be read'); }
  });
  $('.reset', body).addEventListener('click', async () => {
    const synced = sync.on(); // with family sync on, erasing here also stops syncing here (or the family's games would come straight back)
    if (await confirmBox(synced ? 'Erase all players and progress on this device, and stop family sync here? The family\'s other devices keep their games.' : 'Erase all players and progress on this device?', { ok: 'Erase', danger: true })) {
      if (synced) { await within(answerLog.upload({ req: sync.request, fam: sync.familyPath(), kids: new Set(store.players.map((p) => p.id)) }), 10000).catch(() => {}); sync.leave(); } // (answers still waiting here go to the family first)
      store.resetAll(); await answerLog.clear(); toast('Erased'); parentHome();
    }
  });
}

// ---------------------------------------------------------------- family sync (family-sync.js, sync.js)
function syncAgo(t) {
  if (!t) return 'not yet';
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} minute${m === 1 ? '' : 's'} ago`;
  return new Date(t).toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' });
}
function syncScreen(back = parentHome) {
  const st = sync.status();
  const again = () => syncScreen(back);
  const body = frame('☁️ Family sync', !sync.configured() ? '<p>Family sync is not set up in this version of the game yet.</p>'
    : st.on ? `
      <p class="sync-ok">✓ On. Each child's games and the family garden are the same on every device that has joined.</p>
      <p>Last synced: <b class="sync-last">${syncAgo(st.last)}</b>${st.error ? `<br><span class="sync-err">Couldn't reach the family's games: ${esc(st.error)}. It tries again by itself.</span>` : ''}</p>
      <div class="sync-code"><small>Family code</small><b>${esc(st.code)}</b></div>
      <p class="muted small">On each other iPad, phone or computer: open the game, hold ⚙️, then ☁️ Family sync, and type this code under "Join". Keep it with the grown-ups: anyone who has it can see and change the kids' games.</p>
      <div class="p-actions"><button class="btn primary sync-now">🔄 Sync now</button><button class="btn danger sync-leave">Stop syncing on this device</button></div>`
    : `
      <p>Keep the kids' games the same on every device: each child's progress, stickers, pets and trips, and the family garden. Settings like the voice and the music stay with each device.</p>
      <p><b>Start</b> on the device the kids have played on most. It makes a family code. Then <b>join</b> with that code on each other device.</p>
      <div class="p-actions"><button class="btn primary sync-start">Start family sync on this device</button></div>
      <h4>Join with a family code</h4>
      <form class="sync-join"><input name="code" placeholder="four words and a number" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"><button class="btn primary" type="submit">Join</button></form>
      <p class="muted small">Joining replaces the games on this device with the family's.</p>`, { back });
  const busy = (b, text) => { b.disabled = true; b.textContent = text; };
  $('.sync-start', body)?.addEventListener('click', async (e) => {
    busy(e.currentTarget, 'Starting…');
    try { await sync.start(); toast('Family sync is on'); } catch (err) { toast(err.message, 4200); }
    again();
  });
  $('.sync-join', body)?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const code = String(new FormData(e.currentTarget).get('code') || '').trim();
    if (!code) return;
    const n = store.players.length;
    if (n && !(await confirmBox(`Replace the ${n} player${n === 1 ? '' : 's'} on this device with your family's games? (If this device has progress you want to keep, save a backup first.)`, { ok: 'Join', danger: true }))) return;
    busy($('.sync-join button', body), 'Joining…');
    try { const r = await sync.join(code); toast(`Joined: ${r.players} player${r.players === 1 ? '' : 's'}`); again(); } catch (err) { toast(err.message, 4200); again(); }
  });
  $('.sync-now', body)?.addEventListener('click', async (e) => {
    busy(e.currentTarget, 'Syncing…');
    const r = await sync.cycle({ force: true });
    toast(r.error ? `Couldn't sync: ${r.error}` : r.changed?.length ? 'Synced: new changes arrived' : 'Up to date', 3000);
    again();
  });
  $('.sync-leave', body)?.addEventListener('click', async () => {
    if (!(await confirmBox("Stop syncing on this device? Its games stay here, but changes won't go to or come from the family any more.", { ok: 'Stop syncing', danger: true }))) return;
    sync.leave();
    again();
  });
}

// ---------------------------------------------------------------- read-aloud fluency check
async function fluencyStart(player) {
  if (!player) {
    const ps = store.players.filter((p) => p.grade >= 1);
    const body = frame('Read-aloud check', `<p>A one-minute check like the DIBELS “oral reading fluency” part. You listen while your child reads a story out loud, and tap any word they misread or skip.</p>
      <p class="muted small">Best for readers in 1st grade and up.</p>
      <div class="who small">${ps.map((p) => `<button class="who-btn" data-id="${p.id}" style="--c:${p.color}"><span class="av">${p.avatar}</span><b>${esc(p.name)}</b></button>`).join('') || '<p class="muted">Add a player in 1st grade or above first.</p>'}</div>`);
    $$('.who-btn', body).forEach((b) => b.addEventListener('click', () => fluencyStart(store.player(b.dataset.id))));
    return;
  }
  const passages = await loadFluency();
  const ex = expectedNow(player.grade);
  const target = Math.min(ex, Math.max(1, E.strandInfo(player, 'phonics').mean + 0.3));
  const def = [...passages].sort((a, b) => Math.abs(a.g - Math.floor(ex)) - Math.abs(b.g - Math.floor(ex)) || a.g - b.g)[0];
  const done = new Set((player.fluency || []).map((x) => x.id));
  const body = frame(`Read-aloud check · ${esc(player.name)}`, `
    <p>Pick a story. Grade-level stories (★) match the school check; an easier one is fine for a newer reader.</p>
    <div class="flu-list">${passages.map((p) => `<button class="flu-p ${p.id === def.id ? 'on' : ''}" data-id="${p.id}"><b>${p.id === def.id ? '★ ' : ''}${esc(p.title)}</b><small>${gradeLabel(p.g)} · ${p.text.split(/\s+/).length} words${done.has(p.id) ? ' · read before' : ''}</small></button>`).join('')}</div>
    <p class="muted small">Your child's reading level here suggests about ${gradeLabel(target)}.</p>`);
  $$('.flu-p', body).forEach((b) => b.addEventListener('click', () => fluencyRun(player, passages.find((p) => p.id === b.dataset.id))));
}

function fluencyRun(player, passage) {
  const words = passage.text.split(/\s+/);
  const body = frame(`${esc(passage.title)}`, `
    <div class="flu-bar"><div class="timer">1:00</div><button class="btn primary start">Start the minute</button><span class="flu-tip">Tap a word they misread or skip. Tap again to undo.</span></div>
    <div class="flu-text">${words.map((w, i) => `<span class="fw" data-i="${i}">${esc(w)}</span>`).join(' ')}</div>`, { back: () => fluencyStart(player), cls: 'flu' });
  const timerEl = $('.timer', body), tip = $('.flu-tip', body);
  const errs = new Set();
  let phase = 'ready', left = 60, tick = null;
  $$('.fw', body).forEach((w) => w.addEventListener('click', () => {
    const i = +w.dataset.i;
    if (phase === 'running' || phase === 'ready') { if (errs.has(i)) { errs.delete(i); w.classList.remove('err'); } else { errs.add(i); w.classList.add('err'); } }
    else if (phase === 'last') finish(i);
  }));
  $('.start', body).addEventListener('click', (e) => {
    if (phase !== 'ready') return;
    phase = 'running';
    e.target.disabled = true;
    tick = setInterval(() => {
      left--;
      timerEl.textContent = `0:${String(left).padStart(2, '0')}`;
      if (left <= 0) {
        clearInterval(tick);
        phase = 'last';
        sfx.win();
        timerEl.textContent = 'Time!';
        tip.textContent = 'Now tap the last word they read.';
        body.classList.add('pick-last');
      }
    }, 1000);
  });
  function finish(last) {
    phase = 'done';
    const read = last + 1, e = [...errs].filter((i) => i <= last).length;
    const wcpm = Math.max(0, read - e), acc = Math.round(((read - e) / read) * 100);
    const ge = fluencyGE(wcpm, passage.g);
    const now = new Date();
    const norm = fluencyNorm(player.grade, now);
    const rec = { t: Date.now(), id: passage.id, title: passage.title, g: passage.g, wcpm, acc, words: read, errors: e, ge };
    (player.fluency ||= []).push(rec);
    store.save();
    const vs = norm ? (wcpm >= norm.median * 1.25 ? 'above typical' : wcpm >= norm.median * 0.9 ? 'about typical' : wcpm >= norm.median * 0.7 ? 'a little below typical' : 'well below typical') : null;
    frame('Read-aloud result', `
      <div class="flu-res"><div><b>${wcpm}</b><small>words correct per minute</small></div><div><b>${acc}%</b><small>accuracy</small></div><div><b>${ge != null ? gradeLabel(ge) : '–'}</b><small>reads this ${gradeLabel(passage.g)} story like a typical…</small></div></div>
      ${norm ? `<p>A typical (50th percentile) ${gradeName(player.grade)} reader in the ${norm.season} reads about <b>${norm.median}</b> words correct per minute on grade-level text, so ${esc(player.name)} is <b>${vs}</b>${passage.g < player.grade ? ' (this story was below grade level, which makes it easier)' : ''}.</p>` : ''}
      ${acc < 95 ? '<p class="muted">Accuracy under 95% usually means the text is still hard; practice accuracy before speed.</p>' : ''}
      <h4>Now ask (optional)</h4><ul>${[passage.retell, ...passage.questions.map((q) => `${q.q} <span class="muted">(${esc(q.answer)})</span>`)].map((q) => `<li>${q}</li>`).join('')}</ul>
      <p class="fine">Norms: Hasbrouck & Tindal (2017) oral reading fluency, 50th percentile.</p>
      <div class="p-actions"><button class="btn primary to-report">See ${esc(player.name)}'s report</button></div>`, { back: () => fluencyStart(player) });
    $('.to-report', root).addEventListener('click', () => report(player, 'reading'));
  }
}
