// Background music, made as it plays (Web Audio, no files): a quiet, calm tune for each part of
// the game, never the same short loop.
//
// Each theme has its own tempo, key, chords and instruments (home: a warm electric piano; balloons:
// marimba and glockenspiel up high in a lilting 3/4; monster: a bouncy plucked bass with little
// chord stabs; rocket: slow sweeping pads, a deep hum and bells that echo; chess: a soft felt piano
// and slow broken chords). The music comes in sections of 8 bars. Each section picks which
// instruments play, two chord progressions and where the tune comes in: two-bar phrases with
// rests between them, made up as it goes (a walk through the scale, an arch up and down, chord
// tones on the strong beats) from a seeded random generator, kept for 16 bars and varied, then
// replaced. The theme's own short tune opens it and comes back every 32 bars, so each is
// recognizable.
//
// It plays on the effects' chain (sfx.js: one AudioContext, the shared reverb and limiter), and
// only once a tap has unlocked audio. A lookahead scheduler (a 60 ms timer, notes placed on the
// AudioContext's clock 0.35 s ahead) keeps it steady; a few voices at a time.
//
//   music.play('home')   crossfades from whatever is playing; the same theme keeps playing
//   music.stop()         fades out; nothing is left running
//   music.duck(true)     the voice is talking: down to 25% within ~0.15 s; duck(false): back
//                        up over ~1 s, after a 0.5 s pause (so the gaps in a line don't pump)
//   music.pause() / music.resume()   the page is hidden / shown
//   music.setOn(false)   off (play() still remembers the theme for setOn(true))
//   music.setVolume(v)   1 = as designed
// createMusic(chain, { seed, timers: false }) makes another player on any chain (say, an
// OfflineAudioContext's from makeBus), driven by scheduleUntil(t) instead of a timer.
import { getAudio, onAudio } from './sfx.js';
import { seeded } from './rng.js';

const MAJOR = [0, 2, 4, 5, 7, 9, 11], PENTA = [0, 2, 4, 7, 9], LYDIAN = [0, 2, 4, 6, 7, 9, 11], DORIAN = [0, 2, 3, 5, 7, 9, 10];

