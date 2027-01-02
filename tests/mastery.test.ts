import { expect, test } from "vitest";
import { start, restore, act } from "../src/core/run";
import { battle, tick, type Fight } from "../src/core/battle";
import { forms } from "../src/core/mastery";
type Unit = Fight["units"][number];
function scene(id: number) {
  const k = forms.find((f) => f[0] === id)![1],
    s = start(41, 0, true);
  s.node = 4;
  Object.assign(s.party[0], { k, xp: 850, path: [1, 1, 1], mastery: id });
  const b = battle(s);
  const [u, v, w, z] = b.units;
  for (const a of b.units) {
    a.wait = 999;
    a.count = 1;
    a.x = 150;
    a.y = 210;
    a.crit = 0;
    a.hp = a.max = 4000;
  }
  return { b, u, v, w, z };
}
function strike(b: Fight, u: Unit, v: Unit, special = false) {
  u.wind = 1;
  u.special = special;
  u.target = v.id;
  if (special) u.casts++;
  tick(b);
}
test("two cleaves only after a cast, three armor awards per battle", () => {
  const { b, u, v, w } = scene(100);
  strike(b, u, v, true);
  for (let i = 0; i < 4; i++) strike(b, v, u);
  expect(w.taken).toBe(2 * Math.round(u.atk * 0.6));
  const a = scene(101);
  for (let i = 0; i < 13; i++) strike(a.b, a.v, a.u);
  expect(a.b.history.filter((e) => e.reason === "重裝")).toHaveLength(3);
});
import { begin } from "../src/core/eternal";
import { level } from "../src/core/build";
function advance(b: Fight, n: number) {
  while (n-- > 0) tick(b);
}
function ally(b: Fight, u: Unit, id = 2) {
  const a = {
    ...structuredClone(u),
    id,
    k: 0,
    m: 0,
    r: 0,
    shield: 0,
    block: 0,
    path: [],
    hp: 3000,
  };
  b.units.push(a);
  return a;
}
const events = (b: Fight, key: string) =>
  b.history.filter((e) => e.reason === key);
