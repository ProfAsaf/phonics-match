// Royal Runway: a fairytale fashion school. Each round is one show. The child picks which (three are
// offered), reads its invitation, and every right answer is a key to one more door of the closet (v48, runway-closet.js):
// what is behind it is hers to try on, color and mix, and at the end of the round every door is open. The invitation
// makes three wishes, and what grants them is reading it and choosing to fit it (runway-looks.js has the rules). At the end the model walks the
// runway, the child picks the poses, and the ending begins (v52, runway-show.js; runway-judge.js works it out): three judges go
// through that same list and give gems, the gems decide who stands where on the podium, and everyone gets an award. Five shows
// are a school week, and Friday is a ball. Every look goes into the lookbook (📖, runway-book.js),
// and learning opens new collections (gifts.js). During a level check every answer earns a turn.
// The theme is on the wall the whole time (v52: children who had closed the invitation could not find it again): a sign below the
// model with its name, and beside her what the judges want to see, in words, with counters that move as she dresses. A tap on either
// opens the invitation again.
// The younger children get an easier version (v46, runway-sizes.js; ease here): the easy one has shorter invitations and
// two wishes, and the littlest one nothing to read: one color to listen for, three hearts to fill, all of it spoken, and in place of the
// closet three things to pick from (the wardrobe, where the question was).
// The show itself comes after the round is saved (encore, play.js), so leaving during it loses nothing.
import { sfx } from './sfx.js';
import { speakParts } from './speech.js';
import { burst, centerIn, fitLabels, optionInner, esc, mark } from './ui.js';
import { Skin, Waits, tapThrough } from './skin.js';
import { store } from './store.js';
import { autoSay, strandInfo } from './engine.js';
import { RUNWAY, RUNWAY_LITTLE } from './lines.js';
import { runwaySize } from './home-games.js';
import { COLORS, SLOTS, MODELS, MOST_GEMS, WEEK, wishState, shortOf, slotAt, piecesFor, pieceOf, idOf, loadRunway, saveShow, addAward, themeChoices, themeOf, dayOf, ballOpen } from './runway-looks.js';
import { newCloset, visit } from './runway-closet.js';
import { littleOffers, nextColor, sized } from './runway-sizes.js';
import { SCHOOL, STAR_GEMS, clubOf, holdShow, lookName, weekGems, weekLooks } from './runway-judge.js';
import { showEnd } from './runway-show.js';
import { dollSVG, pieceSVG, heartsHTML } from './runway-art.js';
import { roomHTML, MIRROR, showHTML, showPic } from './runway-room.js';
import { lookbook, modelsHTML, ownFriend } from './runway-book.js';
import { animal, pic, pics } from './pictures.js';
import { loadPet } from './monster-pet.js';
import { monsterSVG } from './monster-art.js';

