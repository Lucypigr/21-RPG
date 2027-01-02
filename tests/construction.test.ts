import { test, expect } from "vitest";
import {
  act,
  start,
  restore,
  activities,
  unlockCamp,
  skills,
  names,
  type Hero,
} from "../src/core/run";
import {
  tags,
  level,
  mainSeal,
  xpParts,
  inherit,
  preview,
  roster,
  role,
  slots,
  worn,
} from "../src/core/build";
import { rollTraits, covenant, entries } from "../src/core/traits";
import { battle, tick, finish, stats } from "../src/core/battle";
function sample(n = 3) {
  const s = start(77, 0);
  s.party[0].t = 1;
  s.party[0].extra = [];
  while (s.party.length < n) {
    const id = ++s.serial;
    s.party.push({ ...s.party[0], id, k: roster[(id - 1) % 20], t: 1 });
    if (id <= 6) s.slots[s.slots.indexOf(0)] = id;
  }
  return s;
}
test("birth snapshots and priority use actual ranks, distinct suits, soft A and fourth-failure pity", () => {
  expect(covenant([6, 19, 32])).toBe(5);
  expect(covenant([10, 24])).toBe(0);
  expect(covenant([10, 24, 38])).toBe(0);
  expect(covenant([0, 25])).toBe(6);
  expect(covenant([0, 1, 2, 3, 8])).toBe(7);
  expect(covenant([9, 22])).toBe(8);
  expect(covenant([5, 19, 33])).toBe(9);
  for (let i = 0; i < 4; i++)
    expect(covenant([3, 5, 8].map((x) => x + 13 * i))).toBe(i + 1);
  const s = sample();
  s.fails = 3;
  s.deck = [...s.deck.filter((v) => ![9, 23, 37].includes(v)), 9, 23, 37];
  expect(act(s, "oath")).toBe(false);
  act(s, "deal");
  act(s, "draw");
  expect(s.offers.length).toBe(1);
  expect(mainSeal(s.offers[0])).toBe(covenant([37, 23, 9]));
  act(s, "pick");
  expect(act(s, "oath")).toBe(false);
  expect(s.gold).toBe(18);
  expect(s.party[3].birth).toEqual([37, 23, 9]);
});
test("weighted traits respect rarity counts, exclusions and independent streams", () => {
  const found = new Set<number>();
  let seed = 11;
  for (let n = 0; n < 5000; n++) {
    const q = n % 4,
      a = rollTraits(
        q,
        (v) =>
          (((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) * v) /
            4294967296) |
          0,
      );
    const groups = a.map((i) => entries[i].group).filter(Boolean);
    if (
      new Set(groups).size !== groups.length ||
      a.length !== (q === 3 ? 2 : 1) ||
      new Set(a).size !== a.length
    )
      throw Error("trait conflict");
    a.forEach((i) => found.add(i));
  }
  expect(found.size).toBe(41);
  expect(entries.filter((e) => e.tag === "素材").length).toBeGreaterThanOrEqual(
    8,
  );
  const s = start(3, 0),
    v = start(3, 0);
  v.streams.trait++;
  act(s, "deal");
  act(v, "deal");
  expect(s.deck).toEqual(v.deck);
  expect(s.offers.map((h) => h.k)).toEqual(v.offers.map((h) => h.k));
});
test("rejected batch leaves every byte intact and accepted transaction consumes once", () => {
  const s = sample(5),
    [a, b, c, d] = s.party;
  a.birth = [9, 22];
  b.birth = [0, 23];
  b.t = 6;
  b.extra = [10];
  c.t = 11;
  c.q = 3;
  c.xp = 40;
  s.gear[1] = c.id;
  s.gear[2] = 2;
  act(s, "gear", 2, 0);
  for (const list of [[2, 2], [1], [9], [2, 3]]) {
    const raw = JSON.stringify(s);
    expect(inherit(s, 1, list, 0, false, s.rev)).toBe(false);
    expect(JSON.stringify(s)).toBe(raw);
  }
  for (const field of ["locked", "favorite"] as const) {
    c[field] = true;
    expect(preview(s, 1, [2, 3])).toBeUndefined();
    c[field] = false;
  }
  const rev = s.rev,
    p = preview(s, 1, [2, 3], 2)!;
  expect([p.cost, p.xp, p.seal]).toEqual([1, 84, 6]);
  expect(inherit(s, 1, [2, 3], 2, true, rev)).toBe(true);
  expect([
    a.xp,
    a.borrow,
    a.mark,
    mainSeal(a),
    s.gold,
    s.fed,
    s.ledger.length,
  ]).toEqual([84, true, 6, 8, 19, 2, 1]);
  expect(s.gear.slice(0, 3)).toEqual([0, 0, 0]);
  expect(s.slots.includes(3)).toBe(false);
  expect(inherit(s, 1, [d.id], 0, true, rev)).toBe(false);
  const loaded = restore(JSON.stringify(s));
  expect(inherit(loaded, 1, [2, 3], 2, true, loaded.rev)).toBe(false);
  d.q = 1;
  d.birth = [6, 19, 32];
  expect(preview(s, 1, [4], 4)).toBeUndefined();
  expect(battle(s).units[0].shield).toBe(35);
});
test("transfer and recycling limits, affinity and recipient bonuses", () => {
  const [a, b] = sample().party;
  b.xp = 100;
  for (const [t, amount] of [
    [0, 75],
    [1, 85],
    [7, 78],
    [9, 78],
    [36, 80],
    [40, 49],
  ]) {
    b.t = t;
    expect(xpParts(a, b).total).toBe(amount);
  }
  b.k = 10;
  b.t = 12;
  expect(xpParts(a, b).total).toBe(77);
  a.birth = b.birth = [3, 5, 8];
  b.t = 8;
  expect(xpParts(a, b).total).toBe(80);
  a.t = 2;
  expect(xpParts(a, b).total).toBe(88);
  for (let xp = 20; xp <= 850; xp++) {
    b.xp = xp;
    b.t = 1;
    const x = xpParts(a, b);
    if (x.total - 11 >= xp) throw Error("zero-loss cycle");
  }
});
test("camp unlocks, tier gates, recovery and one-time choices", () => {
  const s = sample(8);
  s.node = 3;
  s.gold = 30;
  unlockCamp(s);
  unlockCamp(s);
  expect(s.embers).toBe(4);
  for (const i of [7]) {
    expect(act(s, "camp", i)).toBe(true);
    expect(act(s, "camp", i)).toBe(false);
  }
  expect(slots(s)).toBe(8);
  expect(act(s, "camp", 6)).toBe(false);
  act(s, "move", 7, 3);
  act(s, "move", 8, 7);
  expect(s.slots.every((i) => i > 0)).toBe(true);
  const a = s.party[0];
  a.xp = 680;
  expect(act(s, "promote", 1, 10)).toBe(true);
  expect(act(s, "branch", 1, 1)).toBe(true);
  expect(act(s, "branch", 1, 2)).toBe(false);
  expect(inherit(s, 1, [2, 3, 4, 5], 0, true, s.rev)).toBe(true);
  expect([a.xp, s.embers, level(a.xp)]).toEqual([850, 0, 10]);
  expect(preview(s, 1, [6])).toBeUndefined();
  expect(act(s, "branch", 1, 2)).toBe(false);
  delete a.practice;
  expect(act(s, "branch", 1, 2)).toBe(true);
  expect(act(s, "branch", 1, 1)).toBe(false);
  delete a.practice;
  expect(act(s, "branch", 1, 1)).toBe(true);
  expect(act(s, "branch", 1, 1)).toBe(false);
  expect(a.path).toEqual([1, 2, 1]);
  const b = battle({ ...s, node: 4 });
  while (!b.units[0].count) tick(b);
  expect(b.units[0].special).toBe(true);
});
test("exploration traits act on equipped party, charge once, never create free loops", () => {
  const s = sample(6);
  s.node = 3;
  s.gold = 30;
  s.party.forEach((h, i) => (h.t = i + 29));
  const cost = (i: number) => activities(s).find((a) => a.id === i)?.cost;
  expect([cost(3), cost(4), cost(5)]).toEqual([1, 1, 1]);
  for (const i of [6, 4, 3, 5, 8]) {
    expect(act(s, "camp", i)).toBe(true);
    expect(act(s, "camp", i)).toBe(false);
  }
  expect(s.gold).toBe(29);
  expect(s.deck[51] % 13).toBe(0);
  expect(s.gear[s.supply]).toBe(0);
  act(s, "go");
  expect(battle(s).lore).toBe(true);
  expect(battle(s).units[0].shield).toBe(12);
});
test("twenty skills activate, encounter records can be replayed with identical event order", () => {
  expect(new Set(roster.map((i) => names[i])).size).toBe(20);
  expect(new Set(roster.map((i) => skills[i])).size).toBe(20);
  for (const k of roster) {
    const s = sample(3);
    s.node = 4;
    s.party[0].k = k;
    s.party[0].xp = 520;
    s.party[0].path = [1, 2, 1];
    s.party[1].hurt = true;
    act(s, "challenge");
    act(s, "go");
    const b = battle(s);
    while (!b.end) tick(b);
    expect(
      b.history.some(
        (e) => e.who === 1 && e.label === skills[k].split(" ·")[0],
      ),
    ).toBe(true);
    expect(b.time).toBeLessThanOrEqual(1800);
    expect(finish(s, b)).toBe(true);
    const replay = battle(restore(s.replay));
    while (!replay.end) for (let i = 0; i < 4; i++) tick(replay);
    expect(JSON.stringify(replay.history) === JSON.stringify(b.history)).toBe(
      true,
    );
    expect(finish(s, replay)).toBe(false);
  }
}, 20000);
test("each gear slot has a single owner and replacement returns it intact", () => {
  const s = sample();
  s.gear.fill(0);
  for (let i = 0; i < 24; i++) {
    act(s, "gear", 1, i);
    expect(worn(s, 1).length).toBeLessThanOrEqual(3);
    if (i >= 3) expect(s.gear[i - 3]).toBe(0);
  }
  act(s, "gear", 2, 23);
  expect(worn(s, 2)).toEqual([23]);
  expect(worn(s, 1)).toEqual([21, 22]);
});
test("invalid saves cannot revive missing or duplicated heroes", () => {
  const s = sample();
  s.slots[2] = 1;
  expect(() => restore(JSON.stringify(s))).toThrow();
  s.slots[2] = 3;
  s.gear[0] = 65;
  expect(() => restore(JSON.stringify(s))).toThrow();
});

