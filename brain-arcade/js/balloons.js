// Balloon Pop. The answers float up as balloons; popping the right one lets out a big soap bubble
// that bounces around until popped (tap or swipe), each pop splitting a bubble into three smaller
// ones (bubbles.js), 13 pops in all. When the last one is gone, the next balloons float up; a child
// who stops popping gets a pointing hand after 3 seconds, and after 6 the rest float away (v39). A
// second-try answer lets out none: the balloon lights up and floats away. During a level check
// every answer lets one out (there is no right or wrong shown then), and a question answered on a
// card or by spelling gets a surprise balloon that waits to be popped (by itself after 9 s). Friends freed from bubbles go into
// the child's album (bubble-album.js). A golden bubble (rarer friends) comes from a learning moment, not
// chance: an answer that made a fact solid, or an earlier miss answered right (play.js sets
// skin.special), at most two a round. Stars unlock bubble themes (🎨; new ones wait under the present
// tree in My World). The round ends with the bubbles popped, the friends found, and the totals so far,
// as balloons rise (they pop too, if tapped).
// The scene grows with the child (hills.js): the friends found live on the hills, and each level
// brings something new to the sky or the hills.
import { sfx } from './sfx.js';
import { wait, burst, centerIn, fitLabels, optionInner, esc, mark } from './ui.js';
import { Skin, Waits, COLORS } from './skin.js';
import { BubbleField } from './bubbles.js';
import { store } from './store.js';
import { FRIENDS, THEMES, pickFriend, themeOf, themesFor, loadRecord, rarityOf, BUBBLE_FX, bubbleFxFor } from './bubble-album.js';
import { speak } from './speech.js';
import { BALLOON } from './lines.js';
import { skyArt } from './art.js';
import { growArt, friendHTML, friendsHTML, SPOTS, GROW, lifeArt } from './hills.js';
import { levelOf } from './milestones.js';

const GOLD_MAX = 2; // golden bubbles a round
export const POP_WAIT = 9000; // ms a surprise balloon waits for its tap
const GROW_SAY = Object.fromEntries(GROW.map((g) => [g.id, g.say]));

export class Balloons extends Skin {
  maxWord = 8;
  firstTry = 'lets out bubbles';
  constructor(stage, opts) {
    super(stage, opts);
    this.turnEveryAnswer = true; // play.js: during a level check every answer lets out bubbles
    this.w = new Waits();
  }
  start() {
    const p = this.player || { stars: 0 };
    this.rec = loadRecord(p);
    this.newFriends = [];
    this.goldens = 0;
    const theme = themeOf(this.rec.theme);
    const level = p.hillsLevel ?? (this.player ? levelOf(this.player).level : 1); // a team: its furthest along
    const grow = growArt(level, this.rec.sceneSeen);
    const look = bubbleFxFor(level); // prettier bubbles with each few levels, shown off the first time
    this.freshLook = look.filter((id) => !this.rec.sceneSeen.includes(`fx-${id}`));
    this.level = level;
    this.stage.innerHTML = `<div class="scene sky th-${theme.id}${grow.rainbow ? ' grow-rainbow' : ''}">${skyArt()}<div class="layer"></div>
      <div class="bub-count hidden" aria-label="Bubbles popped"><i class="bub-ico"></i><b>0</b></div>
      ${themesFor(p.stars, this.rec).length > 1 ? '<button class="bub-theme-btn" aria-label="Pick your bubbles">🎨</button>' : ''}<div class="bub-toast hidden"></div><div class="fx"></div></div>`;
    this.scene = this.stage.querySelector('.scene');
    this.layer = this.stage.querySelector('.layer');
    this.fx = this.stage.querySelector('.fx');
    this.countEl = this.stage.querySelector('.bub-count');
    this.hills = this.stage.querySelector('.hills');
    const life = lifeArt(p.kids || (this.player ? [this.player] : [])); // their monsters on the far hills, their rocket overhead
    this.hills.insertAdjacentHTML('beforebegin', `<div class="grow-sky">${grow.sky}</div><div class="life-sky">${life.sky}</div>`);
    this.hills.querySelector('.land').insertAdjacentHTML('afterend', life.ground);
    this.hills.insertAdjacentHTML('beforeend', grow.ground + friendsHTML(this.rec.friends));
    if (grow.fresh.length) this.grew(grow.fresh);
    this.field = new BubbleField(this.scene, {
      big: (p.grade ?? 1) < 0, theme, look, onPop: (n) => this.counted(n),
      pickFriend: (gold) => pickFriend(this.rec.friends, { gold }), onFriend: (e) => this.freed(e),
    });
    this.stage.querySelector('.bub-theme-btn')?.addEventListener('click', (e) => { if (!this.field.popUnder(e)) this.pickTheme(); }); // (a bubble under it pops: it used to open the picker over the game)
    if (window.__BA_TEST) window.__BA_TEST.bubbles = { spots: () => this.field.spots(), count: () => this.field.count(), sizes: () => this.field.sizes.slice(), popped: () => this.field.total, busy: () => this.busy, leaving: () => this.field.leaving(), hinting: () => this.field.hinting(), idle: () => this.field.clock - this.field.lastTouch, friends: () => ({ ...this.rec.friends }), goldens: () => this.goldens, look: () => this.field.looks() };
  }
  show(item) {
    this.clear();
    const n = item.options.length, sz = this.size(n);
    this.layer.style.setProperty('--bw', sz + 'px');
    item.options.forEach((o, i) => {
      const b = document.createElement('button');
      b.className = 'balloon';
      b.style.setProperty('--c', COLORS[(i + this.round * 3) % COLORS.length]);
      b.style.left = ((i + 0.5) / n) * 100 + '%';
      b.style.top = (n > 2 ? (i % 2 ? 34 : 14) : 22) + Math.random() * 6 + '%';
      b.style.setProperty('--d', i * 0.1 + 's');
      b.style.setProperty('--bob', 2.4 + Math.random() * 1.4 + 's');
      b.innerHTML = `<span class="b-body">${optionInner(o)}</span><span class="b-knot"></span><span class="b-string"></span>`;
      this.bind(b, i);
      this.layer.appendChild(b);
      this.els.push(b);
    });
    this.round++;
    fitLabels(this.stage);
  }

