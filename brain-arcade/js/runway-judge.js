// Royal Runway's judging (v44): who shines at what. No DOM, no network: everything is counted from what
// each look really has on, so it works offline and never says a thing that isn't so (the pieces that
// were counted are shown with every award).
//   factsOf(w)     what a look has: its pieces with their kinds, moods and colors
//   AWARDS         40 ways to shine, four for each of the ten CLUBS
//   MATES          the classmates (the models the child didn't pick), each with a taste of their own
//   askOf, sumOf   the judges' math, which the child does herself (v45): who wins by the numbers, and her totals
//   holdDay(...)   the day's event. Five shows are a school week, and each day judges in its own way:
//     Mon awards   six or seven awards among four students
//     Tue match    one classmate, up to five rounds; the last is the invitation, so reading decides it
//     Wed clubs    each club picks the student who fits it best, and the child picks a club
//     Thu scores   three judges hold up numbers, and the week's own looks are set side by side
//     Fri ball     everyone, a crown each, and the Star of the Ball
//   (v46: the easy version's days are about half as long, LONG, and the littlest have a small event of their own instead of
//   a school week, holdLittle; runway-sizes.js)
// The child always leads in some of it and classmates in the rest: the classmates are dressed after her
// look is done, again and again until that is so (a look can't be beaten at everything: there are
// too many ways to count). After a hard round with next to nothing to wear, what counts is that she walked
// anyway (grit). What takes reading stays earned: the wishes, the match, the Star.
import { CLOTHES, COLORS, MODELS, PATTERNS, SHAPES, WEEK, change, counts, natural, pieceOf, famFits, hueOf, worn, wishState, slotOrder, piecesFor, judge, shuffled, dayOf, ballOpen } from './runway-looks.js';
import { AISLES } from './runway-catalog.js';
import { BOXES } from './runway-boxes.js';
import { HEARTS, plain as inPlain, plainShapes, walkedTheme } from './runway-sizes.js';
import { seeded } from './rng.js';

// What a piece feels like, on top of its kinds (both are in runway-catalog.js; for the first collection they are the words that people
// who saw only the pictures gave each piece).
export const MOODS = ['cute', 'cool', 'silly', 'brave', 'dreamy'];

// ---- colors as a child names them (dark blue is a blue; gold is counted with yellow)
const WARM = ['red', 'orange', 'yellow'], COOL = ['blue', 'teal', 'green'];
const OPPOSITES = [['red', 'green'], ['blue', 'orange'], ['purple', 'yellow']];
const KINDS = ['sparkle', 'warm', 'flower', 'royal', 'star', 'sea', 'sweet', 'fire', 'magic', 'music'];
const KIND_NAME = { sparkle: 'sparkles', warm: 'cozy things', flower: 'flowers', royal: 'royal things', star: 'stars', sea: 'ocean things', sweet: 'candy', fire: 'fire', magic: 'magic', music: 'music', food: 'food' };

export function factsOf(w) {
  const on = worn(w).map((p) => ({ ...p, hue: hueOf(p.fam) }));
  return { w, on, shapes: on.map((p) => p.shape), count: on.length };
}
// Since the closet opened (v48) one look has six things on and another twenty. What it takes to be flowery grows with that: twice
// the flowers for a look with eighteen things.
const sizeOf = (f) => Math.min(2, Math.max(1, f.count / 9));

// ---- ways to count. Each gives { n, with: [the slots counted] }, and what its words need (ok: false: it can't win).
const those = (f, test) => { const l = f.on.filter(test); return { n: l.length, with: l.map((p) => p.slot) }; };
const kind = (t) => (f) => those(f, (p) => p.tags.includes(t));
const mood = (m) => (f) => those(f, (p) => p.moods.includes(m));
const hues = (list) => (f) => those(f, (p) => list.includes(p.hue));
// (a look is as sunny or as fresh as its dress: in the blind votes the ones with the dress in those colors won)
const MAIN = ['dress', 'top', 'bottom'], mainOf = (f) => MAIN.map((s) => f.on.find((p) => p.slot === s)).find(Boolean);
const dressIn = (list) => (f) => ({ ...hues(list)(f), ok: f.on.some((p) => MAIN.includes(p.slot) && list.includes(p.hue)) });
const top = (list) => list.reduce((a, b) => (b.n > a.n ? b : a), { n: 0, with: [] });
// (the color most things have; ok: a look in one color, where most of what has a color has that one, natural hair and
// friends aside. The number is the true one either way, since the child goes by it, but only such a look can win)
const oneColor = (f) => { const r = top([...new Set(f.on.map((p) => p.hue))].filter((h) => h && h !== 'rainbow').map((h) => ({ ...those(f, (p) => p.hue === h), hue: h }))); return { ...r, ok: r.n >= 0.6 * f.on.filter((p) => p.hue).length }; };
const allColors = (f) => { const seen = new Map(); for (const p of f.on) for (const h of [p.hue, hueOf(p.trim)]) if (h && !seen.has(h)) seen.set(h, p.slot); return { n: seen.size, with: [...new Set(seen.values())] }; }; // (second colors too, as a wish for colors counts them)
const opposite = (f) => top(OPPOSITES.map(([a, b]) => ({ ...those(f, (p) => p.hue === a || p.hue === b), pair: [a, b], ok: f.on.some((p) => p.hue === a) && f.on.some((p) => p.hue === b) })).filter((x) => x.ok));
// a little friend has a color of its own (these look the same on every device), and what is from where it lives goes with
// it, too (a frog with green things and with flowers, a penguin with a scarf)
const COAT = Object.fromEntries(Object.entries({
  yellow: 'bee pal-giraffe pal-chick pal-petstar pal-petflower pal-lion', green: 'frog turtle dragon pal-crocodile pal-trex pal-longneck pal-caterpillar pal-snake pal-lizard pal-cactus', orange: 'fox pal-tiger pal-orangutan pal-pumpkin',
  red: 'ladybug pal-crab pal-lobster pal-petmushroom', white: 'swan dove pal-snowman pal-ghost pal-sheep pal-petcloud', pink: 'pal-pig pal-flamingo', blue: 'pal-whale pal-dolphin', brown: 'pal-bear pal-monkey pal-deer pal-teddy pal-horse pal-dog',
}).flatMap(([c, l]) => l.split(' ').map((s) => [s, c])));
const GARDEN = ['bunny', 'bee', ...AISLES.forest.filter((s) => !['owl', 'swan'].includes(s))];
const LIVES = { penguin: 'warm', 'pal-snowman': 'warm', owl: 'star', bat: 'star', ...Object.fromEntries(GARDEN.map((k) => [k, 'flower'])) };
// (under a skirt down to the floor nobody sees the shoes: measured from the pictures)
const FLOOR = new Set(Object.keys(SHAPES).filter((s) => ['dress', 'bottom'].includes(SHAPES[s].slot) && SHAPES[s].aisle !== 'pants' && s !== 'popstar' && !s.startsWith('su-') && ((b) => +b[1] + +b[3] >= 300)((BOXES[s] || '0 0 0 0').split(' '))));
const seenShoes = (p, f) => !f.shapes.some((s) => FLOOR.has(s));
// one piece that ties the look together: how many of the others share its color or its kind
const tiesOf = (p, f, it = SHAPES[p.shape].name) => {
  const kinds = [...p.tags.filter((t) => KINDS.includes(t)), LIVES[p.shape]].filter(Boolean), hue = p.hue || COAT[p.shape];
  const l = f.on.filter((q) => q !== p && ((hue && q.hue === hue) || q.tags.some((t) => kinds.includes(t))));
  return { n: l.length, with: [p.slot, ...l.map((q) => q.slot)], lead: p.slot, it: p.own ? 'monster' : it };
};
const ties = (slot, ok = () => true) => (f) => { const p = f.on.find((x) => x.slot === slot); return p && ok(p, f) ? tiesOf(p, f) : { n: 0, with: [] }; };
// (the first clothes with a pattern on them)
const patterned = (f) => { const p = CLOTHES.map((s) => f.on.find((x) => x.slot === s && PATTERNS[x.pattern])).find(Boolean); return p ? tiesOf(p, f, PATTERNS[p.pattern].name) : { n: 0, with: [] }; };
// how many ideas are in one look, with a thing to show for each (a thing's first kind is its own idea)
const ideas = (f) => { const seen = new Map(); for (const p of f.on) { const k = p.tags.find((t) => KIND_NAME[t]); if (k && !seen.has(k)) seen.set(k, p.slot); } return { n: seen.size, with: [...seen.values()], kinds: [...seen.keys()] }; };
const wishesOf = (f, theme) => ({ n: theme ? wishState(theme, f.w).filter((s) => s.ok).length : 0, of: theme?.wishes.length || 3, with: [] });
const everything = (f) => ({ n: f.count, with: f.on.map((p) => p.slot) });
const slotOf = (f, shape) => f.on.find((p) => p.shape === shape)?.slot;

