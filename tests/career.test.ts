import { test, expect } from "vitest";
import eight from "./saves/goal2-eight.json?raw";
import { act, restore, start } from "../src/core/run";
import { careers, introduction, poolFor } from "../src/core/career";
import { inherit, role } from "../src/core/build";
import { battle, tick } from "../src/core/battle";

test("unlock by victories only, with distinct 21 choices and one introduction", () => {
  for (const k of [3, 4, 10, 24]) expect(() => start(1, k)).toThrow();
  for (const node of [0, 1, 2, 4]) {
    const s = start(5, 2);
    s.node = node;
    s.deck = s.deck.filter((x) => x !== 0 && x !== 12).concat(0, 12);
    act(s, "deal");
    const offers = s.offers.map((h) => h.k);
    expect(new Set(offers).size).toBe(3);
    expect(new Set(s.offers.map((h) => h.q)).size).toBe(1);
    expect(offers.every((k) => poolFor(node).includes(k))).toBe(true);
    if (node === 0) expect(offers.sort()).toEqual([0, 1, 2]);
    if (node === 1 || node === 2) expect(offers[0]).toBe(node + 2);
    const copy = restore(JSON.stringify(s));
    expect(act(copy, "pick", 1)).toBe(true);
    expect(introduction(copy)).toBeUndefined();
    expect(act(copy, "pick", 0)).toBe(false);
  }
});
test("shards and pity respect the unlocked pool", () => {
  for (const node of [0, 1, 2])
    for (const mode of ["redeem", "pity"]) {
      const s = start(22, 1);
      s.node = node;
      if (mode === "redeem") {
        s.shards = 3;
        act(s, "redeem");
        expect(s.shards).toBe(0);
      } else {
        s.fails = 3;
        s.deck = s.deck
          .filter((x) => ![9, 10, 11].includes(x))
          .concat(9, 10, 11);
        act(s, "deal");
        act(s, "draw");
        expect(s.offers[0].chaos).toBeUndefined();
      }
      expect(s.offers.length).toBe(1);
      expect(s.offers[0].k).toBeLessThan(3 + node);
      if (node) expect(s.offers[0].k).toBe(2 + node);
    }
});
for (let k = 10; k <= 24; k++)
  test(
    "career " + k + " preserves all four qualities and casts in combat",
    () => {
      for (let q = 0; q < 4; q++) {
        const s = start(33, 0),
          h = s.party[0];
        Object.assign(h, {
          k: role(k),
          q,
          t: 5,
          extra: q === 3 ? [3] : [],
          xp: 179,
          birth: [3, 12],
          mark: 2,
          locked: true,
          favorite: true,
        });
        expect(careers(h.k)).toContain(k);
        expect(act(s, "promote", 1, k)).toBe(false);
        s.party.push({
          ...h,
          id: ++s.serial,
          q: 0,
          t: 0,
          extra: [],
          xp: 10,
          locked: false,
          favorite: false,
        });
        act(s, "gear", 1, 0);
        s.gear[1] = 2;
        expect(inherit(s, 1, [2], 0, true, s.rev)).toBe(true);
        expect(h.xp).toBe(200);
        expect(s.gear[1]).toBe(0);
        expect(act(s, "branch", 1, 1)).toBe(false);
        expect(act(s, "promote", 1, k === 24 ? 10 : k + 1)).toBe(false);
        const before = structuredClone(s);
        expect(act(s, "promote", 1, k)).toBe(true);
        expect(s).toEqual({
          ...before,
          party: [{ ...before.party[0], k }],
          rev: before.rev + 1,
          note: s.note,
        });
        expect(inherit(s, 1, [2], 0, true, s.rev)).toBe(false);
        expect(act(s, "promote", 1, k)).toBe(false);
        for (const xp of [180, 380, 520]) {
          if (xp > 180) {
            expect(act(s, "branch", 1, 1)).toBe(false);
            delete h.practice;
            h.xp = xp - 1;
            expect(act(s, "branch", 1, 1)).toBe(false);
            h.xp = xp;
          }
          expect(act(s, "branch", 1, 1)).toBe(true);
        }
        expect(act(s, "branch", 1, 2)).toBe(false);
        expect(restore(JSON.stringify(s))).toEqual(s);
        s.node = 4;
        act(s, "go");
        const b = battle(s);
        while (!b.end) tick(b);
        expect(
          b.units.find((u) => u.id === 1 && u.k === k)?.casts,
        ).toBeGreaterThan(0);
      }
    },
  );
test("v1 keeps legacy low-level classes, paid upgrades and equipment through repeated restore", () => {
  const old = JSON.parse(eight);
  delete old.careerVersion;
  Object.assign(old.party[0], { xp: 520, path: [1, 2, 1] });
  old.party[1].xp = 0;
  old.party[1].path = [];
  const s = restore(JSON.stringify(old));
  expect(s.party).toEqual(
    old.party.map((h: { extra: number[]; q: number }) => ({
      ...h,
      extra: h.extra.slice(0, h.q === 3 ? 1 : 0),
    })),
  );
  expect(s.gear).toEqual(old.gear);
  expect(act(s, "promote", s.party[1].id, 18)).toBe(false);
  expect(act(s, "promote", s.party[0].id, 23)).toBe(true);
  expect(s.party[0].path).toEqual([1, 2, 1]);
  expect(act(s, "branch", s.party[0].id, 2)).toBe(false);
  expect(restore(JSON.stringify(s))).toEqual(s);
  expect(() => restore(JSON.stringify({ ...s, careerVersion: 2 }))).toThrow();
});
