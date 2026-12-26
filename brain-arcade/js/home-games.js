// Which games a child's home screen shows, in order. Royal Runway (a fashion school: each round starts
// with an invitation to read) takes Balloon Pop's place from 3rd grade up; younger children keep
// Balloon Pop. A grown-up can choose otherwise in Edit player (settings.dressUp): 'auto' is that rule,
// 'on' the same at any grade, 'both' keeps Balloon Pop too, 'off' leaves Royal Runway out. No DOM here.
export const RUNWAY_GRADE = 3;
export function homeGames(player) {
  const want = player?.settings?.dressUp, four = ['balloons', 'chess', 'monster', 'rocket'];
  if (want === 'both') return ['runway', ...four];
  const on = want === 'on' || (want !== 'off' && (player?.grade ?? 0) >= RUNWAY_GRADE);
  return on ? four.map((id) => (id === 'balloons' ? 'runway' : id)) : four;
}
