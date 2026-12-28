// Royal Runway's rules (runway.js plays it, runway-art.js draws it). No DOM here.
// A fairytale fashion school: each round is one show with a theme. The theme's invitation says what
// to wear, in a few sentences to read, and makes three wishes ("4 things that are blue or white",
// "something warm", "2 things that sparkle"). Every right answer is a key that opens one more of the closet's ten doors
// (v48; the closet, about 1,700 things in every color, is in runway-catalog.js), and at the end, for a round that went
// well, they are all open.
// Then the child walks the runway and three judges answer the three wishes. A show is worth
// 2 to 5 gems: 2 for walking it and 1 for each wish. What wins gems is reading the invitation and
// choosing to fit it, never luck, and no choice is wrong: a judge who missed something says what
// to try next time. Gems raise the rank; learning (stars) opens new collections, each a theme with its
// own clothes. Every fifth show is a ball (v44): the day's event, its judging and the awards are in runway-judge.js.
//   player.runway = { model, shows, gems, looks: [{ t, th, m, w, g, a: [awards], z, c }], last: { theme: time }, seen: [theme],
//                     aw: { what was won: how many times }, club }
//   (z: walked in an easier version, 'easy' or 'little', and c the color that one asked for: runway-sizes.js)
//   (aw: an award's id, club-<id> a club joined, crown-<id> a crown from a ball, grand: Star of the Ball)
import { AISLES, PATTERNS, SHAPES, SLOT_DOOR } from './runway-catalog.js';
import { PLAIN, PRINTS } from './runway-boxes.js';
export { PATTERNS, SHAPES };

// ---- colors. m: main, l: light, d: dark. word: what the piece's name says. of: the colors of the wishes it counts as, next to
// its own (teal is a blue and a green, silver goes with white, and a rainbow has them all: famFits). hair: only for hair.
export const FAM = {
  pink: { word: 'pink', m: '#ff8fb8', l: '#ffd6e5', d: '#dc5a8c' },
  hotpink: { word: 'hot pink', m: '#f7418f', l: '#ffb0d2', d: '#b51d60', of: ['pink'] },
  red: { word: 'red', m: '#f04d60', l: '#ffb3ba', d: '#b92e44' },
  wine: { word: 'dark red', m: '#a32a45', l: '#e58fa2', d: '#701a2e', of: ['red'] },
  peach: { word: 'peach', m: '#ffbf9c', l: '#ffe5d6', d: '#e08a5f', of: ['orange', 'pink'] },
  orange: { word: 'orange', m: '#ff9d47', l: '#ffd9b0', d: '#d76d1a' },
  yellow: { word: 'yellow', m: '#ffd445', l: '#fff2b8', d: '#dc9f14' },
  gold: { word: 'gold', m: '#efb21e', l: '#ffe38a', d: '#b57d0a', of: ['yellow'] },
  mint: { word: 'mint', m: '#a5ecd0', l: '#e0fbf0', d: '#4fb590', of: ['green'] },
  green: { word: 'green', m: '#63cf7a', l: '#c6f2cd', d: '#309852' },
  forest: { word: 'dark green', m: '#2f8052', l: '#9bd3ae', d: '#1b5535', of: ['green'] },
  teal: { word: 'teal', m: '#43cfc7', l: '#bdf4ef', d: '#1a9891', of: ['blue', 'green'] },
  sky: { word: 'light blue', m: '#a9dcff', l: '#e4f5ff', d: '#5aa5d9', of: ['blue'] },
  blue: { word: 'blue', m: '#5cacf6', l: '#cce7ff', d: '#2d77c8' },
  night: { word: 'dark blue', m: '#434c8c', l: '#8e98d6', d: '#282e5c', of: ['blue'] },
  lilac: { word: 'light purple', m: '#d3bbff', l: '#f0e7ff', d: '#9a78dd', of: ['purple'] },
  purple: { word: 'purple', m: '#a97df2', l: '#e1d1ff', d: '#7748c6' },
  brown: { word: 'brown', m: '#b58050', l: '#e4c29b', d: '#815432' },
  tan: { word: 'tan', m: '#e6c79c', l: '#f8ead1', d: '#b98f58', of: ['brown'] },
  white: { word: 'white', m: '#fbfcff', l: '#ffffff', d: '#bccde6' },
  silver: { word: 'silver', m: '#c8d3e2', l: '#f2f6fb', d: '#8796af', of: ['white'] },
  black: { word: 'black', m: '#43465e', l: '#a3a7c4', d: '#26283a' },
  rainbow: { word: 'rainbow', m: '#ff9fc4', l: '#fff3b0', d: '#8a6bd8' },
  blonde: { word: 'blonde', m: '#f3cf72', l: '#fff0bd', d: '#c79a38', hair: true },
  ginger: { word: 'ginger', m: '#d9733a', l: '#f7b385', d: '#a34c1c', hair: true },
};
export const COLORS = Object.keys(FAM).filter((f) => !FAM[f].hair); // what everything else comes in
export const HAIR_COLORS = ['natural', 'blonde', 'ginger', ...COLORS]; // (natural: the model's own)
const SAME = { night: 'blue', sky: 'blue', hotpink: 'pink', wine: 'red', peach: 'orange', gold: 'yellow', mint: 'green', forest: 'green', lilac: 'purple', tan: 'brown' };
// does a piece of this color count as one of the colors a theme asks for?
export function famFits(fam, wanted) {
  if (!FAM[fam] || FAM[fam].hair) return false;
  return fam === 'rainbow' || wanted.some((c) => c === fam || FAM[fam].of?.includes(c));
}
// the color a child would call it, for counting different colors: dark blue is a blue
export const hueOf = (fam) => (!FAM[fam] || FAM[fam].hair ? null : SAME[fam] || fam);

