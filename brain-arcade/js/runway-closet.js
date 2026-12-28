// Royal Runway's closet (v48): ten doors, and behind them about 1,700 things to wear (runway-catalog.js), each in 23 colors and
// most with 100 patterns. A right answer is a key, and a key opens one more door, whichever the child likes. What is
// behind an open door is hers for the rest of the show, to try on, take off, color and mix as often as she likes. At the end of the
// round every door opens, for the finishing touches; after a hard round, one more.
// The closet stands below the model (beside it on a wide screen), and the game's own scene is its mirror. It has three views:
//   doors   which door to open
//   rack    one aisle of what is behind a door: a tap puts a thing on, another tap takes it off. A color colors the whole rack
//   change  what she has on, in every pattern (or every second color, or with every kind of sleeves)
// g: the game (runway.js), with its look, its model and its show. Whatever she puts on is in g.look at once.
import { sfx } from './sfx.js';
import { esc } from './ui.js';
import { RUNWAY } from './lines.js';
import { AISLES, DOORS, DOOR_IDS, PATTERNS, aisleOf, doorOf } from './runway-catalog.js';
import { COLORS, FAM, HAIR_COLORS, SHAPES, SLOT_IDS, ballOpen, change, counts, modelOf, natural, nextDoor, patternsOf, pieceOf, put, shapesIn, worn } from './runway-looks.js';
import { changesNow, pieceSVG } from './runway-art.js';
import { SLEEVES } from './runway-clothes.js';
import { FRONTS } from './runway-hair.js';
import { ownFriend } from './runway-book.js';
import { pic } from './pictures.js';

// the doors: their colors, and what is in each one's window
const LEAF = { outfit: ['#ff8fb8', '#dc5a8c'], hair: ['#ffb079', '#dd7a34'], hats: ['#ffd445', '#dc9f14'], back: ['#7fdb94', '#309852'], shoes: ['#43cfc7', '#1a9891'], hand: ['#8cc4ff', '#2d77c8'], face: ['#b79bf5', '#7748c6'], friend: ['#e4c29b', '#a5713f'], jewels: ['#ff8a8a', '#c93a4c'], magic: ['#8e98d6', '#434c8c'] };
const WINDOW = { outfit: 'gown.pink', hair: 'hr-hollywood.natural', hats: 'crown.yellow', back: 'butterfly.purple', shoes: 'glass.sky', hand: 'wand.pink', face: 'gl-heartspecs.hotpink', friend: 'bunny.natural', jewels: 'jewels.teal', magic: 'sparkles.yellow' };
const CHANGES = { trim: 'Second color', pattern: 'Pattern', style: 'Sleeves' };
const HISTORY = 40; // looks to go back to
// where a tap on the model looks for a thing: right there, then around it, up to 16 px away (on a phone a bracelet is 12 px wide, and a fingertip 44)
const NEAR = [[0, 0], ...[4, 8, 12, 16].flatMap((r) => Array.from({ length: 12 }, (_, i) => [r * Math.cos((i * Math.PI) / 6), r * Math.sin((i * Math.PI) / 6)]))];
const dyed = (slot) => (['hair', 'eyes', 'body', 'paint'].includes(slot) ? slot : 'cloth'); // (blue clothes on the rack don't make the hair blue)
const styles = (slot) => (slot === 'hair' ? Object.fromEntries(Object.entries(FRONTS).map(([k, f]) => [k, f[0]])) : SLEEVES);
const lower = (s) => s[0].toLowerCase() + s.slice(1);

// what is kept from one visit to the next, for one show (trims: second colors that nothing shows now, by the thing they were on)
export const newCloset = () => ({ doors: [], keys: 0, aisle: null, dye: {}, scroll: {}, past: [], trims: {} });

// what a thing has besides its color, in words: "polka dots, puff sleeves"
export function extras(p) {
  const s = SHAPES[p.shape];
  return !s ? '' : [p.pattern && p.pattern !== s.pattern && PATTERNS[p.pattern].name, p.style && styles(p.slot)[p.style], p.trim && p.trim !== s.trim && `${FAM[p.trim].word} trim`].filter(Boolean).map(lower).join(', ');
}

