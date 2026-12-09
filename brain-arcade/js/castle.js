// The Monster Castle's hall: the grown-up monsters wander about; tap one and it jumps and says hello,
// and one with a new surprise (✨) says what it got, once. Monster Munch's 🏰 and My World (world.js)
// both show it.
import { favourites, extraLine } from './monster-pet.js';
import { monsterSVG } from './monster-art.js';
import { store } from './store.js';
import { speak } from './speech.js';
import { sfx } from './sfx.js';
import { esc } from './ui.js';

// The monsters out walking: up to max of the family (pet.family), the ones with a new surprise first,
// then the newest. shown: the monsters, in the order of the buttons' data-i. The hall has them, and
// so does My World's meadow (world.js).
export function castleWalkers(fam, max = 12) {
  const fresh = fam.filter((f) => f.newEx);
  const shown = [...fresh.slice(-max), ...fam.filter((f) => !f.newEx).slice(-(max - Math.min(max, fresh.length)))].slice(0, max);
  const walkers = shown.map((f, i) => {
    const fav = favourites(f)[0];
    return `<button class="mwalker${f.newEx ? ' fresh' : ''}" data-i="${i}" style="--x:${8 + ((i * 37) % 76)}%;--y:${i % 2 ? 6 : 26}%;--dur:${9 + ((i * 7) % 8)}s;--del:-${(i * 1.7) % 6}s"><span class="mw-say">${esc(f.name || '')} ${fav ? fav.emoji : ''}</span>${monsterSVG(f, { cls: 'mini', big: true })}</button>`;
  }).join('');
  return { shown, fresh: fresh.length, html: walkers };
}
// The hall, with up to max of them (Monster Munch's 🏰).
export function castleHall(fam, max = 12) {
  const w = castleWalkers(fam, max), more = fam.length - w.shown.length;
  return {
    shown: w.shown,
    rare: fam.filter((f) => f.trait).length,
    html: `<div class="mhall"><div class="mh-wall">🏰</div>${w.html}</div>${more > 0 ? `<p class="mp-note">and ${more} more in the towers</p>` : ''}<p class="mh-news" aria-live="polite">${w.fresh ? '✨ Tap a sparkly monster to see what’s new!' : ''}</p>`,
  };
}

