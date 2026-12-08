// Monster Munch: a pet monster to raise. Each child has one monster that stays between rounds
// (monster-pet.js has the rules, monster-art.js draws it). It starts as an egg; right answers warm
// it until it hatches and the child names it. Then before each round the child picks what it eats
// today, every right answer (on the first try) feeds it a treat, and what it eats most shapes how
// it grows. After a wrong answer it tilts its head, curious: a mistake is never yucky. Stars
// unlock hats (👒 button) and things for its room; grown monsters move into the Monster Castle (🏰)
// and a new egg arrives. During a level check every answer feeds it (no right or wrong is shown).
// The monster remembers its menu: the child picks once a day (or when learning opened a new menu),
// and 🍽️ changes it. New hats and room things wait in the home screen's gift box, not here.
// The same monster eats in every game (play.js shows it in the top bar), so it can hatch somewhere
// else: then it gets its name here (or at home) before anything else. Its surprises (ears, a tuft,
// whiskers...: monster-pet.js) come as it grows, and the castle's monsters keep getting them; a ✨
// marks one with something new, and a tap says what.
import { sfx } from './sfx.js';
import { speak, speakParts } from './speech.js';
import { burst, centerIn, fitLabels, optionInner, esc } from './ui.js';
import { Skin, Waits } from './skin.js';
import { store } from './store.js';
import { MENUS, menuOf, menusFor, traitOf, favourites, NAMES, UNLOCKS, HATCH, STAGES, loadPet, isEgg, stageOf, isGrown, treat, moveOut, unlocked, unlockedFor, growthLine, extraLine } from './monster-pet.js';
import { TEAM } from './lines.js';
import { monsterSVG, eggSVG, mouthAt } from './monster-art.js';
import { roomArt, roomProp } from './art.js';
import { MONSTER } from './lines.js';
import { dayKey } from './engine.js';

