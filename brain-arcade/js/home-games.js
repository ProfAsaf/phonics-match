// Which games a child's home screen shows, in order. Royal Runway (a fashion school: each round starts
// with an invitation to read) takes Balloon Pop's place from 3rd grade up; younger children keep
// Balloon Pop. A grown-up can choose otherwise in Edit player (settings.dressUp): 'auto' is that rule,
// 'on' the same at any grade, 'both' keeps Balloon Pop too, 'off' leaves Royal Runway out. The grown-ups' page has a
// row for each child to switch it with one tap. No DOM here.
export const RUNWAY_GRADE = 3;
export function homeGames(player) {
  const want = player?.settings?.dressUp, four = ['balloons', 'chess', 'monster', 'rocket'];
  if (want === 'both') return ['runway', ...four];
  const on = want === 'on' || (want !== 'off' && (player?.grade ?? 0) >= RUNWAY_GRADE);
  return on ? four.map((id) => (id === 'balloons' ? 'runway' : id)) : four;
}
// What a child's home screen has now, as that row shows it: 'on', 'both' or 'off'
export const dressUpNow = (player) => { const l = homeGames(player); return !l.includes('runway') ? 'off' : l.includes('balloons') ? 'both' : 'on'; };

// How big Royal Runway is for a child (v46; runway-sizes.js): the littlest version up to Kindergarten, the easy one in
// 1st and 2nd grade, all of it from 3rd. A grown-up can choose another one (settings.dressSize; 'auto': by the grade).
export const RUNWAY_SIZES = ['little', 'easy', 'full'];
// What a tap on the grown-ups' row saves. What the grade would give anyway is saved as 'auto', so that it goes on
// growing with the child; any other choice stays until a grown-up changes it.
export const pickDressUp = (player, want) => ({ ...player.settings, dressUp: want === dressUpNow({ grade: player.grade }) ? 'auto' : want });
export const pickSize = (player, want) => ({ ...player.settings, dressSize: want === sizeForGrade(player.grade) ? 'auto' : want });
export const sizeForGrade = (grade) => ((grade ?? 0) < 1 ? 'little' : grade < RUNWAY_GRADE ? 'easy' : 'full');
export function runwaySize(player) {
  const want = player?.settings?.dressSize;
  return RUNWAY_SIZES.includes(want) ? want : sizeForGrade(player?.grade);
}
