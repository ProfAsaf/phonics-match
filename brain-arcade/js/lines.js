// What the game says aloud, other than the questions themselves, in one place. The screens use these,
// and tools/speech-catalog.mjs lists every line from them, so the recorded voice (tools/make-voices.mjs)
// has a clip for each. No DOM here.

// ---- a question: its prompt (or its own say text), then the answers' names if it reads them out.
// Spoken in pieces, the question and then each answer ("bug," "dog," "or bird?"), so the recorded
// voice has a clip for any order the answers are shuffled into.
export function sayPartsOf(item) {
  const parts = [item.say || item.prompt];
  if (item.sayOptions && item.kind === 'choice') {
    const names = item.options.map((o) => o.say || (o.emoji ? '' : o.label)).filter(Boolean);
    if (names.length > 1) names.forEach((n, i) => parts.push(answerPart(n, i === names.length - 1)));
  }
  return parts;
}
export const answerPart = (name, last) => (last ? `or ${name}?` : `${name},`);
export const sayTextOf = (item) => sayPartsOf(item).join(' ');

// ---- play screen
export const PRAISE = ['Yes!', 'Great job!', 'You got it!', 'Awesome!', 'Nice!', 'Super!', 'Way to go!'];
export const SECOND_TRY = 'Yes! You got it.';
export const TRY_AGAIN = 'Try again!';
// An answer faster than the words could be read (play.js) isn't counted: read first.
export const FAST = { story: 'Read the story first, then pick your answer.', question: 'Read the question and every answer first.' };
// Pre-K and kindergarten, the first counting question of a round (play.js): counting pictures can be tapped.
export const COUNT_TIP = 'Tap each one as you count.';

// ---- kid screens
export const hiPickGame = (name) => `Hi ${name}! Pick a game.`; // has the child's name, so it is never recorded
export const HI_PICK_GAME = 'Hi! Pick a game.'; // what the recorded voice says instead (the name is on the screen)
export const MATH_OR_READING = 'Math or reading?';
export const levelIntro = (subject, rounds) => `Let's find your ${subject} level! It takes ${rounds} short rounds. Some questions will be easy, and some will be tricky. That's on purpose. Just do your best. If you don't know, tap not sure.`;
export function roundDone({ doneCheck, moreCheck, left, correct, total }) {
  const title = doneCheck ? 'Level check done!' : moreCheck ? 'Great work!' : correct >= total * 0.8 ? 'Amazing!' : 'Great playing!';
  const line = doneCheck ? 'Now your games will be just right for you.' : moreCheck ? `${left === 1 ? 'One more round' : `${left} more rounds`} to find your level. Keep going!` : `You got ${correct} of ${total}.`;
  return { title, line, say: `${title} ${line}` };
}
export const NEW_STICKER = 'You got a new sticker!';
export const GROWTH = { open: 'Look how much you know!', skill: 'You mastered a new skill!', facts: 'You learned something new!' };
// Your own scores (scores.js): the growth page's 📊 card, and the results card's news.
export const SCORES = {
  page: 'These are your scores. They go up as you learn!',
  here: { math: 'Here is your math score!', reading: 'Here is your reading score!' },
  up: { math: 'Your math score went up!', reading: 'Your reading score went up!' },
};
export const TREASURE = { chest: 'A treasure chest! Tap it to open it.', found: 'You found a treasure!' };
export const GARDEN_NEW = 'Something new is in the family garden!';
export const BALLOON = { newTheme: 'You unlocked new bubbles!' };
// the presents, under the tree in My World (gifts.js); the unlocks' own lines are in milestones.js
export const GIFTS = {
  box: 'You have presents under your tree! Tap your stars to go to your world.',
  open: 'Tap the present!',
  monster: 'New things for your monster!',
  board: 'A new chess board!',
  next: 'Keep learning! Every new thing you learn brings you closer to a surprise.',
};
// the end of a session (two rounds, then reading: the educator's review) and real books
export const SESSION = {
  read: 'Great playing! Now it is time to read. Read a story to a grown-up, or read a book together.',
  readBook: 'Great playing! Now it is time to read a book with a grown-up.',
  book: 'Did you read a book with a grown-up? Hooray! It goes on your bookshelf.',
  shelf: 'Your book is on your bookshelf!',
};
export const TEAM = {
  day: 'Team day! You played as a team today, so everyone gets a team prize!',
  quest: 'Team quest done! Everyone gets a special prize!',
  prize: 'A team prize for you!',
  cheered: 'Someone cheered for you!',
  cheerSent: 'Cheer sent!',
  itemHint: 'This one is a team prize. Play as a team to win it!',
};
// ---- the cups (cup-ui.js)
const ORDINAL = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'];
export const CUP = {
  rule: (n) => `Play ${n} rounds of any game. The most stars wins the cup!`, // shown
  overShown: 'That was the last round!', // shown
  wonShown: (cup) => `You won the ${cup}!`, // shown
  start: 'Play any game and get stars. The most stars wins the cup!',
  first: 'You are in first place!',
  place: (n) => `You are in ${ORDINAL[n]} place.`,
  up: (n) => `You moved up to ${ORDINAL[n]} place!`,
  last: 'One more round in this cup!',
  over: 'That was the last round! Let\'s see who won the cup.',
  won: ['Bronze', 'Silver', 'Gold', 'Emerald', 'Sapphire', 'Ruby', 'Diamond', 'Rainbow'].map((c, i, all) => `You won the ${c} Cup! ${all[i + 1] ? `Next comes the ${all[i + 1]} Cup.` : 'That is the biggest cup of all!'}`),
  missed: (n) => `You came in ${ORDINAL[n]}. Try for this cup again!`,
};
export const VOICE_TEST = 'Hi! Which one rhymes with cat: dog, hat, or sun?';

