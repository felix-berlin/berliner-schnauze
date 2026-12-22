/** The row above `rank` among the neighbours, and the points it takes to pass it. */
export function placeAhead<T extends { rank: number; score: number }>(
  around: T[] | undefined,
  rank: number,
  score: number,
): { missing: number; rank: number } | undefined {
  const ahead = around?.find((e) => e.rank === rank - 1);
  return ahead && { missing: ahead.score - score + 1, rank: ahead.rank };
}