  // A friend freed from a bubble joins the album; a new one gets a cheer and jumps onto the hills,
  // one already there hops.
  freed(e) {
    const f = this.rec.friends;
    const isNew = !f[e];
    f[e] = (f[e] || 0) + 1;
    const on = [...this.hills.querySelectorAll('.hf')].find((h) => h.dataset.e === e);
    if (on) { on.classList.remove('hop', 'arrive'); void on.offsetWidth; on.classList.add('hop'); }
    if (isNew) {
      this.newFriends.push(e);
      this.toast(`<span class="bt-friend">${e}</span> New friend${rarityOf(e) === 2 ? ' (a rare one!)' : ''}!`, 1600);
      const n = this.hills.querySelectorAll('.hf').length;
      if (!on && n < SPOTS.length) this.hills.insertAdjacentHTML('beforeend', friendHTML(e, n, 'arrive'));
    }
    store.saveSoon();
  }
  // Something new came with a level: it arrives with a sparkle (css), said in the toast, once.
  grew(fresh) {
    const seen = (this.rec.sceneSeen ||= []);
    for (const id of fresh) if (!seen.includes(id)) seen.push(id);
    store.saveSoon();
    if (fresh.includes('rainbow')) this.scene.querySelector('.sky-arc')?.classList.add('arrive');
    const one = fresh.length === 1 ? GROW_SAY[fresh[0]] : null;
    setTimeout(() => {
      if (this.w.aborted) return;
      sfx.star();
      this.toast(one ? `✨ ${one} came to your hills!` : '✨ Your hills grew!', 3200);
    }, 900);
  }
  toast(html, ms = 1600) {
    const t = this.stage.querySelector('.bub-toast');
    if (!t) return;
    t.innerHTML = html;
    t.classList.remove('hidden', 'show');
    void t.offsetWidth;
    t.classList.add('show');
    clearTimeout(this.toastT);
    this.toastT = setTimeout(() => t.classList.add('hidden'), ms);
  }
  // 🎨: the bubble themes, with the locked ones showing how many stars they need
  pickTheme() {
    if (this.stage.querySelector('.bub-sheet')) return;
    const p = this.player || { stars: 0 };
    const sheet = document.createElement('div');
    sheet.className = 'bub-sheet';
    sheet.innerHTML = `<div class="bs-card"><h3>Pick your bubbles</h3><div class="bs-list">${THEMES.map((t) => {
      const open = themesFor(p.stars, this.rec).includes(t);
      return `<button class="bs-theme th-${t.id}${t.id === this.rec.theme ? ' on' : ''}" data-id="${t.id}" ${open ? '' : 'disabled'}><span>${open ? t.icon : '🔒'}</span><b>${esc(t.name)}</b>${open ? '' : `<small>${t.team ? '🤝 team prize' : `⭐ ${t.stars}`}</small>`}</button>`;
    }).join('')}</div></div>`;
    this.stage.appendChild(sheet); // the stage, not the scene: with the answers docked the scene is short
    sheet.addEventListener('click', (e) => {
      const b = e.target.closest('.bs-theme');
      if (b && !b.disabled) {
        sfx.tap();
        this.rec.theme = b.dataset.id;
        store.saveSoon();
        const t = themeOf(b.dataset.id);
        this.field.setTheme(t);
        this.scene.className = this.scene.className.replace(/\bth-\S+/, `th-${t.id}`);
      }
      if (b || e.target === sheet) sheet.remove();
    });
  }