// ---- the 40 awards. min: what it takes to be given; par: a count worth a prize (it weighs one award
// against another); g: awards of one group aren't given together. what: what was counted, in words; yes: said
// to the child who won it; how: how to win it (the awards wall, runway-book.js).
const s1 = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const colorWord = (r) => (r.hue === 'yellow' && r.gold ? (r.gold === r.n ? 'gold' : 'yellow and gold') : r.hue);
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const listed = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : `${l[0]}`); // "a, b and c"
const goes = (r) => `The ${r.it} ${isMany(r.it) ? 'go' : 'goes'} with ${s1(r.n, 'other thing', 'other things')}`;
// (from here on min and par are for a look of nine things or fewer; sizeOf)
const A = (club, id, icon, name, g, min, par, get, what, yes, how) => ({ club, id, icon, name, g, min, par, get, what, yes, how });
export const AWARDS = [
  A('art', 'match', '🎯', 'Perfect Match', 'color', 3, 5, (f) => { const r = oneColor(f); return { ...r, gold: r.with.filter((s) => { const p = f.on.find((x) => x.slot === s); return p.fam === 'gold' || (SHAPES[p.shape].metal && p.fam === 'yellow'); }).length }; }, (r) => `${r.n} ${colorWord(r)} things`, 'You match from head to toe!', 'Wear nearly everything in one color.'),
  A('art', 'colors', '🌈', 'Most Colorful', 'color', 4, 5, allColors, (r) => `${r.n} different colors`, 'You wear colors like a rainbow!', 'Wear as many different colors as you can.'),
  A('art', 'pop', '💥', 'Color Pop', 'color', 4, 5, opposite, (r) => `${cap(r.pair[0])} and ${r.pair[1]} are opposites, so they pop`, 'Your colors jump right out!', 'Mix opposite colors: red and green, blue and orange, or purple and yellow.'),
  A('art', 'fabric', '🧵', 'Best Pattern', 'slot', 3, 4, patterned, goes, 'Your pattern ties it all together!', 'Wear a pattern that matches the rest of your look.'),
  A('garden', 'flower', '🌸', 'Flower Power', 'kind', 2, 3, kind('flower'), (r) => s1(r.n, 'flowery thing', 'flowery things'), 'You are a walking garden!', 'Wear lots of flowers.'),
  A('garden', 'friend', '🐾', 'Best Buddy', 'slot', 2, 4, ties('friend'), goes, 'Your friend fits right in!', 'Bring a friend that matches your look.'),
  A('garden', 'sunny', '☀️', 'Sunniest Colors', 'color', 3, 5, dressIn(WARM), (r) => `${r.n} red, orange or yellow things`, 'You glow like a sunset!', 'Wear red, orange or yellow clothes, and more in those colors.'),
  A('garden', 'hand', '🤲', 'Best Thing to Hold', 'slot', 3, 4, ties('hand'), goes, 'You held that just right!', 'Hold something that matches your look.'),
  A('baking', 'sweet', '🍬', 'Sweetest', 'kind', 2, 3, kind('sweet'), (r) => s1(r.n, 'sweet thing', 'sweet things'), 'You look like dessert!', 'Wear candy and other sweet things.'),
  A('baking', 'cozy', '🧣', 'Coziest', 'kind', 2, 3, kind('warm'), (r) => s1(r.n, 'warm thing', 'warm things'), 'I feel warm just looking at you!', 'Wear warm things, like a scarf and fuzzy boots.'),
  A('baking', 'cute', '🥰', 'Cutest', 'mood', 3, 4, mood('cute'), (r) => s1(r.n, 'cute thing', 'cute things'), 'Everyone said aww!', 'Wear cute things, like bows and hearts.'),
  A('baking', 'simple', '🤍', 'Simple and Sweet', 'less', 0, 1, everything, (r) => (r.n ? `only ${s1(r.n, 'thing', 'things')} to wear` : 'one plain dress'), 'Sometimes less is more!', 'Look lovely in only a few things.'),
  A('band', 'music', '🎵', 'Loudest Look', 'kind', 2, 3, kind('music'), (r) => s1(r.n, 'musical thing', 'musical things'), 'I can almost hear a song!', 'Wear musical things from the Pop Star Show.'),
  A('band', 'cool', '😎', 'Coolest', 'mood', 3, 4, mood('cool'), (r) => s1(r.n, 'cool thing', 'cool things'), 'Too cool for school!', 'Wear cool things, like tall boots and stripes.'),
  A('band', 'shoes', '👟', 'Best Shoes', 'slot', 3, 4, ties('shoes', seenShoes), goes, 'Those shoes were made for the runway!', 'Pick shoes that match, and clothes that let them show.'),
  A('band', 'full', '💯', 'Head to Toe', 'more', 12, 16, everything, (r) => `${r.n} things, head to toe`, 'You thought of everything!', 'Wear something from every door.'),
  A('star', 'star', '⭐', 'Starriest', 'kind', 2, 3, kind('star'), (r) => s1(r.n, 'thing with stars', 'things with stars'), 'You shine like the night sky!', 'Wear lots of stars.'),
  A('star', 'magic', '🪄', 'Most Magical', 'kind', 2, 3, kind('magic'), (r) => s1(r.n, 'magic thing', 'magic things'), 'You must know real spells!', 'Wear magic things, like a wand.'),
  A('star', 'dreamy', '💭', 'Dreamiest', 'mood', 2, 3, mood('dreamy'), (r) => s1(r.n, 'dreamy thing', 'dreamy things'), 'You look like a lovely dream!', 'Wear dreamy things, like fairy wings and long waves.'),
  A('star', 'neck', '📿', 'Finishing Touch', 'slot', 3, 4, ties('neck'), goes, 'That was the perfect last touch!', 'Wear something at your neck that matches your look.'),
  A('court', 'royal', '👑', 'Most Royal', 'kind', 2, 4, kind('royal'), (r) => s1(r.n, 'royal thing', 'royal things'), 'You could rule a castle!', 'Wear royal things, like a crown and a cape.'),
  A('court', 'sparkle', '✨', 'Most Sparkly', 'kind', 2, 4, kind('sparkle'), (r) => s1(r.n, 'thing that sparkles', 'things that sparkle'), 'You lit up the whole room!', 'Wear lots of things that sparkle.'),
  A('court', 'gold', '🏆', 'Golden Touch', 'color', 3, 3.6, hues(['yellow']), (r) => s1(r.n, 'gold or yellow thing', 'gold or yellow things'), 'You shine like treasure!', 'Wear gold and yellow.'),
  A('court', 'crown', '👒', 'Best on Top', 'slot', 3, 4, ties('crown'), goes, 'What a way to top it off!', 'Wear something on your head that matches your look.'),
  A('riders', 'fire', '🔥', 'Fieriest', 'kind', 2, 3, kind('fire'), (r) => s1(r.n, 'fiery thing', 'fiery things'), 'Even dragons would bow to you!', 'Wear fiery things from the Dragon Court.'),
  A('riders', 'brave', '🦁', 'Bravest', 'mood', 2, 3, mood('brave'), (r) => s1(r.n, 'brave thing', 'brave things'), 'You look ready for an adventure!', 'Dress like a hero, with a royal cape and tall boots.'),
  A('riders', 'back', '🦋', 'Best Wings or Cape', 'slot', 3, 4, ties('back', (p) => p.tags.includes('wings') || p.tags.includes('cape')), goes, 'What an entrance!', 'Pick wings or a cape that match your look.'),
  A('riders', 'grit', '💪', 'Never Give Up', 'less', 1, 1, null, () => 'It was a hard day, and you walked anyway', 'That takes a brave heart!', 'Walk the show, even after a hard round.'),
  A('swim', 'sea', '🐚', 'Ocean Star', 'kind', 2, 3, kind('sea'), (r) => s1(r.n, 'thing from the ocean', 'things from the ocean'), 'The mermaids want to meet you!', 'Wear shells, pearls and other ocean things.'),
  A('swim', 'fresh', '🌊', 'Freshest Colors', 'color', 3, 5, dressIn(COOL), (r) => `${r.n} blue or green things`, 'You look as fresh as the sea!', 'Wear blue or green clothes, and more in those colors.'),
  A('swim', 'hair', '💇', 'Best Hair', 'slot', 2, 4, ties('hair', (p) => !!p.hue), goes, 'Your hair makes the whole look!', 'Pick a hair color that matches your clothes.'),
  A('swim', 'twins', '👯', 'Twins', 'solo', 1, 1.6, null, (r) => `${r.who} picked ${r.a}, too`, 'Great minds think alike!', 'Wear the same thing as a classmate.'),
  A('drama', 'silly', '🤪', 'Silliest', 'mood', 2, 3, mood('silly'), (r) => s1(r.n, 'silly thing', 'silly things'), 'You made the whole crowd laugh!', 'Wear silly things, like curly shoes or flower antlers.'),
  A('drama', 'mash', '🌀', 'Best Mash-Up', 'craft', 4, 6, ideas, (r) => `${r.n} ideas in one look, like ${listed(r.kinds.slice(0, 3).map((k) => KIND_NAME[k]))}`, 'Nobody else would think of that!', 'Mix lots of ideas, like flowers, stars and candy.'),
  A('drama', 'one', '🦄', 'One of a Kind', 'craft', 4, 8, (f, others) => { const l = f.on.filter((p) => !others.some((o) => o.on.some((q) => q.aisle === p.aisle))); return { n: l.length, with: l.map((p) => p.slot) }; }, (r) => `${r.n} things nobody else thought of`, 'There is only one you!', 'Wear the kinds of things nobody else picks.'),
  A('drama', 'pose', '📸', 'Best Poses', 'solo', 3, 3, null, (r) => `${r.n} different poses`, 'The cameras love you!', 'Strike three different poses.'),
  A('book', 'wish', '💌', 'Best Reader', 'wish', 2, 3, (f, others, theme) => wishesOf(f, theme), (r) => `${r.n} of ${r.of} wishes came true`, 'You read the invitation so well!', 'Make every wish on the invitation come true.'),
  A('book', 'mind', '🧠', 'Sharp Mind', 'solo', 1, 1.2, null, (r) => `${r.right} of ${r.asked} right the first time`, 'You answered so well today!', 'Get almost every question right the first time.'),
  A('book', 'mybest', '📈', 'New Record', 'solo', 3, 3.4, null, (r) => `${r.words}: your most ever`, 'You beat your own record!', 'Beat your own best look.'),
  A('book', 'newthing', '🌱', 'Something New', 'solo', 3, 5, null, (r) => `${r.n} things you never wore before`, 'You love to try new things!', 'Wear things you have never tried.'),
];
export const awardOf = (id) => AWARDS.find((a) => a.id === id) || null;
const CONTESTS = AWARDS.filter((a) => a.get);
const grows = (a) => ['kind', 'mood', 'color', 'slot'].includes(a.g); // (with how much there is on a look)
const minOf = (a, f) => (grows(a) ? Math.round(a.min * sizeOf(f)) : a.min), parOf = (a, f) => (grows(a) ? a.par * sizeOf(f) : a.par);