const TAGS = ['#ff9fc1', '#ffd05c', '#7fd6cf', '#b79bf5', '#8cc4ff', '#ffb079'];
const POSE_ROW = [['wave', '👋', 'Wave', 'happy'], ['tada', '🙌', 'Ta-da', 'happy'], ['kiss', '😘', 'Blow a kiss', 'happy'], ['hips', '😎', 'Look cool', 'smile'], ['point', '☝️', 'Point up', 'wow']];
const FANS = ['bunny', 'fox', 'kitty', 'pal-bear', 'pal-panda', 'pal-koala', 'pal-tiger', 'pal-lion', 'pal-monkey', 'pal-pig', 'pal-dog', 'pal-axolotl'];
const SPARKS = ['✨', '💖', '⭐'].map(pic);
const POSES_WANTED = 3;
const SETTLE = 400; // ms
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export class RunwayGame extends Skin {
  maxWord = 7;
  constructor(stage, opts) {
    super(stage, opts);
    this.turnEveryAnswer = true; // play.js: during a level check every answer earns a key
    this.w = new Waits();
    this.phase = 'start';
    this.playEl = opts.playEl;
    this.look = {}; // what the model wears: { slot: piece id }
    this.closet = newCloset(); // which doors are open, and the keys in hand
    this.turns = 0;
    this.pose = 'stand';
    this.mood = 'smile';
    this.ease = runwaySize(opts.player); // 'little', 'easy' or 'full'
    this.little = this.ease === 'little';
  }
  get firstTry() { return 'adds to your look'; }
  // read aloud by the app's own rule for questions, until the child reads well (after that they read it
  // themselves: that is the point), or as Edit player says. The littlest version always speaks: it has nothing to read.
  // Gives a promise that ends when it has been said (nothing, when it isn't read aloud).
  say(text) { return this.player && (this.little || autoSay({}, this.player)) ? speakParts([].concat(text)) : null; }

  async start() {
    this.rw = loadRunway(this.player);
    this.playEl?.classList.toggle('prek', (this.player?.grade ?? 0) < 0); // (play.js sets it at the first question; the menus come before)
    this.playEl?.classList.toggle('rw-little', this.little);
    this.stage.innerHTML = `<div class="scene rw-scene"><div class="rw-back"></div>
      <div class="rw-spot"><div class="rw-mirror">${MIRROR}</div><button class="rw-model" aria-label="Your model"></button></div>
      <div class="rw-bar"></div><div class="layer"></div>
      <button class="rw-wishes hidden"></button><button class="rw-sign hidden"></button><button class="mbtn rw-book" aria-label="Lookbook">${pic('📖')}</button>
      <div class="mbanner hidden"></div><div class="fx"></div></div>`;
    const q = (s) => this.stage.querySelector(s);
    this.scene = q('.scene');
    this.layer = q('.layer');
    this.model = q('.rw-model');
    this.fx = q('.fx');
    this.bannerEl = q('.mbanner');
    this.wishes = q('.rw-wishes');
    this.sign = q('.rw-sign');
    this.watch = new ResizeObserver(() => this.fit());
    this.watch.observe(this.scene);
    this.card = this.playEl?.querySelector('.qpanel');
    if (this.card) this.watch.observe(this.card);
    this.setRoom(['party.pink', 'starry.purple', 'gown.blue', 'petal.green']);
    this.model.addEventListener('click', () => this.twirl());
    for (const b of [this.wishes, this.sign]) b.addEventListener('click', () => { if (!this.busyNow('dress')) { sfx.tap(); this.invite(true); } });
    q('.rw-book').addEventListener('click', () => { if (!this.busyNow()) this.book(); });
    if (window.__BA_TEST) window.__BA_TEST.runway = { phase: () => this.phase, look: () => ({ ...this.look }), turns: () => this.turns, closet: () => ({ doors: [...this.closet.doors], keys: this.closet.keys, aisle: this.closet.aisle }), theme: () => this.theme?.id, struck: () => this.struck, event: () => this.event || null, size: () => this.ease, show: () => this.theme || null, wishes: () => (this.theme ? this.state() : null) };
    this.draw();
    if (!this.rw.model) await this.pickModel();
    if (!this.w.aborted) await this.pickTheme();
    if (!this.w.aborted) await this.invite();
    if (!this.w.aborted) { this.phase = 'play'; this.wishes.classList.remove('hidden'); this.sign.classList.remove('hidden'); }
  }
  // how far the look is toward each of the judges' wishes
  state() { return wishState(this.theme, this.look, this.rw.model); }
  // How much of the room is left below the hanging answers decides where the sign and the counters stand (runway.css): low, a strip of it
  // above the number pad; tiny, only the sign. With no room at all (a tall picture over the number pad; a story on a phone) the sign waits
  // on the question's card, beside "Not sure".
  fit() {
    if (!this.scene || this.w.aborted) return;
    const free = this.scene.clientHeight - (this.scene.classList.contains('hung') ? parseFloat(this.scene.style.getPropertyValue('--tw')) * 1.08 + 24 : 0);
    // the list and the sign need this much, one above the other: the littlest's hearts, three wishes, or two
    const wide = innerWidth >= 700 || this.scene.clientWidth >= 560, need = this.little ? 270 : this.theme?.wishes.length > 2 ? (wide ? 232 : 200) : wide ? 176 : 168;
    this.scene.classList.toggle('low', free < need);
    this.scene.classList.toggle('tiny', free < 88);
    if (!this.card) return;
    const a = this.scene.getBoundingClientRect(), c = this.card.getBoundingClientRect(), tools = this.card.querySelector('.qtools');
    const open = a.bottom - (c.left < a.right && c.right > a.left ? Math.max(a.top, c.bottom) : a.top); // (a story lies over the room)
    const away = open < (this.little ? 60 : 34) && (tools.querySelector('.notsure').offsetHeight > 0 || this.playEl.matches('.has-passage'));
    if (away === (this.sign.parentElement === tools)) return;
    if (away) tools.prepend(this.sign); else this.wishes.after(this.sign);
  }
  // a tap on the room's own buttons counts only while a question (or, for some, the wardrobe) is up
  busyNow(also = '') { return this.w.aborted || !!this.cover_ || !(this.phase === 'play' && !this.busy) && this.phase !== also; }

  // ------------------------------------------------------------ drawing
  friend() { return this.look.friend ? ownFriend(this.player) : ''; }
  draw(w = this.look) { this.model.innerHTML = dollSVG({ model: this.rw.model || MODELS[0].id, w }, { pose: this.pose, mood: this.mood, friend: w.friend ? ownFriend(this.player) : '' }); }
  strike(pose, mood) { if (pose === this.pose && mood === this.mood) return; this.pose = pose; this.mood = mood; this.draw(); }
  setRoom(rail) { this.stage.querySelector('.rw-back').innerHTML = roomHTML(rail); }
  drawWishes(before = null) {
    const st = this.state(), n = st.filter((s) => s.ok).length;
    const hearts = this.little ? heartsHTML(this.theme.color, n) : '';
    this.sign.innerHTML = `<small>Theme</small><span>${pic(this.theme.icon)} ${esc(this.theme.name)}</span>${hearts && `<b>${hearts}</b>`}<i>${pic(this.little ? '🔊' : '💌')}</i>`;
    this.sign.setAttribute('aria-label', `Theme: ${this.theme.name}. Open the invitation`);
    if (this.little) { // three hearts to fill (where there is little room, they are on the sign)
      this.wishes.innerHTML = `<span class="rw-ear">${pic('🔊')}</span><span class="rw-hearts${before && n > before.filter((s) => s.ok).length ? ' up' : ''}">${hearts}</span>`;
      this.wishes.setAttribute('aria-label', `${this.theme.brief} ${n} of ${st.length} found.`);
      return st;
    }
    this.wishes.innerHTML = this.theme.wishes.map((x, i) => `<span class="rw-wish${st[i].ok ? ' ok' : ''}${before && st[i].have > before[i].have ? ' up' : ''}"><i>${pic(x.icon)}</i><b>${st[i].ok ? '✓' : `${st[i].have}<small>/${st[i].need}</small>`}</b><em>${esc(shortOf(x))}</em></span>`).join('');
    this.wishes.setAttribute('aria-label', `${RUNWAY.want} ${this.theme.wishes.map((x, i) => `${x.want}, ${st[i].have} of ${st[i].need}`).join('; ')}`);
    return st;
  }
  // Something was put on or taken off in the closet: the counters move at once. The first time that a wish is all there, it is said:
  // gives the line, for whoever says what the thing is called.
  recount(before) {
    const st = this.drawWishes(before), now = this.theme.wishes.filter((x, i) => st[i].ok && !before[i].ok), fresh = now.filter((x) => !this.told.has(x));
    if (now.length) sfx.star();
    if (!fresh.length) return '';
    fresh.forEach((x) => this.told.add(x));
    const line = st.every((s) => s.ok) ? RUNWAY.grantedAll : RUNWAY.granted;
    this.banner(line, 2600, fresh.map((x) => x.icon));
    return line;
  }
  banner(text, ms = 1800, icons = []) {
    const b = this.bannerEl;
    b.innerHTML = `${pics(icons)} ${esc(text)}`;
    b.classList.remove('hidden');
    clearTimeout(this.bannerT);
    this.bannerT = setTimeout(() => b.classList.add('hidden'), ms);
  }
  // a panel over the whole game (the question, or the wardrobe, steps aside for it)
  cover(html, cls = '') {
    const el = document.createElement('div');
    el.className = `cover mcover rw-cover ${cls}`;
    el.innerHTML = html;
    this.scene.appendChild(el);
    this.cover_ = el;
    this.playEl?.classList.add('cover-open', 'rw-covered');
    return el;
  }
  closeCover(el) {
    el.remove();
    if (this.cover_ === el) this.cover_ = null;
    this.playEl?.classList.remove('rw-covered');
    if (!this.ward) this.playEl?.classList.remove('cover-open');
  }
  tapIn(el, sel) { return this.w.until((done) => el.addEventListener('click', (e) => { const b = e.target.closest(sel); if (b && !b.disabled) { sfx.tap(); done(b); } })); }

  // ------------------------------------------------------------ before the first question
  async pickModel() {
    this.phase = 'model';
    const c = this.cover(`<div class="cpanel rw-panel"><h2>Pick your model!</h2>${modelsHTML(null)}</div>`);
    this.say(RUNWAY.model);
    const b = await this.tapIn(c, '.rw-mod');
    this.closeCover(c);
    if (b) { this.rw.model = b.dataset.m; store.saveSoon(); this.draw(); }
  }
  // the school week: the looks walked so far, with their gems, and what the gems are for
  weekHTML() {
    const d = dayOf(this.rw), done = weekLooks(this.rw), gems = weekGems(this.rw), left = STAR_GEMS - gems, gem = pic('💎');
    const face = (l) => dollSVG({ model: l.m, w: { hair: l.w?.hair, crown: l.w?.crown } }, { only: 'head', box: '52 -26 136 156' });
    const goal = left <= 0 ? `${gem} <b>${gems}</b> so far. Wow! You will be the Star of the Ball!` : left > (WEEK - d) * MOST_GEMS ? `${gem} <b>${gems}</b> so far this week.` : d ? `${gem} <b>${gems}</b> so far. Win ${left} more${d < WEEK - 1 ? ' by Friday' : ' tonight'} to be the Star of the Ball!` : `Win ${STAR_GEMS} ${gem} by Friday to be the Star of the Ball!`;
    return `<div class="rw-week">${SCHOOL.map((day, i) => { const l = done[done.length - d + i]; return `<span class="rw-day${i === d ? ' now' : i < d ? ' done' : ''}"><small>${day}</small><i>${i < d ? (l ? face(l) : '✓') : i === WEEK - 1 ? pic('👑') : i === d ? pic('👗') : ''}</i><b>${i < d && l ? `${gem} ${l.g || 0}` : ''}</b></span>`; }).join('')}</div><p class="rw-goal">${goal}</p>`;
  }
  async pickTheme() {
    this.phase = 'theme';
    const list = themeChoices(this.player, { week: !this.little }); // (the littlest: no school week)
    const c = this.cover(`<div class="cpanel rw-panel rw-shows">${this.little ? '' : this.weekHTML()}<h2>${esc(list.length > 1 ? RUNWAY.theme : RUNWAY.ball)}</h2><div class="rw-themes n${list.length}">${list.map((t) => `<button class="rw-theme" data-id="${t.id}">${showPic(t.id)}<b>${pic(t.icon)} ${esc(t.name)}</b>${t.stars && !this.rw.last[t.id] ? '<em>New!</em>' : ''}${t.ball ? '<span class="btn primary big">To the ball!</span>' : ''}</button>`).join('')}</div></div>`);
    this.say(list.length > 1 ? RUNWAY.theme : RUNWAY.ball);
    const b = await this.tapIn(c, '.rw-theme');
    this.closeCover(c);
    this.theme = sized(themeOf(b?.dataset.id), this.ease, this.little ? nextColor(this.rw, themeOf(b?.dataset.id).id) : null);
    // clothes in the show's colors hang in the room
    const colors = this.theme.wishes.find((x) => x.c)?.c;
    this.setRoom(shuffle(piecesFor('dress', { stars: this.player.stars, ball: ballOpen(this.rw, this.theme) })).slice(0, 4).map((shape, i) => idOf({ shape, fam: (colors || shuffle(COLORS))[i % (colors?.length || 4)] })));
    this.told = new Set();
    this.drawWishes();
  }
  async invite(again = false) {
    const back = this.phase, t = this.theme, st = this.state();
    this.phase = 'invite';
    const said = this.little ? [t.brief, RUNWAY_LITTLE.goal(t.color)] : [t.brief];
    const c = this.cover(`<div class="cpanel rw-panel rw-invite">${showPic(t.id)}<h2><small>Theme</small>${pic(t.icon)} ${esc(t.name)}</h2><p class="rw-brief">${esc(t.brief)}</p>
      ${this.little ? `<div class="rw-hearts big">${heartsHTML(t.color, st.filter((s) => s.ok).length)}</div>` : `<h3>${esc(RUNWAY.want)}</h3><ul>${t.wishes.map((x, i) => `<li class="${st[i].ok ? 'ok' : ''}"><i>${pic(x.icon)}</i><span>${esc(x.want)}</span>${again ? `<b>${st[i].ok ? '✓' : `${st[i].have}/${st[i].need}`}</b>` : ''}</li>`).join('')}</ul>`}
      <div class="row"><button class="btn rw-hear" aria-label="Read it to me">${pic('🔊')}</button><button class="btn primary big m-ok">${again ? 'Back' : "Let's go!"}</button></div></div>`);
    c.querySelector('.rw-hear').addEventListener('click', () => speakParts(said));
    this.say(said);
    await tapThrough(this.w, c, '.m-ok');
    this.closeCover(c);
    this.phase = back;
  }

  // ------------------------------------------------------------ answers: tags on the rail above the model
  // A tag drops in where the wish counters stood a moment before (they slide down below it): a finger that
  // was on its way to them is not an answer.
  bind(el, i) {
    const from = performance.now();
    el.addEventListener('click', () => { if (performance.now() - from > SETTLE && !el.disabled && !el.classList.contains('wrong')) this.onPick(i); });
  }
  show(item) {
    super.clear();
    this.bannerEl.classList.add('hidden');
    this.strike('stand', 'smile');
    const n = item.options.length, sz = this.size(n) * 0.95;
    this.scene.style.setProperty('--tw', sz + 'px');
    this.scene.classList.add('hung');
    item.options.forEach((o, i) => {
      const t = n === 1 ? 0.5 : i / (n - 1), b = document.createElement('button');
      b.className = 'rw-tag';
      b.style.left = `calc(${sz / 2 + 8}px + (100% - ${sz + 16}px) * ${t})`;
      b.style.setProperty('--c', TAGS[(i + this.round) % TAGS.length]);
      b.style.setProperty('--d', i * 0.07 + 's');
      b.innerHTML = `<span class="rwt-in">${optionInner(o)}</span>`;
      this.bind(b, i);
      this.layer.appendChild(b);
      this.els.push(b);
    });
    this.round++;
    this.fit();
    requestAnimationFrame(() => this.fit()); // (the question's card may still change, and leave the room as high as it was before)
    fitLabels(this.stage);
  }
  clear() { super.clear(); this.scene?.classList.remove('hung'); this.fit(); if (this.phase === 'play' && !this.busy) this.strike('stand', 'smile'); }
  async taken(i) {
    const el = this.els[i];
    this.els.forEach((e) => { if (e !== el) e.classList.add('fade'); });
    await this.w.sleep(420);
    this.clear();
  }
  async markRight(i) { mark(this.els[i], 'right'); this.strike('stand', 'happy'); await this.taken(i); await this.turn(); }
  async neutral(i) { this.els[i]?.classList.add('picked'); await this.taken(i); await this.turn(); }
  async reward() { if (this.w.aborted) return; this.clear(); await this.turn(); }
  // a wrong answer: the model wonders too
  markWrong(i) {
    super.markWrong(i);
    this.strike('stand', 'hmm');
    clearTimeout(this.hmmT);
    this.hmmT = setTimeout(() => { if (this.phase === 'play' && this.mood === 'hmm') this.strike('stand', 'smile'); }, 1200);
  }
  async gotIt(i) { this.strike('stand', 'happy'); await super.gotIt(i); this.strike('stand', 'smile'); }
  // while the answer is typed or picked from cards, the model thinks along, and nods at each key
  thinking(on, how) {
    if (on) this.strike('think', 'smile');
    else this.strike('stand', how === 'miss' ? 'hmm' : 'happy');
  }
  typing() { this.move('nod'); }
  move(cls, ms = 700) {
    this.model.classList.remove(cls);
    void this.model.offsetWidth;
    this.model.classList.add(cls);
    clearTimeout(this.moveT);
    this.moveT = setTimeout(() => this.model.classList.remove(cls), ms);
  }
  twirl() { if (this.busyNow('dress')) return; sfx.soft(); this.move('twirl', 900); }

  // ------------------------------------------------------------ an earned turn: a key to the closet
  async turn() {
    if (this.w.aborted) return;
    this.busy = true;
    const n = this.special ? 2 : 1; // a learning moment (play.js) earns one more
    this.special = false;
    if (this.little) for (let k = 0; k < n && !this.w.aborted; k++) {
      const slot = slotAt(this.theme, this.turns), id = await this.dress(slot, k > 0);
      if (id == null) break;
      await this.wear(slot, id);
      this.turns++;
    } else {
      this.phase = 'dress';
      this.closet.keys += n;
      await visit(this, { early: !this.turns && !this.rw.shows });
      if (!this.w.aborted) { this.turns++; await this.dressed(); }
    }
    this.busy = false;
    if (!this.w.aborted) this.phase = 'play';
    this.strike('stand', 'smile');
  }
  // out of the closet: the model shows the look
  async dressed() {
    this.pose = 'tada'; this.mood = 'happy';
    this.draw();
    this.move('worn', 700);
    const c = centerIn(this.model, this.fx);
    burst(this.fx, c.x, c.y, { n: 10, chars: SPARKS, spread: 110 });
    sfx.star(); await this.w.sleep(750);
  }
  // The littlest have no closet: three things to pick from, where the question was. A tap tries one on; the big button (or the same
  // one again) keeps it. A tap says its name, too, which is how they find the color.
  async dress(slot, bonus = false) {
    this.phase = 'dress';
    const kid = this.player || {}, had = this.look[slot] || null, early = !this.turns && !this.rw.shows;
    const ids = littleOffers(this.theme, this.look, slot, { stars: kid.stars || 0, monster: !!ownFriend(kid), ball: ballOpen(this.rw, this.theme) });
    const el = document.createElement('div');
    el.className = 'rw-ward';
    el.innerHTML = `<h2>${bonus ? `${pic('✨')} ` : ''}${SLOTS[slot]}</h2><div class="rw-picks n${ids.length}">${ids.map((id, i) => `<button class="rw-pick" data-id="${id}" style="--d:${i * 0.06}s"><span class="rwp-pic">${pieceSVG(id, { model: this.rw.model, w: this.look, friend: ownFriend(kid) })}</span><b>${esc(pieceOf(id).name)}</b></button>`).join('')}</div>
      <div class="rw-foot">${had ? '<button class="link rw-had">Keep mine</button>' : ''}<button class="btn primary big rw-keep" disabled>Wear it!</button></div>`;
    this.playEl.appendChild(el);
    this.ward = el;
    this.playEl.classList.add('cover-open', 'rw-dressing');
    const ask = slot !== 'friend' && this.state().some((s) => !s.ok) ? RUNWAY_LITTLE.find(this.theme.color) : ''; // (a friend has no color to look for)
    if (bonus) this.banner(RUNWAY.bonus);
    this.say([bonus && RUNWAY.bonus, SLOTS[slot], ask].filter(Boolean));
    sfx.whoosh();
    let on = null, tries = 0;
    const keep = el.querySelector('.rw-keep');
    const got = await this.w.until((done) => el.addEventListener('click', (e) => {
      const b = e.target.closest('.rw-pick, .rw-keep, .rw-had');
      if (!b || b.disabled) return;
      if (b.matches('.rw-had')) { sfx.tap(); done(had); return; }
      if (b.matches('.rw-keep') || b.dataset.id === on) { done(on); return; }
      on = b.dataset.id;
      el.querySelectorAll('.rw-pick').forEach((x) => x.classList.toggle('on', x === b));
      keep.disabled = false;
      sfx.pop();
      this.say([...pieceOf(on).say, early && !tries++ && RUNWAY_LITTLE.again].filter(Boolean));
      this.mood = 'happy';
      this.draw({ ...this.look, [slot]: on });
      this.move('tryon', 420);
    }));
    el.remove();
    this.ward = null;
    this.playEl.classList.remove('rw-dressing');
    if (!this.cover_) this.playEl.classList.remove('cover-open');
    return got;
  }
  async wear(slot, id) {
    const before = this.state();
    this.look[slot] = id;
    this.pose = 'tada'; this.mood = 'happy';
    this.draw();
    this.move('worn', 700);
    const c = centerIn(this.model, this.fx), st = this.drawWishes(before);
    burst(this.fx, c.x, c.y, { n: 10, chars: SPARKS, spread: 110 });
    const k = st.findIndex((s, i) => s.ok && !before[i].ok);
    if (k >= 0) { // one more heart, or the last one
      const yes = RUNWAY_LITTLE.yes(this.theme.color), all = st.every((s) => s.ok);
      sfx.win(); this.banner(yes, all ? 2600 : 1500); this.say(all ? [yes, RUNWAY_LITTLE.hearts[st.length]] : yes);
      await this.w.sleep(all ? 2700 : 1500);
    } else { sfx.star(); await this.w.sleep(750); }
  }

  // ------------------------------------------------------------ the lookbook
  async book() {
    this.phase = 'book';
    sfx.tap();
    const c = this.cover('<div class="cpanel rw-panel"><div class="rw-pages"></div><button class="btn primary big m-ok">Back</button></div>');
    lookbook(c.querySelector('.rw-pages'), this.player, { onModel: () => this.draw() });
    await this.tapIn(c, '.m-ok');
    this.closeCover(c);
    this.phase = 'play';
  }

  // ------------------------------------------------------------ the end of the round
  abort() { this.w.abort(); }
  // The round is saved first (play.js); the finishing touches and the show follow (encore), so that nothing learned waits for them.
  // round: { asked, right }, how the questions went (null in a level check)
  async finish(round = null) {
    this.clear();
    if (this.w.aborted || !this.theme) return;
    this.busy = true;
    this.over = { round };
  }
  async encore() {
    if (this.w.aborted || !this.over) return;
    // the finishing touches, for as long as she likes: every door opens when at least half of the answers earned a key, and
    // after a hard round there is one more key, for trying (so it is the answers that open doors, not only getting to the end)
    if (!this.little) {
      const { round } = this.over, all = !round || this.turns * 2 >= round.asked;
      if (!all) this.closet.keys++;
      this.phase = 'dress';
      await visit(this, { all, last: true });
    }
    // the look, and all it wins, are saved before the show starts (and after Home, too: she did dress for it)
    this.phase = 'show';
    this.drawWishes();
    this.event = holdShow(this.rw, this.theme, this.look, { stars: this.player.stars || 0, round: this.over.round });
    this.result = saveShow(this.player, this.theme, this.look, Date.now(), this.event);
    store.save();
    if (this.w.aborted) return;
    this.playEl?.classList.add('cover-open', 'rw-covered');
    const club = clubOf(this.rw.club), name = lookName(this.look); // (her club's animal is always there to cheer)
    const fans = shuffle([...(club ? [animal(club.pal)] : []), ...shuffle(loadPet(this.player).family || []).slice(0, 4).map((m) => monsterSVG(m)), ...shuffle(FANS).filter((f) => f !== club?.pal).map(animal)].slice(0, 8));
    const seat = (f, i) => `<i style="--i:${i}">${f}</i>`;
    const el = document.createElement('div');
    el.className = 'rw-stage';
    el.innerHTML = `${showHTML(this.theme.id)}<div class="rws-model"><div class="rws-in"></div></div>
      <div class="rws-crowd l">${fans.slice(0, 4).map(seat).join('')}</div><div class="rws-crowd r">${fans.slice(4).map(seat).join('')}</div>
      <div class="rws-title"><small>${pic(this.theme.icon)} ${esc(this.theme.name)}</small><b></b></div>
      <div class="rws-poses hidden"><p>Strike a pose! <span></span></p><div>${POSE_ROW.map(([p, e, name]) => `<button class="rws-pose" data-p="${p}" aria-label="${name}">${pic(e)}</button>`).join('')}</div></div><div class="fx"></div>`;
    this.scene.appendChild(el);
    for (const b of [this.wishes, this.sign]) b.classList.add('hidden'); // (the stage has the theme's name on it, and the list comes back with her score)
    const inn = el.querySelector('.rws-in'), fx = el.querySelector('.fx'), row = el.querySelector('.rws-poses');
    const doll = (pose, mood) => { inn.innerHTML = dollSVG({ model: this.rw.model, w: this.look }, { pose, mood, friend: this.friend() }); };
    doll('stand', 'smile');
    sfx.whoosh();
    this.say([RUNWAY.show, ...name.say, this.little && RUNWAY_LITTLE.pose].filter(Boolean));
    const title = el.querySelector('.rws-title');
    setTimeout(() => { title.querySelector('b').innerHTML = `${pic('✨')} ${esc(name.name)} ${pic('✨')}`; title.classList.add('name'); }, 900); // the look has a name of its own
    // the walk to the front (a tap: there already)
    if (!still()) { el.classList.add('walking'); await this.w.until((done) => { setTimeout(() => done(true), 2700); el.addEventListener('click', () => done(true), { once: true }); }); el.classList.remove('walking'); }
    // three poses: the child's pick, or the model's own after a moment
    row.classList.remove('hidden');
    const auto = shuffle(POSE_ROW), struck = new Set();
    let wait = 5000; // time to pick one; once the model has had to pose by itself, it goes on quicker
    for (let k = 0; k < POSES_WANTED && !this.w.aborted; k++) {
      row.querySelector('span').innerHTML = pic('📸').repeat(POSES_WANTED - k);
      const b = await this.w.until((done) => {
        const t = setTimeout(() => done('auto'), wait);
        row.addEventListener('click', (e) => { const x = e.target.closest('.rws-pose'); if (x) { clearTimeout(t); done(x); } });
      });
      if (!b) break;
      const [pose, , , mood] = b === 'auto' ? auto[k] : POSE_ROW.find((x) => x[0] === b.dataset.p);
      if (b !== 'auto') struck.add(pose);
      wait = b === 'auto' ? 2400 : 5000;
      doll(pose, mood);
      sfx.snap();
      el.classList.remove('snap');
      void el.offsetWidth;
      el.classList.add('snap');
      const c = centerIn(inn, fx);
      burst(fx, c.x, c.y - 20, { n: 8, chars: SPARKS, spread: 130 });
      await this.w.sleep(750);
    }
    row.classList.add('hidden');
    this.struck = struck.size;
    if (this.w.aborted) return;
    // three poses of her own, all different: an award, the first time (it is in the list at the end; the littlest have one award a show)
    const poses = !this.little && struck.size === POSES_WANTED && !this.rw.aw.pose;
    if (poses) { addAward(this.player, 'pose'); store.saveSoon(); }
    this.phase = 'end';
    await showEnd({ w: this.w, stage: el, event: this.event, result: this.result, theme: this.theme, player: this.player, poses, pose: doll, say: (t) => this.say(t), me: { name: this.player.name || 'You', friend: this.friend(), level: strandInfo(this.player, 'oa').mean } });
  }
  destroy() {
    this.w.abort();
    for (const t of [this.bannerT, this.hmmT, this.moveT]) clearTimeout(t);
    this.ward?.remove();
    this.watch?.disconnect();
    this.playEl?.classList.remove('rw-dressing', 'rw-shopping', 'rw-covered', 'cover-open', 'rw-little');
    if (window.__BA_TEST?.runway) delete window.__BA_TEST.runway;
    super.destroy();
  }
}