  counted(n) {
    const c = this.countEl;
    c.classList.remove('hidden');
    c.querySelector('b').textContent = n;
    c.classList.remove('bump');
    void c.offsetWidth;
    c.classList.add('bump');
  }

  // Pop balloon i and let the bubbles out; resolves when they're all gone (or Home is tapped).
  async popOut(i) {
    const el = this.els[i];
    if (!el) return;
    sfx.pop();
    const c = centerIn(el.querySelector('.b-body'), this.scene);
    el.classList.add('popped');
    this.els.forEach((e, j) => { if (j !== i) e.classList.add('flyaway'); });
    await this.bubbles(c);
    this.clear();
  }
  // The first bubbles since the level brought something prettier: the toast says what, once.
  newLook() {
    const ids = this.freshLook;
    this.freshLook = [];
    const seen = (this.rec.sceneSeen ||= []);
    for (const id of ids) if (!seen.includes(`fx-${id}`)) seen.push(`fx-${id}`);
    store.saveSoon();
    const one = ids.length === 1 ? BUBBLE_FX.find((f) => f.id === ids[0]) : null;
    setTimeout(() => { if (!this.w.aborted) this.toast(`✨ ${one ? one.say : `Fancy new bubbles for level ${this.level}!`}`, 2800); }, 350);
  }
  async bubbles(c) {
    if (this.w.aborted) return;
    this.busy = true;
    if (this.freshLook?.length) this.newLook();
    burst(this.fx, c.x, c.y, { n: 10, spread: 70 });
    const gold = !!this.special && this.goldens < GOLD_MAX;
    this.special = false;
    if (gold) { this.goldens++; this.rec.golden++; }
    await this.w.until((done) => this.field.burst(c.x, c.y, { gold }).then(() => done(true)));
    this.busy = false;
  }
  markRight(i) { return this.popOut(i); }
  neutral(i) { return this.popOut(i); }
  // right on the second try: the balloon lights up and floats away with the others, no bubbles
  async gotIt(i) {
    mark(this.els[i], 'got');
    await wait(450);
    this.els.forEach((e) => e.classList.add('flyaway'));
    await wait(550);
    this.clear();
  }

  // While the child types or picks a card below, a balloon waits just above the answers and fills a
  // little with each key or tile; a right answer lets it float up and pop (reward), otherwise it
  // drifts away.
  thinking(on, how) {
    if (on) {
      if (this.pump || this.w.aborted) return;
      const b = document.createElement('div');
      b.className = 'balloon pump';
      b.style.setProperty('--c', COLORS[Math.floor(Math.random() * COLORS.length)]);
      b.style.setProperty('--fill', '0.5');
      b.innerHTML = '<span class="b-body"></span><span class="b-knot"></span><span class="b-string"></span>';
      b.addEventListener('pointerdown', () => { // not full yet: it wobbles (the answer fills it)
        if (!b.classList.contains('pump') || b.classList.contains('flyaway')) return;
        sfx.bump();
        b.classList.remove('nudge');
        void b.offsetWidth;
        b.classList.add('nudge');
      });
      this.layer.appendChild(b);
      this.pump = b;
      return;
    }
    if (!this.pump || how === 'right' || how === 'turn') return; // reward() lets it go
    const b = this.pump;
    this.pump = null;
    b.classList.add('flyaway');
    setTimeout(() => b.remove(), 900);
  }
  typing(n) {
    const b = this.pump;
    if (!b) return;
    b.style.setProperty('--fill', Math.min(0.92, 0.5 + n * 0.12).toFixed(2));
    b.classList.remove('puff');
    void b.offsetWidth;
    b.classList.add('puff');
  }

