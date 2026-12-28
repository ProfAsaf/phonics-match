// Rocket Ride: a trip across a star map (space.js has the rules, space-art.js the drawings). The
// answers are fuel orbs; a right one (on the first try) flies into the rocket, and then the child
// steers it for a few seconds (drag anywhere), catching crystals and dodging rocks. (v55) A flight has
// the whole screen, and every place its own kinds of flights: bands of ice near Saturn, candy raining
// down at Candy Planet (flights.js lays them out and flies them, flight-art.js draws them). Enough fuel
// reaches the next stop, where an alien friend says hello and tells a true fact (pretend planets say so),
// and joins the child's map (🗺️). The crystals buy rocket parts in the garage (🔧). The trip is saved
// between rounds. During a level check every answer is fuel.
import { sfx } from './sfx.js';
import { speak } from './speech.js';
import { burst, centerIn, fitLabels, optionInner, esc } from './ui.js';
import { Skin, Waits, COLORS, tapThrough } from './skin.js';
import { store } from './store.js';
import { isOpen } from './milestones.js';
import { STOPS, PRETEND, DEEP, loadTrip, target, from, addFuel, pilotAfter, flightPlan, FLIGHT_SECS, PARTS, PART_KINDS, wallet, owns, usePart, canBuy } from './space.js';
import { Flight, BONUS, FLIGHTS, nextFlight } from './flights.js';
import { FlightArt, warmUp } from './flight-art.js';
import { rocketSVG, partSVG, planetSVG, alienSVG, groundOf, hasCraters } from './space-art.js';
import { spaceBackArt, spaceFrontArt } from './art.js';
import { pic } from './pictures.js';
import { ROCKET, flightLine } from './lines.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class RocketGame extends Skin {
  maxWord = 6;
  firstTry = 'fills your rocket with fuel';
  constructor(stage, opts) {
    super(stage, opts);
    this.turnEveryAnswer = true; // play.js: during a level check every answer is fuel
    this.w = new Waits();
    this.phase = 'start';
    this.coverOpen = null;
    this.playEl = opts.playEl;
    this.flying = false;
  }
  get small() { return (this.player?.grade ?? 1) < 0; }
  say(text, always = false) { if (always || (this.player?.grade ?? 1) < 1 || this.player?.settings?.readAloud === 'always') speak(text); }

  async start() {
    this.trip = loadTrip(this.player);
    this.trip.deepOpen = isOpen(this.player, 'space-deep'); // the deep-space map opens with learning (milestones.js)
    this.stage.innerHTML = `<div class="scene space rtrip">${spaceBackArt()}<div class="stars s1"></div><div class="stars s2"></div>${spaceFrontArt()}
      <div class="rdest"></div>
      <div class="rbar"><span class="rb-from"></span><span class="rb-pips"></span><span class="rb-to"></span></div>
      <canvas class="rfly"></canvas>
      <div class="rship">${rocketSVG(this.trip.parts)}</div>
      <div class="layer"></div>
      <div class="rdust" aria-label="Crystals to spend">${pic('💎')}<span>0</span></div>
      <button class="mbtn rmap" aria-label="Space map">🗺️</button>
      <button class="mbtn rgarage${canBuy(this.trip) ? ' has-new' : ''}" aria-label="Rocket garage">🔧</button>
      <div class="rhint hidden">‹ 👆 › Drag to steer!</div>
      <div class="mbanner hidden"></div><div class="fx"></div></div>`;
    const q = (s) => this.stage.querySelector(s);
    this.scene = q('.scene');
    this.layer = q('.layer');
    this.dest = q('.rdest');
    this.ship = q('.rship');
    this.canvas = q('.rfly');
    this.g = this.canvas.getContext('2d');
    this.fx = q('.fx');
    this.bannerEl = q('.mbanner');
    this.hint = q('.rhint');
    this.dustEl = q('.rdust span');
    q('.rmap').addEventListener('click', () => this.map());
    q('.rgarage').addEventListener('click', () => this.garage());
    this.bindSteering();
    this.drawTrip();
    this.resize();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.scene);
    this.showWallet();
    if (window.__BA_TEST) window.__BA_TEST.rocket = { phase: () => this.phase, flying: () => this.flying, trip: () => JSON.parse(JSON.stringify(this.trip)), objects: () => this.objectsOnScreen(), ship: () => this.shipBox(), kind: () => this.flight?.kind };
    if (!this.trip.flights && !this.trip.friends.length) await this.intro();
    else { const s = target(this.trip); this.banner(`Next stop: ${s.short || s.name}! ${s.dist - this.trip.fuel} more fuel.`, 2600); }
    if (!this.w.aborted) this.phase = 'play';
  }
  resize() {
    const r = this.scene.getBoundingClientRect(), same = r.width === this.W && r.height === this.H;
    this.W = r.width; this.H = r.height;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.scene.style.setProperty('--m', Math.round(Math.min(r.width, r.height)) + 'px');
    if (!same) { this.canvas.width = Math.max(1, Math.round(r.width * this.dpr)); this.canvas.height = Math.max(1, Math.round(r.height * this.dpr)); }
    if (this.flight) { if (!same) { this.aimX *= this.W / this.flight.W; this.flight.resize(this.W, this.H, this.shipSize()); this.counterAt(); } }
    else if (!this.flying && this.phase !== 'arrive') { this.park(); this.placeOrbs(); }
  }
  // The rocket is placed by script (its centre at x, y in the scene; lean: degrees); glide animates the move.
  shipAt(x, y, glide = false, lean = 0) {
    this.ship.classList.toggle('glide', glide);
    this.ship.style.transform = `translate(${(x - this.ship.offsetWidth / 2).toFixed(1)}px, ${(y - this.ship.offsetHeight / 2).toFixed(1)}px) rotate(${lean.toFixed(1)}deg)`;
  }
  // in a flight it is as big as the whole screen allows, and flies low down on it
  shipSize() {
    const h = clamp(this.H * 0.17, 84, 190), k = h / (this.ship.offsetHeight || 100);
    this.ship.style.setProperty('--k', k.toFixed(3));
    return { w: this.ship.offsetWidth * k, y: Math.min(this.H * 0.8, this.H - h * 0.62) };
  }
  // waiting at the bottom left; on a phone the trip bar reaches under it, so it waits just above the bar
  park(glide = false) {
    const w = this.ship.offsetWidth, x = Math.max(w * 0.7, this.W * 0.11), bar = this.scene.querySelector('.rbar');
    let y = this.H * 0.8;
    if (bar?.offsetWidth && x + w / 2 > bar.offsetLeft && x - w / 2 < bar.offsetLeft + bar.offsetWidth) y = Math.min(y, bar.offsetTop - this.ship.offsetHeight / 2 - 4);
    this.shipAt(x, y, glide);
  }

  // ------------------------------------------------------------ the trip so far
  // the colors of the way to a stop, and of the ground the rocket waits on
  setPlace(to, last) {
    const set = (k, v) => this.playEl?.style.setProperty(k, v), [a, b, c, d] = (FLIGHTS[to.id] || FLIGHTS.moon).sky, [light, dark] = groundOf(last?.id);
    set('--sk1', a); set('--sk2', b); set('--cl1', c); set('--cl2', d); set('--gd1', light); set('--gd2', dark);
    this.scene.classList.toggle('no-craters', !hasCraters(last?.id));
  }
  showWallet() { this.shown = wallet(this.trip); this.dustEl.textContent = this.shown; }
  drawTrip() {
    const t = this.trip, s = target(t), f = from(t);
    this.setPlace(s, f);
    const pips = Array.from({ length: s.dist }, (_, i) => `<i class="${i < t.fuel ? 'on' : ''}"></i>`).join('');
    this.stage.querySelector('.rb-from').innerHTML = f ? planetSVG(f.id, { cls: 'mini' }) : '<span class="rb-earth">🌍</span>';
    this.stage.querySelector('.rb-pips').innerHTML = pips;
    this.stage.querySelector('.rb-to').innerHTML = `${planetSVG(s.id, { cls: 'mini' })}<b>${esc(s.short || s.name)}</b>`;
    if (this.dest.dataset.id !== s.id) { this.dest.innerHTML = planetSVG(s.id); this.dest.dataset.id = s.id; }
    this.dest.style.setProperty('--near', (t.fuel / s.dist).toFixed(3)); // the planet grows as the rocket gets close
  }
  banner(text, ms = 2200) {
    const b = this.bannerEl;
    b.textContent = text;
    b.classList.remove('hidden');
    clearTimeout(this.bannerT);
    this.bannerT = setTimeout(() => b.classList.add('hidden'), ms);
  }
  cover(html) {
    const el = document.createElement('div');
    el.className = 'cover rcover';
    el.innerHTML = html;
    this.scene.appendChild(el);
    this.coverOpen = el;
    this.playEl?.classList.add('cover-open'); // the question card steps aside so the panel has room (phones)
    return el;
  }
  closeCover(el) { el.remove(); if (this.coverOpen === el) { this.coverOpen = null; this.playEl?.classList.remove('cover-open'); } }
  tapIn(el, sel) {
    return this.w.until((done) => el.addEventListener('click', (e) => { const b = e.target.closest(sel); if (b && !b.disabled) { sfx.tap(); done(b); } }));
  }
  // a new question: it gets its card back, and the scene its place beside it
  ask() {
    if (!this.playEl?.classList.contains('r-fly')) return;
    this.playEl.classList.remove('r-fly');
    this.playEl.classList.add('r-land');
    setTimeout(() => this.playEl?.classList.remove('r-land'), 400);
    this.resize();
  }
  async intro() {
    this.phase = 'intro';
    const s = target(this.trip);
    const c = this.cover(`<div class="cpanel rpanel"><div class="rp-art">${planetSVG(s.id)}<div class="rp-ship">${rocketSVG(this.trip.parts)}</div></div><h2>Let's fly to ${esc(s.name)}!</h2>
      <p>Every answer gives your rocket fuel. Then you steer it! Catch the crystals 💎, and don't hit the rocks.</p><button class="btn primary big r-ok">Blast off! 🚀</button></div>`);
    this.say(ROCKET.intro(s.name));
    await tapThrough(this.w, c, '.r-ok');
    this.closeCover(c);
  }

  // ------------------------------------------------------------ answers: fuel orbs
  show(item) {
    this.clear();
    this.bannerEl.classList.add('hidden');
    item.options.forEach((o, i) => {
      const s = document.createElement('button');
      s.className = o.emoji && o.label ? 'orb capt' : 'orb'; // capt: a picture with its words (long listening stories)
      s.style.setProperty('--c', COLORS[(i + this.round) % COLORS.length]);
      s.style.setProperty('--d', i * 0.1 + 's');
      s.innerHTML = `<span class="orb-in">${optionInner(o)}</span>`;
      this.bind(s, i);
      this.layer.appendChild(s);
      this.els.push(s);
    });
    this.round++;
    this.placeOrbs();
  }
  // The orbs sit in two rows (two answers: one high, one low) between the crystal counter at the top and
  // the trip bar with its 🔧 and 🗺️ buttons at the bottom; the planet ahead only peeks in behind them.
  // On a short phone screen (a story above) they shrink a little rather than reach the bar or a
  // button. Placed again when the screen changes size.
  placeOrbs() {
    const els = this.els.filter((e) => !e.classList.contains('deco') && !e.classList.contains('collected'));
    const n = els.length;
    if (!n || !this.H) return;
    const sc = this.scene.getBoundingClientRect();
    const edge = (sel, side) => { const r = this.scene.querySelector(sel)?.getBoundingClientRect(); return r?.height ? r[side] - sc.top : null; };
    const lows = ['.rbar', '.rmap', '.rgarage'].map((s) => edge(s, 'top')).filter((v) => v != null);
    const top = (edge('.rdust', 'bottom') ?? 0) + 16, bottom = Math.min(this.H, ...lows) - 8; // + 16: a gap, and the orbs bob up 10 px
    const room = Math.max(0, bottom - top), two = n > 2, gap = 8;
    const sz = Math.max(60, Math.min(this.size(n) * 0.92, two ? (room - gap) / 2 : room));
    const spare = Math.max(0, room - (two ? 2 * sz + gap : sz));
    const hi = top + sz / 2, lo = bottom - sz / 2;
    const slots = !two ? [[44, hi + spare * 0.3], [78, hi + spare * 0.7]] // [x as a share of the width, y]
      : n === 3 ? [[38, hi + spare * 0.22], [78, hi + spare * 0.32], [60, lo - spare * 0.3]]
        : [[38, hi + spare * 0.22], [78, hi + spare * 0.22], [40, lo - spare * 0.3], [80, lo - spare * 0.3]];
    const ow = Math.round(sz) + 'px', grew = this.layer.style.getPropertyValue('--ow') !== ow;
    this.layer.style.setProperty('--ow', ow);
    els.forEach((s, i) => { const [x, y] = slots[Math.min(i, slots.length - 1)]; s.style.left = x + '%'; s.style.top = Math.round(y) + 'px'; });
    if (grew) fitLabels(this.stage);
  }
  async fuelUp(el, secs = FLIGHT_SECS) {
    if (this.w.aborted || !el) return;
    this.busy = true;
    const r = this.ship.getBoundingClientRect(), e = el.getBoundingClientRect();
    el.style.setProperty('--tx', r.left + r.width / 2 - (e.left + e.width / 2) + 'px');
    el.style.setProperty('--ty', r.top + r.height / 2 - (e.top + e.height / 2) + 'px');
    el.classList.add('collected');
    this.els.forEach((x) => { if (x !== el) x.classList.add('fade'); });
    await this.w.sleep(380);
    this.clear();
    sfx.star();
    await this.fly(secs);
    if (this.w.aborted) return;
    const res = addFuel(this.trip);
    store.saveSoon();
    if (res.arrived) { // keep showing the stop just reached (with a full fuel line) until the hello is over
      this.stage.querySelectorAll('.rb-pips i').forEach((i) => i.classList.add('on'));
      this.dest.style.setProperty('--near', '1');
      await this.arrive(res.arrived, res.friend);
    } else this.drawTrip();
    this.busy = false;
  }
  markRight(i) { return this.fuelUp(this.els[i]); }
  neutral(i) { return this.fuelUp(this.els[i]); }
  // While the child types or picks a card below, the rocket waits above the answers with its engine
  // ticking over, and each key charges the next light on the fuel line a little (never all the way:
  // only a right answer fills it).
  thinking(on) {
    this.ship.classList.toggle('idle', !!on);
    if (!on) this.charge(0);
  }
  typing(n) {
    this.charge(n);
    this.ship.classList.remove('rev');
    void this.ship.offsetWidth;
    this.ship.classList.add('rev');
  }
  charge(n) {
    const pip = this.stage.querySelectorAll('.rb-pips i')[this.trip?.fuel ?? 0];
    this.stage.querySelectorAll('.rb-pips i.charging').forEach((x) => { if (x !== pip || !n) x.classList.remove('charging'); });
    if (!pip || !n) return;
    pip.style.setProperty('--fill', Math.min(0.8, 0.2 + n * 0.2).toFixed(2));
    pip.classList.add('charging');
  }
  // Playing together, the team goal reached (play.js, v34): extra fuel for the family rocket, and a flight.
  async teamGoal() {
    if (this.w.aborted) return;
    this.banner('🎯 Team goal! Extra fuel for the family rocket!', 2600);
    await this.reward();
  }
  async reward() {
    if (this.w.aborted) return;
    this.clear();
    const s = document.createElement('div');
    s.className = 'orb deco';
    s.style.setProperty('--c', COLORS[Math.floor(Math.random() * COLORS.length)]);
    s.style.left = '58%'; s.style.top = '40%';
    s.innerHTML = '<span class="orb-in"><span class="o-emoji">⛽</span></span>';
    this.layer.appendChild(s);
    this.els = [s];
    await this.w.sleep(450);
    await this.fuelUp(s);
  }

  // ------------------------------------------------------------ a flight: steer for a few seconds
  bindSteering() {
    const set = (e) => { const r = this.canvas.getBoundingClientRect(); this.aimX = e.clientX - r.left; this.steered = true; };
    this.canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); try { this.canvas.setPointerCapture(e.pointerId); } catch { /* fine */ } this.down = true; set(e); });
    this.canvas.addEventListener('pointermove', (e) => { if (this.down || e.pointerType === 'mouse') set(e); });
    const up = () => { this.down = false; };
    this.canvas.addEventListener('pointerup', up);
    this.canvas.addEventListener('pointercancel', up);
  }
  shipBox() { const r = this.ship.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }
  objectsOnScreen() {
    const r = this.canvas.getBoundingClientRect(), f = this.flight;
    if (!f) return [];
    const see = (kind) => (o) => ({ kind, x: r.left + f.xOf(o), y: r.top + f.yOf(o), r: o.r || f.r, gap: o.gap });
    return [...f.gems.filter((o) => !o.gone).map(see('crystal')), ...f.rocks.filter((o) => !o.gone).map(see('rock')), ...f.bands.map(see('band')), ...(f.extra && !f.extra.gone ? [see('magnet')(f.extra)] : [])].filter((o) => o.y > r.top && o.y < r.bottom);
  }
  counterAt() {
    const a = this.scene.getBoundingClientRect(), b = this.dustEl.parentElement.getBoundingClientRect();
    this.counter = Object.assign(this.counter || {}, { x: b.left - a.left + 22, y: b.top - a.top + b.height / 2 });
    return this.counter;
  }
  // The question just answered makes room (v55: it stayed up, over a third of the screen on an iPad and half of a phone's): the
  // scene opens over it, from where it was, and has the whole screen below the top bar until the next question (ask).
  openUp() {
    const s = this.shipBox(), was = this.scene.getBoundingClientRect(), play = this.playEl;
    if (!play || play.classList.contains('r-fly')) return;
    play.classList.add('r-fly');
    this.resize();
    const now = this.scene.getBoundingClientRect();
    this.stage.style.setProperty('--cut-t', Math.max(0, was.top - now.top) + 'px');
    this.stage.style.setProperty('--cut-l', Math.max(0, was.left - now.left) + 'px');
    this.shipAt(s.x - now.left, s.y - now.top);
    void this.ship.offsetWidth;
  }
  async fly(secs) {
    if (this.w.aborted) return;
    const fast = !!window.__BA_TEST?.fast, t = this.trip, spec = { ...nextFlight(t), ...window.__BA_TEST?.flight };
    const plan = flightPlan(t.pilot, { secs: secs * (fast ? 0.3 : 1), small: this.small });
    this.flying = true;
    this.phase = 'fly';
    warmUp(spec);
    this.openUp();
    this.scene.classList.add('flying');
    this.canvas.classList.add('live');
    this.dest.style.setProperty('--near', Math.min(1, (t.fuel + 1) / target(t).dist).toFixed(3)); // the planet ahead comes closer all through the flight
    const first = t.flights < 2;
    this.hint.classList.toggle('hidden', !first || fast);
    // the rocket moves to the middle, low down; a finger anywhere moves it sideways
    let ship = this.shipSize();
    this.aimX = this.W / 2; this.steered = false;
    this.ship.classList.add('flight');
    this.shipAt(this.W / 2, ship.y, true);
    const known = t.knows[spec.kind] || 0, line = flightLine(spec, target(t).id); // what to do in this kind of flight (said while the kind is new)
    if (line && !fast) { this.banner(line, known < 2 || spec.kind === 'figure' ? 2300 : 1700); if (known < 2) this.say(line); }
    await this.w.sleep(fast ? 120 : 380);
    if (this.w.aborted) return;
    ship = this.shipSize(); // (the screen may have been turned just now)
    if (!this.steered) this.aimX = this.W / 2;
    const f = (this.flight = new Flight({ kind: spec.kind, plan, W: this.W, H: this.H, ship, small: this.small, figure: spec.figure, magnet: spec.magnet ?? (t.flights > 3 && Math.random() < (this.small ? 0.5 : 0.34)) }));
    const art = new FlightArt(f, spec, { dpr: this.dpr, counter: this.counterAt(), home: (n) => { this.dustEl.textContent = this.shown = Math.min(wallet(t), this.shown + n); this.bump(); } });
    await this.w.until((done) => {
      const began = performance.now();
      let prev = began;
      const loop = (now) => {
        if (this.w.aborted) { done(false); return; }
        const dt = Math.min(0.05, (now - prev) / 1000);
        prev = now;
        // how to steer: on the first flights, and later whenever nobody steers (a child may have forgotten)
        this.hint.classList.toggle('hidden', fast || (this.steered ? !first || now - began > 2200 : !first && now - began < 1500));
        for (const [what, ...e] of f.step(dt, this.aimX)) this.happened(what, e, art);
        this.shipAt(f.shipX, f.ship.y, false, f.lean);
        art.draw(this.g, dt);
        if (f.done) { done(true); return; }
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    });
    cancelAnimationFrame(this.raf);
    this.g.setTransform(1, 0, 0, 1, 0, 0);
    this.g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.flight = null;
    this.hint.classList.add('hidden');
    this.canvas.classList.remove('live');
    this.scene.classList.remove('flying');
    this.ship.classList.remove('flight', 'bonk');
    this.ship.style.removeProperty('--k');
    this.down = false;
    this.flying = false;
    if (!this.w.aborted) {
      const score = { stars: f.caught, of: spec.kind === 'figure' ? 0 : f.of, bumps: f.bumps }; // (a picture in the sky catches itself, nearly: it doesn't tell how the child flies)
      pilotAfter(t, score);
      t.knows[spec.kind] = known + 1;
      art.settle();
      this.showWallet();
      if (window.__BA_TEST) (window.__BA_TEST.flights ||= []).push({ ...score, of: f.of, bonus: f.bonus, kind: spec.kind, steered: this.steered });
    }
    this.phase = 'play';
    this.park(true);
  }
  // what a flight tells (flights.js step)
  happened(what, e, art) {
    const t = this.trip;
    if (what === 'gem') { const [o, x, y, row] = e; sfx.bubble(Math.min(12, row + 1)); t.dust++; art.caught(o, x, y); }
    else if (what === 'bonus') { t.dust += BONUS; sfx.friend(); art.bonus(); this.pop(`${e[0]} in a row! +${BONUS} ${pic('💎')}`); }
    else if (what === 'magnet') { sfx.star(); this.pop('Magnet!'); if ((t.knows.magnet = (t.knows.magnet || 0) + 1) < 3) this.say(ROCKET.magnet); }
    else if (what === 'bump') {
      sfx.bump(); art.crash(...e);
      this.ship.classList.remove('bonk'); void this.ship.offsetWidth; this.ship.classList.add('bonk');
    }
  }
  bump() { const el = this.dustEl.parentElement; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
  // a few words over the rocket, on the side that has room
  pop(html) {
    const f = this.flight, el = document.createElement('div');
    if (!f) return;
    el.className = 'rpop';
    el.innerHTML = html;
    el.style.left = clamp(f.shipX, Math.min(110, this.W / 2), Math.max(this.W - 110, this.W / 2)) + 'px';
    el.style.top = f.ship.y - this.ship.offsetHeight * 0.95 + 'px';
    this.fx.appendChild(el);
    setTimeout(() => el.remove(), 1900);
  }

  // ------------------------------------------------------------ arriving at a stop
  async arrive(stop, friend) {
    this.phase = 'arrive';
    this.scene.classList.add('arriving');
    this.shipAt(this.W / 2, this.H * 0.62, true);
    sfx.win();
    const c = centerIn(this.dest, this.fx);
    burst(this.fx, c.x, c.y, { n: 24, spread: 170, chars: ['⭐', '✨', '🌟'] });
    await this.w.sleep(1300);
    if (this.w.aborted) return;
    const hi = `Hi! I'm ${friend.name}!`; // spoken with the fact: ROCKET.arrive
    const cv = this.cover(`<div class="cpanel rpanel"><div class="rp-art">${planetSVG(stop.id)}<div class="rp-alien">${alienSVG(friend)}</div></div>
      <h2>You made it to ${esc(stop.name)}!</h2><p class="rp-hi">“${esc(hi)}”</p><p class="rp-fact">${esc(stop.fact)}</p>
      <p class="mp-note">${esc(friend.name)} joined your space map 🗺️</p><button class="btn primary big r-ok">Hooray! 🎉</button></div>`);
    speak(ROCKET.arrive(friend.name, stop.fact));
    await tapThrough(this.w, cv, '.r-ok');
    this.closeCover(cv);
    this.scene.classList.remove('arriving');
    this.park(true);
    const next = target(this.trip);
    this.drawTrip();
    this.banner(`Next stop: ${next.short || next.name}!`, 2400);
    this.phase = 'play';
  }

  // ------------------------------------------------------------ the space map
  async map() {
    if (this.coverOpen || this.busy) return;
    const back = this.phase;
    this.phase = 'map';
    const t = this.trip;
    const met = new Map(t.friends.map((f) => [`${f.stop}:${f.lap}`, f]));
    const last = new Map(t.friends.map((f) => [f.stop, f])); // the latest friend at each stop
    const head = (i) => (i === 0 ? '<h3 class="rm-sec">Our solar system</h3>' : i === PRETEND ? '<h3 class="rm-sec">Pretend planets</h3>' : i === DEEP ? `<h3 class="rm-sec">Deep space${t.deepOpen === false ? ' <small>🌱 keep learning to open it</small>' : ''}</h3>` : '');
    const tiles = STOPS.map((s, i) => {
      if (i >= DEEP && t.deepOpen === false) return i === DEEP ? `${head(i)}<div class="rm-stop rm-locked"><div class="rm-pl"><span class="rm-q">🔒</span></div><b>???</b></div>` : '';
      const f = met.get(`${s.id}:${t.lap}`) || last.get(s.id) || null;
      const here = i === t.leg;
      const known = f || here || (i <= t.leg + 1 && (t.lap === 1 || i >= PRETEND)) || (t.lap > 1 && i < PRETEND);
      return `${head(i)}<div class="rm-stop${here ? ' here' : ''}${f ? ' met' : ''}${s.pretend && known ? ' pretend' : ''}">
        <div class="rm-pl">${known ? planetSVG(s.id, { cls: 'mini' }) : '<span class="rm-q">?</span>'}${f ? `<span class="rm-al">${alienSVG(f, { cls: 'mini' })}</span>` : ''}</div>
        <b>${known ? esc(s.short || s.name) : '???'}</b>${f ? `<i>${esc(f.name)}</i>` : here ? `<i>🚀 ${t.fuel}/${s.dist}</i>` : s.pretend && known ? '<i>pretend</i>' : ''}</div>`;
    }).join('');
    const c = this.cover(`<div class="cpanel rpanel rmap-panel"><h2>🗺️ Space map${t.lap > 1 ? ` · trip ${t.lap}` : ''}</h2>
      <p class="mp-note">${t.friends.length} friend${t.friends.length === 1 ? '' : 's'} met</p>
      <div class="rm-stops">${tiles}</div><button class="btn primary big r-ok">Back</button></div>`);
    sfx.tap();
    await this.tapIn(c, '.r-ok');
    this.closeCover(c);
    this.phase = back;
  }

  // 🔧 the garage: rocket parts bought with the crystals caught while flying. (v55) The rocket stays in view while the child looks at
  // the parts, one kind at a time. A tap on a part tries it on, and only the button beside the rocket buys it.
  async garage() {
    if (this.coverOpen || this.busy || this.flying) return;
    const back = this.phase, t = this.trip;
    this.phase = 'garage';
    let kind = PART_KINDS.find(([k]) => canBuy(t, k))?.[0] || 'paint', trying = null; // trying: a part that isn't theirs yet
    const c = this.cover(`<div class="cpanel rpanel rgarage-panel"><h2>Rocket garage</h2>
      <div class="rg-show"><div class="rg-ship"></div><div class="rg-deal"><p class="rg-wallet" aria-label="Crystals to spend">${pic('💎')}<b></b></p><p class="rg-say"></p><button class="btn primary rg-buy"></button></div></div>
      <div class="rg-side"><div class="rg-tabs"></div><div class="rg-list"></div></div><button class="btn big r-ok">Done</button></div>`);
    c.classList.add('fit');
    const q = (x) => c.querySelector(x), looks = () => ({ ...t.parts, ...(trying && { [trying.kind]: trying.id }) });
    const draw = (all = true) => {
      const p = trying && PARTS[trying.kind].find((x) => x.id === trying.id), short = p ? p.cost - wallet(t) : 0;
      q('.rg-wallet b').textContent = wallet(t);
      q('.rg-ship').innerHTML = rocketSVG(looks());
      q('.rg-say').textContent = !p ? 'Tap a part to try it on.' : p.team ? `${p.name}: a prize for playing together.` : p.name;
      q('.rg-buy').classList.toggle('none', !p || !!p.team);
      q('.rg-buy').disabled = short > 0;
      q('.rg-buy').innerHTML = !p || p.team ? '&nbsp;' : short > 0 ? `${short} more ${pic('💎')} to buy it` : `Buy it: ${p.cost} ${pic('💎')}`;
      q('.rg-tabs').innerHTML = PART_KINDS.map(([k, icon, label]) => `<button class="rg-tab${k === kind ? ' on' : ''}${canBuy(t, k) ? ' has-new' : ''}" data-kind="${k}" aria-pressed="${k === kind}">${pic(icon)}<span>${label}</span></button>`).join('');
      const on = (x) => (trying ? trying.kind === kind && trying.id === x.id : t.parts[kind] === x.id);
      if (all) q('.rg-list').innerHTML = PARTS[kind].map((x) => `<button class="rg-part" data-id="${x.id}" aria-label="${esc(x.name)}"><span class="rg-pic">${partSVG({ ...t.parts, [kind]: x.id }, kind)}</span><small></small></button>`).join('');
      for (const b of c.querySelectorAll('.rg-part')) {
        const x = PARTS[kind].find((y) => y.id === b.dataset.id), have = owns(t, kind, x.id), worn = have && t.parts[kind] === x.id;
        b.classList.toggle('on', on(x)); b.classList.toggle('owned', have); b.classList.toggle('dear', !have && (x.team || x.cost > wallet(t)));
        b.querySelector('small').innerHTML = worn ? `${pic('✅')} On` : have ? 'Yours' : x.team ? `${pic('🤝')} Prize` : `${x.cost} ${pic('💎')}`;
      }
    };
    draw();
    sfx.tap();
    for (;;) {
      const b = await this.tapIn(c, '.r-ok, .rg-tab, .rg-part, .rg-buy');
      if (!b || b.classList.contains('r-ok')) break;
      if (b.classList.contains('rg-tab')) { if (kind !== b.dataset.kind) { kind = b.dataset.kind; trying = null; draw(); q('.rg-list').scrollTop = 0; } continue; }
      if (b.classList.contains('rg-buy')) {
        if (!trying || !usePart(t, trying.kind, trying.id)) continue;
        trying = null;
        sfx.win();
        const r = q('.rg-ship').getBoundingClientRect(), a = this.fx.getBoundingClientRect();
        burst(this.fx, r.left + r.width / 2 - a.left, r.top + r.height / 2 - a.top, { n: 18, spread: 120 });
      } else if (owns(t, kind, b.dataset.id)) { usePart(t, kind, b.dataset.id); trying = null; } else trying = { kind, id: b.dataset.id };
      store.saveSoon();
      this.ship.innerHTML = rocketSVG(t.parts);
      this.showWallet();
      draw(!trying);
    }
    this.stage.querySelector('.rgarage')?.classList.toggle('has-new', canBuy(t));
    this.closeCover(c);
    this.phase = back;
  }

  abort() { this.w.abort(); }
  async finish() {
    const s = target(this.trip);
    sfx.win();
    const c = centerIn(this.ship, this.fx);
    burst(this.fx, c.x, c.y, { n: 16, spread: 140, chars: ['⭐', '✨', '🌟'] });
    this.banner(this.trip.fuel ? `${s.dist - this.trip.fuel} more fuel to ${s.short || s.name}!` : `Next stop: ${s.short || s.name}!`, 2400);
    await this.w.sleep(1900);
  }
  destroy() {
    this.w.abort();
    cancelAnimationFrame(this.raf);
    clearTimeout(this.bannerT);
    this.ro?.disconnect();
    if (window.__BA_TEST?.rocket) delete window.__BA_TEST.rocket;
    this.playEl?.classList.remove('r-fly', 'r-land');
    super.destroy();
  }
}
