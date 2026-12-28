// Draws a flight of Rocket Ride (flights.js) on the canvas over the scene (v55): crystals, what falls in their place, rocks, bands
// of ice, the wind, pictures in the sky, and a caught one on its way to the counter. The pictures are the app's own (pictures.js)
// or drawn here in the same style, in a box from -10 to 10.
import { BONUS } from './flights.js';
import { PICS, nameOf } from './pictures.js';
import { INK, p, ln, fl, ci } from './runway-kit.js';

const TAU = Math.PI * 2, W = 1.35;
const C = { // main, light, dark
  pink: ['#ff8fb8', '#ffd6e4', '#dc5a8c'], green: ['#69c86e', '#c6f2cd', '#3f9d50'], yellow: ['#ffd445', '#fff2b8', '#dc9f14'], violet: ['#a97df2', '#dfccff', '#7748c6'],
  red: ['#ef4f5f', '#ffb3ba', '#b92e44'], orange: ['#ff9d47', '#ffdcae', '#d9701e'], blue: ['#5cacf6', '#cbe6ff', '#2f7fd0'], sky: ['#8fd3ff', '#e4f5ff', '#4f9fe0'],
};
// a picture in other colors: the crystal and the raindrop are blue
const tinted = (name, [m, l, d]) => PICS[name]().replaceAll('#5cacf6', m).replaceAll('#cbe6ff', l).replaceAll('#2f7fd0', d);
const face = (y) => ci(-2.7, y, 1.05, INK) + ci(2.7, y, 1.05, INK) + ln(`M-1.5 ${y + 1.7} Q0 ${y + 3.1} 1.5 ${y + 1.7}`, INK, 1);
const jelly = ([m, l]) => p('M-8.4 6.8 C-9.4 -2.6 -6 -8.6 0 -8.6 C6 -8.6 9.4 -2.6 8.4 6.8 C7.4 9.2 5 7 3.2 8.4 C1.4 9.8 -1.4 9.8 -3.2 8.4 C-5 7 -7.4 9.2 -8.4 6.8 Z', m, W) + fl('M-5.8 -2 C-5 -5.4 -3 -7 -0.6 -7.2 C-2.8 -5.4 -4.4 -3.6 -5.8 -2 Z', l) + face(0.6);
const egg = ([m, l, d]) => p('M0 -9.6 C4.8 -9.6 7.8 -2.8 7.8 1.8 C7.8 6.6 4.4 9.6 0 9.6 C-4.4 9.6 -7.8 6.6 -7.8 1.8 C-7.8 -2.8 -4.8 -9.6 0 -9.6 Z', l, W) + ci(-2.8, -3, 1.9, m) + ci(3, 0.6, 2.3, m) + ci(-3.6, 4, 1.6, d) + ci(1, 6.2, 1.5, m) + ci(1.8, -5.6, 1.3, d);
const bubble = ([m, l]) => `<circle r="9" fill="${l}" opacity=".34"/><circle r="9" fill="none" stroke="${m}" stroke-width="1.5"/>${ln('M-6 -1.4 C-5.6 -4 -4 -5.8 -1.8 -6.4', '#fff', 1.8)}${ci(4.4, 4.6, 1.1, '#fff')}`;
const OWN = {
  gem1: () => tinted('💎', C.pink), gem2: () => tinted('💎', C.green), gem3: () => tinted('💎', C.yellow), gem4: () => tinted('💎', C.violet),
  jelly1: () => jelly(C.pink), jelly2: () => jelly(C.green), jelly3: () => jelly(C.yellow),
  egg1: () => egg(C.green), egg2: () => egg(C.violet), egg3: () => egg(C.orange),
  bubble1: () => bubble(C.sky), bubble2: () => bubble(C.pink), bubble3: () => bubble(C.yellow),
  magnet: () => `<circle r="10.8" fill="#bfe6ff" opacity=".28"/><circle r="10.8" fill="none" stroke="#dff3ff" stroke-width="1"/><g transform="translate(0 .4) scale(.62)">${PICS['🧲']()}</g>${ln('M-8.4 -2.4 C-8 -5 -6 -7.4 -3.6 -8.4', '#fff', 1.3)}`,
};
['red', 'orange', 'yellow', 'green', 'blue', 'violet'].forEach((c, i) => { OWN[`drop${i + 1}`] = () => tinted('💧', C[c]); });
export const drawingOf = (name) => (OWN[name] || PICS[nameOf(name)])();