// ---- the clubs: find your place. of: what a club looks for in a look, and loves: the same in words.
const any = (tags, moods = [], shapes = []) => (f) => those(f, (p) => p.tags.some((t) => tags.includes(t)) || p.moods.some((m) => moods.includes(m)) || shapes.includes(p.shape));
export const CLUBS = [
  { id: 'art', icon: '🎨', pal: '🦎', name: 'Art Club', loves: 'many different colors', of: allColors, min: 3, par: 4.6, what: (r) => `${r.n} different colors` },
  { id: 'garden', icon: '🌿', pal: '🐝', name: 'Garden Club', loves: 'flowers and garden animals', of: any(['flower'], [], [...GARDEN, 'butterfly', 'fireflies', 'bk-monarch', 'bk-moth', 'bk-beewings', 'bk-dragonfly', 'bk-ladybugwings', 'bk-leafwings']), min: 2, par: 2.6, what: (r) => s1(r.n, 'thing from the garden', 'things from the garden') },
  { id: 'baking', icon: '🧁', pal: '🐻', name: 'Baking Club', loves: 'sweet, cozy and cute things', of: any(['sweet', 'warm'], ['cute']), min: 2, par: 4, what: (r) => s1(r.n, 'sweet or cozy thing', 'sweet or cozy things') },
  { id: 'band', icon: '🎸', pal: '🦜', name: 'Rock Band', loves: 'music and cool things', of: any(['music'], ['cool']), min: 2, par: 3.6, what: (r) => s1(r.n, 'cool or musical thing', 'cool or musical things') },
  { id: 'star', icon: '🔭', pal: '🐈‍⬛', name: 'Star Club', loves: 'stars and magic', of: any(['star', 'magic']), min: 2, par: 3, what: (r) => s1(r.n, 'starry or magic thing', 'starry or magic things') },
  { id: 'court', icon: '👑', pal: '🦢', name: 'Royal Court', loves: 'royal and sparkly things', of: any(['royal', 'sparkle']), min: 2, par: 4.4, what: (r) => s1(r.n, 'royal or sparkly thing', 'royal or sparkly things') },
  { id: 'riders', icon: '🧭', pal: '🦁', name: 'Adventure Club', loves: 'fire, wings, capes and brave things', of: any(['fire', 'wings', 'cape'], ['brave']), min: 2, par: 2.6, what: (r) => s1(r.n, 'thing for an adventure', 'things for an adventure') },
  { id: 'swim', icon: '🌊', pal: '🐬', name: 'Swim Team', loves: 'the ocean, and blue and teal', of: (f) => those(f, (p) => p.tags.includes('sea') || p.hue === 'blue' || p.hue === 'teal'), min: 2, par: 4, what: (r) => s1(r.n, 'thing as blue as the sea', 'things as blue as the sea') },
  { id: 'drama', icon: '🎭', pal: '🐒', name: 'Drama Club', loves: 'silly and dreamy things', of: any([], ['silly', 'dreamy']), min: 2, par: 4, what: (r) => s1(r.n, 'thing for the stage', 'things for the stage') },
  { id: 'book', icon: '📚', pal: '🐭', name: 'Book Club', loves: 'looks that fit the invitation', of: wishesOf, min: 2, par: 3.2, what: (r) => `${r.n} of ${r.of} wishes came true` },
];
export const clubOf = (id) => CLUBS.find((c) => c.id === id) || null;
const clubMin = (c, f) => (c.id === 'book' ? c.min : Math.round(c.min * sizeOf(f))), clubPar = (c, f) => (c.id === 'book' ? c.par : c.par * sizeOf(f));