// ---- hints after a first miss, for the reading questions (math hints are made with each question,
// in gen/math.js). They point to a way to find the answer, never the answer.
export const HINTS = {
  passage: {
    detail: 'Look back in the story. Find the part that tells about it.',
    sequence: 'Find that part in the story. What came just before it, and just after?',
    vocab: 'Find the word in the story. Read the sentences around it for clues.',
    inference: "The story doesn't say it straight out. What clues does it give?",
    'main-idea': 'Think about the whole story, not just one part. What is it mostly about?',
    cause: 'Find the part where it happens. What made it happen?',
    character: 'Think about what the character says and does.',
    compare: 'How are they the same, and how are they different? Look back to check.',
    evidence: 'Read each sentence. Which one proves it, not just talks about it?',
  },
  vocab: {
    picture: 'Say the word to yourself. Which picture shows it?',
    category: 'Think about what kind of thing each one is.',
    function: 'Think about what each one is used for.',
    opposite: 'Opposites mean very different things, like hot and cold.',
    synonym: 'Find the word that means almost the same thing.',
    context: 'Read the sentence again. Which words give you a clue?',
    prefix: 'Look at the start of the word. What does that part mean?',
    suffix: 'Look at the end of the word. What does that part mean?',
    homophone: 'These words sound the same but mean different things. Which one fits?',
    multimeaning: 'This word has more than one meaning. Which one fits here?',
    analogy: 'How do the first two words go together? The last two go together the same way.',
  },
  maze: 'Read the whole sentence with each word. Which one makes sense?',
  sentpic: 'Read every word of the sentence. Which picture shows all of it?',
  truefalse: 'Read it again slowly. Could it really happen?',
  heard: 'Listen again. Look at every letter: the start, the middle and the end.',
  readpic: 'Point to each letter and say its sound. Then put the sounds together.',
  real: 'Sound out each one. Which one is a word you know?',
  spell: 'Say the word slowly. Write a letter for each sound you hear.',
  rhyme: 'Rhyming words sound the same at the end. Say each one with the first word.',
  sounds: 'Say the word slowly. Listen for each sound, one at a time.',
  listen: 'Think back to the story. Tap the speaker to hear it again.',
};

