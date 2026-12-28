// What comes down the screen while the child steers in Rocket Ride (v55): crystals to catch, rocks to dodge, and what is special
// about the place. The way to each stop has its own kinds of flights, which take turns: bands of ice with a gap in them on the
// way to Saturn, candy raining down at Candy Planet. No DOM here: rocket.js flies them and flight-art.js draws them.
//
// Everything is placed by when it gets to the rocket (t, in seconds) and where across the screen (x, in px). So every flight is
// one that a child can fly: from one crystal to the next it is never further than they can steer in that time (reach), and no
// rock lies on the way.
import { target } from './space.js';

// kinds: what the flights to a stop are like, in turn (the first one is the place's own); sky: the hue of the sky above and
// below, and of its two clouds; rock: what the rocks are made of; rain: what falls (pictures.js); figure: the picture in the sky;
// band: what the bands are made of (flight-art.js has the colors)
export const FLIGHTS = {
  moon: { kinds: ['open', 'open', 'trail'], sky: [230, 254, 288, 187] },
  mars: { kinds: ['wind', 'open', 'belt'], sky: [348, 16, 14, 40], rock: 'rust' },
  ceres: { kinds: ['belt', 'trail'], sky: [222, 210, 36, 200] },
  jupiter: { kinds: ['wind', 'belt', 'open'], sky: [278, 20, 28, 320] },
  europa: { kinds: ['trail', 'open'], sky: [206, 196, 190, 20], rock: 'ice' },
  saturn: { kinds: ['rings', 'trail', 'rings'], sky: [246, 266, 44, 200], rock: 'ice', band: 'ice' },
  titan: { kinds: ['rain', 'wind'], sky: [24, 38, 42, 12], rain: ['💧'], rock: 'rust' },
  uranus: { kinds: ['rings', 'open'], sky: [190, 178, 175, 230], rock: 'ice', band: 'dark' },
  neptune: { kinds: ['wind', 'trail'], sky: [222, 234, 200, 265], rock: 'ice' },
  pluto: { kinds: ['figure', 'trail', 'belt'], sky: [262, 292, 25, 330], figure: 'heart', rock: 'ice' },
  comet: { kinds: ['trail', 'belt'], sky: [214, 200, 190, 280], rock: 'ice', tail: true },
  proxima: { kinds: ['figure', 'open'], sky: [342, 14, 12, 290], figure: 'star' },
  candy: { kinds: ['rain', 'rings'], sky: [314, 336, 340, 45], rain: ['🍬', '🍭', '🍫', '🧁'], band: 'candy' },
  jelly: { kinds: ['rain', 'wind'], sky: [156, 140, 120, 330], rain: ['jelly1', 'jelly2', 'jelly3'], rock: 'stone' },
  dino: { kinds: ['rain', 'belt'], sky: [168, 128, 95, 28], rain: ['egg1', 'egg2', 'egg3'], rock: 'lava' },
  crystal: { kinds: ['rain', 'trail'], sky: [262, 284, 300, 190], rain: ['gem1', 'gem2', 'gem3', 'gem4'] },
  bubble: { kinds: ['rain', 'figure'], sky: [196, 182, 175, 320], rain: ['bubble1', 'bubble2', 'bubble3'], figure: 'smile' },
  robot: { kinds: ['rain', 'belt'], sky: [215, 228, 50, 200], rain: ['🍪', '🍪', '🍩'], rock: 'gear' },
  rainbow: { kinds: ['trail', 'rain'], sky: [252, 208, 330, 150], rain: ['drop1', 'drop2', 'drop3', 'drop4', 'drop5', 'drop6'], ribbon: 'rainbow' },
  music: { kinds: ['rain', 'trail'], sky: [170, 192, 160, 290], rain: ['🎵', '🎶', '🔔'] },
  mercury: { kinds: ['belt', 'open'], sky: [240, 26, 42, 20] },
  venus: { kinds: ['wind', 'open'], sky: [38, 26, 48, 20], rock: 'lava' },
  phobos: { kinds: ['belt', 'trail'], sky: [350, 10, 20, 35], rock: 'rust' },
  io: { kinds: ['belt', 'wind'], sky: [14, 46, 50, 12], rock: 'lava' },
  ganymede: { kinds: ['open', 'trail', 'belt'], sky: [236, 214, 30, 200] },
  callisto: { kinds: ['belt', 'open'], sky: [250, 230, 28, 260] },
  enceladus: { kinds: ['rain', 'rings'], sky: [202, 212, 185, 240], rain: ['❄️'], rock: 'ice', band: 'ice' },
  miranda: { kinds: ['rings', 'belt'], sky: [256, 240, 265, 190], rock: 'ice', band: 'dark' },
  triton: { kinds: ['wind', 'trail'], sky: [226, 318, 340, 205], rock: 'ice' },
  charon: { kinds: ['open', 'figure', 'belt'], sky: [246, 8, 8, 240], figure: 'heart', rock: 'ice' },
  halley: { kinds: ['trail', 'belt'], sky: [218, 188, 185, 300], rock: 'ice', tail: true },
  polaris: { kinds: ['figure', 'trail'], sky: [226, 242, 50, 205], figure: 'dipper' },
  sirius: { kinds: ['figure', 'open'], sky: [210, 224, 205, 190], figure: 'star' },
  betelgeuse: { kinds: ['figure', 'belt'], sky: [354, 12, 18, 330], figure: 'orion', rock: 'lava' },
  orion: { kinds: ['figure', 'wind'], sky: [286, 320, 325, 215], figure: 'orion' },
  andromeda: { kinds: ['figure', 'trail'], sky: [246, 266, 285, 215], figure: 'spiral' },
};
// The next flight of a trip: what the place is like, and which kind it is this time. (A child's first two flights are always
// open ones: that is where they learn to steer.)
export function nextFlight(t) {
  const f = FLIGHTS[target(t).id] || FLIGHTS.moon;
  return { rock: 'stone', band: 'ice', ...f, kind: (t.flights || 0) < 2 ? 'open' : f.kinds[(t.fuel + (t.lap || 1) - 1) % f.kinds.length] };
}

