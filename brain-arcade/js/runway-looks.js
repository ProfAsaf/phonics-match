// Royal Runway's rules (runway.js plays it, runway-art.js draws it). No DOM here.
// A fairytale fashion school: each round is one show with a theme. The theme's invitation says what
// to wear, in a few sentences to read, and makes three wishes ("4 things that are blue or white",
// "something warm", "2 things that sparkle"). Every right answer earns one new piece, picked from four.
// At the end the child walks the runway and three judges answer the three wishes. A show is worth
// 2 to 5 gems: 2 for walking it and 1 for each wish. What wins gems is reading the invitation and
// choosing to fit it, never luck, and no choice is wrong: a judge who missed something says what
// to try next time. Gems raise the rank; learning (stars) opens new collections, each a theme with its
// own clothes. Every fifth show is a ball (v44): the day's event, its judging and the awards are in runway-judge.js.
//   player.runway = { model, shows, gems, looks: [{ t, th, m, w, g, a: [awards], z, c }], last: { theme: time }, seen: [theme],
//                     aw: { what was won: how many times }, club }
//   (z: walked in an easier version, 'easy' or 'little', and c the color that one asked for: runway-sizes.js)
//   (aw: an award's id, club-<id> a club joined, crown-<id> a crown from a ball, grand: Star of the Ball)

// ---- colors. m: main, l: light, d: dark. word: what the piece's name says.
export const FAM = {
  pink: { word: 'pink', m: '#ff8fb8', l: '#ffd6e5', d: '#dc5a8c' },
  red: { word: 'red', m: '#f04d60', l: '#ffb3ba', d: '#b92e44' },
  orange: { word: 'orange', m: '#ff9d47', l: '#ffd9b0', d: '#d76d1a' },
  yellow: { word: 'yellow', m: '#ffd445', l: '#fff2b8', d: '#dc9f14' },
  green: { word: 'green', m: '#63cf7a', l: '#c6f2cd', d: '#309852' },
  teal: { word: 'teal', m: '#43cfc7', l: '#bdf4ef', d: '#1a9891' },
  blue: { word: 'blue', m: '#5cacf6', l: '#cce7ff', d: '#2d77c8' },
  purple: { word: 'purple', m: '#a97df2', l: '#e1d1ff', d: '#7748c6' },
  white: { word: 'white', m: '#fbfcff', l: '#ffffff', d: '#bccde6' },
  silver: { word: 'silver', m: '#c8d3e2', l: '#f2f6fb', d: '#8796af' },
  night: { word: 'dark blue', m: '#434c8c', l: '#8e98d6', d: '#282e5c' },
  brown: { word: 'brown', m: '#b58050', l: '#e4c29b', d: '#815432' },
  rainbow: { word: 'rainbow', m: '#ff9fc4', l: '#fff3b0', d: '#8a6bd8' },
};
const isBlue = ['blue', 'night', 'teal'], isGreen = ['green', 'teal'], isWhite = ['white', 'silver'];
// does a piece of this color count as one of the colors a theme asks for? (teal is a blue and a
// green, dark blue is a blue, silver goes with white, and a rainbow has them all)
export function famFits(fam, wanted) {
  if (!fam || fam === 'natural') return false;
  if (fam === 'rainbow') return true;
  return wanted.some((c) => c === fam || (c === 'blue' && isBlue.includes(fam)) || (c === 'green' && isGreen.includes(fam)) || (c === 'white' && isWhite.includes(fam)));
}
// the color a child would call it, for counting different colors: dark blue is a blue
export const hueOf = (fam) => (!FAM[fam] ? null : fam === 'night' ? 'blue' : fam);

// ---- where a piece goes, in the order that changes the look most
export const SLOTS = {
  dress: 'Pick a dress!', hair: 'Pick a hairstyle!', crown: 'Pick something for your head!', back: 'Pick wings or a cape!',
  shoes: 'Pick your shoes!', hand: 'Pick something to hold!', fabric: 'Pick a new fabric for your dress!',
  friend: 'Pick a friend to walk with you!', neck: 'Pick something for your neck!', magic: 'Pick some magic!',
};
export const SLOT_IDS = Object.keys(SLOTS);