// ---- where a piece goes: a slot holds one thing. In the order that changes the look most. A dress takes the place of a top and a
// bottom, and the other way round.
export const SLOT_IDS = ['dress', 'top', 'bottom', 'jacket', 'belt', 'hair', 'crown', 'clip', 'back', 'shoes', 'socks', 'hand', 'bag', 'glasses', 'paint', 'eyes', 'body', 'friend', 'neck', 'ears', 'wrist', 'magic'];
const INSTEAD = { dress: ['top', 'bottom', 'fabric'], top: ['dress', 'fabric'], bottom: ['dress', 'fabric'] };
// the look with this piece on
export function put(w, id) {
  const { slot } = pieceOf(id), out = { ...w, [slot]: id };
  for (const s of INSTEAD[slot] || []) delete out[s];
  return out;
}
// what the littlest are asked, slot by slot (runway-sizes.js; everybody else opens doors: runway-catalog.js)
export const SLOTS = {
  dress: 'Pick a dress!', hair: 'Pick a hairstyle!', crown: 'Pick something for your head!', back: 'Pick something for your back!', shoes: 'Pick your shoes!',
  hand: 'Pick something to hold!', friend: 'Pick a friend to walk with you!', neck: 'Pick something for your neck!', magic: 'Pick some magic!',
};