// The hall comes alive (the user asked on 2026-12-08 for the monsters to move around, interact with
// each other, and be moved and tapped: "not a ton of functionality so they aren't distracted but a
// little"). Each monster strolls to a spot on the floor, rests, and strolls on. Two that meet now and
// then stop and greet (a heart, a wave, a song or a high five floats up between them, and they hop).
// A finger can pick one up and set it down anywhere on the floor; set down next to another, they
// greet. A tap still makes it jump and say hello (the callers bind castleTap to clicks; a drag's
// click is swallowed). With reduced motion they stand still, but can still be moved. It stops by
// itself once the hall has left the page.
const GREETS = ['💕', '👋', '🎵', '✋', '😄', '⭐'];
const FLOOR = [0.03, 0.3]; // where their feet can be: up from the hall's bottom, as a part of its height
const rand = (a, b) => a + Math.random() * (b - a);
export function castleLife(hall) {
  const els = hall ? [...hall.querySelectorAll('.mwalker')] : [];
  if (!els.length) return null;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  hall.classList.add('live');
  let W = hall.clientWidth, H = hall.clientHeight, half = els.map((el) => el.offsetWidth / 2);
  const ro = new ResizeObserver(() => { W = hall.clientWidth; H = hall.clientHeight; half = els.map((el) => el.offsetWidth / 2); });
  ro.observe(hall);
  const xMin = (i) => Math.min(0.5, (half[i] + 4) / Math.max(1, W)), xOf = (i, x) => Math.min(1 - xMin(i), Math.max(xMin(i), x));
  const now = performance.now();
  const ms = els.map((el, i) => ({ el, i, x: xOf(i, 0.12 + ((i * 37) % 76) / 100), y: i % 2 ? 0.06 : 0.26, tx: 0, ty: 0, mode: 'rest', until: now + rand(300, 2600), cool: now + rand(2000, 6000), speed: rand(0.05, 0.08) }));
  let greets = 0;
  const pop = (el, cls, ms2) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms2); };
  function greet(a, b, t) {
    greets++;
    for (const m of [a, b]) { m.mode = 'greet'; m.until = t + 1700; m.cool = t + rand(9000, 15000); m.away = Math.sign(m.x - (m === a ? b : a).x) || 1; pop(m.el, 'greet', 1100); }
    const s = document.createElement('span');
    s.className = 'mh-greet';
    s.textContent = GREETS[Math.floor(Math.random() * GREETS.length)];
    s.style.left = `${((a.x + b.x) / 2) * 100}%`;
    s.style.bottom = `${Math.round(Math.max(...[a, b].map((m) => m.y * H + m.el.offsetHeight * (1 - m.y * 0.55) * 0.78)))}px`; // just over the taller one's head
    hall.appendChild(s);
    setTimeout(() => s.remove(), 1700);
  }
  function walkOn(m, t) {
    if (still) { m.mode = 'rest'; m.until = t + 1e9; return; }
    const dir = m.away || (Math.random() < 0.5 ? -1 : 1);
    m.away = 0;
    m.tx = xOf(m.i, m.x + dir * rand(0.15, 0.45));
    if (Math.abs(m.tx - m.x) < 0.05) m.tx = xOf(m.i, m.x - dir * rand(0.15, 0.4));
    m.ty = rand(FLOOR[0], FLOOR[1]);
    m.mode = 'walk';
  }
  const place = (m) => {
    const s = (1 - m.y * 0.55) * (m.mode === 'held' ? 1.12 : 1);
    m.el.style.transform = `translate(${Math.round(m.x * W - half[m.i])}px, ${Math.round(-m.y * H)}px) scale(${s.toFixed(3)})`;
    m.el.style.zIndex = m.mode === 'held' ? 200 : 100 - Math.round(m.y * 100);
  };
  // a finger picks one up (past a small move: less is a tap) and sets it down. Each finger its own
  // monster (two children, or two hands, can each carry one).
  const drags = new Map();
  let dragEnd = 0;
  const onDown = (e) => {
    const el = e.target.closest('.mwalker');
    const m = el && ms.find((x) => x.el === el);
    if (!m || m.mode === 'held' || [...drags.values()].some((d) => d.m === m) || (e.pointerType === 'mouse' && e.button !== 0)) return;
    drags.set(e.pointerId, { m, x0: e.clientX, y0: e.clientY, moved: false });
    try { el.setPointerCapture(e.pointerId); } catch { /* fine */ } // its moves and its lift come here, wherever the finger goes
  };
  const onMove = (e) => {
    const drag = drags.get(e.pointerId);
    if (!drag) return;
    const { m } = drag;
    if (!drag.moved) {
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 8) return;
      drag.moved = true;
      m.mode = 'held';
      m.el.classList.add('held');
      sfx.tap();
    }
    const r = hall.getBoundingClientRect();
    m.x = xOf(m.i, (e.clientX - r.left) / W);
    m.y = Math.min(FLOOR[1] + 0.08, Math.max(FLOOR[0], (r.bottom - e.clientY - m.el.offsetHeight * 0.45) / H)); // held by its middle
  };
  const onUp = (e) => {
    const drag = drags.get(e.pointerId);
    if (!drag) return;
    const { m, moved } = drag;
    drags.delete(e.pointerId);
    if (!moved) return; // a tap: the callers' click does the rest
    dragEnd = performance.now();
    m.y = Math.min(FLOOR[1], m.y);
    m.mode = 'land';
    m.until = dragEnd + 1200;
    m.el.classList.remove('held');
    pop(m.el, 'land', 450);
    sfx.bump();
    const near = ms.filter((o) => o !== m && o.mode !== 'held' && Math.abs(o.x - m.x) < 0.17 && Math.abs(o.y - m.y) < 0.14).sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0];
    if (near) setTimeout(() => { if (m.mode === 'land' && hall.isConnected) { greet(m, near, performance.now()); sfx.giggle(); } }, 380);
  };
  const onClick = (e) => { if (performance.now() - dragEnd < 500 && e.target.closest('.mwalker')) { e.stopPropagation(); e.preventDefault(); } };
  hall.addEventListener('pointerdown', onDown);
  hall.addEventListener('pointermove', onMove);
  hall.addEventListener('pointerup', onUp);
  hall.addEventListener('pointercancel', onUp);
  hall.addEventListener('click', onClick, true);
  let last = performance.now();
  const loop = (t) => {
    if (!hall.isConnected) { ro.disconnect(); return; }
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    for (const m of ms) {
      if (m.mode === 'held') { place(m); continue; }
      if (m.mode !== 'walk' && t >= m.until) walkOn(m, t);
      if (m.mode === 'walk') {
        const dx = m.tx - m.x, step = m.speed * dt;
        m.x += Math.sign(dx) * Math.min(Math.abs(dx), step);
        m.y += (m.ty - m.y) * Math.min(1, dt * 0.8);
        if (Math.abs(m.tx - m.x) < 0.002) { m.mode = 'rest'; m.until = t + rand(1200, 3800); }
      }
      place(m);
    }
    if (!still) { // two walking past each other, now and then, stop to say hello
      for (const a of ms) for (const b of ms) {
        if (a.i >= b.i || a.mode !== 'walk' || b.mode !== 'walk' || t < a.cool || t < b.cool) continue;
        if (Math.abs(a.x - b.x) > 0.12 || Math.abs(a.y - b.y) > 0.12) continue;
        if (Math.random() < 0.55) greet(a, b, t);
        else { a.cool = t + 5000; b.cool = t + 5000; }
      }
    }
    requestAnimationFrame(loop);
  };
  ms.forEach(place);
  requestAnimationFrame(loop);
  const api = { state: () => ms.map((m) => ({ x: +m.x.toFixed(3), y: +m.y.toFixed(3), mode: m.mode })), greets: () => greets };
  if (window.__BA_TEST) window.__BA_TEST.castle = api;
  return api;
}

// A tap on a monster in the hall: b, its button; f, the monster (castleHall's shown[b.dataset.i]);
// news, the line under the hall (or a function given the line: My World shows it for a moment).
// It hops, and its name shows for a moment. Each class comes off again: left on, 'jump' kept the monster
// from bobbing, and replayed the hop after it was carried or had said hello (castleLife's classes).
const tapTimers = new WeakMap();
export function castleTap(b, f, news) {
  sfx.giggle();
  b.classList.remove('jump');
  void b.offsetWidth;
  b.classList.add('jump', 'says');
  const t = tapTimers.get(b) || {};
  clearTimeout(t.jump); clearTimeout(t.says);
  tapTimers.set(b, { jump: setTimeout(() => b.classList.remove('jump'), 650), says: setTimeout(() => b.classList.remove('says'), 2600) });
  if (!f?.newEx) return;
  const line = extraLine(f.newEx); // what it got, said once
  delete f.newEx;
  store.saveSoon();
  b.classList.remove('fresh');
  const said = `✨ ${f.name ? line.replace(/^Your monster/, f.name) : line}`;
  if (typeof news === 'function') news(said);
  else if (news) news.textContent = said;
  speak(line);
}