// tonic: the MIDI note the theme's tune starts from; harmony: the scale its chords come from
// (progressions are its degrees, from 0); scale: the notes the tune uses; motif: the theme's own
// tune, [scale step from the tonic, length in eighths], null for a rest (two bars, written over
// the first two chords of progs[0]); textures: [weight, the parts that play] for each section.
export const THEMES = {
  home: { // warm: a soft electric piano over a warm pad, F major
    bpm: 84, meter: 4, swing: 0, tonic: 65, harmony: MAJOR, scale: PENTA,
    progs: [[0, 5, 3, 4], [0, 3, 0, 4], [5, 3, 0, 4], [0, 2, 3, 4], [3, 4, 2, 5]], chordBars: 1,
    motif: [[3, 2], [2, 2], [0, 2], [1, 1], [2, 5], [null, 4]],
    lead: { inst: 'ep', lo: 62, hi: 81, style: 'calm' },
    pad: { lo: 53, hi: 72, attack: 0.7, release: 1.6, color: 0.35, w: 'warm', detune: 6 },
    bass: { inst: 'bass', pattern: 'halves', lo: 40 },
    arp: { inst: 'mallet', pattern: 'rolling', lo: 60, hi: 79 },
    intro: 'pad bass',
    textures: [[3, 'pad bass lead'], [2, 'pad bass lead arp'], [2, 'pad bass arp'], [1, 'pad lead']],
    mix: { lead: { gain: 1, send: 0.3 }, pad: { gain: 0.33, send: 0.35, lp: 1700 }, bass: { gain: 0.25, send: 0.03 }, arp: { gain: 0.42, send: 0.3 } },
    level: 0.45,
  },
  balloons: { // light and airy: marimba and glockenspiel up high, a lilting 3/4, D major
    bpm: 96, meter: 3, swing: 0, tonic: 74, harmony: MAJOR, scale: PENTA,
    progs: [[0, 3, 4, 0], [0, 4, 5, 3], [3, 0, 4, 0], [0, 5, 3, 4]], chordBars: 1,
    motif: [[0, 1], [1, 1], [2, 2], [3, 2], [4, 2], [3, 2], [null, 2]],
    lead: { inst: 'mallet', lo: 69, hi: 88, style: 'airy' },
    pad: { lo: 62, hi: 79, attack: 0.9, release: 1.5, color: 0.25, w: 'air', detune: 5 },
    bass: { inst: 'pluckBass', pattern: 'waltz', lo: 40 },
    arp: { inst: 'glock', pattern: 'sparkle', lo: 81, hi: 96, p: 0.2 },
    intro: 'pad bass',
    textures: [[3, 'pad bass lead arp'], [2, 'pad bass lead'], [2, 'bass lead arp'], [1, 'pad bass arp']],
    mix: { lead: { gain: 1, send: 0.3 }, pad: { gain: 0.3, send: 0.4, lp: 2400 }, bass: { gain: 0.5, send: 0.05 }, arp: { gain: 1.4, send: 0.5 } },
    level: 0.47,
  },
  monster: { // bouncy: a playful plucked bass, marimba, chord stabs and a shaker, C major, swung
    bpm: 100, meter: 4, swing: 0.17, tonic: 72, harmony: MAJOR, scale: PENTA,
    progs: [[0, 0, 3, 4], [0, 5, 3, 4], [0, 3, 4, 0], [5, 3, 4, 4], [3, 3, 0, 4]], chordBars: 1,
    motif: [[0, 1], [0, 1], [2, 1], [3, 1], [4, 2], [3, 2], [null, 2], [2, 1], [0, 5]],
    lead: { inst: 'mallet', lo: 64, hi: 84, style: 'bouncy' },
    pad: { lo: 55, hi: 72, attack: 0.5, release: 1.0, color: 0, w: 'warm', detune: 6 },
    bass: { inst: 'pluckBass', pattern: 'bounce', lo: 40 },
    comp: { inst: 'pluck', lo: 60, hi: 74 },
    perc: { p: 0.85 },
    intro: 'bass comp',
    textures: [[3, 'bass comp lead perc'], [2, 'bass comp lead'], [2, 'bass lead perc'], [1, 'bass comp perc pad']],
    mix: { lead: { gain: 1, send: 0.25 }, bass: { gain: 0.8, send: 0.03 }, comp: { gain: 1.3, send: 0.2, lp: 2600 }, perc: { gain: 1.4, send: 0.1 }, pad: { gain: 0.2, send: 0.3, lp: 1500 } },
    level: 0.43,
  },
  rocket: { // spacey: slow sweeping pads, a deep hum, bells with echoes, Eb lydian
    bpm: 72, meter: 4, swing: 0, tonic: 63, harmony: LYDIAN, scale: LYDIAN,
    progs: [[0, 1, 0, 1], [0, 1, 5, 4], [5, 1, 0, 0], [0, 4, 5, 1]], chordBars: 2,
    motif: [[2, 4], [3, 2], [4, 2], [6, 8]],
    lead: { inst: 'glass', lo: 67, hi: 86, style: 'sparse' },
    pad: { lo: 51, hi: 72, attack: 1.8, release: 2.6, color: 0.6, w: 'warm', detune: 9, lfo: [0.06, 450] },
    bass: { inst: 'sub', pattern: 'drone', lo: 39 },
    arp: { inst: 'twinkle', pattern: 'twinkle', lo: 79, hi: 96, p: 0.14 },
    intro: 'pad bass',
    textures: [[3, 'pad bass lead arp'], [2, 'pad bass arp'], [2, 'pad lead arp'], [1, 'pad bass lead']],
    mix: { lead: { gain: 1, send: 0.45, echo: [3, 0.35, 2600, 0.45] }, pad: { gain: 0.41, send: 0.4, lp: 1100 }, bass: { gain: 0.2, send: 0.05 }, arp: { gain: 1.65, send: 0.6, echo: [3, 0.45, 3200, 0.6] } },
    level: 0.37,
  },
  chess: { // calm and thoughtful: a soft felt piano and slow broken chords, D dorian
    bpm: 76, meter: 4, swing: 0, tonic: 62, harmony: DORIAN, scale: DORIAN,
    progs: [[0, 0, 3, 3], [0, 2, 3, 0], [0, 6, 2, 3], [4, 2, 3, 0], [0, 3, 4, 0]], chordBars: 1,
    motif: [[0, 2], [2, 2], [4, 3], [3, 1], [2, 4], [1, 4]],
    lead: { inst: 'felt', lo: 62, hi: 79, style: 'calm' },
    pad: { lo: 50, hi: 67, attack: 1.2, release: 2.0, color: 0.3, w: 'warm', detune: 5 },
    bass: { inst: 'bass', pattern: 'walk', lo: 38 },
    arp: { inst: 'felt', pattern: 'broken', lo: 50, hi: 69 },
    intro: 'pad bass',
    textures: [[3, 'pad bass lead arp'], [2, 'bass lead arp'], [2, 'pad bass lead'], [1, 'pad bass arp']],
    mix: { lead: { gain: 1, send: 0.3 }, pad: { gain: 0.32, send: 0.35, lp: 1300 }, bass: { gain: 0.25, send: 0.03 }, arp: { gain: 0.78, send: 0.3 } },
    level: 0.4,
  },
  runway: { // a ballroom with a beat: a plucked tune, electric piano chords, a light shaker, G major
    bpm: 106, meter: 4, swing: 0.08, tonic: 67, harmony: MAJOR, scale: PENTA,
    progs: [[0, 4, 5, 3], [3, 4, 0, 5], [0, 5, 3, 4], [3, 0, 3, 4]], chordBars: 1,
    motif: [[4, 1], [3, 1], [2, 2], [3, 1], [4, 1], [5, 2], [null, 2], [4, 2], [2, 4]],
    lead: { inst: 'pluck', lo: 67, hi: 86, style: 'bouncy' },
    pad: { lo: 55, hi: 74, attack: 0.8, release: 1.4, color: 0.35, w: 'air', detune: 6 },
    bass: { inst: 'pluckBass', pattern: 'walk', lo: 38 },
    arp: { inst: 'glock', pattern: 'sparkle', lo: 79, hi: 95, p: 0.18 },
    comp: { inst: 'ep', lo: 58, hi: 74 },
    perc: { p: 0.6 },
    intro: 'pad bass',
    textures: [[3, 'pad bass lead comp perc'], [2, 'pad bass lead arp'], [2, 'bass lead comp perc'], [1, 'pad bass comp arp']],
    mix: { lead: { gain: 2.7, send: 0.3 }, pad: { gain: 0.24, send: 0.35, lp: 2200 }, bass: { gain: 0.6, send: 0.04 }, arp: { gain: 1.2, send: 0.5 }, comp: { gain: 0.42, send: 0.2, lp: 2400 }, perc: { gain: 1.1, send: 0.1 } },
    level: 0.55,
  },
};