// ---- the clothes. Each shape comes in the colors listed; tags are what wishes ask for. set: the
// theme whose collection it belongs to (none: there from the start; 'ball': from the first ball on). metal: yellow
// is called gold.
const S = (slot, name, tags, fams, more = {}) => ({ slot, name, tags: tags ? tags.split(' ') : [], fams: fams.split(' '), ...more });
export const SHAPES = {
  // dresses
  gown: S('dress', 'ball gown', 'royal', 'pink blue purple yellow white red teal green'),
  party: S('dress', 'party dress', '', 'pink red blue yellow green purple orange'),
  petal: S('dress', 'petal dress', 'flower', 'pink purple yellow white green red'),
  cozy: S('dress', 'snow coat', 'warm', 'blue white red purple pink'),
  starry: S('dress', 'starry gown', 'star sparkle', 'night purple blue pink'),
  tutu: S('dress', 'tutu', '', 'pink white purple teal yellow red'),
  mermaid: S('dress', 'mermaid gown', 'sea sparkle', 'teal blue purple pink green', { set: 'mermaid' }),
  cupcake: S('dress', 'cupcake dress', 'sweet', 'pink yellow teal purple', { set: 'candy' }),
  flame: S('dress', 'flame gown', 'fire', 'red orange purple green', { set: 'dragon' }),
  robe: S('dress', 'magic robe', 'magic', 'purple green blue red', { set: 'magic' }),
  popstar: S('dress', 'pop star suit', 'music sparkle', 'pink purple silver night', { set: 'pop' }),
  grand: S('dress', 'grand ball gown', 'royal sparkle', 'pink blue purple yellow white red green night', { set: 'ball' }),
  // hair (natural: the model's own color)
  waves: S('hair', 'long waves', 'long', 'natural natural pink blue purple teal red'),
  straight: S('hair', 'long straight hair', 'long', 'natural natural pink purple blue white'),
  pony: S('hair', 'high ponytail', 'long', 'natural natural pink blue orange green'),
  braids: S('hair', 'long braids', 'long', 'natural natural red pink yellow purple'),
  buns: S('hair', 'space buns', '', 'natural pink purple blue teal'),
  puffs: S('hair', 'two puffs', '', 'natural pink purple blue'),
  curls: S('hair', 'big curls', '', 'natural natural red pink yellow'),
  bob: S('hair', 'short bob', '', 'natural pink blue purple white'),
  updo: S('hair', 'royal bun', 'royal', 'natural natural yellow white pink'),
  short: S('hair', 'spiky short hair', '', 'natural blue green red white'),
  ringlets: S('hair', 'ball curls', 'long royal', 'natural natural pink yellow purple red', { set: 'ball' }),
  // on the head
  tiara: S('crown', 'tiara', 'royal sparkle', 'yellow silver pink blue', { metal: true }),
  crown: S('crown', 'royal crown', 'royal', 'yellow silver red purple', { metal: true }),
  wreath: S('crown', 'flower crown', 'flower', 'pink yellow purple white red'),
  ice: S('crown', 'ice crown', 'royal sparkle', 'blue white purple'),
  muffs: S('crown', 'fuzzy earmuffs', 'warm', 'pink blue white purple red'),
  bow: S('crown', 'big bow', '', 'pink red blue purple yellow green'),
  stars: S('crown', 'star headband', 'star', 'yellow silver purple blue', { metal: true }),
  antlers: S('crown', 'flower antlers', 'flower', 'green pink white'),
  shells: S('crown', 'shell crown', 'sea royal', 'pink teal white purple', { set: 'mermaid' }),
  cone: S('crown', 'ice cream hat', 'sweet', 'pink yellow teal white', { set: 'candy' }),
  horns: S('crown', 'dragon horns', 'fire', 'red orange purple green', { set: 'dragon' }),
  wizard: S('crown', 'wizard hat', 'magic star', 'purple green blue night', { set: 'magic' }),
  headset: S('crown', 'headphones', 'music', 'pink purple silver blue', { set: 'pop' }),
  starcrown: S('crown', 'star crown', 'royal star sparkle', 'yellow silver pink blue purple', { set: 'ball', metal: true, grand: true }), // a Star of the Ball's own
  // on the back
  butterfly: S('back', 'butterfly wings', 'wings', 'pink orange purple blue yellow green'),
  fairy: S('back', 'fairy wings', 'wings sparkle', 'pink green teal white purple'),
  angel: S('back', 'feather wings', 'wings', 'white pink blue night'),
  cape: S('back', 'royal cape', 'cape royal', 'red purple blue green pink'),
  furcape: S('back', 'fur cape', 'cape warm', 'white blue silver purple red'),
  starcape: S('back', 'star cape', 'cape star', 'night purple blue red'),
  fins: S('back', 'sea wings', 'wings sea', 'teal blue pink purple', { set: 'mermaid' }),
  sweetpack: S('back', 'candy backpack', 'sweet', 'pink yellow teal red', { set: 'candy' }),
  batwings: S('back', 'dragon wings', 'wings fire', 'red orange purple green', { set: 'dragon' }),
  broom: S('back', 'flying broom', 'magic', 'purple green red', { set: 'magic' }),
  guitar: S('back', 'guitar', 'music', 'red pink purple yellow', { set: 'pop' }),
  train: S('back', 'royal train', 'cape royal', 'red purple blue white pink yellow', { set: 'ball' }),
  // shoes
  flats: S('shoes', 'dancing shoes', '', 'pink white red blue purple yellow'),
  glass: S('shoes', 'glass slippers', 'sparkle royal', 'blue silver pink purple'),
  fuzzy: S('shoes', 'fuzzy boots', 'warm', 'white pink blue brown purple'),
  boots: S('shoes', 'tall boots', '', 'red brown night purple green white'),
  slippers: S('shoes', 'flower slippers', 'flower', 'pink green yellow white purple'),
  kicks: S('shoes', 'star sneakers', 'star', 'yellow purple night blue red'),
  sandals: S('shoes', 'shell sandals', 'sea', 'teal pink blue', { set: 'mermaid' }),
  candyboots: S('shoes', 'candy boots', 'sweet', 'pink yellow red', { set: 'candy' }),
  claws: S('shoes', 'dragon boots', 'fire', 'red orange green', { set: 'dragon' }),
  curly: S('shoes', 'wizard shoes', 'magic', 'purple green blue', { set: 'magic' }),
  disco: S('shoes', 'light-up boots', 'sparkle music', 'pink purple silver', { set: 'pop' }),
  heels: S('shoes', 'ballroom shoes', 'sparkle', 'yellow silver pink red blue purple', { set: 'ball', metal: true }),
  // in the hand
  wand: S('hand', 'star wand', 'star sparkle magic', 'yellow pink blue purple', { metal: true }),
  bouquet: S('hand', 'bouquet', 'flower', 'pink red yellow purple white'),
  fan: S('hand', 'lace fan', 'royal', 'pink red blue white purple green'),
  parasol: S('hand', 'parasol', 'royal', 'pink white red yellow teal purple green'),
  teacup: S('hand', 'teacup', 'warm', 'pink white blue red'),
  lantern: S('hand', 'star lantern', 'star', 'yellow blue purple', { metal: true }),
  cocoa: S('hand', 'hot cocoa', 'warm sweet', 'white red blue'),
  shellwand: S('hand', 'shell wand', 'sea magic', 'teal pink blue', { set: 'mermaid' }),
  lolly: S('hand', 'giant lollipop', 'sweet', 'pink yellow teal rainbow', { set: 'candy' }),
  egg: S('hand', 'dragon egg', 'fire', 'red orange purple green', { set: 'dragon' }),
  book: S('hand', 'spell book', 'magic', 'purple green red blue', { set: 'magic' }),
  mic: S('hand', 'microphone', 'music sparkle', 'pink silver purple yellow', { set: 'pop', metal: true }),
  mask: S('hand', 'party mask', 'royal', 'purple red blue green yellow pink', { set: 'ball', metal: true }),
  // at the neck
  pearls: S('neck', 'pearl necklace', 'royal sea', 'white pink'),
  scarf: S('neck', 'wool scarf', 'warm', 'red blue white green purple pink'),
  locket: S('neck', 'star necklace', 'star sparkle', 'yellow silver blue', { metal: true }),
  jewels: S('neck', 'jewel necklace', 'royal sparkle', 'red blue green purple pink'),
  ribbon: S('neck', 'ribbon bow', '', 'pink red blue purple yellow green'),
  lei: S('neck', 'flower necklace', 'flower', 'pink yellow purple white orange red'),
  shellneck: S('neck', 'shell necklace', 'sea', 'pink teal white', { set: 'mermaid' }),
  candyneck: S('neck', 'candy necklace', 'sweet', 'rainbow pink', { set: 'candy' }),
  amulet: S('neck', 'fire amulet', 'fire sparkle', 'red orange purple', { set: 'dragon' }),
  potion: S('neck', 'potion necklace', 'magic', 'purple green blue', { set: 'magic' }),
  noteneck: S('neck', 'music necklace', 'music', 'pink purple silver yellow', { set: 'pop', metal: true }),
  sash: S('neck', 'royal sash', 'royal', 'red blue purple pink green yellow', { set: 'ball' }),
  // the dress's fabric: a new color and a pattern
  dots: S('fabric', 'polka dots', '', 'pink red blue yellow green purple teal white orange'),
  hearts: S('fabric', 'hearts', '', 'pink red purple white blue'),
  stripes: S('fabric', 'stripes', '', 'pink red blue yellow green purple teal orange'),
  stardust: S('fabric', 'stars', 'star', 'night purple blue pink yellow'),
  blossoms: S('fabric', 'flowers', 'flower', 'pink green white yellow purple red'),
  flakes: S('fabric', 'snowflakes', '', 'blue white purple teal'),
  glitter: S('fabric', 'glitter', 'sparkle', 'pink blue purple silver yellow red white', { metal: true }),
  ripples: S('fabric', 'waves', 'sea', 'teal blue purple', { set: 'mermaid' }),
  sprinkles: S('fabric', 'sprinkles', 'sweet', 'pink white yellow teal', { set: 'candy' }),
  scales: S('fabric', 'dragon scales', 'fire', 'red orange green purple', { set: 'dragon' }),
  moons: S('fabric', 'moons', 'magic star', 'purple green night blue', { set: 'magic' }),
  tunes: S('fabric', 'music notes', 'music', 'pink purple night silver', { set: 'pop' }),
  lace: S('fabric', 'swirly lace', 'royal', 'white pink blue purple red green night', { set: 'ball' }),
  // a friend (e: its picture, an emoji: its colors differ between devices, so a friend never counts as a color)
  monster: S('friend', 'your monster', '', 'natural', { own: true }), // the monster the child is raising
  kitty: S('friend', 'kitty', '', 'natural', { e: '🐈' }),
  bunny: S('friend', 'bunny', '', 'natural', { e: '🐇' }),
  fox: S('friend', 'fox', '', 'natural', { e: '🦊' }),
  owl: S('friend', 'owl', 'magic', 'natural', { e: '🦉' }),
  penguin: S('friend', 'penguin', '', 'natural', { e: '🐧' }),
  bluebug: S('friend', 'butterfly', '', 'natural', { e: '🦋' }),
  frog: S('friend', 'frog prince', 'royal', 'natural', { e: '🐸' }),
  hedgehog: S('friend', 'hedgehog', '', 'natural', { e: '🦔' }),
  swan: S('friend', 'swan', 'royal', 'natural', { e: '🦢' }),
  ladybug: S('friend', 'ladybug', '', 'natural', { e: '🐞' }),
  unicorn: S('friend', 'unicorn', 'magic', 'natural', { e: '🦄' }),
  turtle: S('friend', 'sea turtle', 'sea', 'natural', { e: '🐢', set: 'mermaid' }),
  octopus: S('friend', 'octopus', 'sea', 'natural', { e: '🐙', set: 'mermaid' }),
  bee: S('friend', 'honey bee', '', 'natural', { e: '🐝', set: 'candy' }),
  dragon: S('friend', 'baby dragon', 'fire', 'natural', { e: '🐲', set: 'dragon' }),
  bat: S('friend', 'little bat', 'magic', 'natural', { e: '🦇', set: 'magic' }),
  parrot: S('friend', 'singing parrot', 'music', 'natural', { e: '🦜', set: 'pop' }),
  dove: S('friend', 'white dove', '', 'natural', { e: '🕊️', set: 'ball' }),
  // magic in the air
  snowfall: S('magic', 'falling snow', '', 'white blue'),
  sparkles: S('magic', 'sparkles', 'sparkle', 'yellow pink blue white', { metal: true }),
  petals: S('magic', 'flower petals', 'flower', 'pink red white yellow'),
  lovehearts: S('magic', 'floating hearts', '', 'pink red purple'),
  shooting: S('magic', 'shooting stars', 'star sparkle', 'yellow blue purple'),
  fireflies: S('magic', 'fireflies', 'sparkle', 'yellow green'),
  bubbles: S('magic', 'bubbles', 'sea', 'teal blue pink', { set: 'mermaid' }),
  candyrain: S('magic', 'candy rain', 'sweet', 'rainbow pink', { set: 'candy' }),
  embers: S('magic', 'dragon fire', 'fire', 'orange red', { set: 'dragon' }),
  swirls: S('magic', 'magic swirls', 'magic sparkle', 'purple green blue', { set: 'magic' }),
  melody: S('magic', 'music notes', 'music', 'pink purple blue', { set: 'pop' }),
  confetti: S('magic', 'confetti', '', 'rainbow pink yellow blue', { set: 'ball' }),
};