test("growth effects change actual attributes, intervals and victory awards", () => {
  const s = sample(),
    h = s.party[0];
  h.t = 13;
  const low = stats(s, h).atk;
  h.xp = 110;
  const high = stats(s, h).atk;
  h.t = 1;
  expect(high).toBeGreaterThan(stats(s, h).atk);
  h.xp = 0;
  expect(low).toBeLessThan(stats(s, h).atk);
  h.t = 14;
  expect(stats(s, h).interval).toBeLessThan(24);
  h.xp = 110;
  expect(stats(s, h).interval).toBeGreaterThan(24);
  h.t = 15;
  s.party[1].t = 19;
  s.party[1].scar = true;
  act(s, "go");
  const b = battle(s);
  expect(b.units[1].shield).toBe(25);
  while (!b.end) tick(b);
  finish(s, b);
  expect(h.xp).toBe(111);
});
// Resolve the very next hit against a stationary boss. Keep RNG and targets fixed.
function impact(t: number, k = 0, special = false) {
  const s = sample(2);
  s.node = 4;
  const h = s.party[0];
  h.k = k;
  h.t = t;
  h.path = [1, 2, 1];
  h.xp = 520;
  const b = battle(s),
    [u, ally, v] = b.units;
  b.units.forEach((f) => (f.wait = 999));
  // Place the stationary target inside melee reach at release.
  v.x = u.x + 75;
  v.y = u.y;
  u.wind = 1;
  u.count = 3;
  u.casts = 2;
  u.target = v.id;
  u.special = special;
  return { b, u, ally, v };
}
test("combat modifiers affect the outcome of the same strike, including positional conditions", () => {
  const run = (t: number, alone = false, special = false, back = false) => {
    const { b, u, v, ally } = impact(t, 0, special);
    if (alone) ally.hp = 0;
    if (back) u.front = false;
    v.burn = 100;
    v.burner = 1;
    tick(b);
    return u;
  };
  const base = run(1),
    cast = run(1, false, true);
  expect(run(17).wait).toBeLessThan(base.wait);
  expect(run(18, true).dealt).toBeGreaterThan(base.dealt);
  expect(run(24).dealt).toBeGreaterThan(base.dealt);
  expect(run(35).dealt).toBeGreaterThan(base.dealt);
  expect(run(38).wait).toBeGreaterThan(base.wait);
  expect(run(39).dealt).toBeGreaterThan(run(39, false, false, true).dealt);
  for (const i of [16, 28, 37, 40])
    expect(run(i, false, true).dealt).toBeGreaterThan(cast.dealt);
  expect(run(37, false, true).wait).toBeGreaterThan(cast.wait);
  const x = impact(27, 1, true);
  tick(x.b);
  expect(x.b.history.some((e) => e.reason === "餘震")).toBe(true);
  expect(impact(22).u.crit).toBe(0);
});
test("guard, rescue, support, targeting and resistance fire under their specified conditions", () => {
  for (const t of [21, 23, 26, 4, 20]) {
    const { b, u, ally, v } = impact(t, 1);
    u.casts = 0;
    u.wait = 1;
    u.wind = 0;
    u.count = 2;
    u.x = 240;
    ally.hp = 5;
    const wing = b.units[3];
    wing.hp = 3;
    tick(b);
    if (t === 4 || t === 20) expect(u.target).toBe(wing.id);
    if (t === 21 || t === 26) expect(ally.shield).toBeGreaterThan(0);
    if (t === 23) expect(b.units.some((e) => e.slow > 0)).toBe(true);
  }
  const x = impact(25, 4, true);
  x.ally.hp--;
  tick(x.b);
  expect(x.ally.shield).toBe(18);
  function first(t: number) {
    const { b, u, v } = impact(t);
    u.wind = 0;
    v.wind = 1;
    v.target = 1;
    tick(b);
    return u.taken;
  }
  expect(first(5)).toBeLessThan(first(1));
  const a = impact(3),
    c = impact(1);
  a.v.x = c.v.x = a.u.x + 200;
  a.u.wind = c.u.wind = 0;
  a.u.count = c.u.count = 0;
  tick(a.b);
  tick(c.b);
  expect(a.u.x).toBeGreaterThan(c.u.x);
});
test("main and secondary marks alter actions without recursive triggers", () => {
  function run(mark: number) {
    const { b, u, ally } = impact(1, 0, true);
    u.seals = [mark];
    u.casts = 1;
    u.count = 4;
    u.hp -= 70;
    ally.hp = 1;
    tick(b);
    return { b, u, ally };
  }
  for (const n of [1, 4, 5, 6, 10])
    expect(run(n).u.dealt).toBeGreaterThan(run(0).u.dealt);
  expect(run(5).b.history.filter((e) => e.reason === "三重")).toHaveLength(2);
  expect(run(3).u.hp).toBeGreaterThan(run(0).u.hp);
  expect(run(7).ally.hp).toBeGreaterThan(1);
  const s = sample(),
    h = s.party[0],
    base = stats(s, h);
  h.mark = 2;
  expect(stats(s, h).max).toBeGreaterThan(base.max);
  h.mark = 8;
  expect(stats(s, h).crit).toBeGreaterThan(base.crit);
  h.mark = 9;
  expect(stats(s, h).interval).toBeLessThan(base.interval);
});

