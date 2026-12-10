// What every game "skin" can do. The play screen (play.js) asks the skin to show a question's
// answers, then tells it what happened: markRight / markWrong / reveal / neutral (level check),
// reward (a right answer that wasn't one of the skin's own buttons), gotIt (right on the second
// try: no game turn), finish (end of the round). firstTry: what a first-try answer earns, for the
// note shown after a second-try answer ("... feeds your monster").
import { sfx } from './sfx.js';
import { maxLabel, wait, mark, anyTap } from './ui.js';

export const COLORS = ['#ff6b6b', '#4dabf7', '#ffa94d', '#51cf66', '#9775fa', '#f783ac', '#f7c531', '#20c997'];

export class Skin {
  constructor(stage, { onPick, player } = {}) { this.stage = stage; this.onPick = onPick; this.player = player; this.els = []; this.round = 0; }
  handles(item) {
    if (item.kind !== 'choice') return false;
    if (item.layout === 'picture' || item.layout === 'short') return true;
    return item.layout === 'word' && maxLabel(item) <= this.maxWord;
  }
  bind(el, i) {
    el.addEventListener('click', () => { if (!el.disabled && !el.classList.contains('wrong')) this.onPick(i); });
  }
  size(n) {
    const r = this.stage.getBoundingClientRect();
    return Math.max(70, Math.min(160, Math.min(r.width / (n + 0.7), r.height * 0.42)));
  }
  // a wrong pick: a red ✕ (ui.js mark); the answer after a miss: a green ✓
  markWrong(i) { const el = this.els[i]; if (!el) return; mark(el, 'wrong'); el.disabled = true; }
  reveal(i) { mark(this.els[i], 'reveal'); }
  // right on the second try: the answer lights up and the others go, without the game's turn
  async gotIt(i) {
    const el = this.els[i];
    mark(el, 'got');
    this.els.forEach((e) => { if (e !== el) e.classList.add('fade'); });
    await wait(900);
    this.clear();
  }
  async neutral(i) { this.els[i]?.classList.add('picked'); sfx.soft(); await wait(380); this.clear(); }
  // While the answers are keys, letter tiles or cards docked below the game (play.js), the game
  // watches: thinking(true, 'keys' | 'tiles' | 'cards') when they come up, typing(n) after each key
  // or tile (n typed so far), thinking(false, how) once answered: how is 'right' or 'turn' (reward()
  // comes next), 'got' (right on the second try) or 'miss'.
  thinking() {}
  typing() {}
  lock() { this.els.forEach((e) => { e.disabled = true; }); }
  clear() { this.els.forEach((e) => e.remove()); this.els = []; }
  progress() {}
  destroy() { this.stage.innerHTML = ''; }
}

// Waiting that Home can cut short: until(setup) resolves with what setup's done() is given, or
// null once abort() is called. Skins that run long animations or wait for taps use it.
export class Waits {
  constructor() { this.cancels = new Set(); this.aborted = false; }
  until(setup) {
    return new Promise((resolve) => {
      if (this.aborted) { resolve(null); return; }
      let open = true;
      const cancel = () => finish(null);
      const finish = (v) => { if (!open) return; open = false; this.cancels.delete(cancel); resolve(v); };
      this.cancels.add(cancel);
      setup(finish);
    });
  }
  sleep(ms) { return this.until((done) => setTimeout(() => done(true), ms)); }
  abort() { this.aborted = true; for (const c of [...this.cancels]) c(); }
}

// A game's announcement card: its button, or a tap anywhere on it (ui.js anyTap), moves on. w is
// what Home can cut short (a Waits, or the chess room); resolves with the button, or null after Home.
export const tapThrough = (w, el, sel) => w.until((done) => anyTap(el, sel, (b) => { sfx.tap(); done(b); }));