// ---- the shows. wishes: c + n: n things in these colors; t + n: n things of this kind; s: something
// in this slot; d + n: n different colors. want: the wish in words. yes / next: what its judge says.
// stars: when learning opens it.
export const THEMES = [
  { id: 'winter', icon: '❄️', name: "The Snow Queen's Ball", stars: 0,
    brief: 'The Snow Queen is having a ball in her ice palace! Wear blue or white, like snow. It is cold there, so bring something warm. And make it sparkle, like ice in the sun!',
    wishes: [
      { c: ['blue', 'white'], n: 4, icon: '💙', want: '4 things that are blue or white', yes: 'Blue and white! You look like fresh snow.', next: 'Next time, wear more blue and white, like snow.' },
      { t: 'warm', n: 1, icon: '🧣', want: 'something warm', yes: 'You look so warm and cozy!', next: 'Brr! Next time, bring something warm, like a scarf.' },
      { t: 'sparkle', n: 2, icon: '✨', want: '2 things that sparkle', yes: 'You sparkle like ice in the sun!', next: 'Next time, add more sparkle, like ice in the sun.' },
    ] },
  { id: 'forest', icon: '🍃', name: 'The Forest Fairy Picnic', stars: 0,
    brief: 'The forest fairies are having a picnic! Wear green or pink, like leaves and flowers. Fairies love flowers, so wear two flowery things. And you will need wings to fly in!',
    wishes: [
      { c: ['green', 'pink'], n: 4, icon: '💚', want: '4 things that are green or pink', yes: 'Green and pink! You match the whole forest.', next: 'Next time, wear more green and pink, like the forest.' },
      { t: 'flower', n: 2, icon: '🌸', want: '2 flowery things', yes: 'Flowers everywhere! The bees will love you.', next: 'Next time, wear more flowers for the fairies.' },
      { t: 'wings', n: 1, icon: '🪽', want: 'wings', yes: 'Your wings are lovely! You flew right in.', next: 'Next time, wear wings, so you can fly in.' },
    ] },
  { id: 'tea', icon: '🌹', name: 'The Rose Garden Tea Party', stars: 0,
    brief: 'The Queen of Roses invites you to tea in her garden. Wear red or pink, like her roses. Bring something pretty to hold. And look like royalty: wear two royal things, like a crown!',
    wishes: [
      { c: ['red', 'pink'], n: 4, icon: '❤️', want: '4 things that are red or pink', yes: 'Red and pink! You look like a rose.', next: 'Next time, wear more red and pink, like a rose.' },
      { s: 'hand', n: 1, icon: '🤲', want: 'something to hold', yes: 'What a pretty thing to hold!', next: 'Next time, bring something to hold.' },
      { t: 'royal', n: 2, icon: '👑', want: '2 royal things', yes: 'So royal! I almost bowed to you.', next: 'Next time, look more royal, like a queen.' },
    ] },
  { id: 'stars', icon: '🌙', name: 'The Starlight Dance', stars: 0,
    brief: 'Tonight the stars come down to dance! Wear purple or dark blue, like the night sky. Put on two things with stars. And bring a little friend, so you will not dance alone.',
    wishes: [
      { c: ['purple', 'blue'], n: 4, icon: '💜', want: '4 things that are purple or blue', yes: 'Purple and blue! You look like the night sky.', next: 'Next time, wear more purple and blue, like the night sky.' },
      { t: 'star', n: 2, icon: '⭐', want: '2 things with stars', yes: 'Your stars shine as bright as the real ones!', next: 'Next time, wear more stars.' },
      { s: 'friend', n: 1, icon: '🐾', want: 'a little friend', yes: 'Your friend is a great dancer!', next: 'Next time, bring a friend to dance with.' },
    ] },
  { id: 'mermaid', icon: '🐚', name: 'The Mermaid Lagoon', stars: 60,
    brief: 'The mermaids are singing in the lagoon! Wear teal or blue, like the sea. Put on two things from the ocean, like shells or pearls. And let your hair be long, so it can float in the waves.',
    wishes: [
      { c: ['teal', 'blue'], n: 4, icon: '🌊', want: '4 things that are teal or blue', yes: 'Teal and blue! You look like the sea.', next: 'Next time, wear more teal and blue, like the sea.' },
      { t: 'sea', n: 2, icon: '🐚', want: '2 things from the ocean', yes: 'What pretty treasures from the ocean!', next: 'Next time, wear more things from the ocean, like shells.' },
      { t: 'long', n: 1, icon: '🧜', want: 'long hair', yes: 'Your long hair floats just like a wave!', next: 'Next time, pick long hair that floats in the waves.' },
    ] },
  { id: 'candy', icon: '🍭', name: 'The Candy Kingdom Party', stars: 120,
    brief: 'The Candy King is giving a party! Wear pink or yellow, like sweet treats. Put on two things that look good enough to eat. And pick a fabric with a fun pattern for your dress.',
    wishes: [
      { c: ['pink', 'yellow'], n: 4, icon: '💛', want: '4 things that are pink or yellow', yes: 'Pink and yellow! You look like a sweet treat.', next: 'Next time, wear more pink and yellow, like sweet treats.' },
      { t: 'sweet', n: 2, icon: '🍬', want: '2 things that look good to eat', yes: 'Yum! You look good enough to eat.', next: 'Next time, wear more sweet things, like candy.' },
      { s: 'fabric', n: 1, icon: '🎨', want: 'a fun pattern on your dress', yes: 'I love the pattern on your dress!', next: 'Next time, pick a fun pattern for your dress.' },
    ] },
  { id: 'dragon', icon: '🐉', name: 'The Dragon Court', stars: 200,
    brief: 'The dragons want to meet you! Wear red or orange, like fire. Put on two fiery things, so they know you are brave. And dragons only talk to people with wings, so wear some!',
    wishes: [
      { c: ['red', 'orange'], n: 4, icon: '🧡', want: '4 things that are red or orange', yes: 'Red and orange! You glow like a fire.', next: 'Next time, wear more red and orange, like fire.' },
      { t: 'fire', n: 2, icon: '🔥', want: '2 fiery things', yes: 'So fiery! The dragons are your friends now.', next: 'Next time, wear more fiery things for the dragons.' },
      { t: 'wings', n: 1, icon: '🪽', want: 'wings', yes: 'Those wings could carry you to the clouds!', next: 'Next time, wear wings to talk to the dragons.' },
    ] },
  { id: 'magic', icon: '🪄', name: 'First Day at Magic School', stars: 320,
    brief: 'It is your first day at magic school! Wear purple or green, the school colors. Put on two magic things for class. And bring an animal friend, because every student has one.',
    wishes: [
      { c: ['purple', 'green'], n: 4, icon: '🔮', want: '4 things that are purple or green', yes: 'Purple and green! You wear our school colors well.', next: 'Next time, wear more purple and green, our school colors.' },
      { t: 'magic', n: 2, icon: '🪄', want: '2 magic things', yes: 'So much magic! You are ready for class.', next: 'Next time, bring more magic things to class.' },
      { s: 'friend', n: 1, icon: '🐾', want: 'an animal friend', yes: 'Your friend can sit with you in class!', next: 'Next time, bring an animal friend to school.' },
    ] },
  { id: 'pop', icon: '🎤', name: 'The Pop Star Show', stars: 460,
    brief: 'The whole kingdom came to hear you sing! Wear pink or purple, so you glow on stage. Put on two musical things. And wear two things that sparkle in the lights!',
    wishes: [
      { c: ['pink', 'purple'], n: 4, icon: '💗', want: '4 things that are pink or purple', yes: 'Pink and purple! You glow on the stage.', next: 'Next time, wear more pink and purple, to glow on stage.' },
      { t: 'music', n: 2, icon: '🎵', want: '2 musical things', yes: 'You look ready to sing your best song!', next: 'Next time, bring more musical things.' },
      { t: 'sparkle', n: 2, icon: '✨', want: '2 things that sparkle', yes: 'You sparkle in the stage lights!', next: 'Next time, wear more things that sparkle.' },
    ] },
];
// The balls, one at the end of each school week, in turn.
export const BALLS = [
  { id: 'gold', icon: '🌟', name: 'The Golden Ball', stars: 0, ball: true,
    brief: 'Tonight the whole school dances at the Golden Ball! Wear yellow or white, like the golden lights. Look like royalty: wear two royal things. And wear two things that sparkle, so you shine on the dance floor!',
    wishes: [
      { c: ['yellow', 'white'], n: 4, icon: '💛', want: '4 things that are yellow or white', yes: 'Yellow and white! You glow like the golden lights.', next: 'Next time, wear more yellow and white, like the lights.' },
      { t: 'royal', n: 2, icon: '👑', want: '2 royal things', yes: 'You look like you live in this castle!', next: 'Next time, wear more royal things to the ball.' },
      { t: 'sparkle', n: 2, icon: '✨', want: '2 things that sparkle', yes: 'You shine on the dance floor!', next: 'Next time, wear more sparkle on the dance floor.' },
    ] },
  { id: 'moon', icon: '🌕', name: 'The Moonlight Ball', stars: 0, ball: true,
    brief: 'The moon is full, and tonight is the ball! Wear blue or purple, like the night. Bring a cape that swirls when you dance. And wear two things that sparkle, like moonlight on a lake!',
    wishes: [
      { c: ['blue', 'purple'], n: 4, icon: '💙', want: '4 things that are blue or purple', yes: 'Blue and purple! The moon picked you to dance.', next: 'Next time, wear more blue and purple, like the night.' },
      { t: 'cape', n: 1, icon: '🌀', want: 'a cape that swirls', yes: 'Look at that cape swirl!', next: 'Next time, bring a cape that swirls when you dance.' },
      { t: 'sparkle', n: 2, icon: '✨', want: '2 things that sparkle', yes: 'You sparkle like moonlight on a lake!', next: 'Next time, wear more sparkle, like moonlight.' },
    ] },
  { id: 'rose', icon: '🌹', name: 'The Rose Ball', stars: 0, ball: true,
    brief: 'The ballroom is full of roses tonight! Wear red or pink, like the petals. Wear two flowery things, so you match the room. And put something pretty at your neck for the dance!',
    wishes: [
      { c: ['red', 'pink'], n: 4, icon: '❤️', want: '4 things that are red or pink', yes: 'Red and pink! You are the best rose in the room.', next: 'Next time, wear more red and pink, like rose petals.' },
      { t: 'flower', n: 2, icon: '🌸', want: '2 flowery things', yes: 'Your flowers match the whole ballroom!', next: 'Next time, wear more flowers to the ball.' },
      { s: 'neck', n: 1, icon: '📿', want: 'something pretty at your neck', yes: 'That looks so pretty at your neck!', next: 'Next time, wear something pretty at your neck.' },
    ] },
  { id: 'rainbow', icon: '🌈', name: 'The Rainbow Ball', stars: 0, ball: true,
    brief: 'Tonight every color comes to the ball! Wear four different colors, like a rainbow. Bring a friend to dance with. And put some magic in the air, so the whole room glows!',
    wishes: [
      { d: true, n: 4, icon: '🌈', want: '4 different colors', yes: 'So many colors! You are a dancing rainbow.', next: 'Next time, wear more different colors, like a rainbow.' },
      { s: 'friend', n: 1, icon: '🐾', want: 'a friend to dance with', yes: 'Your friend knows all the best dances!', next: 'Next time, bring a friend to dance with.' },
      { s: 'magic', n: 1, icon: '🪄', want: 'magic in the air', yes: 'Your magic makes the whole room glow!', next: 'Next time, put some magic in the air.' },
    ] },
];
export const themeOf = (id) => THEMES.find((t) => t.id === id) || BALLS.find((t) => t.id === id) || THEMES[0];
export const JUDGES = ['🦉', '🐸', '🐲']; // the school's teachers: one for each wish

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

