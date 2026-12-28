// Soap bubbles for Balloon Pop. A popped balloon lets out a big bubble that bounces around the sky
// (off the edges and off each other) until the child pops it and all its pieces. Every pop splits a
// bubble into three smaller ones, three sizes down, so a burst ends as a little field of small
// bubbles to swipe through, with bubble-wrap snaps. Nothing pops by itself, and a burst is short (13
// pops, so the game's turn stays a short break from the questions). But a child who stops is never
// left waiting (2026-12-10: a 4-year-old popped some, stopped, and the next question never came):
// 3 seconds without a pop, a hand points at a bubble; 6 seconds, the bubbles still out float up out
// of the sky (they can still be popped on the way), and the burst is over. A few bubbles have a
// little friend inside (the game keeps an album of them).
// Now and then a burst has a golden bubble: it and its pieces are gold, hold rarer friends, and
// every golden pop sets off the bubbles around it. The tints come from the child's bubble theme.
// As the child levels up the bubbles get prettier (bubble-album.js BUBBLE_FX, the field's look): the
// rainbow on the film turns (shimmer), twinkles ride on them and a pop leaves some (sparkle), a pop
// throws coloured stars (stars), and they glow in their own colour (glow).
// Fingerpaint's Bubbles game
// (fingerpainting/modes/bubbles.html) is the same idea, as free play. All drawn on one canvas:
// dozens of DOM nodes moving every frame would stutter on an older iPad.
import { sfx } from './sfx.js';
import { picURL } from './pictures.js';

const TAU = Math.PI * 2;
const FRIENDS = ['🐟', '🦋', '🐞', '⭐', '🐸', '🐥', '🐙', '🐝', '🌸', '🦄', '🐢', '🍓'];
const TINTS = [[110, 190, 255], [255, 140, 205], [255, 214, 102], [120, 230, 190]];
const SPRITE = 160; // px; drawn once, then scaled
const SPLIT = 0.58; // a child bubble's size, as a part of its parent's

const rand = (a, b) => a + Math.random() * (b - a);

const GOLD = [255, 196, 40];
const SHEEN = [['rgba(255,110,200,.5)', 2.3, 3.3], ['rgba(90,210,255,.55)', 5.5, 6.7], ['rgba(255,225,80,.5)', 0.35, 1.2], ['rgba(120,250,160,.4)', 3.7, 4.3]];
function sheenArcs(g, r) {
  g.lineWidth = r * 0.075;
  g.lineCap = 'round';
  for (const [col, a0, a1] of SHEEN) {
    g.strokeStyle = col;
    g.beginPath(); g.arc(0, 0, r * 0.88, a0, a1); g.stroke();
  }
}
// sheen: the rainbow patches drawn in (without them, the field turns them separately: shimmer)
function bubbleSprite(tint, { thick = false, gold = false, sheen = true } = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = SPRITE;
  const g = c.getContext('2d'), r = SPRITE / 2;
  g.translate(r, r);
  const [R, G, B] = tint;
  const k = gold ? 2.6 : thick ? 3.2 : 1; // golden and jelly bubbles are more solid
  const body = g.createRadialGradient(0, 0, 0, 0, 0, r);
  body.addColorStop(0, `rgba(${R},${G},${B},${0.06 * k})`);
  body.addColorStop(0.68, `rgba(${R},${G},${B},${0.16 * k})`);
  body.addColorStop(0.88, 'rgba(255,255,255,0.32)');
  body.addColorStop(0.965, 'rgba(255,255,255,0.88)');
  body.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = body;
  g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
  // the rainbow sheen soap films have, in patches round the rim
  if (sheen) sheenArcs(g, r);
  g.fillStyle = 'rgba(255,255,255,.92)';
  g.save(); g.rotate(-Math.PI / 4); g.beginPath(); g.ellipse(0, -r * 0.6, r * 0.3, r * 0.11, 0, 0, TAU); g.fill(); g.restore();
  g.fillStyle = 'rgba(255,255,255,.6)';
  g.beginPath(); g.arc(r * 0.4, r * 0.46, r * 0.07, 0, TAU); g.fill();
  return c;
}

function picSprite(ch) {
  const c = document.createElement('canvas');
  c.width = c.height = SPRITE;
  const im = new Image(), side = SPRITE * 0.94; // (our own picture, there a moment later: the bubble shows it from then on)
  im.onload = () => c.getContext('2d').drawImage(im, (SPRITE - side) / 2, (SPRITE - side) / 2, side, side);
  im.src = picURL(ch, SPRITE);
  return c;
}

