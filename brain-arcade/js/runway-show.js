// Royal Runway's day events (v44), on the stage after the report card: Awards Day, the Style Match, Club
// Day, Score Day and the ball. runway-judge.js has worked out everything before this opens (holdDay) and it is
// saved already, so leaving in the middle loses nothing; the one thing decided here is which club to join. This
// file only shows it: the students side by side, a number for each, whoever leads, and the very
// pieces that were counted, so that a child can check the judges. Since v45 she does the judges' math herself:
// who wins by the numbers, her three scores added up, the week's best look, the gems. After one miss there is a
// hint, after a second the answer is shown; nothing is counted against her, and nothing she taps changes who wins.
// The littlest children (v46, runway-sizes.js) have an event of their own, little(): who has more of a color?
import { sfx } from './sfx.js';
import { burst, centerIn, esc } from './ui.js';
import { tapThrough } from './skin.js';
import { JUDGES, modelOf, themeOf } from './runway-looks.js';
import { AWARDS, CLUBS, DAYS, FEWEST, MATH_FROM, STAR_GEMS, askOf, awardOf, clubOf, compliment, lookName, pointsOf, sumOf, winnersOf } from './runway-judge.js';
import { dollSVG, heartSVG, pieceSVG } from './runway-art.js';
import { RUNWAY, RUNWAY_LITTLE, TRY_AGAIN } from './lines.js';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEPT = { kind: ['💗', 'Kindness', 'cheered for everyone'], heart: ['💪', 'Brave Heart', 'came after a hard day'] }; // the ball's two crowns that aren't a club's
const crownOf = (id) => { const c = clubOf(id); return c ? [c.icon, c.name] : KEPT[id]; };
// small pictures of the pieces that were counted
const pics = (p, slots, friend) => { const l = [...new Set(slots || [])]; return l.length ? `<div class="rwc-pics">${l.map((s) => `<span>${pieceSVG(s === 'dress' && p.w.fabric ? p.w.fabric : p.w[s], { model: p.model, w: p.w, friend })}</span>`).join('')}</div>` : ''; };

