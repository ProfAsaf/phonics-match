// Two things that bring the kids back without pressure (no streaks to lose):
// - A daily treasure: the first finished round of each day opens a treasure chest with something for
//   the child's treasure collection (shown in the sticker book). A missed day costs nothing.
// - The family garden: every child's stars, added together, grow one shared garden on the
//   who's-playing screen; a new plant or animal moves in every GARDEN_EVERY stars. Everyone helps, so
//   nobody is compared.
// No DOM here (unit-tested).

// rare ones (r: 1) come on a day the child masters a skill, not by chance (the educator's review,
// 2026-12-07: no random rare drops), or once the common ones are all found
export const TREASURES = [
  { e: '💎', name: 'a sparkly gem', r: 1 }, { e: '👑', name: 'a tiny crown', r: 1 }, { e: '🔮', name: 'a crystal ball', r: 1 }, { e: '🏆', name: 'a gold cup', r: 1 },
  { e: '🪄', name: 'a magic wand', r: 1 }, { e: '🦄', name: 'a toy unicorn', r: 1 }, { e: '🌠', name: 'a shooting star', r: 1 }, { e: '🐉', name: 'a dragon statue', r: 1 },
  { e: '🗝️', name: 'an old key', r: 0 }, { e: '🪙', name: 'a gold coin', r: 0 }, { e: '🧭', name: 'a compass', r: 0 }, { e: '⚓', name: 'an anchor', r: 0 },
  { e: '🐚', name: 'a seashell', r: 0 }, { e: '🦴', name: 'a dinosaur bone', r: 0 }, { e: '🪨', name: 'a shiny rock', r: 0 }, { e: '🏺', name: 'an old vase', r: 0 },
  { e: '🪆', name: 'a nesting doll', r: 0 }, { e: '🎐', name: 'a wind chime', r: 0 }, { e: '🏮', name: 'a lantern', r: 0 }, { e: '📯', name: 'a little horn', r: 0 },
  { e: '🔭', name: 'a telescope', r: 0 }, { e: '🪶', name: 'a feather', r: 0 }, { e: '🌰', name: 'an acorn', r: 0 }, { e: '🍄', name: 'a mushroom', r: 0 },
  { e: '🧸', name: 'a teddy bear', r: 0 }, { e: '🪀', name: 'a yo-yo', r: 0 }, { e: '🎲', name: 'a lucky die', r: 0 }, { e: '🧩', name: 'a puzzle piece', r: 0 },
  { e: '🪁', name: 'a kite', r: 0 }, { e: '🎏', name: 'a fish streamer', r: 0 }, { e: '🪅', name: 'a piñata', r: 0 }, { e: '🛼', name: 'a roller skate', r: 0 },
  { e: '🪐', name: 'a tiny planet', r: 0 }, { e: '🌋', name: 'a toy volcano', r: 0 }, { e: '🦕', name: 'a toy dinosaur', r: 0 }, { e: '🐢', name: 'a toy turtle', r: 0 },
  { e: '🎻', name: 'a tiny violin', r: 0 }, { e: '🪕', name: 'a banjo', r: 0 }, { e: '🥁', name: 'a drum', r: 0 }, { e: '🔔', name: 'a bell', r: 0 },
];

// Stars for a real book read with a grown-up (📚 on the home screen; the grown-up confirms).
export const BOOK_STARS = 10;

// The first finished round of a new day: pick a treasure the child doesn't have yet (or any, once
// all are found); a rare one when the round mastered a skill (earned). Records it and returns it, or
// null if today's treasure was already found.
export function dailyTreasure(player, day, rng = Math.random, { earned = false } = {}) {
  if (player.treasureDay === day) return null;
  const have = new Set((player.treasures || []).map((x) => x.e));
  let pool = TREASURES.filter((x) => !have.has(x.e));
  if (!pool.length) pool = TREASURES;
  const rare = pool.filter((x) => x.r), common = pool.filter((x) => !x.r);
  const from = rare.length && (!common.length || earned) ? rare : common;
  const t = from[Math.floor(rng() * from.length)];
  player.treasureDay = day;
  (player.treasures ||= []).push({ e: t.e, day });
  return { ...t, n: player.treasures.length, isNew: !have.has(t.e) };
}