// ---- sprites: each picture once, on a canvas of its own, with a glow round it (its size: how much of the canvas it fills)
const PX = 224, FILL = 0.62, sprites = new Map();
const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
function sprite(name, glow = null) {
  const key = name + (glow || ''), was = sprites.get(key);
  if (was) return was;
  const c = canvas(PX), g = c.getContext('2d');
  sprites.set(key, c);
  if (glow) { const r = PX / 2, f = g.createRadialGradient(r, r, r * 0.2, r, r, r); f.addColorStop(0, glow); f.addColorStop(1, glow + '00'); g.globalAlpha = 0.6; g.fillStyle = f; g.fillRect(0, 0, PX, PX); g.globalAlpha = 1; }
  const im = new Image(), s = PX * FILL;
  im.onload = () => g.drawImage(im, (PX - s) / 2, (PX - s) / 2, s, s);
  im.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-11 -11 22 22" width="${s}" height="${s}">${drawingOf(name)}</svg>`)}`;
  return c;
}
const GEM = '#6cc6ff', gem = () => sprite('💎', GEM);
// the pictures take a moment to load: get them before the flight needs them
export function warmUp(spec) { gem(); sprite('magnet', '#ff9ab0'); for (const n of spec.rain || []) sprite(n, '#ffffff'); for (let i = 0; i < 3; i++) rock(spec.rock, i); }

const ROCKS = { // the stone, its hollows, its lit edge
  stone: ['#9aa5b8', '#7c879c', '#c5cddb'], rust: ['#d18a60', '#a8623d', '#efc3a1'], ice: ['#cfe5fa', '#9fc4e8', '#ffffff'], lava: ['#6a5560', '#ff8a3d', '#8f7885'],
};
function rock(look, k) {
  const key = `rock ${look} ${k}`, was = sprites.get(key);
  if (was) return was;
  if (look === 'gear') return sprite('⚙️');
  const [stone, hollow, light] = ROCKS[look] || ROCKS.stone, px = 170, c = canvas(px), g = c.getContext('2d'), r = px / 2;
  let s = [11, 23, 37][k] * 7;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const at = Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * TAU, q = r * (0.74 + rnd() * 0.18); return [Math.cos(a) * q, Math.sin(a) * q]; });
  const shape = () => { g.beginPath(); at.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); };
  g.translate(r, r); g.lineJoin = 'round'; g.lineCap = 'round';
  shape(); g.fillStyle = stone; g.fill();
  g.save(); shape(); g.clip();
  g.strokeStyle = light; g.lineWidth = r * 0.16; g.beginPath(); at.slice(4, 8).forEach(([x, y]) => g.lineTo(x * 0.9, y * 0.9)); g.stroke();
  if (look === 'lava') { g.strokeStyle = hollow; g.lineWidth = r * 0.12; for (const [a, b] of [[0, 4], [2, 6]]) { g.beginPath(); g.moveTo(at[a][0], at[a][1]); g.quadraticCurveTo(r * (rnd() - 0.5) * 0.7, r * (rnd() - 0.5) * 0.7, at[b][0] * 0.7, at[b][1] * 0.7); g.stroke(); } }
  else { g.fillStyle = hollow; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc((rnd() - 0.45) * r, (rnd() - 0.4) * r, r * (0.1 + rnd() * 0.12), 0, TAU); g.fill(); } }
  g.restore();
  shape(); g.strokeStyle = INK; g.lineWidth = px * 0.05; g.stroke();
  sprites.set(key, c);
  return c;
}

