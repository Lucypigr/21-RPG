import { test, expect } from "vitest";
import {
  start,
  act,
  restore,
  upgrade,
  permanent,
  level,
  quality,
  type Run,
} from "../src/core/run";
import { battle, finish, tick, stats } from "../src/core/battle";
import { xpParts, inherit, preview, mainSeal, tags } from "../src/core/build";
import {
  rollTraits,
  compatible,
  eliteTrait,
  entries,
} from "../src/core/traits";
import { embark } from "../src/core/voyage";
const reload = (s: Run) => restore(JSON.stringify(s));
function stack(s: Run, ...ids: number[]) {
  s.deck = s.deck.filter((i) => !ids.includes(i)).concat([...ids].reverse());
}
function win(s: Run) {
  expect(act(s, "go")).toBe(true);
  const b = battle(s);
  for (const u of b.units) if (u.id < 0) u.hp = 0;
  tick(b);
  expect(finish(s, b)).toBe(true);
  expect(finish(s, b)).toBe(false);
  return b;
}
test("rarity-specific counts and stack limits for 20000 weighted rolls", () => {
  const sets = quality.map(() => new Set<number>());
  let z = 3;
  for (let i = 0; i < 20000; i++) {
    const q = i % 4;
    const ids = rollTraits(q, (n) =>
      Math.floor(
        ((z = (Math.imul(1664525, z) + 1013904223) >>> 0) / 4294967296) * n,
      ),
    );
    if (
      ids.length !== [1, 1, 1, 2][q] ||
      (q < 2 && ids.some(eliteTrait)) ||
      (q === 3 && !compatible(ids[0], ids[1]))
    )
      throw Error("invalid affixes");
    ids.forEach((t) => sets[q].add(t));
  }
  expect(sets.map((s) => s.size)).toEqual([33, 33, 41, 41]);
  expect(entries.length).toBe(41);
  for (const [a, b] of [
    [37, 40],
    [27, 28],
    [13, 24],
    [17, 38],
    [0, 36],
    [9, 12],
    [4, 20],
  ])
    expect(compatible(a, b)).toBe(false);
});
test("all quality offers, birth covenants and 2–100 gold start at level one even with a level 8 leader", () => {
  const seen = new Set<number>();
  for (let seed = 1; seed <= 500; seed++) {
    const s = start(Math.imul(seed, 2654435761) >>> 0, seed % 3, true);
    s.party[0].xp = 520;
    s.node = 31;
    s.voyage!.history = Array(26).fill(0);
    s.voyage!.side = 0;
    s.voyage!.done = true;
    s.voyage!.history.push(0);
    s.gold = 100;
    stack(s, 0, 12);
    if (!act(s, "deal", (seed % 99) + 2) || s.offers.length !== 3)
      throw Error("missing candidates");
    for (const h of s.offers) {
      if (
        level(h.xp) !== 1 ||
        h.xp !== 0 ||
        mainSeal(h) !== 6 ||
        tags(h).length !== (h.q === 3 ? 2 : 1)
      )
        throw Error("birth");
      seen.add(h.q);
    }
  }
  expect(seen.size).toBe(4);
});
test("grade differences are bounded and common affix donors retain value", () => {
  const s = start(1, 0),
    h = s.party[0];
  h.t = 0;
  const ordinary = stats(s, h);
  expect(xpParts(h, h).base).toBe(15);
  h.q = 3;
  expect(stats(s, h).atk / ordinary.atk).toBeLessThan(1.31);
  expect(stats(s, h).max / ordinary.max).toBeLessThan(1.31);
});
test("first victory pays inscription only once; standby cannot collect it", () => {
  const s = start(4, 1, true);
  s.voyage!.edits = [[7, 15, 0]];
  stack(s, 0, 10);
  act(s, "deal", 12);
  act(s, "pick", 0);
  const h = s.party[1];
  h.t = 0;
  expect([h.xp, h.spark]).toEqual([0, true]);
  act(s, "bench", h.id);
  win(s);
  expect(h.xp).toBe(0);
  act(s, "next");
  s.slots[s.slots.indexOf(0)] = h.id;
  win(s);
  expect(h.xp).toBe(28);
  act(s, "next");
  win(s);
  expect(h.xp).toBe(31);
});
test("boss payout is atomic; replay, defeat and next run never re-credit", () => {
  let s = start(8, 1, true);
  for (const n of [4, 11, 18, 25, 32]) {
    s.node = n;
    if (n > 4) {
      s.voyage = {
        ...embark(),
        history: Array(n - 4).fill(0),
        done: true,
        side: 0,
      };
    }
    const old = s.growth.earned;
    const b = win(s);
    expect(s.growth.earned).toBe(old + 2);
    s = reload(s);
    expect(finish(s, b)).toBe(false);
    expect(restore(s.replay).growth.earned).toBe(old);
    if (n !== 32) act(s, "next");
  }
  expect(s.phase).toBe("won");
  expect(permanent(s.growth)).toBe(10);
  expect(upgrade(s, 2)).toBe(false);
  expect(upgrade(s, 1)).toBe(true);
  expect(upgrade(reload(s), 1)).toBe(false);
  const r = start(55, 2, false, reload(s).growth);
  expect(permanent(r.growth)).toBe(2);
  expect(level(r.party[0].xp)).toBe(2);
  r.node = 4;
  act(r, "go");
  const b = battle(r);
  while (!b.end) tick(b);
  expect(b.end).toBe("loss");
  finish(r, b);
  expect(reload(r).growth).toEqual(s.growth);
});
test("permanent rank affects future pity and redemption, not paid offers or existing heroes", () => {
  const s = start(6, 0);
  s.shards = 30;
  expect(upgrade(s, 1)).toBe(false);
  s.growth.earned = 28;
  act(s, "redeem");
  expect(upgrade(s, 1)).toBe(true);
  act(s, "pick", 0);
  expect(s.party.every((h) => h.xp === 0)).toBe(true);
  act(s, "redeem");
  expect(s.offers[0].xp).toBe(25);
  act(s, "pick", 0);
  expect(upgrade(s, 2)).toBe(true);
  expect(s.shards).toBe(24);
  expect(permanent(s.growth)).toBe(0);
  expect(upgrade(s, 3)).toBe(false);
  s.fails = 3;
  stack(s, 1, 2);
  act(s, "deal");
  act(s, "stand");
  expect(s.offers[0].xp).toBe(60);
  act(s, "pick", 0);
  expect(reload(s).party.map((h) => h.xp)).toEqual([0, 0, 25, 60]);
});
test("permanent base is neither material XP nor free seal eligibility", () => {
  const s = start(5, 0, false, { version: 1, earned: 28, rank: 2 });
  s.shards = 3;
  act(s, "redeem");
  act(s, "pick", 0);
  const [a, b] = s.party;
  a.t = 0;
  b.t = 1;
  b.birth = [0, 12];
  expect(preview(s, 1, [2], 2)).toBeUndefined();
  expect(xpParts(a, b).recover).toBe(0);
  b.xp += 40;
  expect(xpParts(a, b).recover).toBe(30);
  expect(inherit(s, 1, [2], 0, true, s.rev)).toBe(true);
  expect(a.xp).toBe(100);
  expect(inherit(reload(s), 1, [2], 0, true, s.rev)).toBe(false);
});
test("Lv5/7/8 training needs separate victories even after one large inheritance", () => {
  const s = start(77, 0);
  const h = s.party[0];
  h.xp = 179;
  expect(act(s, "promote", 1, 15)).toBe(false);
  h.xp = 180;
  expect(act(s, "promote", 1, 15)).toBe(true);
  expect(act(s, "branch", 1, 1)).toBe(true);
  h.xp = 520;
  expect(act(reload(s), "branch", 1, 2)).toBe(false);
  win(s);
  act(s, "next");
  expect(act(s, "branch", 1, 2)).toBe(true);
  expect(act(s, "branch", 1, 1)).toBe(false);
  win(s);
  act(s, "next");
  expect(act(s, "branch", 1, 1)).toBe(true);
  expect(reload(s).party[0].path).toEqual([1, 2, 1]);
});
test("old promotions, paid offers, locks, marks, gear and RNG survive deterministic truncation", () => {
  const s = start(3, 0, true);
  stack(s, 0, 10);
  act(s, "deal", 17);
  const data = JSON.parse(JSON.stringify(s));
  delete data.growth;
  Object.assign(data.party[0], {
    q: 3,
    k: 10,
    path: [1, 2],
    xp: 180,
    extra: [24, 35],
    t: 3,
    locked: true,
    mark: 6,
  });
  Object.assign(data.offers[0], { q: 2, t: 13, extra: [2, 19], xp: 120 });
  const r = restore(JSON.stringify(data));
  expect(r.streams).toEqual(data.streams);
  expect(r.party[0]).toEqual({ ...data.party[0], extra: [24] });
  expect(r.offers[0]).toEqual({ ...data.offers[0], extra: [] });
  expect(r.gear).toEqual(data.gear);
  expect(reload(r)).toEqual(r);
  expect(act(r, "pick", 0)).toBe(true);
  expect(r.party[1].xp).toBe(120);
});
test("malformed growth and excess affixes on a current save cannot mint extra progress", () => {
  const r = start(1, 0);
  for (const g of [
    { rank: 3, earned: 30 },
    { rank: 1, earned: 6 },
    { rank: 2, earned: 26 },
    { rank: 0, earned: 3 },
    { rank: 0, earned: -4 },
    { rank: 1.5, earned: 12 },
  ]) {
    const raw = JSON.stringify({ ...r, growth: { version: 1, ...g } });
    expect(() => restore(raw)).toThrow();
  }
  r.party[0].extra = [7];
  expect(() => reload(r)).toThrow();
});