// ---- the classmates. loves: said on the day's card. top: what they always wear on their head, so they
// are known at a glance (their hair is their own, too).
export const MATES = {
  wren: { loves: 'flowers', club: 'garden', tags: ['flower'], moods: ['dreamy'], colors: ['green', 'pink', 'white', 'mint', 'peach'], top: 'wreath' },
  opal: { loves: 'sparkle', club: 'court', tags: ['sparkle', 'royal'], moods: [], colors: ['silver', 'purple', 'sky', 'lilac'], top: 'tiara' },
  juniper: { loves: 'stars and magic', club: 'star', tags: ['star', 'magic'], moods: ['dreamy'], colors: ['night', 'purple', 'teal', 'lilac'], top: 'wizard' },
  marigold: { loves: 'cozy and sweet things', club: 'baking', tags: ['warm', 'sweet'], moods: ['cute'], colors: ['yellow', 'pink', 'orange', 'peach'], top: 'bow' },
  indigo: { loves: 'cool music', club: 'band', tags: ['music'], moods: ['cool'], colors: ['red', 'purple', 'orange', 'black', 'hotpink'], top: 'headset' },
  robin: { loves: 'adventures', club: 'riders', tags: ['fire', 'cape', 'wings'], moods: ['brave', 'silly'], colors: ['green', 'blue', 'red', 'forest'], top: 'horns' },
};
export const hatOf = (id) => `${MATES[id].top}.${MATES[id].colors[0]}`; // for a small picture of them
const nameOf = (id) => MODELS.find((m) => m.id === id)?.name || '';
const taste = (m, p) => p.tags.filter((t) => m.tags.includes(t)).length + 0.6 * p.moods.filter((x) => m.moods.includes(x)).length + (m.colors.includes(p.fam) ? 0.5 : 0);
const any_ = (l, rng) => l[Math.floor(rng() * l.length)];
// One classmate's look: about as many things as the child has on, out of the same closet, picked by
// taste and by the invitation. eager: how much the invitation counts for them today; miss: a wish they don't get to; racks: the closet
// by slot (looked up once); like: the child's look, for the classmate who happens to pick the same thing.
export function dressMate(id, theme, { pieces = 8, open = {}, racks = {}, eager = 1, miss = -1, like = null, rng = Math.random } = {}) {
  const m = MATES[id], own = MODELS.find((x) => x.id === id)?.style, wants = theme.wishes.find((x) => x.c)?.c || COLORS, order = slotOrder(theme).filter((s) => !['hair', 'crown', 'dress'].includes(s));
  const at = order.indexOf('shoes') + 1, clothes = rng() < 0.42 ? ['top', 'bottom'] : ['dress'], slots = [...clothes, 'crown', ...order.slice(0, at), ...shuffled(order.slice(at), rng)].slice(0, Math.max(4, pieces));
  const w = {}, on = [];
  for (const slot of slots) {
    const st = wishState(theme, w), rack = slot === 'crown' ? [m.top] : (racks[slot] ||= piecesFor(slot, open)).filter((s) => !SHAPES[s].own);
    let best = null, most = -99;
    for (let k = 0; k < (slot === 'crown' ? 4 : 8); k++) {
      const shape = any_(rack, rng), luck = rng(), fam = SHAPES[shape].only ? '' : luck < 0.45 || slot === 'crown' ? any_(m.colors, rng) : luck < 0.7 && eager > 0.3 ? any_(wants, rng) : '';
      const own_ = pieceOf(natural(shape)), p = fam ? { ...own_, fam } : own_;
      let v = taste(m, p) + rng() * 0.9;
      theme.wishes.forEach((x, i) => { if (counts(x, p, on)) v += i === miss ? (st[i].need - st[i].have < 2 ? -9 : 0) : st[i].ok ? 0 : eager; });
      if (v > most) { most = v; best = p; }
    }
    w[slot] = best.fam === pieceOf(best.id).fam ? best.id : change(best.id, { fam: best.fam }); on.push(best);
  }
  if (rng() < 0.3) w.hair = `${own}.${any_(m.colors, rng)}`;
  if (like) { // (great minds think alike)
    const same = Object.entries(like).filter(([s, x]) => w[s] && !['hair', 'crown', 'friend', 'magic'].includes(s) && SHAPES[pieceOf(x)?.shape]);
    if (same.length) { const [s, x] = any_(same, rng), { shape } = pieceOf(x); w[s] = SHAPES[shape].only ? natural(shape) : change(natural(shape), { fam: any_(m.colors, rng) }); }
  }
  return w;
}

// ---- who leads at what. all: [{ id, w, me? }], the child first. easy: two of a thing will do (side by side
// in a match, or when there is little to wear), or even one (1: when a look has nothing twice).
const ALONE = ['simple', 'one']; // (these can't be shared)
export function standings(all, theme, easy = false) {
  const F = all.map((x) => factsOf(x.w)), out = new Map();
  for (const a of CONTESTS) {
    const r = F.map((f, i) => a.get(f, F.filter((_, j) => j !== i), theme));
    const less = a.id === 'simple', best = less ? Math.min(...r.map((x) => x.n)) : Math.max(...r.map((x) => x.n));
    const lead = r.map((x, i) => (x.n === best ? i : -1)).filter((i) => i >= 0);
    const f = F[lead.reduce((x, y) => (F[y].count > F[x].count ? y : x), lead[0])];
    const ok = (less ? best <= 4 : best >= (easy ? Math.min(easy === true ? 2 : easy, a.min) : minOf(a, f))) && (lead.length === 1 || !ALONE.includes(a.id)) && lead.every((i) => r[i].ok !== false);
    const next = r.map((x) => x.n).filter((_, i) => !lead.includes(i)), gap = lead.length > 1 ? 0 : Math.abs(best - (less ? Math.min(...next) : Math.max(0, ...next)));
    out.set(a.id, { id: a.id, r, best, lead: ok ? lead : [], gap: gap / (grows(a) ? sizeOf(f) : 1), par: parOf(a, f) });
  }
  return out;
}
// How far people who saw only the pictures agree with a count (the blind votes): the flowers, the stars and the fire they
// see as the game does, while which cup or which pattern goes best is a matter of taste. What anyone can see is given more.
const SEEN = { slot: 0.8, color: 0.9, mood: 0.9 }, HARD_TO_SEE = { fabric: 0.6, hand: 0.6, back: 0.65, mash: 0.6, one: 0.65, full: 0.55, cute: 0.8 };
const seen = (a) => HARD_TO_SEE[a.id] || SEEN[a.g] || 1;
// how much an award says about a look: its count for its par, and how far ahead of the next
const weight = (a, x) => seen(a) * ((a.id === 'simple' ? 1.3 : x.best / (a.id === 'wish' ? x.r[0].of : x.par)) + Math.min(0.5, 0.16 * x.gap));

// What only the child can win, from her own past: [{ id, r }]
export function ownAwards(w, { theme, past = [], round = null, mates = [] } = {}) {
  const f = factsOf(w), out = [];
  if (past.length >= 3) {
    const P = past.map((l) => factsOf(l.w || {})), worn_ = new Set(P.flatMap((x) => x.shapes));
    const fresh = f.shapes.filter((s) => !worn_.has(s));
    if (fresh.length >= 5) out.push({ id: 'newthing', r: { n: fresh.length, with: fresh.map((s) => slotOf(f, s)) } });
    const beats = CONTESTS.filter((a) => a.g === 'kind' || a.g === 'mood' || a.id === 'colors' || a.id === 'match').map((a) => { const r = a.get(f, [], theme), was = Math.max(0, ...P.map((x) => a.get(x, [], theme).n)); return { a, r, was }; }).filter((x) => x.r.ok !== false && x.r.n >= 3 && x.r.n > x.was);
    if (beats.length) { const b = beats.reduce((x, y) => (y.r.n / y.a.par > x.r.n / x.a.par ? y : x)); out.push({ id: 'mybest', r: { ...b.r, of: b.a.id, words: b.a.what(b.r) } }); }
  }
  if (round && round.asked >= 6 && round.right / round.asked >= 0.8) out.push({ id: 'mind', r: { n: 1, with: [], right: round.right, asked: round.asked } });
  if (hard(w) || rough(round)) out.push({ id: 'grit', r: { n: 1, with: [] } });
  for (const m of mates) { const s = f.shapes.find((x) => !['friend', 'hair'].includes(SHAPES[x].slot) && factsOf(m.w).shapes.includes(x)); if (s) { out.push({ id: 'twins', r: { n: 1, with: [slotOf(f, s)], who: nameOf(m.id), mate: m.id, a: withA(SHAPES[s].name) } }); break; } }
  return out;
}
const hard = (w) => factsOf(w).count <= 3, rough = (round) => !!round && round.asked >= 5 && round.right / round.asked < 0.4;
const OWN_V = { grit: 1.6, mind: 1.1, mybest: 1.05, newthing: 0.55, twins: 0.75 };
// "a ball gown", but "glass slippers" and "hot cocoa": the word that counts is the last one before "of", "with" and the like
const headOf = (name) => name.split(/ (?:of|with|on|in|to|over|made|and) /)[0].split(' ').at(-1);
const isMany = (name) => { const h = headOf(name); return (/s$/.test(h) && !/(dress|glass|octopus|cactus)$/.test(h)) || /^(feet|teeth|snowmen)$/.test(h); };
const NO_A = /^(hair|fire|rain|snow|fluff|confetti|cocoa|popcorn|candy|armor|juice|tea|skin|shadow|eyeliner|lipstick|walking)$/;
export const withA = (name) => (isMany(name) || NO_A.test(headOf(name)) ? name : `${/^([aeio]|u(?!ni|ku))/.test(name) ? 'an' : 'a'} ${name}`);