// ---- pieces: "gown.blue" is the ball gown in blue
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const known = new Map();
export function pieceOf(id) {
  if (!known.has(id)) known.set(id, makePiece(id));
  return known.get(id);
}
function makePiece(id) {
  const [shape, fam] = String(id || '').split('.');
  const s = SHAPES[shape];
  if (!s) return null;
  const word = fam === 'yellow' && s.metal ? 'gold' : FAM[fam]?.word;
  const plain = s.name.replace(/^(long|short) /, ''); // "Blue waves", not "Blue long waves"
  return { id, shape, fam, slot: s.slot, tags: s.tags, set: s.set || null, e: s.e, own: !!s.own, name: fam === 'natural' ? cap(s.name) : cap(`${word} ${s.slot === 'hair' ? plain : s.name}`) };
}
// what the dress looks like with its fabric: the fabric's color, and both kinds
export const worn = (w) => Object.entries(w).filter(([slot]) => slot !== 'fabric').map(([slot, id]) => {
  const p = pieceOf(id);
  if (!p) return null;
  const fab = slot === 'dress' ? pieceOf(w.fabric) : null;
  return fab ? { ...p, fam: fab.fam, tags: [...new Set([...p.tags, ...fab.tags])] } : p;
}).filter(Boolean);

// How far a look is toward each of a theme's wishes: [{ have, need, ok }]
export function wishState(theme, w) {
  const on = worn(w);
  return theme.wishes.map((x) => {
    const have = x.c ? on.filter((p) => famFits(p.fam, x.c)).length : x.t ? on.filter((p) => p.tags.includes(x.t)).length : x.d ? new Set(on.map((p) => hueOf(p.fam)).filter(Boolean)).size : w[x.s] ? 1 : 0;
    return { have: Math.min(have, x.n), need: x.n, ok: have >= x.n };
  });
}
const progress = (theme, w) => wishState(theme, w).reduce((a, s) => a + s.have, 0);
// how much closer a piece brings the look to the wishes (it can also take away: a new red dress in place of a blue one)
export const helps = (theme, w, id) => progress(theme, { ...w, [pieceOf(id).slot]: id }) - progress(theme, w);

