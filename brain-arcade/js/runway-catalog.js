// Royal Runway's closet (v48): everything there is to wear, about 1,700 things behind ten doors. Data only: the drawings are in
// runway-first.js, runway-clothes.js, runway-hair.js and runway-extras.js (runway-art.js puts them together), the rules in
// runway-looks.js. A door has aisles, and an aisle a list with one thing to a line:
//   key | name | kinds | moods | color it hangs in | recipe
//   kinds   what a wish can ask for: sparkle warm flower royal star sea sweet food fire magic music wings cape long
//   moods   c cute, o cool, s silly, b brave, d dreamy (for the awards)
//   color   color/second color/pattern. Everything comes in every color all the same (a "!" after it: only in this one)
//   recipe  for clothes put together from parts ("skirt neckline sleeves extras"); the others are drawn by their key
// A thing's id is its set and its key ("dr-rosegown"); the first collection's have only a name ("gown").

// ======================================================================== the small pictures (runway-kit.js I) that shirts, earrings, bags and more
// can show: key | name | many of them | kinds | moods | color
const PIC_LIST = `
heart|heart|hearts||c|red
star|star|stars|star||yellow
moon|moon|moons|star|d|yellow
sun|sun|suns||c|yellow
spark|sparkle|sparkles|sparkle||yellow
flower|flower|flowers|flower|c|pink
daisy|daisy|daisies|flower|c|white
sunflower|sunflower|sunflowers|flower||yellow
rose|rose|roses|flower|d|red
tulip|tulip|tulips|flower||pink
leaf|leaf|leaves|||green
clover|lucky clover|lucky clovers|||green
butterfly|butterfly|butterflies||c d|purple
bee|bee|bees||c|yellow
ladybug|ladybug|ladybugs||c|red
cloud|cloud|clouds||d|white
bolt|lightning|lightning bolts||b o|yellow
drop|raindrop|raindrops|||blue
flake|snowflake|snowflakes||d|sky
rainbow|rainbow|rainbows||c d|rainbow!
planet|planet|planets|star|o|purple
rocket|rocket|rockets|star|o|red
ufo|flying saucer|flying saucers|star|s|silver
cat|kitty|kitties||c|orange
bunny|bunny|bunnies||c|white
bear|bear|bears||c|brown
fox|fox|foxes||c o|orange
frog|frog|frogs||s|green
owl|owl|owls||c|brown
uni|unicorn|unicorns|magic|c d|pink
paw|paw print|paw prints||c|brown
fish|fish|fish|sea||orange
whale|whale|whales|sea|c|blue
shell|seashell|seashells|sea||pink
starfish|starfish|starfish|sea||orange
anchor|anchor|anchors|sea|o|blue
cherry|cherry|cherries|sweet|c|red
berry|strawberry|strawberries|sweet|c|red
melon|watermelon|watermelons|sweet|s|red
lemon|lemon|lemons|food||yellow
pine|pineapple|pineapples|sweet|s|yellow
avocado|avocado|avocados|food|s|green
pizza|pizza|pizza slices|food|s|yellow
donut|donut|donuts|sweet|s|pink
cupcake|cupcake|cupcakes|sweet|c|pink
icecream|ice cream|ice cream cones|sweet|c|pink
lolly|lollipop|lollipops|sweet||pink
candy|candy|candies|sweet||pink
cookie|cookie|cookies|sweet||brown
mushroom|mushroom|mushrooms||s|red
crown|crown|crowns|royal||yellow
gem|jewel|jewels|sparkle royal||purple
key|golden key|keys|||gold
bow|bow|bows||c|pink
note|music note|music notes|music||purple
notes|song|songs|music||blue
flame|flame|flames|fire|b|orange
potion|potion|potions|magic||purple
pumpkin|pumpkin|pumpkins||s|orange
feather|feather|feathers||d|teal
smile|smiley|smileys||s|yellow
ghost|ghost|ghosts||s|white
balloon|balloon|balloons||c|red
gift|present|presents||c|red
bell|bell|bells|||gold
camera|camera|cameras||o|black
apple|apple|apples|sweet||red
clock|clock|clocks|||teal
book|book|books|||blue
eye|eyeball|eyeballs||s|green
cactus|cactus|cactuses||o|green
snowman|snowman|snowmen||c|white`;
const rows = (text) => text.trim().split('\n').map((l) => l.split('|').map((x) => x.trim()));
export const PICS = Object.fromEntries(rows(PIC_LIST).map(([k, name, many, tags, moods, color]) => [k, { name, many, tags, moods, color }]));

// ======================================================================== the first collection (v42 - v45). set: the show that opens it, with its stars
const S = (slot, name, tags, color, more = {}) => ({ slot, name, tags: tags ? tags.split(' ') : [], color, art: ['first'], ...more });
export const FIRST = {
  gown: S('dress', 'ball gown', 'royal', 'pink'), party: S('dress', 'party dress', '', 'red'), petal: S('dress', 'petal dress', 'flower', 'purple'), cozy: S('dress', 'snow coat', 'warm', 'blue'),
  starry: S('dress', 'starry gown', 'star sparkle', 'night'), tutu: S('dress', 'tutu', '', 'pink'), mermaid: S('dress', 'mermaid gown', 'sea sparkle', 'teal', { set: 'mermaid' }),
  cupcake: S('dress', 'cupcake dress', 'sweet', 'pink', { set: 'candy' }), flame: S('dress', 'flame gown', 'fire', 'red', { set: 'dragon' }), robe: S('dress', 'magic robe', 'magic', 'purple', { set: 'magic' }),
  popstar: S('dress', 'pop star suit', 'music sparkle', 'pink', { set: 'pop' }), grand: S('dress', 'grand ball gown', 'royal sparkle', 'blue', { set: 'ball' }),
  waves: S('hair', 'long waves', 'long', 'natural'), straight: S('hair', 'long straight hair', 'long', 'natural'), pony: S('hair', 'high ponytail', 'long', 'natural'), braids: S('hair', 'long braids', 'long', 'natural'),
  buns: S('hair', 'space buns', '', 'natural'), puffs: S('hair', 'two puffs', '', 'natural'), curls: S('hair', 'big curls', '', 'natural'), bob: S('hair', 'short bob', '', 'natural'), updo: S('hair', 'royal bun', 'royal', 'natural'),
  short: S('hair', 'spiky short hair', '', 'natural'), ringlets: S('hair', 'ball curls', 'long royal', 'natural', { set: 'ball' }),
  tiara: S('crown', 'tiara', 'royal sparkle', 'yellow', { metal: true }), crown: S('crown', 'royal crown', 'royal', 'yellow', { metal: true }), wreath: S('crown', 'flower crown', 'flower', 'pink'), ice: S('crown', 'ice crown', 'royal sparkle', 'blue'),
  muffs: S('crown', 'fuzzy earmuffs', 'warm', 'pink'), bow: S('crown', 'big bow', '', 'red'), stars: S('crown', 'star headband', 'star', 'yellow', { metal: true }), antlers: S('crown', 'flower antlers', 'flower', 'pink'),
  shells: S('crown', 'shell crown', 'sea royal', 'pink', { set: 'mermaid' }), cone: S('crown', 'ice cream hat', 'sweet', 'pink', { set: 'candy' }), horns: S('crown', 'dragon horns', 'fire', 'red', { set: 'dragon' }),
  wizard: S('crown', 'wizard hat', 'magic star', 'purple', { set: 'magic' }), headset: S('crown', 'headphones', 'music', 'pink', { set: 'pop' }),
  starcrown: S('crown', 'star crown', 'royal star sparkle', 'yellow', { set: 'ball', metal: true, grand: true }), // a Star of the Ball's own
  butterfly: S('back', 'butterfly wings', 'wings', 'orange'), fairy: S('back', 'fairy wings', 'wings sparkle', 'pink'), angel: S('back', 'feather wings', 'wings', 'white'), cape: S('back', 'royal cape', 'cape royal', 'red'),
  furcape: S('back', 'fur cape', 'cape warm', 'blue'), starcape: S('back', 'star cape', 'cape star', 'night'), fins: S('back', 'sea wings', 'wings sea', 'teal', { set: 'mermaid' }), sweetpack: S('back', 'candy backpack', 'sweet', 'pink', { set: 'candy' }),
  batwings: S('back', 'dragon wings', 'wings fire', 'red', { set: 'dragon' }), broom: S('back', 'flying broom', 'magic', 'purple', { set: 'magic' }), guitar: S('back', 'guitar', 'music', 'red', { set: 'pop' }), train: S('back', 'royal train', 'cape royal', 'purple', { set: 'ball' }),
  flats: S('shoes', 'dancing shoes', '', 'pink'), glass: S('shoes', 'glass slippers', 'sparkle royal', 'blue'), fuzzy: S('shoes', 'fuzzy boots', 'warm', 'white'), boots: S('shoes', 'tall boots', '', 'brown'), slippers: S('shoes', 'flower slippers', 'flower', 'green'),
  kicks: S('shoes', 'star sneakers', 'star', 'purple'), sandals: S('shoes', 'shell sandals', 'sea', 'teal', { set: 'mermaid' }), candyboots: S('shoes', 'candy boots', 'sweet', 'pink', { set: 'candy' }), claws: S('shoes', 'dragon boots', 'fire', 'green', { set: 'dragon' }),
  curly: S('shoes', 'wizard shoes', 'magic', 'purple', { set: 'magic' }), disco: S('shoes', 'light-up boots', 'sparkle music', 'silver', { set: 'pop' }), heels: S('shoes', 'ballroom shoes', 'sparkle', 'yellow', { set: 'ball', metal: true }),
  wand: S('hand', 'star wand', 'star sparkle magic', 'yellow', { metal: true }), bouquet: S('hand', 'bouquet', 'flower', 'pink'), fan: S('hand', 'lace fan', 'royal', 'red'), parasol: S('hand', 'parasol', 'royal', 'teal'), teacup: S('hand', 'teacup', 'warm', 'white'),
  lantern: S('hand', 'star lantern', 'star', 'yellow', { metal: true }), cocoa: S('hand', 'hot cocoa', 'warm sweet', 'red'), shellwand: S('hand', 'shell wand', 'sea magic', 'pink', { set: 'mermaid' }), lolly: S('hand', 'giant lollipop', 'sweet', 'rainbow', { set: 'candy' }),
  egg: S('hand', 'dragon egg', 'fire', 'green', { set: 'dragon' }), book: S('hand', 'spell book', 'magic', 'purple', { set: 'magic' }), mic: S('hand', 'microphone', 'music sparkle', 'pink', { set: 'pop', metal: true }), mask: S('hand', 'party mask', 'royal', 'purple', { set: 'ball', metal: true }),
  pearls: S('neck', 'pearl necklace', 'royal sea', 'white'), scarf: S('neck', 'wool scarf', 'warm', 'red'), locket: S('neck', 'star necklace', 'star sparkle', 'yellow', { metal: true }), jewels: S('neck', 'jewel necklace', 'royal sparkle', 'blue'), ribbon: S('neck', 'ribbon bow', '', 'pink'),
  lei: S('neck', 'flower necklace', 'flower', 'orange'), shellneck: S('neck', 'shell necklace', 'sea', 'teal', { set: 'mermaid' }), candyneck: S('neck', 'candy necklace', 'sweet', 'rainbow', { set: 'candy' }), amulet: S('neck', 'fire amulet', 'fire sparkle', 'red', { set: 'dragon' }),
  potion: S('neck', 'potion necklace', 'magic', 'purple', { set: 'magic' }), noteneck: S('neck', 'music necklace', 'music', 'pink', { set: 'pop', metal: true }), sash: S('neck', 'royal sash', 'royal', 'blue', { set: 'ball' }),
  monster: S('friend', 'your monster', '', 'natural', { own: true }), // the monster the child is raising
  kitty: S('friend', 'kitty', '', 'natural', { e: '🐈' }), bunny: S('friend', 'bunny', '', 'natural', { e: '🐇' }), fox: S('friend', 'fox', '', 'natural', { e: '🦊' }), owl: S('friend', 'owl', 'magic', 'natural', { e: '🦉' }),
  penguin: S('friend', 'penguin', '', 'natural', { e: '🐧' }), bluebug: S('friend', 'butterfly', '', 'natural', { e: '🦋' }), frog: S('friend', 'frog prince', 'royal', 'natural', { e: '🐸' }), hedgehog: S('friend', 'hedgehog', '', 'natural', { e: '🦔' }),
  swan: S('friend', 'swan', 'royal', 'natural', { e: '🦢' }), ladybug: S('friend', 'ladybug', '', 'natural', { e: '🐞' }), unicorn: S('friend', 'unicorn', 'magic', 'natural', { e: '🦄' }), turtle: S('friend', 'sea turtle', 'sea', 'natural', { e: '🐢', set: 'mermaid' }),
  octopus: S('friend', 'octopus', 'sea', 'natural', { e: '🐙', set: 'mermaid' }), bee: S('friend', 'honey bee', '', 'natural', { e: '🐝', set: 'candy' }), dragon: S('friend', 'baby dragon', 'fire', 'natural', { e: '🐲', set: 'dragon' }),
  bat: S('friend', 'little bat', 'magic', 'natural', { e: '🦇', set: 'magic' }), parrot: S('friend', 'singing parrot', 'music', 'natural', { e: '🦜', set: 'pop' }), dove: S('friend', 'white dove', '', 'natural', { e: '🕊️', set: 'ball' }),
  snowfall: S('magic', 'falling snow', '', 'white'), sparkles: S('magic', 'sparkles', 'sparkle', 'yellow', { metal: true }), petals: S('magic', 'flower petals', 'flower', 'pink'), lovehearts: S('magic', 'floating hearts', '', 'red'),
  shooting: S('magic', 'shooting stars', 'star sparkle', 'blue'), fireflies: S('magic', 'fireflies', 'sparkle', 'yellow'), bubbles: S('magic', 'bubbles', 'sea', 'teal', { set: 'mermaid' }), candyrain: S('magic', 'candy rain', 'sweet', 'rainbow', { set: 'candy' }),
  embers: S('magic', 'dragon fire', 'fire', 'orange', { set: 'dragon' }), swirls: S('magic', 'magic swirls', 'magic sparkle', 'purple', { set: 'magic' }), melody: S('magic', 'music notes', 'music', 'pink', { set: 'pop' }), confetti: S('magic', 'confetti', '', 'rainbow', { set: 'ball' }),
};