// me: { model, name, friend (her monster's picture), level (in facts and word problems: how much of the judges' math
// is hers) }; say: read aloud when the app does; join(id): she picked a club
export async function showEvent({ w, stage, event, player, me, say, join }) {
  const people = event.cast.map((c) => (c.me ? { ...c, model: me.model, name: me.name } : { ...c, model: c.id, name: modelOf(c.id).name })), day = event.kind === 'little' ? { icon: '🎉', name: 'After the show' } : DAYS[event.day];
  const doll = (p, pose = 'stand', mood = 'smile') => dollSVG({ model: p.model, w: p.w }, { pose, mood, friend: p.me ? me.friend : '' });
  const root = document.createElement('div');
  root.className = `rwc rwc-${event.kind}`;
  root.innerHTML = `<div class="rwc-top"><b>${day.icon} ${esc(day.name)}</b><span class="rwc-dots" aria-hidden="true"></span></div>
    <div class="rwc-line n${people.length}">${people.map((p, i) => `<button class="rwc-one${p.me ? ' rwc-me' : ''}" data-i="${i}" aria-label="${esc(p.name)}"><span class="rwc-doll">${doll(p)}</span><span class="rwc-won"></span><span class="rwc-tag"><b>${esc(p.name)}</b><em></em></span></button>`).join('')}</div>
    <div class="rwc-card" aria-live="polite"></div><div class="fx"></div>`;
  stage.appendChild(root);
  const q = (s) => root.querySelector(s), one = (i) => root.querySelector(`.rwc-one[data-i="${i}"]`), card = q('.rwc-card'), fx = q('.fx');
  const isMe = (i) => people[i].me;
  const pose = (i, p = 'stand', m = 'smile') => { one(i).querySelector('.rwc-doll').innerHTML = doll(people[i], p, m); };
  const dots = (k, n) => { q('.rwc-dots').innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i < k ? 'on' : i === k ? 'now' : ''}"></i>`).join(''); };
  const sparks = (i, chars = ['✨', '💖', '⭐'], n = 14) => { const c = centerIn(one(i), fx); burst(fx, c.x, c.y, { n, chars, spread: 130 }); };
  // a moment to look; a tap moves on
  const pause = (ms) => w.until((done) => { const from = performance.now(), t = setTimeout(() => done(true), calm() ? Math.min(ms, 600) : ms); const on = (e) => { if (performance.now() - from < 200 || e.target.closest('.rwc-one')) return; root.removeEventListener('click', on); clearTimeout(t); done(true); }; root.addEventListener('click', on); });
  const next = () => tapThrough(w, root, '.m-ok');
  const ok = (text) => `<button class="btn primary big m-ok">${text}</button>`;
  // lead: who has the most, one student or a list
  const numbers = (counts, lead = []) => people.forEach((_, i) => { const e = one(i).querySelector('em'); e.textContent = counts?.[i] ?? ''; e.style.setProperty('--d', `${i * 0.13}s`); one(i).classList.toggle('counted', !!counts); one(i).classList.toggle('lead', [lead].flat().includes(i)); });
  const bubble = (i, text) => { root.querySelectorAll('.rwc-bubble').forEach((b) => b.remove()); if (text) one(i).insertAdjacentHTML('beforeend', `<span class="rwc-bubble">${esc(text)}</span>`); };
  const pin = (i, icon) => one(i).querySelector('.rwc-won').insertAdjacentHTML('beforeend', `<i>${icon}</i>`);
  const quiet = () => { bubble(0, ''); people.forEach((_, i) => { if (one(i).classList.contains('lead')) pose(i); }); numbers(null); };
  // a tap on a student: a twirl, and a classmate says what they like about her look; a tap on one of the week's looks
  // (Score Day) tells its name. While a question is up it is the answer.
  let step = null; // the dance: a tap changes the pose, too. (Called from here, last: a new pose replaces the very picture that was tapped)
  let asked = null; // a question that is up: { of: what can be tapped to answer it, since, done }
  root.addEventListener('click', (e) => {
    const a = asked && e.target.closest(asked.of);
    if (a) { if (performance.now() - asked.since > 350 && !a.classList.contains('wrong')) asked.done(a); return; } // (not the second half of a double tap)
    const b = e.target.closest('.rwc-one');
    if (!b) return;
    const i = +b.dataset.i, d = b.querySelector('.rwc-doll');
    d.classList.remove('twirl'); void d.offsetWidth; d.classList.add('twirl');
    if (root.classList.contains('week')) bubble(i, lookName(event.week[i].w).name);
    else if (!isMe(i)) bubble(i, compliment(people[i].id, people[0].w));
    step?.(i);
  });
  const says = (i) => `<q>${esc(compliment(people[i].id, people[0].w))}</q> <small>says ${esc(people[i].name)}</small>`; // a winner with a kind word for her
  // "You!", "Wren!", "You and Wren!": students who are level share it
  const who = (...l) => { const n = l.flat().map((i) => (isMe(i) ? 'You' : people[i].name)); return n.length > 2 && n.length === people.length ? 'Everyone!' : `${n.length > 1 ? `${n.slice(0, -1).join(', ')} and ` : ''}${n.at(-1)}!`; };

  // -------------------------------------------------------------- the judges' math, which is hers
  const can = (what) => (me.level ?? -1) >= MATH_FROM[what];
  // One question: the card is up, a tap on one of these answers it, and right(what was tapped) tells. A first miss gets the hint
  // (and aloud, what is read out then: a line that is recorded), a second one ends it. Resolves with what she found, or
  // null: it is shown then.
  const STUDENTS = '.rwc-one, .rwc-tie', PAIR = '.rwc-one, .rwc-col'; // (a student, or what is counted for them)
  async function find(of, right, hint, aloud = hint) {
    const people_ = of === STUDENTS || of === PAIR;
    root.classList.add('asking'); root.classList.toggle('pick', people_);
    let got = null;
    for (let miss = 0; miss < 2 && !got && !w.aborted;) {
      const since = performance.now(), el = await w.until((done) => { asked = { of, since, done }; });
      asked = null;
      if (!el) break;
      if (right(el)) { got = el; break; }
      miss++; sfx.soft();
      el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope');
      if (!people_) el.classList.add('wrong');
      const p = card.querySelector('.rwc-hint');
      if (miss < 2) { p.textContent = hint; p.classList.add('on'); say(aloud); } else await pause(500);
    }
    root.classList.remove('asking', 'pick');
    root.querySelectorAll('.nope').forEach((x) => x.classList.remove('nope'));
    return got;
  }
  // The numbers are up: who wins? tie: a match can end level (on Awards Day level students share it, and either is right)
  async function whoWins(head, line, counts, { fewest = false, tie = false, tell = 'Tap the winner!' } = {}) {
    const best = winnersOf(counts, fewest), level = tie && best.length > 1;
    card.innerHTML = `${head}<p class="rwc-ask">${line}</p><p class="rwc-hint">👆 ${tell}</p>${tie ? `<button class="btn rwc-tie">🤝 ${esc(RUNWAY.tie)}</button>` : ''}`;
    numbers(counts);
    return find(STUDENTS, (el) => (el.matches('.rwc-tie') ? level : !level && best.includes(+el.dataset.i)), level ? RUNWAY.sameNumbers : fewest ? RUNWAY.smallest : RUNWAY.biggest);
  }
  // A number to work out (s: sumOf, pointsOf): four answers under what is asked. A first miss shows how to start, a second one all of it.
  const working = (line) => `<p class="rwc-hint">${esc(line)}</p><div class="rwc-opts"></div>`;
  async function workOut(s) {
    const box = card.querySelector('.rwc-opts'), from = card.querySelector('.rwc-hint').textContent;
    box.innerHTML = s.options.map((n) => `<button class="rwc-opt" data-n="${n}">${n}</button>`).join('');
    say(from);
    const got = await find('.rwc-opt', (el) => +el.dataset.n === s.total, s.start, TRY_AGAIN);
    if (w.aborted) return;
    box.querySelector(`[data-n="${s.total}"]`).classList.add('right');
    if (got) { sfx.good(); await pause(700); } else { card.querySelector('.rwc-hint').textContent = s.all; await pause(2200); }
  }

  // -------------------------------------------------------------- Monday: the awards, one at a time
  async function awards() {
    const list = event.beats;
    let solved = 0;
    for (let k = 0; k < list.length && !w.aborted; k++) {
      const b = list[k], a = awardOf(b.id), mine = isMe(b.who), p = people[b.who], all = b.tie || [b.who], last = k === list.length - 1;
      quiet(); dots(k, list.length);
      sfx.pop();
      const head = `<h2><i>${a.icon}</i>${esc(a.name)}</h2>`, judge = `<i>${JUDGES[k % 3]}</i>`; // (the three teachers take turns)
      if (b.counts && !last && can('most')) {
        say([askOf(a.id), RUNWAY.tapWinner]);
        if (await whoWins(head, `${judge} ${esc(askOf(a.id))}`, b.counts, { fewest: a.id === FEWEST })) solved++;
      } else { // (the last one is the judges' own surprise)
        card.innerHTML = `${head}<p class="rwc-wait">${judge} ${last ? 'The last one goes to…' : 'And it goes to…'}</p>`;
        if (b.counts) { numbers(b.counts); await pause(1250); } else await pause(650);
      }
      if (w.aborted) return;
      numbers(b.counts || null, all);
      for (const i of all) { pose(i, 'tada', 'happy'); pin(i, a.icon); }
      card.innerHTML = `<h2><i>${a.icon}</i>${esc(a.name)}</h2><p class="rwc-why"><b>${esc(who(all))}</b> ${esc(a.what(b.r))}</p>${pics(p, b.r.with, me.friend)}<p class="rwc-yes">${mine ? esc(a.yes) : says(b.who)}</p>${ok(mine ? 'Thank you!' : '👏 Yay!')}`;
      if (mine) { sfx.win(); sparks(b.who); } else sfx.star();
      say(mine ? [a.name, a.yes] : [a.name, RUNWAY.to(p.name)]);
      await next();
    }
    if (w.aborted) return;
    quiet(); dots(list.length, list.length);
    pose(0, 'wave', 'happy');
    const mine = list.filter((b) => isMe(b.who)).map((b) => awardOf(b.id)), found = AWARDS.filter((a) => player.runway.aw[a.id]).length;
    card.innerHTML = `<h2>${esc(RUNWAY.awards(mine.length))}</h2><ul class="rwc-mine">${mine.map((a) => `<li><i>${a.icon}</i><b>${esc(a.name)}</b>${player.runway.aw[a.id] === 1 ? '<em>New!</em>' : ''}</li>`).join('')}</ul>
      ${solved > 1 ? `<p class="rwc-yes">🔎 And you found ${solved} winners!</p>` : ''}<p class="rwc-found"><s><u style="width:${Math.round((100 * found) / AWARDS.length)}%"></u></s>${found} of ${AWARDS.length} awards found</p>${ok('Hooray!')}`;
    sfx.win(); sparks(0, null, 26);
    say(RUNWAY.awards(mine.length));
    await next();
  }

  // -------------------------------------------------------------- Tuesday: two looks, round by round
  async function match() {
    const list = event.beats, stars = [0, 0], other = people[1];
    root.querySelector('.rwc-line').insertAdjacentHTML('beforeend', '<span class="rwc-vs">VS</span>');
    for (let k = 0; k < list.length && !w.aborted; k++) {
      const b = list[k], a = awardOf(b.id), last = k === list.length - 1;
      quiet(); dots(k, list.length);
      const head = `<h2><i>${a.icon}</i>${esc(a.name)}</h2>`, judge = `<i>${JUDGES[k % 3]}</i>`, round = last ? 'The last round' : `Round ${k + 1}`;
      sfx.pop();
      if (b.n && can('most')) {
        say([askOf(a.id), RUNWAY.tapWinner]);
        await whoWins(head, `${judge} ${esc(askOf(a.id))}`, b.n, { tie: true, tell: `${round}: who wins?` });
      } else {
        card.innerHTML = `${head}<p class="rwc-wait">${judge} ${round}${last ? '!' : ''}</p>`;
        if (b.n) numbers(b.n);
        await pause(b.n ? 1200 : 650);
      }
      if (w.aborted) return;
      const p = b.win < 0 ? null : people[b.win];
      if (p) { numbers(b.n, b.win); pose(b.win, 'tada', 'happy'); pin(b.win, '⭐'); stars[b.win]++; }
      card.innerHTML = `<h2><i>${a.icon}</i>${esc(a.name)}</h2><p class="rwc-why">${p ? `<b>${esc(who(b.win))}</b> ${esc(a.what(b.r[b.win]))}` : `<b>A tie!</b> You both have ${b.n[0]}.`}</p>${p ? pics(p, b.r[b.win].with, me.friend) : ''}<p class="rwc-yes">${b.win === 0 ? esc(a.yes) : ''}</p>${ok(last ? 'Who won?' : 'Next round!')}`;
      if (b.win === 0) { sfx.win(); sparks(0); } else sfx.star();
      say(b.win === 0 ? [a.name, a.yes] : p ? [a.name, RUNWAY.to(p.name)] : [a.name, RUNWAY.tie]);
      await next();
    }
    if (w.aborted) return;
    quiet(); dots(list.length, list.length);
    const [a, b] = event.score, won = event.won.map(awardOf);
    if (can('most')) {
      say([RUNWAY.whoWon, RUNWAY.tapWinner]);
      await whoWins(`<h2>${esc(RUNWAY.whoWon)}</h2>`, '⭐ Look at the stars!', [a, b], { tie: true });
      if (w.aborted) return;
      numbers(null);
    }
    if (a >= b) pose(0, 'tada', 'happy');
    if (b >= a) pose(1, 'tada', 'happy');
    card.innerHTML = `<h2>${esc(a > b ? RUNWAY.win : a < b ? RUNWAY.lose(other.name) : RUNWAY.tie)}</h2><p class="rwc-score"><b>${a}</b> to <b>${b}</b></p><p class="rwc-yes">${says(1)}</p><ul class="rwc-mine">${won.map((x) => `<li><i>${x.icon}</i><b>${esc(x.name)}</b></li>`).join('')}</ul>${ok(a > b ? 'Hooray!' : 'Good match!')}`;
    if (a >= b) { sfx.win(); sparks(0, null, 26); } else sfx.friend();
    say(a > b ? RUNWAY.win : a < b ? RUNWAY.lose(other.name) : RUNWAY.tie);
    await next();
  }

  // -------------------------------------------------------------- Wednesday: each club picks a student, and she picks a club
  async function clubs() {
    const list = event.beats;
    for (let k = 0; k < list.length && !w.aborted; k++) {
      const b = list[k], c = clubOf(b.club), mine = isMe(b.who), p = people[b.who], all = b.tie || [b.who];
      quiet(); dots(k, list.length);
      card.innerHTML = `<h2><i>${c.icon}</i>${esc(c.name)}</h2><p class="rwc-why"><i class="rwc-pal">${c.pal}</i><b>${esc(who(all))}</b> ${esc(b.r.say || c.what(b.r))}</p>${pics(p, b.r.with, me.friend)}`;
      numbers(b.counts, all);
      for (const i of all) { pose(i, 'tada', 'happy'); pin(i, c.pal); }
      // (ten clubs: the classmates' go by quickly, hers take their time)
      if (mine) { sfx.star(); sparks(b.who, [c.pal, c.icon, '✨'], 9); say(RUNWAY.picks(c.name)); } else sfx.pop();
      await pause(mine ? 2200 : 1000);
    }
    if (w.aborted) return;
    quiet(); dots(list.length, list.length);
    pose(0, 'wave', 'happy');
    const mine = list.filter((b) => isMe(b.who)).map((b) => ({ ...b, c: clubOf(b.club) }));
    card.innerHTML = `<h2>${esc(RUNWAY.club)}</h2><div class="rwc-clubs">${mine.map(({ c, r }) => `<button class="rwc-club" data-c="${c.id}"><i>${c.pal}</i><span><b>${esc(c.name)}</b><small>${esc(r.say || c.what(r))}</small></span></button>`).join('')}</div>`;
    say(RUNWAY.club);
    const b = await w.until((done) => card.addEventListener('click', (e) => { const x = e.target.closest('.rwc-club'); if (x) { sfx.tap(); done(x); } }));
    if (!b) return;
    const c = clubOf(b.dataset.c);
    join(c.id);
    const n = CLUBS.filter((x) => player.runway.aw[`club-${x.id}`]).length;
    pose(0, 'tada', 'happy');
    card.innerHTML = `<div class="rwc-join">${c.pal}</div><h2>${esc(RUNWAY.joined(c.name))}</h2><p class="rwc-found"><s><u style="width:${n * 10}%"></u></s>${n} of ${CLUBS.length} clubs tried</p>${ok('Hooray!')}`;
    sfx.win(); sparks(0, [c.pal, c.icon, '🎉'], 22);
    say(RUNWAY.joined(c.name));
    await next();
  }

  // -------------------------------------------------------------- Thursday: three numbers, then the week's looks side by side
  async function scores() {
    const list = event.beats;
    dots(0, 2);
    card.innerHTML = `<ul class="rwc-marks">${list.map((b, i) => `<li class="off"><i>${JUDGES[i]}</i><p><b>${esc(b.for)}</b><small>${esc(b.what)}</small></p><em>${b.n}</em></li>`).join('')}</ul><p class="rwc-total off">Total: <b>${event.total}</b> <small>of 30</small></p>`;
    const rows = [...card.querySelectorAll('li')], total = card.querySelector('.rwc-total');
    // what she works out goes where the total will be
    const adding = async (html, s) => { total.insertAdjacentHTML('beforebegin', `<div class="rwc-adding">${html}</div>`); total.remove(); await workOut(s); if (!w.aborted) card.querySelector('.rwc-adding').replaceWith(total); };
    for (let k = 0; k < rows.length && !w.aborted; k++) {
      await pause(k ? 1500 : 700);
      if (w.aborted) return;
      if (k === 0 && list[0].wishes && list[0].of > 2 && can('points')) { // the first judge's rule: the points for the wishes are hers to work out (RUNWAY.points: a show with three)
        const em = rows[0].querySelector('em');
        em.textContent = '?'; rows[0].classList.replace('off', 'now');
        await adding(working(RUNWAY.points), pointsOf(list[0].wishes));
        if (w.aborted) return;
        em.textContent = list[0].n;
      }
      rows[k].classList.remove('off', 'now');
      if (list[k].n >= 9) { sfx.win(); pose(0, ['wave', 'tada', 'kiss'][k], 'happy'); sparks(0, ['✨', '💖', '⭐'], 9); } else sfx.star();
      say(String(list[k].n));
    }
    if (can('sums')) { // and so is the total
      await pause(900);
      if (w.aborted) return;
      const s = sumOf(list.map((b) => b.n));
      await adding(`<p class="rwc-sum">${s.parts.map((n) => `<b>${n}</b>`).join('<i>+</i>')}<i>=</i><b class="q">?</b></p>${working(RUNWAY.addScores)}`, s);
      if (w.aborted) return;
      sfx.win(); sparks(0, ['✨', '💖', '⭐'], 12);
    } else await pause(1300);
    if (w.aborted) return;
    total.classList.remove('off');
    card.insertAdjacentHTML('beforeend', ok('Next'));
    await next();
    if (w.aborted) return;
    // the week so far: her own looks, and the best of them
    dots(1, 2);
    const wk = event.week, tops = winnersOf(wk.map((x) => x.n));
    let at = event.best;
    root.classList.add('week');
    q('.rwc-line').className = `rwc-line n${wk.length}`;
    const line = (top) => { q('.rwc-line').innerHTML = wk.map((x, i) => `<button class="rwc-one${i === top ? ' lead rwc-me' : ''} counted" data-i="${i}"><span class="rwc-doll">${dollSVG({ model: x.m || me.model, w: x.w }, { pose: i === top ? 'tada' : 'stand', mood: i === top ? 'happy' : 'smile', friend: me.friend })}</span><span class="rwc-won">${i === top ? '<i>👑</i>' : ''}</span><span class="rwc-tag"><b>${x.today ? 'Today' : DAYS[i + event.day - (wk.length - 1)]?.short || ''}</b><em style="--d:${i * 0.13}s">${x.n}</em></span></button>`).join(''); };
    if (wk.length > 1 && can('totals')) { // she finds the best one (of two that are level, the one she taps)
      line(-1);
      card.innerHTML = `<h2>${esc(RUNWAY.bestLook)}</h2><p class="rwc-hint">👆 Tap it!</p>`;
      say(RUNWAY.bestLook);
      const got = await find(STUDENTS, (el) => tops.includes(+el.dataset.i), RUNWAY.biggest);
      if (w.aborted) return;
      if (got) at = +got.dataset.i;
    }
    line(at);
    const best = wk[at], t = themeOf(best.th);
    card.innerHTML = `<h2>${esc(best.today ? RUNWAY.bestToday : RUNWAY.bestWeek)}</h2><p class="rwc-why"><b>${best.n}</b> of 30 at ${t.icon} ${esc(t.name)}</p>${event.won.length ? `<p class="rwc-wait">And today you won:</p><ul class="rwc-mine">${event.won.map(awardOf).map((a) => `<li><i>${a.icon}</i><b>${esc(a.name)}</b>${player.runway.aw[a.id] === 1 ? '<em>New!</em>' : ''}</li>`).join('')}</ul>` : ''}${ok('Hooray!')}`;
    sfx.win();
    const c = centerIn(one(at), fx); burst(fx, c.x, c.y, { n: 22, spread: 150 });
    say(best.today ? RUNWAY.bestToday : RUNWAY.bestWeek);
    await next();
  }

  // -------------------------------------------------------------- Friday: a crown for everyone, the Star of the Ball, and a dance
  async function ball() {
    const list = event.beats, n = list.length;
    for (let k = 0; k < n && !w.aborted; k++) {
      const b = list[k], [icon, name, why] = crownOf(b.club), c = clubOf(b.club), mine = isMe(b.who), p = people[b.who];
      if (mine) { quiet(); card.innerHTML = `<h2>${esc(RUNWAY.lastCrown)}</h2><p class="rwc-wait">🥁 🥁 🥁</p>`; say(RUNWAY.lastCrown); await pause(1600); if (w.aborted) return; }
      quiet(); dots(k, n);
      numbers(b.counts || null, b.who);
      pose(b.who, 'tada', 'happy'); pin(b.who, '👑');
      card.innerHTML = `<h2><i>${icon}</i>${esc(name)} crown</h2><p class="rwc-why"><b>${esc(who(b.who))}</b> ${esc(why || c.what(b.r))}</p>${pics(p, b.r.with, me.friend)}${mine ? ok('Thank you!') : ''}`;
      if (mine) { sfx.win(); sparks(b.who, ['👑', '✨', icon], 24); say(RUNWAY.crown(name)); await next(); } else { sfx.star(); say(RUNWAY.to(p.name)); await pause(1900); }
    }
    if (w.aborted) return;
    quiet(); dots(n, n);
    if (can('sums') && event.days.length > 1) { // the week's gems, day by day: she counts them
      const d = event.days.length;
      card.innerHTML = `<h2>💎 This week's gems</h2><div class="rwc-gems">${event.days.map((g, i) => `<span><small>${i === d - 1 ? 'Tonight' : DAYS[i + event.day - (d - 1)].short}</small><b>${g}</b></span>`).join('<i>+</i>')}</div>${working(RUNWAY.countGems)}`;
      await workOut(sumOf(event.days));
      if (w.aborted) return;
    }
    if (event.star) {
      // she stands alone in the light, with the crown that is hers from now on
      const had = people[0].w;
      people[0].w = { ...had, crown: 'starcrown.yellow' };
      root.classList.add('star'); pose(0, 'tada', 'happy'); one(0).classList.add('lead'); pin(0, '🌟');
      card.innerHTML = `<h2>${esc(RUNWAY.star)}</h2><p class="rwc-why">💎 <b>${event.gems}</b> this week!${player.runway.aw.grand === 1 ? ' The star crown is yours to wear!' : ''}</p>${ok('Wow!')}`;
      sfx.win(); sparks(0, ['🌟', '⭐', '✨'], 34);
      say(RUNWAY.star);
    } else {
      card.innerHTML = `<h2>💎 ${event.gems} this week</h2><p class="rwc-found"><s><u style="width:${Math.round((100 * event.gems) / STAR_GEMS)}%"></u></s>${STAR_GEMS} makes you the Star of the Ball!</p><p class="rwc-yes">${esc(RUNWAY.nextBall)}</p>${ok('Next')}`;
      say(RUNWAY.nextBall);
    }
    await next();
    if (w.aborted) return;
    root.classList.remove('star');
    await dance('What a night!');
  }
  // the dance: everyone sways, and a tap makes a student twirl and strike a new pose
  async function dance(bye) {
    root.classList.add('dance');
    const STEPS = ['wave', 'tada', 'kiss', 'hips', 'point'], now = [1, 0, 3, 4, 1, 0];
    people.forEach((_, i) => { one(i).classList.remove('lead'); one(i).style.setProperty('--i', i); pose(i, STEPS[now[i]], 'happy'); });
    let turn = 0;
    step = (i) => { now[i] = (now[i] + 1 + (turn++ % 4)) % 5; sfx.pop(); pose(i, STEPS[now[i]], 'happy'); sparks(i, ['🎵', '✨', '💃'], 6); }; // (never the pose they are in)
    card.innerHTML = `<h2>${esc(RUNWAY.dance)}</h2><p class="rwc-wait">${esc(RUNWAY_LITTLE.twirl)}</p>${ok(bye)}`;
    sfx.win(); say(event.kind === 'little' ? [RUNWAY.dance, RUNWAY_LITTLE.twirl] : RUNWAY.dance);
    // (only the button ends the dance: taps are for the dancers)
    await w.until((done) => q('.m-ok').addEventListener('click', () => { sfx.tap(); done(true); }));
  }

  // -------------------------------------------------------------- the littlest: who has more of a color, an award each, and a dance for three hearts
  async function little() {
    const { asks, beats } = event, steps = asks.length + beats.length;
    const thing = (p, s) => pieceSVG(p.w[s], { model: p.model, w: p.w, friend: p.me ? me.friend : '', alone: true });
    const face = (p) => dollSVG({ model: p.model, w: { hair: p.w.hair, crown: p.w.crown } }, { only: 'head', box: '52 -26 136 156' });
    for (let k = 0; k < asks.length && !w.aborted; k++) {
      const q = asks[k], c = q.color, line = RUNWAY_LITTLE.more(c);
      quiet(); dots(k, steps);
      // what each of them has in that color, in two groups to count
      card.innerHTML = `<h2>${esc(line)}</h2><div class="rwc-two">${people.map((p, i) => `<button class="rwc-col" data-i="${i}" aria-label="${esc(p.name)}: ${q.counts[i]}"><i class="rwc-face">${face(p)}</i><span class="rwc-things">${q.with[i].map((s, j) => `<span>${thing(p, s)}<b>${j + 1}</b></span>`).join('') || '<em>0</em>'}</span></button>`).join('')}</div><p class="rwc-hint"></p>`;
      sfx.pop(); say(line);
      const got = await find(PAIR, (el) => +el.dataset.i === q.who, RUNWAY_LITTLE.count(c)), n = q.counts[q.who];
      if (w.aborted) return;
      root.classList.add('told');
      numbers(q.counts, q.who); pose(q.who, 'tada', 'happy');
      card.querySelector(`.rwc-col[data-i="${q.who}"]`).classList.add('lead');
      card.querySelector('.rwc-hint').className = 'rwc-so';
      card.querySelector('.rwc-so').innerHTML = `${heartSVG(c)} ${esc(RUNWAY_LITTLE.so(n, c))}`;
      if (got) { sfx.good(); sparks(q.who); } else sfx.star();
      say(RUNWAY_LITTLE.so(n, c));
      await pause(3000);
      root.classList.remove('told');
    }
    for (let k = 0; k < beats.length && !w.aborted; k++) {
      const b = beats[k], a = awardOf(b.id), mine = isMe(b.who), p = people[b.who];
      quiet(); dots(asks.length + k, steps);
      one(b.who).classList.add('lead'); pose(b.who, 'tada', 'happy'); pin(b.who, a.icon);
      card.innerHTML = `<div class="rwc-join">${a.icon}</div><h2>${esc(a.name)}</h2>${pics(p, b.r.with, me.friend)}<p class="rwc-yes">${esc(mine ? a.yes : RUNWAY.to(p.name))}</p>${ok(mine ? 'Thank you!' : '👏 Yay!')}`;
      if (mine) { sfx.win(); sparks(b.who, [a.icon, '💖', '✨'], 24); } else { sfx.star(); sparks(b.who, [a.icon, '✨'], 9); }
      say(mine ? [a.name, a.yes] : [a.name, RUNWAY.to(p.name)]);
      await next();
    }
    if (w.aborted || !event.dance) return;
    quiet(); dots(steps, steps);
    await dance('Hooray!');
  }

  sfx.whoosh();
  await ({ awards, match, clubs, scores, ball, little })[event.kind]();
  root.remove();
}
