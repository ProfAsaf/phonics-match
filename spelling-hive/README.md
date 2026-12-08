# Spelling Hive

Spelling bee practice for 3rd and 4th graders, made to run as a home-screen app on an iPad or iPhone.

## How it teaches

- **Hear it, spell it.** The app says the word and a sentence. She types on a big on-screen keyboard (so autocorrect can't help), writes on paper, or spells out loud and checks herself.
- **Fix every miss on the spot.** The wrong letters light up, with a short reason, a funny memory trick and the spelling rule. Then she hides the word and spells it again from memory.
- **Spaced review.** Each word moves up through boxes as she gets it right on different days. A miss sends it back, and tricky words come back more often.
- **Learn the words first.** Before any test, she goes through every word at her own pace, as many at a sitting as she likes (with a break suggested every 10), picking up where she left off. She can skip a word: it moves to the end of the line and comes back after the others. For each word the voice says the word, spells it while each letter lights up, says it again and reads its funny memory trick (a silly picture or story that holds on to the hard letters: "An ARROW flies down a narrow hallway: N + ARROW"), then asks her to try. The plain spelling pattern ("How it works") stays on the card with its own button. She spells it with the word covered; a slip shows what went wrong and she tries again, and after two slips she copies it while looking. The home screen leads with this until all the words are learned, and with a bee date it shows each day's share, so everything is learned by the day before the bee. (Parent can switch this off.)
- **Her own trick.** On a word's Learn card ("Make my trick"), its fix screen and its page in the word list, she can record, in her own voice, how she'll remember it (up to 30 seconds), hear it back and record it again. Then a "My trick" button plays it as a hint whenever the word is covered: while she spells it in Learn and in rounds. In a round it counts like the Hint button: right with it means the word comes back again soon. Not in the Bee challenge. The recordings stay on that device (in its IndexedDB, not in the backup or the sync), and resetting progress keeps them. Recording needs the microphone: the iPad asks the first time, and if it was refused, Settings → Safari → Microphone allows it. On a phone, the fix screen's "My trick" takes the place of "Hear it" ("Spell it to me" says the word too), so the screen still fits.
- **Bee plan.** When the bee is a week away or less, rounds test the words she has learned, with no help, and any she misses come back in the next round. (With Learn first switched off, every word instead gets a quick check: she spells it cold and fixes it on the spot if needed, and words she knew come back once, for a final check before the bee.)
- **Bee challenge**: a pretend spelling bee with three hearts. Use *Say* mode to match the real thing.

## Put it on an iPad

Open https://profasaf.github.io/phonics-match/spelling-hive/ in Safari, then tap Share and choose **Add to Home Screen**, and open it from that icon from then on. After the first visit it works offline: the app is saved at once, and the recorded voice downloads in the background (Parent shows how many recordings are saved). Updates arrive the next time it opens while online.

Progress is saved on that device, and the home-screen app keeps its own copy, apart from Safari's. To keep a spare copy, or to move progress from Safari or the Claude version, use Parent → Backup → Copy backup there and Paste backup here.

## The voice

The words, sentences, meanings, memory tricks and letters are recorded ahead of time with [Kokoro](https://github.com/thewh1teagle/kokoro-onnx), a free voice that runs on the computer (voice `af_heart`, the same as Brain Arcade), so they sound the same on every device. Anything not recorded (a word added later, or saying a word in parts) uses the device's own voice, and Parent can switch the recordings off.

After changing words or sentences in `words.js`, record the new lines, then publish:

    node tools/make-voices.mjs
    node tools/publish.mjs

The memory tricks are recorded as `TIP_SAY` in `words.js` says them, not as the screen shows them: letters are spelled out with commas ("L, E, A, D"), because the voice reads "EA" as a word and a lone A before a word as "uh". A new or changed trick needs its spoken version there too (a word without one has its trick read by the device voice).

Each of her words also has a funny trick, in `FUN` in `words.js`: `show` is what the screen shows, `say` what the voice says. Learn reads the funny one; the plain pattern stays on the card as "How it works". The voice misreads some sound effects, so `say` spells them its way: "Shush" for "Shh", "Burr" for "Brrr", "Aw" for "Awww", "lah lah" for "la la", and no "Ow" (it says "oh").

`make-voices.mjs --check` lists any sentence that says its word differently from the word alone; words the voice gets wrong go in its `FIX` list. The voice model is the one Phonics Match set up (`node ../phonics/tools/make-voices.mjs --setup`).

Kokoro garbles a short line said on its own ("lead" came out "eh-lee-duh", "D" as "uh-dee"), so words, letters and parts of speech are said after a lead-in sentence and cut out at the pause (`tools/kokoro.py` explains). If lines that already have clips are recorded again (`--redo`), bump `AUDIO` in `sw.js` and `AUDIO_CACHE` in `engine.js` together (`spelling-hive-audio-2` to `-3`): a clip keeps its name while its words stay the same, so without that, devices keep playing the copy they saved.

## Files

| File | What it holds |
|---|---|
| `index.html` | the page and its styles |
| `words.js` | the word list (`MY_LIST`: groups, order, bee date), a study line for each word: `word\|syllables\|part of speech\|meaning\|sentence\|trick\|tricky parts\|rule tags\|origin\|say`, and `TIP_SAY`, the tricks as the voice says them, and `FUN`, a funny trick for each of her words |
| `rules.js` | spelling rules, strategies, homophones, syllable splitting |
| `engine.js` | schedule, bee plan, error analysis, speech, saving, her own recorded tricks |
| `ui.js` | home screen, Learn the words, practice rounds, keyboard, recording her own trick |
| `views.js` | bee challenge, progress, rules, parent settings |
| `sw.js` | offline copy (bump `CACHE` when the file list changes) |
| `audio/` | the recorded voice: `<key>.mp3` for each line, listed in `clips.json` |
| `tools/make-voices.mjs`, `tools/kokoro.py` | record the voice |
| `tools/publish.mjs` | copy the app into the phonics-match repo and push it to GitHub Pages |
| `tools/make_icons.py` | draws the icons: `python tools/make_icons.py icons` |
| `fonts/` | Andika and Fredoka, SIL Open Font License |

To change the words, use Parent → Word list, or edit `MY_LIST` in `words.js` and bump its `v` so saved lists update.