// the rhythm of a phrase is made of these cells (lengths in eighths)
const CELLS = {
  calm: [[2], [2], [4], [3, 1], [2, 2], [1, 1, 2], [4, 2], [6]],
  airy: [[2], [1, 1], [3], [2, 1], [1, 1, 1], [4, 2], [2, 2, 2]],
  bouncy: [[1, 1], [1, 1], [2], [1, 1, 2], [1, 2, 1], [3, 1], [2, 1, 1], [1, 1, 1, 1]],
  sparse: [[4], [6], [8], [2, 6], [3, 5], [4, 4]],
};
// where the tune plays in a section's four two-bar slots: A, a variation of it (A2), something
// new (B), the theme's own tune (M); null rests
const PLANS = [['A', null, 'A2', null], ['A', 'B', null, 'A2'], [null, 'A', null, 'B'], ['A', null, 'B', null], ['A', 'A2', null, null], [null, 'A', 'A2', null]];
const MOTIF_PLANS = [['M', null, 'A', null], ['M', 'A', null, 'A2'], ['M', null, 'A', 'A2']];
// bass lines: [eighth, interval above the root (7 the fifth, 3 the third, 12 the octave, 'a' a
// step below the next chord's root), length]; one is picked for a section, another for a fill
const BASS = {
  halves: [[[0, 0, 4], [4, 7, 4]], [[0, 0, 4], [4, 0, 4]], [[0, 0, 6], [6, 7, 2]], [[0, 0, 4], [4, 12, 2], [6, 7, 2]]],
  waltz: [[[0, 0, 4], [4, 7, 2]], [[0, 0, 6]], [[0, 0, 2], [2, 7, 2], [4, 12, 2]]],
  bounce: [[[0, 0, 1], [2, 0, 1], [3, 12, 1], [4, 7, 1], [6, 0, 1], [7, 'a', 1]], [[0, 0, 2], [3, 0, 1], [4, 7, 2], [6, 12, 1], [7, 7, 1]], [[0, 0, 1], [1, 0, 1], [2, 7, 1], [4, 12, 1], [5, 7, 1], [6, 0, 1], [7, 'a', 1]]],
  drone: [[[0, 0, 0]]],
  walk: [[[0, 0, 4], [4, 7, 4]], [[0, 0, 8]], [[0, 0, 4], [4, 3, 4]], [[0, 0, 6], [6, 'a', 2]]],
};
// harmonic amplitudes of the soft tones
const WAVES = { warm: [1, 0.32, 0.15, 0.08, 0.045, 0.025, 0.012], air: [1, 0.12, 0.05, 0.02], bass: [1, 0.55, 0.32, 0.17, 0.08, 0.04] }; // the bass's upper harmonics are what an iPad's small speakers can play
const LOOKAHEAD = 0.35, TICK_MS = 60, DUCK = 0.25, HOLD = 0.5;

const mtof = (m) => 440 * 2 ** ((m - 69) / 12);
const mod = (a, n) => ((a % n) + n) % n;
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const pick = (r, a) => a[Math.floor(r() * a.length)];
function weighted(r, items) {
  let u = r() * items.reduce((s, [w]) => s + w, 0);
  for (const it of items) if ((u -= it[0]) <= 0) return it[1];
  return items[items.length - 1][1];
}
// the notes of a scale between lo and hi, low to high
function scaleNotes(tonic, scale, lo, hi) {
  const out = [];
  for (let m = lo; m <= hi; m++) if (scale.includes(mod(m - tonic, 12))) out.push(m);
  return out;
}
const degree = (tonic, scale, i) => tonic + 12 * Math.floor(i / scale.length) + scale[mod(i, scale.length)];
// the chord's notes between lo and hi, low to high
const chordNotes = (pcs, lo, hi) => { const out = []; for (let m = lo; m <= hi; m++) if (pcs.includes(m % 12)) out.push(m); return out; };

// a step through the scale: mostly small, sometimes a leap; bias > 0 leans up, < 0 down
const MOVES = [[0, 0.8], [1, 4], [-1, 4], [2, 2], [-2, 2], [3, 0.7], [-3, 0.7], [4, 0.25], [-4, 0.25]];
function walk(r, i, bias, n) {
  const w = MOVES.map(([d, x]) => x * (d * bias > 0 ? 1.4 : d * bias < 0 ? 0.75 : 1));
  let u = r() * w.reduce((a, b) => a + b, 0), k = 0;
  while ((u -= w[k]) > 0 && k < w.length - 1) k++;
  let j = i + MOVES[k][0];
  if (j < 0 || j >= n) j = i - MOVES[k][0]; // bounce off the edge of the range
  return clamp(j, 0, n - 1);
}
// the nearest note of the chord (the root, now and then, for the last note of a phrase)
function toChord(notes, i, ch, r, last = false) {
  const tries = last && r() < 0.6 ? [new Set([ch.root]), ch.pcs] : [ch.pcs];
  for (const want of tries) {
    for (let k = 0; k < notes.length; k++) {
      const dir = r() < 0.5 ? 1 : -1;
      for (const j of [i + k * dir, i - k * dir]) if (j >= 0 && j < notes.length && want.has(notes[j] % 12)) return j;
    }
  }
  return i;
}
// a two-bar rhythm ending in a held note and a breath
function rhythm(r, cells, total) {
  const tail = 2 + Math.floor(r() * 3), out = [];
  let pos = r() < 0.2 ? 2 : 0;
  while (pos < total - tail) {
    const room = total - tail - pos, fits = cells.filter((c) => c.reduce((a, b) => a + b, 0) <= room);
    if (!fits.length) break;
    for (const len of pick(r, fits)) { out.push({ pos, len }); pos += len; }
  }
  if (out.length) out[out.length - 1].len += total - pos;
  return out;
}
// a chord's voicing in [lo, hi]: of all the stackings of its notes, the nearest to the last one
function voicing(pcs, lo, hi, prev, r) {
  const cands = [];
  for (let k = 0; k < pcs.length; k++) {
    const order = pcs.slice(k).concat(pcs.slice(0, k));
    for (let b = lo; b < lo + 12; b++) {
      if (b % 12 !== order[0]) continue;
      for (let base = b; base <= hi; base += 12) {
        const v = [base];
        for (const pc of order.slice(1)) { let m = v[v.length - 1] + 1; while (m % 12 !== pc) m++; v.push(m); }
        if (v[v.length - 1] <= hi) cands.push(v);
      }
    }
  }
  if (!cands.length) return [];
  const mid = (lo + hi) / 2, avg = (v) => v.reduce((a, b) => a + b, 0) / v.length;
  const cost = (v) => (prev && prev.length === v.length ? v.reduce((s, m, i) => s + Math.abs(m - prev[i]), 0) : Math.abs(avg(v) - mid) * v.length) + r() * 1.5;
  let best = null, bc = Infinity;
  for (const v of cands) { const c = cost(v); if (c < bc) { bc = c; best = v; } }
  return best;
}

