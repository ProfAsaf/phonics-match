// The gift box (the designer's review, 2026-12-07: "one calm moment per round. The results card shows
// one highlight, and every other prize waits in a single gift box on the home screen"). Since v36 the
// presents wait piled under a tree in My World instead (the user: "presents shouldn't be on the top").
// What waits, in the order it opens:
// - new play that learning opened (milestones.js) and the results card didn't show;
// - round prizes the results card didn't show: a new sticker, the daily treasure (player.gifts);
// - cheers and team prizes from brothers and sisters (team.js; they used to pop up on arrival);
// - things stars unlocked in the games: monster hats and room things, chess boards, bubble themes,
//   Royal Runway's shows and their clothes
//   (each game used to announce them at the start of a round).
// Opening one marks it taken and says what it was. No DOM here.
import { unshown, markShown } from './milestones.js';
import { loadPet, newUnlocks, markSeen } from './monster-pet.js';
import { boardsOpen } from './chess-rewards.js';
import { loadRecord, newThemes } from './bubble-album.js';
import { takeCheers, openPrize } from './team.js';
import { newCollections } from './runway-looks.js';
import { homeGames } from './home-games.js';
import { TREASURES } from './family.js';
import { pic } from './pictures.js';
import { GIFTS, NEW_STICKER, TREASURE, TEAM, BALLOON, RUNWAY } from './lines.js';

// A prize for later: { k: 'sticker', e } or { k: 'treasure', e, name, n, isNew, r }.
export function queueGift(player, gift) { (player.gifts ||= []).push(gift); }

const newBoards = (player) => {
  const s = player.chess || {}, seen = s.boardsSeen || ['wood'];
  return boardsOpen(player.stars, s).filter((b) => !b.team && !seen.includes(b.id));
};
const newBubbleThemes = (player) => newThemes(player, loadRecord(player)).filter((t) => !t.team);

// Everything waiting, in the order the box opens them.
export function giftsFor(player) {
  const out = [];
  for (const u of unshown(player)) out.push({ k: 'unlock', u });
  for (const g of player.gifts || []) out.push({ k: 'queued', g });
  const t = player.team;
  if (t?.cheers?.length) out.push({ k: 'cheers' });
  for (let i = 0; i < (t?.prizes?.length || 0); i++) out.push({ k: 'prize' });
  const mon = newUnlocks(loadPet(player), player.stars);
  if (mon.length) out.push({ k: 'monster', items: mon });
  const boards = newBoards(player);
  if (boards.length) out.push({ k: 'boards', items: boards });
  // (new bubbles and new shows wait while their game isn't on this child's home screen)
  const home = homeGames(player), themes = home.includes('balloons') ? newBubbleThemes(player) : [];
  if (themes.length) out.push({ k: 'themes', items: themes });
  const shows = home.includes('runway') ? newCollections(player) : [];
  if (shows.length) out.push({ k: 'runway', items: shows });
  return out;
}
export const giftCount = (player) => giftsFor(player).length;

const cap = (s) => s[0].toUpperCase() + s.slice(1);
// Open a gift (one from giftsFor): marks it taken and returns what to show: icons, title, text (shown),
// say (spoken; never a name), rare (a sparkle).
export function openGift(player, gift, rng = Math.random) {
  switch (gift.k) {
    case 'unlock':
      markShown(player, gift.u.id);
      return { icons: [gift.u.icon], title: gift.u.title, text: gift.u.text, say: gift.u.say, rare: true };
    case 'queued': {
      const i = (player.gifts || []).indexOf(gift.g);
      if (i >= 0) player.gifts.splice(i, 1);
      const g = gift.g;
      if (g.k === 'treasure') return { icons: [g.e], title: `You found ${g.name}!`, text: g.isNew ? `Treasure ${g.n} of ${TREASURES.length}, in your sticker book.` : 'Another one for your treasures!', say: TREASURE.found, rare: !!g.r };
      return { icons: [g.e], title: 'A new sticker!', text: 'It goes in your sticker book.', say: NEW_STICKER };
    }
    case 'cheers': {
      const got = takeCheers(player);
      const from = [...new Map(got.map((c) => [c.from, c])).values()];
      return { icons: from.map((c) => c.avatar), title: `${from.map((c) => c.name).join(' and ')} cheered for you!`, text: 'Cheer them back after your next round.', say: TEAM.cheered };
    }
    case 'prize': {
      const r = openPrize(player, rng);
      if (!r) return null;
      const why = r.why === 'quest' ? 'The team finished the team quest!' : r.why === 'together' ? 'You played together!' : 'Your team played on the same day!';
      return { icons: [r.sticker, ...(r.item ? [r.item.icon] : []), ...(r.trophy ? ['🏆'] : [])], title: r.item ? `${cap(r.item.name)}!` : 'A team sticker!', text: `${why} ${r.item ? `And a team sticker ${r.sticker}${r.trophy ? ', and a team trophy' : ''}.` : 'It goes on the Team page of your sticker book.'}`, say: TEAM.prize };
    }
    case 'monster': {
      markSeen(loadPet(player), gift.items);
      const hat = gift.items.some((u) => u.kind === 'hat');
      return { icons: gift.items.slice(0, 6).map((u) => u.emoji), title: 'New things for your monster!', text: `${gift.items.map((u) => u.name).join(', ')}. ${hat ? 'In Monster Munch, tap 👒 to try on hats.' : 'Look for them in its room.'}`, say: GIFTS.monster };
    }
    case 'boards': {
      const s = (player.chess ||= {});
      s.boardsSeen = [...new Set([...(s.boardsSeen || ['wood']), ...gift.items.map((b) => b.id)])];
      s.board = gift.items[gift.items.length - 1].id; // ready on the newest
      return { icons: gift.items.map((b) => b.emoji), title: gift.items.length > 1 ? 'New chess boards!' : `A new chess board: ${gift.items[0].name}!`, text: 'For the stars you earned. It is ready in Chess.', say: GIFTS.board };
    }
    case 'themes': {
      const rec = loadRecord(player);
      rec.themesSeen.push(...gift.items.map((t) => t.id).filter((id) => !rec.themesSeen.includes(id)));
      return { icons: gift.items.map((t) => t.icon), title: gift.items.length > 1 ? 'New bubbles!' : `New bubbles: ${gift.items[0].name}!`, text: 'In Balloon Pop, tap 🎨 to try them.', say: BALLOON.newTheme };
    }
    case 'runway': { // a new show to dress for, and its clothes
      const r = player.runway, n = gift.items.length;
      r.seen = [...new Set([...(r.seen || []), ...gift.items.map((t) => t.id)])];
      return { icons: gift.items.map((t) => pic(t.icon)), title: n > 1 ? 'New shows and new clothes!' : `A new show: ${gift.items[0].name}!`, text: `${n > 1 ? `${gift.items.map((t) => t.name).join(', ')}. ` : ''}The new clothes are waiting in Royal Runway.`, say: RUNWAY.clothes };
    }
    default: return null;
  }
}
