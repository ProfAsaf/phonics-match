# Brain Arcade

A math-and-reading game for kids from Pre-K through about 4th grade. Kids pick a game (Balloon Pop, Chess, Monster Munch, Rocket Ride) and Math or Reading; the questions inside adapt to each child's level, skill area by skill area. Beginning readers also get **📖 Read to me**: they read a short decodable story out loud to a grown-up, three times. A grown-up area shows grade-level estimates by category, like IXL's diagnostic strands and DIBELS' measures, plus progress over time.

Plain HTML, CSS and JavaScript: no build step, no server, no accounts. Everything is saved on the device; optional **family sync** keeps it the same on all the family's devices (through a free Firebase database).

## Play it

On this computer, and on an iPad or phone on the same Wi-Fi:

```bash
node tools/serve.mjs
```

It prints the addresses to open (Windows may ask once to let Node through the firewall: allow private networks). Any static web server works too.

To keep it on the iPad for good, publish the folder (GitHub Pages, like the other games), open it in Safari, and use **Share → Add to Home Screen**. That also keeps Safari from clearing its saved progress.

## First-time setup (grown-up)

1. Tap **Set up players** and add each child: name, grade, picture.
2. Optional but worthwhile: open **School scores** and enter the IXL LevelUp numbers and the DIBELS color bands from the school reports. The first level check then starts near the right place and finishes more accurately.
3. Hand over the device. The first time a child picks Math or Reading, the game runs a **level check** for that subject: 30 questions from 1st grade up (three rounds of ten), 20 in kindergarten and 14 in Pre-K (two rounds), with one try per question, no buzzer and no ✕, and a "🤔 Not sure" button. After each answer the right one shows for a moment with a green ✓ (on the child's own pick when it was right), so a child and a grown-up watching can tell (v33). The ribbon shows "round 1 of 3" and so on, and it can be spread over several sittings. In practice it always runs to the full length: each of the 6 math and 7 reading strands needs a few answers.

Later, hold the ⚙️ on the "Who's playing?" screen for two seconds to open the grown-up area.

## Secret picture codes and family sync

**Secret picture codes.** From kindergarten up, the first time a child taps their name they make a code: three pictures (a dog, a star, a rocket...), tapped twice to be sure. After that they tap their pictures to start. A miss just asks again, and after three it says a grown-up can help; signing in shows ⭐s, not the pictures. "Not now" skips making one for the day. In the grown-up area, **Edit player** shows the child's code, can make a new one, and turns codes on or off for that child (Pre-K is off unless turned on). It keeps siblings out of each other's games; it isn't a password.

**Family sync.** Keeps each child's games the same on every device: progress, stickers, pets, trips, codes and the family garden. The voice, the music and other device settings stay with each device. In the grown-up area, open **☁️ Family sync** and **Start** on the device the kids have played on most: it shows a family code, four words and a number. On each other device, **Join** with that code (on a new device, "Join your family" is on the welcome screen). Joining replaces that device's games with the family's.

Devices sync a few seconds after a round, when the game opens or comes back online, and every two minutes while it's open, but never in the middle of a round. If a child played on two devices before they synced (say, one offline), both count: stars and counts add up, histories join, and a level reached on either device stays. Keep the family code with the grown-ups: anyone who has it can see and change the kids' games. **Stop syncing on this device** keeps its games but stops sharing them; **Erase everything** (💾 Backup) also stops syncing.

Setting it up, once: a free Firebase project with **Authentication → Anonymous** turned on and a **Firestore Database**; its web config (`apiKey`, `projectId`) goes in `js/sync-config.js` (not secret: the rules decide what anyone can do), and `tools/firestore.rules` gets pasted into **Firestore → Rules**. A family's games are stored under a hash of its code, so only devices that know the code can find them; nothing can be listed or deleted, and nothing can be written outside a family that was made. The family's project is set up (v27).

## How it adapts

Every skill area ("strand") has its own level on a grade scale: 0 = start of kindergarten, 1 = start of 1st grade, 2.5 = middle of 2nd grade, negative = Pre-K. Like IXL's diagnostic, a level of 2.7 (shown as **270**) means "ready to learn late-2nd-grade skills": easier skills are mostly mastered.

- Each question has a difficulty on the same scale. After every answer the game updates a probability distribution over the child's level in that strand, allowing for lucky guesses and slips (`js/model.js`). Between days it widens a little, so it follows a child who is learning.
- **Level check:** each question is the one expected to teach the game the most about the child (`bestB`). Strands far outside the child's range are skipped; later strands start from what earlier ones showed.
- **Practice:** most questions are pitched so the child gets about 80% right, some easier (review) and some harder (stretch). Two misses in a row make the next question easier. A wrong answer gets a hint and a second try, then the right answer and a one-line explanation. Right and wrong show at a glance (v33, `mark` in `js/ui.js`): a wrong pick gets a red ✕ (a typed answer turns red, crossed out, with a ✕, until the next try), a miss with no hint says "Not quite. Try again!" on screen, and after a second miss the right answer gets a green ✓ and the explanation card is headed "✓ The answer is".
- **Teach first** (`js/teach.js`): before a question on a skill that is new to the child, or after two misses in a row on it, a short worked example shows one way to do it, step by step, while the voice says each step. There are 37 examples covering 24 of the skills children meet most, each about 20–40 seconds: count each one once, count on, make a ten, think addition, skip count, break a times fact apart, carry and trade tens, fractions as parts, number-line jumps, area and perimeter, the clock, rhymes, blending, sounding out, spelling sounds, context clues, trying each word in a sentence, looking back in a story, the main idea, and which sentence proves it.
  - The child can tap Next to go faster, Again to watch it again, or Skip. At most two a round, none in a level check, none for a skill all below the child's level, and the same skill at most once a day after misses. The examples take turns, so a second showing is a different one where there is one.
  - The report's Activity tab lists them, with how the answers went since. Edit player → Show how first turns them off.
  - `drafts/teach-gallery.html` (served by `node tools/serve.mjs`) shows every example's steps on one page, for checking them.
- **Hints:** a first miss shows a hint that points to a way to work it out, never the answer. Math hints are made with each question ("Make a ten: 8 + 2 = 10. Then add the 3 that are left." "Think multiplication: 8 × what makes 56?"). Reading hints go by the kind of question: for a passage, by its question type ("The story doesn't say it straight out. What clues does it give?"); for vocabulary, by its kind (context clue, opposite, prefix...).
- **Typed answers** (`js/keypad.js`, `js/typing.js`): math facts, sums, differences, missing numbers and word problems are answered on a number pad from Kindergarten up, and spelling with the whole alphabet (ABC order) from 1st grade. The easiest words keep their letter tiles. "Which spelling is right?" becomes "Write the word you hear": the word, a sentence with it, the word again. A typed answer gets a second try too, and a spelling keeps its right first letters. Typed questions are aimed a little easier, since a guess almost never works; in simulation a 3rd grader gets about 75% of them right, with honest levels. Edit player → Typed answers can turn them off, or on at any grade. A hardware keyboard works too.
- **Fewer two-choice questions:** true-or-silly and even-or-odd come up less often.
- **Spaced review** (`js/review.js`): a question missed on the first try (or answered "Not sure") comes back two questions later in the same round ("🔁 One more time"), then on later days ("🔁 From before"): the next day, and 4 days after that; right both times, it's done, and a miss starts it over. The second chance in the same round doesn't move the level estimate or the growth page (the answer was just shown). Up to three from earlier days a round (two in a round of 8), three questions apart, never among its first two questions, and no worked example right before one (a comeback checks what stuck). Only misses at or near the child's level are kept for later days (a stretch question above it often misses), up to 30; when the list is full, the one furthest above the child's level now goes first, then the oldest. Not passages (they come back when read again), and never in a level check. In simulation about one question in ten is a same-round second chance and a quarter come from earlier days, and 18–35 saved misses finish both later checks in 60 rounds (with one a round, it was 2, and over half were dropped). The question comes back as it was, with its answers reordered. The report's Activity tab shows how many are waiting and how the comebacks went.
- **Math facts from the growth grid** (`js/facts.js`): adding, taking away, times tables and dividing come from what the child knows, not only their level. Each of the 279 facts (the growth page's grid cells) has a difficulty: ×1, 2, 5 and 10 first, then ×3 and ×4, then 6–9 by 6–9; a division a little after its times fact. Most practice questions (70%) take a fact that isn't solid yet and is within reach: one right once on an earlier day first (a second day makes it solid), then ones missed (however easy), then new ones nearest the child's level. The rest keep known facts fresh, the longest since last right first. A fact well below the child's level and never missed counts as known, so a 3rd grader isn't held on ×2 until all of the easy facts are solid. After two misses in a row, a known one. In simulation a 3rd grader's times tables went from 28 of 30 easy facts to about half ×3, ×4 and ×6–9, and dividing from 5% to 10% of math.
- **Speed round** (`js/speed.js`, `js/speed-ui.js`; ⚡ on the home screen, from Kindergarten, once the subject's level check is done): one minute, as many as you can, of easy questions a step below the child's level. Math: facts the child has got right before, light ones and ones not yet fast more often (adding and taking away within 20, then times tables, then dividing from about 3rd-grade level), never three-number sums. Reading: read a word and tap its picture (from the first decodable words), or from 2nd grade pick the word that fits a sentence, like the school's timed Maze. Personal bests only, a chart of the last ten, one to five stars, and nothing lost for a miss. A fact or word right within a few seconds gets ⚡ on the growth page. The report's Activity tab lists bests and recent scores; Edit player can turn it off.
- **Time by importance:** areas don't get equal time.
  - Each strand counts by how much it matters at the child's grade (`strandImportance` in `js/curriculum.js`): letters and sounds early on, then phonics, then comprehension and vocabulary; in math, each grade's core work, such as times tables and fractions in 3rd grade.
  - Each strand also counts by how far behind the child is there.
  - Inside a strand, the grade's core skills come up more often, a few formats that teach little come up less (say, "which spelling is right?"), and skills for younger children step back after their grade.
  - Decoding first: from 1st grade "tap the word you hear" mostly gives way to reading a word and finding its picture, and real or made-up words; from 3rd grade it isn't asked (sight words are only hear-and-tap, so a 3rd grader at grade level gets none). A 1st grader's sound work is sound boxes and blending, not rhyme, syllables or first sounds, and their stories are read, not heard: a skill kept for younger children gives way to this grade's skill within reach. In simulation a 1st grader behind in reading went from 20% hear-and-tap to about 10%, from 5% rhyme, syllables and first sounds to none, and segmenting from 5% to 7–10%.
  - A child reading at 2nd-grade level or above, from 3rd grade, gets no passages below 2nd grade (their questions can be answered by matching words); one reading below grade level still does.
  - An important strand whose estimate dips below its easiest skills keeps coming at its easiest.
  - In simulation, a 3rd grader behind in comprehension went from 14% to 35% passage questions, and from 5% to 13% times-table facts, while geometry fell from 21% to 8%. A 1st grader behind in reading spends about half the reading time on phonics, sound skills and sight words.
  - Focus areas in Edit player still add more. The report's Activity tab shows "Recent questions by area".
- Questions that test reading never read the text aloud; listening and math questions are read aloud for children who aren't reading fluently yet (adjustable per child).
- **Read it first** (v24, the educator's review): a reading question the voice doesn't read out, with a story or with many words on screen, can't be answered faster than the words could be read (about 550 words a minute, far faster than a child reads; a story counts the first time it shows). An earlier tap isn't counted, a note says "👀 Read it all first!", and the voice says to read the story (or the question and every answer) first.
- **Pre-K** (v24): the answers wait until the question has been said (the 🔊 pulses meanwhile), so tapping before listening earns nothing; counting pictures can be tapped, each one getting the next number, said out loud (the round's first counting question says so); every button on the question screen is at least 56 pixels; and letter sounds come up about four times as often (about one reading question in ten), starting with sounds you can hold, like m, s and f, from three letters.

Simulated children (`test/sim.test.mjs`) check that the level check lands within about a quarter grade when school scores are entered, and within about 0.4 grade without them.

## The games

While a question is up, its answers dock at the foot of the screen and the game's world stays in view above them (in Chess the board shrinks into the room the question leaves, beside it on a wide screen, and grows back for the move; on a phone a reading passage gets that room while its answers are up). Each game plays its own little game around the questions: a right answer on the first try earns a turn (bubbles to pop, a treat, fuel, a chess move), and during a level check every answer does, since no right or wrong is shown then. A right answer on the second try lights up and gets a "Yes! You got it", but no turn, so guessing doesn't pay; the first time in a round a note says what a first try earns. The turns are kept short, so most of a round is spent on the questions (the report's Activity tab shows the share for each game). The question itself is never timed and nothing moves while the child answers, so the play never affects the level estimates. Everything a child builds up is saved on the device with the rest of their progress.

**Balloon Pop** (`js/balloons.js`, `js/bubbles.js`). The answers float up as balloons. Popping the right one lets out a big soap bubble.
- It bounces around the sky, off the edges and off the others, until the child pops it and all its pieces. Nothing pops by itself.
- Every pop splits a bubble into three smaller ones, three sizes down, so each right answer makes 13 pops (it was 39, which made the popping longer than the question).
- A burst ends as a little field of small bubbles to tap or swipe through, with bubble-wrap snaps. Then the next balloons come up.
- A few bubbles have a little friend inside. Popped friends go into an album in the sticker book: 44 friends, the rare ones glowing (`js/bubble-album.js`). Most are friends already met, and now and then a new one turns up, so the album fills over about 30–40 rounds.
- A **golden bubble** comes with a learning moment: a right answer that makes a fact solid, or a question missed before and answered right now (at most two a round; it used to be one burst in seven, by chance). It and its pieces hold rarer friends, and every golden pop sets off the bubbles around it.
- **Bubble themes** come with stars (🎨 in the corner): soap, then rainbow at 60 stars, ocean at 160, candy at 320, space at 520 and jelly at 800. A new one waits in the gift box.
- The last few small bubbles glow so they're easy to find.
- A question answered on a card or by spelling gets a balloon instead. It fills up above the answers as the child types (tapped before it's full, it wobbles), then floats up and waits for the child to pop it, with a hand pointing at it after a moment. It pops by itself only if nobody taps it for 9 seconds (v28; it used to pop after about a second, before most children got to it).
- **The hills grow with the child** (`js/hills.js`, v28). Every bubble friend found lives on the hills: the first ones big in the front meadow, later ones farther back. A friend freed again hops, and a new one jumps in there and then. Each level brings something new: a kite at level 2, birds at 3, a windmill at 4, a hot air balloon at 5, a little house at 6, a Ferris wheel at 7, a rainbow at 8, a castle at 9 and a second balloon at 10. They move (the kite sways, the sails and the wheel turn, smoke rises from the chimney). A new one arrives with a sparkle and a note the first round it's there ("A windmill came to your hills!"). The sky things hide in the ocean and space themes.
- **The child's own monsters walk the far hills** (`lifeArt` in `js/hills.js`, v30): the one being raised (once hatched), then the Monster Castle's newest, three at most, each strolling its own stretch of the far ridge and back with a waddle (never under 15 px tall, so they still show when a tall question and the number pad squeeze the landscape on a phone; v31). Playing together, the children's monsters take turns. A child who has played Rocket Ride sees their rocket, built as they built it, fly over the hills now and then (7 seconds in, then every half minute).
- **Prettier bubbles with each level** (`BUBBLE_FX` in `js/bubble-album.js`, v30), on top of whichever theme is picked: at level 3 the rainbow on each bubble's film slowly turns; at 5 the bubbles twinkle and a pop leaves sparkles; at 7 a pop throws coloured stars; at 9 each bubble glows softly in its own colour. Each is shown off once, with the round's first bubbles ("Your bubbles sparkle now!").
- The round ends with the bubbles popped, any new friends, and the totals so far, as balloons rise (a tap pops them). Pre-K bubbles are bigger and slower.

Fingerpaint's Bubbles game is the same idea, as free play.

**Monster Munch** (`js/monster.js`, `js/monster-pet.js`, `js/monster-art.js`). Each child raises their own monster:
- It starts as an egg. Three answers keep it warm until it hatches, and the child names it.
- Once a day the child picks the day's menu (🍽️ changes it): berries, veggies, sweets, pizza or fish, then honey and ice cream, which open as learning surprises; each has its own horns, pattern and tail. Every right answer is a treat. After a wrong one it tilts its head, curious (it never pulls a yuck face at a mistake).
- **Special eggs** come from learning surprises, not chance: winged, starry antennae, sparkly, a rainbow tummy and golden. The egg shows it, and the monster keeps it.
- What it eats most shapes it: first its colour, then horns (15 treats), then a pattern from its second favourite (40), and finally a tail (80, grown up).
- **Surprises** (v26) make every monster its own: features picked at random as it grows. One comes when it hatches, one at each new size, and once it's grown one every 20 treats. There are 18 kinds (ears, a tuft of hair, eyebrows, eyelashes, cheeks, tusks or a big front tooth, whiskers, a mark on its tummy, claws, an eye on a stalk, spikes or a frill, a second tail, teeny wings, a nose, a mustache, glowing spots, fuzzy fur, big or stripy feet), most in a few styles. What it eats tips the odds (fish makes whiskers likelier, honey a fuzzy coat). One it already has can come back bigger, twice at most; once it has eight kinds, all as big as they get, its colours shift a little instead. Nothing caps it: a monster never stops changing.
- A grown monster moves into the Monster Castle (🏰), and a new egg arrives. In the castle (`js/castle.js`, here and in My World) the grown monsters stroll about the hall and rest, and two that meet now and then stop to say hello: a heart, a wave or a song floats up and they hop (`castleLife`, v30). A finger can pick one up, dangling, and set it down anywhere on the floor; set down by another, they greet. A tap makes one jump and say its name. Kept small on purpose, so it stays a place to visit, not another game; with reduced motion they stand still. They keep growing there: every 40 treats the child gives the monster they're raising, each castle monster gets a surprise (rolled when the child is next home, two at most at a time). The home screen says so once, the Monster Munch button shows ✨🏰, and in the castle a ✨ marks each one with something new; a tap says what.
- Star totals unlock hats (👒 button) and things for its room, 29 in all, up to 2,000 stars; new ones wait in the gift box.
- Tapping the monster makes it giggle, and the Monster Munch button on the home screen shows the child's own monster.

**The monster buddy** (v26, `js/play.js`). The monster a child is raising comes along to every game: it stands in the top bar, between the dots and the stars, at its own size (a baby is smaller). A first-try right answer in any game is a treat (any answer in a level check): a bite of what it eats flies over and it chomps (its Monster Munch menu, or a bite of anything until one is picked). A miss makes it tilt its head; a tap on it says how many more treats until it grows. When it hatches, grows a size or gets a surprise, a big moment comes after the answer, before the next question: the monster up close, with what happened said aloud. A monster that hatched in another game gets its name at home (or in Monster Munch, whichever comes first), and a grown one moves into the castle from home too. Playing together, each child's own monster is up on their turn. Each child's monster also peeks out from their button on "Who's playing?". On the home screen the Monster Munch button shows the monster being raised with its castle family beside it, bobbing (two on a phone, four on a bigger screen): any with a new surprise first, then the newest.

**Rocket Ride** (`js/rocket.js`, `js/space.js`, `js/space-art.js`). A trip across a saved star map:
- The answers are fuel orbs. After each right one the child steers the rocket for 4 seconds by dragging anywhere, grabbing stars and dodging rocks. The rocks speed up and multiply when the child flies well, and ease off after bumps.
- Each stop takes 6 to 12 fuel, so a child reaches about one stop per round.
- At each stop an alien friend says hello and tells a true, simple fact: the Moon, Mars, Ceres, Jupiter, Europa, Saturn, Titan, Uranus, Neptune, Pluto, a comet, Proxima Centauri.
- After that come pretend planets (Candy, Jelly, Dino...), which say they are pretend, then a second real map, **deep space** (it opens as a learning surprise; until then the map shows it locked): Mercury, Venus, Phobos, Io, Ganymede, Callisto, Enceladus, Miranda, Triton, Charon, Halley's Comet, Polaris, Sirius, Betelgeuse, the Orion Nebula and the Andromeda Galaxy. After that the pretend planets loop, with new friends each time round.
- The 🗺️ map shows the friends met, in its three parts.
- The stars grabbed while steering buy **rocket parts** in the 🔧 garage: paints, fins, flames and windows (about 2,700 stars in all, roughly 50 rounds). Bought parts are kept; a red dot shows when something new is affordable.

**For every game: growth, a daily treasure and the family garden.**
- **The numbers along the top and My World** (`js/world.js`; v28). Under the child's name the home screen has a row of numbers (`statsBar`): the child's **level**, one more than the learning surprises so far (`levelOf` in `js/milestones.js`), in a ring that fills on the way to the next one; stars; things learned; and from kindergarten up the two scores (a child without scores sees skills mastered and books read instead, if any). Five at most, so they fit a phone. Only learning moves the level (not stars), and it never goes down. The Math ✓ / Reading ✓ row that sat at the foot of the home screen is gone: it took room, and the numbers say more. A tap anywhere on the row opens **My World**, one page with everything: the level and the surprises it brought, presents waiting, the numbers (stars, things learned, the two scores from kindergarten up, skills mastered, books), the monster being raised and the Monster Castle's hall (`js/castle.js`, shared with Monster Munch's 🏰: tap a sparkly monster to hear its surprise), the rocket with where it's flying and the space friends met, the chess animals (open, or locked 🔒) and badges, and the newest stickers, treasures and bubble friends. Its cards open the growth page, the sticker book and the presents, which come back to it. (The ⭐📒 and 🌱 buttons moved there; 🎁 stays on the home screen when presents wait.)
- **🌱 My growth** (in My World, `js/growth.js`, `js/growth-ui.js`). The child's own progress:
  - **📊 My scores** (`js/scores.js`, from kindergarten up; Edit player can turn it off or on for Pre-K): the same numbers as the grown-ups' report, so child and grown-up talk about the same thing. A tile per subject shows the overall level (e.g. 372, "Late 3rd grade") and the ▲ rise since the level check; tapping it opens each area (strand), with a child's name for it ("Facts and word problems") over the report's ("Operations & algebraic thinking"), a bar from K to 6th grade with a green trail from where the level check put it, and the school's IXL math score if the grown-up entered it. The number appears once the subject's level check is done ("Finding your score: 1 of 3 rounds done" before). Each child sees only their own, and unlike the report there is no "typical for the grade" line, no colours and no ▼. After a round the results card says "📊 Your math score: 372" the first time, then only "Math score up! 365 → 372" when it passes the highest one it told by 5 points or more (a round moves the estimate up and down by a few points). In simulation a child growing a grade in 30 rounds a subject heard it in 13–22 of 60 rounds; one not growing, in 0–1 of the last 30;
  - skills mastered since the level check, by name and date (skills mastered during the check count as known). A skill counts only when the level estimate passes it *and* the child's own answers show it: three in four right at that level, on two different days; for a skill with a facts grid (adding, taking away, times tables, dividing, letters, letter sounds, numbers), three quarters of the facts it asks each right on two different days. When answers at a mastered skill's level go mostly wrong, it shows as 🔁 practising again until three in four are right;
  - collections that fill from right answers on the first try: letters, letter sounds, numbers, shapes, adding and take-away facts, times tables, dividing, sight words, words read, words spelled. A cell is light after one right answer and dark once right on two different days; a miss turns a dark cell light again, so it needs another day. Tables open into a full grid;
  - stories read (and words read), and totals.

  The results card shows what was learned that round ("New skill mastered!", or "You learned something new!" with the facts).
- **Daily treasure** (`js/family.js`). The first finished round each day opens a treasure chest: one of 40 treasures, collected on the first page of the sticker book. The 8 rare ones come only on a day something was learned. Missing a day costs nothing.
- **The family garden**, on the who's-playing screen: every child's stars together grow one garden, a new plant or animal every 100 stars (40 in all). Everyone helps, so nobody is compared.
- **Team play** (`js/team.js`): rewards each child gets when all of them do something, so cheering each other on pays off.
  - *Team day*: when everyone on the team finishes a round on the same day, each child gets a team prize (a team sticker; a page of 36 that only team prizes fill).
  - A Pre-K child is a *helper* (💛): they're on the team and get every team prize, but team days and quests don't wait for them, so a 4-year-old isn't pulled into playing every day. With only one older child on the team, everyone counts.
  - *The week's team quest* (Monday to Sunday, one of six in turn: questions, stories, cheers, stars, different games, new things learned): each child has their own goal (smaller for Pre-K). When all of them reach it, each gets a special prize for the game they play most (team-only heart and party bubbles, a heart bow and a team trophy for the monster, team colors and a sparkle flame for the rocket, hearts and team chess boards) and a team trophy.
  - *Cheers*: after a round a child can cheer a brother or sister (once a day each); the cheer pops up on their home screen.
  - The who's-playing screen shows who has played today and everyone's progress on the quest; prizes are opened on each child's home screen.
  - The team is every player still on it (Edit player → "On the family team"; untick a test player) who has played in the last two weeks; it needs at least two.

## Rewards: one highlight, a gift box, learning surprises

v24 follows the designer's review: fewer, bigger rewards, tied to learning rather than luck.
- **One highlight a round.** The results card shows one thing, in this order: a learning surprise, a new skill mastered, a score, facts learned, a team day, a sticker, the daily treasure. Under it: "🌱 6 more things to learn for your next surprise", and how many presents are waiting.
- **🎁 The gift box** (home screen, `js/gifts.js`): everything else waits there, opened one present at a time with a tap: other stickers and treasures, team cheers and prizes, the monster's new hats and room things, new chess boards and bubble themes, and learning surprises. The pop-ups that used to come in the games and at home now go here. While presents wait, the home screen says so (at most every 10 minutes).
- **Learning surprises** (`js/milestones.js`). Things learned count: facts that turned solid, words and stories read for the first time, finished Read to me stories, 3 for each book read with a grown-up and 5 for each skill mastered. At 6, 15, 26, 40, 56, 75, 98, 125, 155, 190, 230 and 275 (then every 50) a surprise opens, in order: chess puzzles, the monster's honey menu, deep space on the rocket's map, a winged egg, Monkey in chess, the ice cream menu, a starry-antennae egg, Lion, a sparkly egg, a rainbow egg, Bear and a golden egg; after that, special eggs again. My growth shows the count, how many to the next one, and the surprises so far. A save from before v24 keeps what it had opened.
- **No random rare drops:** golden bubbles, rare treasures and special eggs all come with learning. Stickers come every 24 stars (half as often as before).
- **Time to read.** After two rounds in a day (Edit player → Time to read: 1–4 rounds, or off) the results card suggests Read to me or a real book. **📚 We read a book** on the home screen: a grown-up holds the button to say yes, optionally with the title and a cover colour; it earns 10 stars, goes on the bookshelf on My growth, and the report's Reading tab lists the books.

## Sound and music

The sound effects (`js/sfx.js`) are made in code: a wooden tap, a balloon pop, marimba notes for a right answer and a gentle "uh-oh" for a miss, chess clacks, bubble plips that climb a scale, all through one compressor and a small reverb, with a ceiling so 40 bubble pops at once stay comfortable. **Background music** (`js/music.js`, v24) is soft, made in code too, and never loops in an obvious way: a tune for the home screens and one for each game (a lilting waltz for Balloon Pop, a swung bounce for Monster Munch, slow spacey pads for Rocket Ride, a calm felt piano for Chess). It dips about 12 dB while the voice speaks, stops for Read to me and in the grown-up area, and pauses when the app is in the background. Settings → Background music turns it off. On an iPhone or iPad the silent switch mutes the effects and the music but not the voice. `drafts/sound-lab.html` plays every effect and theme, with a level meter; `node drafts/sound-check.mjs` measures them.

## The art

v24 draws the scenes in code, as flat SVG in the monster's outlined style (`js/art.js`, `css/art.css`), in place of emoji scenery:
- **Balloon Pop:** a sky over far mountains, hills with outlined trees and a meadow of flowers, with drifting clouds and a slowly turning sun. Each bubble theme recolours the same drawing (space has stars and a planet, the sea has light rays, party has confetti). The land stays in the bottom part of the scene so the sky is clear for the balloons.
- **Monster Munch:** a room with striped wallpaper, a curtained window, a plank floor and a rug under the monster. Every room unlock is a drawn prop with its own place, and every hat is drawn to fit each of the four body shapes. On a phone, with the answers up, the small props step aside.
- **Rocket Ride:** a nebula with drifting and twinkling stars, a ringed planet and a cratered moon the parked rocket stands on; in flight the ground slides away and warp streaks show.
- **Chess:** a warm room tinted by the board's colours, a hanging lamp and a wooden table under the board (windows when the screen is wide).
- **Home and sticker book:** drawn pictures on the game tiles, Read to me and Speed round, each moving a little (v30): the balloons sway, the knight hops now and then, the monster breathes and blinks (its castle family blinks too), the rocket hovers over its flickering flame, Read to me's sound waves pulse and the Speed round's clock hand ticks round; the family garden is a scene with a fence, a gate and a path, each thing standing on the grass like a sticker; in the sticker book a sticker still to come shows as a faint shape, and stickers found get a white edge and a little tilt.
- With reduced motion on, everything holds still. `node drafts/art-shots.mjs [ipad|ipadL|iphone]` takes screenshots of every scene.

## Play together

🤝 on the who's-playing screen: two or three children play one round of Balloon Pop or Rocket Ride on one iPad (`js/together.js`; the round is `js/play.js` with "seats").
- Each child picks math or reading and gets their own questions at their own level, taking turns (5 each for two, 4 each for three). A passage's questions stay with one child. Each turn is said and shown big ("Panda's turn!", by the child's picture, since a name can't be recorded); the question card is outlined in the child's colour, with their avatar in the header.
- Balloon Pop: every right answer lets out bubbles that everyone pops together, into a family bubble record and album (`family.party`). Rocket Ride: everyone's answers fuel one family rocket, which flies its own trip to the next stop (`family.partyTrip`).
- **Helping** (v24): after a first miss, "Who can help?" shows the others' pictures. A helper taps theirs, sees the hint and explains it in their own words (or the child can take just the hint); a right answer then earns a ❤️ teamwork heart for both.
- The results show the team's totals and hearts, not each child's score.
- Each child's answers count for them as in any round (levels, stars, days, team days). Playing together also gives each of them a team prize once a day ("You played together!").
- A child whose level check for a subject isn't done can't join for that subject (a team round never runs a level check).

## Story pictures

The listening stories (read aloud to the youngest) and the Read to me stories have pictures (`js/scenes.js`, `content/scenes.json`): one of 19 drawn backgrounds (park, farm, forest, beach, under the sea, kitchen, bedroom, classroom, shop, space, a plain storybook stage...) by day, night, sunset, dawn or rain, with the story's characters and things placed in it as emoji, like stickers in a picture book.
- **Longer listening stories** (v24, for the 1st grader the educator reviewed): 30 stories of 80 to 128 words, at levels from early kindergarten to the start of 1st grade (0.3 to 1.0), each with a "why" question, a detail question and a feeling or order question; their answers show their words under the pictures (in a white label on Balloon Pop's balloons and Rocket Ride's orbs). A child whose comprehension level is 0.3 or more gets these instead of the short ones, which stay for the youngest (the engine aims a little below a child's level, so the level, not only the aim, decides). `node tools/check-content.mjs content/listening.json` checks them (length, three typed questions with a why, answer positions, right answers not usually the longest or shortest), and `test/listening.test.mjs` checks the choice between short and long.
- A listening story's picture shows the setting and characters, never an answer to its questions: no answer's emoji or anything named like it, the plain stage when a question asks where it happens, and no background that draws an answer (a sunny sky when the answer is the sun). The story card used to show the first question's answer as its emoji; now it shows the picture.
- A Read to me story's picture comes after the reading, not beside the words, so a beginning reader decodes rather than guessing from the picture.
- Helpers wrote the 175 layouts from `drafts/SCENES-BRIEF.md`; `node tools/check-scenes.mjs` checks them (including weather that contradicts the story), and `drafts/scenes-gallery.html` shows them all.

## Read to me

For beginning readers (on the home screen from kindergarten to 2nd grade; Edit player turns it on or off for anyone). **Read to me first:** on about 4 days a week, the first time the child opens their games on a day with no round yet, the game asks them to get a grown-up ("👂 A grown-up is here" or "Not now", asked once a day; Edit player → Ask for Read to me first turns it off). The child reads a story **out loud to a grown-up, three times**. The grown-up taps **Start**, taps any word the child misses or skips (again to undo), and taps **Finished**, or **They stopped early** and then the last word read.

- After each read, bars show the words read right in a minute, read 1 against read 2 against read 3, with "🚀 9 more words a minute than the first read!" when it's true. The missed words come up as buttons: tap one to hear it, then say it. Each read earns 3 stars, and finishing a story 5 more.
- **The stories are decodable** (`content/readaloud.json`, 90 of them: three short ones for each of the 23 Phonics Match steps from short a to two-syllable words, and 21 longer ones): every word is one the child has been taught by that step, from the word bank (`phonics1.json`) or the sight words taught by then. `node tools/check-stories.mjs` checks them (titles too), and `npm test` runs the same check. 28 are Phonics Match's check-up stories; 62 were written for Brain Arcade (`drafts/READALOUD-BRIEF.md`).
- **The level** starts at the child's phonics level, then follows the first (cold) read of each story: 97% of words right or better and the next story is one step harder; under 90%, one step easier. A grown-up can pick any story ("choose another story").
- **Word lists**: "📝 Word list" on the Read to me screen shows ten words (six at the child's step, two from the two steps before, two sight words, in a new order each time). The child reads them out loud; the grown-up taps the ones read wrong. Each word counts on the growth page, like an answer in the games, and the report lists the recent lists.
- **Talk about the story**: after the third read of a story, the grown-up gets one to three questions to ask about it (why something happened, what a character felt), each with an answer that fits (73 of the 90 stories have them).
- **Longer stories** (v24): 21 of 150–200 words, one for each step from 2A to 7C, so a child who reads the short ones well also practises staying with a longer text.
- **The made-up words check**: every two weeks the Read to me screen offers the grown-up a one-minute check like the DIBELS nonsense-word part. Made-up consonant-vowel-consonant words (from `nonsense1.json`, a new order each time) are on screen; the grown-up taps any letter whose sound was wrong, and 🐢 when the child said the sounds but didn't blend the word. It counts letter sounds right and whole words read right.
- **The report's Reading tab** charts each story's first and last read in words correct per minute, lists the recent stories, and shows the checks over time. These are the child's own trend lines; the game's words aren't the school's, so compare trends, not numbers.

## Letter sounds: Blend it and Sound boxes

Two phonemic-awareness tasks use recordings of each speech sound (/m/, /a/, /sh/…):

- **Blend it**: the game plays a word's sounds one by one, each lighting up its letters (dots for Pre-K), and the child picks the word's picture. The other pictures differ by one sound where they can. Tapping a letter plays its sound again.
- **Sound boxes**: the game says a word, and the child builds it one sound at a time, one tile per box. A tile can be a letter group (sh, ck, ee), since that is one sound; the extra tiles never sound like the answer (no k next to c). Each tile plays its sound when tapped, and the explanation plays the sounds and then the word.

Blending and segmenting are the sound skills that matter most for learning to read, so where they fit a child's level they come up 2.5 times as often as the other sound questions. To ask for them more, tick Phonemic awareness under Focus areas in Edit player.

An AI voice can't say a bare sound well, so **the sounds are a person's recordings, kept on the device and never published** (`js/sounds.js`):
- If Phonics Match has its letter sounds in the same browser, Brain Arcade uses them automatically: it is the same website (profasaf.github.io), so it can read Phonics Match's saved recordings. It never changes them. Apps added to the Home Screen each keep their own storage, so this works when both open in Safari, not between Home Screen apps.
- Or a grown-up imports a letter-sounds file in **Grown-ups → Settings → Letter sounds**: Phonics Match makes one (Grown-ups → Recordings → Export recordings), and only the letter sounds are taken from it.
- Without the sounds, Blend it isn't asked, and Sound boxes work without the sounds. Settings shows how many of the 43 sounds are on the device.

## The voice

Questions, instructions and the games' lines are read aloud in a natural voice recorded ahead of time with **Kokoro**, a free open-source AI voice that runs on a computer (the same one Phonics Match uses). On iPads and iPhones Safari usually lets web pages use only the basic built-in voice (Samantha), even when nicer voices are downloaded, so the game ships its own clips in `audio/`.

- What gets recorded:
  - every reading question;
  - every question in the Pre-K and kindergarten skills;
  - math skills with up to 300 different questions;
  - every math fact the practice can ask (from the growth grid), in either order: 3 + 9 as well as 9 + 3;
  - the listening stories, praise and instructions;
  - every line the pet monster, the rocket's alien friends and chess say;
  - the hint after a first miss and the explanation after a second, for the same questions, and every step of the worked examples;
  - every word of the Read to me stories on its own (for the missed words), and the words of Blend it and Sound boxes.

  That's about 34,100 clips and roughly 398 MB, with the fixed math sets below.
- **Big-number math comes from fixed sets when it's read aloud.** Math with big random numbers and word problems has millions of possible questions, too many to record. A child who hears the questions read aloud (a young reader, with the natural voice on) gets those 15 skills from fixed sets instead (`js/pools.js`): 24 questions at each tenth of a grade up to 4th grade, the same every time and all recorded with their hints and explanations (about 7,200 of the clips). A child who reads the questions alone keeps the endless variety. Level checks find the same levels either way (`test/pools.test.mjs`).
- **What still uses the device voice:** big-number math past 4th grade read aloud, the rarer explanations of the biggest math sets, and lines with a child's name (names are never recorded).
- **Said the way a teacher says it.** Both voices are given words, not the symbols on the screen (`speakable()` in `js/voice-clips.js`): 3/4 is "three fourths", 8:00 "8 o'clock" and 9:05 "9 oh 5", $1.25 "1 dollar and 25 cents", 26 in. "26 inches", 0.5 "0 point 5", × ÷ − = < > as words, and a ? or ___ standing for a number is "blank". Left alone, the voice model says "three slash four" and "eight zero zero". Words spelled one way but said two ways are respelled for the voice: "read" after he, she, Mom or Dad is "red" (unless it follows did, can, to...), "live" is "liv" (bees live in a hive), and "lives" before a place is "livz". `node --test test/speakable.test.mjs` checks these.
- **Clip names** are a hash of exactly what is said (those words), and `audio/clips.json` lists them. So changing what a line says records again just that line, and lines that say the same thing share a clip. A line is spoken from clips only when every part of it has one, so a sentence never switches voices halfway.
- **On the device,** a clip is kept for offline use once it has played.
- **Grown-ups → Settings** has a "Natural recorded voice" switch, and the device voice used for everything else.

To record after changing questions or lines (it records only what's missing, the most-heard lines first; about 2 seconds of speech a second on a laptop, so a full set takes hours):

```bash
node tools/make-voices.mjs           # --list to count, --limit 40 to try, --prune to delete unused clips
```

The voice model is Phonics Match's (set up once with `node ../phonics/tools/make-voices.mjs --setup`). `tools/speech-catalog.mjs` decides what to record; all the spoken lines other than questions live in `js/lines.js`. To see how much of what children hear comes from the recorded voice, `node tools/voice-audit.mjs` plays 60 rounds as a Pre-K child, a 1st grader who is ahead in math and behind in reading, and a 3rd grader, the way the play screen speaks, and counts the lines by kind (`--list 20` shows the device-voice lines heard most).

## Chess

The Chess game is a real game of chess against a computer animal. The child plays white; each right answer earns one move (during a level check, every answer does), then the animal replies. The question panel slides away for each move. Pieces move by tap-tap or drag, with dots showing where a piece can go; castling, en passant, promotion, check, checkmate and the draw rules all work. The game is saved, so it carries on from round to round until someone wins; 🏳️ starts a new one.

Opponents, weakest first: 🐣 Chick (random moves), 🐢 Turtle (rated about 400), 🦊 Fox (about 700), 🦉 Owl (about 1000) and 🐉 Dragon, whose rating follows the child's results: it starts at 1200, goes up after a win and down after a loss (bigger steps on a streak, smaller once it has settled), so it stays near the child's level as they improve.

How a rating becomes play (`strengthFor` in `js/chess.js`): one engine scores every candidate move. From 1000 up it always plays the move it thinks is best, and only the look-ahead changes: 2 moves deep (plus any captures that follow) at about 1140, one more move every 150 points or so, and as deep as it can in 2 seconds at 2000. Below 1000 it is sometimes careless, like the skill levels of the big engines: it picks a move at random with odds that favour the better ones, so it can miss a tactic or drop a piece. The engine is an alpha-beta search (iterative deepening, transposition table, null-move pruning, late-move reductions, killer and history move ordering, check extensions, quiescence) over an evaluation of material, piece placement, mobility, pawn structure, rooks on open files and king safety. It beats the previous version of the engine 85% of the time at the same depth, and it thinks in a worker thread so the screen stays smooth.

The ratings come from self-play (`node tools/chess-calibrate.mjs`): 36–100 games between neighbouring settings, anchored at 2000 = full strength, with the measured gaps scaled by 0.7 (engines playing each other spread out more than they would against people). After calibration every 200-point step won 79–88% of self-play games. The numbers are rough, on a scale like chess sites' ratings, not measured against people. `test/chess.test.mjs` checks the move generator against the standard perft counts, the position hashing, a mirror-symmetric evaluation, and that stronger levels beat weaker ones.

**Unlocks.** Only Chick is open at first; beating an animal opens the next one, and the picker shows trophies for wins. Three guests open as learning surprises: 🐵 Monkey (about 550, a bit better than Turtle), 🦁 Lion (about 850) and 🐻 Bear (about 1100). Stars from right answers open new board colours: Ocean at 25, Candy at 75, Forest at 150, Space at 250, Gold at 400, Mint at 550, Sunset at 700, Night sky at 900 and Rainbow at 1,200; a new one waits in the gift box.

**Puzzles** (🧩 in the picker, the first learning surprise): each right answer brings a mate-in-one puzzle, White to move, with two tries before the answer is shown. The 160 puzzles come from the engine's own games, each checked to have exactly one checkmate, and go from easier (one way to give check) to harder (`node tools/make-puzzles.mjs`, saved in `js/chess-puzzles.js`).

**Badges** (shelf in the picker, shown on the result card): first checkmate, beating each animal, castling, promoting, en passant, mates with a knight or a pawn, a win in under 25 moves, 5, 20 and 50 wins, beating Dragon at 1400 or more, puzzles solved (1, 10, 50), and catching all 16 in free play. A newly earned board is shown off and switched to when the next chess round starts, and boards can be changed in the picker (`js/chess-rewards.js`).

**Free play** (automatic in Pre-K): any piece can go to any square, the animal only nudges its pieces one step and never catches anything, and the goal is to catch all 16 of its pieces. Grown-ups can switch any child between free play and real chess in Edit player → Chess game, or open every animal at once for a strong player. The Activity tab of the report shows chess games, wins by animal and Dragon's rating.

## Strands

| Math (IXL strands) | Reading (DIBELS measures and more) |
|---|---|
| Counting & number sense (Pre-K–K) | Letters & letter sounds (LNF) |
| Operations & algebraic thinking | Phonemic awareness (PSF) |
| Number & operations in base ten | Phonics & decoding (NWF) |
| Fractions | Sight words (WRF) |
| Measurement & data | Vocabulary |
| Geometry | Comprehension (Maze, passages, listening) |
| | Spelling |

The report shows each strand's level (the same numbers the child sees on their 📊 scores card), the likely range, the typical level for the child's grade today, and the starting point from school scores. It also shows the growth since the level check (overall and per strand, in points, 100 to a grade) and the skills learned since then, by the same rule as the kids' growth page. Tap a strand for its skills (mastered / working on / coming next) and its history. The Activity tab shows which games the child picks, for how long, and what share of that time went on the questions (reading, answering, a second try, the explanation) rather than the game's turns. It also shows where the last 200 answers went, by area.

**Comprehension (stories and articles):**
- **Word matching doesn't work.** The answer choices are written so a child can't find the right one by matching words with the passage, or by picking the odd one out. `node tools/overlap.mjs` measures both tricks; from 2nd grade up both are near chance, where word matching used to get 56% right.
- **Evidence.** From 2.5 up, each passage has an evidence question ("Which sentence shows that …?"), whose options are four sentences from the text.
- **Topic sets.** Four sets of three longer texts (280–450 words): Honeybees, The Moon, Animal Journeys and Volcanoes. Each set starts at part 1, and the next part usually comes next.
- **One-sentence retell.** After a passage (2nd grade up, once a round), the child tells what it was mostly about, out loud or typed. Then they see a model sentence and say whether theirs got the big idea. The report's Reading tab lists the retells. `node tools/check-comp.mjs` checks rewrites and new sets.

**Read-aloud check** (grown-up area): a one-minute oral reading fluency check, like the DIBELS ORF part. The child reads a story aloud while you tap any word they miss; the result is words correct per minute, compared with Hasbrouck & Tindal's (2017) norms. (Read to me, above, is the everyday practice; this check is a grade-level measure.)

## Files

- `js/model.js`: the ability model. `js/engine.js`: starting levels, level check, question choice, scoring, report numbers.
- `js/curriculum.js`: subjects and strands. `js/gen/math.js`, `js/gen/reading.js`: about 80 question generators.
- `js/play.js`: the play screen (hints, typed answers, worked examples, questions coming back, playing together). `js/together.js`: picking who plays together. `js/scenes.js`: story pictures. `js/review.js`: spaced review. `js/speed.js`, `js/speed-ui.js`: the speed round. `js/keypad.js`: the number pad and the letter keys. `js/typing.js`: who types which answers. `js/teach.js`: the worked examples and when they come. `js/games.js`: the list of games. `js/skin.js`: what every game can do. `js/app.js`: kid screens. `js/parent.js`: grown-up area.
- `js/balloons.js`, `js/bubbles.js`: Balloon Pop and its bubbles. `js/monster.js`, `js/monster-pet.js`, `js/monster-art.js`: Monster Munch's screen, rules and drawings. `js/rocket.js`, `js/space.js`, `js/space-art.js`: Rocket Ride's screen, trip and drawings.
- `js/chess.js`: chess rules, free play and the computer opponents. `js/chess-ui.js`: the Chess game screen. `js/chess-rewards.js`: unlocks. `js/chess-pieces.js`: the piece drawings.
- `js/art.js`, `css/art.css`: the drawn scenes, home tiles, garden and sticker slots. `js/sfx.js`, `js/music.js`: sound effects and background music.
- `js/readaloud.js`: Read to me and the made-up words check (screens). `js/readaloud-core.js`: its rules (decodable stories, choosing the story, scoring a read, moving the step, scoring the check). `js/sounds.js`: the letter sounds on the device.
- `js/signin.js`: secret picture codes. `js/sync.js`: family sync (the family code, signing in to Firebase, a round of syncing). `js/merge.js`: putting together a child's games changed on two devices. `js/family-sync.js`: family sync wired to the app (when to sync, when changes may arrive). `js/sync-config.js`: the Firebase project.
- `js/world.js`: the numbers along the top of the home screen and My World behind them. `js/hills.js`: Balloon Pop's hills, which grow with the child, with the child's monsters and rocket. `js/castle.js`: the Monster Castle's hall and its monsters moving about. `js/growth.js`, `js/growth-ui.js`: the kids' growth page. `js/scores.js`: the child's own scores on it. `js/family.js`: daily treasure and family garden. `js/bubble-album.js`: Balloon Pop's friends and themes. `js/chess-puzzles.js`: the puzzles.
- `content/`: word lists, phonemic-awareness picture words, vocabulary (329), Maze items (149), sentences, true-or-silly sentences (232), passages (209; from 2nd grade up each has 5 questions, plus an evidence question from 2.5, a summary, and a re-read asks the next 3; 12 are longer texts in four topic sets), listening stories (136: 106 short ones with picture answers, and 30 longer ones of 80 to 128 words, v24), fluency passages. `phonics1.json` and `nonsense1.json` come from Phonics Match.
- Adding content: writers follow `drafts/BRIEF.md`; `node tools/check-content.mjs <draft>` checks a draft (format, length by grade, banned words, duplicates, answer patterns) and `node tools/merge-content.mjs <drafts>` adds checked drafts to `content/`.
- `fonts/`: Fredoka and Andika (SIL Open Font License).

## Tests

```bash
npm test                    # generators (every skill, across its range), simulated children, chess, pet and trip rules
node tools/ui-test.mjs      # plays the real game in headless Chromium at iPad and iPhone sizes
node tools/ui-test.mjs chess  # chess only: a level-check round, the saved game, Home mid-move, checkmate
node tools/ui-test.mjs balloons  # Balloon Pop at real speed: tapping and swiping bubbles, Home mid-burst, the record
node tools/ui-test.mjs monster   # Monster Munch: hatching, naming, menus, growing, hats, the Monster Castle
node tools/ui-test.mjs rocket    # Rocket Ride at real speed: steering, arriving at stops, the map, Home mid-flight
node tools/ui-test.mjs voice     # rounds read aloud: how many lines came from the recorded voice
node tools/ui-test.mjs growth    # the growth page (from simulated weeks of play), results card, treasure, garden, themes, garage, report
node tools/ui-test.mjs scores    # the child's scores card and sheet match the report's numbers; none for Pre-K; score news on a results card; the Edit player switch
node tools/ui-test.mjs puzzles   # chess puzzles: solving, a miss, badges
node tools/ui-test.mjs team      # team play: cheers, a team day, team prizes
node tools/ui-test.mjs readaloud # Read to me (three reads, missed words, the check, the report), letter sounds, Blend it, Sound boxes
node tools/ui-test.mjs comp      # passages: a topic set's next part, evidence questions, the retell, the report
node tools/ui-test.mjs teach     # worked examples (watched, moving on by themselves, skipped), the number pad, the letter keys, hints, the report
node tools/ui-test.mjs speed     # speed rounds (math, reading), a missed question coming back, the report
node tools/ui-test.mjs together  # two children taking turns in Balloon Pop, teamwork hearts, the results, the team prize
node tools/ui-test.mjs scenes    # listening stories with their pictures (no answer emoji), at iPad and iPhone sizes
node tools/ui-test.mjs signin    # secret picture codes: making one (after a mismatch), a miss, Pre-K, Not now, the grown-up settings
node tools/ui-test.mjs sync      # family sync on an iPad and a phone at once, against a stand-in for Firebase (test/fake-firestore.mjs)
node tools/ui-test.mjs livesync  # family sync against the family's real Firebase project: start, join, a change crossing over (leaves a test family there)
node tools/firebase-check.mjs     # the Firebase project and its rules, from this computer (leaves a test family; add a test family's id to check only the rules)
node tools/ui-test.mjs world     # the numbers along the top of home (and no Math/Reading row) and My World on a phone and both iPads: its cards, the castle tap, the castle monsters strolling, one carried over to another saying hello, a tap after a carry, the pages it opens and back, a new player; the home tiles moving
node tools/ui-test.mjs hills     # Balloon Pop's hills on a phone and both iPads: the friends, a level's new thing arriving, friends hopping, the balloon that waits to be popped, the one filling up wobbling, the finale balloons popping, level 10; the child's monsters on the far hills, their rocket flying over, and the bubbles' new looks by level, each shown off once
node tools/ui-test.mjs pumpcards # Balloon Pop with answers on cards (shape names): the cards in view, the balloon filling above them, the right card's balloon waiting for its tap, gone the moment it pops
node tools/ui-test.mjs buddy     # the monster buddy: hatching in Balloon Pop, a name at home, growing in Rocket Ride, moving out, castle surprises, the castle family by the home button
node tools/ui-test.mjs feedback iphone ipad # a miss shows (v33): in practice a red ✕ on the wrong pick and "try again" on screen, then a green ✓ on the right answer and the card headed "The answer is"; in a level check the right answer's ✓ and no ✕. Game pieces, cards, the number pad, letter keys and tiles in all four games, with a picture of each (fb-<step>-<type>-<game>)
node tools/ui-test.mjs quiet iphone ipad # the quiet buttons (Back, Not now, Later, Skip) are soft pills on one line, never underlined links, and still work: the subject picker, the level check's start, the grown-ups' player page
```
Add `iphone` or `ipadL` to run a scenario at another size. To keep it short, the full run's bubbles have two sizes instead of three and its flights are faster; the `balloons` and `rocket` scenarios play them for real.

The UI test uses the Chromium that Playwright installs, saves screenshots to `%TEMP%\brain-arcade-shots`, and deletes its browser profiles when it ends.

## Publishing

The game is live at **https://profasaf.github.io/phonics-match/brain-arcade/**. It is served from a `brain-arcade/` folder in the Phonics Match repo (ProfAsaf/phonics-match); this folder stays the source. To release:

1. Bump `VERSION` in `sw.js` so installed copies pick up the new files.
2. Copy the site over, then commit and push only that folder from the phonics repo:

```bash
node tools/publish.mjs
cd ../phonics && git add brain-arcade && git commit -m "Brain Arcade: ..." && git push
```
