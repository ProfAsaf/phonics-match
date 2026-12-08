// Reading aloud. Most lines come from the recorded voice: clips made ahead of time with Kokoro, a
// free natural-sounding voice (tools/make-voices.mjs), named by a hash of what they say
// (voice-clips.js) and listed in audio/clips.json. Anything without a clip (math with random
// numbers, a child's name) uses the device's own voice (Web Speech API). On iPads and iPhones Safari
// often offers web pages only the basic voices, whatever else is downloaded, hence the clips.
// Either voice says a line as speakable() words it (voice-clips.js): "3/4" is "three fourths".
import { clipKey, normalize, speakable } from './voice-clips.js';
import { music } from './music.js'; // the background music dips while the voice speaks

const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
const PREFERRED = ['Samantha (Enhanced)', 'Ava (Premium)', 'Ava (Enhanced)', 'Zoe (Premium)', 'Zoe (Enhanced)', 'Noelle (Enhanced)', 'Allison (Enhanced)', 'Susan (Enhanced)', 'Nicky (Enhanced)',
  'Samantha', 'Ava', 'Allison', 'Nicky', 'Susan', 'Google US English', 'Microsoft Aria Online (Natural) - English (United States)', 'Microsoft Jenny Online (Natural) - English (United States)', 'Microsoft Aria', 'Microsoft Jenny', 'Microsoft Zira'];

let voice = null;
let rate = 0.95;
let wanted = '';
let seq = 0;

export const speechAvailable = () => !!synth || !!player;

export function englishVoices() {
  if (!synth) return [];
  return synth.getVoices().filter((v) => /^en(-|_|$)/i.test(v.lang));
}

function chooseVoice() {
  const vs = englishVoices();
  if (!vs.length) return null;
  if (wanted) { const v = vs.find((x) => x.name === wanted); if (v) return v; }
  for (const name of PREFERRED) {
    const v = vs.find((x) => x.name === name || x.name.startsWith(name + ' ')) ;
    if (v && /en[-_]US/i.test(v.lang)) return v;
  }
  return vs.find((v) => /en[-_]US/i.test(v.lang)) || vs[0];
}

export function configureSpeech({ voice: name = '', rate: r = 0.95, natural = true } = {}) {
  wanted = name;
  rate = r;
  useClips = natural;
  voice = chooseVoice();
}
if (synth) synth.onvoiceschanged = () => { voice = chooseVoice(); };

export const currentVoiceName = () => voice?.name || '';

// ---- the recorded voice
const player = typeof Audio !== 'undefined' ? new Audio() : null; // one player, reused: iOS lets it play later once a tap has started it
let clips = null; // Set of clip keys
let clipVoice = '';
let useClips = true;
const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
const base = typeof document !== 'undefined' ? new URL('audio/', document.baseURI).href : 'audio/';
const stats = { clip: 0, device: 0, sound: 0, soundFail: 0, missed: [] }; // for the UI test
if (typeof window !== 'undefined' && window.__BA_TEST) window.__BA_TEST.speech = stats;

export async function loadClips() {
  try {
    const r = await fetch(base + 'clips.json');
    const j = await r.json();
    clips = new Set(j.keys || []);
    clipVoice = j.voice || '';
  } catch { clips = new Set(); }
  return clips.size;
}
export const recordedVoice = () => ({ on: useClips, clips: clips?.size || 0, voice: clipVoice });
const hasClip = (text) => !!clips && clips.has(clipKey(text));

// iOS needs the first sound to come from a tap.
export function unlockSpeech() {
  if (synth) { try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); } catch { /* ignore */ } }
  if (player && !player.dataset?.unlocked) {
    try { player.src = SILENT; const p = player.play(); if (p) p.then(() => player.pause()).catch(() => {}); player.dataset && (player.dataset.unlocked = '1'); } catch { /* ignore */ }
  }
}

let cutPlaying = null; // ends the clip that is playing now (stopSpeech)
export function stopSpeech() {
  seq++;
  try { synth?.cancel(); } catch { /* ignore */ }
  try { player?.pause(); } catch { /* ignore */ }
  cutPlaying?.();
}