// ---- the shows. wishes: c + n: n things in these colors; t + n: n things of this kind; s: something
// in this slot; d + n: n different colors. want: the wish in words. yes / next: what its judge says.
// stars: when learning opens it.
export const THEMES = [
  { id: 'winter', icon: '❄️', name: "The Snow Queen's Ball", stars: 0,
    brief: 'The Snow Queen is having a ball in her ice palace! Wear blue or white, like snow. It is cold there, so bring something warm. And make it sparkle, like ice in the sun!',
    wishes: [
      { c: ['blue', 'white'], n: 4, icon: '💙', want: '4 things that are blue or white', yes: 'You look like fresh snow!', next: 'Next time, wear more blue or white, like snow.' },
      { t: 'warm', n: 1, icon: '🧣', want: 'something warm', yes: 'You look so warm and cozy!', next: 'Brr! Next time, bring something warm, like a scarf.' },
      { t: 'sparkle', n: 2, icon: '✨', want: '2 things that sparkle', yes: 'You sparkle like ice in the sun!', next: 'Next time, add more sparkle, like ice in the sun.' },
    ] },
  { id: 'forest', icon: '🍃', name: 'The Forest Fairy Picnic', stars: 0,
    brief: 'The forest fairies are having a picnic! Wear green or pink, like leaves and flowers. Fairies love flowers, so wear two flowery things. And you will need wings to fly in!',
    wishes: [
      { c: ['green', 'pink'], n: 4, icon: '💚', want: '4 things that are green or pink', yes: 'You match the whole forest!', next: 'Next time, wear more green or pink, like the forest.' },
      { t: 'flower', n: 2, icon: '🌸', want: '2 flowery things', yes: 'Flowers everywhere! The bees will love you.', next: 'Next time, wear more flowers for the fairies.' },
      { t: 'wings', n: 1, icon: '🪽', want: 'wings', yes: 'Your wings are lovely! You flew right in.', next: 'Next time, wear wings, so you can fly in.' },
    ] },
  { id: 'tea', icon: '🌹', name: 'The Rose Garden Tea Party', stars: 0,
    brief: 'The Queen of Roses invites you to tea in her garden. Wear red or pink, like her roses. Bring something pretty to hold. And look like royalty: wear two royal things, like a crown!',
    wishes: [
      { c: ['red', 'pink'], n: 4, icon: '❤️', want: '4 things that are red or pink', yes: 'You look like a rose!', next: 'Next time, wear more red or pink, like a rose.' },
      { s: 'hand', n: 1, icon: '🤲', want: 'something to hold', yes: 'What a pretty thing to hold!', next: 'Next time, bring something to hold.' },
      { t: 'royal', n: 2, icon: '👑', want: '2 royal things', yes: 'So royal! I almost bowed to you.', next: 'Next time, look more royal, like a queen.' },
    ] },
  { id: 'stars', icon: '🌙', name: 'The Starlight Dance', stars: 0,
    brief: 'Tonight the stars come down to dance! Wear purple or dark blue, like the night sky. Put on two things with stars. And bring a little friend, so you will not dance alone.',
    wishes: [
      { c: ['purple', 'blue'], n: 4, icon: '💜', want: '4 things that are purple or blue', yes: 'You look like the night sky!', next: 'Next time, wear more purple or blue, like the night sky.' },
      { t: 'star', n: 2, icon: '⭐', want: '2 things with stars', yes: 'Your stars shine as bright as the real ones!', next: 'Next time, wear more stars.' },
      { s: 'friend', n: 1, icon: '🐾', want: 'a little friend', yes: 'Your friend is a great dancer!', next: 'Next time, bring a friend to dance with.' },
    ] },
  { id: 'mermaid', icon: '🐚', name: 'The Mermaid Lagoon', stars: 60,
    brief: 'The mermaids are singing in the lagoon! Wear teal or blue, like the sea. Put on two things from the ocean, like shells or pearls. And let your hair be long, so it can float in the waves.',
    wishes: [
      { c: ['teal', 'blue'], n: 4, icon: '🌊', want: '4 things that are teal or blue', yes: 'You look like the sea!', next: 'Next time, wear more teal or blue, like the sea.' },
      { t: 'sea', n: 2, icon: '🐚', want: '2 things from the ocean', yes: 'What pretty treasures from the ocean!', next: 'Next time, wear more things from the ocean, like shells.' },
      { t: 'long', n: 1, icon: '🧜', want: 'long hair', yes: 'Your long hair floats just like a wave!', next: 'Next time, pick long hair that floats in the waves.' },
    ] },
  { id: 'candy', icon: '🍭', name: 'The Candy Kingdom Party', stars: 120,
    brief: 'The Candy King is giving a party! Wear pink or yellow, like sweet treats. Put on two things that look good enough to eat. And pick a fun pattern for your clothes.',
    wishes: [
      { c: ['pink', 'yellow'], n: 4, icon: '💛', want: '4 things that are pink or yellow', yes: 'You look like a sweet treat!', next: 'Next time, wear more pink or yellow, like sweet treats.' },
      { t: 'sweet', n: 2, icon: '🍬', want: '2 things that look good to eat', yes: 'Yum! You look good enough to eat.', next: 'Next time, wear more sweet things, like candy.' },
      { s: 'fabric', n: 1, icon: '🎨', want: 'a fun pattern on your clothes', yes: 'I love the pattern on your clothes!', next: 'Next time, pick a fun pattern for your clothes.' },
    ] },
  { id: 'dragon', icon: '🐉', name: 'The Dragon Court', stars: 200,
    brief: 'The dragons want to meet you! Wear red or orange, like fire. Put on two fiery things, so they know you are brave. And dragons only talk to people with wings, so wear some!',
    wishes: [
      { c: ['red', 'orange'], n: 4, icon: '🧡', want: '4 things that are red or orange', yes: 'You glow like a fire!', next: 'Next time, wear more red or orange, like fire.' },
      { t: 'fire', n: 2, icon: '🔥', want: '2 fiery things', yes: 'So fiery! The dragons are your friends now.', next: 'Next time, wear more fiery things for the dragons.' },
      { t: 'wings', n: 1, icon: '🪽', want: 'wings', yes: 'Those wings could carry you to the clouds!', next: 'Next time, wear wings to talk to the dragons.' },
    ] },
  { id: 'magic', icon: '🪄', name: 'First Day at Magic School', stars: 320,
    brief: 'It is your first day at magic school! Wear purple or green, the school colors. Put on two magic things for class. And bring a friend along, because every student has one.',
    wishes: [
      { c: ['purple', 'green'], n: 4, icon: '🔮', want: '4 things that are purple or green', yes: 'You wear our school colors well!', next: 'Next time, wear more purple or green, our school colors.' },
      { t: 'magic', n: 2, icon: '🪄', want: '2 magic things', yes: 'So much magic! You are ready for class.', next: 'Next time, bring more magic things to class.' },
      { s: 'friend', n: 1, icon: '🐾', want: 'a friend to bring along', yes: 'Your friend can sit with you in class!', next: 'Next time, bring a friend along to school.' },
    ] },
  { id: 'pop', icon: '🎤', name: 'The Pop Star Show', stars: 460,
    brief: 'The whole kingdom came to hear you sing! Wear pink or purple, so you glow on stage. Put on two musical things. And wear two things that sparkle in the lights!',
    wishes: [
      { c: ['pink', 'purple'], n: 4, icon: '💗', want: '4 things that are pink or purple', yes: 'You glow on the stage!', next: 'Next time, wear more pink or purple, to glow on stage.' },
      { t: 'music', n: 2, icon: '🎵', want: '2 musical things', yes: 'You look ready to sing your best song!', next: 'Next time, bring more musical things.' },
      { t: 'sparkle', n: 2, icon: '✨', want: '2 things that sparkle', yes: 'You sparkle in the stage lights!', next: 'Next time, wear more things that sparkle.' },
    ] },
];
// The balls, one at the end of each school week, in turn.
export const BALLS = [
  { id: 'gold', icon: '🌟', name: 'The Golden Ball', stars: 0, ball: true,
    brief: 'Tonight the whole school dances at the Golden Ball! Wear yellow or white, like the golden lights. Look like royalty: wear two royal things. And wear two things that sparkle, so you shine on the dance floor!',
    wishes: [
      { c: ['yellow', 'white'], n: 4, icon: '💛', want: '4 things that are yellow or white', yes: 'You glow like the golden lights!', next: 'Next time, wear more yellow or white, like the lights.' },
      { t: 'royal', n: 2, icon: '👑', want: '2 royal things', yes: 'You look like you live in this castle!', next: 'Next time, wear more royal things to the ball.' },
      { t: 'sparkle', n: 2, icon: '✨', want: '2 things that sparkle', yes: 'You shine on the dance floor!', next: 'Next time, wear more sparkle on the dance floor.' },
    ] },
  { id: 'moon', icon: '🌕', name: 'The Moonlight Ball', stars: 0, ball: true,
    brief: 'The moon is full, and tonight is the ball! Wear blue or purple, like the night. Bring a cape that swirls when you dance. And wear two things that sparkle, like moonlight on a lake!',
    wishes: [
      { c: ['blue', 'purple'], n: 4, icon: '💙', want: '4 things that are blue or purple', yes: 'The moon picked you to dance!', next: 'Next time, wear more blue or purple, like the night.' },
      { t: 'cape', n: 1, icon: '🦸', want: 'a cape that swirls', yes: 'Look at that cape swirl!', next: 'Next time, bring a cape that swirls when you dance.' },
      { t: 'sparkle', n: 2, icon: '✨', want: '2 things that sparkle', yes: 'You sparkle like moonlight on a lake!', next: 'Next time, wear more sparkle, like moonlight.' },
    ] },
  { id: 'rose', icon: '🌹', name: 'The Rose Ball', stars: 0, ball: true,
    brief: 'The ballroom is full of roses tonight! Wear red or pink, like the petals. Wear two flowery things, so you match the room. And put something pretty at your neck for the dance!',
    wishes: [
      { c: ['red', 'pink'], n: 4, icon: '❤️', want: '4 things that are red or pink', yes: 'You are the best rose in the room!', next: 'Next time, wear more red or pink, like rose petals.' },
      { t: 'flower', n: 2, icon: '🌸', want: '2 flowery things', yes: 'Your flowers match the whole ballroom!', next: 'Next time, wear more flowers to the ball.' },
      { s: 'neck', n: 1, icon: '📿', want: 'something pretty at your neck', yes: 'That looks so pretty at your neck!', next: 'Next time, wear something pretty at your neck.' },
    ] },
  { id: 'rainbow', icon: '🌈', name: 'The Rainbow Ball', stars: 0, ball: true,
    brief: 'Tonight every color comes to the ball! Wear six different colors, like a rainbow. Bring a friend to dance with. And put some magic in the air, so the whole room glows!',
    wishes: [
      { d: true, n: 6, icon: '🌈', want: '6 different colors', yes: 'So many colors! You are a dancing rainbow.', next: 'Next time, wear more different colors, like a rainbow.' },
      { s: 'friend', n: 1, icon: '🐾', want: 'a friend to dance with', yes: 'Your friend knows all the best dances!', next: 'Next time, bring a friend to dance with.' },
      { s: 'magic', n: 1, icon: '🪄', want: 'magic in the air', yes: 'Your magic makes the whole room glow!', next: 'Next time, put some magic in the air.' },
    ] },
];
export const themeOf = (id) => THEMES.find((t) => t.id === id) || BALLS.find((t) => t.id === id) || THEMES[0];
export const JUDGES = ['owl', 'frog', 'dragon']; // the school's teachers: one for each wish (pictures.js has their portraits)