// ...and what they feel like, in the words of people who saw only the pictures (blind votes, v46)
const FELT = {
  cute: 'party tutu cozy cupcake curls braids buns puffs muffs bow butterfly angel sweetpack flats fuzzy slippers candyboots cocoa teacup lolly ribbon candyneck kitty bunny penguin hedgehog ladybug owl octopus frog fox turtle bee bluebug monster lovehearts',
  cool: 'popstar pony bob short straight headset batwings guitar boots kicks disco mic fox dragon bat parrot',
  silly: 'cupcake puffs antlers cone horns sweetpack candyboots curly lolly frog octopus parrot penguin monster confetti',
  brave: 'flame short horns cape batwings boots claws amulet sash bat dragon embers',
  dreamy: 'gown starry waves fairy angel swan dove unicorn snowfall petals fireflies bubbles',
};
for (const [m, l] of Object.entries(FELT)) for (const k of l.split(' ')) (FIRST[k].moods ||= []).push(m);

// ======================================================================== the doors and their aisles. first: what of the first collection hangs there, set: the new
// things' set (its drawings), pics: one of each small picture, called name(picture)
const A = (id, name, slot, first, set, list = '', more = {}) => ({ id, name, slot, first: first ? first.split(' ') : [], set, list, ...more });
export const DOORS = [
  { id: 'outfit', icon: '👗', name: 'Outfits', ask: 'What will you wear?', aisles: [
    A('gowns', 'Gowns', 'dress', 'gown starry petal grand mermaid flame', 'dr', `
rosegown|rose gown|flower royal|d|pink|ballrose sweet none rosette
palacegown|palace gown|royal||purple|ballswag band puff off,gem
cloudgown|cloud gown||c d|white|ballcloud sweet none featherneck
starlight|starlight gown|star sparkle|d|night|ballstar sweet glove glints
lacegown|lace gown|royal|d|lilac|balllace boat sheer rim,sash
ribbongown|ribbon gown|royal||blue|ballopen square juliet sash,gem
layercake|layer cake gown|sweet|c s|pink|tierball sweet puff bow
sunbeam|sunbeam gown|royal|c|yellow|goresball square puff gold,sun
feathergown|feather gown|royal|d|white|feather sweet none featherneck,thin
leafgown|garden gown|flower|d|green|leafy sweet none leaves,flowers
wavegown|ocean wave gown|sea|d|teal|trumpetfrill one none sash
redcarpet|movie star gown|sparkle|o|red|trumpet sweet glove glints
dancegown|dancing gown|||orange|highlow vee flutter sash
fairytale|fairy tale gown|flower|d|lilac|hanky sweet flutter flowers
giantrose|giant rose gown|flower|s|red|rose sweet none leaves
jellygown|jellyfish gown|sea|d s|purple|jelly sweet none rim
pumpkingown|pumpkin gown||c s|orange|pumpkin scoop puff leaves
icicle|icicle gown|sparkle royal|b d|sky|shard vee long spikes,gem
swirlgown|swirl gown||s|hotpink/white|spiral halter none thin
bowgown|gown of bows||c|pink|bows sweet puff chestbow
hoopgown|hoop gown|royal||mint|hoop square big rim,sash
rufflegown|ruffle gown||c|peach|tierlong scoop ruffle bow
sunsetgown|sunset gown||d|orange/hotpink|maxi halter none gold
castlegown|castle gown|royal|b|wine/gold|gores high bell goldrim,gold
moongown|moon gown|star magic|d|silver|goresball vee sheer moon,gold
shellgown|seashell gown|sea royal||peach|scallop sweet none rim
fringegown|fringe gown||o|red|fringe band none thin
webgown|spider web gown||b s|black/silver|ball vee bell webs
snowgown|snowy gown|warm royal|d|white|ball boat fur fur,sash
songgown|song gown|music|d|purple/white|ball sweet puff sash,@note
butterflygown|butterfly gown||c d|sky|ball sweet flutter sash,@butterfly
spacegown|outer space gown|star|o|night|ball band glove glints,@planet
flakegown|snowflake gown||d|blue/white|ball vee long sash,@flake
heartgown|queen of hearts gown|royal|s|red/white|ball square juliet goldrim,@heart
keygown|secret key gown||d|forest/gold|ball high long gold,@key
swangown|swan gown||d|white|feather one none sash
petalgown|tulip gown|flower||hotpink|tulip sweet none leaves,rosette
patchgown|patchwork gown||c s|rainbow//patchwork|gores square puff rim
stripegown|striped gown||o|black/white/vstripes|gores band none off,sash
jewelgown|treasure gown|sparkle royal|b|gold|ballswag square long gem,@gem
`),
    A('dresses', 'Dresses', 'dress', 'party tutu cupcake', 'dr', `
twirl|twirl dress||c|teal|skater scoop short sash
sundress|sunny day dress|flower|c|yellow|swing square flutter flowers
sailordress|sailor dress|sea|c|white/blue|pleat crew short sailor,@anchor
schooldress|school dress|||forest|pleat crew short whitecollar,bowtie
buttondress|button dress|||peach/brown|aline crew short collar,buttons
heartdress|heart dress||c|pink/red|skater sweet puff heart,@heart
stardress|star dress|star|o|blue/yellow|skater halter none star,@star
moondress|moonlight dress|star|d|night/yellow|aline vee flutter moon,@moon
berrydress|strawberry dress|sweet|c|pink/white|skater square puff sash,@berry
cherrydress|cherry dress|sweet|c|white/red|swing sweet none rim,@cherry
lemondress|lemon dress|food|c|sky/white|aline square none sash,@lemon
melondress|watermelon dress|sweet|s|green/hotpink|bubble scoop none rim,@melon
daisydress|daisy dress|flower|c|mint/white|skater sweet puff sash,@daisy
sunflowerdress|sunflower dress|flower||brown/yellow|swing square flutter sash,@sunflower
butterflydress|butterfly dress||c d|lilac/white|hanky vee flutter sash,@butterfly
catdress|kitty dress||c|hotpink/white|skater crew short collar,@cat
bunnydress|bunny dress||c|lilac/white|aline crew puff collar,@bunny
frogdress|froggy dress||s|green/yellow|bubble crew short bow,@frog
rainbowdress|rainbow cloud dress||c d|sky/white|skater crew short sash,@rainbow
beedress|bumblebee dress||c s|yellow/black/sailorstripes|bubble boat puff sash
bugdress|ladybug dress||c s|red/black/bigdots|bubble crew puff collar
leoparddress|leopard dress||o|tan//leopard|mini boat long thin
plaiddress|plaid dress||o|red//plaid|pleat crew long collar,buttons
picnicdress|picnic dress||c|red/white/gingham|apron square puff bib
dottydress|dotty dress||c|white/black/bigdots|swing halter none dsash
discodress|disco dress|sparkle music|o|silver//sequins|mini band none studs
zebradress|zebra dress||o s|white/black/zebra|mini one none thin
checkerdress|checkerboard dress||o|black/white/checkers|skater crew short sash
bubbledress|bubble skirt dress||c|hotpink|bubble sweet none bigbow
tulipdress|tulip dress|flower|c|red|tulip sweet none leaves
fringedress|fringe dress||o|orange|fringe vee none sash
wrapdress|wrap dress|||purple|slant vee flutter sash
sweaterdress|sweater dress|warm|c|wine//knit|aline high long thin
jumperdress|jumper dress||c|blue/white|pleat square short pocket,buttons
bakerdress|baker dress|sweet|c|sky/white|apron crew puff bib,@cupcake
clouddress|fluffy cloud dress||c d|white/sky|cloud sweet none rim
leafdress|leaf fairy dress||d|green|leafy halter none leaves
icedress|ice dress|sparkle|b|sky/white|shard band none glints
swantutu|swan tutu||d|white|tutuflat sweet none featherneck
ballettutu|ballet tutu||d|pink|tutuflat sweet none rim
startutu|star tutu|star sparkle|d|purple/yellow|tutuflat sweet none star,glints
rosetutu|rose tutu|flower|d|red/pink|tutuflat sweet none rosette
icedancer|ice dancer dress|sparkle|o|blue/white|mini high long glints
cheerdress|cheer dress||o|red/white|pleat crew none number
tennisdress|tennis dress||o|white/green|pleat vee none stripes
ribbondress|dress of ribbons||c|rainbow|strips sweet none bow
birthdaydress|birthday dress||c|pink/yellow|tier square puff bigbow,@balloon
presentdress|present dress||s|red/yellow|skater sweet none bigbow,vlines
lacydress|lacy dress||d|white|scallop boat sheer sash
herodress|hero dress||b|blue/red|skater crew long star,sash
piratedress|pirate dress||b|black/red|hanky square ruffle laces,off
witchdress|witch dress|magic|s|black/purple|hanky vee bell laces
rodeodress|rodeo dress||b o|tan/red|skater vee fringe collar,sash
jeandress|jean dress||o|blue|denim square none goldbuttons
songdress|music dress|music|c|black/white|skater sweet puff sash,@notes
rocketdress|rocket dress|star|o|night/red|aline crew short collar,@rocket
fishdress|goldfish dress|sea|s|sky/orange|swing scoop none sash,@fish
snowmandress|snowman dress|warm|c|red/white|skater high fur fur,@snowman
mushdress|mushroom dress||s|red/white/bigdots|bubble scoop puff frillneck
ghostdress|ghost dress||s|black/white|aline crew bell collar,@ghost
firedress|campfire dress|fire|b|black/orange|hanky one none sash,@flame
donutdress|donut dress|sweet|s|pink/brown|bubble crew short collar,@donut
candydress|candy cane dress|sweet|c|red/white/candystripes|tieralt sweet puff bow
storydress|storybook dress||c|teal/yellow|swing crew puff collar,@book
patchdress|patchwork dress||c s|rainbow//patchwork|aline crew short collar
paintdress|paint splash dress||s|white/hotpink/splash|swing crew short thin
tiedyedress|tie-dye dress||o|rainbow//tiedye|swing scoop flutter thin
petticoat|dress with petticoats||c|mint/white|petticoat square puff laces
twotierdress|two-color dress||o|hotpink/orange|tieralt halter none sash
leafyvine|vine dress|flower|d|green/pink/vineprint|midi sweet flutter flowers
goldlace|dress with gold trim|royal||wine/gold|midi square long goldrim,gold
unidress|unicorn dress|magic|c d|white/pink|skater sweet flutter sash,@uni
pumpkindress|harvest dress||c|orange/green|tier scoop short collar,@pumpkin
`),
    A('costumes', 'Costumes', 'dress', 'popstar robe cozy', 'su', `
spacesuit|space suit|star|b o|white/blue|jogger high long space
herosuit|superhero suit||b|red/yellow|slim crew long hero
knightsuit|knight armor|royal|b|silver/blue|slim high long knight
piratesuit|pirate suit||b s|red/white|knee vee puff pirate
robotsuit|robot suit||s|silver/teal|straight high long robot
firesuit|firefighter suit|fire|b|orange/yellow|straight high long firestripes
racesuit|race car suit||o|blue/yellow|slim high long race
divesuit|diving suit|sea|o|teal/yellow|slim high long dive
bandsuit|marching band suit|music|o|red/white|straight high long band
magicsuit|magician suit|magic|o|black/red|straight vee long magician
clownsuit|clown suit||s|rainbow|harem crew balloon clown
chefsuit|chef suit|food|s|white/red|straight high long chef
explorersuit|explorer suit||b|tan/brown|shorts vee short explorer
soccersuit|soccer uniform||o|green/white|shorts crew short sporty
gymsuit|gym leotard|sparkle|o|purple/white|leo scoop long gym
swimsuit|swimsuit|sea||hotpink/yellow|leo square none swim
catpjs|kitty pajamas|warm|c|orange/white|jogger crew long belly,cattail
bunnypjs|bunny pajamas|warm|c|pink/white|jogger crew long belly,bunnytail
bearpjs|bear pajamas|warm|c|brown/tan|jogger crew long belly
foxpjs|fox pajamas|warm|c|ginger/white|jogger crew long belly,foxtail
pandapjs|panda pajamas|warm|c|white/black|jogger crew long panda
frogpjs|frog pajamas|warm|c s|green/mint|jogger crew long belly
dinopjs|dinosaur pajamas|warm|c s|green/yellow|jogger crew long belly,dinotail
sharkpjs|shark pajamas|warm sea|s|blue/white|jogger crew long belly,sharktail
beepjs|bee pajamas|warm|c s|yellow/black|jogger crew long beestripes
cowpjs|cow pajamas|warm|s|white/black/cowprint|jogger crew long belly
unipjs|unicorn pajamas|warm magic|c d|white/pink|jogger crew long belly,unitail
penguinpjs|penguin pajamas|warm|c|night/white|jogger crew long bigbelly
monsterpjs|monster pajamas|warm|s|purple/green|jogger crew long monster
ladybugpjs|ladybug pajamas|warm|c|red/black/bigdots|jogger crew long zip
cloudpjs|cloud pajamas|warm|c d|sky/white/cloudprint|straight crew long collar,buttons
starpjs|star pajamas|warm star|c d|night/yellow/bigstars|straight crew long collar,buttons
heartpjs|heart pajamas|warm|c|pink/red/bighearts|straight crew long collar,buttons
snowsuit|snow suit|warm|c|hotpink/white|jogger high long quilt
jumpsuit|jumpsuit||o|teal/gold|wide vee none gold
discosuit|disco jumpsuit|sparkle music|o s|purple/silver|flare vee bell glints,gold
romper|romper||c|yellow/white|shorts sweet none bow,buttons
flowerromper|flower romper|flower|c|mint/pink|shorts square flutter flowers
bonesuit|glowing bones suit||s|black/white|slim crew long bones
eggsuit|egg suit|food|s|white/yellow|short crew none egg
`),
    A('tees', 'Picture shirts', 'top', '', 'tee', '', { pics: (x) => `${x.name} shirt` }),
    A('tops', 'Tops', 'top', '', 'tp', `
tank|tank top|||teal|scoop hip none rim
croptop|crop top||o|hotpink|crew crop short
halter|halter top|||orange|halter hip none rim
tubetop|tube top||o|purple/white|band crop none chestbow
offtop|ruffle shoulder top||c|white/pink|band hip none off
bowblouse|bow blouse||c|white/pink|crew hip puff neckbow
sailortop|sailor top|sea|c|white/blue|crew hip short sailor
laceup|lace-up top||b|brown/tan|square hip ruffle laces
sweater|sweater|warm||red|crew loose long knit
cablesweater|big knit sweater|warm|c|tan//knit|high loose balloon knit
starsweater|star sweater|warm star|c|night/yellow|crew loose long knit,star
heartsweater|heart sweater|warm|c|pink/red|crew loose long knit,heart
striped|striped shirt|||white/blue|crew hip long stripes
belltop|bell sleeve top||d|peach|vee hip bell rim
feathertop|feather top||d|white|sweet hip none featherneck
flowertop|flower top|flower|c|pink/white|sweet hip flutter flowers
leaftop|leaf top||d|green|sweet hip none leaves
spiketop|spiky top||b|purple/silver|high hip long spikes
suspendertop|suspender shirt||s|white/red|crew hip short suspenders,bowtie
tieshirt|shirt and tie|||sky/night|crew hip long pointed,tie
bibshirt|frilly blouse|royal|c|white|high hip juliet bib
goldshirt|shirt with gold buttons|royal||night|high hip long goldbuttons
peplum|peplum top|||red/white|sweet peplum none thin
peplumbow|big bow top||c|hotpink|square peplum puff chestbow
tunic|tunic||b|forest/brown|vee tunic long thin
hoodie|hoodie||o|teal|crew loose long over:hoodie
turtleneck|turtleneck|warm||wine|high hip long over:turtle
polo|polo shirt|||green/white|crew hip short over:polo
blouse|school blouse|||white/sky|crew hip long over:blouse
jersey|sports jersey||o|red/white|crew loose short over:jersey
lettersweater|letter sweater|warm|o|blue/yellow|crew loose long over:varsity
flannel|plaid flannel|warm||red/yellow|crew loose long over:plaidshirt
breastplate|armor top|royal|b|silver/blue|high waist short over:armor
corset|corset top|royal||wine/gold|sweet waist none over:corset
wraptop|wrap top|||peach|vee hip flutter over:wrap
sequintop|sequin top|sparkle|o|gold/white|scoop hip none over:sequin
fringetop|fringe top||o|orange/yellow|boat hip none over:fringetop
puffervest|puffer vest|warm|o|orange/night|high loose none over:puffer
layeredtop|two-in-one shirt||o|white/purple|crew hip long over:layered
swimtop|swim shirt|sea|o|sky/hotpink|high hip long over:swim
vesttop|vest and tie|music|o|black/red|vee hip long over:suitvest
`),
    A('skirts', 'Skirts', 'bottom', '', 'bo', `
miniskirt|mini skirt||o|red|mini
twirlskirt|twirl skirt||c|pink|skater
pleatskirt|pleated skirt||o|night/white|pleat
longpleats|long pleated skirt|||tan|pleatlong
plaidskirt|plaid skirt||o|red//plaid|pleat dark
ruffleskirt|ruffle skirt||c|lilac|tier
stripeskirt|striped skirt|||teal/yellow|gores
bubbleskirt|bubble skirt||c|hotpink|bubble
tulipskirt|tulip skirt|flower|c|yellow|tulip
longskirt|long skirt|||purple|maxi
dipskirt|dip skirt||o|orange|highlow
fairyskirt|fairy skirt||d|mint|hanky
tutuskirt|tutu skirt||c d|pink|tutuflat
featherskirt|feather skirt||d|white|feather
leafskirt|leaf skirt||d|green|leafy
shellskirt|seashell skirt|sea||teal|scallop
fringeskirt|fringe skirt||o|red|fringe
cloudskirt|cloud skirt||c d|white|cloud
starskirt|starry skirt|star|d|night/yellow|starhem
pencilskirt|pencil skirt||o|black|pencil
jellyskirt|jellyfish skirt|sea|d s|purple|jelly
roseskirt|rose skirt|flower|d|red|rose
pumpkinskirt|pumpkin skirt||s|orange|pumpkin
ribbonskirt|ribbon skirt||c|rainbow|strips
wrapskirt|wrap skirt|||peach|slant
icicleskirt|icicle skirt|sparkle|b|sky|shard
swirlskirt|swirl skirt||s|blue/white|spiral
bowskirt|skirt of bows||c|lilac|bows
jeanskirt|jean skirt||o|blue|denim
beachwrap|beach wrap||o|teal//vineprint|sarong
apronskirt|apron skirt|||sky/white|apron
hoopskirt|hoop skirt|royal||peach|hoop
ballskirt|ball gown skirt|royal|d|purple|ball
laceskirt|lace skirt|royal|d|white|balllace
layerskirt|two-color ruffles||c|yellow/orange|tieralt
bigtier|big ruffle skirt||c|mint|tierball
petticoats|petticoat skirt||c|red/white|petticoat
jumperskirt|overall skirt||c|blue|skater bib
leopardskirt|leopard skirt||o|tan//leopard|mini dark
galaxyskirt|galaxy skirt|star|d|purple//galaxyprint|midi
mermaidskirt|mermaid skirt|sea|d|teal//dinoscales|trumpetfrill
`),
    A('pants', 'Pants', 'bottom', '', 'bo', `
jeans|jeans|||blue|straight jeans
skinnyjeans|skinny jeans||o|night|slim jeans
rippedjeans|ripped jeans||o|sky|straight ripped
patchjeans|patch jeans||c|blue|straight patches
bellbottoms|bell-bottoms|music|o|orange/yellow|flare bells
widepants|wide pants|||wine|wide
cargopants|cargo pants||b|forest/tan|straight cargo
trackpants|track pants||o|black/white|jogger sport
sweatpants|sweatpants|warm||silver|jogger cuffs
leggings|leggings|||purple|slim nowaist
starleggings|star leggings|star|o|night/yellow|slim stars
scaleleggings|dragon leggings|fire|b|red/orange|slim scales
geniepants|genie pants|magic|d|teal/gold|harem goldcuffs
shorts|shorts|||tan|shorts hem
jeanshorts|jean shorts||o|blue|short denimshort
gymshorts|gym shorts||o|red/white|shorts sport
bloomers|bloomers||c|white|bloom lace
bowpants|bow pants||c|pink/hotpink|capri bows
rufflepants|ruffle pants||s|yellow/orange|slim ruffles
laceshorts|lace shorts||c|lilac|short lace
rodeopants|rodeo pants||b|brown/tan|straight fringes
sparklepants|sparkle pants|sparkle|o|gold|slim sparkle
skatepants|skate pants||o b|green/orange|shorts kneepads
overalls|overalls||c|blue|straight bib,jeans
shortalls|short overalls||c|yellow/white|short bib,hem
stripepants|striped pants||s|black/white/vstripes|flare
clownpants|dotty pants||s|yellow/red/bigdots|harem
camopants|camo pants||b|green//camo|straight cargo
snowpants|snow pants|warm||hotpink/white|jogger hem
plaidpants|plaid pants|music|o|red//plaid|slim cuffs
leopardpants|leopard pants||o|tan//leopard|slim dark
suitpants|dress pants|royal||black/silver|straight dark
flowerpants|flower pants|flower|c|white/pink/blossoms|wide
partypants|disco pants|sparkle music|s|silver//sequins|flare
zebrapants|zebra pants||s|white/black/zebra|flare
kneepants|knee pants||b|brown|knee cuffs
`),
    A('jackets', 'Jackets', 'jacket', '', 'jk', `
jeanjacket|jean jacket||o|blue/yellow|hip long denim
rockjacket|rock star jacket|music|o b|black|crop long moto
teamjacket|team jacket||o|red/white|hip long rib,letter
puffer|puffer jacket|warm|o|teal|hip balloon quilt,zip
furcoat|fluffy coat|warm|c|pink|long fur furry,furcollar
blazer|blazer|||night|hip long lapel,pockets
tailcoat|tailcoat|music royal|o|black/red|tails long llapel
longcoat|long coat|||tan/brown|long long lapel,buttons,pockets
raincoat|raincoat||c|yellow|long long hood,toggles,pockets
zipjacket|zip-up hoodie||o|purple/white|hip long hood,zip
cardigan|cardigan|warm|c|peach/white|hip long rib,buttons
bolero|lace jacket||d|white|round sheer lace
partyjacket|party jacket||c|hotpink|round puff llapel
bandjacket|band leader jacket|music royal|o|red|crop long gold
fringejacket|fringe jacket||o b|brown/tan|crop fringe fringe
poncho|poncho|warm||orange/yellow|poncho none
capelet|little cape|||red/white|capelet none
furcapelet|fluffy little cape|warm|c|white/pink|capelet none fur
shawl|shawl||d|lilac/white|shawl none
sparklejacket|sparkle jacket|sparkle music|o|silver|crop long sparkle,llapel
starjacket|star jacket|star|o|night|hip long stars,zip
rainbowjacket|rainbow stripe jacket||c|white/red|hip long rainbow,zip
patchvest|patch vest||o|blue|crop none denim,badge
furvest|fluffy vest|warm|c|tan|hip none furry
puffvest|puffy vest|warm||green|hip none quilt,zip
labcoat|science coat||o|white/sky|long long lapel,pockets,buttons
dufflecoat|toggle coat|warm|c|forest/tan|long long hood,toggles
wizardcoat|wizard coat|magic star|d|purple/gold|floor bell stars,llapel
queencoat|royal coat|royal warm|b|red|floor long furcollar,furhem
snowcoat|snow queen coat|warm sparkle|d|sky|long fur furcollar,sparkle
trackjacket|track jacket||o|green/white|hip long rib,zip
kimonowrap|flowy jacket|flower|d|teal/pink/blossoms|long bell shawl
leopardcoat|leopard coat|warm|o|tan/black/leopard|long long furcollar
checkerjacket|checkerboard jacket||o|black/white/checkers|crop long zip,rib
moonjacket|moon jacket|star|o|silver/blue|crop balloon quilt,badge
`),
    A('belts', 'Belts', 'belt', '', 'bt', `
ribbonbelt|ribbon belt||c|pink
wide|wide belt||o|brown
chain|chain belt||o|gold
pearlbelt|pearl belt|royal sea||white
flowerbelt|flower belt|flower|c|pink/white
starbelt|star belt|star|o|yellow
heartbelt|heart belt||c|red
moonbelt|moon belt|star magic|d|silver
crownbelt|crown belt|royal||gold
gembelt|jewel belt|sparkle royal||purple
rope|rope belt||b|tan
tools|tool belt||b|brown
corsetbelt|corset belt||b|black
studs|studded belt|music|o|black
coins|coin belt||d|gold
bowback|giant bow belt||c|hotpink
double|double belt||o|brown/black
leafbelt|leaf belt|||green
shellbelt|seashell belt|sea||peach
hero|hero belt||b|yellow
furbelt|fluffy belt|warm|c|white
candybelt|candy belt|sweet|c|pink
belts8|champion belt||b s|gold
`),
  ] },
  { id: 'hair', icon: '💇', name: 'Hair', ask: 'How will you do your hair?', aisles: [
    A('longhair', 'Long hair', 'hair', 'waves straight ringlets', 'hr', `
hime|straight hair with bangs|long|c|natural
floor|hair to the floor|long royal|d|natural
seawaves|mermaid waves|long sea|d|natural
hollywood|movie star waves|long|o|natural
halfbun|half-up bun|long|o c|natural
halfbow|half-up bow|long|c|natural
bigcurls|big long curls|long||natural
wolfcut|rock star hair|long|o|natural
flicks|flipped ends|long|o|natural
overshoulder|hair over one shoulder|long|d|natural
jellyfish|jellyfish hair|long|s|natural
locs|long locs|long|o|natural
boxbraids|many little braids|long|o|natural
flip|big flip|long||natural
crimps|zigzag hair|long|s|natural
`),
    A('ponytails', 'Ponytails', 'hair', 'pony', 'hr', `
lowpony|low ponytail|long||natural
sidepony|side ponytail|long|c|natural
curlypony|curly ponytail|long|c|natural
bubblepony|bubble ponytail|long|o|natural
braidpony|braided ponytail|long|b|natural
superpony|super long ponytail|long|b|natural
twintails|twin tails|long|c|natural
curltails|curly twin tails|long|c|natural
drills|spiral curls|long royal|s|natural
lowtails|low twin tails|long|c|natural
pigtails|little pigtails||c|natural
`),
    A('bunsbraids', 'Buns and braids', 'hair', 'buns puffs updo braids', 'hr', `
topknot|top bun||o|natural
lowbun|low bun||d|natural
bunstails|buns with tails|long|c|natural
catbuns|kitty buns||c|natural
bearbuns|teddy bear buns||c|natural
beehive|beehive hair||s|natural
hairbow|bow made of hair||c|natural
ballerina|ballerina bun||d|natural
braidbuns|braided buns||c|natural
frenchtwist|movie star twist|royal|o|natural
sidebraid|side braid|long|d|natural
crownbraid|braid crown|royal|d|natural
fishtail|fishtail braid|long|d|natural
lowbraids|two low braids|long|c|natural
cornrows|braided rows|long|o|natural
ropes|rope braids|long|b|natural
halo|halo braid||d|natural
`),
    A('shorthair', 'Short hair', 'hair', 'bob short curls', 'hr', `
pixie|pixie cut||o|natural
curlybob|curly bob||c|natural
wavybob|wavy bob||o|natural
afro|big round afro||o|natural
mohawk|mohawk|music|o b|natural
mushroom|mushroom cut||s|natural
mullet|punk rock hair|music|o|natural
quiff|swoop hair||o|natural
pineapple|curls on top||c|natural
twists|little twists||o|natural
sideshave|side swoop||o b|natural
`),
    A('wildhair', 'Wild hair', 'hair', '', 'hr', `
cloudhair|cloud hair||d s|sky
firehair|fire hair|fire|b s|orange
octohair|octopus hair|sea|s|purple
swirlhair|ice cream swirl hair|sweet|s|pink
rosehair|rose garden hair|flower|d|green
starhair|star hair|star|s|yellow
`),
  ] },
  { id: 'hats', icon: '👒', name: 'Hats', ask: 'Pick a hat or a crown!', aisles: [
    A('crowns', 'Crowns', 'crown', 'tiara crown wreath ice starcrown shells', 'ht', `
princess|princess crown|royal sparkle|d|gold
queen|queen crown|royal|b|gold
heartcrown|heart crown|royal|c|gold
mooncrown|moon crown|royal star|d|silver
suncrown|sun crown|royal|b|gold
gemcrown|jewel crown|royal sparkle||purple
pearlcrown|pearl crown|royal sea|d|white
laurel|victory crown|royal|b|gold
flakecrown|snowflake crown|royal|d|sky
flamecrown|fire crown|royal fire|b|orange
flycrown|butterfly crown|royal|d c|purple
rosecrown|rose crown|flower royal|d|red
daisycrown|daisy crown|flower|c|white
suncrownflower|sunflower crown|flower|c|yellow
berrycrown|berry crown|sweet|c|red
tulipcrown|tulip crown|flower|c|pink
mushcrown|mushroom crown||s|red
candycrown|candy crown|royal sweet|s|pink
crystalcrown|crystal crown|royal sparkle|b|teal
halo2|halo||d|yellow
minicrown|tiny crown|royal|c s|gold
papercrown|paper crown||s|yellow
veilcrown|crown with a veil|royal|d|white
notecrown|music crown|royal music||purple
leafcrown|leaf crown||d|green
feathercrown|feather crown|royal|b|teal
`),
    A('hats', 'Hats', 'crown', 'wizard cone', 'ht', `
beret|beret||o|red
beanie|beanie|warm|o|orange
slouchy|slouchy beanie|warm|o|purple
ballcap|ball cap||o|blue
backcap|backwards cap||o|green
bucket|bucket hat||o c|yellow
sunhat|sun hat|flower||tan
cowboyhat|rodeo hat||b o|brown
tophat|top hat|magic royal|o|black
minitop|tiny top hat||s c|purple
witch|witch hat|magic|s|black/purple
piratehat|pirate hat||b|black
chef|chef hat|food|s|white
partyhat|party hat||s|hotpink/yellow
gradcap|graduation cap||o|night
elfhat|elf hat||s|green/red
nightcap|sleepy cap|star|c|night
bandana|bandana||o|red
scarfhead|head scarf|||teal
explorer|explorer hat||b|tan
sailorcap|sailor cap|sea|c|blue
propeller|propeller cap||s|rainbow
jester|jester hat||s|purple/yellow
vikinghat|horned helmet||b|silver
knighthelm|knight helmet|royal|b|silver/red
aviatorhat|pilot cap|warm|b|brown
spacehelmet|space helmet|star|b o|white
hardhat|builder hat||b|yellow
firehat|firefighter hat|fire|b|red
umbrellahat|umbrella hat||s|rainbow
snowhat|snowy fur hat|warm|c|white
mushhat|mushroom hat||s c|red
berryhat|strawberry hat|sweet|s c|red
pumpkinhat|pumpkin hat||s|orange
cakehat|birthday cake hat|sweet|s|pink
donuthat|donut hat|sweet|s|hotpink
pinehat|pineapple hat|sweet|s|yellow
burgerhat|burger hat|food|s|brown!
popcornhat|popcorn hat|food|s|red
eggcup|cracked egg hat||s|white!
birdnest|bird nest hat||s|brown
rainhat|rain cloud hat||c|sky
fishbowl|fishbowl hat|sea|s|sky!
sharkhat|shark hat|sea|s|blue
`),
    A('animalhats', 'Animal hats', 'crown', '', 'ht', `
cathat|kitty hat|warm|c|orange
bearhat|bear hat|warm|c|brown
bunnyhat|bunny hat|warm|c|white/pink
foxhat|fox hat|warm|c|ginger/white
pandahat|panda hat|warm|c|white!
froghat|frog hat|warm|s|green
koalahat|koala hat|warm|c|silver
pighat|piggy hat|warm|c s|pink
owlhat|owl hat|warm|c|brown/tan
dinohat|dinosaur hat|warm|s b|green/yellow
unihat|unicorn hat|warm magic|c d|white/pink
chickhat|chick hat|warm|c s|yellow
beehat|bee hat|warm|c|yellow!
cowhat|cow hat|warm|s|white
mousehat|mouse hat|warm|c|silver/pink
sheephat|sheep hat|warm|c|white
wolfhat|wolf hat|warm|b|silver
`),
    A('ears', 'Ears and horns', 'crown', 'antlers horns', 'ht', `
catears|cat ears||c|black/pink
bunnyears|bunny ears||c|white/pink
flopears|floppy ears||c|brown
bearears|bear ears||c|brown
mouseears|mouse ears||c|silver
foxears|fox ears||c o|ginger
cowears|cow ears||s c|white
ramhorns|ram horns||b|tan
littlehorns|little horns||s|red
unihorn|unicorn horn|magic|d|gold
beefeel|bee feelers||c s|yellow
starfeel|star feelers|star|s|yellow
heartfeel|heart feelers||s c|red
flowerfeel|flower feelers|flower|s c|pink
alienfeel|alien feelers||s|green
pumpkinfeel|pumpkin feelers||s|orange
snowfeel|snowflake feelers||s|sky
butterflyfeel|butterfly feelers||s d|purple
`),
    A('headbands', 'Picture headbands', 'crown', 'stars', 'band', '', { pics: (x) => `${x.name} headband`, skip: 'star' }),
    A('headgear', 'Bands and more', 'crown', 'muffs headset bow', 'ht', `
twobows|two big bows||c|pink
ribbonband|ribbon headband||c|red
bowtails|bow with long tails||c d|lilac
plainband|headband|||teal
pearlband|pearl headband|royal sea|d|white
knotband|knot headband|||peach
sportband|sweatband||o|red/white
headchain|head jewels|royal sparkle|d|gold
bigfeather|big feather||o|teal
flapper|sparkly feather band|sparkle|o|black/silver
catphones|kitty headphones|music|c o|pink
goggleshead|goggles on top||b o|brown/sky
swimcap|swim cap|sea|s|blue/white
turbantowel|towel wrap||s|pink
`),
    A('clips', 'Clips and bows', 'clip', '', 'ht', `
sidebow|side bow||c|pink
hairclips|hair clips||c|hotpink
starclips|star clips|star|c|yellow
heartclips|heart clips||c|red
flowerclip|flower clip|flower|d|pink
bigrose|big rose|flower|d|red
flyclips|butterfly clips||c d|purple
pearlpins|pearl pins|royal sea|d|white
`),
  ] },
  { id: 'back', icon: '🦋', name: 'Back', ask: 'Wings, a cape, or a tail?', aisles: [
    A('wings', 'Wings', 'back', 'butterfly fairy angel fins batwings', 'bk', `
monarch|monarch wings|wings|b|orange
moth|moon moth wings|wings star|d|mint
beewings|bee wings|wings|c|yellow
dragonfly|dragonfly wings|wings|d|teal
ladybugwings|ladybug wings|wings|c s|red
leafwings|leaf wings|wings|d|green
crystalwings|crystal wings|wings sparkle|b d|sky
flamewings|fire wings|wings fire|b|orange
heartwings|heart wings|wings|c|pink
starwings|star wings|wings star|d|yellow
robotwings|robot wings|wings|o|silver
phoenix|firebird wings|wings fire|b|red/yellow
babybat|baby bat wings|wings|s c|purple
cloudwings|cloud wings|wings|c d|white
rainbowwings|rainbow wings|wings|d c|rainbow!
icewings|ice wings|wings|b|sky
petalwings|petal wings|wings flower|d|pink
swanwings|swan wings|wings|d|white
pixiewings|pixie wings|wings|d c|lilac
`),
    A('capes', 'Capes', 'back', 'cape furcape starcape train', 'bk', `
hoodcape|cape with a hood|cape|b|red
herocape|hero cape|cape|b|red/yellow
vampcape|high collar cape|cape|b s|black/red
leafcape|leaf cape|cape|d|green
cloudcape|cloud cape|cape|d|sky
rainbowcape|rainbow cape|cape|c|rainbow!
heartcape|heart cape|cape|c|pink/red
flowercape|flower cape|cape flower|d|lilac
glittercape|glitter cape|cape sparkle|d|purple
halfcape|half cape|cape|b o|night/gold
lacecape|lace cape|cape|d|white
seacape|sea wave cape|cape sea|d|teal
patchcape|patchwork cape|cape|s c|rainbow
butterflycape|butterfly cape|cape|d|orange
skirtcape|skirt cape|cape|c|hotpink
galaxycape|galaxy cape|cape star|d o|night
`),
    A('tails', 'Tails', 'back', '', 'bk', `
cattail|cat tail||c|orange
foxtail|fox tail||c|ginger/white
bunnytail|bunny tail||c|white
dragontail|dragon tail|fire|b|green/yellow
dinotail|dinosaur tail||s b|green/orange
unitail|unicorn tail|magic|d|rainbow
peacock|peacock tail|royal|o|teal
wolftail|wolf tail||b|silver
monkeytail|monkey tail||s|brown
skunktail|skunk tail||s|black/white
liontail|lion tail||b|tan/brown
fishtail|mermaid fin|sea|d|teal
raccoontail|raccoon tail||s c|silver/black
foxtails|many fox tails|magic|d|white/orange
`),
    A('packs', 'Packs and more', 'back', 'guitar broom sweetpack', 'bk', `
schoolpack|school backpack|||blue
teddypack|teddy backpack||c|brown
jetpack|jet pack|star|o s|silver/red
turtleshell|turtle shell||s|green
bigbowback|giant bow||c|pink
balloonsback|bunch of balloons||c s|rainbow
kiteback|big kite||c|red/yellow
swordback|sword on the back|royal|b|silver
quiver|bag of arrows||b|brown
sunrays|golden sun rays|royal|b d|gold
moonback|giant moon|star|d|yellow
surfboard|surfboard|sea|o|yellow/blue
windup|wind-up key||s|gold
umbrellaback|folded umbrella|||red
flagback|big flag||b|blue
snailshell|snail shell||s|peach
propellers|propeller pack||s o|orange
ribbonsback|flying ribbons||d|hotpink
snowhalo|snow crystal halo|sparkle|d|sky
`),
  ] },
  { id: 'shoes', icon: '👟', name: 'Shoes', ask: 'Pick your shoes!', aisles: [
    A('shoes', 'Shoes', 'shoes', 'flats glass slippers kicks sandals heels', 'sh', `
sneakers|sneakers||o|white/red
hightops|high-tops||o|red/white
platforms|platform shoes|music|o|hotpink
heartkicks|heart sneakers||c|pink/red
boltkicks|lightning sneakers||o|yellow/black
wingkicks|sneakers with wings||o b|white/gold
rainbowkicks|rainbow sneakers||c|rainbow!
ballet|ballet shoes||d|pink
maryjanes|buckle shoes||c|black
loafers|loafers|||brown
bowflats|bow shoes||c|red
jelly|jelly sandals||c s|hotpink
heartheels|heart heels||c|red
starheels|star heels|star|o|night/yellow
gemheels|jewel heels|sparkle royal||purple
roseheels|rose heels|flower|d|pink
strappy|strappy heels||o|gold
wedges|wedge sandals|||tan
flipflops|flip-flops||o|teal
gladiator|lace-up sandals||b|gold
clogs|clogs|||yellow
`),
    A('boots', 'Boots', 'shoes', 'boots fuzzy disco candyboots', 'sh', `
rain|rain boots|||yellow
duckboots|duck boots||c s|yellow/orange
frogboots|frog boots||s|green
ladybugboots|ladybug boots||c|red/black
cowboy|rodeo boots||b o|brown
combat|combat boots|music|o b|black
platformboots|giant platform boots|music|o|purple
ankleboots|ankle boots||o|tan
bowboots|bow boots||c|pink
laceboots|lace-up boots|||wine
starboots|star boots|star|o|night/yellow
heartboots|heart boots||c|white/red
moonboots|puffy moon boots|warm|o|silver
snowboots|snow boots|warm||sky/white
spaceboots|space boots|star|b o|white/orange
knight|knight boots|royal|b|silver
pirate|pirate boots||b|black/gold
`),
    A('sillyshoes', 'Silly shoes', 'shoes', 'claws curly', 'sh', `
skates|roller skates||o|pink/yellow
iceskates|ice skates||o d|white
bunnyfeet|bunny slippers|warm|c s|white/pink
catfeet|kitty slippers|warm|c s|orange
bearfeet|bear slippers|warm|c s|brown
monsterfeet|monster feet||s|purple
pawfeet|paw slippers|warm|c s|tan
dinofeet|dinosaur feet||s b|green
duckfeet|duck feet||s|orange!
cloudslip|cloud slippers|warm|d c|white
pompoms|pom-pom slippers|warm|c|hotpink
berryshoes|strawberry shoes|sweet|c s|red!
cakeshoes|cupcake shoes|sweet|s|pink
bellshoes|jingle bell shoes||s|green/gold
swimfins|swim fins|sea|s|blue
winged|shoes with wings|royal|b d|gold/white
`),
    A('socks', 'Socks', 'socks', '', 'sk', `
tights|tights|||purple
stripetights|striped tights||s|black/white
swirltights|swirl tights||d|lilac
dottights|dotty tights||c|red/white
hearttights|heart tights||c|pink/red
startights|star tights|star||night/yellow
twotone|two-color tights||s|hotpink/yellow
knee|knee socks|||white
over|long socks||o|black
sporty|sport socks||o|white/red
ankle|ankle socks|||yellow
frilly|frilly socks||c|white/pink
bowsocks|bow socks||c|white/red
striped|striped socks||s|teal/yellow
rainbowsocks|rainbow socks||s c|rainbow!
catsocks|kitty socks||c|silver
bearsocks|bear socks||c|brown
warmers|leg warmers|warm|o|hotpink
ribbons|ribbon laces||d|pink
lacetop|lace socks||d|white
argyle|diamond socks|||forest/yellow
heartsocks|heart socks||c|white/red
starsocks|star socks|star||blue/yellow
berrysocks|strawberry socks|sweet|c|pink
cloudsocks|cloud socks||c d|sky/white
pawsocks|paw print socks||c|tan/brown
fluffy|fluffy socks|warm|c|lilac
`),
  ] },
  { id: 'hand', icon: '🪄', name: 'To hold', ask: 'What will you hold?', aisles: [
    A('royalhand', 'Magic things', 'hand', 'wand shellwand book egg lantern', 'hd', `
scepter|royal scepter|royal|b|gold
trident|sea king trident|sea royal|b|gold
crystalstaff|crystal staff|magic sparkle|b|purple
crook|twisty staff|magic|b|brown
crystalball|crystal ball|magic|d|sky
magiclamp|magic lamp|magic|d|gold
quill|feather pen|||teal
scroll|secret scroll||b|tan!
map|treasure map||b|tan!
potionjar|potion bottle|magic|s|green
cauldron|bubbling pot|magic|s|black/green
giantkey|giant key|||gold
handmirror|hand mirror|royal|d|pink
snowglobe|snow globe||d|blue
musicbox|music box|music|d|pink
pocketwatch|pocket watch||o|gold
sword|sword|royal|b|silver
glowsword|glowing sword|star|o b|green
shield|shield|royal|b|blue/yellow
bowarrow|bow and arrow||b|brown
torch|torch|fire|b|orange
candle|candle|||white
lanternpaper|paper lantern|||red
`),
    A('wands', 'Picture wands', 'hand', '', 'wand', '', { pics: (x) => `${x.name} wand`, tag: 'magic', skip: 'star' }),
    A('flowers', 'Flowers', 'hand', 'bouquet parasol fan mask', 'hd', `
onerose|one rose|flower|d|red
sunflowerbig|giant sunflower|flower|c|yellow!
tulips|bunch of tulips|flower|c|pink
dandelion|dandelion fluff|flower|d|white!
wateringcan|watering can|||mint
flowerpot|potted flower|flower|c|orange
pinwheel|pinwheel||c|rainbow
umbrella|umbrella|||yellow
lettersealed|secret letter||d|white/red
presentbox|present||c|red/yellow
suitcase|suitcase||o|brown
treasurebox|treasure chest|royal sparkle|b|brown
globe|globe|||blue!
magnifier|magnifying glass||o|gold
telescope|telescope|star|b|gold
camerahand|camera||o|black
phone|phone||o|hotpink
clipboard|clipboard|||tan
megaphone|megaphone||o|red
bigpencil|giant pencil||s|yellow
notebook|notebook|||purple
applered|apple|sweet||red
`),
    A('treats', 'Treats', 'hand', 'lolly cocoa teacup', 'hd', `
conecream|ice cream cone|sweet|c|pink
triplecone|triple ice cream cone|sweet|s|mint/pink
sundae|ice cream sundae|sweet|c|pink
cottoncandy|cotton candy|sweet|c d|pink
popcorn|popcorn|food||red
pizzaslice|slice of pizza|food|s|yellow
donutbig|giant donut|sweet|s|hotpink
cupcakebig|giant cupcake|sweet|c s|pink
boba|bubble tea|sweet|o c|brown
milkshake|milkshake|sweet|o|pink
juice|fruit juice|sweet||orange
popsicle|popsicle|sweet|c|red
candycane|candy cane|sweet||red
candyapple|candy apple|sweet||red
hotdog|hot dog|food|s|red!
cakeslice|slice of cake|sweet|c|pink
melonslice|watermelon slice|sweet|c|red
sandwich|sandwich|food|s|tan!
teapot|teapot|warm|c|sky
icecube|giant ice cube||s|sky!
`),
    A('toys', 'Toys and sports', 'hand', '', 'hd', `
teddy|toy bear||c|brown
catplush|toy kitty||c|orange
bunnyplush|toy bunny||c|white/pink
frogplush|toy frog||c s|green
owlplush|toy owl||c|purple
uniplush|toy unicorn|magic|c d|white/pink
foxplush|toy fox||c|ginger
balloonone|balloon||c|red
balloonbunch|three balloons||c|rainbow
heartballoon|heart balloon||c|red
starballoon|star balloon|star|c|yellow
bubblewand|bubble wand||c d|sky
sparkler|sparkler|sparkle||yellow
flag|flag||b|red
pompomcheer|pom-pom||o c|hotpink
trophy|trophy||b|gold
soccer|soccer ball||o|white!
basketball|basketball||o|orange!
beachball|beach ball||o|rainbow!
racket|tennis racket||o|green
skateboard|skateboard||o|teal
jumprope|jump rope|||red
yoyo|yo-yo||s|blue
controller|game controller||o|black
toyrobot|toy robot||s|silver
kitehand|kite||c|red/yellow
paperplane|paper plane||s|white
snowballs|snowball||s|white!
fishbowlhand|fishbowl|sea|c|sky!
`),
    A('music', 'Music and art', 'hand', 'mic', 'hd', `
violin|violin|music|d|brown
trumpet|trumpet|music||gold
maracas|maraca|music|s|red
tambourine|tambourine|music||tan
drum|drum|music|b|red
ukulele|ukulele|music|c|tan
harp|golden harp|music royal|d|gold
palette|paint palette||o|tan!
paintbrush|giant paintbrush||s|blue
`),
    A('bags', 'Bags', 'bag', '', 'bg', `
purse|purse|||red
satchel|school bag|||brown
roundbag|round bag||o|teal
bucketbag|bucket bag|||tan
tote|tote bag|||white/red
minibag|tiny bag||c|hotpink
duffel|sports bag||o|blue
envelope|envelope bag|||peach
clutch|sparkly little bag|sparkle|o|gold
pouch|drawstring bag||b|brown
basket|flower basket|flower|c|tan
picnic|picnic basket|food||tan
treasure|treasure chest bag|royal|b|brown
cambag|camera case||o|black
bookbag|library bag|||purple
giftbag|gift bag||c|pink
lunchbox|lunch box|food||red
guitarcase|guitar bag|music|o|black
pearlbag|pearl bag|royal sea|d|white
discobag|disco ball bag|music sparkle|o|silver
spacebag|space bag|star|o|night
potbag|bubbling pot bag|magic|s|black/green
wingbag|bag with wings||d c|white
frogpurse|frog purse||s c|green
`),
    A('picbags', 'Picture bags', 'bag', '', 'bag', '', { pics: (x) => `${x.name} bag` }),
  ] },
  { id: 'face', icon: '😎', name: 'Face', ask: 'Glasses or face paint?', aisles: [
    A('glasses', 'Glasses', 'glasses', '', 'gl', `
roundspecs|round glasses|||brown
bigspecs|giant glasses||s c|black
squarespecs|square glasses||o|black
catspecs|cat-eye glasses||o|red
heartspecs|heart glasses||c|pink
starspecs|star glasses|star|o|yellow
flowerspecs|flower glasses|flower|c|hotpink
hexspecs|six-sided glasses||o|gold
halfmoon|half-moon glasses|||purple
tinyspecs|tiny glasses||s|gold
sunnies|sunglasses||o|black
aviators|pilot sunglasses||o|gold
bigshades|movie star sunglasses||o|hotpink
catshades|cat-eye sunglasses||o|purple
rainbowshades|rainbow sunglasses||o c|white
shutters|striped party glasses|music|o s|green
pixelshades|video game sunglasses||s o|black
threeD|movie glasses||s|white
swimgoggles|swim goggles|sea||blue
skigoggles|ski goggles|warm|o|orange
steamgoggles|inventor goggles||b|brown
monocle|one-eye glass|royal|s|gold
eyepatch|pirate eye patch||b s|black
heromask|hero mask||b|red
partymask|feather party mask|royal|d|purple/gold
butterflyspecs|butterfly glasses||d c|orange
cloudspecs|cloud glasses||c d|sky
swirlspecs|dizzy swirl glasses||s|purple
sunspecs|sunshine glasses||s c|yellow
berryspecs|strawberry glasses|sweet|c s|red
bowspecs|bow glasses||c|pink
pearlspecs|pearl glasses|royal sea||white
nosespecs|funny nose glasses||s|black
visor|robot visor||o|teal
`),
    A('facepaint', 'Face paint', 'paint', '', 'pt', `
whiskers|cat whiskers||c|black
bunnynose|bunny nose||c|pink
puppy|puppy face||c|brown
tiger|tiger stripes||b|orange
foxface|fox face||c|orange
pandaface|panda face||c|black
freckles|freckles||c|brown
blush|round cheeks||c|pink
rosycheeks|doll cheeks||c|red
glittercheeks|glitter cheeks|sparkle|d|gold
gems|face jewels|sparkle|d|purple
tears|sparkle tears|sparkle|d s|sky
heartcheeks|heart cheeks||c|red
starcheeks|star cheeks|star|o|yellow
flowercheeks|flower cheeks|flower|c|pink
daisycheeks|daisy cheeks|flower|c|white
butterflycheeks|butterfly cheeks||c d|purple
rainbowcheeks|rainbow cheeks||c|rainbow!
flakecheeks|snowflake cheeks||d|sky
pawcheeks|paw print cheeks||c|brown
mooncheeks|moon cheeks|star|d|yellow
suncheeks|sun cheeks||c|yellow
boltcheeks|lightning cheeks||b o|yellow
berrycheeks|strawberry cheeks|sweet|c|red
cherrycheeks|cherry cheeks|sweet|c|red
beecheeks|bee cheeks||c|yellow
ladybugcheeks|ladybug cheeks||c|red
pumpkincheeks|pumpkin cheeks||s|orange
notecheeks|music note cheeks|music||purple
shellcheeks|seashell cheeks|sea||pink
clovercheeks|lucky clover cheeks|||green
leafcheeks|leaf cheeks|||green
stareye|star around the eye|star music|o|hotpink
hearteye|heart around the eye||c o|red
bolteye|lightning across the eye|music|o b|orange
flowereye|flowers around the eye|flower|d|pink
flyeyes|butterfly eyes||d|teal
shadow|eye shadow|||purple
liner|winged eyeliner||o|black
glittereyes|glitter eyes|sparkle|d|silver
scalesface|mermaid scales|sea|d|teal
vines|leafy vines|flower|d|green
clown|clown face||s|red
robotface|robot face||s|silver
mustache|curly mustache||s|brown
beard|big beard||s|brown
bandaid|bandage||b s|tan
lipred|lipstick||o|red
lipheart|heart lips||c|red
foreheadgem|forehead jewel|royal sparkle|d|blue
foreheadstar|forehead star|star|d|yellow
foreheadmoon|forehead moon|star magic|d|silver
fangs|little fangs||s b|white
warpaint|cheek stripes||b|blue
confettiface|confetti face||s|rainbow
`),
    A('eyes', 'Eyes', 'eyes', '', 'ey', `
brighteyes|bright eyes|||green
starryeyes|starry eyes|star|d|blue
hearteyes|heart eyes||c s|red
cateyes|cat eyes||o|yellow
sleepyeyes|sleepy eyes||d|brown
galaxyeyes|galaxy eyes|star|d|purple
dolleyes|doll eyes||c|sky
buttoneyes|button eyes||s|black
dragoneyes|dragon eyes|fire|b|orange
rainboweyes|rainbow eyes||d|rainbow!
moonyeyes|moon eyes|star|d|night
flowereyes|flower eyes|flower|c|pink
`),
    A('skins', 'Magic skin', 'body', '', 'bd', `
fairyskin|fairy skin|magic|d|mint
mermaidskin|mermaid skin|sea|d|teal//dinoscales
starskin|starry skin|star|d|night/yellow/bigstars
dragonskin|dragon skin|fire|b|red//scales
tigerskin|tiger skin||b|orange//tigerprint
zebraskin|zebra skin||o s|white/black/zebra
leopardskin|leopard skin||o|tan//leopard
robotskin|robot skin||s|silver//gridprint
ghostskin|ghost skin||s|white
alienskin|alien skin|star|s|green/mint/mixdots
candyskin|candy skin|sweet|s|pink/white/candystripes
cowskin|cow skin||s|white/black/cowprint
galaxyskin|galaxy skin|star|d|purple//galaxyprint
glitterskin|glitter skin|sparkle|d|gold//glitter
rainbowskin|rainbow skin||s|rainbow
`),
  ] },
  { id: 'friend', icon: '🐾', name: 'Friends', ask: 'Who will walk with you?', aisles: [
    A('pets', 'Pets and farm', 'friend', 'monster kitty bunny bee', 'pal', `
dog|dog||c|🐕
poodle|poodle||c s|🐩
puppy|puppy||c|🐶
hamster|hamster||c|🐹
mouse|little mouse||c|🐁
horse|horse|royal|b|🐎
pig|pig||c s|🐖
cow|cow||s|🐄
sheep|sheep|warm|c|🐑
goat|goat||s|🐐
llama|llama||s c|🦙
rooster|rooster||s|🐓
chick|baby chick||c|🐥
duck|duck||c s|🦆
turkey|turkey||s|🦃
teddy|teddy bear||c|🧸
snowman|snowman||c|⛄
`),
    A('forest', 'Forest', 'friend', 'fox owl hedgehog frog swan dove ladybug bluebug', 'pal', `
raccoon|raccoon||s|🦝
skunk|skunk||s|🦨
deer|deer||d|🦌
chipmunk|chipmunk||c|🐿️
bear|bear||b|🐻
wolf|wolf||b o|🐺
badger|badger||b|🦡
boar|wild pig||s|🐗
eagle|eagle||b|🦅
bird|little bird|music|c|🐦
snail|snail||s c|🐌
caterpillar|caterpillar||c s|🐛
ant|ant||s|🐜
cricket|cricket|music|s|🦗
spider|spider||s|🕷️
`),
    A('jungle', 'Jungle', 'friend', 'parrot', 'pal', `
monkey|monkey||s|🐒
gorilla|gorilla||b|🦍
orangutan|orangutan||s|🦧
sloth|sloth||s c|🦥
tiger|tiger||b|🐅
leopard|leopard||o b|🐆
lion|lion|royal|b|🦁
elephant|elephant||b|🐘
giraffe|giraffe||s|🦒
zebra|zebra||o|🦓
rhino|rhino||b|🦏
hippo|hippo||s|🦛
crocodile|crocodile||b s|🐊
kangaroo|kangaroo||s|🦘
koala|koala||c|🐨
panda|panda||c|🐼
camel|camel||s|🐫
flamingo|flamingo||o|🦩
peacock|peacock|royal|o|🦚
snake|snake||b|🐍
lizard|lizard||o|🦎
`),
    A('sea', 'Ocean and ice', 'friend', 'penguin turtle octopus', 'pal', `
dolphin|dolphin|sea|c|🐬
whale|whale|sea|c|🐳
shark|shark|sea|b o|🦈
tropical|tropical fish|sea|c|🐠
puffer|puffer fish|sea|s|🐡
crab|crab|sea|s|🦀
lobster|lobster|sea|s|🦞
shrimp|shrimp|sea|s|🦐
squid|squid|sea|s|🦑
otter|otter|sea|c|🦦
`),
    A('magicpals', 'Magic friends', 'friend', 'unicorn dragon bat', 'pal', `
bigdragon|big dragon|fire magic|b|🐉
longneck|long-neck dinosaur||b c|🦕
trex|dinosaur with big teeth||b s|🦖
ghost|friendly ghost|magic|s|👻
alien|little alien|star|s|👽
robot|robot||o s|🤖
spacebug|space monster|star|s|👾
pumpkin|smiling pumpkin||s|🎃
cactus|pet cactus||s|🌵
petstar|pet star|star sparkle|d|🌟
petcloud|pet cloud||d|☁️
petflower|pet sunflower|flower|c|🌻
petmushroom|pet mushroom||s|🍄
`),
  ] },
  { id: 'jewels', icon: '💎', name: 'Jewels', ask: 'Pick some jewels!', aisles: [
    A('necklaces', 'Necklaces', 'neck', 'pearls locket jewels lei shellneck candyneck amulet potion noteneck', 'nk', `
choker|choker||o|black
heartchoker|heart choker||c|pink/red
bowchoker|bow choker||c|red
gemchoker|jewel choker|sparkle royal|o|purple
lacechoker|lace choker||d|white
beadsneck|bead necklace||c|rainbow
longpearls|long pearls|royal sea|o|white
chainneck|chain necklace|music|o|gold
layerneck|three necklaces||o|gold
bibneck|big sparkly necklace|sparkle royal||teal
medal|gold medal||b|gold
whistle|whistle||o|red
stetho|doctor necklace||b|teal
cameraneck|camera on a strap||o|black
phonesneck|headphones on the neck|music|o|purple
leafneck|leaf necklace|||green
bellneck|bell collar||c|red
laceneck|lace necklace|royal|d|white
tasselneck|tassel necklace||o|teal
spikeneck|spiky necklace|music|o b|silver
crystalneck|crystal necklace|magic sparkle|d|sky
moonphase|moon necklace|star magic|d|silver
rainbowbeads|rainbow beads||c|rainbow!
nameplate|star name necklace|star|o|gold
lockneck|lock necklace||o|gold
tuliplei|tulip necklace|flower|c|pink
sunlei|sunflower necklace|flower|c|yellow!
ropeneck|rope necklace|sea|b|tan
charmneck|lucky charms||c|gold
featherneck|feather necklace||d|teal
`),
    A('charms', 'Charms', 'neck', '', 'charm', '', { pics: (x) => `${x.name} charm` }),
    A('scarves', 'Scarves and ties', 'neck', 'scarf ribbon sash', 'nk', `
ruff|big ruffle collar|royal|s|white
bowtie|bow tie||o s|red
necktie|necktie|||night
neckscarf|little neck scarf||o|red
sidescarf|side scarf|||teal
boa|feather scarf||o s|hotpink
furneck|fluffy collar|warm|c|white
snood|big loop scarf|warm|c|purple
schoolscarf|school scarf|warm||red/yellow
jabot|frilly tie|royal|o|white
kerchief|scout scarf||b|green/yellow
`),
    A('earrings', 'Earrings', 'ears', '', 'er', `
studs|little earrings|||pink
hoops|hoop earrings||o|gold
bighoops|big hoop earrings||o|gold
pearldrops|pearl earrings|royal sea|d|white
gemdrops|jewel drop earrings|sparkle royal||blue
chaindrops|chain earrings||o|silver
tassels|tassel earrings||o|red
triples|three-drop earrings|royal||purple
feathers|long feather earrings||d|teal
crescents|thin moon earrings|star|d|silver
pompomears|pom-pom earrings||c s|hotpink
waterfalls|waterfall earrings|sparkle|d|sky
spirals|spiral earrings||s|orange
bigbows|giant bow earrings||c|pink
dice|dice earrings||s|white
disco|disco ball earrings|music sparkle|o|silver
`),
    A('picears', 'Picture earrings', 'ears', '', 'ear', '', { pics: (x) => `${x.name} earrings` }),
    A('gloves', 'Gloves', 'wrist', '', 'gv', `
shortgloves|short gloves|royal||white
operagloves|long gloves|royal|o|white
lacegloves|lace gloves||d|black
bowgloves|bow gloves||c|pink/red
mittens|mittens|warm|c|red/white
fingerless|gloves with no fingers|music|o|black
pawgloves|paw gloves|warm|c s|brown
clawgloves|dragon claw gloves|fire|b|green
boxing|boxing gloves||b s|red
herogloves|hero gloves||b|blue/yellow
knightgloves|knight gloves|royal|b|silver
stripegloves|striped gloves||s|black/white
stargloves|star gloves|star||night/yellow
furgloves|fluffy gloves|warm|c|white
monstergloves|monster gloves||s|purple
`),
    A('bracelets', 'Bracelets', 'wrist', '', 'gv', `
bangles|bangles|music|o|gold
beadband|bead bracelet||c|teal
pearlband2|pearl bracelet|royal sea||white
charms|charm bracelet||c|gold
watch|watch||o|black
sweatband|wristband||o|red/white
corsage|wrist flower|flower|d|pink
wristbow|wrist bow||c|red
gemcuff|jewel cuff|sparkle royal|b|gold/purple
friendband|friendship bracelet||c|rainbow
furcuffs|fluffy cuffs|warm|c|white
studcuff|studded cuff|music|o|black
rainbowbands|rainbow bands||c|rainbow!
ribbonwrap|ribbon wrap||d|pink
leafband|leaf bracelet|||green
heartband|heart bracelet||c|red
starband|star bracelet|star||yellow
scrunchie|scrunchie||c|hotpink
bigring|giant ring|sparkle royal|s|blue
wingband|wing bracelet||d|white
nails|painted nails||o|hotpink
bubblesband|bubble bracelet|sea|c|sky
chaincuff|chain bracelet||o|silver
`),
  ] },
  { id: 'magic', icon: '✨', name: 'Magic', ask: 'Pick some magic!', aisles: [
    A('scenes', 'Places and lights', 'magic', '', 'sc', `
spotlight|spotlight|||yellow
rainbowarc|giant rainbow||c d|rainbow!
sunburst|sunburst||b|yellow
fullmoon|full moon|star|d|yellow
aurora|northern lights||d|teal
fireworks|fireworks|sparkle||pink/yellow
discolights|disco lights|music sparkle|o|rainbow!
storm|lightning storm||b|purple
portal|magic portal|magic|b|teal
ribbonswirl|ribbon swirl||d|pink
heartframe|heart frame||c|pink
flowerarch|flower arch|flower|d|pink
balloonarch|balloon arch||c|rainbow
curtains|stage curtains|royal||red
cloudfloor|walking on clouds||d|white
waterfloor|walking on water|sea|d|blue
meadow|flower meadow|flower|c|green
icefloor|ice rink||d|sky
firering|ring of fire|fire|b|orange
galaxy|galaxy|star|d o|purple
stagelights|stage lights|music|o|hotpink
snowscene|snowy hills||d|white!
musicstaff|flying song|music|d|purple
butterflyswirl|butterfly swirl||d|orange
castle|castle|royal|d|lilac
`),
    A('air', 'In the air', 'magic', 'sparkles snowfall petals lovehearts shooting fireflies bubbles candyrain embers swirls melody confetti', 'air', '', { pics: (x) => (/^flying/.test(x.many) ? x.many : `floating ${x.many}`), skip: 'heart spark note bow' }),
  ] },
];