const waveCache = new WeakMap();
function wave(ctx, name) {
  let c = waveCache.get(ctx);
  if (!c) waveCache.set(ctx, (c = {}));
  if (!c[name]) {
    const h = WAVES[name], real = new Float32Array(h.length + 1), imag = new Float32Array(h.length + 1);
    h.forEach((v, i) => { imag[i + 1] = v; });
    c[name] = ctx.createPeriodicWave(real, imag);
  }
  return c[name];
}
function env(p, t, peak, a, d) {
  p.setValueAtTime(0, t);
  p.linearRampToValueAtTime(peak, t + a);
  p.setTargetAtTime(0, t + a, d / 6.9);
  return t + a + d;
}
// a gain for an envelope, silent until its envelope starts: a source can start a sub-sample early,
// and a gain still at its default of 1 lets that first sample through as a click
function vca(ctx) { const g = ctx.createGain(); g.gain.value = 0; return g; }

// ---- the instruments: (song, channel, time, MIDI note, length in seconds, velocity, options)

// two-operator FM: a sine whose pitch another wobbles; the wobble (the bright attack) dies away
function fm(s, ch, t, f, { ratio, beta, bright, peak, a, len }) {
  const ctx = s.ctx, c = ctx.createOscillator(), mo = ctx.createOscillator(), mg = vca(ctx), g = vca(ctx);
  c.frequency.value = f; mo.frequency.value = f * ratio;
  const dev = beta * f * ratio;
  mg.gain.setValueAtTime(dev, t);
  mg.gain.setTargetAtTime(dev * 0.08, t, bright);
  mo.connect(mg); mg.connect(c.frequency);
  const end = env(g.gain, t, peak, a, len);
  c.connect(g); g.connect(ch);
  s.run([c, mo], t, end + 0.05);
}
function sine(s, ch, t, f, peak, a, len) {
  const o = s.ctx.createOscillator(), g = vca(s.ctx);
  o.frequency.value = f;
  const end = env(g.gain, t, peak, a, len);
  o.connect(g); g.connect(ch);
  s.run([o], t, end + 0.05);
}
function pluck(s, ch, t, m, dur, vel, { open = 7, close = 1.6, tc = 0.07, max = 0.5, peak = 0.22 } = {}) {
  const ctx = s.ctx, f = mtof(m), o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = vca(ctx);
  o.type = 'sawtooth'; o.frequency.value = f;
  lp.type = 'lowpass'; lp.Q.value = 3;
  lp.frequency.setValueAtTime(Math.min(9000, f * open), t);
  lp.frequency.setTargetAtTime(f * close, t, tc);
  const end = env(g.gain, t, peak * vel, 0.003, clamp(dur * 1.1, 0.15, max));
  o.connect(lp); lp.connect(g); g.connect(ch);
  s.run([o], t, end + 0.05);
}
const INST = {
  ep: (s, ch, t, m, dur, vel) => fm(s, ch, t, mtof(m), { ratio: 1, beta: 1.1, bright: 0.25, peak: 0.32 * vel, a: 0.004, len: clamp(dur * 1.6, 0.9, 2.4) }),
  felt: (s, ch, t, m, dur, vel) => fm(s, ch, t, mtof(m), { ratio: 1, beta: 0.65, bright: 0.2, peak: 0.32 * vel, a: 0.007, len: clamp(dur * 1.8, 1, 2.6) }),
  glock: (s, ch, t, m, dur, vel) => fm(s, ch, t, mtof(m), { ratio: 3.5, beta: 1.1, bright: 0.06, peak: 0.16 * vel, a: 0.002, len: 0.7 }),
  glass: (s, ch, t, m, dur, vel) => fm(s, ch, t, mtof(m), { ratio: 2, beta: 0.7, bright: 0.4, peak: 0.26 * vel, a: 0.012, len: clamp(dur * 1.4, 1.6, 3) }),
  twinkle: (s, ch, t, m, dur, vel) => fm(s, ch, t, mtof(m), { ratio: 5, beta: 0.6, bright: 0.05, peak: 0.12 * vel, a: 0.002, len: 0.9 }),
  mallet(s, ch, t, m, dur, vel) { // a marimba bar: the note and its bright 4th partial
    const f = mtof(m);
    sine(s, ch, t, f, 0.34 * vel, 0.002, clamp(dur * 2, 0.6, 1.2));
    sine(s, ch, t, f * 3.93, 0.07 * vel, 0.002, 0.06);
  },
  pluck: (s, ch, t, m, dur, vel) => pluck(s, ch, t, m, dur, vel, { open: 3.5, close: 1.8, tc: 0.06, max: 0.4, peak: 0.16 }),
  pluckBass: (s, ch, t, m, dur, vel) => pluck(s, ch, t, m, dur, vel, { open: 4.5, close: 2.6, tc: 0.09, max: 0.55, peak: 0.36 }),
  bass(s, ch, t, m, dur, vel) { // round, held, with a little bloom at the start
    const o = s.ctx.createOscillator(), g = vca(s.ctx), p = 0.4 * vel, end = t + Math.max(0.2, dur - 0.04);
    o.setPeriodicWave(wave(s.ctx, 'bass')); o.frequency.value = mtof(m);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(p, t + 0.015);
    g.gain.setTargetAtTime(p * 0.6, t + 0.015, 0.3);
    g.gain.setTargetAtTime(0, end, 0.05);
    o.connect(g); g.connect(ch);
    s.run([o], t, end + 0.4);
  },
  sub(s, ch, t, m, dur, vel) { // a deep hum that swells in and out
    const o = s.ctx.createOscillator(), g = vca(s.ctx), p = 0.4 * vel, end = t + dur;
    o.setPeriodicWave(wave(s.ctx, 'bass')); o.frequency.value = mtof(m);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(p, t + Math.min(1.2, dur / 2));
    g.gain.setValueAtTime(p, end);
    g.gain.setTargetAtTime(0, end, 0.5);
    o.connect(g); g.connect(ch);
    s.run([o], t, end + 3);
  },
  pad(s, ch, t, m, dur, vel, P) { // two voices, slightly apart: a slow swell, held, a long fade
    const ctx = s.ctx, f = mtof(m), g = vca(ctx), p = 0.11 * vel, end = t + dur, os = [];
    for (const d of [-P.detune, P.detune]) {
      const o = ctx.createOscillator();
      o.setPeriodicWave(wave(ctx, P.w)); o.frequency.value = f; o.detune.value = d;
      o.connect(g); os.push(o);
    }
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(p, t + Math.min(P.attack, dur * 0.6));
    g.gain.setValueAtTime(p, end);
    g.gain.setTargetAtTime(0, end, P.release / 5);
    g.connect(ch);
    s.run(os, t, end + P.release + 0.1);
  },
  shaker(s, ch, t, m, dur, vel) {
    const ctx = s.ctx, src = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = vca(ctx);
    src.buffer = s.eng.noise;
    hp.type = 'highpass'; hp.frequency.value = 6500; hp.Q.value = 0;
    const end = env(g.gain, t, 0.12 * vel, 0.003, 0.06);
    src.connect(hp); hp.connect(g); g.connect(ch);
    s.run([src], t, end + 0.03, s.rng() * 1.2);
  },
};