// ---- whose turn it is on the rail: the dress and the hair, then the slots a wish needs (so that even a
// short round can grant them all), then the rest; later turns go back to the slots that can still help.
const NEEDS = { wings: 'back', cape: 'back', long: 'hair' };
export function slotOrder(theme) {
  if (theme.order) return theme.order; // (the littlest children's shows have their own)
  const must = theme.wishes.map((x) => x.s || NEEDS[x.t]).filter(Boolean);
  return [...new Set(['dress', 'hair', ...must, 'crown', 'back', 'shoes', 'hand', 'fabric', 'friend', 'neck', 'magic'])];
}
export const slotAt = (theme, turn) => { const o = slotOrder(theme); return o[turn % o.length]; };

// ---- the four pieces to pick from (three in the easy version). One helps most with what is still missing, one more is in
// the theme's colors (of four), and the others look just as good but bring the wishes no closer (when there are
// such pieces): so it is the invitation that tells which, and guessing does not do as well.
export const shuffled = (a, rng) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const openSets = (stars) => THEMES.filter((t) => (stars || 0) >= t.stars).map((t) => t.id);
// ball: the ball's clothes are open (ballOpen); grand: the child was a Star of the Ball
export function piecesFor(slot, { stars = 0, monster = false, ball = false, grand = false } = {}) {
  const open = [...openSets(stars), ...(ball ? ['ball'] : [])], out = [];
  for (const [shape, s] of Object.entries(SHAPES)) {
    if (s.slot !== slot || (s.set && !open.includes(s.set)) || (s.own && !monster) || (s.grand && !grand)) continue;
    for (const fam of new Set(s.fams)) out.push(`${shape}.${fam}`);
  }
  return out;
}
export const OWN = 'monster.natural';
export function offers(theme, w, slot, { stars = 0, monster = false, ball = false, grand = false, rng = Math.random, n = 4 } = {}) {
  const pool = shuffled(piecesFor(slot, { stars, monster, ball, grand }).filter((id) => id !== w[slot]), rng);
  if (theme.ball) pool.sort((a, b) => (pieceOf(b).set === 'ball') - (pieceOf(a).set === 'ball')); // at a ball, its own clothes come out first
  const shapeOf = (id) => id.split('.')[0], famOf = (id) => id.split('.')[1];
  const picked = [];
  const take = (id) => { if (id && !picked.includes(id)) picked.push(id); };
  const fresh = (list) => list.find((id) => !picked.some((p) => shapeOf(p) === shapeOf(id))) || list.find((id) => !picked.includes(id));
  const now = progress(theme, w), gain = new Map(pool.map((id) => [id, progress(theme, { ...w, [slot]: id }) - now]));
  const best = Math.max(...gain.values());
  if (best > 0) take(pool.find((id) => gain.get(id) === best));
  if (monster && slot === 'friend' && w.friend !== OWN) take(OWN); // the child's own monster always asks to come
  const colors = theme.wishes.find((x) => x.c)?.c || [];
  if (grand && slot === 'crown' && !picked.some((id) => shapeOf(id) === 'starcrown') && !/^starcrown/.test(w.crown || '')) { // and so does a Star's own crown
    const own = pool.filter((id) => shapeOf(id) === 'starcrown');
    take(own.find((id) => famFits(famOf(id), colors)) || own[0]);
  }
  if (n > 3) take(fresh(pool.filter((id) => famFits(famOf(id), colors))));
  // the rest: no closer to the wishes, other shapes first, and colors not on the rail yet
  while (picked.length < Math.min(n, pool.length)) {
    const fams = picked.map(famOf), left = pool.filter((id) => !picked.includes(id)), plain = left.filter((id) => gain.get(id) <= 0);
    const other = (list) => fresh(list.filter((id) => !fams.includes(famOf(id))));
    take(other(plain) || fresh(plain) || other(left) || fresh(left));
  }
  return shuffled(picked, rng);
}

