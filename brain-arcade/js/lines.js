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
export const TREASURE = { chest: 'A treasure chest! Tap it to open it.', found: 'You found a treasure!' };
export const GARDEN_NEW = 'Something new is in the family garden!';
export const BALLOON = { newTheme: 'You unlocked new bubbles!' };
export const TEAM = {
  day: 'Team day! You played as a team today, so everyone gets a team prize!',
  quest: 'Team quest done! Everyone gets a special prize!',
  prize: 'A team prize for you!',
  cheered: 'Someone cheered for you!',
  cheerSent: 'Cheer sent!',
  itemHint: 'This one is a team prize. Play as a team to win it!',
};
export const VOICE_TEST = 'Hi! Which one rhymes with cat: dog, hat, or sun?';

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
};

// ---- chess
export const CHESS = {
  inCheck: "You're in check! Keep your king safe.",
  yourMove: 'Your move!',
  check: 'Check!',
  whoToPlay: 'Who do you want to play?',
  promote: 'Your pawn made it to the end! Pick a new piece.',
  caught: ['Got it!', 'Gotcha!', 'You caught one!'],
  freeTurn: (opp) => `Your turn! Move any piece anywhere. Can you catch ${opp}'s pieces?`,
  boardUnlocked: (board) => `You unlocked the ${board} board!`,
  boardLocked: (stars, board) => `Earn ${stars} stars to unlock the ${board} board!`,
  oppLocked: (prev, name) => `Beat ${prev} to unlock ${name}!`,
  unlocked: (name) => `You unlocked ${name}!`,
  dragon: (after, note) => `Dragon's level is now ${after}. ${note}`,
  puzzle: 'Find checkmate in one move!',
  puzzleSolved: 'Checkmate! You solved it!',
  puzzleAgain: 'Not checkmate. Look again!',
  puzzleShow: 'Here is the checkmate.',
  badge: 'You earned a badge!',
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

// ---- Monster Munch (its growth lines are growthLine in monster-pet.js)
export const MONSTER = {
  eggIntro: (hatch) => `A monster egg! Answer questions to keep it warm. After ${hatch} answers, it hatches!`,
  menu: (name, first) => `What should ${name} eat ${first ? 'first' : 'today'}?`,
  movedOut: (name) => `${name} is all grown up, and moved into the Monster Castle. And look, a new egg!`,
  hatched: 'It hatched! Pick a name for your monster.',
  hiIm: (name) => `Hi! I'm ${name}!`,
  earn: (stars, what) => `Earn ${stars} stars to unlock ${what}!`,
};

// ---- Rocket Ride
export const ROCKET = {
  intro: (stop) => `Let's fly to ${stop}! Every answer fills your rocket with fuel. Then steer: grab the stars, and dodge the rocks!`,
  arrive: (friend, fact) => `Hi! I'm ${friend}! ${fact}`,
};