  // A right answer given on a card or by spelling: the balloon that was filling up (or a surprise
  // one) floats up and waits for the child to pop it (a hand points after a moment). The user saw
  // it pop by itself and asked why (2026-12-08); now it does only if nobody taps it for 9 seconds.
  async reward() {
    if (this.w.aborted) return;
    this.busy = true;
    const b = this.pump || document.createElement('button');
    this.pump = null;
    b.className = 'balloon surprise';
    if (!b.style.getPropertyValue('--c')) b.style.setProperty('--c', COLORS[Math.floor(Math.random() * COLORS.length)]);
    b.style.setProperty('--d', '0s');
    b.style.setProperty('--bob', '2.6s');
    b.style.left = b.isConnected ? '50%' : 30 + Math.random() * 40 + '%';
    b.style.top = '26%';
    if (!b.isConnected) b.innerHTML = '<span class="b-body"></span><span class="b-knot"></span><span class="b-string"></span>';
    this.layer.appendChild(b);
    this.els = [b];
    await this.w.until((done) => {
      const hint = setTimeout(() => b.classList.add('tap-me'), 1400);
      const t = setTimeout(() => done(true), POP_WAIT);
      b.addEventListener('click', () => { clearTimeout(hint); clearTimeout(t); done(true); }, { once: true });
    });
    b.classList.remove('tap-me');
    await this.popOut(0);
  }

  // Playing together, the team goal reached (play.js, v34): a big bubble for each child at once, to pop
  // together, into the family's bubbles.
  async teamGoal(n = 2) {
    if (this.w.aborted || !this.field) return;
    this.busy = true;
    const W = this.scene.clientWidth, H = this.scene.clientHeight, all = [];
    this.toast('🎯 Team bubbles! Pop them together!', 2600);
    if (window.__BA_TEST?.goal) window.__BA_TEST.goal.bubbles = n;
    for (let k = 0; k < n; k++) {
      const x = (W * (k + 1)) / (n + 1), y = H * 0.3;
      burst(this.fx, x, y, { n: 12, spread: 80 });
      all.push(this.field.burst(x, y));
    }
    await this.w.until((done) => Promise.all(all).then(() => done(true)));
    this.busy = false;
  }

  abort() { this.w.abort(); this.field?.stop(); }

  async finish() {
    sfx.win();
    for (let k = 0; k < 10; k++) {
      const b = document.createElement('div');
      b.className = 'balloon deco rise';
      b.style.setProperty('--c', COLORS[k % COLORS.length]);
      b.style.left = 5 + Math.random() * 90 + '%';
      b.style.setProperty('--d', k * 0.08 + 's');
      b.innerHTML = '<span class="b-body"></span><span class="b-knot"></span><span class="b-string"></span>';
      b.addEventListener('pointerdown', () => {
        if (b.classList.contains('popped')) return;
        const c = centerIn(b.querySelector('.b-body'), this.scene);
        b.classList.add('popped');
        sfx.pop();
        burst(this.fx, c.x, c.y, { n: 8, spread: 50 });
      });
      this.layer.appendChild(b);
    }
    const n = this.field.total;
    if (n && this.player) {
      const rec = this.rec;
      rec.best = Math.max(rec.best, n);
      rec.total += n;
      rec.rounds++;
      store.saveSoon();
      const found = Object.keys(rec.friends).length;
      const card = document.createElement('div');
      card.className = 'bub-done';
      card.innerHTML = `<i class="bub-ico big"></i><b>${n}</b><span>bubble${n === 1 ? '' : 's'} popped!</span>
        ${this.newFriends.length ? `<em>New friend${this.newFriends.length > 1 ? 's' : ''}: ${this.newFriends.join(' ')}</em>` : ''}
        <small>🫧 ${rec.total.toLocaleString()} popped in all · album ${found} of ${FRIENDS.length}</small>`;
      this.scene.appendChild(card);
      await wait(this.newFriends.length ? 3200 : 2600);
    } else await wait(1800);
  }
  destroy() {
    this.w.abort();
    this.field?.destroy();
    if (window.__BA_TEST?.bubbles) delete window.__BA_TEST.bubbles;
    super.destroy();
  }
}
