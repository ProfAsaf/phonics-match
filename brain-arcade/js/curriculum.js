// Subjects, strands (the report's categories) and the skills inside them.
// Math strands follow IXL's diagnostic strands; reading strands follow what DIBELS measures,
// plus vocabulary, comprehension and spelling. lo/hi = the grade range a strand covers. kid: the
// name a child reads on their own scores (scores.js), next to the report's name.
import { MATH_SKILLS } from './gen/math.js';
import { READING_SKILLS } from './gen/reading.js';

export const SUBJECTS = {
  math: { id: 'math', name: 'Math', icon: '🔢', strands: ['count', 'oa', 'nbt', 'nf', 'md', 'geo'] },
  reading: { id: 'reading', name: 'Reading', icon: '📖', strands: ['letters', 'pa', 'phonics', 'sight', 'vocab', 'comp', 'spell'] },
};

export const STRANDS = {
  count: { subject: 'math', name: 'Counting & number sense', kid: 'Counting', lo: -1.2, hi: 1.0, about: 'Counting objects, reading numbers, more and fewer, counting order.' },
  oa: { subject: 'math', name: 'Operations & algebraic thinking', kid: 'Facts and word problems', lo: -0.6, hi: 5.0, about: 'Addition and subtraction facts, word problems, equal groups, multiplication and division facts, patterns.', ixl: 'oa' },
  nbt: { subject: 'math', name: 'Number & operations in base ten', kid: 'Place value and big numbers', lo: 0.7, hi: 5.0, about: 'Place value, comparing numbers, adding and subtracting big numbers, rounding, multi-digit multiplication.', ixl: 'nbt' },
  nf: { subject: 'math', name: 'Fractions', kid: 'Fractions', lo: 1.0, hi: 5.0, about: 'Equal parts, naming fractions, number lines, equivalent and comparing fractions, decimals.', ixl: 'nf' },
  md: { subject: 'math', name: 'Measurement & data', kid: 'Measuring, time and money', lo: -0.9, hi: 4.5, about: 'Comparing sizes, measuring, telling time, money, graphs, area and perimeter, units.', ixl: 'md' },
  geo: { subject: 'math', name: 'Geometry', kid: 'Shapes', lo: -1.3, hi: 4.7, about: 'Naming shapes, sides and corners, polygons, quadrilaterals, symmetry, angles.', ixl: 'geo' },
  letters: { subject: 'reading', name: 'Letters & letter sounds', kid: 'Letters and their sounds', lo: -1.2, hi: 0.9, about: 'Naming capital and small letters, and the sound each letter makes.', dibels: 'lnf' },
  pa: { subject: 'reading', name: 'Phonemic awareness', kid: 'Hearing sounds in words', lo: -0.9, hi: 2.0, about: 'Hearing the sounds inside spoken words: rhymes, syllables, first/middle/last sounds, counting sounds.', dibels: 'psf' },
  phonics: { subject: 'reading', name: 'Phonics & decoding', kid: 'Sounding out words', lo: 0.3, hi: 4.3, about: 'Sounding out written words, from short-vowel words to long vowels, endings and multi-syllable words.', dibels: 'nwf' },
  sight: { subject: 'reading', name: 'Sight words', kid: 'Sight words', lo: 0.0, hi: 4.2, about: 'Recognizing common words quickly, including ones that are not spelled the way they sound.', dibels: 'wrf' },
  vocab: { subject: 'reading', name: 'Vocabulary', kid: 'Word meanings', lo: -1.0, hi: 4.5, about: 'Word meanings: pictures, categories, opposites, synonyms, context clues, prefixes and suffixes.', dibels: 'vocab' },
  comp: { subject: 'reading', name: 'Comprehension', kid: 'Understanding what you read', lo: -1.0, hi: 4.8, about: 'Understanding stories and articles: listening, sentence reading, picking words that make sense, and questions about passages.', dibels: 'maze' },
  spell: { subject: 'reading', name: 'Spelling', kid: 'Spelling', lo: 0.4, hi: 4.5, about: 'Building words from their sounds and choosing correct spellings.', dibels: 'spell' },
};

export const SKILLS = [...MATH_SKILLS, ...READING_SKILLS];

// Time by importance (the educator's review: time went evenly across areas, so a 3rd grader got
// as much geometry as times tables). How much each strand matters at each grade, like the major
// work of the math standards and the reading research (letters and sounds, then phonics, then
// comprehension and vocabulary). The engine multiplies it by how far behind the child is.
const IMPORTANCE = {
  //          Pre-K  K    1st  2nd  3rd  4th+
  letters: [1.6, 1.4, 0.6, 0.3, 0.3, 0.3],
  pa: [1.4, 1.4, 1.2, 0.6, 0.4, 0.4],
  phonics: [0.4, 1.3, 1.7, 1.3, 0.7, 0.6],
  sight: [0.4, 1.0, 0.45, 0.4, 0.5, 0.5], // sight words are hear-and-tap, so less from 1st grade (Read to me has them in stories)
  vocab: [1.3, 1.0, 0.9, 1.2, 1.4, 1.4],
  comp: [1.3, 1.0, 1.0, 1.5, 2.0, 2.0],
  spell: [0.3, 0.6, 0.8, 0.8, 0.7, 0.7],
  count: [1.6, 1.5, 0.6, 0.4, 0.3, 0.3],
  oa: [1.0, 1.4, 1.6, 1.4, 1.7, 1.0],
  nbt: [0.5, 0.8, 1.5, 1.6, 0.9, 1.4],
  nf: [0.3, 0.3, 0.5, 0.6, 1.5, 1.6],
  md: [0.8, 0.6, 0.8, 1.0, 1.0, 0.9],
  geo: [0.8, 0.7, 0.6, 0.6, 0.35, 0.5],
};
export const strandImportance = (strandId, grade) => IMPORTANCE[strandId]?.[Math.max(0, Math.min(5, Math.round(grade) + 1))] ?? 1;