// ---- dressing the class until everyone shines at something. want(cast) scores a try: 1 or more will do.
function castUntil(ids, w, opts, want, rng, tries = 60) {
  const n = Object.keys(w).length, open = { stars: opts.stars, ball: opts.ball }, racks = (opts.racks ||= {});
  if (n < 8) tries *= 2;
  let best = null, most = -1;
  for (let k = 0; k < tries; k++) {
    const twin = !k && rng() < 0.5 ? Math.floor(rng() * ids.length) : -1; // (now and then one picks the same thing as she did)
    const cast = [{ id: 'me', me: true, w }, ...ids.map((id, i) => ({ id, w: dressMate(id, opts.theme, { open, racks, eager: opts.eager?.() ?? 0.7 + rng() * 0.8, miss: opts.miss?.() ?? -1, like: i === twin ? w : null, rng, pieces: Math.min(14, Math.max(k > 40 ? 4 : 5, n + Math.floor(rng() * 4) - 2 - (k > 40 ? 1 : 0))) }) }))];
    const v = want(cast);
    if (v > most) { most = v; best = cast; if (v >= 1) break; }
  }
  return best;
}
// The child's best awards in a cast: the ones that say most about her look, of different groups, and not the same
// ones as last time (used: { id: how lately, 1 = the last show }). own: awards only she can win.
function herBest(st, cast, n, { used = {}, won = {}, own = [], rng }) {
  const list = [
    // (level with a classmate it is worth less, and with all of them it is no award)
    ...[...st.values()].filter((x) => x.lead.includes(0) && x.lead.length < x.r.length).map((x) => ({ id: x.id, r: x.r[0], tie: x.lead.length > 1 ? x.lead : null, counts: x.r.map((y) => y.n), v: weight(awardOf(x.id), x) - 0.45 * (x.lead.length - 1) })),
    ...own.map((x) => ({ ...x, own: true, v: OWN_V[x.id] })),
  ].map((x) => ({ ...x, v: x.v + (won[x.id] ? 0 : 0.35) - (used[x.id] || 0) + rng() * 0.3 })).sort((a, b) => b.v - a.v);
  const out = [], group = (x) => awardOf(x.id).g;
  const room = { slot: 1, color: 1, mood: 1, kind: 2, solo: 1 };
  for (const loose of [false, true]) for (const x of list) {
    if (out.length >= n) break;
    if (out.includes(x) || out.some((y) => y.r.of === x.id || x.r.of === y.id)) continue;
    if (!loose && out.filter((y) => group(y) === group(x)).length >= (room[group(x)] ?? 1)) continue;
    out.push(x);
  }
  return out;
}
const mateLeads = (st, i, taken) => [...st.values()].filter((x) => x.lead.length === 1 && x.lead[0] === i && !taken.has(x.id) && x.id !== 'simple' && x.id !== 'full')
  .map((x) => ({ id: x.id, r: x.r[i], counts: x.r.map((y) => y.n), v: weight(awardOf(x.id), x) })).sort((a, b) => b.v - a.v);

// ---- the days
export const DAYS = [
  { id: 'awards', day: 'Monday', short: 'Mon', icon: '🏅', name: 'Awards Day', about: 'Awards for everyone! Which ones will be yours?' },
  { id: 'match', day: 'Tuesday', short: 'Tue', icon: '🆚', name: 'Style Match', about: 'You and one classmate, round by round!' },
  { id: 'clubs', day: 'Wednesday', short: 'Wed', icon: '🎪', name: 'Club Day', about: 'The school clubs pick who fits them best!' },
  { id: 'scores', day: 'Thursday', short: 'Thu', icon: '🔟', name: 'Score Day', about: 'The judges hold up their numbers!' },
  { id: 'ball', day: 'Friday', short: 'Fri', icon: '👑', name: 'The Ball', about: 'Everyone dances, and everyone gets a crown!' },
];
export const STAR_GEMS = 20; // of 25 in a week: two wishes a day, so it takes reading the invitations
export const weekLooks = (r) => { const d = dayOf(r); return d ? (r.looks || []).slice(-d) : []; };
export const weekGems = (r) => weekLooks(r).reduce((a, l) => a + (l.g || 0), 0);
// How much there is to a day: classmates, her awards (one more when every wish came true), rounds of a match that each side
// leads in, clubs that pick her, dancers at the ball
const LONG = { full: { mates: 3, hers: 3, rounds: 2, picks: 10, dancers: 5 }, easy: { mates: 2, hers: 2, rounds: 1, picks: 3, dancers: 3 } };
const longFor = (size) => LONG[size] || LONG.full;
// who walks today: three of the five classmates, in turn (the ball: all of them; the match: the first). On Score
// Day the child stands alone.
export function matesFor(r, size = 'full') {
  const ids = MODELS.map((m) => m.id).filter((id) => id !== (r?.model || MODELS[0].id)), s = r?.shows || 0, d = s % WEEK, long = longFor(size);
  if (size === 'little') return [ids[s % ids.length]];
  if (d === 3) return [];
  if (d === 4 && long.dancers === ids.length) return ids;
  const from = (s * 3 + Math.floor(s / WEEK)) % ids.length;
  return [0, 1, 2].map((k) => ids[(from + k * 2) % ids.length]).slice(0, d === 1 ? 1 : d === 4 ? long.dancers : long.mates);
}

// For the younger children, only the awards that anyone can see and count: "the most flowery things", not "whose hat goes
// with the most other things" (in the blind votes people agreed on the first kind, and hardly on the second)
const plain = (st, size) => new Map([...st].filter(([id]) => ['kind', 'mood', 'color'].includes(awardOf(id).g) && id !== 'pop' && !(size === 'little' && id === 'gold'))); // (the littlest have no gold things)
const contests = (cast, o, easy) => (o.size === 'full' ? standings(cast, o.theme, easy) : plain(standings(cast, o.theme, easy), o.size));
function holdAwards(o) {
  const her = longFor(o.size).hers + (wishState(o.theme, o.w).every((s) => s.ok) ? 1 : 0), small = factsOf(o.w).count < 6;
  const look = (cast) => {
    const st = contests(cast, o, small), own = ownAwards(o.w, { ...o, mates: cast.slice(1) });
    let mine = herBest(st, cast, her, { ...o, own });
    if (mine.length < 2) mine = herBest(contests(cast, o, 1), cast, 2, { ...o, own }); // (at least two are always hers)
    const taken = new Set(mine.map((x) => x.id)), theirs = [];
    cast.slice(1).forEach((m, i) => { const x = mateLeads(st, i + 1, new Set([...taken, ...theirs.map((y) => y.id)]))[0]; if (x) theirs.push({ ...x, who: i + 1 }); });
    return { mine, theirs, contests: mine.filter((x) => !x.own).length };
  };
  const cast = castUntil(o.mates, o.w, o, (c) => {
    const x = look(c), shared = x.mine.filter((y) => y.tie?.length > 2).length; // (one that most of them share is no prize)
    return (Math.min(1, x.contests / Math.min(3, her)) + x.theirs.length / o.mates.length) / 2 - 0.12 * shared;
  }, o.rng);
  const { mine, theirs } = look(cast), beats = [];
  // hers and theirs in turn, a good one of hers first and the best last
  const hers = [...mine].reverse();
  if (hers.length > 1) hers.unshift(hers.splice(hers.length - 2, 1)[0]);
  while (hers.length > 1 || theirs.length) { if (hers.length > 1) beats.push({ ...hers.shift(), who: 0 }); if (theirs.length) beats.push(theirs.shift()); }
  if (hers.length) beats.push({ ...hers.shift(), who: 0 });
  return { cast, beats, won: mine.map((x) => x.id) };
}