// the rainbow patches alone, turned on each bubble (shimmer)
function sheenSprite() {
  const c = document.createElement('canvas');
  c.width = c.height = SPRITE;
  const g = c.getContext('2d');
  g.translate(SPRITE / 2, SPRITE / 2);
  sheenArcs(g, SPRITE / 2);
  return c;
}
// a soft ring of the bubble's own colour just outside its rim (glow); drawn 1.55 times the bubble's size
const GLOW_K = 1.55;
function glowSprite([R, G, B]) {
  const c = document.createElement('canvas');
  c.width = c.height = SPRITE;
  const g = c.getContext('2d'), r = SPRITE / 2, rim = 1 / GLOW_K;
  const halo = g.createRadialGradient(r, r, 0, r, r, r);
  halo.addColorStop(0, `rgba(${R},${G},${B},0)`);
  halo.addColorStop(rim * 0.8, `rgba(${R},${G},${B},0.12)`);
  halo.addColorStop(rim, `rgba(${R},${G},${B},0.5)`);
  halo.addColorStop(1, `rgba(${R},${G},${B},0)`);
  g.fillStyle = halo;
  g.fillRect(0, 0, SPRITE, SPRITE);
  return c;
}
// a four-point twinkle, and a five-point star (a pop's stars), centred on (x, y)
function twinkle(g, x, y, s) {
  g.beginPath();
  g.moveTo(x, y - s);
  g.quadraticCurveTo(x, y, x + s, y);
  g.quadraticCurveTo(x, y, x, y + s);
  g.quadraticCurveTo(x, y, x - s, y);
  g.quadraticCurveTo(x, y, x, y - s);
  g.fill();
}
const STAR5 = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.45 : 1; return [r * Math.cos(a), r * Math.sin(a)]; });
function star(g, x, y, s, rot) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.beginPath();
  STAR5.forEach(([px, py], i) => (i ? g.lineTo(px * s, py * s) : g.moveTo(px * s, py * s)));
  g.closePath();
  g.fill();
  g.restore();
}
const STAR_COLS = ['#ffd43b', '#ff8787', '#ffa8c5', '#8ce99a', '#fff3bf', '#b197fc', '#ffc078'];
const LIFE = { friend: 1.15, ring: 0.22, wave: 0.45, drop: 0.38, star: 0.8, spark: 0.62 }; // seconds each effect lasts
export const HINT_AFTER = 3; // seconds without a pop: a hand points at a bubble
export const LEAVE_AFTER = 6; // seconds without a pop: the bubbles still out float up and away

// shared by every field: the bubbles of each theme (made when first used, with or without their
// rainbow drawn in), their glows, the turning rainbow, the golden bubble, and friends
const themeSprites = new Map(), glowSprites = new Map(), friendSprites = new Map();
let goldSprite = null, sheen = null;
function spritesFor(theme, withSheen = true) {
  const id = (theme?.id || 'soap') + (withSheen ? '' : '-turning');
  if (!themeSprites.has(id)) themeSprites.set(id, (theme?.tints || TINTS).map((t) => bubbleSprite(t, { thick: !!theme?.thick, sheen: withSheen })));
  return themeSprites.get(id);
}
function glowsFor(theme) {
  const id = theme?.id || 'soap';
  if (!glowSprites.has(id)) glowSprites.set(id, (theme?.tints || TINTS).map((t) => glowSprite(t)));
  return glowSprites.get(id);
}
function friendSprite(ch) {
  if (!friendSprites.has(ch)) friendSprites.set(ch, picSprite(ch));
  return friendSprites.get(ch);
}