// One visit: with a key, or two (they are in g.closet.keys). last: the one before the show; all: every door opens now. Resolves once
// she is done (or null after Home).
export async function visit(g, { all = false, last = false, early = false } = {}) {
  const st = g.closet, kid = g.player || {}, small = g.ease === 'easy' || (kid.grade ?? 1) < 2;
  const open = { stars: kid.stars || 0, monster: !!ownFriend(kid), ball: ballOpen(g.rw, g.theme), grand: !!g.rw.aw.grand };
  const mine = { model: g.rw.model, friend: ownFriend(kid), alone: true };
  if (all) st.doors = [...DOOR_IDS];
  const things = (aisle) => shapesIn(aisle, open), behind = (d) => d.aisles.filter((a) => things(a.id).length);
  const shut = () => DOOR_IDS.filter((d) => !st.doors.includes(d));
  let view = '', what = '', of = '', slot = '', tapped = [null, 0], hinted = false;

  const el = document.createElement('div');
  el.className = 'rw-ward rw-closet';
  el.innerHTML = `<div class="rwk-top"><div class="rwk-tabs" role="tablist"></div><button class="btn primary rwk-done">${last ? 'Show time!' : 'Done'}</button></div><div class="rwk-view"></div>`;
  const back = document.createElement('button');
  back.className = 'mbtn rwk-undo';
  back.setAttribute('aria-label', 'Undo');
  back.innerHTML = pic('↩️');
  g.playEl.appendChild(el);
  g.scene.appendChild(back);
  g.ward = el;
  g.playEl.classList.add('cover-open', 'rw-dressing', 'rw-shopping');
  const q = (s) => el.querySelector(s), body = q('.rwk-view'), tabs = q('.rwk-tabs');

  // ------------------------------------------------------------ the look
  const on = () => (slot && g.look[slot] ? pieceOf(g.look[slot]) : null);
  // (gives what is to be said about it, when the judges will like it)
  function wearLook(look, how = 'tryon') {
    st.past.push(g.look);
    if (st.past.length > HISTORY) st.past.shift();
    return drawModel(look, how);
  }
  // What she has on here, with something changed. (v50) A second color that nothing would show comes off: it would still be named, and
  // count as a color. The next pattern that takes one has it again.
  const changed = (more) => { const id = g.look[slot]; return change(id, { trim: st.trims[id] ?? pieceOf(id).trim, ...more }); };
  function wearChanged(more) {
    let id = changed(more);
    const { shape, trim } = pieceOf(id), own = SHAPES[shape].trim, lost = trim && trim !== own && !changesNow(id).includes('trim');
    if (lost) id = change(id, { trim: own });
    if (lost) st.trims[id] = trim; else delete st.trims[id];
    return wearLook({ ...g.look, [slot]: id });
  }
  function drawModel(look, how) {
    const before = g.state();
    g.look = look;
    g.mood = 'happy';
    g.draw();
    if (how) g.move(how, 420);
    back.disabled = !st.past.length;
    return g.recount(before);
  }
  // a thing as it hangs on the rack: in the color picked for the rack, or in its own; and what she has on is as she has it on
  function hung(shape) {
    const s = SHAPES[shape], now = g.look[s.slot];
    if (now && pieceOf(now).shape === shape) return now;
    const fam = st.dye[dyed(s.slot)];
    return fam && !s.only ? change(natural(shape), { fam }) : natural(shape);
  }

  // ------------------------------------------------------------ cards: drawn only near the screen, as a rack can hold eighty
  const near = new Set();
  let watch = null, idOf = () => '';
  function paint(b) {
    const id = idOf(b);
    if (b.drawn === id) return;
    b.drawn = id;
    b.querySelector('.rwk-pic').innerHTML = pieceSVG(id, mine);
  }
  const repaint = () => { for (const b of near) paint(b); };
  function watchRack(rack) {
    watch?.disconnect();
    near.clear();
    watch = new IntersectionObserver((list) => { for (const e of list) { if (e.isIntersecting) { near.add(e.target); paint(e.target); } else near.delete(e.target); } }, { root: rack, rootMargin: '240px 0px' });
    for (const b of rack.querySelectorAll('.rwk-card')) watch.observe(b);
  }
  // still learning to read: which wishes a thing counts for, as little pictures
  function icons(id) {
    if (!small) return '';
    const p = pieceOf(id), others = worn(g.look).filter((x) => x.slot !== p.slot);
    return g.theme.wishes.filter((x) => counts(x, p, others)).map((x) => pic(x.icon)).join('');
  }

  // ------------------------------------------------------------ the doors
  function showTabs() {
    const left = shut().length;
    tabs.innerHTML = `${st.doors.map((d) => { const x = doorOf(d); return `<button class="rwk-tab${view !== 'doors' && st.aisle && x.aisles.some((a) => a.id === st.aisle) ? ' on' : ''}" data-door="${d}" aria-label="${x.name}">${pic(x.icon)}</button>`; }).join('')}${left ? `<button class="rwk-tab rwk-locked${st.keys ? ' key' : ''}${view === 'doors' ? ' on' : ''}" data-doors aria-label="${st.keys ? 'Open a door' : `${left} locked doors`}">${pic(st.keys ? '🔑' : '🔒')}<small>${st.keys && st.keys > 1 ? st.keys : left}</small></button>` : ''}`;
    tabs.querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  function showDoors(line = '') {
    view = 'doors';
    slot = '';
    watch?.disconnect();
    near.clear();
    const next = st.keys ? nextDoor(g.theme, st.doors) : null;
    body.className = 'rwk-view doors';
    body.innerHTML = `<h2>${esc(line || (st.keys ? RUNWAY.key : 'The closet'))}</h2><div class="rwk-doors">${DOORS.map((d, i) => { const n = behind(d).reduce((a, x) => a + things(x.id).length, 0), free = st.doors.includes(d.id); return `<button class="rwk-door${free ? ' free' : ''}${d.id === next ? ' next' : ''}" data-door="${d.id}" style="--c:${LEAF[d.id][0]};--d:${LEAF[d.id][1]};--i:${i}" aria-label="${d.name}, ${n} things${free ? '' : ', locked'}"><span class="rwk-frame"><i class="rwk-in">${pieceSVG(WINDOW[d.id], mine)}</i><span class="rwk-leaf"><i class="rwk-win">${pieceSVG(WINDOW[d.id], mine)}</i><i class="rwk-lock">${st.keys ? '' : pic('🔒')}</i><i class="rwk-knob"></i></span></span><b>${d.name}</b><small>${n}<span> things</span></small></button>`; }).join('')}</div>`;
    showTabs();
  }
  async function pickDoor(id, b) {
    const d = doorOf(id);
    if (!st.doors.includes(id)) {
      if (!st.keys) { const why = last ? RUNWAY.lockedLast : RUNWAY.locked; sfx.soft(); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); g.banner(why, 2200); g.say(why); return; }
      st.keys--;
      st.doors.push(id);
      b.classList.add('free', 'opening');
      sfx.win();
      g.say(d.ask);
      el.classList.add('busy');
      await g.w.sleep(850);
      el.classList.remove('busy');
      if (g.w.aborted) return;
    } else { sfx.tap(); g.say(d.ask); }
    showRack((behind(d).find((a) => a.id === st.last?.[id]) || behind(d)[0]).id);
    if (early && !hinted) { hinted = true; g.banner(RUNWAY.first, 2600); }
  }

  // ------------------------------------------------------------ one aisle
  function showRack(aisle, at = null) {
    const a = aisleOf(aisle), d = DOORS.find((x) => x.aisles.includes(a)), list = things(aisle), all_ = behind(d), next = all_[all_.indexOf(a) + 1];
    view = 'rack';
    slot = a.slot;
    st.aisle = aisle;
    (st.last ||= {})[d.id] = aisle;
    idOf = (b) => hung(b.dataset.s);
    body.className = 'rwk-view rack';
    body.innerHTML = `<div class="rwk-aisles">${all_.map((x) => `<button class="rwk-aisle${x === a ? ' on' : ''}" data-aisle="${x.id}">${esc(x.name)}</button>`).join('')}</div>
      <div class="rwk-rack">${list.map((s) => { const i = icons(hung(s)); return `<button class="rwk-card" data-s="${s}"><span class="rwk-pic"></span>${i ? `<small>${i}</small>` : ''}</button>`; }).join('')}${next ? `<button class="rwk-more" data-aisle="${next.id}">${esc(next.name)} <b>➜</b></button>` : ''}</div>
      <div class="rwk-thing"></div><div class="rwk-dyes"></div>`;
    const rack = q('.rwk-rack');
    watchRack(rack);
    showColors();
    refresh();
    showTabs();
    q('.rwk-aisle.on')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    if (at) q(`.rwk-card[data-s="${at}"]`)?.scrollIntoView({ block: 'center' });
    else rack.scrollTop = st.scroll[aisle] || 0;
    rack.addEventListener('scroll', () => { if (view === 'rack') st.scroll[aisle] = rack.scrollTop; }, { passive: true });
  }
  function tapThing(b) {
    const s = b.dataset.s, now = performance.now();
    if (tapped[0] === s && now - tapped[1] < 350) return; // (one tap that came as two)
    tapped = [s, now];
    const have = on();
    if (have?.shape === s) { const look = { ...g.look }; delete look[slot]; sfx.soft(); wearLook(look, ''); } else {
      const id = hung(s);
      delete st.trims[id];
      sfx.pop();
      const good = wearLook(put(g.look, id));
      g.say([...pieceOf(id).say, good]);
    }
    refresh();
    if (view === 'rack') repaint();
  }

  // ------------------------------------------------------------ what she has on in this place: its name, and what can be changed
  function refresh() {
    const p = on(), bar = q('.rwk-thing'), can = p ? changesNow(p.id).filter((x) => x !== 'fam') : [];
    if (view === 'change' && !(p?.shape === of && can.includes(what))) { showRack(st.aisle); return; } // (after an undo: another thing, or the same without its pattern)
    if (view === 'rack') for (const b of el.querySelectorAll('.rwk-card')) b.classList.toggle('on', b.dataset.s === p?.shape), b.setAttribute('aria-label', pieceOf(hung(b.dataset.s)).name);
    if (view === 'change') for (const b of el.querySelectorAll('.rwk-card')) b.classList.toggle('on', b.dataset.k === (p?.[what] || ''));
    if (!bar) return;
    const more = p ? extras(p) : '';
    bar.classList.toggle('none', !p);
    bar.innerHTML = p ? `<p><b>${esc(p.name)}</b>${more ? `<small>${esc(more)}</small>` : ''}</p>${can.map((x) => `<button class="rwk-change${view === 'change' && what === x ? ' on' : ''}" data-what="${x}" aria-label="${label(x, p)}"><i>${sign(x, p)}</i><span>${label(x, p)}</span></button>`).join('')}<button class="rwk-off" aria-label="Take it off"><i>✕</i><span>Take off</span></button>`
      : `<p>${esc(DOORS.find((x) => x.aisles.some((a) => a.id === st.aisle)).ask)}</p>`;
  }
  const label = (x, p) => (x === 'style' && p.slot === 'hair' ? 'Bangs' : CHANGES[x]);
  function sign(x, p) {
    const c = p.fam === 'natural' ? modelOf(g.rw.model).hair : FAM[p.fam], t = FAM[p.trim]?.m || c.l;
    if (x === 'trim') return `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="16" cy="16" r="11.5" fill="${c.m}" stroke="#2b2d42" stroke-width="3"/><circle cx="26" cy="26" r="9.5" fill="${t}" stroke="#2b2d42" stroke-width="3"/></svg>`;
    if (x === 'pattern') return `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="4" y="4" width="32" height="32" rx="7" fill="${c.m}" stroke="#2b2d42" stroke-width="3"/>${[[13, 13], [27, 13], [20, 20], [13, 27], [27, 27]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3" fill="${c.k === 'white' || p.fam === 'white' ? c.d : '#fff'}"/>`).join('')}</svg>`;
    return p.slot === 'hair' ? `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="22" r="14" fill="#ffe1cb" stroke="#2b2d42" stroke-width="3"/><path d="M6 21 C5 7 35 7 34 21 C31 17 29 15 27 18 C25 14 22 14 20 18 C18 14 15 14 13 18 C11 15 9 17 6 21 Z" fill="${c.m}" stroke="#2b2d42" stroke-width="2.6" stroke-linejoin="round"/></svg>`
      : `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M12 32 V17 L5 21 L3 13 C9 6 14 6 16 6 C17 11 23 11 24 6 C26 6 31 6 37 13 L35 21 L28 17 V32 Z" fill="${c.m}" stroke="#2b2d42" stroke-width="3" stroke-linejoin="round"/></svg>`;
  }
  function showColors() {
    const row = q('.rwk-dyes'), some = things(st.aisle).some((s) => !SHAPES[s].only), k = dyed(slot), list = slot === 'hair' ? HAIR_COLORS : COLORS;
    row.classList.toggle('hidden', !some);
    row.innerHTML = !some ? '' : `<button class="rwk-dye own${st.dye[k] ? '' : ' on'}" data-c="" aria-label="Its own colors">↺</button>${list.filter((c) => c !== 'natural').map((c) => `<button class="rwk-dye${st.dye[k] === c ? ' on' : ''}" data-c="${c}" aria-label="${FAM[c].word}" style="--m:${c === 'rainbow' ? 'conic-gradient(#ff8a9a, #ffc46b, #fff08a, #9be8a8, #8cc8ff, #c9a6ff, #ff8a9a)' : FAM[c].m}"></button>`).join('')}`;
    row.scrollLeft = st.dyeAt || 0;
    row.addEventListener('scroll', () => { st.dyeAt = row.scrollLeft; }, { passive: true });
  }
  // a color: the whole rack comes in it, and so does what she has on here
  function pickColor(c) {
    const p = on();
    st.dye[dyed(slot)] = c || null;
    for (const b of el.querySelectorAll('.rwk-dye')) b.classList.toggle('on', b.dataset.c === c);
    sfx.pop();
    const good = p && !p.only ? wearChanged({ fam: c || pieceOf(natural(p.shape)).fam }) : '';
    if (c || good) g.say([c && FAM[c].word, good]);
    refresh();
    repaint();
    if (small && view === 'rack') for (const b of el.querySelectorAll('.rwk-card')) { const i = icons(hung(b.dataset.s)); let s = b.querySelector('small'); if (!s && i) b.append(s = document.createElement('small')); if (s) { s.innerHTML = i; s.hidden = !i; } }
  }

  // ------------------------------------------------------------ what she has on, in every pattern, second color or with all kinds of sleeves
  function showChange(x) {
    const p = on();
    view = 'change';
    what = x;
    of = p.shape;
    const some = patternsOf(p.shape); // (v49: on a small thing not all of them, but always the one that is on it now)
    const list = x === 'pattern' ? { '': 'Plain', ...Object.fromEntries([...some, ...(!p.pattern || some.includes(p.pattern) ? [] : [p.pattern])].map((k) => [k, PATTERNS[k].name])) } : x === 'trim' ? { '': 'Its own', ...Object.fromEntries(COLORS.map((c) => [c, FAM[c].word])) } : { '': 'Its own', ...styles(slot) };
    idOf = (b) => changed({ [what]: b.dataset.k });
    body.className = 'rwk-view rack change';
    body.innerHTML = `<div class="rwk-aisles"><button class="rwk-aisle rwk-back">‹ Back</button><h3>${label(x, p)}</h3></div>
      <div class="rwk-rack">${Object.entries(list).map(([k, name]) => `<button class="rwk-card" data-k="${k}" aria-label="${esc(name)}"><span class="rwk-pic"></span></button>`).join('')}</div><div class="rwk-thing"></div><div class="rwk-dyes"></div>`;
    watchRack(q('.rwk-rack'));
    showColors();
    refresh();
    q('.rwk-card.on')?.scrollIntoView({ block: 'center' });
  }
  function tapChange(b) {
    const k = b.dataset.k;
    sfx.pop();
    const good = wearChanged({ [what]: k });
    if (k || good) g.say([k && lower(b.getAttribute('aria-label')), good]);
    refresh();
  }

  // ------------------------------------------------------------ in and out
  // a tap on something the model has on finds it on its rack; beside it, too, when there is nothing of hers right under the finger (v51)
  function wornAt(x, y) {
    const t = document.elementFromPoint(x, y), s = g.model.contains(t) && t.closest('[data-s]')?.dataset.s, p = SLOT_IDS.includes(s) && g.look[s] ? pieceOf(g.look[s]) : null;
    return p?.aisle && AISLES[p.aisle].includes(p.shape) && st.doors.includes(DOORS.find((d) => d.aisles.some((a) => a.id === p.aisle)).id) ? p : null;
  }
  const find = (e) => {
    if (el.classList.contains('busy')) return;
    let p = null;
    for (const [x, y] of NEAR) if ((p = wornAt(e.clientX + x, e.clientY + y))) break;
    if (!p) return;
    e.stopImmediatePropagation();
    sfx.tap();
    showRack(p.aisle, p.shape);
  };
  g.model.addEventListener('click', find, true);
  back.addEventListener('click', () => {
    if (!st.past.length || el.classList.contains('busy')) return;
    sfx.soft();
    drawModel(st.past.pop(), 'tryon');
    refresh();
    repaint();
  });
  back.disabled = !st.past.length;

  if (all) { showRack(st.aisle && things(st.aisle).length ? st.aisle : behind(DOORS[0])[0].id); g.banner(RUNWAY.touches, 2800); g.say(RUNWAY.touches); }
  else if (st.keys && shut().length) { const line = last ? RUNWAY.tried : st.keys > 1 ? RUNWAY.keys : RUNWAY.key; showDoors(line); g.say(line); }
  else { st.keys = 0; showRack(st.aisle || behind(DOORS[0])[0].id); g.banner(RUNWAY.allOpen, 2600); g.say(RUNWAY.allOpen); }
  sfx.whoosh();

  const end = await g.w.until((done) => el.addEventListener('click', (e) => {
    if (el.classList.contains('busy')) return;
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.matches('.rwk-done')) {
      if (st.keys && shut().length && view !== 'doors') { sfx.tap(); showDoors(RUNWAY.another); g.say(RUNWAY.another); return; } // (a key is left)
      sfx.tap(); done(true);
    } else if (b.matches('.rwk-door, .rwk-tab[data-door]')) pickDoor(b.dataset.door, b);
    else if (b.dataset.doors !== undefined) { sfx.tap(); showDoors(); }
    else if (b.dataset.aisle) { sfx.tap(); showRack(b.dataset.aisle); if (b.matches('.rwk-more')) q('.rwk-rack').scrollTop = 0; }
    else if (b.dataset.s) tapThing(b);
    else if (b.dataset.k !== undefined) tapChange(b);
    else if (b.dataset.c !== undefined) pickColor(b.dataset.c);
    else if (b.dataset.what) { sfx.tap(); if (view === 'change' && what === b.dataset.what) showRack(st.aisle); else showChange(b.dataset.what); }
    else if (b.matches('.rwk-back')) { sfx.tap(); showRack(st.aisle); }
    else if (b.matches('.rwk-off')) { const look = { ...g.look }; delete look[slot]; sfx.soft(); wearLook(look, ''); if (view === 'change') showRack(st.aisle); else { refresh(); repaint(); } }
  }));
  watch?.disconnect();
  g.model.removeEventListener('click', find, true);
  back.remove();
  el.remove();
  g.ward = null;
  g.playEl.classList.remove('rw-dressing', 'rw-shopping');
  if (!g.cover_) g.playEl.classList.remove('cover-open');
  return end;
}
