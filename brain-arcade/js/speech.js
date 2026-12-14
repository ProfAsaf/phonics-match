// Reading aloud. Most lines come from the recorded voice: clips made ahead of time with Kokoro, a
// free natural-sounding voice (tools/make-voices.mjs), named by a hash of what they say
// (voice-clips.js) and listed in audio/clips.json. Anything without a clip (math with random
// numbers, a child's name) uses the device's own voice (Web Speech API). On iPads and iPhones Safari
// often offers web pages only the basic voices, whatever else is downloaded, hence the clips.
// Either voice says a line as speakable() words it (voice-clips.js): "3/4" is "three fourths".
//
// v41: the voice must never quietly stop. An iPad mutes a page after the screen locks or the child
// leaves the app, until the next tap; the sound was started only by the first tap after the game
// opened, so after a break it could stay off (a Pre-K child, 2026-12-13). Now:
//  - every tap calls unlockSpeech() (app.js), which starts the sound again when it may need it: at
//    first, after the page was hidden, and after a line was refused or stuck (otherwise it does nothing);
//  - a clip that hasn't started within CLIP_START (slow Wi-Fi) is said by the device's voice instead
//    of being counted as said in silence, and so is one that stops moving partway (CLIP_STALL: the
//    network gave out, or iOS took the sound away): a clip counts as playing only while its time
//    moves on;
//  - every line tells how it went: 'ok' (said), 'cut' (stopped for another line or by stopSpeech) or
//    'silent' (no sound could play), so a round never waits on a voice that isn't there (play.js).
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
export const CLIP_STALL = 1500; // ms a started clip may stand still
export const CLIP_START = 2000; // a clip not playing by then (ms) is said by the device's voice
export const VOICE_START = 2500; // the device's voice not speaking by then (ms): stuck or refused
// for the UI test: lines from clips / the device voice, letter sounds played / failed, clips that
// failed or started too late, lines no voice could say, taps that started the sound again
const stats = { clip: 0, device: 0, sound: 0, soundFail: 0, clipFail: 0, clipLate: 0, clipStall: 0, silent: 0, unlocks: 0, missed: [] };
if (typeof window !== 'undefined' && window.__BA_TEST) window.__BA_TEST.speech = stats;

let needTap = true; // the next tap should start the sound: at first, after the page was hidden, after a refused or stuck line
let busy = false; // a clip is loading or playing
export const soundNeedsTap = () => needTap;
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    needTap = true; // iOS stops the sound with the page; the next tap starts it again
    stopSpeech(); // a line waiting on a sleeping page ends now (as 'cut') instead of at its safety net
  });
}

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

// A tap. app.js calls this on every one (the start and the end of a touch, a click, a key: iOS
// counts the end of a touch as the tap that may start sound); it does nothing unless the sound may
// need starting. Then a silent sound from inside the tap lets the clip player (and the device's
// voice) play on their own again.
export function unlockSpeech() {
  if (!needTap) return;
  needTap = false;
  stats.unlocks++;
  if (synth) {
    try {
      synth.resume?.(); // an iOS voice left paused by a sleep
      if (!synth.speaking && !synth.pending) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); }
    } catch { /* ignore */ }
  }
  if (player && !busy) { // (a clip on its way is left alone: if it fails, it asks for another tap)
    try {
      player.src = SILENT;
      const p = player.play();
      if (p) p.then(() => { if (!busy) player.pause(); }).catch(() => { needTap = true; });
    } catch { needTap = true; }
  }
}

let cutPlaying = null; // ends the clip that is playing now (stopSpeech)
export function stopSpeech() {
  seq++;
  try { synth?.cancel(); } catch { /* ignore */ }
  try { player?.pause(); } catch { /* ignore */ }
  cutPlaying?.();
}

// Play one recording. Resolves 'ok' when it ends, 'cut' when stopped for another line, 'fail' when
// it can't play: never heard and offline, refused (the page needs a tap again), or not started
// within `start` ms (slow Wi-Fi). A failed clip is stopped, so it can't start late over what comes next.
function playSrc(src, r, my, safety, start = CLIP_START) {
  return new Promise((resolve) => {
    if (!player) { resolve('fail'); return; }
    let done = false, started = false, at = -1, moved = 0;
    const finish = (how) => {
      if (done) return;
      done = true;
      busy = false;
      player.onended = player.onerror = player.onplaying = null;
      clearTimeout(late); clearTimeout(net); clearInterval(beat);
      if (cutPlaying === cut) cutPlaying = null;
      if (how === 'fail') { try { player.pause(); player.removeAttribute('src'); player.load(); } catch { /* ignore */ } }
      music.duck(false);
      resolve(how);
    };
    const cut = () => finish('cut');
    cutPlaying = cut;
    busy = true;
    music.duck(true);
    const late = setTimeout(() => { if (!started) { stats.clipLate++; finish('fail'); } }, start);
    const net = setTimeout(() => finish(started ? 'ok' : 'fail'), Math.max(safety, start + 500)); // a safety net
    const go = () => { if (!started) { started = true; moved = Date.now(); } };
    // the heartbeat: once started, the clip's time has to keep moving on
    const beat = setInterval(() => {
      if (!started || done) return;
      if (player.ended) { finish('ok'); return; }
      const t = player.currentTime;
      if (t > at + 0.02) { at = t; moved = Date.now(); } else if (Date.now() - moved > CLIP_STALL) { stats.clipStall++; finish('fail'); }
    }, 250);
    player.onplaying = go;
    player.onended = () => finish('ok');
    player.onerror = () => finish('fail');
    player.src = src;
    player.playbackRate = r;
    try {
      const p = player.play();
      if (p) p.then(go).catch((e) => { if (e?.name === 'NotAllowedError') needTap = true; finish('fail'); });
    } catch { finish('fail'); }
    if (my !== seq) finish('cut');
  });
}
// the recorded voice's clips are made at the usual pace
const playClip = (text, r, my) => playSrc(base + clipKey(text) + '.mp3', Math.max(0.6, Math.min(1.4, r / 0.95)), my, 4000 + normalize(text).length * 140);