// ---- the models (names of our own)
export const MODELS = [
  { id: 'wren', name: 'Wren', skin: '#ffe1cb', shade: '#f3bfa0', hair: { m: '#b5562f', l: '#dd8a5c', d: '#823a1c' }, style: 'waves', eye: '#3f7d4f' },
  { id: 'opal', name: 'Opal', skin: '#8f5d3f', shade: '#724529', hair: { m: '#3a2a35', l: '#6b4f60', d: '#1f151c' }, style: 'puffs', eye: '#5b3420' },
  { id: 'juniper', name: 'Juniper', skin: '#f8d3ab', shade: '#e2ad7c', hair: { m: '#35303f', l: '#655c78', d: '#1b1822' }, style: 'straight', eye: '#4a3222' },
  { id: 'marigold', name: 'Marigold', skin: '#cf9566', shade: '#b0754a', hair: { m: '#5a3426', l: '#8d5a44', d: '#371c13' }, style: 'braids', eye: '#5e3a1e' },
  { id: 'indigo', name: 'Indigo', skin: '#ab704a', shade: '#8a5433', hair: { m: '#472a24', l: '#7a4c40', d: '#291612' }, style: 'curls', eye: '#3d2a1c' },
  { id: 'robin', name: 'Robin', skin: '#fde5d3', shade: '#f0c4a8', hair: { m: '#efc25a', l: '#ffe3a0', d: '#c08f2c' }, style: 'short', eye: '#3a78b5' },
];
export const modelOf = (id) => MODELS.find((m) => m.id === id) || MODELS[0];