// Play one recording; resolves true when it ends (or is cut short), false if it can't play (say,
// offline and never heard).
function playSrc(src, r, my, safety) {
  return new Promise((resolve) => {
    if (!player) { resolve(false); return; }
    let done = false;
    const finish = (ok) => { if (done) return; done = true; player.onended = player.onerror = null; clearTimeout(t); if (cutPlaying === cut) cutPlaying = null; music.duck(false); resolve(ok); };
    music.duck(true);
    const cut = () => finish(true);
    cutPlaying = cut;
    const t = setTimeout(() => finish(true), safety); // a safety net
    player.onended = () => finish(true);
    player.onerror = () => finish(false);
    player.src = src;
    player.playbackRate = r;
    const p = player.play();
    if (p) p.catch(() => finish(false));
    if (my !== seq) finish(true);
  });
}
// the recorded voice's clips are made at the usual pace
const playClip = (text, r, my) => playSrc(base + clipKey(text) + '.mp3', Math.max(0.6, Math.min(1.4, r / 0.95)), my, 4000 + normalize(text).length * 140);

// Speak text; resolves when finished (or when interrupted, or after a safety timeout).
export function speak(text, opts = {}) { return speakParts([text], opts); }

// Speak several pieces in order (a story, then its question). They come from the recorded voice
// when every piece has a clip; otherwise all of it is said by the device's voice, so one line never
// switches voices halfway.
export async function speakParts(parts, { rate: r, interrupt = true } = {}) {
  const list = parts.filter(Boolean).map(normalize).filter(Boolean);
  if (!list.length) return;
  const busy = synth && (synth.speaking || synth.pending);
  if (interrupt) stopSpeech();
  const my = ++seq;
  await sayList(list, r ?? rate, my, interrupt && busy);
}

// Speak and play in order, as one line that a tap or the next line cuts short: text (the voice) and
// recordings kept on the device ({ url, before, after, gap }: a letter sound, with something to
// light up while it plays; with no url, before/after light it for hold ms). Resolves true if it got to the end.
export async function speakMix(steps, { rate: r } = {}) {
  const busy = synth && (synth.speaking || synth.pending);
  stopSpeech();
  const my = ++seq;
  const pace = r ?? rate;
  for (const st of steps) {
    if (my !== seq) return false;
    if (typeof st === 'string') { const t = normalize(st); if (t) await sayList([t], pace, my, busy); continue; }
    if (st.url) {
      st.before?.();
      const ok = await playSrc(st.url, 1, my, 3000);
      st.after?.();
      stats[ok ? 'sound' : 'soundFail']++;
    } else if (st.before) { // a step with nothing to play: light it up for a moment (hold ms)
      st.before();
      await new Promise((res) => setTimeout(res, st.hold ?? 600));
      st.after?.();
    }
    if (my !== seq) return false;
    await new Promise((res) => setTimeout(res, st.wait ?? st.gap ?? 380));
  }
  return my === seq;
}

async function sayList(list, pace, my, wasBusy) {
  if (useClips && player && list.every(hasClip)) {
    for (let i = 0; i < list.length; i++) {
      if (my !== seq) return;
      const ok = await playClip(list[i], pace, my);
      if (!ok) { if (my === seq) await device(list.slice(i).join(' '), pace, my, false); return; } // can't play it: the device says the rest
      stats.clip++;
      if (i < list.length - 1) await new Promise((res) => setTimeout(res, /,$/.test(list[i]) ? 220 : 420)); // a list goes quicker
    }
    return;
  }
  if (list.some((x) => !hasClip(x))) stats.missed.push(...list.filter((x) => !hasClip(x)).slice(0, 2));
  if (stats.missed.length > 60) stats.missed.splice(0, stats.missed.length - 60);
  await device(list.join(' '), pace, my, wasBusy);
}

function device(text, r, my, wasBusy) {
  if (!synth || !text) return Promise.resolve();
  stats.device++;
  return new Promise((resolve) => {
    let done = false;
    const finish = () => { if (!done) { done = true; music.duck(false); resolve(); } };
    music.duck(true);
    const u = new SpeechSynthesisUtterance(speakable(text));
    if (!voice) voice = chooseVoice();
    if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = 'en-US';
    u.rate = r;
    u.pitch = 1.05;
    u.onend = finish;
    u.onerror = finish;
    setTimeout(finish, 1700 + String(text).length * 95);
    // Safari can drop an utterance queued right after cancel(), so give it a moment.
    const go = () => { if (my !== seq) return finish(); try { synth.speak(u); } catch { finish(); } };
    if (wasBusy) setTimeout(go, 90); else go();
  });
}
