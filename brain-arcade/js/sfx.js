// Sound effects made on the fly with Web Audio (no files to download), and the one audio chain
// that the effects and the music (js/music.js) share.
//
// One AudioContext for everything: iOS allows only a few, and wants them started from a tap.
// app.js calls unlockAudio() on the first touch; after that any tap wakes the context again if iOS
// has suspended it (the app sent to the background, a call).
//
// The chain: effects and music → master → a gentle compressor (forty bubble pops at once must not
// clip) → a soft ceiling at -1.4 dBFS (the last safety net) → speakers. A small room reverb (an
// impulse response made here, not a file) is shared: sounds send a little of themselves to it.
//
// Each sound is a few small layers: tones with short pitch envelopes (a "pok" drops, a "plip"
// rises), FM bells, marimba-like bars and filtered noise. Bubble pops come many to the second, so
// they stay cheap: two sources and four other nodes each, on shared pan and reverb buses.
import { seeded } from './rng.js';

let live = null;    // the shared chain, made on the first tap (or the first sound)
let player = null;  // the effects, playing on it
let on = true;      // effects on/off (the grown-ups' setting)
let fxVol = 1;      // effects volume (1 = as designed)
const waiting = []; // things waiting for the chain (music.js)

export const setSfx = (v) => { on = !!v; };
export function setSfxVolume(v) {
  fxVol = Math.max(0, Math.min(2, +v || 0));
  if (live) for (const g of [live.fx.dry, live.fx.wet]) g.gain.setTargetAtTime(fxVol, live.ctx.currentTime, 0.02);
}

function chain() {
  if (live || typeof window === 'undefined') return live;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try { live = makeBus(new AC()); } catch { return null; }
  live.fx.dry.gain.value = live.fx.wet.gain.value = fxVol;
  player = makeSfx(live);
  for (const fn of waiting.splice(0)) { try { fn(live); } catch { /* ignore */ } }
  return live;
}

// Starts the context if it isn't running. Inside a tap, a 1-sample silent sound is what unlocks Web
// Audio on older iOS.
function wake() {
  const c = live?.ctx;
  if (!c || c.state === 'running' || c.state === 'closed') return;
  try {
    c.resume().catch(() => {});
    const s = c.createBufferSource();
    s.buffer = c.createBuffer(1, 1, c.sampleRate);
    s.connect(c.destination);
    s.start(0);
  } catch { /* ignore */ }
}
let armed = false;
export function unlockAudio() {
  try {
    if (!chain()) return;
    wake();
    if (!armed && typeof document !== 'undefined') {
      // iOS counts the end of a touch (not its start) as the tap that may start audio, and can
      // suspend it later (the app in the background, a call): these wake it again
      armed = true;
      for (const ev of ['pointerup', 'touchend', 'click', 'keydown']) document.addEventListener(ev, wake, { capture: true, passive: true });
    }
  } catch { /* ignore */ }
}

// The shared chain, for the music: { ctx, master, verb, out }, or null before the first tap.
export const getAudio = () => live;
// Calls fn(chain) once the chain exists (at once, if it already does).
export function onAudio(fn) { if (live) fn(live); else waiting.push(fn); }

const play = (name, ...args) => {
  if (!on) return;
  const b = live || chain();
  if (!b) return;
  if (b.ctx.state !== 'running') wake();
  try { player[name](...args); } catch { /* a sound must never break the game */ }
};

export const sfx = {
  tap: () => play('tap'),
  pop: () => play('pop'),
  good: () => play('good'),
  bad: () => play('bad'),
  soft: () => play('soft'),
  star: () => play('star'),
  whoosh: () => play('whoosh'),
  chomp: () => play('chomp'),
  jump: () => play('jump'),
  boost: () => play('boost'),
  move: () => play('move'),
  capture: () => play('capture'),
  check: () => play('check'),
  win: () => play('win'),
  // a quick rising "plip"; k climbs a pentatonic scale (Rocket Ride's stars, grabbed in a row)
  bubble: (k = 0) => play('bubble', k),
  // a popped soap bubble, like bubble wrap. small: 0 for the biggest bubble (fuller, lower) to 1
  // for the smallest (crisp)
  snap: (small = 1) => play('snap', small),
  fizz: () => play('fizz'), // a bubble that pops by itself
  friend: () => play('friend'),
  giggle: () => play('giggle'),
  bump: () => play('bump'),
  crack: () => play('crack'),
};

