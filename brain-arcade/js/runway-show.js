// Royal Runway's ending (v52), on the stage after the walk. runway-judge.js has worked all of it out (holdShow) and it is saved
// already, so leaving in the middle loses nothing. It is the same every day, and each step comes out of the one before:
//   judges   the list she dressed by, in the very same words, row by row; what the judges got to see gives its gems
//   podium   she and two classmates: who has the most gems stands on the highest step, and the gems are written on it
//   awards   one for each of the three, and what was counted for it; hers comes last, with pictures
//   ball     every fifth show: the week's gems (whoever is ready for it adds them up), the Star of the Ball, and a dance
// The littlest (runway-sizes.js) have hearts: what she found fills them, then her award, and with three hearts everybody dances.
// The children who played the endings before this one (another for each day, with up to twelve screens) could not say what they had scored or why.
import { sfx } from './sfx.js';
import { burst, centerIn, esc } from './ui.js';
import { tapThrough } from './skin.js';
import { MOST_GEMS, counts, modelOf, shortOf, wishState, worn } from './runway-looks.js';
import { SCHOOL, STAR_GEMS, SUMS_FROM, awardOf, compliment, sumOf } from './runway-judge.js';
import { dollSVG, heartSVG, pieceSVG } from './runway-art.js';
import { RUNWAY, RUNWAY_LITTLE, TRY_AGAIN } from './lines.js';
import { pic, portrait } from './pictures.js';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const MEDAL = ['🥇', '🥈', '🥉'], PLACE = ['1st', '2nd', '3rd'];
const PATIENCE = 7000; // ms: the longest anything waits for the voice