// Speak text; resolves when finished, interrupted, or after a safety timeout, with how it went:
// 'ok', 'cut' or 'silent'.
export function speak(text, opts = {}) { return speakParts([text], opts); }

// Speak several pieces in order (a story, then its question). They come from the recorded voice
// when every piece has a clip; otherwise all of it is said by the device's voice, so one line never
// switches voices halfway (unless a clip can't play: the device's voice says the rest).
export async function speakParts(parts, { rate: r, interrupt = true } = {}) {
  const list = parts.filter(Boolean).map(normalize).filter(Boolean);
  if (!list.length) return 'ok';
  const wasBusy = synth && (synth.speaking || synth.pending);
  if (interrupt) stopSpeech();
  const my = ++seq;
  return sayList(list, r ?? rate, my, interrupt && wasBusy);
}

// Speak and play in order, as one line that a tap or the next line cuts short: text (the voice) and
// recordings kept on the device ({ url, before, after, gap }: a letter sound, with something to
// light up while it plays; with no url, before/after light it for hold ms). Resolves true if it got to the end.
export async function speakMix(steps, { rate: r } = {}) {
  const wasBusy = synth && (synth.speaking || synth.pending);
  stopSpeech();
  const my = ++seq;
  const pace = r ?? rate;
  for (const st of steps) {
    if (my !== seq) return false;
    if (typeof st === 'string') { const t = normalize(st); if (t) await sayList([t], pace, my, wasBusy); continue; }
    if (st.url) {
      st.before?.();
      const how = await playSrc(st.url, 1, my, 3000);
      st.after?.();
      stats[how === 'fail' ? 'soundFail' : 'sound']++;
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
      if (my !== seq) return 'cut';
      const how = await playClip(list[i], pace, my);
      if (how === 'cut' || my !== seq) return 'cut';
      if (how === 'fail') { stats.clipFail++; return device(list.slice(i).join(' '), pace, my, false); } // the device says the rest
      stats.clip++;
      if (i < list.length - 1) await new Promise((res) => setTimeout(res, /,$/.test(list[i]) ? 220 : 420)); // a list goes quicker
    }
    return my === seq ? 'ok' : 'cut';
  }
  if (list.some((x) => !hasClip(x))) stats.missed.push(...list.filter((x) => !hasClip(x)).slice(0, 2));
  if (stats.missed.length > 60) stats.missed.splice(0, stats.missed.length - 60);
  return device(list.join(' '), pace, my, wasBusy);
}

// The device's own voice. Resolves 'ok', 'cut', or 'silent': no voice here, refused, or stuck (iOS
// can leave it silent after a sleep, its line never starting): then the next tap starts it again.
function device(text, r, my, wasBusy) {
  if (!text) return Promise.resolve('ok');
  if (!synth) { stats.silent++; return Promise.resolve('silent'); }
  stats.device++;
  return new Promise((resolve) => {
    let done = false, started = false;
    const finish = (how) => { if (done) return; done = true; clearTimeout(late); clearTimeout(net); music.duck(false); if (how === 'silent') stats.silent++; resolve(how); };
    music.duck(true);
    const u = new SpeechSynthesisUtterance(speakable(text));
    if (!voice) voice = chooseVoice();
    if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = 'en-US';
    u.rate = r;
    u.pitch = 1.05;
    u.onstart = () => { started = true; };
    u.onend = () => finish(my === seq ? 'ok' : 'cut');
    u.onerror = (e) => {
      if (e?.error === 'not-allowed') needTap = true;
      finish(my !== seq || e?.error === 'interrupted' || e?.error === 'canceled' ? 'cut' : 'silent');
    };
    const late = setTimeout(() => {
      if (my !== seq) return finish('cut');
      if (started) return;
      needTap = true;
      try { synth.cancel(); } catch { /* ignore */ }
      finish('silent');
    }, VOICE_START + (wasBusy ? 90 : 0));
    const net = setTimeout(() => finish(my !== seq ? 'cut' : started ? 'ok' : 'silent'), 1700 + String(text).length * 95);
    // Safari can drop an utterance queued right after cancel(), so give it a moment.
    const go = () => { if (my !== seq) return finish('cut'); try { synth.speak(u); } catch { finish('silent'); } };
    if (wasBusy) setTimeout(go, 90); else go();
  });
}
