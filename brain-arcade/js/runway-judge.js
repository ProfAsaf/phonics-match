// Royal Runway's judging: who stands where, and who shines at what. No DOM, no network: everything is counted from what
// each look really has on, so it works offline and never says a thing that isn't so (the pieces that were
// counted are shown with the award).
//   factsOf(w)     what a look has: its pieces with their kinds, moods and colors
//   AWARDS         40 ways to shine, four for each of the ten CLUBS
//   MATES          the classmates (the models the child didn't pick), each with a taste of their own
//   holdShow(...)  the end of a show (v52; runway-show.js shows it): the podium, an award each, and every fifth time the ball
// Until v51 each day of the school week judged in another way (awards, a match, clubs, scores out of 30, crowns), with the
// numbers for the child to work out. The children who played it could not follow what their score was or where it came from. So now
// there is one score, the judges' gems (judge() in runway-looks.js: the very list she dressed by), and one ending.
// The child always leads in something: the classmates are dressed after her look is done, again and again until that is so
// (a look can't be beaten at everything: there are too many ways to count). After a hard round with next to nothing
// to wear, what counts is that she walked anyway (grit). What takes reading stays earned: the gems, the first place, the Star.
import { CLOTHES, COLORS, MODELS, PATTERNS, SHAPES, WEEK, change, counts, natural, pieceOf, hueOf, worn, wishState, slotOrder, piecesFor, judge, shuffled, dayOf, ballOpen } from './runway-looks.js';
import { AISLES } from './runway-catalog.js';
import { BOXES } from './runway-boxes.js';
import { seeded } from './rng.js';

// What a piece feels like, on top of its kinds (both are in runway-catalog.js; for the first collection they are the words that people
// who saw only the pictures gave each piece).
export const MOODS = ['cute', 'cool', 'silly', 'brave', 'dreamy'];

// ---- colors as a child names them (dark blue is a blue; gold is counted with yellow)
const WARM = ['red', 'orange', 'yellow'], COOL = ['blue', 'teal', 'green'];
const OPPOSITES = [['red', 'green'], ['blue', 'orange'], ['purple', 'yellow']];
const KINDS = ['sparkle', 'warm', 'flower', 'royal', 'star', 'sea', 'sweet', 'fire', 'magic', 'music'];
const KIND_NAME = { sparkle: 'sparkles', warm: 'cozy things', flower: 'flowers', royal: 'royal things', star: 'stars', sea: 'ocean things', sweet: 'candy', fire: 'fire', magic: 'magic', music: 'music', food: 'food' };