// ---- a theme playing
class Song {
  constructor(eng, name, seed, t) {
    const def = THEMES[name], ctx = eng.ctx;
    Object.assign(this, { eng, ctx, def, name, rng: seeded(seed), live: new Set(), nodes: [], state: 'new' });
    const gain = (v) => { const g = ctx.createGain(); g.gain.value = v; this.nodes.push(g); return g; };
    this.gain = gain;
    this.dry = gain(0); this.wet = gain(0);
    this.dry.connect(eng.dryIn); this.wet.connect(eng.wetIn);
    this.step = 30 / def.bpm; // an eighth note, in seconds
    this.spb = def.meter * 2; // eighths in a bar
    this.tune = scaleNotes(def.tonic, def.scale, def.lead.lo, def.lead.hi);
    this.ch = {};
    for (const [k, c] of Object.entries(def.mix)) this.ch[k] = this.channel(eng.only && !eng.only.includes(k) ? { ...c, gain: 0 } : c);
    this.bar = -2; // bar -1: a bar of just the home chord before the tune comes in
    this.pos = 0; this.nextT = t; this.events = []; this.ei = 0; this.section = -1;
    this.prevPad = null; this.A = null; this.phrase = null; this.retrigger = false;
    this.chords = new Map();
  }

  // a part's mixer channel: its level, maybe a lowpass, maybe an echo, and its share of the room
  channel({ gain: lv = 1, send = 0.2, lp = 0, echo = null }) {
    const ctx = this.ctx, input = this.gain(lv);
    let node = input;
    if (lp) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = lp; f.Q.value = 0;
      this.nodes.push(f); input.connect(f); node = f;
    }
    node.connect(this.dry);
    if (send) { const s = this.gain(send); node.connect(s); s.connect(this.wet); }
    if (echo) { // [delay in eighths, feedback, lowpass in the loop, level]
      const [steps, fb, cut, mix] = echo, d = ctx.createDelay(2), lpf = ctx.createBiquadFilter(), back = this.gain(fb), outG = this.gain(mix);
      d.delayTime.value = steps * this.step;
      lpf.type = 'lowpass'; lpf.frequency.value = cut; lpf.Q.value = 0;
      this.nodes.push(d, lpf);
      node.connect(d); d.connect(lpf); lpf.connect(back); back.connect(d);
      lpf.connect(outG); outG.connect(this.dry); outG.connect(this.wet);
    }
    return { in: input, filter: lp ? node : null };
  }

  // start sources at t0 (stop at t1), and keep track of them until they end
  run(srcs, t0, t1, offset = 0) {
    for (const src of srcs) {
      src._t0 = t0;
      if (offset) src.start(t0, offset); else src.start(t0);
      if (t1 != null) src.stop(t1);
      this.live.add(src);
      src.onended = () => this.live.delete(src);
      if (this.eng.trace) this.eng.trace.push([t0, t1 ?? Infinity]);
    }
  }
  // the slow sweep of the pad's filter (rocket)
  startLfo(t) {
    const P = this.def.pad, f = this.ch.pad?.filter;
    if (!P?.lfo || !f) return;
    const l = this.ctx.createOscillator(), lg = this.gain(P.lfo[1]);
    l.frequency.value = P.lfo[0];
    l.connect(lg); lg.connect(f.frequency);
    this.run([l], t, null);
  }

  fadeTo(v, t, tc) {
    for (const p of [this.dry.gain, this.wet.gain]) { p.cancelScheduledValues(t); p.setTargetAtTime(v, t, tc); }
  }
  begin(t, fade) { this.state = 'playing'; this.startLfo(t); this.fadeTo(this.def.level, t, fade / 3); }
  end(t, fade) {
    if (this.state === 'ending') return;
    this.state = 'ending';
    this.fadeTo(0, t, fade / 5);
    this.kill(t + fade);
  }
  pause(t) { this.state = 'paused'; this.fadeTo(0, t, 0.05); this.kill(t + 0.3); }
  resume(t) {
    this.state = 'playing';
    this.nextT = t + 0.12; this.pos = 0; this.retrigger = true;
    this.startLfo(t);
    this.fadeTo(this.def.level, t, 0.4);
  }
  // stop every voice at `at` (voices due to start later never do)
  kill(at) {
    this.killAt = at;
    for (const src of [...this.live]) {
      try { src.stop(Math.max(at, src._t0)); } catch { /* already stopping */ }
      if (src._t0 >= at) this.live.delete(src);
    }
  }
  over(now) { return this.state === 'ending' && now > this.killAt + 0.5; }
  release() { for (const n of this.nodes) { try { n.disconnect(); } catch { /* gone */ } } this.live.clear(); }

  // ---- composing, a bar at a time; playing, an eighth at a time
  scheduleUntil(end, now = -Infinity) {
    while (this.state === 'playing' && this.nextT < end) {
      if (this.nextT < now - 0.05) { this.nextT = now + 0.1; this.pos = 0; this.retrigger = true; } // fell behind (a busy page): a fresh bar
      if (this.pos === 0) this.startBar();
      const t = this.nextT;
      while (this.ei < this.events.length && this.events[this.ei].pos === this.pos) {
        const e = this.events[this.ei++];
        try { INST[e.inst](this, this.ch[e.part].in, t + (e.nudge || 0), e.m, e.len * this.step, e.vel, e.opt); } catch { /* skip the note */ }
      }
      const sw = this.def.swing;
      this.nextT += this.step * (sw ? (this.pos % 2 ? 1 - sw : 1 + sw) : 1);
      this.pos = (this.pos + 1) % this.spb;
    }
  }

  chordOf(deg) {
    if (!this.chords.has(deg)) {
      const H = this.def.harmony, k = this.def.tonic % 12, pc = (j) => (k + H[(deg + j) % 7]) % 12;
      this.chords.set(deg, { root: pc(0), tones: [pc(0), pc(2), pc(4)], ninth: pc(1), pcs: new Set([pc(0), pc(2), pc(4)]) });
    }
    return this.chords.get(deg);
  }
  // the chord at bar b of this section (-1: the intro; past the section: not known yet)
  chordAt(b) {
    const d = this.def;
    if (b < 0) return this.chordOf(0);
    if (b > 7) return null;
    if (!this.progA) return this.chordOf(d.progs[0][0]); // the intro looking ahead: the theme starts with its own chords
    const per = d.progs[0].length * d.chordBars, prog = Math.floor(b / per) % 2 ? this.progB : this.progA;
    return this.chordOf(prog[Math.floor((b % per) / d.chordBars) % prog.length]);
  }

  newSection() {
    const d = this.def, r = this.rng, s = ++this.section, motif = s % 4 === 0;
    if (s % 2 === 0) this.A = null; // new material every 16 bars
    this.parts = new Set((s === 0 ? d.textures[0][1] : weighted(r, d.textures)).split(' '));
    if (motif) this.parts.add('lead');
    this.progA = motif ? d.progs[0] : pick(r, d.progs);
    this.progB = pick(r, d.progs);
    this.plan = this.parts.has('lead') ? pick(r, motif ? MOTIF_PLANS : PLANS) : [null, null, null, null];
    this.groove = Math.floor(r() * BASS[d.bass.pattern].length);
  }

  startBar() {
    const d = this.def;
    this.bar++;
    if (this.bar >= 0 && this.bar % 8 === 0) this.newSection();
    const b = this.bar < 0 ? -1 : this.bar % 8, chord = this.chordAt(b);
    const parts = b < 0 ? new Set(d.intro.split(' ')) : this.parts, ev = [];
    const newChord = b < 0 || b % d.chordBars === 0 || this.retrigger;
    if (parts.has('lead') && b >= 0) this.leadBar(ev, b);
    if (parts.has('pad') && newChord) this.padBar(ev, chord, b);
    if (parts.has('bass')) this.bassBar(ev, chord, b, newChord);
    if (parts.has('arp')) this.arpBar(ev, chord, b);
    if (parts.has('comp')) this.compBar(ev, chord);
    if (parts.has('perc')) this.percBar(ev);
    this.events = ev.sort((x, y) => x.pos - y.pos);
    this.ei = 0;
    this.retrigger = false;
  }
  nudge() { return (this.rng() - 0.5) * 0.008; } // a touch of human timing

  leadBar(ev, b) {
    const kind = this.plan[b >> 1];
    if (!kind) return;
    if (b % 2 === 0 || !this.phrase) this.phrase = this.makePhrase(kind, b - (b % 2));
    const off = (b % 2) * this.spb;
    for (const n of this.phrase) if (n.pos >= off && n.pos < off + this.spb) ev.push({ part: 'lead', inst: this.def.lead.inst, pos: n.pos - off, m: n.m, len: n.len, vel: n.vel, nudge: this.nudge() });
  }
  makePhrase(kind, b) {
    const d = this.def, chords = [this.chordAt(b), this.chordAt(b + 1)];
    if (kind === 'M') {
      let pos = 0;
      const out = [];
      for (const [i, len] of d.motif) { if (i != null) out.push({ pos, len, m: degree(d.tonic, d.scale, i), vel: pos ? 0.85 : 0.95 }); pos += len; }
      return out;
    }
    if (this.A && kind !== 'B') return kind === 'A2' ? this.vary(this.A, chords) : this.fit(this.A.map((n) => ({ ...n })), chords);
    const ph = this.compose(chords, kind === 'B');
    if (kind !== 'B') this.A = ph;
    return ph;
  }
  strong(pos) { return pos % (this.def.meter === 3 ? this.spb : 4) === 0; }
  // a new phrase: a walk through the scale, up then down, chord tones on the strong beats
  compose(chords, high) {
    const r = this.rng, T = this.tune, notes = rhythm(r, CELLS[this.def.lead.style], this.spb * 2);
    let i = clamp(Math.round((T.length - 1) * (high ? 0.65 : 0.4) + (r() - 0.5) * 2), 0, T.length - 1);
    notes.forEach((n, k) => {
      if (k > 0) i = walk(r, i, k < notes.length / 2 ? 1 : -1, T.length);
      const ch = chords[n.pos >= this.spb ? 1 : 0] || chords[0];
      if (k === notes.length - 1) i = toChord(T, i, ch, r, true);
      else if (this.strong(n.pos) && r() < 0.85) i = toChord(T, i, ch, r);
      n.m = T[i];
      n.vel = Math.min(1, (this.strong(n.pos) ? 1 : 0.8) * (0.9 + 0.2 * r()));
    });
    return notes;
  }
  // the same phrase with a new second half (and fitted to these chords)
  vary(base, chords) {
    const r = this.rng, T = this.tune, out = base.map((n) => ({ ...n }));
    const tail = out.filter((n) => n.pos >= this.spb);
    let i = T.indexOf(out.filter((n) => n.pos < this.spb).pop()?.m);
    if (i < 0) i = T.length >> 1;
    tail.forEach((n, k) => {
      i = walk(r, i, -1, T.length);
      if (k === tail.length - 1) i = toChord(T, i, chords[1] || chords[0], r, true);
      n.m = T[i];
    });
    return this.fit(out, chords);
  }
  // notes on strong beats that miss these chords move to the nearest chord tone
  fit(notes, chords) {
    for (const n of notes) {
      const ch = chords[n.pos >= this.spb ? 1 : 0] || chords[0], i = this.tune.indexOf(n.m);
      if (i >= 0 && this.strong(n.pos) && !ch.pcs.has(n.m % 12)) n.m = this.tune[toChord(this.tune, i, ch, this.rng)];
    }
    return notes;
  }

  padBar(ev, chord, b) {
    const P = this.def.pad, pcs = chord.tones.slice();
    if (this.rng() < P.color) pcs.push(chord.ninth);
    const v = voicing(pcs, P.lo, P.hi, this.prevPad, this.rng);
    this.prevPad = v;
    const bars = b < 0 ? 1 : this.def.chordBars - (b % this.def.chordBars);
    v.forEach((m, k) => ev.push({ part: 'pad', inst: 'pad', pos: 0, m, len: bars * this.spb, vel: k ? 0.75 : 0.9, opt: P }));
  }
  bassBar(ev, chord, b, newChord) {
    const B = this.def.bass, pats = BASS[B.pattern], r = this.rng;
    const root = B.lo + mod(chord.root - B.lo, 12);
    if (B.pattern === 'drone') {
      if (newChord) ev.push({ part: 'bass', inst: B.inst, pos: 0, m: root, len: (b < 0 ? 1 : this.def.chordBars - (b % this.def.chordBars)) * this.spb, vel: 1 });
      return;
    }
    const pat = b < 0 ? pats[0] : pats[b % 4 === 3 && r() < 0.5 ? Math.floor(r() * pats.length) : this.groove];
    const next = this.chordAt(b + 1), H = this.def.harmony, k = this.def.tonic % 12;
    for (const [pos, iv, len] of pat) {
      let m;
      if (iv === 'a') { // the scale note just below the next chord's root
        const to = next ? B.lo + mod(next.root - B.lo, 12) : root;
        m = to - 1;
        while (!H.includes(mod(m - k, 12))) m--;
      } else m = root + (iv === 7 ? mod(chord.tones[2] - chord.root, 12) : iv === 3 ? mod(chord.tones[1] - chord.root, 12) : iv);
      ev.push({ part: 'bass', inst: B.inst, pos, m, len, vel: pos ? 0.8 : 1 });
    }
  }
  arpBar(ev, chord, b) {
    const R = this.def.arp, r = this.rng, spb = this.spb;
    if (R.pattern === 'sparkle' || R.pattern === 'twinkle') { // little bells, wherever the tune isn't
      const pool = chordNotes(R.pattern === 'twinkle' ? [...chord.tones, chord.ninth] : chord.tones, R.lo, R.hi);
      const busy = new Set(ev.filter((e) => e.part === 'lead').map((e) => e.pos));
      for (let pos = 0; pos < spb; pos++) if (!busy.has(pos) && r() < R.p) ev.push({ part: 'arp', inst: R.inst, pos, m: pick(r, pool), len: 2, vel: 0.55 + 0.45 * r(), nudge: this.nudge() });
      return;
    }
    if (b >= 0 && this.plan[b >> 1]) return; // broken chords answer the tune: they play while it rests
    const tones = chordNotes(chord.tones, R.lo, R.hi).slice(0, 4);
    if (R.pattern === 'rolling') {
      const order = [0, 1, 2, 3, 2, 1, 2, 3];
      for (let pos = 0; pos < spb; pos++) if (r() > 0.12) ev.push({ part: 'arp', inst: R.inst, pos, m: tones[order[pos] % tones.length], len: 1, vel: 0.75 - 0.03 * pos, nudge: this.nudge() });
    } else { // broken: slow quarter notes
      const order = [0, 2, 1, 2];
      for (let k = 0; k < spb / 2; k++) ev.push({ part: 'arp', inst: R.inst, pos: k * 2, m: tones[order[k % 4] % tones.length], len: 2, vel: k ? 0.7 : 0.85, nudge: this.nudge() });
    }
  }
  compBar(ev, chord) { // off-beat stabs: the chord's third and fifth
    const C = this.def.comp, notes = chordNotes(chord.tones.slice(1), C.lo, C.hi).slice(0, 2);
    const at = [2, 6];
    if (this.rng() < 0.3) at.push(7);
    for (const pos of at) notes.forEach((m, k) => ev.push({ part: 'comp', inst: C.inst, pos, m, len: 1, vel: pos === 7 ? 0.5 : 0.7, nudge: k * 0.014 })); // strummed, not struck together
  }
  percBar(ev) {
    for (let pos = 1; pos < this.spb; pos += 2) if (this.rng() < this.def.perc.p) ev.push({ part: 'perc', inst: 'shaker', pos, m: 0, len: 1, vel: 0.6 + 0.4 * this.rng() });
  }
}