test("old cap, thresholds and irreversible choices for every rarity", () => {
  expect([520, 679, 680, 849, 850].map(level)).toEqual([8, 8, 9, 9, 10]);
  for (const [id, k] of forms)
    for (let q = 0; q < 4; q++) {
      const s = start(1, 0, true),
        h = s.party[0];
      Object.assign(h, { k: k % 5, q, xp: 520, t: 3 });
      expect(act(s, "promote", 1, k)).toBe(true);
      for (let j = 0; j < 3; j++) {
        h.practice = false;
        expect(act(s, "branch", 1, 1)).toBe(true);
      }
      const old = restore(JSON.stringify(s)),
        a = old.party[0];
      expect(act(old, "master", 1, id)).toBe(false);
      a.xp = 850;
      const before = structuredClone(a);
      expect(act(old, "master", 1, id >= 106 ? 100 : 106)).toBe(false);
      expect(act(old, "master", 1, id)).toBe(true);
      expect(act(old, "master", 1, id ^ 1)).toBe(false);
      expect(restore(JSON.stringify(old)).party[0]).toEqual({
        ...before,
        mastery: id,
      });
    }
});
test("respec clears only linked specialization and escort, preserving investment", () => {
  const s = start(3, 0);
  s.trace = begin("hero", [15, 16, 17], true);
  const h = s.party[0];
  Object.assign(h, { k: 18, path: [1, 1, 1], xp: 850, mastery: 120 });
  s.party.push({ ...h, id: 2, k: 1, path: [], mastery: undefined });
  s.slots[1] = s.serial = 2;
  expect(act(s, "escort", 1, 2)).toBe(true);
  expect(h.escort).toBe(2);
  expect(act(s, "respec", 1, 13)).toBe(true);
  expect(h.escort).toBeUndefined();
  expect(act(s, "master", 1, 118)).toBe(true);
  expect(h.xp).toBe(850);
});
test("moon heals by effective damage only and vortex excludes distant units", () => {
  const { u, b, v } = scene(102);
  u.hp = 1700;
  strike(b, u, v, true);
  expect(events(b, "吸血")[0].value).toBe(-Math.round(u.dealt * 0.15));
  const a = scene(103);
  a.w.x += 250;
  for (let i = 0; i < 3; i++) strike(a.b, a.u, a.v, true);
  expect(
    events(a.b, "旋風斬")
      .map((e) => e.to)
      .sort(),
  ).toEqual([a.v.id, a.z.id].sort());
});
test("execute procs once on kill and bleed has four separate ticks", () => {
  const { b, u, v, w } = scene(104);
  v.hp = 1;
  strike(b, u, v);
  u.wait = 1;
  tick(b);
  expect(u.special).toBe(true);
  w.hp = 1;
  strike(b, u, w);
  expect(events(b, "處決")).toHaveLength(1);
  const a = scene(105);
  a.u.hp = 500;
  strike(a.b, a.u, a.v, true);
  a.u.wait = 999;
  advance(a.b, 82);
  expect(
    events(a.b, "血刃")
      .filter((e) => e.value)
      .map((e) => e.tick),
  ).toEqual([21, 41, 61, 81]);
  expect(events(a.b, "流血")).toHaveLength(0);
});
test("ice requires slow, respects cooldown and boss status", () => {
  const { b, u, v, w } = scene(106);
  strike(b, u, w);
  expect(w.frozen).toBe(0);
  v.k = 9;
  v.slow = w.slow = 30;
  strike(b, u, v, true);
  expect(v.frozen).toBe(0);
  expect(w.frozen).toBe(22);
  strike(b, u, w);
  expect(w.frozen).toBe(22);
  const a = scene(107);
  a.w.slow = 30;
  strike(a.b, a.u, a.w);
  expect(events(a.b, "碎冰")).toHaveLength(1);
});
test("lightning fourth strike repeats on lone enemy; storm changes opening only", () => {
  const { b, u, v, w, z } = scene(108);
  w.hp = z.hp = 0;
  strike(b, u, v, true);
  expect(b.history.filter((e) => e.value > 0)).toHaveLength(4);
  const a = scene(109);
  strike(a.b, a.u, a.v, true);
  strike(a.b, a.u, a.v, true);
  expect(events(a.b, "雷暴")).toHaveLength(3);
});
test("one temporary skeleton, natural spirit expiry targets injured ally", () => {
  const { b, u, v, w } = scene(110);
  v.hp = 1;
  strike(b, u, v);
  u.wait = 999;
  advance(b, 121);
  expect(events(b, "骷髏")).toHaveLength(6);
  w.hp = 1;
  strike(b, u, w);
  expect(u.skeleton).toBe(0);
  const a = scene(111);
  const f = ally(a.b, a.u);
  strike(a.b, a.u, a.v, true);
  a.u.wait = 999;
  f.shield = 0;
  advance(a.b, 120);
  expect(f.shield).toBe(Math.round(a.u.atk * 1.2));
});
test("poison does not propagate twice and hunt refreshes one timer", () => {
  const { b, u, v, w, z } = scene(112);
  v.hp = 1;
  strike(b, u, v, true);
  expect(w.spread && z.spread).toBe(true);
  w.hp = 1;
  strike(b, u, w);
  expect(events(b, "毒擴散")).toHaveLength(2);
  const a = scene(113);
  a.v.spec = 12;
  strike(a.b, a.u, a.v, true);
  strike(a.b, a.u, a.v, true);
  a.u.wait = 999;
  advance(a.b, 105);
  expect(events(a.b, "獵印").filter((e) => e.value)).toHaveLength(5);
});
test("sniper locks weakest reachable, rend persists for 120 ticks", () => {
  const { b, u, w, z } = scene(114);
  w.hp = 700;
  w.x += 200;
  z.hp = 1;
  z.x += 511;
  u.wait = 1;
  tick(b);
  expect(u.target).toBe(w.id);
  const a = scene(115);
  strike(a.b, a.u, a.v, true);
  expect(a.v.rend).toBe(121);
});
test("extra projectile cannot proc gear and fire does not double tick", () => {
  const { b, u, v, w, z } = scene(116);
  u.gear = [3];
  strike(b, u, v);
  expect(w.burn + z.burn).toBe(0);
  expect(w.taken + z.taken).toBe(Math.round(0.5 * u.atk));
  const a = scene(117);
  strike(a.b, a.u, a.v, true);
  a.u.wait = 999;
  advance(a.b, 83);
  expect(events(a.b, "火箭").filter((e) => e.value)).toHaveLength(12);
  expect(events(a.b, "燃燒")).toHaveLength(0);
});
test("iron wall once and three banner shields", () => {
  const { b, u, v } = scene(118);
  u.hp = 1201;
  strike(b, v, u);
  expect(u.wall).toBe(61);
  strike(b, v, u);
  expect(u.wall).toBe(61);
  const a = scene(119);
  for (let i = 2; i <= 5; i++) ally(a.b, a.u, i);
  strike(a.b, a.u, a.v, true);
  expect(events(a.b, "戰旗")).toHaveLength(3);
});
test("escort time and count; one lethal save per target", () => {
  const { b, u, v } = scene(120);
  const f = ally(b, u);
  u.escort = f.id;
  strike(b, v, f);
  strike(b, v, f);
  expect(u.interceptions).toBe(1);
  for (let i = 0; i < 2; i++) {
    advance(b, 100);
    strike(b, v, f);
  }
  expect(u.interceptions).toBe(2);
  const a = scene(121),
    c = ally(a.b, a.u);
  c.hp = 1;
  strike(a.b, a.v, c);
  expect(c.hp).toBe(1);
  strike(a.b, a.v, c);
  expect(c.hp).toBe(0);
});
test("reflection is throttled; ignite consumes only prior fire", () => {
  const { b, u, v } = scene(122);
  v.k = 5;
  strike(b, v, u);
  strike(b, v, u);
  expect(events(b, "荊棘")).toHaveLength(1);
  const a = scene(123);
  a.v.burn = 20;
  strike(a.b, a.u, a.v, true);
  expect(events(a.b, "引爆")).toHaveLength(1);
  expect(a.v.burn).toBeGreaterThan(0);
});
test("overheal cap and specific immunity", () => {
  const { b, u, v } = scene(124);
  u.hp = u.max = 100;
  strike(b, u, v, true);
  expect(u.shield).toBe(15);
  const a = scene(125);
  a.u.poison = 30;
  strike(a.b, a.u, a.v, true);
  a.v.spec = 4;
  strike(a.b, a.v, a.u, true);
  expect(a.u.poison).toBe(0);
  expect(a.u.immunities.slow).toBe(0);
});
test("prayer consumed once and blessing halves next wait only", () => {
  const { b, u, v } = scene(126);
  const f = ally(b, u);
  strike(b, u, v, true);
  expect(f.fury).toBe(true);
  strike(b, f, v);
  expect(f.fury).toBe(false);
  const a = scene(127),
    c = ally(a.b, a.u);
  strike(a.b, a.u, a.v, true);
  strike(a.b, c, a.v);
  const fast = c.wait;
  strike(a.b, c, a.v);
  expect(fast).toBe(Math.ceil(c.wait / 2));
});
test("revive expires bonus alone; rescue limited to two different targets", () => {
  const { b, u, v } = scene(128);
  const f = ally(b, u);
  f.hp = 0;
  f.shield = 15;
  strike(b, u, v, true);
  expect(f.shield).toBe(1015);
  advance(b, 100);
  expect(f.shield).toBe(15);
  const a = scene(129);
  for (let i = 2; i <= 4; i++) {
    const c = ally(a.b, a.u, i);
    c.hp = 801;
    strike(a.b, a.v, c);
  }
  expect(a.u.cures).toBe(2);
});
test("ice refresh preserves the extra boss second; counter damage cannot spawn another counter", () => {
  const { b, u, v } = scene(106);
  v.k = 9;
  v.slow = 10;
  strike(b, u, v, true);
  expect(v.slow).toBe(79);
  expect(v.frozen).toBe(0);
  const a = scene(122);
  a.v.k = 5;
  a.v.gear = [4];
  strike(a.b, a.v, a.u);
  expect(a.b.history.filter((e) => e.reason === "反擊")).toHaveLength(0);
});
test("a promoted hero cannot use a forged specialization or skip a practice win", () => {
  const s = start(1, 0);
  Object.assign(s.party[0], { k: 15, xp: 850, path: [1, 1], practice: true });
  expect(act(s, "branch", 1, 1)).toBe(false);
  expect(act(s, "master", 1, 103)).toBe(false);
  Object.assign(s.party[0], { path: [1, 1, 1], practice: false, mastery: 101 });
  expect(() => restore(JSON.stringify(s))).toThrow();
});
test("fire archer and flame knight interact, consuming the old timed damage", () => {
  const { b, u, v } = scene(117);
  const f = ally(b, u);
  f.k = 23;
  f.m = 123;
  strike(b, u, v, true);
  strike(b, f, v, true);
  expect(events(b, "引爆")).toHaveLength(3);
  expect(v.wounds).toHaveLength(0);
  expect(v.burner).toBe(f.id);
});