export function factsOf(w, m = '') { // (m: the model in it)
  const on = worn(w).map((p) => ({ ...p, hue: hueOf(p.fam) }));
  return { w, m, on, shapes: on.map((p) => p.shape), count: on.length };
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
const wishesOf = (f, theme) => ({ n: theme ? wishState(theme, f.w, f.m).filter((s) => s.ok).length : 0, of: theme?.wishes.length || 3, with: [] });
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
  A('riders', 'brave', 'bravest', 'Bravest', 'mood', 2, 3, mood('brave'), (r) => s1(r.n, 'brave thing', 'brave things'), 'You look ready for an adventure!', 'Dress like a hero, with a royal cape and tall boots.'),
  A('riders', 'back', '🦋', 'Best Wings or Cape', 'slot', 3, 4, ties('back', (p) => p.tags.includes('wings') || p.tags.includes('cape')), goes, 'What an entrance!', 'Pick wings or a cape that match your look.'),
  A('riders', 'grit', 'summit', 'Never Give Up', 'less', 1, 1, null, () => 'It was a hard day, and you walked anyway', 'That takes a brave heart!', 'Walk the show, even after a hard round.'),
  A('swim', 'sea', '🐚', 'Ocean Star', 'kind', 2, 3, kind('sea'), (r) => s1(r.n, 'thing from the ocean', 'things from the ocean'), 'The mermaids want to meet you!', 'Wear shells, pearls and other ocean things.'),
  A('swim', 'fresh', '🌊', 'Freshest Colors', 'color', 3, 5, dressIn(COOL), (r) => `${r.n} blue or green things`, 'You look as fresh as the sea!', 'Wear blue or green clothes, and more in those colors.'),
  A('swim', 'hair', '💇', 'Best Hair', 'slot', 2, 4, ties('hair', (p) => !!p.hue), goes, 'Your hair makes the whole look!', 'Pick a hair color that matches your clothes.'),
  A('swim', 'twins', '👯', 'Twins', 'solo', 1, 1.6, null, (r) => `${r.who} picked ${r.a}, too`, 'Great minds think alike!', 'Wear the same thing as a classmate.'),
  A('drama', 'silly', '🤪', 'Silliest', 'mood', 2, 3, mood('silly'), (r) => s1(r.n, 'silly thing', 'silly things'), 'You made the whole crowd laugh!', 'Wear silly things, like curly shoes or flower antlers.'),
  A('drama', 'mash', '🌀', 'Best Mash-Up', 'craft', 4, 6, ideas, (r) => `${r.n} ideas in one look, like ${listed(r.kinds.slice(0, 3).map((k) => KIND_NAME[k]))}`, 'Nobody else would think of that!', 'Mix lots of ideas, like flowers, stars and candy.'),
  A('drama', 'one', 'unicorn', 'One of a Kind', 'craft', 4, 8, (f, others) => { const l = f.on.filter((p) => !others.some((o) => o.on.some((q) => q.aisle === p.aisle))); return { n: l.length, with: l.map((p) => p.slot) }; }, (r) => `${r.n} things nobody else thought of`, 'There is only one you!', 'Wear the kinds of things nobody else picks.'),
  A('drama', 'pose', '📸', 'Best Poses', 'solo', 3, 3, null, (r) => `${r.n} different poses`, 'The cameras love you!', 'Strike three different poses.'),
  A('book', 'wish', '💌', 'Best Reader', 'wish', 2, 3, (f, others, theme) => wishesOf(f, theme), (r) => (r.n === r.of ? 'everything the judges wanted' : `${r.n} of ${r.of} things the judges wanted`), 'You read the invitation so well!', 'Wear everything the judges want to see.'),
  A('book', 'mind', 'bright', 'Sharp Mind', 'solo', 1, 1.2, null, (r) => `${r.right} of ${r.asked} right the first time`, 'You answered so well today!', 'Get almost every question right the first time.'),
  A('book', 'mybest', '📈', 'New Record', 'solo', 3, 3.4, null, (r) => `${r.words}: your most ever`, 'You beat your own record!', 'Beat your own best look.'),
  A('book', 'newthing', '🌱', 'Something New', 'solo', 3, 5, null, (r) => `${r.n} things you never wore before`, 'You love to try new things!', 'Wear things you have never tried.'),
];
export const awardOf = (id) => AWARDS.find((a) => a.id === id) || null;
const CONTESTS = AWARDS.filter((a) => a.get);
const grows = (a) => ['kind', 'mood', 'color', 'slot'].includes(a.g); // (with how much there is on a look)
const minOf = (a, f) => (grows(a) ? Math.round(a.min * sizeOf(f)) : a.min), parOf = (a, f) => (grows(a) ? a.par * sizeOf(f) : a.par);

// ---- the clubs: each has four of the awards on the wall in the lookbook, where a child can join one (runway-book.js)
export const CLUBS = [
  { id: 'art', icon: '🎨', pal: 'pal-lizard', name: 'Art Club', loves: 'many different colors' },
  { id: 'garden', icon: '🌿', pal: 'bee', name: 'Garden Club', loves: 'flowers and garden animals' },
  { id: 'baking', icon: '🧁', pal: 'pal-bear', name: 'Baking Club', loves: 'sweet, cozy and cute things' },
  { id: 'band', icon: '🎸', pal: 'parrot', name: 'Rock Band', loves: 'music and cool things' },
  { id: 'star', icon: '🔭', pal: 'blackcat', name: 'Star Club', loves: 'stars and magic' },
  { id: 'court', icon: '👑', pal: 'swan', name: 'Royal Court', loves: 'royal and sparkly things' },
  { id: 'riders', icon: '🧭', pal: 'pal-lion', name: 'Adventure Club', loves: 'fire, wings, capes and brave things' },
  { id: 'swim', icon: '🌊', pal: 'pal-dolphin', name: 'Swim Team', loves: 'the ocean, and blue and teal' },
  { id: 'drama', icon: '🎭', pal: 'pal-monkey', name: 'Drama Club', loves: 'silly and dreamy things' },
  { id: 'book', icon: '📚', pal: 'pal-mouse', name: 'Book Club', loves: 'looks that fit the theme' },
];
export const clubOf = (id) => CLUBS.find((c) => c.id === id) || null;