export class BubbleField {
  // host: a positioned element the canvas fills. big: bigger, slower bubbles (Pre-K). theme: { id,
  // tints, thick }. pickFriend(gold): the friend for a new bubble; onFriend(friend, gold): one was freed.
  // look: the prettier touches the child's level has brought (BUBBLE_FX ids).
  constructor(host, { onPop, big = false, theme = null, pickFriend = null, onFriend = null, look = [] } = {}) {
    this.host = host;
    this.onPop = onPop;
    this.big = big;
    this.pickFriend = pickFriend;
    this.onFriend = onFriend;
    this.look = new Set(look);
    this.setTheme(theme);
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'bubbles';
    host.appendChild(this.canvas);
    this.g = this.canvas.getContext('2d');
    this.list = [];
    this.fx = [];
    this.waiters = [];
    this.total = 0; // popped by the child, this round
    this.lastTouch = 0; // (the field's clock) the last pop, or the burst
    this.hintU = null; // the bubble the hand points at
    this.sizes = [40];
    this.lastSound = 0;
    this.raf = 0;
    this.prev = 0;
    this.clock = 0;
    this.pointers = new Map();
    this.W = 0; this.H = 0; this.dpr = 1; this.speedK = 1;
    this.resize();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);
    const c = this.canvas;
    this.onDown = (e) => {
      e.preventDefault();
      try { c.setPointerCapture(e.pointerId); } catch { /* fine */ }
      const p = this.pt(e);
      this.pointers.set(e.pointerId, p);
      this.sweep(p, p);
    };
    this.onMove = (e) => {
      const last = this.pointers.get(e.pointerId);
      if (!last) return;
      const p = this.pt(e);
      this.sweep(last, p);
      this.pointers.set(e.pointerId, p);
    };
    this.onUp = (e) => this.pointers.delete(e.pointerId);
    c.addEventListener('pointerdown', this.onDown);
    c.addEventListener('pointermove', this.onMove);
    c.addEventListener('pointerup', this.onUp);
    c.addEventListener('pointercancel', this.onUp);
  }

  setTheme(theme) {
    this.theme = theme;
    this.tints = spritesFor(theme, !this.look.has('shimmer'));
    this.glows = this.look.has('glow') ? glowsFor(theme) : null;
    if (this.list) this.draw();
  }

  resize() {
    const r = this.host.getBoundingClientRect();
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.W = r.width; this.H = r.height;
    this.speedK = Math.max(0.6, Math.min(1.25, Math.min(r.width, r.height) / 760)) * (this.big ? 0.8 : 1);
    this.canvas.width = Math.max(1, Math.round(r.width * this.dpr));
    this.canvas.height = Math.max(1, Math.round(r.height * this.dpr));
    for (const u of this.list) { u.x = Math.min(Math.max(u.r, u.x), this.W - u.r); u.y = Math.min(Math.max(u.r, u.y), this.H - u.r); }
    if (!this.raf) this.draw();
  }
  pt(e) { const r = this.canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }

  // The sizes for this screen: the biggest, then each split about 0.58 as wide, at most three
  // sizes and none under 12 px (so even the smallest is easy to hit).
  sizeSteps(fast) {
    const m = Math.min(this.W, this.H);
    const rs = [Math.max(38, Math.min(72, m * 0.095)) * (this.big ? 1.2 : 1)];
    while (rs.length < (fast ? 2 : 3) && rs[rs.length - 1] * SPLIT >= 12) rs.push(rs[rs.length - 1] * SPLIT);
    return rs;
  }
  // bigger bubbles cruise a little faster; the smallest drift slowly, so they can be swept like bubble wrap
  cruise(g) { const n = this.sizes.length - 1, f = n ? g / n : 0; return (72 - 38 * f) * this.speedK; }

  // Let out a big bubble at (x, y), in the host's coordinates. Resolves when the child has popped
  // it, and every piece.
  burst(x, y, { gold = false } = {}) {
    if (!this.W || !this.H) return Promise.resolve();
    const fast = !!window.__BA_TEST?.fast; // the long UI test plays a smaller burst
    this.sizes = this.sizeSteps(fast);
    const r = this.sizes[0], a = Math.PI / 2 + rand(-0.35, 0.35), v = rand(230, 300) * this.speedK; // out and down: the balloons float high
    this.lastTouch = this.clock;
    this.list.push(this.bubble(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3, Math.cos(a) * v, Math.sin(a) * v, 0, Math.floor(Math.random() * this.tints.length), 0.15, gold));
    this.canvas.classList.add('live');
    this.go();
    return new Promise((resolve) => this.waiters.push(resolve));
  }
  bubble(x, y, vx, vy, g, tint, immune, gold = false) {
    const r = this.sizes[g];
    const hasFriend = g < this.sizes.length - 1 && Math.random() < (gold ? 0.5 : 0.25);
    return {
      x: Math.min(Math.max(r, x), this.W - r), y: Math.min(Math.max(r, y), this.H - r), vx, vy, r, g, tint: tint % this.tints.length, gold,
      immune: this.clock + immune, born: this.clock, ph: rand(0, TAU), wf: rand(0.5, 1.1), sq: 0, sqa: 0,
      friend: hasFriend ? (this.pickFriend ? this.pickFriend(gold) : FRIENDS[Math.floor(Math.random() * FRIENDS.length)]) : null,
    };
  }

  live() { return this.list.filter((b) => this.clock >= b.immune); }
  // where the bubbles that can be popped are, on screen (for the UI test)
  spots() {
    const r = this.canvas.getBoundingClientRect();
    return this.live().map((b) => ({ x: r.left + b.x, y: r.top + b.y, r: b.r, g: b.g }));
  }
  count() { return this.list.length; }
  looks() { return [...this.look]; }
  leaving() { return this.list.filter((u) => u.leaving != null).length; }
  hinting() { return !!this.hintU && this.list.includes(this.hintU) && !this.leaving(); } // (the hand is drawn)

  // pop every bubble the finger's path since its last event passes through (fast swipes skip none)
  sweep(a, b) {
    const slop = this.big ? 14 : 10;
    const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy;
    for (const u of this.list.slice()) {
      if (this.clock < u.immune) continue;
      const t = L ? Math.max(0, Math.min(1, ((u.x - a.x) * dx + (u.y - a.y) * dy) / L)) : 0;
      const px = a.x + t * dx - u.x, py = a.y + t * dy - u.y;
      if (px * px + py * py <= (u.r + slop) ** 2) this.pop(u);
    }
  }

  // a tap on a button over the field pops what has drifted there; true if anything did
  popUnder(e) { const n = this.total, p = this.pt(e); this.sweep(p, p); return this.total > n; }

  pop(u) {
    const i = this.list.indexOf(u);
    if (i < 0) return;
    this.list.splice(i, 1);
    const now = this.clock, last = this.sizes.length - 1;
    this.lastTouch = now;
    this.hintU = null;
    this.fx.push({ kind: 'ring', x: u.x, y: u.y, r: u.r, t0: now });
    const k = u.r / 30, stars = this.look.has('stars');
    for (let j = 0; j < 7; j++) {
      const a = rand(0, TAU), v = rand(140, 260) * k, x = u.x + Math.cos(a) * u.r * 0.8, y = u.y + Math.sin(a) * u.r * 0.8;
      if (stars) this.fx.push({ kind: 'star', x, y, vx: Math.cos(a) * v * 0.8, vy: Math.sin(a) * v * 0.8 - 60, s: rand(3.5, 6) * Math.min(1.6, Math.max(0.75, k)), rot: rand(0, TAU), vr: rand(-7, 7), c: STAR_COLS[Math.floor(rand(0, STAR_COLS.length))], t0: now });
      else this.fx.push({ kind: 'drop', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: rand(1.8, 3.2), t0: now });
    }
    if (this.look.has('sparkle')) {
      for (let j = 0; j < 4; j++) {
        const a = rand(0, TAU), v = rand(30, 70) * Math.max(0.8, k);
        this.fx.push({ kind: 'spark', x: u.x + Math.cos(a) * u.r * 0.5, y: u.y + Math.sin(a) * u.r * 0.5, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: rand(4, 7) * Math.min(1.5, Math.max(0.8, k)), t0: now + j * 0.06 });
      }
    }
    if (u.friend) this.fx.push({ kind: 'friend', ch: u.friend, x: u.x, y: u.y, r: u.r, sway: rand(-1, 1), t0: now });
    if (u.g < last) { // always splits into three smaller bubbles, flying apart
      const a0 = rand(0, TAU);
      for (let j = 0; j < 3; j++) {
        const a = a0 + (j * TAU) / 3 + rand(-0.3, 0.3), v = rand(210, 290) * this.speedK;
        const c = this.bubble(u.x + Math.cos(a) * u.r * 0.35, u.y + Math.sin(a) * u.r * 0.35, Math.cos(a) * v + u.vx * 0.3, Math.sin(a) * v + u.vy * 0.3, u.g + 1, u.tint, 0.24, u.gold);
        c.sq = 0.25; c.sqa = a;
        this.list.push(c);
      }
    }
    this.total++;
    const t = performance.now();
    if (t - this.lastSound > 16) { this.lastSound = t; u.gold ? sfx.star() : sfx.snap(last ? u.g / last : 1); }
    if (u.friend) { setTimeout(() => sfx.friend(), 90); this.onFriend?.(u.friend, u.gold); }
    if (u.gold) { // a golden pop sets off the plain bubbles around it, a moment later
      this.fx.push({ kind: 'wave', x: u.x, y: u.y, r: u.r, t0: now });
      const reach = u.r * 2.8;
      setTimeout(() => { for (const v of this.list.slice()) if (!v.gold && this.clock >= v.immune && Math.hypot(v.x - u.x, v.y - u.y) < reach + v.r) this.pop(v); }, 90);
    }
    this.onPop?.(this.total);
  }

  go() {
    if (this.raf) return;
    this.prev = performance.now();
    const loop = (t) => {
      const dt = Math.min(0.05, (t - this.prev) / 1000);
      this.prev = t;
      this.clock += dt;
      this.step(dt);
      this.draw();
      if (!this.list.length && !this.fx.length) { this.raf = 0; this.settle(); return; }
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  squash(u, nx, ny, amt) { u.sq = Math.min(0.28, Math.max(u.sq, amt)); u.sqa = Math.atan2(ny, nx); }
  step(dt) {
    const W = this.W, H = this.H, now = this.clock;
    // left alone a while: the bubbles still out float up and away (a pop starts the wait again for the new ones)
    if (this.list.length && now - this.lastTouch > LEAVE_AFTER) for (const u of this.list) u.leaving ??= now;
    for (const u of this.list) {
      if (u.leaving != null) { // rising out of the top of the sky, faster and faster, between the sides
        u.vy = Math.min(u.vy, -40) - 420 * dt;
        u.vx *= Math.exp(-2 * dt);
        u.x += u.vx * dt; u.y += u.vy * dt;
        if (u.x < u.r) { u.x = u.r; u.vx = Math.abs(u.vx); }
        if (u.x > W - u.r) { u.x = W - u.r; u.vx = -Math.abs(u.vx); }
        u.sq *= Math.exp(-9 * dt);
        continue;
      }
      // ease back to a calm cruising speed, and wander a little
      const sp = Math.hypot(u.vx, u.vy), want = this.cruise(u.g), ns = sp + (want - sp) * (1 - Math.exp(-1.5 * dt));
      if (sp > 0.01) { u.vx *= ns / sp; u.vy *= ns / sp; } else { const a = rand(0, TAU); u.vx = Math.cos(a) * want; u.vy = Math.sin(a) * want; }
      const turn = Math.sin(now * u.wf + u.ph) * 0.5 * dt, c = Math.cos(turn), s = Math.sin(turn), vx = u.vx * c - u.vy * s;
      u.vy = u.vx * s + u.vy * c; u.vx = vx;
      u.x += u.vx * dt; u.y += u.vy * dt;
      if (u.x < u.r) { u.x = u.r; u.vx = Math.abs(u.vx); this.squash(u, 1, 0, Math.min(0.25, Math.abs(u.vx) / 600)); }
      if (u.x > W - u.r) { u.x = W - u.r; u.vx = -Math.abs(u.vx); this.squash(u, 1, 0, Math.min(0.25, Math.abs(u.vx) / 600)); }
      if (u.y < u.r) { u.y = u.r; u.vy = Math.abs(u.vy); this.squash(u, 0, 1, Math.min(0.25, Math.abs(u.vy) / 600)); }
      if (u.y > H - u.r) { u.y = H - u.r; u.vy = -Math.abs(u.vy); this.squash(u, 0, 1, Math.min(0.25, Math.abs(u.vy) / 600)); }
      u.sq *= Math.exp(-9 * dt);
    }
    // bump off each other
    const L = this.list, n = L.length;
    for (let i = 0; i < n; i++) {
      const p = L[i];
      for (let j = i + 1; j < n; j++) {
        const q = L[j], dx = q.x - p.x, dy = q.y - p.y, R = p.r + q.r;
        if (dx > R || dx < -R || dy > R || dy < -R) continue;
        const d2 = dx * dx + dy * dy;
        if (d2 >= R * R) continue;
        const d = Math.sqrt(d2) || 0.01, nx = dx / d, ny = dy / d, mp = p.r * p.r, mq = q.r * q.r, push = Math.min(R - d, R * 0.5);
        p.x -= nx * push * mq / (mp + mq); p.y -= ny * push * mq / (mp + mq);
        q.x += nx * push * mp / (mp + mq); q.y += ny * push * mp / (mp + mq);
        const vn = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
        if (vn < 0) {
          const imp = (-1.85 * vn) / (1 / mp + 1 / mq);
          p.vx -= (imp * nx) / mp; p.vy -= (imp * ny) / mp; q.vx += (imp * nx) / mq; q.vy += (imp * ny) / mq;
          const k = Math.min(0.18, -vn / 700);
          this.squash(p, nx, ny, k); this.squash(q, nx, ny, k);
        }
      }
    }
    if (this.list.some((u) => u.leaving != null)) this.list = this.list.filter((u) => u.leaving == null || u.y > -u.r * 1.5); // gone out of the top
    for (const f of this.fx) {
      if (f.kind === 'drop') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 520 * dt; }
      else if (f.kind === 'star') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 420 * dt; f.rot += f.vr * dt; }
      else if (f.kind === 'spark') { f.x += f.vx * dt; f.y += f.vy * dt; }
    }
    this.fx = this.fx.filter((f) => now - f.t0 < LIFE[f.kind]);
  }

  draw() {
    const g = this.g, s = this.dpr, now = this.clock;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    g.setTransform(s, 0, 0, s, 0, 0);
    const tints = this.tints, glows = this.glows, shimmer = this.look.has('shimmer'), sparkle = this.look.has('sparkle');
    if (!goldSprite) goldSprite = bubbleSprite(GOLD, { gold: true });
    if (shimmer && !sheen) sheen = sheenSprite();
    const few = this.list.length > 0 && this.list.length <= 3 && this.list.every((u) => u.g > 0); // the last few small ones glow, so they're easy to find
    for (const u of this.list) {
      const age = now - u.born;
      const rr = u.r * Math.min(1, 0.45 + (age / 0.18) * 0.55) * (1 + 0.02 * Math.sin(now * 3 + u.ph));
      g.globalAlpha = u.leaving != null ? Math.max(0.25, 1 - (now - u.leaving) / 2.2) : 1; // floating away, fading
      if (glows && !u.gold) { // its own colour, softly breathing
        const gk = GLOW_K * (1 + 0.05 * Math.sin(now * 2.1 + u.ph));
        g.drawImage(glows[u.tint % glows.length], u.x - rr * gk, u.y - rr * gk, rr * 2 * gk, rr * 2 * gk);
      }
      if (few) {
        const k = 0.5 + 0.5 * Math.sin(now * 4 + u.ph), glow = g.createRadialGradient(u.x, u.y, rr * 0.6, u.x, u.y, rr * 1.8);
        glow.addColorStop(0, `rgba(255,255,255,${0.35 + 0.25 * k})`); glow.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = glow; g.beginPath(); g.arc(u.x, u.y, rr * 1.8, 0, TAU); g.fill();
      }
      if (u.gold) { // a warm shimmer around golden bubbles
        const k = 0.5 + 0.5 * Math.sin(now * 5 + u.ph), glow = g.createRadialGradient(u.x, u.y, rr * 0.7, u.x, u.y, rr * 1.6);
        glow.addColorStop(0, `rgba(255,212,59,${0.35 + 0.25 * k})`); glow.addColorStop(1, 'rgba(255,212,59,0)');
        g.fillStyle = glow; g.beginPath(); g.arc(u.x, u.y, rr * 1.6, 0, TAU); g.fill();
      }
      g.save();
      g.translate(u.x, u.y);
      if (u.sq > 0.005) { g.rotate(u.sqa); g.scale(1 - u.sq, 1 + u.sq * 0.8); g.rotate(-u.sqa); } // squashed against what it hit
      if (u.friend) {
        g.save();
        g.rotate(0.25 * Math.sin(age * 1.7 + u.ph));
        g.drawImage(friendSprite(u.friend), -rr * 0.58, -rr * 0.58, rr * 1.16, rr * 1.16);
        g.restore();
      }
      const w = 0.035 * Math.sin(now * 2.2 + u.ph);
      g.scale(1 + w, 1 - w);
      g.drawImage(u.gold ? goldSprite : tints[u.tint % tints.length], -rr, -rr, rr * 2, rr * 2);
      if (sparkle) { // two twinkles riding on the film, each in its own time
        g.fillStyle = 'rgba(255,255,255,.95)';
        for (let k = 0; k < 2; k++) {
          const tw = Math.sin(now * 2.6 + u.ph * 3 + k * 2.4);
          if (tw > 0.25) { const a = u.ph + k * 2.3 + now * 0.2; twinkle(g, Math.cos(a) * rr * 0.6, Math.sin(a) * rr * 0.6, (rr * 0.24 * (tw - 0.25)) / 0.75); }
        }
      }
      if (shimmer && !u.gold) { g.rotate(now * 0.9 + u.ph); g.drawImage(sheen, -rr, -rr, rr * 2, rr * 2); } // the rainbow on the film, turning
      g.restore();
    }
    g.globalAlpha = 1;
    // a while without a pop: a hand points at a bubble (the biggest, nearest the middle), bobbing
    const idle = now - this.lastTouch;
    if (this.list.length && idle > HINT_AFTER && !this.list.some((u) => u.leaving != null)) {
      if (!this.list.includes(this.hintU)) {
        const mid = (u) => Math.hypot(u.x - this.W / 2, u.y - this.H / 2);
        this.hintU = this.list.filter((u) => now >= u.immune).sort((a, b) => a.g - b.g || mid(a) - mid(b))[0] || null;
      }
      const u = this.hintU;
      if (u) {
        const s = Math.max(40, Math.min(64, u.r * 1.15)), bob = 7 * Math.sin(now * 7), below = u.y + u.r + s < this.H; // under it pointing up, or over it pointing down
        g.globalAlpha = Math.min(1, (idle - HINT_AFTER) / 0.3);
        g.drawImage(friendSprite(below ? '👆' : '👇'), u.x - s * 0.45, below ? u.y + u.r * 0.6 + bob : u.y - u.r * 0.6 - s - bob, s, s);
        g.globalAlpha = 1;
      }
    }
    for (const f of this.fx) {
      const t = now - f.t0;
      if (f.kind === 'ring') {
        const p = t / 0.22;
        g.globalAlpha = 0.85 * (1 - p);
        g.strokeStyle = '#fff';
        g.lineWidth = 2.5 * (1 - p) + 0.5;
        g.beginPath(); g.arc(f.x, f.y, f.r * (1 + 0.4 * p), 0, TAU); g.stroke();
      } else if (f.kind === 'wave') {
        const p = t / 0.45;
        g.globalAlpha = 0.7 * (1 - p);
        g.strokeStyle = '#ffd43b';
        g.lineWidth = 6 * (1 - p) + 1;
        g.beginPath(); g.arc(f.x, f.y, f.r * (1 + 1.8 * p), 0, TAU); g.stroke();
      } else if (f.kind === 'drop') {
        g.globalAlpha = Math.max(0, 1 - t / 0.38);
        g.fillStyle = '#fff';
        g.beginPath(); g.arc(f.x, f.y, f.s, 0, TAU); g.fill();
      } else if (f.kind === 'star') {
        g.globalAlpha = Math.max(0, Math.min(1, 1.4 * (1 - t / LIFE.star)));
        g.fillStyle = f.c;
        star(g, f.x, f.y, f.s, f.rot);
      } else if (f.kind === 'spark') {
        if (t < 0) continue; // (each waits its turn)
        const p = t / LIFE.spark;
        g.globalAlpha = Math.max(0, 1 - p * p);
        g.fillStyle = '#fff';
        twinkle(g, f.x, f.y, f.s * Math.sin(Math.PI * Math.min(1, p * 1.3)));
      } else {
        const p = t / 1.15;
        const sc = p < 0.2 ? 1 + p : p > 0.78 ? 1.2 * (1 - (p - 0.78) / 0.22) : 1.2;
        const sz = f.r * 1.2 * sc;
        g.globalAlpha = p > 0.78 ? Math.max(0, 1 - (p - 0.78) / 0.22) : 1;
        g.save();
        g.translate(f.x + Math.sin(t * 6) * 10 * f.sway, f.y - 90 * p);
        g.rotate(0.3 * Math.sin(t * 7));
        g.drawImage(friendSprite(f.ch), -sz / 2, -sz / 2, sz, sz);
        g.restore();
      }
    }
    g.globalAlpha = 1;
  }

  settle() {
    this.canvas.classList.remove('live');
    this.pointers.clear();
    const w = this.waiters;
    this.waiters = [];
    w.forEach((f) => f());
  }
  // Home: drop everything now
  stop() {
    this.list = [];
    this.fx = [];
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.draw();
    this.settle();
  }
  destroy() {
    this.stop();
    this.ro.disconnect();
    this.canvas.remove();
  }
}
