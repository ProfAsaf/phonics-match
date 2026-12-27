// Royal Runway's easier versions (v46), for the younger children. No DOM here.
//   little  Pre-K and Kindergarten: nothing to read. Each show asks for one color, out loud, and every thing in that
//           color fills a heart. Then: who wears more of a color, an award each, and with three hearts everybody dances
//   easy    1st and 2nd grade: a short invitation with two wishes, little pictures on what fits them, shorter school days
//   full    from 3rd grade: the whole game
// Which one a child plays goes by the grade, or a grown-up picks it (settings.dressSize; runwaySize in home-games.js).
// A show in another size is still that show (its id, its picture, its clothes) with other wishes and another
// invitation, so whatever counts wishes works for all three.
import { OWN, SHAPES, famFits, idOf, natural, pieceOf, piecesFor, shuffled, themeOf } from './runway-looks.js';
import { FAINT } from './runway-boxes.js';

// ---- easy. Each show: its invitation, which of its other two wishes stays, and that wish in words where it asks for less
const EASY = {
  winter: ["Come to the Snow Queen's ball! Wear blue or white, like snow. It is cold there, so bring something warm.", 1],
  forest: ['Come to the fairy picnic! Wear green or pink, like leaves and flowers. And wear wings, so you can fly in!', 2],
  tea: ['Come to tea with the Queen of Roses! Wear red or pink, like a rose. And bring something pretty to hold.', 1],
  stars: ['Come and dance with the stars! Wear purple or blue, like the night sky. And bring a little friend to dance with.', 2],
  mermaid: ['The mermaids want to sing with you! Wear teal or blue, like the sea. And let your hair be long, so it can float.', 2],
  candy: ['The Candy King is giving a party! Wear pink or yellow, like candy. And wear something that looks good to eat!', 1, 'something that looks good to eat'],
  dragon: ['The dragons want to meet you! Wear red or orange, like fire. And wear wings, so you can fly with them!', 2],
  magic: ['It is your first day at magic school! Wear purple or green, the school colors. And bring a friend along.', 2],
  pop: ['Everyone came to hear you sing! Wear pink or purple, so you glow. And bring something musical, like a guitar.', 1, 'something musical'],
  gold: ['Tonight is the Golden Ball! Wear yellow or white, like the golden lights. And wear something royal, like a crown.', 1, 'something royal'],
  moon: ['The moon is full, and tonight is the ball! Wear blue or purple, like the night. And bring a cape that swirls!', 1],
  rose: ['The ballroom is full of roses tonight! Wear red or pink, like the petals. And put something pretty at your neck.', 2],
  rainbow: ['Every color comes to the ball tonight! Wear four different colors, like a rainbow. And bring a friend to dance with.', 1],
};
export const BOTH = { yes: 'Both wishes came true! You did it!', next: 'Next time, make both wishes come true!' }; // (the third judge)
const easies = new Map();
export function easyTheme(t) {
  if (!easies.has(t.id)) {
    const [brief, k, want] = EASY[t.id], first = t.wishes[0], other = t.wishes[k], n = first.d ? 4 : 3;
    easies.set(t.id, { ...t, size: 'easy', brief, both: BOTH, wishes: [{ ...first, n, want: first.want.replace(/^\d /, `${n} `) }, { ...other, n: 1, want: want || other.want }] });
  }
  return easies.get(t.id);
}

