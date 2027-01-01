import { test, expect } from "vitest";
import {
  act,
  start,
  restore,
  minimum,
  chances,
  training,
  rates,
  type Run,
} from "../src/core/run";
import { battle, tick, finish } from "../src/core/battle";

function stack(s: Run, ...ids: number[]) {
  s.deck = s.deck.filter((id) => !ids.includes(id)).concat(ids.reverse());
}
const reload = (s: Run) => restore(JSON.stringify(s));
test("invalid or duplicate stake cannot mutate the purse, deck or RNG", () => {
  const s = start(32, 1);
  stack(s, 9, 10, 11);
  const snapshot = JSON.stringify(s);
  for (const x of [-1, 0, 1, 2.01, 21, Infinity, NaN])
    expect(act(s, "deal", x)).toBe(false);
  expect(act(s, "trade", 2)).toBe(false);
  expect(JSON.stringify(s)).toBe(snapshot);
  expect(act(s, "deal", 13)).toBe(true);
  expect([s.gold, s.stake, minimum(s)]).toEqual([7, 13, 2]);
  const a = reload(s);
  expect(act(a, "deal", 2)).toBe(false);
  expect(a).toEqual(s);
  for (const b of [s, a]) {
    expect(act(b, "draw")).toBe(true);
    expect([b.gold, b.fails, b.offers.length, minimum(b)]).toEqual([
      7, 1, 0, 3,
    ]);
    expect(act(b, "stand")).toBe(false);
    expect(act(b, "deal", 2)).toBe(false);
  }
  expect(a).toEqual(s);
  expect(reload(s)).toEqual(s);
});
test("21 locks one quality, one debit and one claim before the next bet", () => {
  const s = start(38, 0);
  stack(s, 0, 12);
  expect(act(s, "deal", 10)).toBe(true);
  expect(s.offers.length).toBe(3);
  expect(new Set(s.offers.map((h) => h.q)).size).toBe(1);
  expect(s.offers.every((h) => h.xp === training(10))).toBe(true);
  const restored = reload(s);
  expect(restored.offers).toEqual(s.offers);
  expect(act(restored, "pick", 2)).toBe(true);
  expect(act(restored, "pick", 0)).toBe(false);
  expect([restored.gold, minimum(restored)]).toEqual([10, 3]);
  expect(act(restored, "deal", 3)).toBe(true);
  expect(restored.gold).toBe(7);
});
test("only a real battle settles the round, camp and free claims cannot reset it", () => {
  const s = start(3, 0);
  s.node = 3;
  stack(s, 6, 9);
  act(s, "deal", 20);
  act(s, "stand");
  expect([minimum(s), s.gold, s.shards]).toEqual([3, 0, 1]);
  expect(act(s, "camp", 7)).toBe(true);
  expect(act(s, "camp", 7)).toBe(false);
  act(s, "redeem");
  act(s, "pick");
  expect(act(s, "go")).toBe(true);
  expect([s.node, minimum(s), s.gold]).toEqual([4, 3, 8]);
  expect(act(s, "deal", 2)).toBe(false);
});
test("all-in bust still allows battle, first win pays once and replay has no effect", () => {
  const s = start(3, 0);
  stack(s, 9, 10, 11);
  act(s, "deal", s.gold);
  act(s, "draw");
  expect(s.gold).toBe(0);
  expect(act(s, "deal", 2)).toBe(false);
  expect(act(s, "go")).toBe(true);
  expect(minimum(s)).toBe(3);
  const b = battle(s);
  expect(finish(s, b)).toBe(false);
  while (!b.end) tick(b);
  expect(finish(s, b)).toBe(true);
  expect([s.gold, minimum(s)]).toEqual([20, 2]);
  expect(finish(s, b)).toBe(false);
  const copy = restore(s.replay);
  expect(minimum(copy)).toBe(3);
  const replay = battle(copy);
  while (!replay.end) tick(replay);
  act(s, "next");
  act(s, "deal", 5);
  const before = reload(s);
  expect(finish(s, replay)).toBe(false);
  expect(s).toEqual(before);
});
test("fourth bust gives only a basic hero even for all-in", () => {
  const s = start(57, 0);
  s.fails = 3;
  stack(s, 9, 10, 11);
  act(s, "deal", 20);
  act(s, "draw");
  expect([
    s.gold,
    s.fails,
    s.hits,
    s.offers.length,
    s.offers[0].q,
    s.offers[0].xp,
    minimum(s),
  ]).toEqual([0, 0, 1, 1, 0, 0, 3]);
});
test("old cards stay paid and remaining tickets still buy as many hands", () => {
  for (const phase of ["map", "hand", "offer"]) {
    const s = start(61, 0);
    if (phase !== "map") {
      stack(s, 0, phase === "hand" ? 5 : 12);
      act(s, "deal", 2);
    }
    const { hands, stake, wagerVersion, ...legacy } = s;
    const raw = JSON.stringify({ ...legacy, gold: 0, tickets: 3 });
    const a = restore(raw);
    expect(a.hand).toEqual(s.hand);
    expect(a.offers).toEqual(s.offers);
    expect(reload(a)).toEqual(a);
    if (a.phase === "hand") act(a, "stand");
    if (a.offers.length) act(a, "pick");
    for (let i = 0; i < 3; i++) {
      expect(act(a, "deal", minimum(a))).toBe(true);
      if (a.phase === "hand") act(a, "stand");
      if (a.offers.length) act(a, "pick");
    }
    expect(a.gold).toBe(0);
    expect(reload(a)).toEqual(a);
    expect(a).not.toHaveProperty("tickets");
  }
});
test("corrupt or mixed purses cannot create spendable money", () => {
  const s = start(23, 1);
  for (const extra of [
    { hands: -1 },
    { stake: 2.5 },
    { gold: -4 },
    { tickets: 8 },
    { wagerVersion: 2 },
    { wagerVersion: undefined, tickets: -1 },
  ]) {
    expect(() => restore(JSON.stringify({ ...s, ...extra }))).toThrow();
  }
});
test("odds contain exactly 1000 units with monotone rarity tails and a capped jackpot", () => {
  for (let p = 18; p <= 21; p++) {
    let prev = rates[p - 18];
    expect(chances(p, 2)).toEqual(prev);
    for (let amount = 3; amount < 250; amount++) {
      const row = chances(p, amount);
      expect(row.reduce((a, b) => a + b)).toBe(1000);
      expect(row.every((v) => v >= 0 && Number.isInteger(v))).toBe(true);
      for (const i of [1, 2, 3])
        expect(row.slice(i).reduce((a, b) => a + b)).toBeGreaterThanOrEqual(
          prev.slice(i).reduce((a, b) => a + b),
        );
      expect(row[3]).toBeLessThanOrEqual(235);
      prev = row;
    }
  }
});
