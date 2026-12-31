import { test, expect } from "vitest";
import { start, act, score, gain, rank, rates } from "../src/core/run";
import { battle, tick, finish } from "../src/core/battle";

test("natural 21 locks and choice survives reload", () => {
  const s = start(5, 2);
  s.deck = s.deck.filter((x) => x !== 0 && x !== 12).concat(0, 12);
  act(s, "deal");
  expect(new Set(s.offers.map((h) => h.k)).size).toBe(3);
  expect(new Set(s.offers.map((h) => h.q)).size).toBe(1);
  const copy = JSON.parse(JSON.stringify(s));
  for (const state of [copy, s]) {
    expect(act(state, "draw")).toBe(false);
    expect(act(state, "pick", 1)).toBe(true);
    expect(act(state, "pick", 1)).toBe(false);
  }
  expect(copy).toEqual(s);
});
test("no extra reward on fourth failure and shards cost three", () => {
  const s = start(14, 2);
  s.tickets = 4;
  s.deck = [
    ...s.deck.filter((i) => ![6, 9, 19, 22, 32, 35, 45, 48].includes(i)),
    6,
    9,
    19,
    22,
    32,
    35,
    45,
    48,
  ];
  for (let i = 0; i < 4; i++) {
    act(s, "deal");
    act(s, "stand");
  }
  expect([
    s.tickets,
    s.shards,
    s.fails,
    s.offers.length,
    s.offers[0].q,
  ]).toEqual([0, 4, 0, 1, 0]);
  act(s, "pick");
  expect(act(s, "deal")).toBe(false);
  act(s, "redeem");
  act(s, "pick");
  expect(act(s, "redeem")).toBe(false);
});
test("locked, equipped, inherited and duplicate commands", () => {
  const s = start(8, 0);
  s.shards = 3;
  act(s, "redeem");
  act(s, "pick");
  const [h, f] = s.party;
  f.t = 0;
  f.xp = 25;
  h.t = 1;
  act(s, "gear", 2, 0);
  act(s, "lock", 2);
  expect(act(s, "feed", 1, 2)).toBe(false);
  act(s, "lock", 2);
  expect(gain(h, f)).toBe(30);
  expect(act(s, "feed", 1, 2)).toBe(false);
  expect(act(s, "feed", 1, 2, true)).toBe(true);
  expect(act(s, "feed", 1, 2)).toBe(false);
  expect([s.gear[0], h.xp, s.party.length]).toEqual([0, 30, 1]);
});
test("boss replay and single resolution", () => {
  const s = start(5, 1);
  s.node = 4;
  act(s, "go");
  const b = battle(s),
    c = battle(JSON.parse(JSON.stringify(s)));
  while (!b.end) tick(b);
  while (!c.end) tick(c);
  expect(c).toEqual(b);
  expect(b.end).toBe("loss");
  expect(finish(s, b)).toBe(true);
  expect(finish(s, c)).toBe(false);
});
test("10k hands, reshuffle, odds and thresholds", () => {
  const s = start(555, 0);
  s.tickets = 10000;
  const counts = [0, 0, 0, 0, 0];
  for (let i = 0; i < 10000; i++) {
    act(s, "deal");
    while (s.phase === "hand") act(s, score(s) < 18 ? "draw" : "stand");
    const n = parseInt(s.note);
    counts[n > 21 ? 4 : n - 18]++;
    if (s.offers.length) {
      act(s, "pick");
      act(s, "feed", 1, s.party[1].id, true);
      if (s.party.length > 1) {
        s.party[0].xp = 0;
        act(s, "feed", 1, s.party[1].id, true);
      }
    }
    if (new Set([...s.deck, ...s.discard]).size !== 52)
      throw Error("card lost");
  }
  console.log("18 19 20 21 bust", counts);
  expect(counts.reduce((a, b) => a + b)).toBe(10000);
  expect(rates.map((r) => r.reduce((a, b) => a + b))).toEqual([
    1000, 1000, 1000, 1000,
  ]);
});
test("full runs at two ticket budgets", () => {
  for (const tickets of [2, 3]) {
    const tally = [0, 0, 0, 0, 0, 0];
    for (let seed = 1; seed <= 500; seed++) {
      const s = start(seed, seed % 5);
      s.tickets = tickets;
      act(s, "gear", 1, 0);
      let log = "";
      while (String(s.phase) === "map") {
        while (s.tickets && s.party.length < 6) {
          act(s, "deal");
          while (s.phase === "hand") act(s, score(s) < 18 ? "draw" : "stand");
          log += parseInt(s.note) + ",";
          if (s.offers.length) act(s, "pick");
        }
        if (s.gear[1] === 0) act(s, "gear", 1, 1);
        if (s.gear[2] === 0) act(s, "gear", 1, 2);
        act(s, "go");
        if (s.phase !== "fight") continue;
        const b = battle(s);
        while (!b.end) tick(b);
        finish(s, b);
        act(s, "next");
      }
      if (seed <= 5) console.log(seed, s.phase, log);
      tally[s.node]++;
    }
    console.log(tickets, tally);
    expect(tally[5]).toBeGreaterThan(0);
    expect(tally[0]).toBe(0);
  }
}, 30000);