// After a first miss on a passage question: the part of the text where the answer is lights up.
export const LOOK = { shown: 'Look again at the part in yellow.', say: 'Look again at the part in yellow.' };

// ---- playing together (together.js)
// Turns are said by each child's picture ("Fox's turn!"), since names are never recorded.
export const AVATAR_NAMES = { '🦊': 'Fox', '🐼': 'Panda', '🐯': 'Tiger', '🦁': 'Lion', '🐸': 'Frog', '🐵': 'Monkey', '🐨': 'Koala', '🐧': 'Penguin', '🦄': 'Unicorn', '🐙': 'Octopus', '🦖': 'Dino', '🐶': 'Puppy', '🐱': 'Kitty', '🐰': 'Bunny', '🐻': 'Bear', '🐲': 'Dragon' };
export const TOGETHER = {
  who: 'Who is playing together? Tap two or three of you.',
  game: 'Which game?',
  turn: (avatar) => (AVATAR_NAMES[avatar] ? `${AVATAR_NAMES[avatar]}'s turn!` : 'Your turn!'),
  yourTurn: 'your turn!', // shown under the name
  help: 'Who can help? Tap your picture, and explain it in your own words.',
  helpShown: 'Who can help?', // shown
  justHint: 'Just the hint', // shown
  explain: 'explain it in your own words:', // shown after the helper's name
  noHint: 'How would you work it out?', // shown when a question has no hint of its own
  heart: '❤️ Teamwork! A heart for you both.', // shown, not said
  done: 'Great teamwork!',
  prize: 'Everyone gets a team prize for playing together!',
  // the team goal (v34): a meter everyone fills, said at the start and when it's full
  goalIntro: (n) => `Team goal: ${n} right answers together! Help each other to get there.`,
  goalTitle: 'Team goal', // shown
  goalNeed: (n) => `${n} right answers together!`, // shown
  goalHelp: 'Help each other to get there.', // shown
  goalDone: 'Team goal!', // shown
  goalDoneSub: 'You did it together!', // shown
  goalSay: { balloons: 'Team goal! You did it together! Now pop the team bubbles!', rocket: 'Team goal! You did it together! Extra fuel for the family rocket!' },
};

// ---- signing in with a secret picture code (signin.js)
export const CODE = {
  enter: 'Tap your secret pictures.',
  wrong: 'Not quite. Try again!',
  make: 'Make your secret code! Pick three pictures.',
  again: 'Now tap the same three pictures again.',
  nomatch: "Those didn't match. Let's start over.",
  made: 'Great! Remember your secret pictures.',
};
export const CODE_SHOWN = {
  makeNote: 'Only you will know them. You will tap them each time you play.',
  later: 'Not now',
  forgot: 'Forgot your pictures? A grown-up can help.',
  ok: 'Got it!',
};

// ---- the speed round (speed-ui.js)
export const SPEED = {
  pick: 'Math or reading?',
  intro: 'How many can you get right in one minute? Go as fast as you can, and if you miss one, just keep going!',
  go: 'Ready, set, go!',
  time: (n) => `Time! You got ${n} right.`,
  best: "That's your new best!",
};

// ---- worked examples (teach.js): the card's own lines
export const TEACH = {
  watch: "Let's see how!",
  yourTurn: 'Now you try!',
};

// ---- after a passage: tell it in one sentence
export const RETELL = {
  ask: 'Tell it in one sentence. What was it mostly about?',
  check: 'Did yours tell the big idea?',
};

// ---- Read to me (a child reads a story aloud to a grown-up)
export const READ_ALOUD = {
  intro: 'Read a story to a grown-up!',
  start: 'Read the story out loud. Your grown-up will listen.',
  done: 'Great reading!',
  again: 'Read it again! Can you make it even smoother?',
  faster: 'Wow! You read it smoother than the first time!',
  three: 'You read it three times! Great reading!',
  check: 'These are silly made-up words. Read each one the best you can.',
  first: 'Read to me first! Go and get a grown-up to listen to you read.',
  talk: 'You read it three times! Now talk about the story with your grown-up.',
  list: 'Read each word out loud to your grown-up.',
  listAll: 'You read every word right!',
};

