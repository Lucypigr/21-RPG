import { expect, test } from "vitest";
import { act, start, restore } from "../src/core/run";
import { attackRange, battle, tick } from "../src/core/battle";
import {
  enemyPoint,
  openingDistance,
  place,
  validField,
} from "../src/core/field";
function group(k = 0) {
  const s = start(13, 0);
  s.party[0].k = k;
  s.slots = [1, 0, 0, -1, 0, 0, 0, -1];
  for (let id = 2; id <= 7; id++) {
    s.party.push({ ...s.party[0], id, k: 0 });
    s.serial = id;
    if (id <= 6) s.slots[s.slots.indexOf(0)] = id;
  }
  return s;
}
test("formation migration preserves active and reserve IDs, limits and deck", () => {
  const s = group();
  const legacy = JSON.stringify({ ...s, field: undefined });
  const a = restore(legacy);
  expect(a).toEqual(s);
  expect(place(a, 7, { x: 120, y: 130 })).toBe(false);
  expect(act(a, "move", 7, 0)).toBe(true);
  expect(a.slots[0]).toBe(7);
  expect(a.slots.includes(1)).toBe(false);
  expect(act(a, "bench", 7)).toBe(true);
  expect(place(a, 1, { x: 187, y: 330 })).toBe(true);
  expect(restore(JSON.stringify(a))).toEqual(a);
  expect(a.deck).toEqual(s.deck);
});
test("collision, bounds, corrupted state and in-fight edits", () => {
  const s = group();
  const before = JSON.stringify(s);
  for (const p of [
    { x: 39, y: 330 },
    { x: 257, y: 330 },
    { x: 112, y: 551 },
    { x: 149, y: 109 },
    s.field[1],
    { x: 189.5, y: 331 },
  ]) {
    expect(place(s, 1, p)).toBe(false);
    expect(JSON.stringify(s)).toBe(before);
  }
  const bad = JSON.parse(before);
  bad.field[0] = bad.field[1];
  expect(() => restore(JSON.stringify(bad))).toThrow();
  expect(act(s, "go")).toBe(true);
  expect(place(s, 1, { x: 180, y: 326 })).toBe(false);
  expect(act(s, "arrange")).toBe(false);
});
test("vacant hints do not block chosen coordinates; auto-arrange is reversible", () => {
  const s = start(77, 0);
  const first = s.field[0];
  for (const p of [
    { x: 74, y: 352 },
    { x: 112, y: 129 },
    { x: 232, y: 550 },
    { x: 153, y: 267 },
  ]) {
    expect(place(s, 1, p)).toBe(true);
    expect(s.field[0]).toEqual(p);
    expect(validField(s.field, s.slots)).toBe(true);
  }
  expect(act(s, "arrange")).toBe(true);
  expect(s.field[0]).toEqual(first);
});
test("closer starts change first contact for melee and ranged", () => {
  function strike(k: number, x: number) {
    const s = start(5, k);
    expect(place(s, 1, { x, y: 336 })).toBe(true);
    const b = battle(s);
    expect(b.units[0].front).toBe(x >= 148);
    while (!b.end && !b.units[0].dealt) tick(b);
    expect(b.units[0].dealt).toBeGreaterThan(0);
    return b.time;
  }
  for (const k of [0, 1]) expect(strike(k, 225)).toBeLessThan(strike(k, 52));
});
test("healer and protector prefer the closer of two equally wounded allies", () => {
  function target(k: number, swap: boolean) {
    const s = group(k);
    if (swap) act(s, "move", 2, 2);
    const b = battle(s),
      u = b.units[0];
    u.special = true;
    u.wind = 1;
    const foe = b.units.find((v) => v.id < 0)!;
    foe.x = u.x + 75;
    foe.y = u.y;
    u.target = foe.id;
    const pair = b.units.filter((v) => v.id === 2 || v.id === 3);
    for (const v of pair) v.hp = Math.floor(v.max / 2);
    tick(b);
    return pair.find((v) => (k === 18 ? v.protect === u.id : v.hp > v.max / 2))
      ?.id;
  }
  for (const k of [4, 18]) {
    expect(target(k, false)).toBe(2);
    expect(target(k, true)).toBe(3);
  }
});

test("empty and locked hints neither reserve space nor displace an existing hero at join", () => {
  const s = start(18, 0);
  const occupied = { ...s.field[1] };
  expect(place(s, 1, occupied)).toBe(true);
  expect(s.field[1]).toEqual(s.field[0]);
  const r = restore(JSON.stringify(s));
  r.shards = 30;
  for (let j = 0; j < 5; j++) {
    expect(act(r, "redeem")).toBe(true);
    expect(act(r, "pick", 0)).toBe(true);
    expect(validField(r.field, r.slots)).toBe(true);
    expect(r.field[0]).toEqual(occupied);
  }
  expect(r.slots.filter((v) => v > 0)).toHaveLength(6);
  const t = start(2, 0);
  expect(place(t, 1, t.field[3])).toBe(true);
  expect(restore(JSON.stringify(t)).field[0]).toEqual(t.field[3]);
});
test("eight arbitrary anchors survive reload, swap and the first simulation frame", () => {
  for (const count of [1, 3, 6, 8]) {
    const s = group();
    s.party.push({ ...s.party[0], id: 8 });
    s.serial = 8;
    s.slots = Array.from({ length: 8 }, (_, i) => (i < count ? i + 1 : 0));
    const free = [
      [42, 111],
      [61, 115],
      [195, 128],
      [255, 206],
      [47, 273],
      [131, 295],
      [243, 388],
      [52, 550],
    ];
    s.field = free.map(([x, y]) => ({ x, y }));
    expect(place(s, 1, { x: 46, y: 115 })).toBe(count === 1);
    expect(place(s, 1, { x: 45, y: 115 })).toBe(true);
    if (count > 1) expect(act(s, "move", 1, count - 1)).toBe(true);
    const r = restore(JSON.stringify(s));
    expect(act(r, "go")).toBe(true);
    const b = battle(r);
    for (const [i, id] of r.slots.entries())
      if (id > 0) {
        const u = b.units.find((u) => u.id === id)!;
        expect(u.x).toBe(r.field[i].x * 1.5 - 20);
        expect(u.y).toBe(r.field[i].y);
      }
    while (!b.end) tick(b);
    expect(b.time).toBeLessThanOrEqual(1800);
  }
});
test("projected attack boundary equals actual readiness across classes and depth", () => {
  for (const k of [0, 1, 2, 3, 4, 10, 16, 22, 23, 24]) {
    let hits = 0,
      misses = 0;
    for (const y of [110, 215, 370, 550])
      for (let x = 40; x <= 256; x += 3) {
        const s = start(4, 0);
        s.party[0].k = k;
        s.node = 4;
        s.guarded = true;
        expect(place(s, 1, { x, y })).toBe(true);
        const b = battle(s),
          u = b.units[0];
        u.wait = 1;
        const foe = enemyPoint(k % 5 === 0 || k % 5 === 3 ? 3 : 0, 6);
        b.units = b.units.slice(0, 2);
        b.units[1].x = foe.x * 1.5 - 20;
        b.units[1].y = foe.y;
        const ready = openingDistance({ x, y }, foe) <= attackRange(k);
        tick(b);
        expect(u.wind > 0).toBe(ready);
        expect(u.moving).toBe(!ready);
        if (ready) hits++;
        else misses++;
      }
    expect(hits).toBeGreaterThan(0);
    expect(misses).toBeGreaterThan(0);
  }
});