// ---- little. Each show: what is going on, and the two colors it can ask for (one of them each time, so that
// it takes listening), each like something that is in its picture or that every child knows
const LITTLE = {
  winter: ['The Snow Queen is having a ball!', { blue: 'like ice', white: 'like snow' }],
  forest: ['The fairies are having a picnic!', { green: 'like the trees', pink: 'like the mushroom house' }],
  tea: ['The Queen of Roses is having a tea party!', { red: 'like a red rose', pink: 'like a pink rose' }],
  stars: ['The stars are dancing tonight!', { purple: 'like the clouds', yellow: 'like the stars' }],
  mermaid: ['The mermaids are singing!', { blue: 'like the sea', purple: 'like a seashell' }],
  candy: ['The Candy King is having a party!', { pink: 'like the candy castle', yellow: 'like a lemon drop' }],
  dragon: ['The dragons want to play with you!', { red: 'like fire', green: 'like a dragon' }],
  magic: ['It is the first day of magic school!', { purple: 'like the castle', green: 'like a magic potion' }],
  pop: ['It is time for the pop star show!', { pink: 'like the lights', purple: 'like the stage' }],
};
export const HEARTS = 3;
export const littleColors = (id) => Object.keys((LITTLE[id] || LITTLE.winter)[1]);
export const littleBrief = (id, color) => { const [what, like] = LITTLE[id] || LITTLE.winter; return `${what} Wear ${color}, ${like[color]}!`; };
// (a friend has no color of its own, so it comes once the hearts can be full; a new fabric would only change the dress's color again)
export const ORDER = ['dress', 'crown', 'shoes', 'back', 'friend', 'hand', 'hair', 'neck', 'magic'];
export function littleTheme(t, color) {
  const id = LITTLE[t.id] ? t.id : 'winter', c = littleColors(id).includes(color) ? color : littleColors(id)[0];
  return { ...themeOf(id), size: 'little', color: c, brief: littleBrief(id, c), order: ORDER, wishes: Array.from({ length: HEARTS }, (_, i) => ({ c: [c], n: i + 1, icon: '💗', want: `${i + 1} ${c} ${i ? 'things' : 'thing'}`, yes: '', next: '' })) };
}

// this time's color: the one this show did not ask for last time
export function nextColor(r, id, rng = Math.random) {
  const two = littleColors(id), last = (r?.looks || []).filter((l) => l.th === id && l.c).at(-1)?.c;
  return two.includes(last) ? two.find((c) => c !== last) : two[Math.floor(rng() * two.length)];
}

export const sized = (t, size, color) => (size === 'easy' ? easyTheme(t) : size === 'little' ? littleTheme(t, color) : t);
// the show a saved look walked in, as it was then
export const walkedTheme = (l) => sized(themeOf(l.th), l.z, l.c);

// ---- what the littlest pick from: only colors with a plain name (is teal blue? is silver white? is gold yellow?), three things: one in
// the show's color, and two that are something else in another color. With friends it is any three. They come from the whole closet,
// but for what comes in one color only, or shows little of the one it is in (FAINT, measured from the pictures).
const PLAIN = ['pink', 'red', 'orange', 'yellow', 'green', 'blue', 'purple', 'white'];
export const plainShapes = (slot, open) => piecesFor(slot, open).filter((s) => slot === 'friend' || !(SHAPES[s].only || FAINT.has(s)));
const plainColors = (shape) => PLAIN.filter((c) => !(c === 'yellow' && SHAPES[shape].metal));
export const plain = (shape, fam) => idOf({ shape, fam }); // (in one color all over: no pattern, and no second color)
const pick = (l, rng) => l[Math.floor(rng() * l.length)];
export function littleOffers(theme, w, slot, { stars = 0, monster = false, ball = false, rng = Math.random, n = 3 } = {}) {
  const pool = shuffled(plainShapes(slot, { stars, monster, ball }).filter((s) => pieceOf(w[slot])?.shape !== s), rng);
  if (slot === 'friend') { const l = monster && w.friend !== OWN ? [OWN.split('.')[0], ...pool.filter((s) => !SHAPES[s].own)] : pool; return shuffled(l.slice(0, n), rng).map(natural); }
  const first = pool.find((s) => plainColors(s).includes(theme.color)), picked = [plain(first, theme.color)], used = [theme.color];
  for (const s of pool) {
    if (picked.length >= n) break;
    if (s === first) continue;
    const c = pick(plainColors(s).filter((x) => !used.includes(x) && !famFits(x, [theme.color])), rng);
    picked.push(plain(s, c)); used.push(c);
  }
  return shuffled(picked, rng);
}
