import { expect, test } from "vitest";
import { act, start, restore } from "../src/core/run";
import { battle, tick } from "../src/core/battle";
import { place, validField } from "../src/core/field";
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
    { x: 51, y: 330 },
    { x: 233, y: 330 },
    { x: 112, y: 551 },
    { x: 149, y: 127 },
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
    expect(validField(s.field)).toBe(true);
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
    u.target = -5;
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