// ---- chess
export const CHESS = {
  inCheck: "You're in check! Keep your king safe.",
  check: 'Check!',
  whatToPlay: 'What do you want to play?',
  promote: 'Your pawn made it to the end! Pick a new piece.',
  freeTurn: 'Move any piece anywhere! Can you catch mine?',
  boardUnlocked: (board) => `You unlocked the ${board} board!`,
  boardLocked: (stars, board) => `Earn ${stars} stars to unlock the ${board} board!`,
  oppLocked: (prev, name) => `Beat ${prev} to unlock ${name}!`,
  unlocked: (name) => `You unlocked ${name}!`,
  dragon: (after, note) => `Dragon's level is now ${after}. ${note}`,
  dragonSame: (helped) => `${helped ? 'You had some help, so ' : ''}Dragon's level stays the same.`,
  puzzle: 'Find checkmate in one move!',
  puzzleSolved: 'Checkmate! You solved it!',
  puzzleAgain: 'Not checkmate. Look again!',
  puzzleShow: 'Here is the checkmate.',
  badge: 'You earned a badge!',
  // the 🔄 button's question, said aloud (v40: a child who can't read it could end a game by mistake)
  newGame: 'Start a new game? This one will end.',
  newBoard: 'Start a new game? All the pieces go back to the start.',
};
export const DRAW_WHY = {
  stalemate: "Stalemate! The king can't move but isn't in check, so it's a draw.",
  insufficient: "There aren't enough pieces left to checkmate, so it's a draw.",
  repetition: "The same position came up three times, so it's a draw.",
  fifty: "Fifty moves went by with no captures or pawn moves, so it's a draw.",
};
// The end of a game: [the big picture, title, line]; spoken as "title! line".
export function chessResult(kind, how, opp) {
  return {
    caught: ['🏆', 'You caught them all!', `Every one of ${opp.name}'s pieces!`],
    win: ['🏆', 'Checkmate!', `You beat ${opp.name}!`],
    loss: [opp.emoji, 'Checkmate', `${opp.name} won this time. Good game!`],
    draw: ['🤝', "It's a draw", DRAW_WHY[how] || "It's a draw."],
  }[kind];
}
// The pawn race (v55, pawnrace.js): how it ended, across, caught (no pawns left) or stuck (none of them can move)
export function raceResult(won, how, opp) {
  const n = opp.name, beat = `You beat ${n}!`, more = `${n} won this time. Want to try again?`;
  return won ? ['🏆', { across: 'You made it across', caught: `You caught all of ${n}'s pawns`, stuck: `${n} can't move` }[how], beat]
    : [opp.emoji, { across: `${n} made it across`, caught: `${n} caught all your pawns`, stuck: "Your pawns can't move" }[how], more];
}
// What to play, and what it is about, in words that stay on the screen: on the start card, and on the bar under the board
export const KINDS = {
  race: { name: 'Pawn race', long: 'short game', what: 'Only pawns. First one across wins!' },
  game: { name: 'Chess', long: 'long game', what: 'All the pieces. Trap the king to win!' },
  puzzles: { name: 'Puzzles', long: 'one move', what: CHESS.puzzle },
};
export const GOAL = {
  race: 'Pawn race: first one across wins!',
  raceShort: 'First one across wins!', // (on a phone)
  game: (opp) => `Trap ${opp}'s king to win!`,
  check: 'Check! Save your king!',
  free: (opp) => `Catch all of ${opp}'s pieces!`,
};
// What the animal across the table says (v55: chess-table.js; when: chess-ui.js, chess-talk.js). Heard and read while a child looks at the
// board, so it is short. Piece names: PIECE_NAMES.
export const PIECE_NAMES = ['pawn', 'knight', 'bishop', 'rook', 'queen'];
export const TABLE = {
  // a game starts
  firstRace: "Let's race! First pawn across wins. Tap a white pawn.",
  firstGame: "Let's play chess! Trap my king and you win. You go first.",
  hello: ['Ready? You go first.', "Let's play! You go first."],
  again: 'You won last time. Now I want to win!',
  goOn: "Let's keep playing!", // (a game from an earlier round)
  // before the child moves
  mine: [(p) => `Uh-oh, is my ${p} in trouble?`, (p) => `Oh no, I forgot about my ${p}!`],
  yours: [(p) => `I can catch your ${p}!`, (p) => `Watch out for your ${p}!`],
  near: "Oh no, you're almost across!",
  close: "I'm almost across!",
  slant: 'Pawns catch on a slant. You can catch mine!',
  tap: 'Tap one of your pieces. Then tap where it goes.',
  // after a move
  lost: (p) => (p === 'queen' ? 'Oh no, my queen!' : `Hey, that was my ${p}!`),
  got: (p) => `I caught your ${p}!`,
  yikes: 'Yikes, my king!',
  crowned: 'Wow, your pawn turned into a new piece!',
  // 💡 and ↩️
  tryThis: 'Try this one!',
  here: 'Move it here!',
  catchIt: 'Catch this one!',
  solves: 'This is the piece to move!',
  noHints: 'No more hints in this game.',
  back: 'Okay, try another move.',
  // the round is over, the game is not
  later: "Let's finish our game next time!",
};