test("familiar strike retains its source through a blocked hit and stops on expiry", () => {
  const s = sample(3);
  s.party[0].k = 21;
  const b = battle(s);
  const owner = b.units[0];
  const victim = b.units.find((u) => u.id < 0)!;
  b.time = 19;
  owner.spirit = 2;
  victim.shield = 10000;
  const hp = victim.hp;
  tick(b);
  expect(b.events.find((e) => e.spiritOwner === owner.id)).toMatchObject({
    tick: 20,
    to: victim.id,
    value: 0,
    reason: "護盾抵擋",
  });
  expect(victim.hp).toBe(hp);
  expect(victim.shield).toBe(10000 - Math.round(owner.atk * 0.42));
  b.time = 39;
  tick(b);
  expect(owner.spirit).toBe(0);
  expect(b.events.some((e) => e.spiritOwner !== undefined)).toBe(false);
});

test("retired purchase refunds once and cannot convert a bust", () => {
  const old = {
    ...sample(),
    gold: 2,
    chaosReady: true,
    chaosSpent: false,
    note: "裂隙石已啟動 · 下次爆牌轉混沌，限一次",
  };
  const s = restore(JSON.stringify(old));
  expect(s.gold).toBe(4);
  expect(s.note).not.toContain("裂隙石");
  expect(s).not.toHaveProperty("chaosReady");
  expect(restore(JSON.stringify(s))).toEqual(s);
  s.deck = [...s.deck.filter((v) => ![9, 23, 37].includes(v)), 9, 23, 37];
  act(s, "deal");
  act(s, "draw");
  expect(s.note).toContain("爆牌");
  expect(s.fails).toBe(1);
  expect(s.offers).toEqual([]);
});
test("spent purchases preserve legacy heroes without refund", () => {
  const old = { ...sample(), gold: 2, chaosReady: false, chaosSpent: true };
  old.party[0].chaos = true;
  const s = restore(JSON.stringify(old));
  expect(s.gold).toBe(2);
  expect(mainSeal(s.party[0])).toBe(10);
  expect(s.party).toEqual(old.party);
  expect(s).not.toHaveProperty("chaosSpent");
});
