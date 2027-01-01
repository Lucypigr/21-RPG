import { expect, test } from "vitest";
import eight from "./saves/goal2-eight.json?raw";
import { attackRange, battle, tick } from "../src/core/battle";
import { start, restore } from "../src/core/run";

test("back-line bow and magic land before melee in the eight-person trial", () => {
  const s = restore(eight);
  s.party.find((h) => h.id === 12)!.k = 21;
  s.party.find((h) => h.id === 13)!.k = 2;
  s.guarded = true;
  const b = battle(s);
  while (!b.end) tick(b);
  const first = b.units
    .filter((u) => u.id > 0)
    .map((u) => ({
      k: u.k,
      id: u.id,
      r: u.r,
      tick: b.history.find((e) => e.who === u.id && e.value > 0)?.tick,
    }))
    .sort((a, c) => (a.tick ?? Infinity) - (c.tick ?? Infinity));
  console.log("first damage", first, "end", b.end);
  expect(first.slice(0, 2).map((u) => [u.r, u.tick])).toEqual([
    [2, 8],
    [1, 12],
  ]);
  expect(first.some((u) => [0, 3].includes(u.r) && u.tick! > 12)).toBe(true);
});

test("one step outside range requires movement, exact boundary allows readiness", () => {
  for (const [k, reach] of [
    [0, 104],
    [1, 470],
    [2, 510],
    [3, 100],
    [4, 440],
    [21, 470],
    [22, 510],
  ]) {
    expect(attackRange(k)).toBe(reach);
    for (const extra of [0, 1]) {
      const b = battle(start(3, 0)),
        [u, v] = b.units;
      u.k = k;
      u.r = k % 5;
      u.wait = 1;
      v.x = u.x + reach + extra;
      v.y = u.y;
      tick(b);
      expect(u.moving).toBe(extra === 1);
      expect(u.wind > 0).toBe(extra === 0);
    }
  }
});
test("an archer shoots an in-range foe instead of chasing a distant wounded one", () => {
  const s = start(3, 2);
  s.node = 4;
  const b = battle(s),
    [u, far, near] = b.units;
  for (const v of b.units.slice(1)) {
    v.y = u.y;
    v.x = u.x + 560;
  }
  far.hp = 1;
  near.x = u.x + 420;
  tick(b);
  expect(u.target).toBe(near.id);
  expect(u.wind).toBe(7);
  near.hp = 0;
  for (let i = 0; i < 7; i++) tick(b);
  expect(u.dealt).toBe(0);
});