// The match: two rounds each has the edge in, then the invitation, where the classmate always grants all wishes but
// one: with every wish she beats them, with as many they tie (no point), and with fewer they win (and she still has won
// her rounds).
const NO_MATCH = ['wish', 'full', 'one', 'mash', 'pop']; // (they don't compare as two plain numbers)
function holdMatch(o) {
  const N = longFor(o.size).rounds, all = o.theme.wishes.length;
  const sides = (cast) => {
    const st = standings(cast, o.theme, true), pool = o.size === 'full' ? st : plain(st), clean = (x) => !NO_MATCH.includes(x.id);
    const mine = herBest(new Map([...pool].filter(([id, x]) => clean(x) && x.lead.length === 1)), cast, N, { ...o, own: [] });
    if (mine.length < N) mine.push(...herBest(new Map(), cast, N, { ...o, own: ownAwards(o.w, { ...o, mates: [] }) }).slice(0, N - mine.length)); // (her own: no number for the classmate)
    const theirs = mateLeads(pool, 1, new Set(mine.map((x) => x.id))).filter(clean).filter((x, i, a) => a.findIndex((y) => awardOf(y.id).g === awardOf(x.id).g) === i).slice(0, N);
    return { st, mine, theirs };
  };
  const cast = castUntil(o.mates.slice(0, 1), o.w, { ...o, miss: () => Math.floor(o.rng() * all) }, (c) => {
    if (wishState(o.theme, c[1].w).filter((s) => s.ok).length !== all - 1) return 0;
    const x = sides(c);
    return (x.mine.length + x.theirs.length) / (2 * N);
  }, o.rng, 120);
  const { st, mine, theirs } = sides(cast), wish = st.get('wish');
  const round = (x, i) => (x.own ? { id: x.id, own: true, n: null, r: [x.r, null], win: 0 } : { id: x.id, n: x.counts, r: st.get(x.id).r.slice(0, 2), win: i });
  const w = wish.r.map((x) => x.n), beats = [];
  for (let i = 0; i < N; i++) { if (mine[i]) beats.push(round(mine[i], 0)); if (theirs[i]) beats.push(round(theirs[i], 1)); }
  beats.push({ id: 'wish', n: w, r: wish.r, win: w[0] > w[1] ? 0 : w[0] < w[1] ? 1 : -1 });
  return { cast, beats, score: [0, 1].map((i) => beats.filter((b) => b.win === i).length), won: beats.filter((b) => b.win === 0).map((b) => b.id) };
}

// Each club's pick: whoever has most of what it looks for. When some are level it picks them all (tie). A club
// that finds nobody stays home.
export function clubPicks(cast, theme) {
  const F = cast.map((x) => factsOf(x.w));
  return CLUBS.map((c) => {
    const r = F.map((f) => c.of(f, theme)), best = Math.max(...r.map((x) => x.n));
    const lead = r.map((x, i) => (x.n === best ? i : -1)).filter((i) => i >= 0);
    return best >= clubMin(c, F[lead[0]]) ? { club: c.id, who: lead[0], r: r[lead[0]], par: clubPar(c, F[lead[0]]), counts: r.map((x) => x.n), tie: lead.length > 1 ? lead : null } : null;
  }).filter(Boolean);
}
function holdClubs(o) {
  const good = (c) => { // three or more clubs for her, two of them hers alone, one at least for each classmate, and few that pick nearly everyone
    const p = clubPicks(c, o.theme), mine = p.filter((x) => x.who === 0), rest = c.slice(1).filter((_, i) => p.some((x) => x.who === i + 1)).length;
    return (Math.min(1, mine.length / 3) + Math.min(1, mine.filter((x) => !x.tie).length / 2) + (2 * rest) / (c.length - 1) - (mine.length > 5 ? 0.4 : 0) - 0.3 * p.filter((x) => x.tie?.length > 2).length) / 4 - (mine.length < 2 ? 0.5 : 0);
  };
  const cast = castUntil(o.mates, o.w, o, good, o.rng), long = longFor(o.size), strong = (x) => x.r.n / x.par - (x.tie ? 0.5 : 0);
  let picks = clubPicks(cast, o.theme);
  // (a short day: the clubs that say most about her, and one for each classmate)
  if (picks.filter((x) => x.who === 0).length > long.picks || o.size === 'easy') {
    const best = (l, n) => [...l].sort((a, b) => strong(b) - strong(a)).slice(0, n), keep = [...best(picks.filter((x) => x.who === 0), long.picks), ...cast.slice(1).flatMap((_, i) => best(picks.filter((x) => x.who === i + 1), 1))];
    picks = picks.filter((x) => keep.includes(x));
  }
  // with little to wear, two clubs that don't only go by clothes ask her all the same
  const right = o.round?.right || 0;
  for (const [club, say] of [['book', right > 2 ? `${right} right answers today` : 'you kept trying'], ['baking', 'a cookie for your hard work']]) if (picks.filter((x) => x.who === 0).length < 2) { const at = picks.findIndex((x) => x.club === club); if (at >= 0) picks.splice(at, 1); picks.push({ club, who: 0, r: { n: 1, with: [], say }, counts: null }); }
  // the picks land in turn, one of hers last
  const mine = picks.filter((x) => x.who === 0), rest = picks.filter((x) => x.who !== 0), beats = [];
  while (rest.length || mine.length > 1) { if (rest.length) beats.push(rest.shift()); if (mine.length > 1) beats.push(mine.shift()); }
  if (mine.length) beats.push(mine[0]);
  return { cast, beats, won: [] };
}

// Three judges, a number each, always by the same rule, and each says what was counted:
//   the invitation  4, and two for each wish (three when a show has only two)
//   the colors      5 to 10: how many things are in the show's colors, or in the color of the dress (the better of the two)
//   the wow         5 to 10: the showstoppers (a big dress, a tall crown or hat, wings or a cape, magic in the air), and
//                   the things of the show's own kind (flowers for the fairies, fire for the dragons)
// Blind votes chose these two rules (v46): people who saw only pictures ordered the looks the same way. After a hard
// round the third judge scores the heart it took, and a look that has neither gets a kind word for what it is most of. So
// any look can be scored: the week's looks so far stand side by side, and the best is always hers.
const BIG = ['petal', 'robe', 'antlers', 'horns', 'wizard', 'cone'], BIG_AISLES = ['gowns', 'costumes', 'crowns', 'wildhair'];
export const showstopper = (p) => p.slot === 'magic' || p.tags.includes('wings') || p.tags.includes('cape') || BIG_AISLES.includes(p.aisle) || BIG.includes(p.shape);
// (more is asked of a look with more on; soft: only half as much more, as nobody is wow all over)
const mark = (n, steps, f, soft = 1) => 5 + steps.filter((s) => n >= Math.round(s * (1 + (sizeOf(f) - 1) * soft))).length;
const strongest = (f, list, theme) => list.map((a) => { const r = a.get(f, [], theme); return { id: a.id, r, v: r.ok === false ? 0 : r.n / parOf(a, f) }; }).reduce((a, b) => (b.v > a.v ? b : a));
const kindest = (f, theme) => strongest(f, AWARDS.filter((a) => a.g === 'kind' || a.g === 'mood'), theme);
export function scoresOf(w, theme) {
  const f = factsOf(w), { n: wishes, of } = wishesOf(f, theme), wants = theme.wishes.find((x) => x.c)?.c || [], kinds = theme.wishes.map((x) => x.t).filter(Boolean);
  const dress = mainOf(f), show = f.on.filter((p) => famFits(p.fam, wants)), like = f.on.filter((p) => p.hue && p.hue === dress?.hue), col = like.length > show.length ? like : show;
  const big = f.on.filter(showstopper), fit = f.on.filter((p) => p.tags.some((t) => kinds.includes(t)));
  const cards = [
    { for: 'The invitation', n: FIRST + (of < 3 ? 3 : EACH) * wishes, id: 'wish', with: [], wishes, of, what: `${wishes} of ${of} wishes came true` },
    { for: 'Your colors', n: mark(col.length, [2, 3, 4, 5, 6], f), id: 'colors', with: col.map((p) => p.slot), what: col === like ? `${s1(like.length, 'thing is', 'things are')} the color of your ${dress.slot === 'bottom' ? SHAPES[dress.shape].aisle === 'pants' ? 'pants' : 'skirt' : dress.slot}` : `${s1(show.length, 'thing is', 'things are')} in the show's colors` },
    { for: 'The wow', n: mark(big.length + fit.length, [2, 3, 4, 6, 7], f, 0.5), id: 'wow', with: [...new Set([...big, ...fit])].map((p) => p.slot), what: `${s1(big.length, 'showstopper', 'showstoppers')}, and ${s1(fit.length, 'thing', 'things')} made for this show` },
  ];
  if (hard(w)) cards[2] = { for: 'Your heart', n: 10, id: 'heart', with: [], what: awardOf('grit').what() };
  else if (cards[1].n < 7 && cards[2].n < 7) { const k = kindest(f, theme); cards[2] = { for: 'Your style', n: 7, id: 'style', with: k.r.with, what: awardOf(k.id).what(k.r) }; }
  return { cards, total: cards.reduce((a, c) => a + c.n, 0) };
}
function holdScores(o) {
  const { cards, total } = scoresOf(o.w, o.theme);
  const week = [...o.week.map((l) => ({ w: l.w || {}, m: l.m, th: l.th, n: scoresOf(l.w || {}, l.z ? walkedTheme({ ...l, z: 'easy' }) : walkedTheme(l)).total })), { w: o.w, th: o.theme.id, n: total, today: true }];
  const top = Math.max(...week.map((x) => x.n)), best = week.findLastIndex((x) => x.n === top); // level: the newer one
  // and what she is most of today is an award (two at most: one for a color, one for a kind or a mood; or for the hard day)
  const f = factsOf(o.w), most = [strongest(f, CONTESTS.filter((a) => a.g === 'color'), o.theme), kindest(f, o.theme)].filter((x) => x.v >= 1).map((x) => x.id);
  return { cast: [{ id: 'me', me: true, w: o.w }], beats: cards.map((c, k) => ({ ...c, judge: k })), total, week, best, won: [...most, ...(hard(o.w) || rough(o.round) ? ['grit'] : [])] };
}