// Inside a strand: the skills that matter most at a grade (core) come up more often when they fit
// the child's level (twice, or x times), a few formats that teach little come up less (w), skills
// for younger children step back after their grade (late: the last grade they're for), and some
// change by grade (from: [grade, times as often] pairs, the last one reached counts; 0 = not at all).
// The educator's review (2026-12-07): "tap the word you hear" lets hearing the word do half the
// work, so from 1st grade decoding comes first (read a word, find its picture; real or made-up) and
// from 3rd grade it isn't asked; a 1st grader's sound work is segmenting and blending, not rhyme,
// syllables or first sounds; and their stories are read, not heard (listening stories are for Pre-K
// and kindergarten). For Pre-K and kindergarten, letter sounds come often (the sound a letter makes
// matters more for reading than its name), starting with the easiest sounds and three choices.
const SKILL_WEIGHTS = {
  'count.objects': { core: [-1, 0] }, 'count.numeral': { core: [-1, 0] }, 'count.next': { core: [-1, 0] },
  'oa.add': { core: [0, 2] }, 'oa.sub': { core: [0, 2] }, 'oa.missing': { core: [1, 2] }, 'oa.word': { core: [1, 2] }, 'oa.groups': { core: [2, 2] },
  'oa.mult': { core: [3, 4], x: 4 }, 'oa.div': { core: [3, 4], x: 4 }, 'oa.multword': { core: [3, 4] }, 'oa.mult10': { core: [3, 3] }, 'oa.pattern': { w: 0.5 }, 'oa.evenodd': { w: 0.5 },
  'nbt.tensones': { core: [1, 1] }, 'nbt.place': { core: [1, 3] }, 'nbt.add': { core: [1, 3] }, 'nbt.sub': { core: [1, 3] }, 'nbt.round': { core: [3, 3] }, 'nbt.mult': { core: [4, 5] }, 'nbt.div': { core: [4, 5] },
  'nf.name': { core: [3, 3] }, 'nf.numberline': { core: [3, 3] }, 'nf.equiv': { core: [3, 4] }, 'nf.compare': { core: [3, 4] }, 'nf.add': { core: [4, 5] },
  'md.measure': { core: [1, 2] }, 'md.time': { core: [1, 3] }, 'md.money': { core: [2, 2] }, 'md.area': { core: [3, 3] },
  'geo.quads': { w: 0.5 }, 'geo.symmetry': { w: 0.7 }, 'geo.polygons': { w: 0.8 },
  'letters.sound': { core: [-1, 0], x: 4 }, 'letters.picture': { core: [-1, 0], x: 3 },
  'pa.rhyme': { late: 0 }, 'pa.syllables': { late: 0 }, 'pa.first': { late: 0 }, 'pa.blend': { core: [0, 1], x: 3 }, 'pa.segment': { core: [0, 2], x: 4 },
  'phonics.readpic': { core: [0, 2], x: 3 }, 'phonics.real': { core: [1, 2], x: 3 }, 'phonics.heard': { w: 0.5, from: [[1, 0.15], [3, 0]] },
  'sight.heard': { from: [[3, 0]] },
  'comp.listen': { core: [-1, 0], late: 0 }, 'comp.maze': { core: [2, 5] }, 'comp.passage': { core: [2, 5], x: 3 }, 'comp.truefalse': { w: 0.4 },
  'spell.build': { core: [0, 2] }, 'spell.choose': { w: 0.5 }, 'spell.write': { core: [1, 3] },
};
export function skillWeight(skill, grade) {
  const s = SKILL_WEIGHTS[skill.id];
  const from = (s?.from || []).reduce((f, [g, x]) => (grade >= g ? x : f), 1);
  return (skill.weight ?? 1) * (s?.w ?? 1) * (s?.core && grade >= s.core[0] && grade <= s.core[1] ? s.x ?? 2 : 1) * (s?.late != null && grade > s.late ? 0.1 : 1) * from;
}
export const SKILL = Object.fromEntries(SKILLS.map((s) => [s.id, s]));
export const skillsOf = (strandId) => SKILLS.filter((s) => s.strand === strandId);
for (const [id, st] of Object.entries(STRANDS)) st.id = id;

// The school measures a parent can enter, and which strand each one informs.
export const DIBELS_MEASURES = [
  { id: 'lnf', name: 'Letter Naming (LNF)', strand: 'letters' },
  { id: 'psf', name: 'Phoneme Segmentation (PSF)', strand: 'pa' },
  { id: 'nwf', name: 'Nonsense Word Fluency (NWF)', strand: 'phonics' },
  { id: 'wrf', name: 'Word Reading (WRF)', strand: 'sight' },
  { id: 'orf', name: 'Oral Reading Fluency (ORF)', strand: null },
  { id: 'maze', name: 'Maze (comprehension)', strand: 'comp' },
  { id: 'vocab', name: 'Vocabulary', strand: 'vocab' },
  { id: 'spell', name: 'Spelling', strand: 'spell' },
];
export const IXL_STRANDS = [
  { id: 'overall', name: 'Overall math level' },
  { id: 'nbt', name: 'Number & operations in base ten' },
  { id: 'nf', name: 'Fractions' },
  { id: 'oa', name: 'Operations & algebraic thinking' },
  { id: 'md', name: 'Measurement & data' },
  { id: 'geo', name: 'Geometry' },
];
