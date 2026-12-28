// The lookbook: the looks a child walked (the last ones kept, runway-looks.js LOOKS_KEPT), their gems
// and rank, the awards won and how to win the others, and the choice of model. Royal Runway opens it
// with 📖, and My World from the model standing in the meadow. It fills an element and handles the taps inside it.
import { esc } from './ui.js';
import { sfx } from './sfx.js';
import { store } from './store.js';
import { MODELS, themeOf, rankOf, loadRunway, joinClub } from './runway-looks.js';
import { AWARDS, CLUBS, awardOf, clubOf, lookName } from './runway-judge.js';
import { dollSVG } from './runway-art.js';
import { showPic } from './runway-room.js';
import { pic, portrait } from './pictures.js';
import { loadPet, isEgg } from './monster-pet.js';
import { monsterSVG } from './monster-art.js';

const PER = 6;
// the child's model in the last look they walked ('' before they have picked one): on the home tile
// and in My World
export function myModel(player, opts = {}) {
  const r = player?.runway, w = r?.looks?.at?.(-1)?.w;
  return r?.model ? dollSVG({ model: r.model, w: w || { dress: 'party.pink' } }, { mood: 'happy', friend: w?.friend ? ownFriend(player) : '', ...opts }) : '';
}
const SAMPLE = { model: 'wren', w: { dress: 'gown.blue', crown: 'tiara.yellow', hand: 'wand.yellow' } };
export const runwayTile = (player) => `<span class="gt-art gt-run">${myModel(player, { pose: 'wave' }) || dollSVG(SAMPLE, { pose: 'wave', mood: 'happy' })}</span>`;
// the monster the child is raising, when it is one of the friends on the runway ('' while it is an egg)
export const ownFriend = (player) => { if (!player?.pet) return ''; const m = loadPet(player).cur; return isEgg(m) ? '' : monsterSVG(m, { big: true }); };
// the rank, and how far to the next one
export function rankHTML(gems) {
  const r = rankOf(gems), f = r.next ? (gems - r.from) / (r.next.from - r.from) : 1;
  return `<div class="rw-rank"><b>${pic('💎')} ${gems}</b><div><em>${r.name}</em><i><s style="width:${Math.round(Math.max(0.04, f) * 100)}%"></s></i>${r.next ? `<small>${r.next.from - gems} more to ${r.next.name}</small>` : ''}</div></div>`;
}
export const modelsHTML = (now) => `<div class="rw-models">${MODELS.map((m) => `<button class="rw-mod${m.id === now ? ' on' : ''}" data-m="${m.id}">${dollSVG({ model: m.id, w: { dress: 'party.pink' } }, { box: '28 24 184 178' })}<b>${m.name}</b></button>`).join('')}</div>`;

