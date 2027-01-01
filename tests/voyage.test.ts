import { test, expect } from "vitest";
import { act, start, restore, rank, type Run } from "../src/core/run";
import { bustOdds, points } from "../src/core/hand";
import { battle, tick, finish } from "../src/core/battle";
import {
  choices,
  incident,
  runes,
  enemies,
  forgeable,
  forgeCost,
  change,
  service,
  relicOffers,
} from "../src/core/voyage";
const journey = (node: number, seed = 1) => {
  const s = start(seed, 0, true);
  s.node = node;
  s.gold = 100;
  s.voyage!.history = Array(node - 5).fill(0);
  return s;
};
const reload = (s: Run) => restore(JSON.stringify(s));
test("reach all encounters, independent previews, consequences persist only once", () => {
  const foes = new Set<number>(),
    events = new Set<number>(),
    relics = new Set<number>();
  for (let seed = 1; seed <= 60; seed++)
    for (let n = 5; n < 33; n++) {
      const s = journey(n, seed);
      const rng = JSON.stringify(s.streams);
      for (const side of [0, 1]) {
        enemies(s, side).forEach((i) => foes.add(i));
        if (service(s, side) === "遺物")
          relicOffers(s).forEach((i) => relics.add(i));
      }
      expect(JSON.stringify(s.streams)).toBe(rng);
      if (service(s, 0) !== "奇遇" || events.has(incident(s))) continue;
      events.add(incident(s));
      s.shards = 2;
      expect(act(s, "go")).toBe(false);
      expect(act(s, "deal")).toBe(false);
      expect(act(s, "road", 0)).toBe(true);
      for (const i of [0, 1]) {
        const a = reload(s);
        const reward = choices(s)[i];
        expect(act(a, "take", i)).toBe(true);
        expect(a.voyage!.boon).toBe(reward.reward);
        const b = reload(a);
        expect(act(b, "take", i)).toBe(false);
        expect(b).toEqual(a);
      }
    }
  expect([foes.size, events.size, relics.size]).toEqual([23, 15, 15]);
});
test.each(runes.map((r, i) => [i, r[0]] as const))(
  "forge %i %s pays once and preserves real odds and ledger",
  (op) => {
    const s = journey(7);
    expect(act(s, "road", 0)).toBe(true);
    const id = s.deck.find((i) => forgeable(s, i, op))!;
    const price = forgeCost(s, op);
    expect(act(s, "forge", op, id)).toBe(true);
    const r = reload(s);
    expect(r.gold).toBe(100 - price);
    expect(act(r, "forge", op, id)).toBe(false);
    const all = r.deck.concat(r.discard);
    expect(all.length).toBe(52 + (op === 0 ? -1 : op === 1 ? 1 : 0));
    if (change(id, op) !== id) expect(all.includes(id)).toBe(false);
    if (op === 13) expect(r.deck[r.deck.length - 1]).toBe(id);
    if (op === 14) expect(r.deck[0]).toBe(id);
    const hand = [7, 9] as const;
    const odds = bustOdds(hand, all.map(rank))!;
    expect(odds.busts).toBe(
      all.filter((c) => points([...hand, rank(c)]) > 21).length,
    );
    expect(odds.total).toBe(all.length);
    r.discard.push(id);
    expect(() => reload(r)).toThrow();
  },
);
test("inscription, 18, 21, 17 and bust once per encounter", () => {
  const s = journey(7);
  act(s, "road", 0);
  act(s, "forge", 15, 9);
  s.voyage!.artifacts = [0, 1, 6];
  function draw(...cards: number[]) {
    const r = reload(s);
    r.deck = r.deck
      .filter((i) => !cards.includes(i))
      .concat([...cards].reverse());
    expect(act(r, "deal")).toBe(true);
    if (r.phase === "hand") act(r, cards.length === 2 ? "stand" : "draw");
    return reload(r);
  }
  const a = draw(9, 7);
  expect(a.offers.length).toBe(2);
  expect(a.offers[0].xp).toBe(0);
  expect(a.offers[0].spark).toBe(true);
  expect(draw(9, 0).offers.length).toBe(3);
  expect(draw(9, 6).shards).toBe(s.shards + 2);
  const b = draw(9, 7, 12);
  expect(b.shards).toBe(s.shards + 1);
  s.voyage!.lastBust = 7;
  expect(draw(9, 7, 12).shards).toBe(s.shards);
});
test("merchant refresh changes stock once, relic waives fee", () => {
  for (const free of [true, false]) {
    const s = journey(8);
    if (free) s.voyage!.artifacts = [9];
    act(s, "road", 0);
    const before = choices(s)[0];
    expect(act(s, "refresh")).toBe(true);
    expect(choices(s)[0]).not.toEqual(before);
    expect(s.gold).toBe(free ? 100 : 98);
    expect(act(reload(s), "refresh")).toBe(false);
    expect(act(s, "take", 0)).toBe(true);
    expect(act(reload(s), "take", 0)).toBe(false);
  }
});
test("late boss specials actually trigger, deterministic defeat cannot settle twice", () => {
  for (const n of [11, 18, 25, 32]) {
    const s = journey(n);
    expect(act(s, "road", 1)).toBe(false);
    act(s, "road", 0);
    act(s, "pass");
    act(s, "go");
    const b = battle(reload(s));
    b.units[0].hp = b.units[0].max = 50000;
    const boss = b.units.find((u) => u.spec >= 19)!;
    while (!b.end) tick(b);
    expect(boss.casts).toBeGreaterThanOrEqual(3);
    expect(finish(s, b)).toBe(true);
    expect(s.phase).toBe("lost");
    expect(finish(reload(s), b)).toBe(false);
    expect(reload(s).gold).toBe(100);
  }
});
test("fill empty equipment slots only, preserve equipped owner and no-op on repeat", () => {
  const s = journey(5);
  act(s, "road", 0);
  act(s, "pass");
  s.gear[2] = 1;
  s.gear[1] = 0;
  s.gear[5] = 0;
  expect(act(s, "outfit")).toBe(true);
  expect(s.gear.slice(0, 3)).toEqual([1, 1, 1]);
  expect(s.gear[5]).toBe(0);
  expect(act(reload(s), "outfit")).toBe(false);
});
test("relic triggers require the correct suit, formation size and role", () => {
  const s = journey(6);
  act(s, "road", 0);
  act(s, "pass");
  const h = s.party[0];
  h.k = 1;
  h.birth = [3, 4, 13, 26, 39];
  const base = battle(s).units[0];
  s.voyage!.artifacts = [2, 3, 4, 8, 10, 12, 13, 14];
  const b = battle(s),
    u = b.units[0];
  expect(u.shield - base.shield).toBe(140);
  expect(u.atk).toBe(Math.round(base.atk * 1.3));
  expect([u.flame, u.opening, u.leaf, u.mirror, u.thorns, u.frost]).toEqual([
    true,
    true,
    true,
    true,
    true,
    false,
  ]);
  while (!u.casts && !b.end) tick(b);
  expect(u.count).toBe(1);
  expect(b.units.some((e) => e.id < 0 && e.burn > 0)).toBe(true);
  h.k = 3;
  h.birth = [1, 14];
  const g = battle(s);
  expect(g.units[0].opening).toBe(false);
  while (!g.units[0].casts && !g.end) tick(g);
  expect(g.units.filter((e) => e.id < 0).every((e) => e.slow > 0)).toBe(true);
  expect(g.history.some((e) => e.reason === "鐵棘")).toBe(true);
});
test("elite purse and healing horn settle once including after replay", () => {
  const s = journey(6);
  act(s, "road", 1);
  act(s, "pass");
  s.voyage!.artifacts = [7, 11];
  const h = { ...s.party[0], hurt: true, id: ++s.serial };
  s.party.push(h);
  act(s, "go");
  const b = battle(s);
  b.units.filter((e) => e.id < 0).forEach((e) => (e.hp = 0));
  tick(b);
  expect(finish(s, b)).toBe(true);
  expect(h.hurt).toBe(false);
  expect(s.gold).toBe(123);
  expect(finish(reload(s), b)).toBe(false);
  expect(restore(s.replay).gold).toBe(100);
});
test("removing a card in discard survives actual reshuffle and ledger check", () => {
  const s = journey(7);
  s.discard = s.deck.splice(0, 51);
  const c = s.discard[0];
  act(s, "road", 0);
  expect(act(s, "forge", 0, c)).toBe(true);
  const r = reload(s);
  expect(act(r, "deal")).toBe(true);
  const re = reload(r);
  expect([...re.hand, ...re.deck, ...re.discard]).not.toContain(c);
  expect(re.hand.length + re.deck.length + re.discard.length).toBe(51);
});