const BANDS = {
  ice: { haze: ['246,231,200', '207,224,247'], c: ['#e7f1ff', '#cfe0f7', '#f6e7c8', '#b9cdea', '#fff6e0'] },
  dark: { haze: ['140,170,190', '110,150,175'], c: ['#8fa9bd', '#b7cbd8', '#6f8aa0', '#d5e4ec', '#a0bccb'] },
  candy: { haze: ['255,214,228', '255,242,184'], c: ['#ff8fb8', '#ffd445', '#7fdc8a', '#8fd3ff', '#c3a6f7', '#ffffff'], round: true },
};
// a band across the whole screen, all drawn at once: its pieces, with a gap to fly through
function bandCanvas(f, b, look, dpr) {
  const { haze, c: colors, round } = BANDS[look] || BANDS.ice, m = Math.min(f.W, f.H), up = f.bow() * 0.25 + b.thick * 1.3, h = up + f.bow() * 0.25 + b.thick * 1.3;
  const c = canvas(f.W * dpr, h * dpr), g = c.getContext('2d'), y = (x) => up + f.bandY(b, x) - f.yOf(b), half = b.gap / 2;
  g.scale(dpr, dpr); g.lineJoin = 'round';
  for (const [dy, i, w, o] of [[-0.42, 0, 0.42, 0.16], [0.08, 1, 0.6, 0.2], [0.52, 0, 0.36, 0.13]]) {
    g.strokeStyle = `rgba(${haze[i]},${o})`; g.lineWidth = b.thick * w; g.beginPath();
    for (let x = -20; x <= f.W + 20; x += 20) g.lineTo(x, y(x) + dy * b.thick);
    g.stroke();
  }
  g.globalCompositeOperation = 'destination-out'; // (the haze thins out toward the gap)
  const fade = g.createLinearGradient(b.x - half - b.thick * 0.6, 0, b.x + half + b.thick * 0.6, 0), k = (b.thick * 0.6) / (b.gap + b.thick * 1.2);
  fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(k, '#000'); fade.addColorStop(1 - k, '#000'); fade.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = fade; g.fillRect(b.x - half - b.thick * 0.6, 0, b.gap + b.thick * 1.2, h);
  g.globalCompositeOperation = 'source-over';
  const bits = [], n = Math.round((f.W / m) * 210), R = Math.random;
  for (let i = 0; i < n; i++) { const x = R() * (f.W + 40) - 20, r = m * (0.007 + R() * R() * (round ? 0.019 : 0.022)); if (Math.abs(x - b.x) > half + r) bits.push([x, y(x) + (R() + R() + R() - 1.5) * b.thick * 0.86, r]); }
  bits.sort((a, q) => a[2] - q[2]);
  g.strokeStyle = INK;
  for (const [x, v, r] of bits) {
    g.beginPath();
    if (round) g.arc(x, v, r, 0, TAU); else for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU, q = r * (0.78 + R() * 0.34); g.lineTo(x + Math.cos(a) * q * 1.12, v + Math.sin(a) * q); }
    g.closePath();
    g.fillStyle = colors[Math.floor(R() * colors.length)]; g.fill();
    g.lineWidth = Math.max(1, r * 0.17); g.stroke();
  }
  return { c, up, h };
}

const RAINBOW = ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#5cacf6', '#a97df2'];

// Draws one flight, frame by frame. counter: where the caught ones go ({ x, y }); home(n): n more have got there.
export class FlightArt {
  constructor(flight, spec, { dpr = 1, counter, home }) {
    Object.assign(this, { f: flight, spec, dpr, counter, home });
    this.t = 0; this.going = []; this.bits = [];
    this.bands = new Map(flight.bands.map((b) => [b, bandCanvas(flight, b, spec.band, Math.min(dpr, 1.5))]));
    this.streaks = flight.kind === 'wind' ? Array.from({ length: 22 }, () => ({ x: Math.random(), y: Math.random(), l: 0.5 + Math.random(), v: 0.6 + Math.random() * 0.8 })) : [];
  }
  nameOf(o) { const r = this.spec.rain; return o.treat != null && r ? r[o.treat % r.length] : null; }
  spriteOf(o) { const n = this.nameOf(o); return n ? sprite(n, '#ffffff') : gem(); }
  put(g, c, x, y, r, turn = 0) { const s = (r * 2) / FILL; if (turn) { g.save(); g.translate(x, y); g.rotate(turn); g.drawImage(c, -s / 2, -s / 2, s, s); g.restore(); } else g.drawImage(c, x - s / 2, y - s / 2, s, s); }