export function lookbook(el, player, { onModel = null } = {}) {
  const r = loadRunway(player), friend = ownFriend(player);
  let page = 0;
  const all = () => [...r.looks].reverse();
  const grid = () => {
    const looks = all(), pages = Math.max(1, Math.ceil(looks.length / PER));
    page = Math.min(page, pages - 1);
    el.innerHTML = `<h2>${pic('📖')} My lookbook</h2>${rankHTML(r.gems)}
      ${looks.length ? `<div class="rw-looks">${looks.slice(page * PER, (page + 1) * PER).map((l, i) => { const t = themeOf(l.th); return `<button class="rw-look" data-k="${page * PER + i}" aria-label="${esc(t.name)}">${dollSVG({ model: l.m, w: l.w }, { friend })}<span>${pic(t.icon)} ${pic('💎')} ${l.g || 0}</span></button>`; }).join('')}</div>` : '<p>Every look you walk lands here!</p>'}
      <div class="rw-turn">${pages > 1 ? `<button class="rw-pg" data-d="-1" aria-label="Newer"${page ? '' : ' disabled'}>‹</button><span>${page + 1} / ${pages}</span><button class="rw-pg" data-d="1" aria-label="Older"${page < pages - 1 ? '' : ' disabled'}>›</button>` : ''}<button class="btn small rw-awards">${pic('🏆')} My awards <small>${got().length}/${AWARDS.length}</small></button><button class="link rw-change">Change model</button></div>`;
  };
  // the awards wall: ten clubs with four badges each. A tap on a club tells what it loves and how its awards are won, and she can join
  // it: its animal comes to every show then.
  const got = () => AWARDS.filter((a) => r.aw[a.id]), ofClub = (c) => AWARDS.filter((a) => a.club === c.id), crowns = (c) => r.aw[`crown-${c.id}`] || 0;
  const badge = (a) => `<i class="rwa-badge${r.aw[a.id] ? ' got' : ''}">${pic(a.icon)}</i>`;
  const wall = () => {
    const all = CLUBS.reduce((n, c) => n + crowns(c), 0);
    el.innerHTML = `<h2 class="rwa-top">${pic('🏆')} My awards <small>${got().length} of ${AWARDS.length}${all ? ` · ${pic('👑')} ${all}` : ''}${r.aw.grand ? ` · ${pic('🌟')} ${r.aw.grand}` : ''}</small></h2><p>Tap a club to see how to win its awards!</p>
      <div class="rwa-wall">${CLUBS.map((c) => `<button class="rwa-club${r.club === c.id ? ' mine' : ''}" data-c="${c.id}" aria-label="${esc(c.name)}: ${ofClub(c).filter((a) => r.aw[a.id]).length} of 4 awards"><span><i>${portrait(c.pal)}</i><b>${esc(c.name)}</b>${crowns(c) ? `<s>${pic('👑')}</s>` : ''}</span><span class="rwa-four">${ofClub(c).map(badge).join('')}</span></button>`).join('')}</div><button class="link rw-grid">‹ All my looks</button>`;
  };
  const club = (c) => {
    const n = crowns(c);
    el.innerHTML = `<h2>${portrait(c.pal)} ${esc(c.name)}</h2><p>They love ${esc(c.loves)}.${r.club === c.id ? ' <b>You are in this club!</b>' : ''}${n ? ` ${pic('👑')} ${n === 1 ? 'You won their crown!' : `You won their crown ${n} times!`}` : ''}</p>
      <ul class="rwa-list">${ofClub(c).map((a) => { const k = r.aw[a.id] || 0; return `<li class="${k ? 'got' : ''}">${badge(a)}<p><b>${esc(a.name)}</b>${k ? `<em>${k > 1 ? `won ${k} times` : 'won'}</em>` : ''}<span>${esc(a.how)}</span></p></li>`; }).join('')}</ul>${r.club === c.id ? '' : `<button class="btn primary rwa-join" data-c="${c.id}">${portrait(c.pal)} Join this club!</button>`}<button class="link rw-awards">‹ My awards</button>`;
  };
  const one = (l) => {
    const t = themeOf(l.th);
    el.innerHTML = `<h2>${esc(lookName(l.w).name)}</h2><div class="rw-big${l.a?.length ? ' won' : ''}">${showPic(l.th)}${dollSVG({ model: l.m, w: l.w }, { pose: 'tada', mood: 'happy', friend })}</div><p>${pic(t.icon)} ${esc(t.name)} · ${pic('💎')} ${l.g || 0}</p>${l.a?.length ? `<p class="rwa-won">${l.a.map(awardOf).filter(Boolean).map((a) => `<span>${pic(a.icon)} ${esc(a.name)}</span>`).join('')}</p>` : ''}<button class="link rw-grid">‹ All my looks</button>`;
  };
  const models = () => { el.innerHTML = `<h2>Pick your model</h2>${modelsHTML(r.model)}<button class="link rw-grid">‹ My lookbook</button>`; };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('.rw-look, .rw-pg, .rw-change, .rw-grid, .rw-mod, .rw-awards, .rwa-club, .rwa-join');
    if (!b || b.disabled) return;
    sfx.tap();
    if (b.matches('.rw-look')) one(all()[+b.dataset.k]);
    else if (b.matches('.rw-pg')) { page += +b.dataset.d; grid(); }
    else if (b.matches('.rw-change')) models();
    else if (b.matches('.rw-awards')) wall();
    else if (b.matches('.rwa-club')) club(clubOf(b.dataset.c));
    else if (b.matches('.rwa-join')) { joinClub(player, b.dataset.c); store.saveSoon(); sfx.win(); club(clubOf(b.dataset.c)); }
    else { if (b.matches('.rw-mod')) { r.model = b.dataset.m; store.saveSoon(); onModel?.(); } grid(); }
  });
  grid();
}