// ---- the chain

// The compressor adds make-up gain of its own (the Web Audio spec's: 0.6 × the gain it takes off a
// full-scale signal, about +5 dB with these settings); TRIM takes it back off, so anything below
// the threshold passes at its own level. Measured with drafts/sound-check.mjs chain.
const TRIM = 0.554;
const CEIL = 0.85;  // the soft ceiling: nothing comes out louder than -1.4 dBFS
const RANGE = 4;    // the ceiling's curve covers input up to +12 dBFS

// The chain on any context (an OfflineAudioContext for checks): effects and music go into
// master; anything sent to verb gets the room. ceiling: false leaves off the soft ceiling (so a
// check can see what the compressor alone does).
export function makeBus(ctx, destination = ctx.destination, { ceiling = true } = {}) {
  const gain = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const master = gain(1);
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 8;
  comp.attack.value = 0.002; comp.release.value = 0.16;
  const trim = gain(TRIM);
  master.connect(comp); comp.connect(trim);
  let out = trim;
  if (ceiling) {
    const pre = gain(1 / RANGE), shaper = ctx.createWaveShaper();
    shaper.curve = ceilingCurve();
    shaper.oversample = 'none';
    trim.connect(pre); pre.connect(shaper);
    out = shaper;
  }
  out.connect(destination);
  const verb = gain(1), conv = ctx.createConvolver();
  conv.normalize = false;
  conv.buffer = room(ctx);
  verb.connect(conv); conv.connect(master);
  // effects: dry through one of three pan positions, and three amounts of room
  const dry = gain(1), wet = gain(1);
  dry.connect(master); wet.connect(verb);
  const pans = [-0.4, 0, 0.4].map((p) => {
    if (!ctx.createStereoPanner) return dry;
    const n = ctx.createStereoPanner();
    n.pan.value = p;
    n.connect(dry);
    return n;
  });
  const sends = [0.1, 0.22, 0.45].map((v) => { const n = gain(v); n.connect(wet); return n; });
  return { ctx, master, verb, out, comp, noise: noiseBuffer(ctx), fx: { dry, wet, pans, sends, waves: {} } };
}

// y = CEIL·tanh(x / CEIL): the same as the input when quiet, never above CEIL however loud
function ceilingCurve() {
  const n = 4096, c = new Float32Array(n);
  for (let i = 0; i < n; i++) c[i] = CEIL * Math.tanh(((i / (n - 1)) * 2 - 1) * RANGE / CEIL);
  return c;
}

// A small, warm room: stereo noise fading out over about 1.3 s, darker as it fades, a few early
// echoes different in each ear. Each ear has unit energy, so the send gains set how much room.
function room(ctx, seconds = 1.4) {
  const sr = ctx.sampleRate, n = Math.floor(sr * seconds), buf = ctx.createBuffer(2, n, sr), r = seeded(1208);
  const pre = Math.floor(sr * 0.008);
  let energy = 0;
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let lp = 0;
    for (let i = pre; i < n; i++) {
      const t = (i - pre) / sr;
      lp += (0.7 * Math.exp(-t * 2.5) + 0.1) * ((r() * 2 - 1) - lp);
      d[i] = lp * Math.exp(-t * 5.3);
    }
    for (const [ms, v] of ch ? [[9, 0.5], [17, -0.35], [29, 0.25]] : [[11, 0.45], [21, -0.3], [33, 0.22]]) d[Math.floor((sr * ms) / 1000)] += v * 0.25;
    for (let i = 0; i < n; i++) energy += d[i] * d[i];
  }
  const k = 1 / Math.sqrt(energy / 2);
  for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < n; i++) d[i] *= k; }
  return buf;
}

function noiseBuffer(ctx) {
  const n = Math.floor(ctx.sampleRate * 1.5), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), r = seeded(77);
  for (let i = 0; i < n; i++) d[i] = r() * 2 - 1;
  return b;
}

const WAVES = { // harmonic amplitudes for a few soft tones
  soft: [1, 0.28, 0.1, 0.04],
  reed: [1, 0.5, 0.3, 0.18, 0.1, 0.06],
  warm: [1, 0.3, 0.14, 0.07, 0.04, 0.02],
};

const PENTA = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 2093, 2349, 2637];

// ---- the sounds