// me: { model, name, friend (her monster's picture), level (in facts and word problems: whether she adds up the week) };
// result: saveShow's (the judges' rows, her gems, a new rank); poses: she won Best Poses on the walk; say: read aloud when
// the app does, a promise that ends with the voice (or nothing)
export async function showEnd({ w, stage, event, result, theme, player, me, poses = false, say, pose: strike }) {
  const people = event.cast.map((c) => ({ ...c, name: c.me ? me.name : modelOf(c.id).name }));
  const won = (id) => player.runway.aw[id] === 1; // (the first of its kind)
  const doll = (p, pose = 'stand', mood = 'smile') => dollSVG({ model: p.m, w: p.w }, { pose, mood, friend: p.me ? me.friend : '', near: p.edge ? 38 : 0 }); // (edge: she stands at the left edge of the screen)
  const pics = (p, slots) => { const l = [...new Set(slots || [])].slice(0, 7); return l.length ? `<div class="rwc-pics">${l.map((s) => `<span>${pieceSVG(s === 'dress' && p.w.fabric ? p.w.fabric : p.w[s], { model: p.m, w: p.w, friend: p.me ? me.friend : '' })}</span>`).join('')}</div>` : ''; };
  const ok = (text) => `<button class="btn primary big m-ok">${text}</button>`;
  // Something has just come up. The next thing waits until it is said, and long enough to look at it; a tap goes on at once.
  const beat = (line, ms) => w.until((done) => {
    const from = performance.now(), end = () => { stage.removeEventListener('click', on); clearTimeout(cap); done(true); };
    const on = (e) => { if (performance.now() - from > 200 && !e.target.closest('.rwc-one')) end(); };
    const cap = setTimeout(end, PATIENCE);
    stage.addEventListener('click', on);
    Promise.all([line && say(line), new Promise((r) => setTimeout(r, ms))]).then(end);
  });

  // what has just come up on a card is in view (a phone on its side is lower than the list)
  const seen = (el) => { const c = el.closest('.rws-card, .rwc-card'), more = el.getBoundingClientRect().bottom - c.getBoundingClientRect().bottom + 8; if (more > 0) c.scrollTop += more; };

  // -------------------------------------------------------------- what the judges saw, beside the model (or below it)
  const card = document.createElement('div');
  const sheet = (html, cls) => {
    card.className = `rws-card ${cls}`;
    card.innerHTML = html;
    stage.appendChild(card);
    stage.style.setProperty('--card', card.offsetHeight + 'px');
    stage.classList.add('reported');
  };
  async function judges() {
    const gem = `<b>${pic('💎')}</b>`, rows = [{ judge: '', say: RUNWAY.crowd, gems: result.crowd, of: result.crowd, ok: true }, ...result.rows];
    sheet(`<h2>Your score</h2><div class="rws-gems" role="img" aria-label="${result.gems} of ${MOST_GEMS} gems">${`<i>${pic('💎')}</i>`.repeat(MOST_GEMS)}<b></b></div>
      <ul>${rows.map((x) => `<li class="off${x.ok ? ' ok' : ''}"><i>${x.judge ? portrait(x.judge) : pic('crowd')}</i><p>${x.want ? `<b>${pic(x.icon)} ${esc(x.want)}</b><small>${esc(x.say)}</small>` : `<b>${esc(x.say)}</b>`}</p>${x.want && !x.ok ? `<em>${x.have}/${x.need}</em>` : ''}<span class="${x.ok ? '' : 'no'}">${gem.repeat(x.of)}</span></li>`).join('')}</ul><div class="rws-next"></div>`, 'rws-judged');
    strike('wave', 'happy');
    const places = [...card.querySelectorAll('.rws-gems i')], li = [...card.querySelectorAll('li')];
    let n = 0;
    await beat('', 500);
    for (let k = 0; k < rows.length && !w.aborted; k++) {
      li[k].classList.remove('off'); seen(li[k]);
      for (let j = 0; j < rows[k].gems; j++) { places[n].style.setProperty('--d', `${j * 0.16}s`); places[n++].classList.add('on'); }
      if (rows[k].ok) sfx.star(); else sfx.soft();
      await beat(rows[k].say, 1200);
    }
    if (w.aborted) return;
    card.querySelector('.rws-gems b').textContent = `${result.gems} of ${MOST_GEMS}`;
    card.querySelector('.rws-next').innerHTML = ok('Who won?'); seen(card.querySelector('.rws-next'));
    sfx.win(); say(RUNWAY.score(result.gems));
    await tapThrough(w, stage, '.m-ok');
  }
  // the littlest: every thing she found fills a heart
  async function hearts() {
    const p = people[0], state = wishState(theme, p.w), n = state.filter((s) => s.ok).length, found = worn(p.w).filter((x) => counts(theme.wishes[0], x)).slice(0, n);
    sheet(`<div class="rw-hearts big">${state.map(() => `<span>${heartSVG(theme.color, false)}<i></i></span>`).join('')}</div><p class="rws-line"></p><div class="rws-next"></div>`, 'rws-found');
    strike('wave', 'happy');
    const places = [...card.querySelectorAll('.rw-hearts > span')];
    await beat('', 600);
    for (let k = 0; k < n && !w.aborted; k++) {
      places[k].innerHTML = `${heartSVG(theme.color)}<i>${pieceSVG(found[k].id, { model: p.m, w: p.w, friend: me.friend, alone: true })}</i>`;
      places[k].classList.add('full');
      sfx.bubble(k); await beat('', 750);
    }
    if (w.aborted) return;
    card.querySelector('.rws-line').textContent = RUNWAY_LITTLE.hearts[n];
    card.querySelector('.rws-next').innerHTML = ok(n === state.length ? 'Hooray!' : 'Nice!');
    if (n) sfx.win(); else sfx.star();
    say(RUNWAY_LITTLE.hearts[n]);
    await tapThrough(w, stage, '.m-ok');
  }

  // -------------------------------------------------------------- the students side by side, and a card below them (beside them on a wide screen)
  const root = document.createElement('div');
  let line, box, fx, step = null; // (step: the dance, where a tap changes the pose, too)
  const one = (i) => line.querySelector(`.rwc-one[data-i="${i}"]`);
  const pose = (i, p = 'stand', m = 'smile') => { one(i).querySelector('.rwc-doll').innerHTML = doll(people[i], p, m); };
  const sparks = (i, names = ['✨', '💖', '⭐'], n = 14) => { const c = centerIn(one(i), fx); burst(fx, c.x, c.y, { n, chars: names.map(pic), spread: 130 }); };
  const lead = (i) => people.forEach((_, k) => one(k)?.classList.toggle('lead', k === i));
  const hush = () => root.querySelectorAll('.rwc-bubble').forEach((b) => b.remove());
  const bubble = (i, text) => { hush(); one(i).insertAdjacentHTML('beforeend', `<span class="rwc-bubble">${esc(text)}</span>`); };
  const student = (i, more = '') => { const p = people[i]; return `<button class="rwc-one${p.me ? ' rwc-me' : ''}" data-i="${i}" aria-label="${esc(p.name)}"><span class="rwc-doll">${doll(p)}</span><span class="rwc-won"></span><span class="rwc-tag"><b>${esc(p.name)}</b></span>${more}</button>`; };
  function open() {
    stage.querySelector('.rws-card')?.remove();
    stage.classList.remove('reported');
    stage.classList.add('event');
    root.className = 'rwc';
    root.innerHTML = `<div class="rwc-top"><b>${pic(theme.icon)} ${esc(theme.name)}</b></div><div class="rwc-line"></div><div class="rwc-card" aria-live="polite"></div><div class="fx"></div>`;
    stage.appendChild(root);
    [line, box, fx] = ['.rwc-line', '.rwc-card', '.fx'].map((s) => root.querySelector(s));
    // a tap on a student: a twirl, and a classmate says what they like about her look
    root.addEventListener('click', (e) => {
      const b = e.target.closest('.rwc-one');
      if (!b) return;
      const i = +b.dataset.i, d = b.querySelector('.rwc-doll');
      d.classList.remove('twirl'); void d.offsetWidth; d.classList.add('twirl');
      if (!people[i].me) bubble(i, compliment(people[i].id, people[0].w));
      step?.(i);
    });
    sfx.whoosh();
  }
  const next = () => tapThrough(w, root, '.m-ok');

  async function podium() {
    const mine = people[0].place, order = [...people.keys()].sort((a, b) => people[a].place - people[b].place);
    line.className = 'rwc-line podium'; people[order[1]].edge = true;
    line.innerHTML = [order[1], order[0], order[2]].map((i) => student(i, `<span class="rwc-step"><b>${PLACE[people[i].place - 1]}</b><i>${pic('💎')} ${people[i].gems}</i></span>`)).join('');
    people.forEach((p, i) => one(i).classList.add(`at${p.place}`));
    box.innerHTML = `<h2>${esc(RUNWAY.most)}</h2>`;
    say(RUNWAY.most);
    // third, second, first
    for (const i of [...order].reverse()) { if (w.aborted) return; one(i).classList.add('up'); sfx.bubble(3 - people[i].place); if (people[i].place === 1) pose(i, 'tada', 'happy'); await beat('', 650); }
    if (w.aborted) return;
    lead(order[0]); pose(0, mine === 1 ? 'tada' : 'wave', 'happy');
    const best = people[order[0]], why = [...(mine > 1 && best.gems === MOST_GEMS ? [RUNWAY.winner(best.name)] : []), RUNWAY.why[mine - 1]];
    const missed = theme.wishes.filter((_, i) => !result.rows[i].ok); // (in the words of the list she dressed by)
    box.innerHTML = `<h2>${pic(MEDAL[mine - 1])} ${esc(RUNWAY.place[mine - 1])}</h2>${why.map((t) => `<p class="rwc-why">${esc(t)}</p>`).join('')}${missed.length ? `<div class="rwc-miss">${missed.map((x) => `<span>${pic(x.icon)} ${esc(shortOf(x))}</span>`).join('')}</div>` : ''}${ok('Next')}`;
    sparks(0, ['💎', '✨'], mine === 1 ? 24 : 10);
    if (mine === 1) sfx.win(); else sfx.friend();
    say([RUNWAY.place[mine - 1], ...why]);
    await next();
  }

  async function awards() {
    const list = [...event.awards, ...(poses ? [{ id: 'pose', who: 0, r: { n: 3, with: [] } }] : [])].map((x) => ({ ...x, a: awardOf(x.id) }));
    const row = ({ a, who, r }) => { const p = people[who]; return `<li class="off${p.me ? ' mine' : ''}"><i>${pic(a.icon)}</i><p><b>${esc(a.name)}</b><small>${esc(a.what(r))}</small></p><em>${p.me ? 'You!' : esc(p.name)}</em>${p.me && won(a.id) ? '<s>New!</s>' : ''}${p.me ? pics(p, r.with) : ''}</li>`; };
    line.querySelectorAll('.lead').forEach((x) => x.classList.remove('lead'));
    root.classList.add('awards'); hush();
    box.innerHTML = `<h2>${pic('🏆')} ${esc(RUNWAY.awards)}</h2><ul class="rwc-awards">${list.map(row).join('')}</ul>${result.rankUp ? `<p class="rws-up off">${pic('🎉')} ${esc(RUNWAY.rank(result.rank.name))}</p>` : ''}<div class="rws-next"></div>`;
    const li = [...box.querySelectorAll('li')];
    await beat(RUNWAY.awards, 500);
    for (let k = 0; k < list.length && !w.aborted; k++) {
      const { a, who } = list[k], mine = people[who].me;
      li[k].classList.remove('off'); seen(li[k]);
      lead(who); pose(who, 'tada', 'happy');
      one(who).querySelector('.rwc-won').insertAdjacentHTML('beforeend', `<i>${pic(a.icon)}</i>`);
      if (mine) { sfx.win(); sparks(who, [a.icon, '💖', '✨'], 20); } else sfx.pop();
      await beat(mine ? [a.name, a.yes] : a.name, mine ? 900 : 1300);
    }
    if (w.aborted) return;
    if (result.rankUp) { box.querySelector('.rws-up').classList.remove('off'); sfx.win(); say(RUNWAY.rank(result.rank.name)); }
    box.querySelector('.rws-next').innerHTML = ok(event.ball ? 'Next' : 'Hooray!'); seen(box.querySelector('.rws-next'));
    await next();
  }

  // -------------------------------------------------------------- the ball
  // A sum to work out: four answers. A first miss shows how to start, a second one all of it; nothing is counted against her.
  async function workOut(s) {
    const hint = box.querySelector('.rwc-hint'), opts = box.querySelector('.rwc-opts');
    opts.innerHTML = s.options.map((n) => `<button class="rwc-opt" data-n="${n}">${n}</button>`).join('');
    let got = false;
    for (let miss = 0; miss < 2 && !got && !w.aborted;) {
      const from = performance.now(), b = await w.until((done) => { opts.onclick = (e) => { const x = e.target.closest('.rwc-opt'); if (x && !x.matches('.wrong') && performance.now() - from > 350) done(x); }; });
      if (!b) return;
      if (+b.dataset.n === s.total) { got = true; break; }
      miss++; sfx.soft(); b.classList.add('wrong', 'nope');
      if (miss < 2) { hint.textContent = s.start; hint.classList.add('on'); say(TRY_AGAIN); }
    }
    if (w.aborted) return;
    opts.onclick = null;
    opts.querySelector(`[data-n="${s.total}"]`).classList.add('right');
    if (got) sfx.good(); else { hint.textContent = s.all; hint.classList.add('on'); }
    await w.sleep(got ? 800 : 2400);
  }
  async function ball() {
    const { days, gems, star } = event, first = event.day - days.length + 1;
    const sum = `<div class="rwc-gems">${days.map((g, i) => `<span><small>${SCHOOL[first + i]}</small><b>${g}</b></span>`).join('<i>+</i>')}</div>`;
    root.classList.remove('awards');
    people.forEach((p) => { p.edge = false; });
    line.className = 'rwc-line n1'; line.innerHTML = student(0); pose(0, 'wave', 'happy');
    if (days.length > 1 && (me.level ?? -1) >= SUMS_FROM) {
      box.innerHTML = `<h2>${pic('💎')} This week's gems</h2>${sum}<p class="rwc-hint">${esc(RUNWAY.countGems)}</p><div class="rwc-opts"></div>`;
      say(RUNWAY.countGems);
      await workOut(sumOf(days));
      if (w.aborted) return;
    }
    const got = star ? RUNWAY.star : RUNWAY.nextBall;
    if (star) { // she stands alone in the light, with the crown that is hers from now on
      people[0].w = { ...people[0].w, crown: 'starcrown.yellow' };
      root.classList.add('star'); pose(0, 'tada', 'happy'); lead(0);
    }
    box.innerHTML = `<h2>${star ? `${pic('🌟')} ` : ''}${esc(star ? RUNWAY.star : "This week's gems")}</h2>${sum}<p class="rwc-found"><b>${pic('💎')} ${gems}</b><s><u style="width:${Math.min(100, Math.round((100 * gems) / STAR_GEMS))}%"></u></s>${star ? `${STAR_GEMS} or more: that is you!` : ''}</p>${star ? (won('grand') ? '<p class="rwc-why">The star crown is yours to wear!</p>' : '') : `<p class="rwc-why">${esc(got)}</p>`}${ok(star ? 'Wow!' : 'Next')}`;
    if (star) { sfx.win(); sparks(0, ['🌟', '⭐', '✨'], 34); } else sfx.star();
    say(got);
    await next();
    if (w.aborted) return;
    people.push(...event.dancers.map((d) => ({ ...d, name: modelOf(d.id).name })));
    await dance('What a night!');
  }
  // everyone sways, and a tap makes a student twirl and strike a new pose
  async function dance(bye) {
    const STEPS = ['wave', 'tada', 'kiss', 'hips', 'point'], now = [1, 0, 3, 4, 1, 0];
    root.classList.remove('star'); root.classList.add('dance');
    line.className = `rwc-line n${people.length}`; people.forEach((p, i) => { p.edge = i % 3 === 0; });
    line.innerHTML = people.map((_, i) => student(i)).join('');
    people.forEach((_, i) => { one(i).style.setProperty('--i', i); pose(i, STEPS[now[i]], 'happy'); });
    let turn = 0;
    step = (i) => { now[i] = (now[i] + 1 + (turn++ % 4)) % 5; sfx.pop(); pose(i, STEPS[now[i]], 'happy'); sparks(i, ['🎵', '✨', '💖'], 6); }; // (never the pose they are in)
    box.innerHTML = `<h2>${pic('🎵')} ${esc(RUNWAY.dance)}</h2><p class="rwc-why">${esc(RUNWAY_LITTLE.twirl)}</p>${ok(bye)}`;
    sfx.win(); say([RUNWAY.dance, RUNWAY_LITTLE.twirl]);
    // (only the button ends the dance: taps are for the dancers)
    await w.until((done) => box.querySelector('.m-ok').addEventListener('click', () => { sfx.tap(); done(true); }));
  }
  // the littlest: one award, hers
  async function award() {
    const x = event.awards.at(-1), a = awardOf(x.id);
    line.className = 'rwc-line n1';
    line.innerHTML = student(0);
    lead(0); pose(0, 'tada', 'happy');
    box.innerHTML = `<div class="rwc-big">${pic(a.icon)}</div><h2>${esc(a.name)}</h2>${pics(people[0], x.r.with)}<p class="rwc-yes">${esc(a.yes)}</p>${ok('Thank you!')}`;
    sfx.win(); sparks(0, [a.icon, '💖', '✨'], 24);
    say([RUNWAY.award, a.name, a.yes]);
    await next();
  }

  const plan = theme.size === 'little' ? [hearts, open, award, ...(people[0].place === 1 ? [() => dance('Hooray!')] : [])] : [judges, open, podium, awards, ...(event.ball ? [ball] : [])];
  for (const part of plan) if (!w.aborted) await part();
  root.remove();
}