// ---- Monster Munch (its growth lines are growthLine in monster-pet.js)
export const MONSTER = {
  eggIntro: (hatch) => `A monster egg! Answer questions to keep it warm. After ${hatch} answers, it hatches!`,
  menu: (name, first) => `What should ${name} eat ${first ? 'first' : 'today'}?`,
  movedOut: (name) => `${name} is all grown up, and moved into the Monster Castle. And look, a new egg!`,
  hatched: 'It hatched! Pick a name for your monster.',
  hiIm: (name) => `Hi! I'm ${name}!`,
  earn: (stars, what) => `Earn ${stars} stars to unlock ${what}!`,
};
// The monster buddy: the monster a child is raising, in the corner of every game (play.js) and at
// home (app.js). Its surprises are said by extraLine (monster-pet.js).
// ---- My World (world.js): the page behind the numbers along the top of the home screen
// (the level and how far to the next surprise are said as two recorded parts: levels 1 to 40, 1 to 60 more)
export const WORLD = {
  open: 'This is your world! Tap anything to see it.',
  levelIs: (level) => `You are on level ${level}!`,
  toNext: (left) => `Learn ${left} more ${left === 1 ? 'thing' : 'things'} for your next surprise.`,
  // a tap on a thing in the meadow (world.js)
  egg: 'Your monster egg! Answer questions to keep it warm, and it hatches.',
  noPet: 'Play Monster Munch to get a monster egg!',
  pet: 'Your monster! Feed it in Monster Munch to help it grow.',
  castle: 'The Monster Castle! Your grown-up monsters live here.',
  castleSoon: 'When your monster grows up, it moves into the castle, and the castle starts to grow!',
  rocket: 'Your rocket! Look where it is flying.',
  noRocket: 'Play Rocket Ride to build your rocket!',
  chess: 'Your chess friends! More animals come to play as you win and learn.',
  tree: 'Your present tree! Presents for you land under it.',
};

export const BUDDY = {
  hatched: 'Your egg hatched! Give it a name at home.',
  castle: 'The monsters in your castle grew some surprises! Go and see them in Monster Munch.',
};