// The effects on a chain from makeBus. clock() gives the time a sound starts (now, unless a check
// wants them spread out); seed fixes the little random variations (for checks).
export function makeSfx(bus, { seed = Date.now(), clock = null } = {}) {
  const { ctx } = bus, F = bus.fx, rnd = seeded(seed);
  const now = clock || (() => ctx.currentTime);
  const jit = (x) => 1 + (rnd() * 2 - 1) * x;
  // a gain for an envelope, silent until its envelope starts: a source can start a sub-sample
  // early, and a gain still at its default of 1 lets that first sample through as a click
  const vca = () => { const g = ctx.createGain(); g.gain.value = 0; return g; };

  function wave(name) {
    if (F.waves[name]) return F.waves[name];
    const h = WAVES[name], real = new Float32Array(h.length + 1), imag = new Float32Array(h.length + 1);
    h.forEach((v, i) => { imag[i + 1] = v; });
    return (F.waves[name] = ctx.createPeriodicWave(real, imag));
  }
  // dry to a pan position (0 left, 1 centre, 2 right) and, if wet ≥ 0, a little to the room (0-2: more)
  function out(node, pan = 1, wet = -1) {
    node.connect(F.pans[pan] || F.pans[1]);
    if (wet >= 0) node.connect(F.sends[wet]);
  }
  // up to peak in a seconds, held, then an exponential fall that is 60 dB down d later; returns that time
  function env(p, t, peak, a, d, hold = 0) {
    p.setValueAtTime(0, t);
    p.linearRampToValueAtTime(peak, t + a);
    if (hold) p.setValueAtTime(peak, t + a + hold);
    p.setTargetAtTime(0, t + a + hold, d / 6.9);
    return t + a + hold + d;
  }
  // a tone: f (Hz), gliding to `to` over glide seconds
  function tone(t, f, { type = 'sine', w = null, to = 0, glide = 0.05, peak = 0.2, a = 0.003, d = 0.2, hold = 0, pan = 1, wet = -1, detune = 0 } = {}) {
    const o = ctx.createOscillator(), g = vca();
    if (w) o.setPeriodicWave(wave(w)); else o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + glide);
    if (detune) o.detune.value = detune;
    const end = env(g.gain, t, peak, a, d, hold);
    o.connect(g); out(g, pan, wet);
    o.start(t); o.stop(end + 0.03);
    return o;
  }
  // an FM bell: a sine whose pitch is wobbled by another at ratio × its frequency. The wobble
  // (bright, clangy) dies away in `bright` seconds and leaves a purer ring.
  function bell(t, f, { ratio = 3.5, beta = 1.3, bright = 0.08, peak = 0.08, a = 0.002, d = 0.8, pan = 1, wet = 1 } = {}) {
    const c = ctx.createOscillator(), m = ctx.createOscillator(), mg = vca(), g = vca();
    c.frequency.value = f; m.frequency.value = f * ratio;
    const dev = beta * f * ratio;
    mg.gain.setValueAtTime(dev, t);
    mg.gain.setTargetAtTime(dev * 0.05, t, bright);
    m.connect(mg); mg.connect(c.frequency);
    const end = env(g.gain, t, peak, a, d);
    c.connect(g); out(g, pan, wet);
    c.start(t); m.start(t); c.stop(end + 0.03); m.stop(end + 0.03);
  }
  // a marimba-like bar: the note, and its 4th partial (the bright knock of the mallet) dying fast
  function mallet(t, f, { peak = 0.15, d = 0.45, pan = 1, wet = 0 } = {}) {
    tone(t, f, { peak, a: 0.002, d, pan, wet });
    tone(t, f * 3.93, { peak: peak * 0.3, a: 0.001, d: 0.06, pan });
  }
  // filtered noise. sweep: [[dt, Hz], ...] moves the filter; steps: [[dt, level], ...] instead of
  // the envelope make a crackle. (Q is in dB for lowpass and highpass.)
  function noise(t, { type = 'bandpass', f = 2000, sweep = null, q = 1, peak = 0.3, a = 0.001, d = 0.1, hold = 0, steps = null, pan = 1, wet = -1 } = {}) {
    const s = ctx.createBufferSource(), bq = ctx.createBiquadFilter(), g = vca();
    s.buffer = bus.noise;
    bq.type = type; bq.Q.value = q;
    bq.frequency.setValueAtTime(sweep ? sweep[0][1] : f, t);
    if (sweep) for (const [dt, hz] of sweep.slice(1)) bq.frequency.exponentialRampToValueAtTime(hz, t + dt);
    let end;
    if (steps) {
      g.gain.setValueAtTime(0, t);
      for (const [dt, v] of steps) g.gain.linearRampToValueAtTime(v * peak, t + dt);
      end = t + steps[steps.length - 1][0];
    } else end = env(g.gain, t, peak, a, d, hold);
    s.connect(bq); bq.connect(g); out(g, pan, wet);
    s.start(t, rnd() * Math.max(0, bus.noise.duration - (end - t) - 0.05));
    s.stop(end + 0.03);
  }
  // a wooden clack (chess pieces): two short resonances and a click, with a low knock
  function clack(t, k, peak) {
    tone(t, 1250 * k, { to: 1060 * k, glide: 0.012, peak, a: 0.001, d: 0.05 });
    tone(t, 2780 * k, { peak: peak * 0.4, a: 0.001, d: 0.025 });
    noise(t, { f: 3300 * k, q: 1.4, peak: peak * 1.1, a: 0.0008, d: 0.02 });
    tone(t, 190 * k, { to: 150 * k, glide: 0.04, peak: peak * 1.1, a: 0.002, d: 0.08, wet: 0 });
  }
  // a crack in an eggshell: a quick run of tiny clicks, and a woody tick
  function crackle(t, k, big) {
    noise(t, { f: 2600 / k, q: 0.9, peak: 0.45 * k, steps: [[0.001, 1], [0.006, 0.2], [0.011, 0.9], [0.018, 0.12], [0.026, 0.6], [0.036, 0.08], [0.05, 0.35], [0.08, 0]], wet: 0 });
    tone(t, 1700 / k, { to: 1100 / k, glide: 0.012, peak: 0.09 * k, a: 0.001, d: 0.035 });
    if (big) noise(t + 0.02, { type: 'lowpass', f: 1400, q: 0, peak: 0.25, a: 0.003, d: 0.16, wet: 1 });
  }

  return {
    tap() { // a soft wooden "pok", a little different each time
      const t = now(), j = jit(0.03);
      tone(t, 840 * j, { to: 560 * j, glide: 0.03, peak: 0.2, a: 0.0015, d: 0.09, wet: 0 });
      tone(t, 2180 * j, { peak: 0.045, a: 0.001, d: 0.03 });
    },
    pop() { // a balloon: a bright crack, a round thump, a cork-like "plip" and a few sparkles
      const t = now();
      noise(t, { type: 'lowpass', sweep: [[0, 9000], [0.06, 1400]], q: 2, peak: 0.5, a: 0.0015, d: 0.1, wet: 1 });
      noise(t + 0.004, { f: 700, q: 0.9, peak: 0.16, a: 0.004, d: 0.2 });
      tone(t, 150, { to: 55, glide: 0.07, peak: 0.3, a: 0.002, d: 0.13 });
      tone(t + 0.005, 520 * jit(0.05), { to: 1250, glide: 0.035, peak: 0.1, a: 0.002, d: 0.07 });
      const hi = PENTA.slice(7);
      for (let i = 0; i < 3; i++) bell(t + 0.06 + i * 0.05, hi[Math.floor(rnd() * hi.length)], { peak: 0.035, beta: 1, d: 0.35, wet: 2, pan: i });
    },
    good() { // a right answer: two bright marimba notes up a fourth, bell sparkles on top
      const t = now();
      mallet(t, 784, { peak: 0.24, d: 0.35, wet: 1 });
      mallet(t + 0.095, 1047, { peak: 0.26, d: 0.6, wet: 1 });
      bell(t + 0.095, 2093, { peak: 0.06, beta: 1.2, d: 0.7, wet: 2, pan: 2 });
      bell(t + 0.15, 2637, { peak: 0.036, beta: 1, d: 0.6, wet: 2, pan: 0 });
    },
    bad() { // a gentle "uh-oh": two soft low notes, the second sagging a little
      const t = now();
      tone(t, 294, { w: 'soft', peak: 0.17, a: 0.012, hold: 0.05, d: 0.14, wet: 0 });
      tone(t + 0.17, 247, { w: 'soft', to: 233, glide: 0.25, peak: 0.17, a: 0.012, hold: 0.06, d: 0.3, wet: 0 });
    },
    soft() { // a calm "noted": two quiet marimba notes
      const t = now();
      mallet(t, 523, { peak: 0.15, d: 0.3 });
      mallet(t + 0.085, 659, { peak: 0.15, d: 0.45 });
    },
    star() { // a star: three quick bell notes rising, one more ringing on top, and a shimmer
      const t = now();
      [1319, 1568, 2093].forEach((f, i) => bell(t + i * 0.06, f, { peak: 0.15, beta: 1.4, d: 0.55, wet: 2, pan: i }));
      bell(t + 0.2, 2637, { peak: 0.1, beta: 1, d: 0.8, wet: 2 });
      noise(t + 0.04, { sweep: [[0, 6000], [0.3, 10000]], q: 1.5, peak: 0.08, a: 0.08, d: 0.3, wet: 2 });
    },
    whoosh() { // air rushing past, left to right
      const t = now(), s = ctx.createBufferSource(), bq = ctx.createBiquadFilter(), g = vca();
      s.buffer = bus.noise;
      bq.type = 'bandpass'; bq.Q.value = 1.1;
      bq.frequency.setValueAtTime(350, t);
      bq.frequency.exponentialRampToValueAtTime(2200, t + 0.2);
      bq.frequency.exponentialRampToValueAtTime(500, t + 0.45);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.4, t + 0.18);
      g.gain.setTargetAtTime(0, t + 0.2, 0.07);
      s.connect(bq); bq.connect(g);
      if (ctx.createStereoPanner) {
        const p = ctx.createStereoPanner();
        p.pan.setValueAtTime(-0.6, t);
        p.pan.linearRampToValueAtTime(0.6, t + 0.45);
        g.connect(p); p.connect(F.dry);
      } else g.connect(F.dry);
      g.connect(F.sends[1]);
      s.start(t, rnd() * 0.8); s.stop(t + 0.7);
    },
    chomp() { // "nom nom": two bites, each a crunch, a jaw thump and a little hum
      const t = now();
      [0, 0.17].forEach((dt, i) => {
        const k = i ? 0.88 : 1;
        noise(t + dt, { f: 1600 * k, q: 0.8, peak: 0.34, steps: [[0.004, 1], [0.012, 0.25], [0.02, 0.8], [0.03, 0.15], [0.04, 0.55], [0.07, 0]] });
        tone(t + dt, 190 * k, { to: 85 * k, glide: 0.09, peak: 0.26, a: 0.004, d: 0.13 });
        tone(t + dt + 0.01, 330 * k, { w: 'soft', to: 220 * k, glide: 0.08, peak: 0.07, d: 0.1, wet: 0 });
      });
    },
    jump() { // a springy boing
      const t = now(), o = tone(t, 300, { type: 'triangle', to: 760, glide: 0.18, peak: 0.18, a: 0.004, d: 0.32, wet: 0 });
      const l = ctx.createOscillator(), lg = vca();
      l.frequency.value = 16;
      lg.gain.setValueAtTime(30, t);
      lg.gain.linearRampToValueAtTime(0, t + 0.35);
      l.connect(lg); lg.connect(o.frequency);
      l.start(t); l.stop(t + 0.37);
      tone(t, 120, { to: 70, glide: 0.06, peak: 0.14, d: 0.08 });
    },
    boost() { // the rocket's engine: a rising roar over a deep hum
      const t = now();
      noise(t, { type: 'lowpass', sweep: [[0, 260], [0.45, 2400]], q: 3, peak: 0.32, a: 0.06, hold: 0.25, d: 0.35, wet: 0 });
      tone(t, 80, { type: 'triangle', to: 240, glide: 0.5, peak: 0.08, a: 0.05, hold: 0.25, d: 0.3 });
      tone(t, 55, { to: 110, glide: 0.5, peak: 0.14, a: 0.05, hold: 0.25, d: 0.3 });
    },
    move() { // a wooden chess piece set down
      clack(now(), jit(0.02), 0.13);
    },
    capture() { // a bolder clack, the taken piece knocked aside, and a little falling "bloop"
      const t = now();
      clack(t, 1, 0.17);
      clack(t + 0.07, 1.25, 0.08);
      tone(t + 0.05, 660, { w: 'soft', to: 330, glide: 0.16, peak: 0.11, a: 0.004, d: 0.22, wet: 1 });
    },
    check() { // a clear, friendly "ding-dong"
      const t = now();
      bell(t, 880, { ratio: 2, beta: 1.1, bright: 0.12, peak: 0.27, d: 0.7, wet: 1 });
      bell(t + 0.16, 698, { ratio: 2, beta: 1.1, bright: 0.12, peak: 0.27, d: 0.9, wet: 1 });
    },
    win() { // a fanfare: a run up the chord on marimba, a ringing bell chord, a warm swell, a sparkle
      const t = now(), c = t + 0.42;
      [523, 659, 784, 1047].forEach((f, i) => mallet(t + i * 0.1, f, { peak: 0.27, d: 0.4, wet: 1, pan: [1, 0, 2, 1][i] }));
      [1047, 1319, 1568].forEach((f, i) => bell(c + i * 0.012, f, { beta: 1, peak: 0.12, d: 1.3, wet: 2, pan: i }));
      [523, 659, 784].forEach((f, i) => tone(c, f, { w: 'warm', peak: 0.075, a: 0.04, hold: 0.25, d: 0.9, wet: 1, pan: i, detune: (i - 1) * 6 }));
      bell(c + 0.18, 2093, { beta: 0.8, peak: 0.07, d: 1.1, wet: 2 });
      noise(c, { sweep: [[0, 4000], [0.7, 11000]], q: 2, peak: 0.08, a: 0.15, d: 0.6, wet: 2 });
    },
    bubble(k = 0) {
      const t = now(), f = PENTA[Math.max(0, Math.min(PENTA.length - 1, Math.floor(+k) || 0))];
      tone(t, f, { to: f * 1.5, glide: 0.06, peak: 0.27, a: 0.002, d: 0.13, wet: 1 });
      tone(t, f * 2, { to: f * 3, glide: 0.05, peak: 0.064, a: 0.002, d: 0.06 });
    },
    snap(small = 1) { // a band of noise for the snap of the film, and a short falling "pock"
      const s = Math.max(0, Math.min(1, +small || 0)), t = now(), pan = Math.floor(rnd() * 3), f = (170 + 1050 * s) * jit(0.12);
      noise(t, { f: (950 + 2700 * s) * jit(0.12), q: 1.4, peak: 0.36 + 0.12 * s, a: 0.0006, d: 0.02 + 0.035 * (1 - s), pan });
      tone(t, f, { to: f * 0.55, glide: 0.05 + 0.07 * (1 - s), peak: 0.24 - 0.09 * s, a: 0.002, d: 0.07 + 0.13 * (1 - s), pan, wet: 0 });
    },
    fizz() { // a tiny soft crackle
      noise(now(), { type: 'highpass', f: 3800, q: 0, peak: 0.15, steps: [[0.002, 1], [0.008, 0.3], [0.014, 0.7], [0.024, 0.2], [0.034, 0.45], [0.06, 0]], pan: Math.floor(rnd() * 3), wet: 0 });
    },
    friend() { // a friend found: two sparkly bell notes
      const t = now();
      bell(t, 1568, { peak: 0.19, beta: 1.3, d: 0.5, wet: 2 });
      bell(t + 0.075, 2093, { peak: 0.19, beta: 1.3, d: 0.8, wet: 2 });
    },
    giggle() { // "hee-hee-hee": little reedy notes, each bending up, the run falling
      const t = now();
      [1397, 1175, 1319, 1047, 1175, 932].forEach((f, i) => {
        tone(t + i * 0.082 + (i % 2) * 0.008, f * 0.94, { w: 'reed', to: f * 1.06, glide: 0.05, peak: 0.23 - i * 0.012, a: 0.006, d: 0.075, wet: 0, pan: [1, 0, 2][i % 3] });
      });
    },
    bump() { // a soft rubbery bonk
      const t = now();
      tone(t, 210, { to: 90, glide: 0.12, peak: 0.28, a: 0.003, d: 0.2, wet: 0 });
      tone(t, 420, { w: 'soft', to: 170, glide: 0.1, peak: 0.08, d: 0.12 });
      noise(t, { type: 'lowpass', f: 700, q: 0, peak: 0.24, a: 0.002, d: 0.07 });
    },
    crack() { // an egg cracking: three crackles, each bigger
      const t = now();
      crackle(t, 0.8);
      crackle(t + 0.22, 0.9);
      crackle(t + 0.5, 1.15, true);
    },
  };
}