  // what happened (flights.js step)
  caught(o, x, y) { this.going.push({ c: this.spriteOf(o), x, y, r: this.f.r, t: 0, n: 1 }); this.spark(x, y, 6, '#bfe8ff'); }
  bonus() { for (let i = 0; i < BONUS; i++) this.going.push({ c: gem(), x: this.f.shipX + (i ? 26 : -26), y: this.f.ship.y - 20, r: this.f.r * 0.8, t: -0.1 * i, n: 1 }); }
  crash(x, y, o) { this.spark(x, y, 9, o.gap ? '#e7f1ff' : '#ffd9a0', 1.6); }
  spark(x, y, n, color, big = 1) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (70 + Math.random() * 120) * big; this.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, r: (2 + Math.random() * 2.5) * big, color }); } }
  // the flight is over: the ones still on their way are there
  settle() { const n = this.going.reduce((a, o) => a + o.n, 0); this.going = []; if (n) this.home(n); }

  draw(g, dt) {
    const { f } = this, H = f.H, W2 = f.W;
    this.t += dt;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, g.canvas.width, g.canvas.height);
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (this.streaks.length) this.wind(g, dt);
    if (f.curve) this.ribbon(g);
    for (const [b, k] of this.bands) { const y = f.yOf(b); if (y > -k.h && y - k.up < H) g.drawImage(k.c, 0, y - k.up, W2, k.h); }
    if (f.lines.length) this.lines(g);
    for (const o of f.rocks) { const y = f.yOf(o); if (o.gone || y < -o.r * 1.2) continue; o.turn = (o.turn || 0) + o.spin * dt; const c = rock(this.spec.rock, o.look), x = f.xOf(o), s = this.spec.rock === 'gear' ? o.r / FILL * 1.05 : o.r * 1.08; g.save(); g.translate(x, y); g.rotate(o.turn); g.drawImage(c, -s, -s, s * 2, s * 2); g.restore(); }
    for (const o of f.gems) {
      if (o.gone) continue;
      const y = f.yOf(o), treat = o.treat != null && this.spec.rain;
      if (y < -f.r * 2) continue;
      g.globalAlpha = o.missed ? 0.45 : 1;
      const x = f.xOf(o) + (treat ? Math.sin(this.t * 3 + o.treat) * f.r * 0.16 : 0);
      this.put(g, this.spriteOf(o), x, y, f.r * (treat ? 1.32 : 1.12) * (1 + 0.06 * Math.sin(this.t * 7 + o.x)), treat ? o.turn + Math.sin(this.t * 2.4 + o.treat) * 0.22 : 0);
      g.globalAlpha = 1;
    }
    const e = f.extra;
    if (e && !e.gone) this.put(g, sprite('magnet', '#ff9ab0'), f.xOf(e), f.yOf(e), e.r * (1 + 0.05 * Math.sin(this.t * 6)));
    if (f.magnet) this.pull(g);
    this.effects(g, dt);
  }
  // the wind: streaks that go the way it blows, longer the harder it does
  wind(g, dt) {
    const { f } = this, gust = f.gust();
    g.strokeStyle = '#eaf4ff';
    for (const s of this.streaks) {
      s.x = (s.x + gust * s.v * dt * 1.5 + 2) % 1; s.y = (s.y + dt * 0.12) % 1;
      const l = gust * s.l * f.W * 0.24, x = (s.x * 1.4 - 0.2) * f.W, y = s.y * f.H;
      if (Math.abs(l) < 6) continue;
      g.globalAlpha = Math.min(0.42, Math.abs(gust) * 0.45); g.lineWidth = 2 + s.l * 2.2;
      g.beginPath(); g.moveTo(x - l, y); g.quadraticCurveTo(x - l * 0.4, y - 10 * s.l, x, y); g.stroke();
      if (s.l > 1.1) { const q = Math.sign(l) * 9 * s.l; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + q * 1.6, y, x + q * 1.5, y - 17 * s.l, x + q * 0.4, y - 13 * s.l); g.stroke(); } // the wind's curl
    }
    g.globalAlpha = 1;
  }
  // the line that a trail follows: a comet's tail, a rainbow, or just a faint glow
  ribbon(g) {
    const { f, spec } = this, at = [], from = Math.max(f.t0 - 0.6, f.clock - 0.6), to = Math.min(f.t1 + 0.5, f.clock + 3);
    for (let t = from; t <= to; t += 0.06) at.push([f.curve(t), f.yOf({ t })]);
    if (at.length < 3) return;
    const line = (w, style, o, dx = 0) => { g.globalAlpha = o; g.strokeStyle = style; g.lineWidth = w; g.beginPath(); at.forEach(([x, y]) => g.lineTo(x + dx, y)); g.stroke(); };
    if (spec.ribbon === 'rainbow') RAINBOW.forEach((c, i) => line(f.r * 0.62, c, 0.75, (i - 2.5) * f.r * 0.56));
    else if (spec.tail) { line(f.r * 3.4, '#a5d8ff', 0.16); line(f.r * 2, '#d3efff', 0.2); line(f.r * 0.7, '#ffffff', 0.32); }
    else line(f.r * 0.5, '#9fd8ff', 0.22);
    g.globalAlpha = 1;
  }
  // a picture in the sky: lines between the crystals that are still there
  lines(g) {
    const { f } = this;
    g.strokeStyle = '#cfe6ff'; g.lineWidth = Math.max(2, f.r * 0.13); g.globalAlpha = 0.6;
    for (const [a, b] of f.lines) { const p1 = f.gems[a], p2 = f.gems[b]; if (p1.gone || p2.gone || p1.px != null || p2.px != null) continue; g.beginPath(); g.moveTo(p1.x, f.yOf(p1)); g.lineTo(p2.x, f.yOf(p2)); g.stroke(); }
    g.globalAlpha = 1;
  }
  pull(g) {
    const { f } = this, x = f.shipX, { y } = f.ship, r = f.pull || Math.max(f.ship.w * 1.9, Math.min(f.W, f.H) * 0.3), q = 1 + 0.03 * Math.sin(this.t * 8);
    const glow = g.createRadialGradient(x, y, r * 0.3, x, y, r);
    glow.addColorStop(0, 'rgba(255,154,176,0)'); glow.addColorStop(1, 'rgba(255,154,176,.2)');
    g.fillStyle = glow; g.beginPath(); g.arc(x, y, r * q, 0, TAU); g.fill();
    g.strokeStyle = '#ffc2cf'; g.lineWidth = 3; g.globalAlpha = 0.65;
    for (let i = 0; i < 6; i++) { const a = this.t * 1.7 + (i * TAU) / 6; g.beginPath(); g.arc(x, y, r * q, a, a + 0.55); g.stroke(); }
    g.globalAlpha = 1;
  }
  // caught ones on their way to the counter, and sparks
  effects(g, dt) {
    const GO = 0.5, { x: cx, y: cy } = this.counter;
    let there = 0;
    this.going = this.going.filter((o) => {
      o.t += dt;
      if (o.t >= GO) { there += o.n; return false; }
      const u = Math.max(0, o.t) / GO, e = u * u * (3 - 2 * u), mx = (o.x + cx) / 2 + (o.x < cx ? -60 : 60), my = Math.min(o.y, cy) + (o.y - cy) * 0.25;
      const x = (1 - e) ** 2 * o.x + 2 * (1 - e) * e * mx + e * e * cx, y = (1 - e) ** 2 * o.y + 2 * (1 - e) * e * my + e * e * cy;
      this.put(g, u > 0.45 ? gem() : o.c, x, y, o.r * (1.25 - 0.65 * e)); // (what rained turns into a crystal on the way)
      return true;
    });
    if (there) this.home(there);
    this.bits = this.bits.filter((b) => {
      b.t += dt;
      if (b.t > 0.4) return false;
      b.x += b.vx * dt; b.y += b.vy * dt;
      g.globalAlpha = 1 - b.t / 0.4; g.fillStyle = b.color; g.beginPath(); g.arc(b.x, b.y, b.r, 0, TAU); g.fill();
      return true;
    });
    g.globalAlpha = 1;
  }
}