// ---- the classmates: what each one likes to wear. top: what they always have on their head, so they are known at a glance
// (their hair is their own, too).
export const MATES = {
  wren: { tags: ['flower'], moods: ['dreamy'], colors: ['green', 'pink', 'white', 'mint', 'peach'], top: 'wreath' },
  opal: { tags: ['sparkle', 'royal'], moods: [], colors: ['silver', 'purple', 'sky', 'lilac'], top: 'tiara' },
  juniper: { tags: ['star', 'magic'], moods: ['dreamy'], colors: ['night', 'purple', 'teal', 'lilac'], top: 'wizard' },
  marigold: { tags: ['warm', 'sweet'], moods: ['cute'], colors: ['yellow', 'pink', 'orange', 'peach'], top: 'bow' },
  indigo: { tags: ['music'], moods: ['cool'], colors: ['red', 'purple', 'orange', 'black', 'hotpink'], top: 'headset' },
  robin: { tags: ['fire', 'cape', 'wings'], moods: ['brave', 'silly'], colors: ['green', 'blue', 'red', 'forest'], top: 'horns' },
};
const nameOf = (id) => MODELS.find((m) => m.id === id)?.name || '';
const taste = (m, p) => p.tags.filter((t) => m.tags.includes(t)).length + 0.6 * p.moods.filter((x) => m.moods.includes(x)).length + (m.colors.includes(p.fam) ? 0.5 : 0);
const any_ = (l, rng) => l[Math.floor(rng() * l.length)];
// One classmate's look: about as many things as the child has on, out of the same closet, picked by
// taste and by the invitation. eager: how much the invitation counts for them today; miss: the wishes they don't get to; racks: the closet
// by slot (looked up once); like: the child's look, for the classmate who happens to pick the same thing.
export function dressMate(id, theme, { pieces = 8, open = {}, racks = {}, eager = 1, miss = [], like = null, rng = Math.random } = {}) {
  const m = MATES[id], own = MODELS.find((x) => x.id === id)?.style, wants = theme.wishes.find((x) => x.c)?.c || COLORS, order = slotOrder(theme).filter((s) => !['hair', 'crown', 'dress'].includes(s));
  const at = order.indexOf('shoes') + 1, clothes = rng() < 0.42 ? ['top', 'bottom'] : ['dress'], slots = [...clothes, 'crown', ...order.slice(0, at), ...shuffled(order.slice(at), rng)].slice(0, Math.max(4, pieces)).filter((s) => !miss.some((i) => theme.wishes[i].s === s || (theme.wishes[i].s === 'hand' && s === 'bag'))); // (nothing to hold, when that is what is missed)
  const w = {}, on = [];
  for (const slot of slots) {
    const hat = slot === 'crown' && !miss.some((i) => theme.wishes[i].n === 1 && counts(theme.wishes[i], pieceOf(natural(m.top)))); // (their own hat stays home when it alone would grant what they miss)
    const st = wishState(theme, w), rack = hat ? [m.top] : (racks[slot] ||= piecesFor(slot, open)).filter((s) => !SHAPES[s].own);
    let best = null, most = -99;
    for (let k = 0; k < (hat ? 4 : 8); k++) {
      const shape = any_(rack, rng), luck = rng(), fam = SHAPES[shape].only ? '' : luck < 0.45 || slot === 'crown' ? any_(m.colors, rng) : luck < 0.7 && eager > 0.3 ? any_(wants, rng) : '';
      const own_ = pieceOf(natural(shape)), p = fam ? { ...own_, fam } : own_;
      let v = taste(m, p) + rng() * 0.9;
      theme.wishes.forEach((x, i) => { if (counts(x, p, on)) v += miss.includes(i) ? (st[i].need - st[i].have < 2 ? -9 : 0) : st[i].ok ? 0 : eager; });
      if (v > most) { most = v; best = p; }
    }
    w[slot] = best.fam === pieceOf(best.id).fam ? best.id : change(best.id, { fam: best.fam }); on.push(best);
  }
  if (rng() < 0.3) w.hair = `${own}.${any_(m.colors, rng)}`;
  const long = theme.wishes.findIndex((x) => x.t === 'long'), is = (s) => SHAPES[s].tags.includes('long');
  if (long >= 0 && is(own) === miss.includes(long)) w.hair = natural(any_((racks.hair ||= piecesFor('hair', open)).filter((s) => is(s) !== is(own)), rng));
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
  const F = all.map((x) => factsOf(x.w, x.m)), out = new Map();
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
const SEEN = { slot: 0.8, color: 0.9, mood: 0.9 }, HARD_TO_SEE = { fabric: 0.6, hand: 0.6, back: 0.65, mash: 0.6, one: 0.65, full: 0.55, cute: 0.8, wish: 0.5 }; // (wish: the podium has just said so)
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

// The child's best award in a cast: the one that says most about her look, a new one before one she has, and not the same as last
// time (used: { id: how lately, 1 = the last show }). own: awards only she can win.
function herBest(st, { used = {}, won = {}, own = [], rng }) {
  const list = [
    ...[...st.values()].filter((x) => x.lead.length === 1 && x.lead[0] === 0).map((x) => ({ id: x.id, r: x.r[0], v: weight(awardOf(x.id), x) })),
    ...own.map((x) => ({ ...x, v: OWN_V[x.id] })),
  ].map((x) => ({ ...x, v: x.v + (won[x.id] ? 0 : 0.5) - (used[x.id] || 0) + rng() * 0.3 })).sort((a, b) => b.v - a.v);
  return list[0] || null;
}
const mateLeads = (st, i, taken) => [...st.values()].filter((x) => x.lead.length === 1 && x.lead[0] === i && !taken.has(x.id) && x.id !== 'simple' && x.id !== 'full')
  .map((x) => ({ id: x.id, r: x.r[i], v: weight(awardOf(x.id), x) })).sort((a, b) => b.v - a.v);

// ---- the end of a show
export const SCHOOL = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']; // five shows are a school week, and the fifth is a ball
export const STAR_GEMS = 20; // of 25 in a week: all but one of the judges' things a day, so it takes reading the invitations
export const weekLooks = (r) => { const d = dayOf(r); return d ? (r.looks || []).slice(-d) : []; };
export const weekGems = (r) => weekLooks(r).reduce((a, l) => a + (l.g || 0), 0);
// the five classmates, in turn: the first two walk today (and the others come to the dance)
export function matesFor(r) {
  const ids = MODELS.map((m) => m.id).filter((id) => id !== (r?.model || MODELS[0].id)), s = r?.shows || 0, from = s * 3 + Math.floor(s / WEEK);
  return ids.map((_, k) => ids[(from + k * 2) % ids.length]);
}
const granted = (theme, w, m) => wishState(theme, w, m).filter((s) => s.ok).length;
// How many of the judges' things the two classmates have, next to a child who has so many of them: with all of them she is always
// first, with one missing second, and otherwise third.
export const beside = (of, has) => [of, of - 1, of - 2].filter((n) => n !== has).slice(-2);
// One classmate in a look that has just so many of them. (They are judged like she is: this only decides which look they come in.)
function dressTo(id, n, o, like) {
  const { theme, w, rng } = o, of = theme.wishes.length, had = Object.keys(w).length, open = { stars: o.stars, ball: o.ball };
  for (let k = 0; k < 40; k++) {
    const x = dressMate(id, theme, { open, racks: (o.racks ||= {}), eager: n === of ? 1.6 : 1.1, miss: shuffled([...theme.wishes.keys()], rng).slice(n), like: k < 4 ? like : null, rng, pieces: Math.min(14, Math.max(n === of ? 7 : 5, had + Math.floor(rng() * 4) - 2)) });
    if (granted(theme, x, id) === n) return x;
  }
  return null;
}
// For the younger children, only the awards that anyone can see and count: "the most flowery things", not "whose hat goes
// with the most other things" (people who saw only the pictures agreed on the first kind, and hardly on the second)
const plain = (st, size) => new Map([...st].filter(([id]) => ['kind', 'mood', 'color'].includes(awardOf(id).g) && id !== 'pop' && !(size === 'little' && id === 'gold'))); // (the littlest have no gold things)
const contests = (cast, o, easy) => (o.size === 'full' ? standings(cast, o.theme, easy) : plain(standings(cast, o.theme, easy), o.size));
// One award each, all different: what each of them has most of. (Little to wear: two of a thing will do, or one.)
function awardsFor(cast, o) {
  let best = null;
  for (const easy of factsOf(o.w).count < 6 ? [true, 1] : [false, true, 1]) {
    const st = contests(cast, o, easy), mine = herBest(st, { ...o, own: ownAwards(o.w, { ...o, mates: cast.slice(1) }) }), taken = new Set([mine?.id, mine?.r.of]), out = [];
    cast.slice(1).forEach((_, i) => { const x = mateLeads(st, i + 1, taken)[0]; if (x) { taken.add(x.id); out.push({ id: x.id, r: x.r, who: i + 1 }); } });
    if (mine) out.push({ id: mine.id, r: mine.r, who: 0 }); // (hers comes last)
    if (out.length > (best?.length ?? -1)) best = out;
    if (best.length === cast.length) break;
  }
  return best;
}

// The end of this show: who is on the podium, the awards, and at the ball the week. The same look on the same day always gives the
// same end. round: { asked, right } the first time, when it was no level check.
//   cast    she and two classmates: { id, me, m: the model, w, gems, place }
//   awards  [{ id, r: what was counted, who: in the cast }], hers last; won: the ids to save
//   ball    also: days and gems (the week's), star, and dancers (the other classmates: { id, w })
export function holdShow(r, theme, w, { stars = 0, round = null } = {}) {
  const day = dayOf(r), past = r.looks || [], rng = seeded(((r.shows || 0) * 7919 + Object.values(w).join('').split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)) >>> 0);
  const used = {};
  past.slice(-3).reverse().forEach((l, i) => { for (const id of l.a || []) used[id] = Math.max(used[id] || 0, [0.9, 0.55, 0.3][i]); });
  const size = theme.size || 'full', o = { theme, w, stars, size, ball: ballOpen(r, theme), round, past, used, won: r.aw || {}, rng }, mates = matesFor(r), me = r.model || MODELS[0].id;
  const want = shuffled(beside(theme.wishes.length, granted(theme, w, me)), rng), twin = rng() < 0.3 ? Math.floor(rng() * 2) : -1; // (now and then one picks the same thing as she did)
  let cast = null, awards = [];
  for (let k = 0; k < 50 && awards.length < 3; k++) {
    const looks = want.map((n, i) => dressTo(mates[i], n, o, i === twin ? w : null) || (cast ? null : dressMate(mates[i], theme, { rng })));
    if (looks.some((x) => !x)) continue;
    const c = [{ id: 'me', me: true, m: me, w }, ...looks.map((x, i) => ({ id: mates[i], m: mates[i], w: x }))], a = awardsFor(c, o);
    if (!cast || a.length > awards.length) { cast = c; awards = a; }
  }
  for (const c of cast) c.gems = judge(theme, c.w, c.m).gems;
  for (const c of cast) c.place = 1 + cast.filter((x) => x.gems > c.gems).length;
  const e = { day, cast, awards, won: awards.filter((a) => a.who === 0).map((a) => a.id) };
  if (size === 'little' || day < WEEK - 1) return { ...e, ball: false };
  const days = [...weekLooks(r).map((l) => l.g || 0), cast[0].gems], gems = days.reduce((a, b) => a + b, 0);
  return { ...e, ball: true, days, gems, star: gems >= STAR_GEMS, dancers: mates.slice(2).map((id) => ({ id, m: id, w: dressMate(id, theme, { open: { stars, ball: true }, racks: o.racks, pieces: 9, rng }) })) };
}

