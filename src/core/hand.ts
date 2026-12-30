export type Rank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;

export function points(hand: readonly Rank[]): number {
  const low = hand.reduce<number>((sum, rank) => sum + Math.min(10, rank), 0);
  return low <= 11 && hand.includes(1) ? low + 10 : low;
}

// Pass one entry per possible next card, retaining duplicate ranks.
export function bustOdds(hand: readonly Rank[], remaining: readonly Rank[]) {
  if (!remaining.length) return null;
  const busts = remaining.filter((rank) => points([...hand, rank]) > 21).length;
  return {
    busts,
    total: remaining.length,
    probability: busts / remaining.length,
  };
}

export function outcome(hand: readonly Rank[]) {
  const score = points(hand);
  if (score > 21) return "bust";
  if (score === 21) return "choice";
  if (score >= 18) return "summon";
  if (score === 17) return "shard";
  return "below";
}