// ---- pieces. A piece is a thing from the closet in a color, and maybe with a pattern, another style (its sleeves, or how hair
// falls in front) and a second color: "gown.blue", or "gown.blue.dots.puff.white". (Before v48 a pattern was a fabric, a piece of its
// own that gave the dress its color too: "dots.pink". The looks saved then are still read.)
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const both = (a, b) => (b?.length ? [...new Set([...a, ...b])] : a);
const known = new Map();
export function pieceOf(id) {
  let p = known.get(id);
  if (p === undefined) { if (known.size > 6000) known.clear(); known.set(id, p = makePiece(id)); } // (a day's classmates are dressed in many tries)
  return p;
}
function makePiece(id) {
  const [shape, color, pattern = '', style = '', trim = ''] = String(id || '').split('.');
  const cloth = !SHAPES[shape] && PATTERNS[shape], s = SHAPES[shape] || (cloth && { slot: 'fabric', name: cloth.name, tags: cloth.tags, moods: cloth.moods, color: 'pink', art: ['first'] });
  if (!s) return null;
  const hair = s.slot === 'hair', fam = !s.only && (FAM[color] ? hair || !FAM[color].hair : color === 'natural' && hair) ? color : s.color, pat = PATTERNS[pattern] || null;
  const word = fam === 'yellow' && s.metal ? 'gold' : FAM[fam]?.word, noun = hair ? s.name.replace(/^(long|short) /, '') : s.name; // "Blue waves", not "Blue long waves"
  // in words, as they are said: ["blue", "ball gown"] (what has only one color, or has it in its name, goes without)
  const say = !word || s.only || noun.startsWith(`${word} `) ? [fam === 'natural' ? s.name : noun] : [word, noun.replace(/^gold(en)? /, '')];
  return { id, shape, fam, pattern: pat ? pattern : '', style, trim: FAM[trim] ? trim : '', slot: s.slot, tags: both(s.tags, pat?.tags), moods: both(s.moods || [], pat?.moods), set: s.set || null, e: s.e, own: !!s.own, only: !!s.only, aisle: s.aisle, art: s.art, say, name: cap(say.join(' ')) };
}
export const idOf = ({ shape, fam, pattern = '', style = '', trim = '' }) => [shape, fam, pattern, style, trim].join('.').replace(/\.+$/, '');
// a thing the way it hangs in the closet, and the same thing in other colors: change = { fam, pattern, style, trim }
export const natural = (shape) => { const s = SHAPES[shape]; return idOf({ shape, fam: s.metal && s.color === 'yellow' ? 'gold' : s.color, pattern: s.pattern, trim: s.trim }); };
export const change = (id, more) => idOf({ ...pieceOf(id), ...more });
// the colors it comes in (what is made of metal is gold, not yellow)
export const colorsOf = (shape) => { const s = SHAPES[shape]; return s.only ? [] : s.slot === 'hair' ? HAIR_COLORS : s.metal ? COLORS.filter((c) => c !== 'yellow') : COLORS; };
// what else can be changed: a second color for anything that has colors, a pattern on whatever is big enough to show one, and styles
const PATTERNED = ['dress', 'top', 'bottom', 'jacket', 'back', 'crown', 'shoes', 'socks', 'bag', 'hair', 'body'];
export const couldChange = (shape) => { const s = SHAPES[shape]; return s.only ? [] : ['fam', ...(s.slot === 'body' ? [] : ['trim']), ...(PATTERNED.includes(s.slot) ? ['pattern'] : []), ...(['dress', 'top', 'hair'].includes(s.slot) || (s.slot === 'jacket' && !NO_SLEEVES.test(s.art[1])) ? ['style'] : [])]; };
// (v49) and what is offered: no pattern where hardly any would show (measured from the pictures: tools/runway-boxes.mjs). A second color
// is offered only while it changes something (v50: changesNow in runway-art.js)
export const changesOf = (shape) => couldChange(shape).filter((x) => x !== 'pattern' || !PLAIN.has(shape));
// the patterns to choose from: all of them, or on a small thing the ones that can be told apart there (four to a letter)
const ALL_PATTERNS = Object.keys(PATTERNS);
export function patternsOf(shape) {
  const show = PRINTS[shape]?.show;
  return !changesOf(shape).includes('pattern') ? [] : show ? ALL_PATTERNS.filter((_, i) => (parseInt(show[i >> 2], 16) >> (i & 3)) & 1) : ALL_PATTERNS;
}
const NO_SLEEVES = /^(poncho|capelet|shawl)/;