// The ball: six crowns, a club's each, for whoever is most like that club tonight. The Star of the Ball
// has read well all week: STAR_GEMS gems in its five shows.
function crowns(cast, theme, has = {}) {
  const F = cast.map((x) => factsOf(x.w)), of = CLUBS.map((c) => ({ c, r: F.map((f) => c.of(f, theme)) }));
  const may = F[0].on.length > 3; // (she may be level with a classmate, but after a hard round the Heart Crown says more)
  const can = cast.map((_, i) => of.filter(({ c, r }) => r[i].n >= clubMin(c, F[i]) && r.every((x, j) => j === i || x.n < r[i].n || (may && i === 0 && x.n === r[i].n)))
    .map(({ c, r }) => { const level = r.some((x, j) => j !== i && x.n === r[i].n); return { club: c.id, r: r[i], level, v: r[i].n / clubPar(c, F[i]) - (i === 0 && has[`crown-${c.id}`] ? 0.35 : 0), counts: r.map((x) => x.n) }; }).sort((a, b) => a.level - b.level || b.v - a.v)); // (one that is hers alone comes first)
  const out = [], taken = new Set();
  for (const i of cast.map((_, k) => k).sort((a, b) => can[a].length - can[b].length)) { const x = can[i].find((y) => !taken.has(y.club)); if (x) { taken.add(x.club); out[i] = { ...x, who: i }; } }
  return out;
}
function holdBall(o) {
  const cast = castUntil(o.mates, o.w, o, (c) => { const x = crowns(c, o.theme, o.won); return ((x[0] ? (x[0].level ? 1 : 3) : 0) + x.slice(1).filter(Boolean).length) / (o.mates.length + 3); }, o.rng, 90);
  const got = crowns(cast, o.theme, o.won), gems = o.weekGems + judge(o.theme, o.w).gems;
  const crown = (i) => got[i] || { club: i ? 'kind' : 'heart', who: i, r: { n: 0, with: [] } }; // no club's crown tonight: the Kindness Crown for a classmate (who cheered for all), the Heart Crown for her (she came after a hard round)
  const beats = [...cast.keys()].slice(1).map(crown).concat([crown(0)]);
  return { cast, beats, crown: beats.at(-1).club, star: gems >= STAR_GEMS, gems, days: [...o.week.map((l) => l.g || 0), gems - o.weekGems], won: [] };
}

// ---- the littlest children's event (v46; runway-sizes.js): her and one classmate, and nothing to read. Two questions, who has more
// of a color: one she leads in (the show's own color, if she can) and one the classmate leads in, in either order,
// so that it takes looking. Then an award each, for something anyone can see; with three hearts everybody dances.
export const HUES = ['blue', 'pink', 'green', 'purple', 'red', 'white', 'yellow', 'orange'];
export const inColor = (w, color) => those(factsOf(w), (p) => famFits(p.fam, [color]));
// A classmate's look with some things in one color and many in another. Their hat is always their own.
function dressLittle(id, [a, few], [b, many], size, { stars, ball, rng }) {
  const w = {}, slots = shuffled(['shoes', 'back', 'hand', 'neck', 'magic'], rng).slice(0, size - 2), rest = HUES.filter((c) => c !== a && c !== b);
  const wants = shuffled([...Array(few).fill(a), ...Array(many).fill(b), ...Array(Math.max(0, size - few - many)).fill(null)], rng);
  for (const slot of ['dress', 'crown', ...slots]) {
    const shape = slot === 'crown' ? MATES[id].top : any_(plainShapes(slot, { stars, ball }), rng), may = (c) => !(c === 'yellow' && SHAPES[shape].metal), want = wants.shift();
    w[slot] = inPlain(shape, want && may(want) ? want : any_(rest.filter(may), rng));
  }
  return w;
}
function holdLittle(o) {
  const count = (w, c) => inColor(w, c).n, mineOf = Object.fromEntries(HUES.map((c) => [c, count(o.w, c)])), most = Math.max(...HUES.map((c) => mineOf[c]));
  // the color she leads in: the show's, when she has any, or else the one she has most of (none: only the other question)
  const a = mineOf[o.theme.color] ? o.theme.color : most ? HUES.find((c) => mineOf[c] === most) : null, na = a ? mineOf[a] : 0;
  const id = o.mates[0], had = factsOf(o.w).count, size = Math.max(4, Math.min(6, had));
  let best = null, top = -1;
  for (let k = 0; k < 160 && top < 1; k++) {
    const b = shuffled(HUES.filter((c) => c !== a && c !== o.theme.color && c !== 'orange' && mineOf[c] <= (k < 80 ? 1 : 3)), o.rng)[0];
    if (!b) continue;
    const few = Math.max(0, Math.min(2, na - 2)), many = mineOf[b] + 2 + (o.rng() < 0.5 ? 1 : 0);
    const w = dressLittle(id, [a || o.theme.color, few], [b, many], Math.max(size, Math.min(7, few + many)), o), cast = [{ id: 'me', me: true, w: o.w }, { id, w }];
    const asks = [a, b].filter(Boolean).map((color) => { const with_ = cast.map((x) => inColor(x.w, color).with), counts = with_.map((x) => x.length); return { color, counts, with: with_, who: counts[0] > counts[1] ? 0 : 1 }; });
    const clear = asks.every((x) => Math.abs(x.counts[0] - x.counts[1]) >= Math.min(2, Math.max(...x.counts))) && asks.every((x) => (x.color === a ? x.who === 0 : x.who === 1 && x.counts[1] > x.counts[0]));
    const st = contests(cast, o, true), own = had < 2 ? [{ id: 'grit', r: { n: 1, with: [] } }] : [], mine = herBest(st, cast, 1, { ...o, own })[0] || (k > 60 && herBest(contests(cast, o, 1), cast, 1, { ...o, own })[0]), theirs = mateLeads(st, 1, new Set([mine?.id]))[0];
    const v = (clear ? 0.5 : 0) + (mine ? 0.3 : 0) + (theirs ? 0.2 : 0) + (asks.length ? 0 : -1);
    if (v > top) { top = v; best = { cast, asks, mine, theirs }; }
  }
  const { cast, asks, mine, theirs } = best, hers = mine || { id: 'grit', r: { n: 1, with: [] } };
  const beats = [...(theirs ? [{ id: theirs.id, r: theirs.r, who: 1 }] : []), { id: hers.id, r: hers.r, who: 0 }];
  return { cast, asks: shuffled(asks, o.rng), beats, dance: wishState(o.theme, o.w).filter((s) => s.ok).length === HEARTS, won: [hers.id] };
}