// ---- the player

// A music player on a chain ({ ctx, master, verb } from sfx.js's makeBus or getAudio). seed fixes
// the tunes (for checks; otherwise each play is new). timers: false for an OfflineAudioContext:
// then call scheduleUntil(seconds) before rendering. For checks: trace keeps every voice's start
// and stop; only: ['lead', …] mutes the other parts.
export function createMusic(bus, { seed = null, timers = true, trace = false, only = null } = {}) {
  const { ctx } = bus;
  const gain = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const dryIn = gain(1), wetIn = gain(1), dryOut = gain(1), wetOut = gain(1); // ducking, then volume
  dryIn.connect(dryOut); dryOut.connect(bus.master);
  wetIn.connect(wetOut); if (bus.verb) wetOut.connect(bus.verb);
  const eng = { ctx, dryIn, wetIn, noise: bus.noise || noiseBuffer(ctx), trace: trace ? [] : null, only };
  const songs = new Set();
  let cur = null, paused = false, timer = null, plays = 0;
  const seedFor = (name) => (seed == null ? Math.floor(Math.random() * 2 ** 31) : [...name].reduce((h, c) => h * 31 + c.charCodeAt(0), seed * 1009 + plays++)) >>> 0;

  function tick() {
    const now = ctx.currentTime;
    if (ctx.state === 'running') for (const s of songs) s.scheduleUntil(now + LOOKAHEAD, now);
    for (const s of songs) if (s.over(now)) { s.release(); songs.delete(s); }
    if (![...songs].some((s) => s.state === 'playing' || s.state === 'ending')) { clearInterval(timer); timer = null; }
  }
  const wake = () => { if (timers && !timer) { timer = setInterval(tick, TICK_MS); tick(); } };
  const ramp = (params, v, t, tc) => { for (const p of params) { p.cancelScheduledValues(t); p.setTargetAtTime(v, t, tc); } };

  const api = {
    play(name, { fade = 1.5 } = {}) {
      if (!THEMES[name]) return;
      if (cur && cur.name === name) return; // the same theme keeps playing
      const t = ctx.currentTime;
      if (cur) cur.end(t, cur.state === 'paused' ? 0.05 : fade);
      cur = new Song(eng, name, seedFor(name), t + 0.06);
      songs.add(cur);
      if (paused) cur.state = 'paused'; // it starts on resume()
      else cur.begin(t, fade);
      wake();
    },
    stop(fade = 0.8) {
      if (!cur) return;
      cur.end(ctx.currentTime, fade);
      cur = null;
      wake();
    },
    duck(on) {
      const t = ctx.currentTime;
      if (on) ramp([dryIn.gain, wetIn.gain], DUCK, t, 0.05);
      else ramp([dryIn.gain, wetIn.gain], 1, t + HOLD, 0.3);
    },
    pause() {
      if (paused) return;
      paused = true;
      const t = ctx.currentTime;
      for (const s of songs) {
        if (s === cur) { if (s.state === 'playing') s.pause(t); }
        else { s.fadeTo(0, t, 0.05); s.kill(t + 0.3); }
      }
    },
    resume() {
      if (!paused) return;
      paused = false;
      if (cur) { cur.resume(ctx.currentTime); wake(); }
    },
    setVolume(v) { ramp([dryOut.gain, wetOut.gain], clamp(+v || 0, 0, 2), ctx.currentTime, 0.05); },
    scheduleUntil(t) { for (const s of songs) s.scheduleUntil(t); }, // offline: compose up to t
    get theme() { return cur?.name || null; },
    stats() {
      let voices = 0;
      for (const s of songs) voices += s.live.size;
      return { theme: cur?.name || null, songs: songs.size, voices, timer: !!timer, paused, duck: dryIn.gain.value, maxVoices: eng.trace ? maxOverlap(eng.trace) : null };
    },
  };
  return api;
}