const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export class MonsterGame extends Skin {
  maxWord = 7;
  constructor(stage, opts) {
    super(stage, opts);
    this.turnEveryAnswer = true; // play.js: during a level check every answer feeds it
    this.w = new Waits();
    this.phase = 'start';
    this.coverOpen = null;
    this.playEl = opts.playEl;
  }
  get pet() { return this._pet; }
  get m() { return this._pet.cur; }
  // read the instructions aloud to children still learning to read; the monster's own lines always
  say(text, always = false) { if (always || (this.player?.grade ?? 1) < 1 || this.player?.settings?.readAloud === 'always') speak(text); }

  async start() {
    this._pet = loadPet(this.player);
    this.stage.innerHTML = `<div class="scene kitchen mroom">${roomArt()}<div class="mdecos"></div><div class="layer"></div>
      <div class="monster" aria-label="Your monster"></div>
      <div class="table"><div class="mtag"><b></b><i><s></s></i></div></div>
      <button class="mbtn mdress" aria-label="Dress up">👒</button><button class="mbtn mhouse" aria-label="Monster Castle">🏰</button>
      <div class="mbanner hidden"></div><div class="fx"></div></div>`;
    const q = (s) => this.stage.querySelector(s);
    this.scene = q('.scene');
    this.layer = q('.layer');
    this.monster = q('.monster');
    this.fx = q('.fx');
    this.tag = q('.mtag');
    this.bannerEl = q('.mbanner');
    this.monster.addEventListener('click', () => this.tickle());
    q('.mdress').addEventListener('click', () => this.dressUp());
    q('.mhouse').addEventListener('click', () => this.house());
    const food = document.createElement('button'); // what it eats today (it remembers between rounds)
    food.className = 'mbtn mfood';
    food.setAttribute('aria-label', 'Food');
    food.textContent = '🍽️';
    food.addEventListener('click', async () => { if (this.phase !== 'play' || this.coverOpen || this.busy) return; sfx.tap(); await this.pickMenu(); if (!this.w.aborted) this.phase = 'play'; });
    this.scene.appendChild(food);
    this.draw();
    this.drawRoom();
    if (window.__BA_TEST) { window.__BA_TEST.monster = { phase: () => this.phase, pet: () => JSON.parse(JSON.stringify(this._pet)) }; window.__BA_TEST.monsterLog ||= []; }
    await this.roundStart();
    if (!this.w.aborted) this.phase = 'play';
  }

  // ------------------------------------------------------------ drawing
  draw() {
    const m = this.m;
    this.monster.innerHTML = isEgg(m) ? eggSVG(m) : monsterSVG(m);
    this.monster.classList.toggle('is-egg', isEgg(m));
    this.stage.querySelector('.mdress').classList.toggle('hidden', isEgg(m));
    this.stage.querySelector('.mfood')?.classList.toggle('hidden', isEgg(m));
    this.updateTag();
  }
  updateTag() {
    const m = this.m, st = stageOf(m);
    let f = 1;
    if (isEgg(m)) f = (m.warm || 0) / HATCH;
    else {
      const k = STAGES.findIndex((s) => s.id === st.id), next = STAGES[k + 1];
      if (next) f = (m.fed - st.from) / (next.from - st.from);
    }
    this.tag.querySelector('b').textContent = isEgg(m) ? 'Egg' : m.name || 'Baby';
    this.tag.querySelector('s').style.width = Math.round(Math.max(0.04, Math.min(1, f)) * 100) + '%';
    this.tag.title = isEgg(m) ? `${m.warm || 0} of ${HATCH} to hatch` : st.name;
  }
  drawRoom() {
    const have = unlockedFor(this.player).filter((u) => u.kind === 'room');
    this.stage.querySelector('.mdecos').innerHTML = have.map(roomProp).join('');
  }
  banner(text, ms = 2200) {
    window.__BA_TEST?.monsterLog?.push(text);
    const b = this.bannerEl;
    b.textContent = text;
    b.classList.remove('hidden');
    clearTimeout(this.bannerT);
    this.bannerT = setTimeout(() => b.classList.add('hidden'), ms);
  }
  cover(html) {
    const el = document.createElement('div');
    el.className = 'cover mcover';
    el.innerHTML = html;
    this.scene.appendChild(el);
    this.coverOpen = el;
    this.playEl?.classList.add('cover-open'); // the question card steps aside so the panel has room (phones)
    return el;
  }
  closeCover(el) { el.remove(); if (this.coverOpen === el) { this.coverOpen = null; this.playEl?.classList.remove('cover-open'); } }
  // wait for a tap on something matching sel inside a cover; resolves with that element (or null after Home)
  tapIn(el, sel) {
    return this.w.until((done) => el.addEventListener('click', (e) => { const b = e.target.closest(sel); if (b && !b.disabled) { sfx.tap(); done(b); } }));
  }

  // ------------------------------------------------------------ before the first question
  async roundStart() {
    if (isGrown(this.m)) await this.movedOut();
    if (this.w.aborted) return;
    if (isEgg(this.m)) { if (!this.m.warm) await this.eggIntro(); return; }
    if (!this.m.name) { // it hatched in another game
      await this.nameIt();
      if (!this.w.aborted) await this.pickMenu(true);
      return;
    }
    // the menu: picked once a day, or again when learning opened a new one (or the saved one is gone)
    const open = menusFor(this.player), known = this.pet.menusKnown || [];
    if (this.pet.menuDay !== dayKey() || open.some((x) => !known.includes(x.id)) || !open.some((x) => x.id === this.pet.menu)) await this.pickMenu();
    else { const f = menuOf(this.pet.menu); this.banner(`${f.emoji} ${this.m.name || 'Your monster'} is eating ${f.said} today`, 1800); }
  }
  async eggIntro() {
    this.phase = 'egg';
    const t = traitOf(this.m.trait);
    const c = this.cover(`<div class="cpanel mpanel"><div class="mp-pet">${eggSVG(this.m, { cls: 'mini' })}</div><h2>${t ? `✨ ${t.egg}` : 'A monster egg!'}</h2>${t ? '<p><b>A rare egg! Something special will hatch.</b></p>' : ''}<p>Answer questions to keep it warm. After ${HATCH} answers, it hatches!</p><button class="btn primary big m-ok">OK!</button></div>`);
    this.say(MONSTER.eggIntro(HATCH));
    await this.tapIn(c, '.m-ok');
    this.closeCover(c);
  }
  async pickMenu(first = false) {
    this.phase = 'menu';
    const m = this.m, last = this.pet.menu;
    const c = this.cover(`<div class="cpanel mpanel"><div class="mp-pet">${monsterSVG(m, { cls: 'mini', big: true })}</div>
      <h2>What should ${esc(m.name)} eat ${first ? 'first' : 'today'}?</h2>
      <div class="mmenus">${(() => { const open = menusFor(this.player), next = MENUS.find((x) => !open.includes(x)); return [...open, ...(next ? [next] : [])].map((x) => open.includes(x) ? `<button class="mmenu${x.id === last ? ' last' : ''}" data-id="${x.id}"><span>${x.foods.slice(0, 3).join('')}</span><b>${x.name}</b></button>` : `<button class="mmenu locked" disabled><span>🔒</span><b>${x.name}</b><small>🌱 keep learning</small></button>`).join(''); })()}</div>
      <p class="mp-note">What it eats most changes how it grows!</p></div>`);
    this.say(MONSTER.menu(m.name, first));
    const b = await this.tapIn(c, '.mmenu');
    this.closeCover(c);
    if (b) { this.pet.menu = b.dataset.id; this.pet.menuDay = dayKey(); this.pet.menusKnown = menusFor(this.player).map((x) => x.id); store.saveSoon(); }
  }
  async movedOut() {
    this.phase = 'moved';
    const m = this.m, name = esc(m.name || 'Your monster');
    const c = this.cover(`<div class="cpanel mpanel"><div class="mp-pet">${monsterSVG(m, { cls: 'mini', big: true })}</div><h2>${name} is all grown up!</h2>
      <p>${name} moved into the Monster Castle 🏰. Visit any time!</p><p><b>And look: a new egg!</b></p><button class="btn primary big m-ok">Hello, egg! 🥚</button></div>`);
    this.say(MONSTER.movedOut(m.name), true);
    await this.tapIn(c, '.m-ok');
    this.closeCover(c);
    moveOut(this.pet);
    store.saveSoon();
    this.draw();
  }
  // ------------------------------------------------------------ answers on plates
  show(item) {
    this.clear();
    this.bannerEl.classList.add('hidden');
    this.monster.classList.remove('happy', 'hmm');
    const n = item.options.length, sz = this.size(n) * 0.95;
    const foods = isEgg(this.m) ? null : menuOf(this.pet.menu).foods;
    this.layer.style.setProperty('--pw', sz + 'px');
    item.options.forEach((o, i) => {
      const t = n === 1 ? 0.5 : i / (n - 1);
      const p = document.createElement('button');
      p.className = 'plate';
      p.style.left = `calc(${sz / 2 + 8}px + (100% - ${sz + 16}px) * ${t})`;
      p.style.top = (n > 2 ? 6 + Math.abs(t - 0.5) * 30 : 14) + '%';
      p.style.setProperty('--d', i * 0.08 + 's');
      p.innerHTML = `${foods ? `<span class="food">${foods[(i + this.round) % foods.length]}</span>` : ''}<span class="dish">${optionInner(o)}</span>`;
      this.bind(p, i);
      this.layer.appendChild(p);
      this.els.push(p);
    });
    this.round++;
    fitLabels(this.stage);
  }
  // fly a plate into the monster's mouth (or onto the egg)
  async fly(el) {
    const m = this.monster.getBoundingClientRect(), e = el.getBoundingClientRect();
    const at = isEgg(this.m) ? { x: 0.5, y: 0.7 } : mouthAt(this.m);
    el.style.setProperty('--tx', m.left + m.width * at.x - (e.left + e.width / 2) + 'px');
    el.style.setProperty('--ty', m.top + m.height * at.y - (e.top + e.height / 2) + 'px');
    el.classList.add('eaten');
    await this.w.sleep(420);
  }
  async treat(el) {
    if (this.w.aborted || !el) return;
    this.busy = true;
    this.els.forEach((e) => { if (e !== el) e.classList.add('fade'); });
    if (isEgg(this.m)) await this.warm(el);
    else await this.eat(el);
    this.clear(); // the eaten plate and the others, now faded
    this.busy = false;
  }
  async eat(el) {
    await this.fly(el);
    sfx.chomp();
    this.monster.classList.add('chomp', 'happy');
    const c = centerIn(this.monster, this.fx);
    burst(this.fx, c.x, c.y - 30, { n: 8, chars: ['💖', '✨', '💛'], spread: 90 });
    const r = treat(this.player);
    store.saveSoon();
    this.updateTag();
    await this.w.sleep(650);
    this.monster.classList.remove('chomp');
    if (r.grew) await this.grow(r.grew, r.extra);
    else if (r.extra) await this.surprise(r.extra);
  }
  async warm(el) {
    await this.fly(el);
    sfx.star();
    const r = treat(this.player);
    store.saveSoon();
    const c = centerIn(this.monster, this.fx);
    burst(this.fx, c.x, c.y, { n: 8, chars: ['✨', '💛', '⭐'], spread: 80 });
    this.monster.innerHTML = eggSVG(this.m);
    this.updateTag();
    this.monster.classList.remove('wobble');
    void this.monster.offsetWidth;
    this.monster.classList.add('wobble');
    await this.w.sleep(700);
    if (r.hatched) await this.hatch();
  }
  async hatch() {
    this.phase = 'hatch';
    this.monster.classList.add('wobble-hard');
    sfx.crack();
    await this.w.sleep(900);
    this.monster.classList.remove('wobble', 'wobble-hard');
    sfx.win();
    const c = centerIn(this.monster, this.fx);
    burst(this.fx, c.x, c.y, { n: 22, spread: 170 });
    burst(this.fx, c.x, c.y, { n: 10, chars: ['🥚', '✨', '💖'], spread: 120 });
    this.draw();
    this.monster.classList.add('popin', 'happy');
    await this.w.sleep(900);
    this.monster.classList.remove('popin');
    await this.nameIt();
    if (!this.w.aborted) await this.pickMenu(true);
    this.phase = 'play';
  }
  async nameIt() {
    this.phase = 'name';
    let pool = shuffle(NAMES);
    const names = () => { if (pool.length < 3) pool = shuffle(NAMES); return pool.splice(0, 3); };
    const t = traitOf(this.m.trait);
    const c = this.cover(`<div class="cpanel mpanel"><div class="mp-pet">${monsterSVG(this.m, { cls: 'mini', big: true })}</div><h2>It hatched! What's its name?</h2>${t ? `<p class="mp-note">✨ A rare monster, with ${t.name}!</p>` : ''}
      <div class="mnames"></div><button class="btn ghost m-more">🔀 Other names</button></div>`);
    const fill = () => { c.querySelector('.mnames').innerHTML = names().map((n) => `<button class="btn big m-name" data-n="${esc(n)}">${esc(n)}</button>`).join(''); };
    fill();
    this.say(MONSTER.hatched);
    for (;;) {
      const b = await this.tapIn(c, '.m-name, .m-more');
      if (!b) break;
      if (b.classList.contains('m-more')) { fill(); continue; }
      this.m.name = b.dataset.n;
      store.saveSoon();
      break;
    }
    this.closeCover(c);
    if (this.m.name) { this.updateTag(); speak(MONSTER.hiIm(this.m.name)); }
  }
  async grow(stage, extra = null) {
    this.phase = 'grow';
    sfx.win();
    const c = centerIn(this.monster, this.fx);
    burst(this.fx, c.x, c.y, { n: 14, chars: ['✨', '⭐', '💫'], spread: 140 });
    this.monster.classList.add('growing');
    await this.w.sleep(380);
    this.draw();
    await this.w.sleep(520);
    this.monster.classList.remove('growing');
    const lines = [growthLine(this.m, stage), extraLine(extra)].filter(Boolean);
    this.banner(lines.join(' '), (stage.id === 'grown' ? 3200 : 2600) + (lines.length - 1) * 1800);
    speakParts(lines);
    await this.w.sleep((stage.id === 'grown' ? 2600 : 1900) + (lines.length - 1) * 1600);
    this.phase = 'play';
  }
  // a grown monster's surprise (one every EXTRA_EVERY treats)
  async surprise(extra) {
    this.phase = 'grow';
    sfx.win();
    const c = centerIn(this.monster, this.fx);
    burst(this.fx, c.x, c.y, { n: 12, chars: ['✨', '💫', '💖'], spread: 130 });
    this.monster.classList.add('growing');
    await this.w.sleep(380);
    this.draw();
    await this.w.sleep(520);
    this.monster.classList.remove('growing');
    const line = extraLine(extra);
    this.banner(line, 2600);
    speak(line);
    await this.w.sleep(1900);
    this.phase = 'play';
  }

  markRight(i) { return this.treat(this.els[i]); }
  neutral(i) { return this.treat(this.els[i]); }
  // a wrong answer: the monster tilts its head and has a think (no yuck face)
  markWrong(i) {
    super.markWrong(i);
    this.monster.classList.remove('hmm');
    void this.monster.offsetWidth;
    this.monster.classList.add('hmm');
    clearTimeout(this.hmmT);
    this.hmmT = setTimeout(() => this.monster.classList.remove('hmm'), 900);
  }
  // While the child types or picks a card below, the monster watches the answer go in: its eyes look
  // down at the keys and it nods along with each one.
  thinking(on) { this.monster.classList.toggle('watch', !!on); }
  typing() {
    this.monster.classList.remove('nod');
    void this.monster.offsetWidth;
    this.monster.classList.add('nod');
  }
  // right on the second try: a smile, no treat (treats are for a first try)
  get firstTry() { return this._pet && isEgg(this.m) ? 'warms your egg' : 'feeds your monster'; }
  async gotIt(i) {
    this.monster.classList.remove('hmm');
    this.monster.classList.add('happy');
    await super.gotIt(i);
    this.monster.classList.remove('happy');
  }
  // a right answer given on a card or by spelling: a treat appears and is eaten
  async reward() {
    if (this.w.aborted) return;
    this.clear();
    const p = document.createElement('div');
    p.className = 'plate deco';
    p.style.left = '50%'; p.style.top = '8%';
    const foods = isEgg(this.m) ? ['✨'] : menuOf(this.pet.menu).foods;
    p.innerHTML = `<span class="food big">${foods[Math.floor(Math.random() * foods.length)]}</span>`;
    this.layer.appendChild(p);
    this.els = [p];
    await this.w.sleep(300);
    await this.treat(p);
    this.clear();
  }

  // ------------------------------------------------------------ things to tap any time
  tickle() {
    if (this.busy || this.coverOpen || this.w.aborted) return;
    sfx.giggle();
    this.monster.classList.remove('tickle');
    void this.monster.offsetWidth;
    this.monster.classList.add('tickle', 'happy');
    clearTimeout(this.tickleT);
    this.tickleT = setTimeout(() => this.monster.classList.remove('tickle', 'happy'), 800);
  }
  async dressUp() {
    if (this.coverOpen || this.busy || isEgg(this.m)) return;
    const back = this.phase;
    this.phase = 'dress';
    const m = this.m, stars = this.player?.stars || 0;
    const hats = UNLOCKS.filter((u) => u.kind === 'hat');
    const c = this.cover(`<div class="cpanel mpanel"><div class="mp-pet">${monsterSVG(m, { cls: 'mini', big: true })}</div><h2>Dress up ${esc(m.name)}</h2>
      <div class="mhats"><button class="mhat${m.hat ? '' : ' on'}" data-id="" aria-label="No hat">🚫</button>${hats.map((u) => (unlockedFor(this.player).includes(u)
      ? `<button class="mhat${m.hat === u.id ? ' on' : ''}" data-id="${u.id}" aria-label="${esc(u.name)}">${u.emoji}</button>`
      : `<button class="mhat locked" data-id="${u.id}" aria-label="${esc(u.name)}, locked"><span>${u.emoji}</span><i>${u.team ? '🤝' : `🔒${u.stars}⭐`}</i></button>`)).join('')}</div>
      <button class="btn primary big m-ok">Done</button></div>`);
    sfx.tap();
    for (;;) {
      const b = await this.tapIn(c, '.mhat, .m-ok');
      if (!b || b.classList.contains('m-ok')) break;
      const u = UNLOCKS.find((x) => x.id === b.dataset.id);
      if (b.classList.contains('locked')) { sfx.bad(); this.say(u.team ? TEAM.itemHint : MONSTER.earn(u.stars, u.name), true); continue; }
      m.hat = b.dataset.id || null;
      store.saveSoon();
      c.querySelectorAll('.mhat').forEach((x) => x.classList.toggle('on', x === b));
      c.querySelector('.mp-pet').innerHTML = monsterSVG(m, { cls: 'mini', big: true });
      this.draw();
    }
    this.closeCover(c);
    this.phase = back;
  }
  async house() {
    if (this.coverOpen || this.busy) return;
    const back = this.phase;
    this.phase = 'house';
    const fam = this.pet.family;
    const who = isEgg(this.m) ? 'your monster' : esc(this.m.name || 'your monster');
    // the grown-ups wander about the castle hall; tap one and it jumps and says hello
    const fresh = fam.filter((f) => f.newEx);
    const shown = [...fresh.slice(-12), ...fam.filter((f) => !f.newEx).slice(-(12 - Math.min(12, fresh.length)))].slice(0, 12);
    const walkers = shown.map((f, i) => {
      const fav = favourites(f)[0];
      return `<button class="mwalker${f.newEx ? ' fresh' : ''}" data-i="${i}" style="--x:${8 + ((i * 37) % 76)}%;--y:${i % 2 ? 6 : 26}%;--dur:${9 + ((i * 7) % 8)}s;--del:-${(i * 1.7) % 6}s"><span class="mw-say">${esc(f.name || '')} ${fav ? fav.emoji : ''}</span>${monsterSVG(f, { cls: 'mini', big: true })}</button>`;
    }).join('');
    const rare = fam.filter((f) => f.trait).length;
    const c = this.cover(`<div class="cpanel mpanel mhouse-panel"><h2>🏰 Monster Castle${fam.length ? ` <small>${fam.length} monster${fam.length === 1 ? '' : 's'}${rare ? ` · ${rare} rare ✨` : ''}</small>` : ''}</h2>
      ${fam.length ? `<div class="mhall"><div class="mh-wall">🏰</div>${walkers}</div>${fam.length > shown.length ? `<p class="mp-note">and ${fam.length - shown.length} more in the towers</p>` : ''}<p class="mh-news" aria-live="polite">${fresh.length ? '✨ Tap a sparkly monster to see what’s new!' : ''}</p>`
        : `<p>When ${who} grows up, it will move in here.</p>`}
      <button class="btn primary big m-ok">Back</button></div>`);
    sfx.tap();
    for (;;) {
      const b = await this.tapIn(c, '.m-ok, .mwalker');
      if (!b || b.classList.contains('m-ok')) break;
      sfx.giggle();
      b.classList.remove('jump');
      void b.offsetWidth;
      b.classList.add('jump');
      const f = shown[+b.dataset.i];
      if (f?.newEx) { // what it got, said once
        const line = extraLine(f.newEx);
        delete f.newEx;
        store.saveSoon();
        b.classList.remove('fresh');
        c.querySelector('.mh-news').textContent = `✨ ${f.name ? line.replace(/^Your monster/, f.name) : line}`;
        speak(line);
      }
    }
    this.closeCover(c);
    this.phase = back;
  }

  abort() { this.w.abort(); }
  async finish() {
    sfx.win();
    this.monster.classList.add('dance', 'happy');
    const c = centerIn(this.monster, this.fx);
    burst(this.fx, c.x, c.y - 30, { n: 22, spread: 170 });
    await this.w.sleep(1800);
  }
  destroy() {
    this.w.abort();
    clearTimeout(this.bannerT);
    clearTimeout(this.tickleT);
    if (window.__BA_TEST?.monster) delete window.__BA_TEST.monster;
    super.destroy();
  }
}