// ---- what is in the closet for this child: the first collections open with stars (each is a theme's), the ball's own clothes at the
// first ball, the own monster once there is one, and one crown is for a Star of the Ball. ball: ballOpen; grand: she was a Star
export const openSets = (stars) => THEMES.filter((t) => (stars || 0) >= t.stars).map((t) => t.id);
export function isOpen(shape, { stars = 0, monster = false, ball = false, grand = false } = {}) {
  const s = SHAPES[shape];
  return (!s.set || (s.set === 'ball' ? ball : stars >= themeOf(s.set).stars)) && (!s.own || monster) && (!s.grand || grand);
}
export const shapesIn = (aisle, open) => AISLES[aisle].filter((id) => isOpen(id, open));
export const piecesFor = (slot, open) => Object.keys(SHAPES).filter((id) => SHAPES[id].slot === slot && isOpen(id, open));
export const OWN = 'monster.natural';
export const shuffled = (a, rng) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// ---- what a look has on: its pieces (an old look's fabric is on its dress)
export const worn = (w) => Object.entries(w).map(([slot, id]) => {
  const p = slot === 'fabric' ? null : pieceOf(id), fab = p && slot === 'dress' ? pieceOf(w.fabric) : null;
  return fab ? { ...p, fam: fab.fam, pattern: fab.shape, tags: both(p.tags, fab.tags), moods: both(p.moods, fab.moods) } : p;
}).filter(Boolean);
export const CLOTHES = ['dress', 'top', 'bottom', 'jacket'];
// a wish for something in one place: a bag is something to hold, too, and a pattern can be on any clothes
const PLACE = { hand: (p) => p.slot === 'hand' || p.slot === 'bag', fabric: (p) => !!p.pattern && CLOTHES.includes(p.slot) };
// does this piece count for this wish? (for "different colors": is its color one that on doesn't have yet)
export const counts = (x, p, on = []) => (x.c ? famFits(p.fam, x.c) : x.t ? p.tags.includes(x.t) || (x.t === 'sweet' && p.tags.includes('food')) : x.d ? [p.fam, p.trim].some((f) => hueOf(f) && !on.some((q) => hueOf(q.fam) === hueOf(f) || hueOf(q.trim) === hueOf(f))) : PLACE[x.s] ? PLACE[x.s](p) : p.slot === x.s);