// ---- every thing by its id: { slot, name, tags, moods, color, trim, pattern, only, art: [set, key or recipe], set, e, aisle }
const MOOD = { c: 'cute', o: 'cool', s: 'silly', b: 'brave', d: 'dreamy' };
const moodsOf = (t) => (t ? t.split(' ').map((x) => MOOD[x]) : []);
export const SHAPES = {};
export const AISLES = {}; // an aisle's things, in the order they hang: { id: [shape, ...] }
// the colors the picture shirts hang in: each lets its picture stand out
const SHIRT = { red: 'white sky yellow', yellow: 'night purple teal', pink: 'white night mint', purple: 'yellow white peach', blue: 'yellow white hotpink', green: 'pink white lilac', orange: 'teal night white', white: 'red night hotpink blue', brown: 'mint sky peach', black: 'pink yellow', silver: 'purple night', gold: 'wine forest', teal: 'peach white', sky: 'night hotpink', rainbow: 'white black' };
let hung = 0;
for (const d of DOORS) for (const a of d.aisles) {
  const ids = [...a.first];
  for (const id of a.first) { SHAPES[id] = FIRST[id]; FIRST[id].aisle = a.id; }
  for (const [key, name, tags, moods, color, recipe] of a.list ? rows(a.list) : []) {
    const id = `${a.set}-${key}`;
    if (a.set === 'pal') SHAPES[id] = { slot: a.slot, name, tags: tags ? tags.split(' ') : [], moods: moodsOf(moods), color: 'natural', only: true, e: color, art: ['pal', key], aisle: a.id };
    else {
      const [fam, trim = '', pattern = ''] = color.replace('!', '').split('/');
      SHAPES[id] = { slot: a.slot, name, tags: tags ? tags.split(' ') : [], moods: moodsOf(moods), color: fam, trim, pattern, only: color.endsWith('!'), art: [a.set, recipe || key], aisle: a.id };
    }
    ids.push(id);
  }
  if (a.pics) for (const [k, x] of Object.entries(PICS)) {
    if (a.skip?.split(' ').includes(k)) continue;
    const id = `${a.set}-${k}`, tags = [...new Set([...(x.tags ? x.tags.split(' ') : []), ...(a.tag ? [a.tag] : [])])];
    const own = x.color.replace('!', ''), shirts = SHIRT[own].split(' '); // (a shirt has a color of its own, and its picture keeps its own)
    SHAPES[id] = { slot: a.slot, name: a.pics(x), tags, moods: moodsOf(x.moods), color: a.set === 'tee' ? shirts[hung++ % shirts.length] : own, trim: '', pattern: '', only: a.set !== 'tee' && x.color.endsWith('!'), art: [a.set, k], aisle: a.id };
    ids.push(id);
  }
  if (a.slot === 'friend') for (const id of ids) SHAPES[id].only = true; // (an animal keeps its own coat)
  AISLES[a.id] = ids;
}
export const DOOR_IDS = DOORS.map((d) => d.id);
export const doorOf = (id) => DOORS.find((d) => d.id === id) || null;
export const aisleOf = (id) => DOORS.flatMap((d) => d.aisles).find((a) => a.id === id) || null;
// which door a slot is behind (an aisle's things all go to one place)
export const SLOT_DOOR = Object.fromEntries(DOORS.flatMap((d) => d.aisles.map((a) => [a.slot, d.id])));