// ---- the judges' math is the child's to do (v45; runway-show.js asks). When an award's numbers are up, she
// finds who wins; on Score Day she adds her three scores and finds the week's best look, and at the ball she counts
// the week's gems. The answer is always the event's own, so nothing she taps can change who wins.
const ASKS = {
  match: 'Who has the most things in one color?', pop: 'Who has the most things in opposite colors?', simple: 'Who wears the fewest things?', full: 'Who wears the most things?',
  mash: 'Who mixed the most different ideas?', wish: 'Who made the most wishes come true?', colors: 'Who wears the most different colors?',
  fabric: 'Whose pattern goes with the most other things?', friend: 'Whose friend goes with the most other things?', hand: 'Who holds something that goes with the most other things?',
  shoes: 'Whose shoes go with the most other things?', neck: 'Whose finishing touch goes with the most other things?', crown: 'Whose hat or crown goes with the most other things?',
  back: 'Whose wings or cape go with the most other things?', hair: 'Whose hair goes with the most other things?',
};
export const askOf = (id) => ASKS[id] || `Who has the most ${awardOf(id).what({ n: 2 }).slice(2)}?`; // ("2 flowery things")
export const ASKED = CONTESTS.map((a) => a.id);
// who the numbers point to: whoever has the most, or for Simple and Sweet the fewest
export const FEWEST = 'simple';
export function winnersOf(counts, fewest = false) {
  const best = Math[fewest ? 'min' : 'max'](...counts);
  return counts.map((n, i) => (n === best ? i : -1)).filter((i) => i >= 0);
}
// From which level (in facts and word problems) each is hers: finding the most, comparing two-digit totals, adding up,
// and working out the invitation's points by the judges' own rule
export const MATH_FROM = { most: 0, totals: 1, sums: 1.7, points: 2.6 };
const FIRST = 4, EACH = 2; // the invitation's score: 4 points, and 2 for each wish that came true
// Four answers in order, the right one as often first as last: some of what a child might get instead from below, the rest from above
function among(total, below, above, rng) {
  const some = (l, n) => [...new Set(l)].filter((x) => x > 0 && x !== total).map((x) => [x, rng()]).sort((a, b) => a[1] - b[1]).slice(0, n).map((x) => x[0]);
  const low = some(below, Math.floor(rng() * 4));
  return [...low, total, ...some(above, 3 - low.length)].sort((a, b) => a - b);
}
// The invitation's points for so many wishes: the sum, four answers (the others: the wishes counted once, the 4 left out,
// 4 and 2 taken together for each, a wish too many), and how to start.
export function pointsOf(wishes, rng = Math.random) {
  const total = FIRST + EACH * wishes;
  return { total, options: among(total, [FIRST + wishes, EACH * wishes, total - 1, total - EACH], [(FIRST + EACH) * wishes, total + EACH, total + 1, total + 2 * EACH], rng), start: `${wishes === 1 ? `1 wish is ${EACH} points` : `${Array(wishes).fill(EACH).join(' + ')} = ${EACH * wishes}`}. Now add the ${FIRST}.`, all: `${FIRST} + ${EACH * wishes} = ${total}` };
}
// A sum to work out: its total, four answers (the others are near misses: one off, ten off, a number left out), and for
// after a miss how to start.
export function sumOf(parts, rng = Math.random) {
  const add = (l) => l.reduce((a, b) => a + b, 0), total = add(parts), list = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : `${l[0]}`);
  const options = among(total, [total - 1, total - 10, total - Math.min(...parts), total - 2], [total + 1, total + 10, total + 2], rng);
  // three numbers: the two biggest first. More: three that are the same, or else the first three
  const at = [...parts.keys()], same = at.map((i) => at.filter((j) => parts[j] === parts[i])).find((l) => l.length > 2);
  const first = parts.length < 4 ? at.sort((a, b) => parts[b] - parts[a] || a - b).slice(0, 2) : (same || at).slice(0, 3), rest = [...parts.keys()].filter((i) => !first.includes(i)).map((i) => parts[i]);
  return { parts, total, options, all: `${parts.join(' + ')} = ${total}`, start: `${first.map((i) => parts[i]).join(' + ')} = ${add(first.map((i) => parts[i]))}. Now add ${list(rest)}.` };
}

// Today's event for this look: what is shown, and what she won (won: award ids). The same look on the same
// day always gives the same event.
// round: { asked, right } the first time, when it was no level check.
export function holdDay(r, theme, w, { stars = 0, round = null } = {}) {
  const d = dayOf(r), past = r.looks || [], rng = seeded(((r.shows || 0) * 7919 + Object.values(w).join('').split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)) >>> 0);
  const used = {};
  past.slice(-3).reverse().forEach((l, i) => { for (const id of l.a || []) used[id] = Math.max(used[id] || 0, [0.9, 0.55, 0.3][i]); });
  const size = theme.size || 'full', o = { theme, w, stars, size, ball: ballOpen(r, theme), round, past, used, won: r.aw || {}, mates: matesFor(r, size), week: weekLooks(r), weekGems: weekGems(r), rng };
  if (size === 'little') return { day: d, kind: 'little', ...holdLittle(o) };
  const e = [holdAwards, holdMatch, holdClubs, holdScores, holdBall][d](o);
  return { day: d, kind: DAYS[d].id, ...e };
}

// ---- a look's name, said as it walks out: what it is most of, and its color or its second idea
const NOUN = { sparkle: 'Superstar', warm: 'Snow Bunny', flower: 'Garden Fairy', royal: 'Royal', star: 'Stargazer', sea: 'Mermaid', sweet: 'Cupcake', fire: 'Dragon Rider', magic: 'Wizard', music: 'Rock Star', cute: 'Sweetheart', cool: 'Trendsetter', silly: 'Party Animal', brave: 'Hero', dreamy: 'Daydreamer', none: 'New Star' };
const ADJ = { sparkle: 'Sparkling', warm: 'Cozy', flower: 'Blooming', royal: 'Royal', star: 'Starry', sea: 'Splashy', sweet: 'Sugary', fire: 'Fiery', magic: 'Magical', music: 'Musical', cute: 'Cuddly', cool: 'Cool', silly: 'Silly', brave: 'Brave', dreamy: 'Dreamy', pink: 'Rosy', red: 'Ruby', orange: 'Sunset', yellow: 'Golden', green: 'Emerald', teal: 'Ocean', blue: 'Sapphire', night: 'Midnight', purple: 'Violet', white: 'Snowy', silver: 'Silver', brown: 'Cocoa', rainbow: 'Rainbow', hotpink: 'Electric', wine: 'Velvet', peach: 'Peachy', gold: 'Golden', mint: 'Minty', forest: 'Woodland', sky: 'Breezy', lilac: 'Lavender', tan: 'Sandy', black: 'Mysterious', none: 'Shining' };
export const NAME_PARTS = { adjs: [...new Set(Object.values(ADJ))].map((x) => `The ${x}`), nouns: Object.values(NOUN).map((x) => `${x}!`) }; // (what is said: lookName().say)
export function lookName(w) {
  const f = factsOf(w), ways = [...KINDS, ...MOODS];
  const id = (k) => (k === 'warm' ? 'cozy' : k);
  const v = ways.map((k) => ({ k, n: f.on.filter((p) => p.tags.includes(k) || p.moods.includes(k)).length })).map((x) => ({ ...x, v: x.n / awardOf(id(x.k)).par + (KINDS.includes(x.k) ? 0.12 : 0) })).filter((x) => x.n > 1 || (x.n && f.count < 4)).sort((a, b) => b.v - a.v);
  const noun = v[0]?.k || 'none', fams = {};
  for (const p of f.on) if (p.hue) fams[p.fam] = (fams[p.fam] || 0) + 1;
  const [fam, n] = Object.entries(fams).sort((a, b) => b[1] - a[1])[0] || [null, 0], colored = f.on.filter((p) => p.hue).length;
  const adj = (n >= 3 && n / colored > 0.3) || (n && n / colored > 0.5) ? fam : v.slice(1).find((x) => ADJ[x.k] !== NOUN[noun])?.k || fam || 'none';
  return { name: `The ${ADJ[adj]} ${NOUN[noun]}`, say: [`The ${ADJ[adj]}`, `${NOUN[noun]}!`] };
}

// ---- what each judge likes best about a look (one piece each), and what a classmate says about it
const LIKES = [['magic', 'star', 'sea', 'cute', 'dreamy'], ['royal', 'flower', 'sweet', 'food', 'music', 'silly'], ['fire', 'sparkle', 'warm', 'wings', 'cape', 'brave', 'cool']];
export function favorites(w) {
  const f = factsOf(w), taken = new Set();
  return LIKES.map((l) => {
    const p = f.on.filter((x) => !taken.has(x.slot)).map((x) => ({ x, v: [...x.tags, ...x.moods].filter((t) => l.includes(t)).length + (MAIN.includes(x.slot) ? 0.2 : 0) })).sort((a, b) => b.v - a.v)[0];
    if (p) taken.add(p.x.slot);
    return p ? p.x.slot : null;
  });
}
export function compliment(id, w) {
  const m = MATES[id], f = factsOf(w);
  const p = f.on.filter((x) => x.slot !== 'hair' || x.hue).map((x) => ({ x, v: taste(m, x) })).sort((a, b) => b.v - a.v)[0];
  return p ? `I love your ${p.x.own ? 'monster' : SHAPES[p.x.shape].name}!` : 'I love your smile!';
}