// ---- the week's gems, added up at the ball by whoever is ready for it (from this level in facts and word problems)
export const SUMS_FROM = 1.7;
// Four answers in order, the right one as often first as last: some of what a child might get instead from below, the rest from above
function among(total, below, above, rng) {
  const some = (l, n) => [...new Set(l)].filter((x) => x > 0 && x !== total).map((x) => [x, rng()]).sort((a, b) => a[1] - b[1]).slice(0, n).map((x) => x[0]);
  const low = some(below, Math.floor(rng() * 4));
  return [...low, total, ...some(above, 3 - low.length)].sort((a, b) => a - b);
}
// A sum to work out: its total, four answers (the others are near misses: one off, ten off, a number left out), and for
// after a miss how to start.
export function sumOf(parts, rng = Math.random) {
  const add = (l) => l.reduce((a, b) => a + b, 0), total = add(parts);
  const options = among(total, [total - 1, total - 10, total - Math.min(...parts), total - 2], [total + 1, total + 10, total + 2], rng);
  // first: three that are the same, or else the first three
  const at = [...parts.keys()], same = at.map((i) => at.filter((j) => parts[j] === parts[i])).find((l) => l.length > 2);
  const first = (same || at).slice(0, 3), rest = at.filter((i) => !first.includes(i)).map((i) => parts[i]);
  return { parts, total, options, all: `${parts.join(' + ')} = ${total}`, start: `${first.map((i) => parts[i]).join(' + ')} = ${add(first.map((i) => parts[i]))}. Now add ${listed(rest)}.` };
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

// ---- what a classmate says about her look, at a tap
export function compliment(id, w) {
  const m = MATES[id], f = factsOf(w);
  const p = f.on.filter((x) => x.slot !== 'hair' || x.hue).map((x) => ({ x, v: taste(m, x) })).sort((a, b) => b.v - a.v)[0];
  return p ? `I love your ${p.x.own ? 'monster' : SHAPES[p.x.shape].name}!` : 'I love your smile!';
}
