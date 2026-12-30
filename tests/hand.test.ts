import { expect, test } from "vitest";
import { points, bustOdds, outcome, type Rank } from "../src/core/hand";

test("aces adapt after each draw", () => {
  expect(points([1, 1])).toBe(12);
  expect(points([1, 1, 9])).toBe(21);
  expect(points([1, 1, 9, 1])).toBe(12);
});
for (const rank of [11, 12, 13] as const) {
  test("face rank " + rank, () => expect(points([1, rank])).toBe(21));
}
const hands: [Rank[], string][] = [
  [[10, 6], "below"],
  [[10, 7], "shard"],
  [[10, 8], "summon"],
  [[10, 9], "summon"],
  [[10, 10], "summon"],
  [[10, 1], "choice"],
  [[10, 10, 2], "bust"],
];
for (const [hand, result] of hands) {
  test(hand.join("+") + " gives " + result, () =>
    expect(outcome(hand)).toBe(result),
  );
}
test("odds count repeated ranks and demote soft aces", () => {
  expect(bustOdds([10, 9], [1, 2, 3, 3, 13])).toEqual({
    busts: 3,
    total: 5,
    probability: 0.6,
  });
  expect(bustOdds([1, 9], [1, 2, 3, 3, 13])?.probability).toBe(0);
  expect(bustOdds([10, 9], [])).toBeNull();
});