// ---- the show
export const SHOW_GEMS = 2;
export function judge(theme, w) {
  const state = wishState(theme, w), rows = state.map((s, i) => ({ ok: s.ok, judge: JUDGES[i], say: s.ok ? theme.wishes[i].yes : theme.wishes[i].next }));
  if (theme.both) { const ok = state.every((s) => s.ok); rows.push({ ok, judge: JUDGES[2], say: ok ? theme.both.yes : theme.both.next }); } // (an easy show has two wishes: the third judge wants them both)
  return { rows, gems: SHOW_GEMS + rows.filter((x) => x.ok).length };
}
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
// day: what the day's event gave (runway-judge.js holdDay)
export function saveShow(player, theme, w, now = Date.now(), day = null) {
  const r = loadRunway(player), before = rankOf(r.gems), res = judge(theme, w);
  r.gems += res.gems;
  r.shows++;
  r.last[theme.id] = now;
  r.looks.push({ t: now, th: theme.id, m: r.model || MODELS[0].id, w: { ...w }, g: res.gems, ...(theme.size ? { z: theme.size } : {}), ...(theme.color ? { c: theme.color } : {}), ...(day?.won?.length ? { a: [...day.won] } : {}) });
  for (const id of day?.won || []) won(r, id);
  if (day?.crown) won(r, `crown-${day.crown}`);
  if (day?.star) won(r, 'grand');
  if (r.looks.length > LOOKS_KEPT) r.looks.splice(0, r.looks.length - LOOKS_KEPT);
  const rank = rankOf(r.gems);
  return { ...res, rank, rankUp: rank.i > before.i };
}
// won during the show itself, after the save: the poses, a club she joins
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