// How far a look is toward each of a theme's wishes: [{ have, need, ok }]. m: the model in it, whose own long hair is long hair,
// too, until she puts on another (v52: with "long hair" on the wall in words, a 0 next to it was plainly wrong)
export function wishState(theme, w, m = '') {
  const on = worn(w), own = m && !w.hair ? SHAPES[modelOf(m).style].tags : [];
  return theme.wishes.map((x) => {
    const have = x.d ? new Set(on.flatMap((p) => [hueOf(p.fam), hueOf(p.trim)]).filter(Boolean)).size : on.filter((p) => counts(x, p)).length + (x.t && own.includes(x.t) ? 1 : 0);
    return { have: Math.min(have, x.n), need: x.n, ok: have >= x.n };
  });
}
const progress = (theme, w) => wishState(theme, w).reduce((a, s) => a + s.have, 0);
// how much closer a piece brings the look to the wishes (it can also take away: a new red dress in place of a blue one)
export const helps = (theme, w, id) => progress(theme, put(w, id)) - progress(theme, w);

// ---- the doors. A right answer is a key, and a key opens one more door for the rest of the show, whichever the child likes; at the end
// every door is open for the finishing touches (after a hard round: one more key). nextDoor: the one that glows. The outfits, then what a wish needs, then the rest.
const NEEDS = { wings: 'back', cape: 'back', long: 'hair' }, needs = (theme) => theme.wishes.map((x) => (x.s === 'fabric' ? 'dress' : x.s) || NEEDS[x.t]).filter(Boolean);
export const nextDoor = (theme, open) => [...new Set(['outfit', ...needs(theme).map((s) => SLOT_DOOR[s]), 'hair', 'hats', 'back', 'shoes', 'hand', 'jewels', 'face', 'friend', 'magic'])].find((d) => !open.includes(d)) || null;
// slot by slot, for the littlest (theirs is in runway-sizes.js) and to dress the classmates
export const slotOrder = (theme) => theme.order || [...new Set(['dress', 'hair', ...needs(theme), 'crown', 'back', 'shoes', 'hand', 'friend', 'neck', 'magic', 'ears', 'jacket', 'wrist', 'glasses', 'socks', 'bag', 'belt', 'paint', 'clip', 'eyes'])];
export const slotAt = (theme, turn) => { const o = slotOrder(theme); return o[turn % o.length]; };

// ---- the show
// Five gems at most, and every one has a giver: the crowd's two for the walk, and one from each judge who got to see what they
// wanted (an easy show has two judges: one from the crowd, two from each). (v52: these gems are the only score there is)
export const MOST_GEMS = 5;
export function judge(theme, w, m = '') {
  const { crowd = 2, each = 1 } = theme, rows = wishState(theme, w, m).map((s, i) => { const x = theme.wishes[i]; return { ...s, judge: JUDGES[i], icon: x.icon, want: x.want, say: s.ok ? x.yes : x.next, gems: s.ok ? each : 0, of: each }; });
  return { rows, crowd, gems: crowd + rows.reduce((a, x) => a + x.gems, 0) };
}
// a wish in a word or two, for the list on the wall: "red or pink", "to hold"
const SHORT = { warm: 'warm', sparkle: 'sparkly', flower: 'flowery', wings: 'wings', royal: 'royal', star: 'stars', sea: 'ocean', long: 'long hair', sweet: 'yummy', fire: 'fiery', magic: 'magic', music: 'music', cape: 'a cape', hand: 'to hold', friend: 'a friend', fabric: 'a pattern', neck: 'at your neck' };
export const shortOf = (x) => (x.c ? x.want.replace(/^\d+ things? that are /, '') : x.d ? 'colors' : SHORT[x.t || x.s]);
export const RANKS = [
  { from: 0, name: 'New Student' }, { from: 8, name: 'Style Helper' }, { from: 20, name: 'Stylist' }, { from: 38, name: 'Star Stylist' },
  { from: 62, name: 'Designer' }, { from: 92, name: 'Royal Designer' }, { from: 130, name: 'Runway Star' }, { from: 180, name: 'Runway Legend' },
];
export function rankOf(gems) {
  let i = 0;
  while (RANKS[i + 1] && (gems || 0) >= RANKS[i + 1].from) i++;
  return { i, name: RANKS[i].name, from: RANKS[i].from, next: RANKS[i + 1] || null };
}