function maxOverlap(spans) {
  const pts = [];
  for (const [a, b] of spans) pts.push([a, 1], [b, -1]);
  pts.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  let n = 0, max = 0;
  for (const [, d] of pts) { n += d; if (n > max) max = n; }
  return max;
}
function noiseBuffer(ctx) {
  const n = Math.floor(ctx.sampleRate * 1.5), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), r = seeded(77);
  for (let i = 0; i < n; i++) d[i] = r() * 2 - 1;
  return b;
}

// ---- the game's music, on the shared chain (made once a tap has unlocked audio)
let player = null, on = true, wanted = null, vol = 1, hidden = false;
function engine() {
  if (!player) {
    const bus = getAudio();
    if (!bus) return null;
    player = createMusic(bus);
    player.setVolume(vol);
    if (hidden) player.pause();
  }
  return player;
}
onAudio(() => { if (on && wanted) engine()?.play(wanted); });

export const music = {
  setOn(v) {
    on = !!v;
    if (!on) player?.stop();
    else if (wanted) engine()?.play(wanted);
  },
  play(theme) {
    if (!THEMES[theme]) return;
    wanted = theme;
    if (on) engine()?.play(theme);
  },
  stop() { wanted = null; player?.stop(); },
  duck(v) { player?.duck(!!v); },
  pause() { hidden = true; player?.pause(); },
  resume() { hidden = false; player?.resume(); },
  setVolume(v) { vol = clamp(+v || 0, 0, 2); player?.setVolume(vol); },
  get theme() { return wanted; },
  get on() { return on; },
  stats() { return player ? player.stats() : null; },
};
