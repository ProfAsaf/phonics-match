# Spelling Hive

Spelling bee practice for 3rd and 4th graders, made to run as a home-screen app on an iPad or iPhone.

## How it teaches

- **Hear it, spell it.** The app says the word and a sentence. She types on a big on-screen keyboard (so autocorrect can't help), writes on paper, or spells out loud and checks herself.
- **Fix every miss on the spot.** The wrong letters light up, with a short reason, a memory trick and the spelling rule. Then she hides the word and spells it again from memory.
- **Spaced review.** Each word moves up through boxes as she gets it right on different days. A miss sends it back, and tricky words come back more often.
- **New words** get a look, say, cover, write, check lesson first.
- **Bee plan.** When the bee is a week away or less, every word gets a quick check: she spells it cold and fixes it on the spot if needed. After that, practice goes to the words she missed. Words she knew come back once, for a final check before the bee.
- **Bee challenge**: a pretend spelling bee with three hearts. Use *Say* mode to match the real thing.

## Put it on an iPad

Open https://profasaf.github.io/phonics-match/spelling-hive/ in Safari, then tap Share and choose **Add to Home Screen**, and open it from that icon from then on. After the first visit it works offline: the app is saved at once, and the recorded voice downloads in the background (Parent shows how many recordings are saved). Updates arrive the next time it opens while online.

Progress is saved on that device, and the home-screen app keeps its own copy, apart from Safari's. To keep a spare copy, or to move progress from Safari or the Claude version, use Parent → Backup → Copy backup there and Paste backup here.

## The voice

The words, sentences, meanings and letters are recorded ahead of time with [Kokoro](https://github.com/thewh1teagle/kokoro-onnx), a free voice that runs on the computer (voice `af_heart`, the same as Brain Arcade), so they sound the same on every device. Anything not recorded (a word added later, or saying a word in parts) uses the device's own voice, and Parent can switch the recordings off.

After changing words or sentences in `words.js`, record the new lines, then publish:

    node tools/make-voices.mjs
    node tools/publish.mjs

`make-voices.mjs --check` lists any sentence that says its word differently from the word alone; words the voice gets wrong go in its `FIX` list. The voice model is the one Phonics Match set up (`node ../phonics/tools/make-voices.mjs --setup`).

Kokoro garbles a short line said on its own ("lead" came out "eh-lee-duh", "D" as "uh-dee"), so words, letters and parts of speech are said after a lead-in sentence and cut out at the pause (`tools/kokoro.py` explains). If lines that already have clips are recorded again (`--redo`), bump `AUDIO` in `sw.js` and `AUDIO_CACHE` in `engine.js` together (`spelling-hive-audio-2` to `-3`): a clip keeps its name while its words stay the same, so without that, devices keep playing the copy they saved.

## Files

| File | What it holds |
|---|---|
| `index.html` | the page and its styles |
| `words.js` | the word list (`MY_LIST`: groups, order, bee date) and a study line for each word: `word\|syllables\|part of speech\|meaning\|sentence\|trick\|tricky parts\|rule tags\|origin\|say` |
| `rules.js` | spelling rules, strategies, homophones, syllable splitting |
| `engine.js` | schedule, bee plan, error analysis, speech, saving |
| `ui.js` | home screen, practice rounds, keyboard |
| `views.js` | bee challenge, progress, rules, parent settings |
| `sw.js` | offline copy (bump `CACHE` when the file list changes) |
| `audio/` | the recorded voice: `<key>.mp3` for each line, listed in `clips.json` |
| `tools/make-voices.mjs`, `tools/kokoro.py` | record the voice |
| `tools/publish.mjs` | copy the app into the phonics-match repo and push it to GitHub Pages |
| `tools/make_icons.py` | draws the icons: `python tools/make_icons.py icons` |
| `fonts/` | Andika and Fredoka, SIL Open Font License |

To change the words, use Parent → Word list, or edit `MY_LIST` in `words.js` and bump its `v` so saved lists update.
