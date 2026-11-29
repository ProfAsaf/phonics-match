// Typed answers (keypad.js): whether a child types an answer instead of picking it.
// The grown-up's setting (Edit player → Typed answers): 'auto' gives the number pad from
// kindergarten (math facts, sums, word problems) and the letter keys from 1st grade (spelling, from
// words at the middle of 1st grade up);
// 'on' gives both at any grade; 'off' keeps the answer choices. No imports, so the question makers
// and the engine can both use it.
// b: the question's level, when known. On 'auto', the easiest words (below the middle of 1st grade)
// keep the word's own letter tiles: a child who is just starting to spell finds the letters among a
// few, then among all 26.
export function typingFor(player, input, b = null) {
  const mode = player?.settings?.typeAnswers || 'auto';
  if (mode === 'off') return false;
  if (mode === 'on') return true;
  const g = player?.grade ?? 1;
  return input === 'digits' ? g >= 0 : g >= 1 && (b == null || b >= 0.9);
}

// A choice question whose answers are all plain whole numbers, as a number-pad question: the same
// prompt and picture, the child types the number. Others (fractions, "12 sq units", 4 R2) stay as
// they are.
export function asDigits(item) {
  const o = item.options || [];
  const plain = (x) => Number.isInteger(x?.value) && x.value >= 0 && x.value < 1e7 && String(x.label).replace(/,/g, '') === String(x.value) && !x.svg && !x.emoji;
  if (!o.length || !o.every(plain)) return item;
  const { options, sortOptions, fixedOrder, rightAt, sayOptions, ...rest } = item;
  return { ...rest, kind: 'spell', input: 'digits', answerText: String(o[0].value), options: [], c: 0.02, layout: 'spell' };
}
