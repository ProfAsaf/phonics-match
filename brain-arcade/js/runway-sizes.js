// Royal Runway's easier versions (v46), for the younger children. No DOM here.
//   little  Pre-K and Kindergarten: nothing to read. Each show asks for one color, out loud, and every thing in that
//           color fills a heart. Then: who wears more of a color, an award each, and with three hearts everybody dances
//   easy    1st and 2nd grade: a short invitation with two wishes, three pieces to pick from, shorter school days
//   full    from 3rd grade: the whole game
// Which one a child plays goes by the grade, or a grown-up picks it (settings.dressSize; runwaySize in home-games.js).
// A show in another size is still that show (its id, its picture, its clothes) with other wishes and another
// invitation, so whatever counts wishes works for all three.
import { OWN, famFits, hueOf, pieceOf, piecesFor, shuffled, themeOf } from './runway-looks.js';

// ---- easy. Each show: its invitation, which of its other two wishes stays, and that wish in words where it asks for less
const EASY = {
  winter: ["Come to the Snow Queen's ball! Wear blue or white, like snow. It is cold there, so bring something warm.", 1],
  forest: ['Come to the fairy picnic! Wear green or pink, like leaves and flowers. And wear wings, so you can fly in!', 2],
  tea: ['Come to tea with the Queen of Roses! Wear red or pink, like a rose. And bring something pretty to hold.', 1],
  stars: ['Come and dance with the stars! Wear purple or blue, like the night sky. And bring a little friend to dance with.', 2],
  mermaid: ['The mermaids want to sing with you! Wear teal or blue, like the sea. And let your hair be long, so it can float.', 2],
  candy: ['The Candy King is giving a party! Wear pink or yellow, like candy. And wear something that looks good to eat!', 1, 'something that looks good to eat'],
  dragon: ['The dragons want to meet you! Wear red or orange, like fire. And wear wings, so you can fly with them!', 2],
  magic: ['It is your first day at magic school! Wear purple or green, the school colors. And bring an animal friend.', 2],
  pop: ['Everyone came to hear you sing! Wear pink or purple, so you glow. And bring something musical, like a guitar.', 1, 'something musical'],
  gold: ['Tonight is the Golden Ball! Wear yellow or white, like the golden lights. And wear something royal, like a crown.', 1, 'something royal'],
  moon: ['The moon is full, and tonight is the ball! Wear blue or purple, like the night. And bring a cape that swirls!', 1],
  rose: ['The ballroom is full of roses tonight! Wear red or pink, like the petals. And put something pretty at your neck.', 2],
  rainbow: ['Every color comes to the ball tonight! Wear three different colors, like a rainbow. And bring a friend to dance with.', 1],
};
export const BOTH = { yes: 'Both wishes came true! You did it!', next: 'Next time, make both wishes come true!' }; // (the third judge)
const easies = new Map();
export function easyTheme(t) {
  if (!easies.has(t.id)) {
    const [brief, k, want] = EASY[t.id], first = t.wishes[0], other = t.wishes[k];
    easies.set(t.id, { ...t, size: 'easy', brief, both: BOTH, wishes: [{ ...first, n: 3, want: first.want.replace(/^4 /, '3 ') }, { ...other, n: 1, want: want || other.want }] });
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
const ORDER = ['dress', 'crown', 'shoes', 'back', 'friend', 'hand', 'hair', 'neck', 'magic'];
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
// the show's color, and two that are something else in another color. With friends it is any three.
const PLAIN = ['pink', 'red', 'orange', 'yellow', 'green', 'blue', 'night', 'purple', 'white', 'natural'];
const shapeOf = (id) => id.split('.')[0], famOf = (id) => id.split('.')[1];
export const plainPieces = (slot, open) => piecesFor(slot, open).filter((id) => PLAIN.includes(famOf(id)) && !/^gold/i.test(pieceOf(id).name));
export function littleOffers(theme, w, slot, { stars = 0, monster = false, ball = false, rng = Math.random, n = 3 } = {}) {
  const pool = shuffled(plainPieces(slot, { stars, monster, ball }).filter((id) => id !== w[slot]), rng), fits = (id) => famFits(famOf(id), [theme.color]), picked = [];
  const first = slot === 'friend' ? (monster && w.friend !== OWN ? OWN : null) : pool.find(fits);
  if (first) picked.push(first);
  while (picked.length < Math.min(n, pool.length)) {
    const rest = pool.filter((id) => !picked.includes(id)), shapes = picked.map(shapeOf), hues = picked.map((id) => hueOf(famOf(id)));
    const other = rest.filter((id) => !fits(id)), thing = (id) => !shapes.includes(shapeOf(id)), color = (id) => slot === 'friend' || !hues.includes(hueOf(famOf(id)));
    picked.push(other.find((id) => thing(id) && color(id)) || other.find(thing) || other[0] || rest[0]);
  }
  return shuffled(picked, rng);
}