// ---- Rocket Ride
export const ROCKET = {
  intro: (stop) => `Let's fly to ${stop}! Every answer gives your rocket fuel. Then you steer it! Catch the crystals, and don't hit the rocks.`,
  arrive: (friend, fact) => `Hi! I'm ${friend}! ${fact}`,
  // what to do in each kind of flight (flights.js), shown as it starts, and said the first times
  open: 'Catch the crystals!',
  belt: 'So many rocks! Fly around them!',
  rings: 'Fly through the gap!',
  trail: 'Follow the crystals!',
  wind: "It's windy! Hold on!",
  rain: { titan: "It's raining! Catch the drops!", enceladus: "It's snowing! Catch the snowflakes!", candy: "It's raining candy! Catch it!", jelly: "It's raining jelly! Catch it!", dino: 'Dino eggs! Catch them!', crystal: "It's raining gems! Catch them!", bubble: 'Bubbles! Catch them!', robot: "It's raining cookies! Catch them!", rainbow: 'Rainbow rain! Catch the drops!', music: "It's raining music! Catch the notes!" },
  figure: { heart: 'Look, a heart!', star: 'Look, a star!', smile: 'Look, a smile!', dipper: 'Look, the Big Dipper!', orion: 'Look, Orion the hunter!', spiral: 'Look, a galaxy!' },
  magnet: 'A magnet! It pulls the crystals to you.',
};
export const flightLine = (spec, stop) => { const x = ROCKET[spec.kind]; return (spec.kind === 'rain' ? x[stop] : spec.kind === 'figure' ? x[spec.figure] : x) || ''; };

// ---- Royal Runway (runway.js). The invitations, the judges' lines and what each rail asks are with
// the rules, in runway-looks.js.
export const RUNWAY = {
  model: 'Welcome to Royal Runway! Pick your model.',
  theme: 'Pick a theme!',
  ball: 'Tonight is the ball!',
  first: 'Pick what fits the theme!',
  bonus: 'You learned something! Pick one more!',
  // on the wall while she dresses (v52): the theme, and the list of what the judges want to see
  want: 'The judges want to see:',
  granted: 'The judges will like that!',
  grantedAll: 'Now you have everything the judges want to see!',
  // the closet and its doors (v48, runway-closet.js; what each door asks is in runway-catalog.js)
  key: 'You earned a key! Which door will you open?',
  keys: 'You learned something! Here are two keys!',
  another: 'You have one more key!',
  locked: 'Your next right answer opens this door!',
  allOpen: 'Every door is open! Dress up any way you like!',
  touches: 'Every door is open! Add your finishing touches!',
  tried: 'You kept on trying! Here is one more key!',
  lockedLast: 'More right answers open more doors next time!',
  show: 'Show time!',
  rank: (name) => `You are a ${name} now!`,
  clothes: 'New clothes for Royal Runway!',
  world: 'Here is every look you made! Tap one to see it big.',
  // the end of a show (v52, runway-show.js; what each judge says is with the themes, and the awards' own words are in
  // runway-judge.js): the judges' gems, the podium, an award each, and at the ball the week's gems
  crowd: 'The crowd loved your walk!',
  most: 'Who has the most gems?',
  score: (n) => `${['One gem', 'Two gems', 'Three gems', 'Four gems', 'Five gems'][n - 1]}!`,
  place: ['You win first place!', 'You win second place!', 'You win third place!'],
  winner: (name) => `${name} had everything the judges wanted to see!`, // (a classmate)
  why: ['You had everything the judges wanted to see!', 'You only missed one thing!', "Next time, look at the judges' list while you dress!"],
  awards: 'An award for everyone!',
  award: 'You win an award!',
  star: 'You are the Star of the Ball!',
  nextBall: 'Twenty gems make you the Star of the Ball. Next week it could be you!',
  dance: 'Everybody dance!',
  countGems: 'How many gems did you win this week?',
};
// Its version for the littlest (v46; runway-sizes.js has the invitations): all they hear, since they don't read yet
export const RUNWAY_LITTLE = {
  goal: (color) => `Find three ${color} things, and everybody will dance!`,
  find: (color) => `Can you find something ${color}?`,
  yes: (color) => `Yes! That is ${color}!`,
  again: 'Tap it again to wear it!',
  pose: 'Strike a pose!',
  hearts: ['I love your look!', 'One heart! Next time, find three!', 'Two hearts! Next time, find three!', 'Three hearts! You found them all!'],
  twirl: 'Tap a dancer to twirl!',
};