// ======================================================================== patterns, on any cloth: key | name | kinds | moods. The first ones were fabrics of their own (v42)
const PATTERN_LIST = `
dots|polka dots||c
bigdots|big dots||c
minidots|tiny dots||
mixdots|mixed dots||s
stripes|stripes||o
vstripes|up and down stripes||o
pinstripes|thin stripes||o
candystripes|candy cane stripes|sweet|
sailorstripes|side to side stripes||
rainbowstripes|rainbow stripes||c
zigzag|zigzags||o
waveprint|waves|sea|
plaid|plaid||
gingham|picnic checks||c
checkers|checkerboard||o
argyle|diamonds||
quilt|quilted squares|warm|
gridprint|grid||o
trianglesprint|triangles||o
squares|squares||
crosses|little crosses||
bricks|bricks||s
honeycomb|honeycomb||
knit|knit|warm|
patchwork|patchwork||s
stitches|stitches||c
leopard|leopard spots||o
tigerprint|tiger stripes||b
zebra|zebra stripes||o
cowprint|cow spots||s
giraffe|giraffe spots||s
camo|camo||b
dinoscales|dinosaur scales||b
scales|dragon scales|fire|b
hearts|hearts||c
bighearts|big hearts||c
stardust|stars|star|
bigstars|big stars|star|
moons|moons and stars|star magic|d
galaxyprint|galaxy|star|d
blossoms|flowers|flower|c
vineprint|flower vines|flower|d
leavesprint|leaves||
flakes|snowflakes||d
raindrops|raindrops||
cloudprint|clouds||d
glitter|glitter|sparkle|
sequins|sequins|sparkle|o
lace|swirly lace|royal|d
ripples|sea waves|sea|
bubbleprint|bubbles|sea|c
sprinkles|sprinkles|sweet|c
confettiprint|confetti||s
splash|paint splashes||s
tiedye|tie-dye||o
swirlprint|swirls||s
tunes|music notes|music|
piano|piano keys|music|o
letters|letters||`;
// (and the small pictures, in their own colors)
const PRINT_KEYS = 'cat bunny bear fox frog owl uni paw bee ladybug butterfly fish whale shell cherry berry melon lemon pine avocado pizza donut cupcake icecream cookie candy sunflower rose daisy mushroom rainbow planet rocket ufo pumpkin ghost smile gem crown flame balloon cactus snowman book'.split(' ');
export const PATTERNS = Object.fromEntries([
  ...rows(PATTERN_LIST).map(([k, name, tags, moods]) => [k, { name, tags: tags ? tags.split(' ') : [], moods: moodsOf(moods) }]),
  ...PRINT_KEYS.map((k) => [`p-${k}`, { name: PICS[k].many, tags: PICS[k].tags ? PICS[k].tags.split(' ') : [], moods: moodsOf(PICS[k].moods), pic: k }]),
]);
