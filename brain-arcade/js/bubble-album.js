// Balloon Pop's collections, so there is always something to find:
// - the friends that live inside some bubbles: popping one adds it to the child's album (in the
//   sticker book). Common ones turn up often, rare ones seldom; golden bubbles hold the rarer ones.
// - bubble themes (soap, rainbow, ocean...) that stars unlock, picked with 🎨 in the game.
// No DOM here (unit-tested).

// r: 0 common, 1 uncommon, 2 rare
export const FRIENDS = [
  ...['🐟', '🦋', '🐞', '⭐', '🐸', '🐥', '🐝', '🌸', '🐢', '🍓', '🐌', '🐛', '🍀', '🐠', '🦆', '🐰', '🍒', '🌻', '🐭', '🐤'].map((e) => ({ e, r: 0 })),
  ...['🐙', '🦀', '🐬', '🦊', '🐼', '🐨', '🦔', '🐧', '🦜', '🐳', '🦩', '🐿️', '🦦', '🐡', '🦥', '🦭'].map((e) => ({ e, r: 1 })),
  ...['🦄', '🐉', '🦕', '🦖', '🦚', '🐲', '🌈', '🪐'].map((e) => ({ e, r: 2 })),
];
export const rarityOf = (e) => FRIENDS.find((f) => f.e === e)?.r ?? 0;

// The friend in a new bubble. found: { emoji: times found }. Mostly friends the child has already met
// (about 10 friends turn up in a round); now and then a new one, more often in golden bubbles, so the
// album fills over a few weeks of Balloon Pop rather than in one round.
export const FRESH = 0.1, FRESH_GOLD = 0.35;
export function pickFriend(found = {}, { gold = false, rng = Math.random } = {}) {
  const have = FRIENDS.filter((f) => found[f.e]);
  if (have.length >= 3 && rng() >= (gold ? FRESH_GOLD : FRESH)) {
    const pool = gold ? have.filter((f) => f.r >= 1) : have;
    const from = pool.length ? pool : have;
    return from[Math.floor(rng() * from.length)].e;
  }
  const x = rng();
  const tier = gold ? (x < 0.4 ? 2 : 1) : x < 0.05 ? 2 : x < 0.3 ? 1 : 0;
  const pool = FRIENDS.filter((f) => f.r === tier);
  const fresh = pool.filter((f) => !found[f.e]);
  const from = fresh.length ? fresh : pool;
  return from[Math.floor(rng() * from.length)].e;
}

// The bubble themes: tints (RGB) for the bubbles, and the sky behind them.
export const THEMES = [
  { id: 'soap', name: 'Soap bubbles', icon: '🫧', stars: 0, tints: [[110, 190, 255], [255, 140, 205], [255, 214, 102], [120, 230, 190]] },
  { id: 'rainbow', name: 'Rainbow bubbles', icon: '🌈', stars: 60, tints: [[255, 99, 99], [255, 169, 77], [252, 196, 25], [81, 207, 102], [77, 171, 247], [151, 117, 250]] },
  { id: 'ocean', name: 'Ocean bubbles', icon: '🌊', stars: 160, tints: [[60, 170, 230], [40, 200, 200], [100, 140, 255]] },
  { id: 'candy', name: 'Candy bubbles', icon: '🍬', stars: 320, tints: [[255, 120, 190], [200, 120, 255], [255, 170, 120]] },
  { id: 'space', name: 'Space bubbles', icon: '🚀', stars: 520, tints: [[150, 130, 255], [90, 200, 255], [255, 120, 220]] },
  { id: 'jelly', name: 'Jelly bubbles', icon: '🍮', stars: 800, tints: [[255, 90, 120], [120, 220, 90], [255, 200, 60]], thick: true },
  // team prizes only (team.js)
  { id: 'hearts', name: 'Heart bubbles', icon: '💗', team: true, tints: [[255, 105, 180], [255, 150, 200], [230, 80, 140]] },
  { id: 'party', name: 'Party bubbles', icon: '🎉', team: true, tints: [[255, 99, 99], [255, 212, 59], [81, 207, 102], [77, 171, 247], [151, 117, 250], [255, 146, 43]] },
];
export const themeOf = (id) => THEMES.find((t) => t.id === id) || THEMES[0];

// Prettier bubbles as a child levels up (milestones.js levelOf), on top of whichever theme is picked.
// The user asked on 2026-12-08 for "more cool and pretty bubbles" as the kids progress. Each one is
// shown off once, the first time it is seen (rec.sceneSeen 'fx-<id>').
export const BUBBLE_FX = [
  { id: 'shimmer', lv: 3, say: 'Your bubbles shimmer now!' }, // the rainbow on the film slowly turns
  { id: 'sparkle', lv: 5, say: 'Your bubbles sparkle now!' }, // twinkles on each bubble, and a pop leaves some
  { id: 'stars', lv: 7, say: 'Your bubbles pop into stars now!' }, // a pop throws coloured stars
  { id: 'glow', lv: 9, say: 'Your bubbles glow now!' }, // a soft halo in the bubble's own colour
];
export const bubbleFxFor = (level) => BUBBLE_FX.filter((f) => (level || 1) >= f.lv).map((f) => f.id);
// the themes a child can use: by stars, and the team ones they won (rec.teamThemes)
export const themesFor = (stars, rec = null) => THEMES.filter((t) => (t.team ? !!rec?.teamThemes?.includes(t.id) : (stars || 0) >= t.stars));

// The child's Balloon Pop record (saved in player.balloons).
export function loadRecord(player) {
  const r = (player.balloons ||= {});
  r.total ??= 0; r.rounds ??= 0; r.best ??= 0; r.golden ??= 0;
  r.friends ||= {};
  r.themesSeen ||= ['soap'];
  r.teamThemes ||= [];
  r.sceneSeen ||= []; // the things the hills have shown (hills.js), so each arrives with a sparkle once
  if (!themesFor(player.stars, r).some((t) => t.id === r.theme)) r.theme = 'soap';
  return r;
}
// Themes unlocked since the child last played (to show off once).
export function newThemes(player, rec) {
  return themesFor(player.stars, rec).filter((t) => !rec.themesSeen.includes(t.id));
}