// The pictures in the sky: points from (0, 0) at the top left to (1, 1), and the lines between them. The Big Dipper and Orion as
// they stand in the sky (Orion: shoulders, the belt's three stars, feet; Betelgeuse is the shoulder on the left).
const round = (n, f) => Array.from({ length: n }, (_, i) => f(i / n, i));
const ring = (n) => round(n, (_, i) => [i, (i + 1) % n]);
export const FIGURES = {
  heart: { h: 0.9, at: round(12, (u) => { const a = u * Math.PI * 2, x = 16 * Math.sin(a) ** 3, y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); return [0.5 + x / 33, 0.42 - y / 30]; }), lines: ring(12) },
  star: { h: 0.95, at: round(10, (u, i) => { const a = -Math.PI / 2 + u * Math.PI * 2, r = i % 2 ? 0.23 : 0.5; return [0.5 + Math.cos(a) * r, 0.52 + Math.sin(a) * r]; }), lines: ring(10) },
  smile: { h: 0.85, at: [[0.24, 0.12], [0.76, 0.12], [0.03, 0.5], [0.13, 0.72], [0.29, 0.88], [0.5, 0.95], [0.71, 0.88], [0.87, 0.72], [0.97, 0.5]], lines: [[2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8]] },
  dipper: { h: 0.72, at: [[0.02, 0.08], [0.2, 0.24], [0.36, 0.38], [0.54, 0.54], [0.6, 0.93], [0.95, 0.9], [0.98, 0.44]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
  orion: { h: 1.15, at: [[0.46, 0.02], [0.14, 0.18], [0.82, 0.24], [0.4, 0.55], [0.51, 0.51], [0.62, 0.47], [0.2, 0.96], [0.92, 0.9]], lines: [[0, 1], [0, 2], [1, 3], [2, 5], [3, 4], [4, 5], [3, 6], [5, 7]] },
  spiral: { h: 0.9, at: [...round(6, (_, i) => { const a = i * 0.72, r = 0.09 + i * 0.077; return [0.5 + Math.cos(a) * r, 0.5 + Math.sin(a) * r]; }), ...round(6, (_, i) => { const a = Math.PI + i * 0.72, r = 0.09 + i * 0.077; return [0.5 + Math.cos(a) * r, 0.5 + Math.sin(a) * r]; })], lines: [[6, 0], [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11]] },
};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const BOOST = 1.6, EASE = 0.35; // the rocket shoots off, then flies on at its own speed
const IN_A_ROW = 5; // this many crystals in a row earn BONUS more
export const BONUS = 2;
const GUST = 2.2; // the wind turns round and round in this many seconds

// One flight. W, H: the screen (px); ship: its width, and how far down it flies (y, px). step() moves it on and tells what
// happened. y of a thing: how far it has come down; the rocket is where it was at t.
export class Flight {
  constructor({ kind = 'open', plan, W, H, ship, small = false, figure = 'star', magnet = false, rand = Math.random }) {
    Object.assign(this, { kind, plan, W, H, ship, small, rand });
    const m = Math.min(W, H);
    this.r = Math.max(16, m * 0.04) * (small ? 1.25 : 1); // a crystal
    this.rock = Math.max(19, m * 0.052);
    this.grab = this.r + ship.w * 0.36 + 14; // how near it is caught
    this.reach = m * (small ? 0.45 : 0.72 + 0.35 * plan.pilot); // px a second, across
    this.t0 = Math.min(small ? 1.2 : 0.95, plan.secs * 0.45); // the first thing gets to the rocket
    this.t1 = Math.max(this.t0 + 0.2, plan.secs - 0.35); // the last one
    this.phase = rand() * Math.PI * 2;
    this.gems = []; this.rocks = []; this.bands = []; this.lines = []; this.extra = null;
    this.clock = 0; this.row = 0; this.caught = 0; this.bonus = 0; this.bumps = 0; this.magnet = false;
    this.shipX = this.aim = W / 2; this.lean = 0;
    this[kind](figure);
    this.of = this.gems.length;
    if (magnet && kind !== 'figure') this.addMagnet();
  }
  // how far it has flown after t seconds (px)
  way(t) { return this.plan.speed * this.H * (t + BOOST * EASE * (1 - Math.exp(-Math.max(0, t) / EASE))); }
  yOf(o) { return o.py ?? this.ship.y - (this.way(o.t) - this.way(this.clock)); }
  // the wind blows everything to and fro; when a thing gets to the rocket, it is where it was meant to be
  gust(t = this.clock) { return this.kind === 'wind' ? Math.sin((t / GUST) * Math.PI * 2 + this.phase) : 0; }
  xOf(o) { return o.px ?? o.x + (this.kind === 'wind' ? this.W * 0.1 * (this.sway(this.clock) - this.sway(o.t)) : 0); }
  sway(t) { return -Math.cos((t / GUST) * Math.PI * 2 + this.phase); } // (the gust's way: its slope is the gust)

  // ---- laying it out
  inside(x, r = this.r) { return clamp(x, r + 8, this.W - r - 8); }
  // somewhere else, that the child can get to in dt seconds
  hop(x, dt, least = 0.35) {
    const far = this.reach * dt * (least + this.rand() * (0.95 - least)), room = this.r + 8;
    const left = x - far > room, right = x + far < this.W - room;
    return this.inside(left && right ? x + (this.rand() < 0.5 ? -far : far) : left ? x - far : right ? x + far : this.W - x);
  }
  // crystals in short lines, each line somewhere else
  inLines(n, most) {
    const parts = [];
    for (let left = n; left > 0;) { let k = Math.min(left, 1 + Math.floor(this.rand() * most)); if (most > 2 && k < 2) k = Math.min(left, 2); if (left - k === 1 && most > 2) k++; parts.push(k); left -= k; }
    const step = (this.t1 - this.t0) / Math.max(1, n - 1 + (parts.length - 1) * 1.2);
    let t = this.t0, x = this.inside(this.W / 2 + (this.rand() - 0.5) * this.reach * 0.7);
    parts.forEach((k, i) => {
      if (i) { t += step * 2.2; x = this.hop(x, step * 2.2); }
      const slant = (this.rand() * 2 - 1) * this.reach * 0.4;
      for (let j = 0; j < k; j++) { if (j) { t += step; x = this.inside(x + slant * step); } this.gems.push({ t, x }); }
    });
  }
  // where the rocket is at t if it takes them all
  wayAt(t) {
    const g = this.gems;
    if (!g.length || t <= g[0].t) return g[0]?.x ?? this.W / 2;
    for (let i = 1; i < g.length; i++) if (t <= g[i].t) { const a = g[i - 1], b = g[i]; return a.x + (b.x - a.x) * clamp((t - a.t) / Math.max(1e-6, b.t - a.t), 0, 1); }
    return g[g.length - 1].x;
  }
  // rocks beside the way, some close to it
  addRocks(n, [min, max] = [0.8, 1.2]) {
    const span = this.t1 - this.t0;
    for (let k = 0; k < n; k++) for (let tries = 0; tries < 8; tries++) {
      const r = this.rock * (min + this.rand() * (max - min)), t = this.t0 - 0.1 + ((k + this.rand()) / n) * (span + 0.1);
      const hold = (r + this.ship.w * 0.5 + 12) / Math.max(1, this.plan.speed * this.H); // it is beside the rocket this long
      const xs = [-1, -0.5, 0, 0.5, 1].map((q) => this.wayAt(t + q * hold)), clear = r * 0.85 + this.ship.w * 0.42 + 10;
      const lo = Math.min(...xs) - clear, hi = Math.max(...xs) + clear; // the rocket's lane
      const left = lo - r * 0.4, right = this.W - r * 0.4 - hi;
      if (left <= 0 && right <= 0) continue;
      const goLeft = left > 0 && (right <= 0 || this.rand() * (left + right) < left), room = goLeft ? left : right, near = this.rand() < 0.55 ? Math.min(room, r * 1.6) : room;
      const x = goLeft ? lo - this.rand() * near : hi + this.rand() * near;
      if (this.rocks.some((o) => Math.hypot(o.x - x, this.way(o.t) - this.way(t)) < (o.r + r) * 1.05)) continue;
      this.rocks.push({ t, x, r, spin: (this.rand() * 2 - 1) * 1.8, look: Math.floor(this.rand() * 3) });
      break;
    }
  }
  open() { this.inLines(this.small ? 7 : 8, 3); this.addRocks(this.plan.rocks); }
  belt() { this.inLines(this.small ? 6 : 8, 2); this.addRocks(this.small ? 2 : Math.round(3 + this.plan.rocks * 1.5), [0.55, 1.45]); }
  wind() { this.open(); }
  rain() {
    const n = this.small ? 8 : 10, step = (this.t1 - this.t0) / (n - 1);
    let x = this.inside(this.W / 2 + (this.rand() - 0.5) * this.reach * 0.6);
    for (let k = 0; k < n; k++) { if (k) x = this.hop(x, step, 0.2); this.gems.push({ t: this.t0 + k * step, x, treat: Math.floor(this.rand() * 24), turn: (this.rand() * 2 - 1) * 0.5 }); }
  }
  // one long line, winding down the screen
  trail() {
    const n = this.small ? 9 : 12, w = (Math.PI * 2) / (this.small ? 3.4 : 2.5), a = Math.min(this.W * 0.34, (this.reach * 0.85) / w), side = this.rand() < 0.5 ? -1 : 1;
    this.curve = (t) => this.W / 2 + side * a * Math.sin(w * (t - this.t0) + 0.5);
    for (let k = 0; k < n; k++) { const t = this.t0 + ((this.t1 - this.t0) * k) / (n - 1); this.gems.push({ t, x: this.curve(t) }); }
    this.addRocks(this.small ? 0 : Math.round(this.plan.rocks * 0.7));
  }
  // bands from one side of the screen to the other, with a gap; crystals show the way through
  rings() {
    const n = this.small ? 2 : 3, span = this.t1 - this.t0, first = this.t0 + span * 0.16, step = (span * 0.74) / (n - 1), each = 3;
    this.gap = Math.max(this.ship.w * 2.3, this.W * (this.small ? 0.42 : 0.34 - 0.1 * this.plan.pilot));
    const edge = Math.min(this.W / 2, this.gap / 2 + 12);
    let x = clamp(this.W / 2 + (this.rand() - 0.5) * this.reach * 0.6, edge, this.W - edge);
    for (let k = 0; k < n; k++) {
      const t = first + k * step;
      if (k) x = clamp(this.hop(x, step * 0.72, 0.5), edge, this.W - edge);
      this.bands.push({ t, x, gap: this.gap, thick: Math.min(this.H, this.W) * 0.1 });
      for (let j = 0; j < each; j++) this.gems.push({ t: t + (j - 1) * Math.min(0.16, step * 0.14), x });
    }
    this.gems.sort((a, b) => a.t - b.t);
  }
  // a picture made of crystals: too wide to fly through all of it, so the rocket's magnet is on
  figure(name) {
    const f = FIGURES[name] || FIGURES.star, w = Math.min(this.W * 0.74, this.H * 0.62), h = w * f.h, from = this.way(this.t0 + 0.05);
    const fit = Math.min(1, (this.way(this.t1) - from) / h); // (a slow flight: a smaller one)
    this.gems = f.at.map(([x, y]) => { const px = from + (1 - y) * h * fit; let t = this.t0; while (this.way(t) < px) t += 0.004; return { t, x: this.W / 2 + (x - 0.5) * w * fit, still: true }; });
    this.lines = f.lines;
    this.magnet = true;
    this.pull = Math.max(this.ship.w * 1.5, w * fit * 0.42);
  }
  addMagnet() {
    const t = this.t0 + (this.t1 - this.t0) * (0.12 + this.rand() * 0.2), way = this.wayAt(t), off = this.grab * 1.25;
    const side = way + off < this.W - this.r * 1.6 && (way - off < this.r * 1.6 || this.rand() < 0.5) ? 1 : -1;
    this.extra = { t, x: this.inside(way + side * off, this.r * 1.5), r: this.r * 1.5 };
    this.rocks = this.rocks.filter((o) => Math.hypot(o.x - this.extra.x, this.way(o.t) - this.way(t)) > o.r + this.r * 2.4 + this.ship.w * 0.5);
  }

  // ---- flying it
  // Moves on by dt seconds, the rocket toward aim (px). Returns what happened: ['gem', o, x, y, how many in a row], ['bonus', in a
  // row], ['magnet', x, y], ['bump', x, y, o].
  step(dt, aim = this.aim) {
    const out = [], { ship } = this, was = this.shipX;
    this.clock += dt;
    this.aim = aim;
    this.shipX = clamp(was + (aim - was) * (1 - Math.exp(-11 * dt)), ship.w / 2, this.W - ship.w / 2);
    this.lean += (clamp((this.shipX - was) / Math.max(dt, 1e-3) / this.W * 14, -17, 17) + this.gust() * 5 - this.lean) * (1 - Math.exp(-9 * dt)); // degrees
    const X = this.shipX, Y = ship.y, reach = this.pull || Math.max(ship.w * 1.9, Math.min(this.W, this.H) * 0.3);
    for (const o of this.gems) {
      if (o.gone) continue;
      let x = this.xOf(o), y = this.yOf(o);
      if (y < -this.r * 2) continue;
      if (this.magnet) { // drawn to the rocket, faster the nearer it is
        const d = Math.hypot(X - x, Y - y);
        if (d < reach && y > 0) { const k = Math.min(1, ((0.9 + 1.5 * (1 - d / reach)) * Math.min(this.W, this.H) * dt) / Math.max(1, d)); x = o.px = x + (X - x) * k; y = o.py = y + (Y - y) * k; }
        else if (o.py != null) o.py = y += this.way(this.clock) - this.way(this.clock - dt);
      }
      if (Math.hypot(x - X, y - Y) < this.grab) {
        o.gone = o.got = true; this.caught++; this.row++;
        out.push(['gem', o, x, y, this.row]);
        if (this.row % IN_A_ROW === 0) { this.bonus += BONUS; out.push(['bonus', this.row]); }
      } else if (y > Y + this.grab + this.r) { o.missed = true; if (y > this.H + this.r * 2) o.gone = true; if (!o.told) { o.told = true; this.row = 0; } }
    }
    for (const o of this.rocks) {
      if (o.gone) continue;
      if (o.vx) { o.px += o.vx * dt; o.py += o.vy * dt; if (o.py < -o.r * 2 || o.py > this.H + o.r * 2 || o.px < -o.r * 2 || o.px > this.W + o.r * 2) o.gone = true; continue; } // knocked away
      const x = this.xOf(o), y = this.yOf(o);
      if (y > this.H + o.r) { o.gone = true; continue; }
      if (Math.hypot(x - X, y - Y) < o.r * 0.8 + ship.w * 0.3) {
        this.bumps++; this.row = 0;
        Object.assign(o, { px: x, py: y, vx: (x < X ? -1 : 1) * this.W * 0.5, vy: -this.H * 0.14, spin: x < X ? -9 : 9 });
        out.push(['bump', (x + X) / 2, (y + Y) / 2, o]);
      }
    }
    for (const b of this.bands) {
      if (b.past || this.bandY(b, X) < Y - ship.w * 0.35) continue;
      b.past = true;
      if (Math.abs(X - b.x) > b.gap / 2 - ship.w * 0.2) { b.hit = X; this.bumps++; this.row = 0; out.push(['bump', X, Y, b]); }
    }
    const e = this.extra;
    if (e && !e.gone) { const x = this.xOf(e), y = this.yOf(e); if (Math.hypot(x - X, y - Y) < this.grab + this.r * 0.5) { e.gone = true; this.magnet = true; out.push(['magnet', x, y]); } else if (y > this.H + e.r) e.gone = true; }
    return out;
  }
  // a band bows a little, like the rings of a planet seen from close by
  bandY(b, x) { return this.yOf(b) - ((x - this.W / 2) / this.W) ** 2 * this.bow() + (this.bow() * (b.x / this.W - 0.5) ** 2); }
  bow() { return Math.min(this.W, this.H) * 0.22; }
  get done() { return this.clock >= this.plan.secs; }
  // the screen turned round, or grew
  resize(W, H, ship) {
    const k = W / this.W;
    for (const o of [...this.gems, ...this.rocks, ...this.bands, ...(this.extra ? [this.extra] : [])]) { o.x *= k; if (o.px != null) { o.px *= k; o.py *= H / this.H; } if (o.gap) o.gap *= k; }
    if (this.curve) { const was = this.curve; this.curve = (t) => was(t) * k; }
    this.shipX *= k; this.aim *= k;
    Object.assign(this, { W, H, ship });
  }
}