// The family garden. sky: drawn up in the sky (birds, butterflies, a rainbow); the rest on the grass.
export const GARDEN_EVERY = 100;
export const GARDEN = [
  { e: '🌱', name: 'a little sprout' }, { e: '🌷', name: 'a tulip' }, { e: '🌻', name: 'a sunflower' }, { e: '🐝', name: 'a bee', sky: 1 },
  { e: '🌳', name: 'a tree' }, { e: '🐞', name: 'a ladybug' }, { e: '🦋', name: 'a butterfly', sky: 1 }, { e: '🍄', name: 'a mushroom' },
  { e: '🐸', name: 'a frog' }, { e: '🌼', name: 'a daisy' }, { e: '🐦', name: 'a bird', sky: 1 }, { e: '🐌', name: 'a snail' },
  { e: '🍓', name: 'strawberries' }, { e: '🐇', name: 'a bunny' }, { e: '🌈', name: 'a rainbow', sky: 1 }, { e: '🌲', name: 'a pine tree' },
  { e: '🦔', name: 'a hedgehog' }, { e: '🪺', name: 'a nest' }, { e: '🌸', name: 'a cherry blossom' }, { e: '🐿️', name: 'a squirrel' },
  { e: '🎃', name: 'a pumpkin' }, { e: '🦆', name: 'a duck' }, { e: '🪻', name: 'a hyacinth' }, { e: '☁️', name: 'a fluffy cloud', sky: 1 },
  { e: '🐢', name: 'a turtle' }, { e: '🌽', name: 'corn' }, { e: '🏡', name: 'a little house' }, { e: '🐕', name: 'a dog' },
  { e: '🐈', name: 'a cat' }, { e: '🪁', name: 'a kite', sky: 1 }, { e: '⛲', name: 'a fountain' }, { e: '🦢', name: 'a swan' },
  { e: '🍀', name: 'a four-leaf clover' }, { e: '🌾', name: 'tall grass' }, { e: '🛝', name: 'a slide' }, { e: '🦉', name: 'an owl', sky: 1 },
  { e: '🏕️', name: 'a tent' }, { e: '🐓', name: 'a rooster' }, { e: '🌵', name: 'a cactus' }, { e: '🎈', name: 'a balloon', sky: 1 },
];

// family: { stars, shown } kept in the saved data (not in a player, so starting a player over
// doesn't shrink it). Adds a round's stars; returns the garden things that just arrived.
export function familyAdd(family, stars) {
  const before = gardenCount(family.stars);
  family.stars = (family.stars || 0) + Math.max(0, stars || 0);
  return GARDEN.slice(before, gardenCount(family.stars));
}
export const gardenCount = (stars) => Math.min(GARDEN.length, Math.floor((stars || 0) / GARDEN_EVERY));
export function gardenNext(stars) {
  const n = gardenCount(stars);
  return n >= GARDEN.length ? null : { ...GARDEN[n], at: (n + 1) * GARDEN_EVERY };
}

// Where each garden thing sits (0-100 across, 0-100 down; row 0 is the back), the same every time.
// The grass has three staggered rows of spots (11, 10 and 11: one for each of the 32 grass things),
// the sky one row of 8 at two heights, so nothing lands on top of another. Things take the spots in
// an order that spreads them out: each new one goes to the free spot farthest from those taken
// (distances as on a garden about four times wider than tall), so the garden looks even at every size.
// The back rows are a little smaller, and the front row is drawn on top.
const spread = (spots, first) => {
  const order = [first], far = (a, b) => Math.hypot((a.x - b.x) * 4, a.y - b.y);
  while (order.length < spots.length) {
    let best = -1, bestD = -1;
    spots.forEach((s, k) => { if (order.includes(k)) return; const d = Math.min(...order.map((o) => far(s, spots[o]))); if (d > bestD + 1e-9) { best = k; bestD = d; } });
    order.push(best);
  }
  return order.map((k) => spots[k]);
};
const GRASS_ROWS = [{ y: 60, n: 11, x0: 6, size: 25 }, { y: 73, n: 10, x0: 10.4, size: 28 }, { y: 86, n: 11, x0: 6, size: 31 }];
const GRASS = spread(GRASS_ROWS.flatMap((r, row) => Array.from({ length: r.n }, (_, j) => ({ x: +(r.x0 + j * 8.8).toFixed(1), y: r.y, row, size: r.size }))), 26); // first: the front row's middle
const SKY = spread(Array.from({ length: 8 }, (_, j) => ({ x: 8 + j * 12, y: j % 2 ? 31 : 17, row: 0, size: 28 })), 4);
export function gardenSpot(i) {
  const sky = !!GARDEN[i].sky, k = GARDEN.slice(0, i).filter((g) => !!g.sky === sky).length;
  return (sky ? SKY : GRASS)[k];
}