// ---- the school week: five shows, and the fifth is a ball (runway-judge.js has what each day does)
export const WEEK = 5;
export const dayOf = (r) => (r?.shows || 0) % WEEK; // today: 0 Monday ... 4 Friday
export const weekOf = (r) => Math.floor((r?.shows || 0) / WEEK);
export const ballOf = (r) => BALLS[weekOf(r) % BALLS.length];
// the ball's clothes are open at a ball, and at every show after the first one
export const ballOpen = (r, theme) => !!theme?.ball || BALLS.some((b) => r?.last?.[b.id]);

// ---- what is saved
export const LOOKS_KEPT = 40;
export function loadRunway(player) {
  const r = (player.runway ||= {});
  r.shows ||= 0; r.gems ||= 0;
  if (!Array.isArray(r.looks)) r.looks = [];
  if (!r.last || typeof r.last !== 'object') r.last = {};
  if (!r.aw || typeof r.aw !== 'object') r.aw = {};
  if (!Array.isArray(r.seen)) r.seen = openSets(player.stars); // the collections already open are not news
  return r;
}
const won = (r, id) => { r.aw[id] = (r.aw[id] || 0) + 1; };
// day: what the show's end gave (runway-judge.js holdShow)
export function saveShow(player, theme, w, now = Date.now(), day = null) {
  const r = loadRunway(player), before = rankOf(r.gems), res = judge(theme, w, r.model);
  r.gems += res.gems;
  r.shows++;
  r.last[theme.id] = now;
  r.looks.push({ t: now, th: theme.id, m: r.model || MODELS[0].id, w: { ...w }, g: res.gems, ...(theme.size ? { z: theme.size } : {}), ...(theme.color ? { c: theme.color } : {}), ...(day?.won?.length ? { a: [...day.won] } : {}) });
  for (const id of day?.won || []) won(r, id);
  if (day?.star) won(r, 'grand');
  if (r.looks.length > LOOKS_KEPT) r.looks.splice(0, r.looks.length - LOOKS_KEPT);
  const rank = rankOf(r.gems);
  return { ...res, rank, rankUp: rank.i > before.i };
}
// won during the show itself, after the save: the poses. (Clubs are joined in the lookbook.)
export function addAward(player, id) {
  const r = loadRunway(player), l = r.looks.at(-1);
  won(r, id);
  if (l && !id.includes('-')) (l.a ||= []).push(id);
}
export function joinClub(player, id) { const r = loadRunway(player); r.club = id; won(r, `club-${id}`); }
// The three shows to pick from: one never played first (the newest collection before the others),
// then the ones played longest ago. On the week's last day: the ball (week: false: there is no school week).
export function themeChoices(player, { rng = Math.random, n = 3, week = true } = {}) {
  if (week && dayOf(player.runway) === WEEK - 1) return [ballOf(player.runway)];
  const last = player.runway?.last || {}, open = THEMES.filter((t) => (player.stars || 0) >= t.stars);
  const never = open.filter((t) => !last[t.id]).sort((a, b) => b.stars - a.stars || rng() - 0.5);
  const played = open.filter((t) => last[t.id]).sort((a, b) => last[a.id] - last[b.id]);
  return [...never, ...played].slice(0, n);
}
// collections opened since they were last shown (they wait as presents under the tree in My World)
export const newCollections = (player) => { const r = player.runway; return r && Array.isArray(r.seen) ? THEMES.filter((t) => t.stars && (player.stars || 0) >= t.stars && !r.seen.includes(t.id)) : []; };
export const nextCollection = (stars) => THEMES.find((t) => (stars || 0) < t.stars) || null;
