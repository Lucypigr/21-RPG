import { test, expect } from "vitest";
import { start, act, restore, minimum, type Run } from "../src/core/run";
import { battle, tick, finish } from "../src/core/battle";
import {
  nodes,
  emptyWallet,
  buy,
  balance,
  wallet,
  begin,
  payout,
  claim,
} from "../src/core/eternal";
import {
  choices,
  service,
  originalService,
  ready,
  enemies,
} from "../src/core/voyage";
import { matches, powers, modes } from "../src/core/atlas";
const all = Array.from({ length: 18 }, (_, i) => i + 30);
function game(n = 20, skills = all, seed = 1) {
  const s = start(seed, 0, true);
  s.node = n;
  s.gold = 100;
  s.voyage!.history = Array(n - 5).fill(0);
  s.trace = begin("map", skills, true);
  return s;
}
const reload = (s: Run) => restore(JSON.stringify(s));
const play = (s: Run, a: string, x?: number, y?: number) =>
  expect(act(s, a, x, y), a).toBe(true);
function field(n = 20, side = 1, ids: number[] = [], seed = 1) {
  const s = game(n, all, seed);
  s.trace!.atlas.powers = ids;
  s.trace!.atlas.doubled = ids.length === 2;
  play(s, "road", side);
  play(s, "pass");
  return s;
}
function win(s: Run, fall = false) {
  play(s, "go");
  const b = battle(s);
  b.time = 1;
  b.end = "win";
  b.fallen = fall;
  expect(finish(s, b)).toBe(true);
  expect(finish(s, b)).toBe(false);
  return b;
}
test("48 marks, all 18 edges and purchases survive a new run", () => {
  const w = emptyWallet();
  w.earned = 1170;
  expect(nodes).toHaveLength(48);
  for (const [j, i] of all.entries()) {
    const cost = [20, 50, 60, 100, 100][j % 5];
    const parent = [
      -1, 30, 30, 31, 32, -1, 35, 35, 36, 37, -1, 40, 40, 41, 42, -1, 45, 46,
    ][j];
    expect(nodes[i][3]).toBe(parent);
    if (parent >= 0) expect(buy({ ...w, owned: [] }, i)).toBe(false);
    const prev = balance(w);
    expect(buy(w, i)).toBe(true);
    expect(buy(w, i)).toBe(false);
    expect(prev - balance(w)).toBe(j < 15 ? cost : [20, 60, 100][j - 15]);
  }
  expect(balance(w)).toBe(0);
  expect(begin("new", wallet(JSON.stringify(w)).owned, true).skills).toEqual(
    all,
  );
  const old = game(5, []);
  Reflect.deleteProperty(old.trace!, "atlas");
  expect(reload(old).trace!.atlas).toEqual(begin("", [], false).atlas);
});
test("third realm alone triggers, every draft stored, two different picks never repeated", () => {
  for (const n of [5, 8, 11, 14, 17, 18, 25, 32]) {
    const s = field(n, 0);
    win(s);
    expect(reload(s).trace!.atlas.offers.length).toBe(n === 18 ? 4 : 0);
  }
  const basic = field(18, 0);
  basic.trace!.skills = [30];
  win(basic);
  play(basic, "next");
  expect(basic.trace!.atlas.offers.length).toBe(3);
  expect(act(basic, "again")).toBe(false);
  play(basic, "boon", basic.trace!.atlas.offers[0]);
  expect(basic.trace!.atlas.offers).toEqual([]);
  for (let seed = 1; seed <= 50; seed++) {
    let s = field(18, 0, [], seed);
    win(s);
    play(s, "next");
    const batch = s.trace!.atlas.offers;
    expect(batch.some((i) => matches(s, i))).toBe(true);
    expect(act(s, "road", 1)).toBe(false);
    play(s, "again");
    s = reload(s);
    const next = s.trace!.atlas.offers;
    expect(next).not.toEqual(batch);
    expect(next.some((i) => matches(s, i))).toBe(true);
    expect(act(s, "again")).toBe(false);
    play(s, "boon", next[0]);
    s = reload(s);
    expect(act(s, "boon", next[0])).toBe(false);
    if (seed % 2) play(s, "boon", next[1]);
    else play(s, "enough");
    expect(reload(s).trace!.atlas.powers).toEqual(
      next.slice(0, seed % 2 ? 2 : 1),
    );
    expect(act(s, "boon", next[2])).toBe(false);
  }
});
test("service weights preserve original and unlocked services with stable seed", () => {
  for (const [node, expected] of [
    [8, ["神秘商人", "旅行商人", "交換商人", "星夜秘店"]],
    [6, ["奇遇", "封印寶藏", "寶箱怪"]],
  ] as const) {
    const counts: Record<string, number> = {};
    for (let seed = 1; seed <= 2000; seed++) {
      const s = game(node, all, seed),
        t = service(s, 0);
      counts[t] = (counts[t] || 0) + 1;
      const legacy = game(node, [], seed);
      expect(service(legacy, 0)).toBe(originalService(s, 0));
    }
    console.log(counts);
    expect(Object.keys(counts).sort()).toEqual([...expected].sort());
    expected.forEach((v, i) =>
      expect(
        Math.abs(counts[v] / 2000 - (i ? 1 : 2) / (expected.length + 1)),
      ).toBeLessThan(0.04),
    );
  }
});
function shop(type: string, n = 8) {
  for (let seed = 1; seed < 1000; seed++) {
    const s = game(n, all, seed);
    if (service(s, 0) === type) {
      play(s, "road", 0);
      return s;
    }
  }
  throw Error(type);
}
test("trade removes real gear, merchants and sealed chests have one transaction", () => {
  for (const type of [
    "旅行商人",
    "交換商人",
    "星夜秘店",
    "封印寶藏",
    "寶箱怪",
  ]) {
    const s = shop(type, ["封印寶藏", "寶箱怪"].includes(type) ? 6 : 8);
    const opt = choices(s);
    expect(opt.length).toBeGreaterThan(0);
    for (const [i, c] of opt.entries()) {
      const t = reload(s);
      play(t, "take", i);
      expect(act(reload(t), "take", i)).toBe(false);
      expect(t.gold).toBe(100 - c.price);
      if (type === "交換商人") {
        expect(t.gear[0]).toBe(-1);
        expect(t.gear.filter((v) => v >= 0)).toHaveLength(1);
      }
      if (c.reward >= 300) expect(t.voyage!.edits).toHaveLength(1);
      if (c.reward === 105 || c.reward === 106)
        expect(t.trace!.atlas.relics).toContain(c.reward - 105);
      if ([103, 104].includes(c.reward)) {
        expect(act(t, "risk", 0)).toBe(false);
        if (c.reward === 104) expect(enemies(t).slice(-1)[0]).toBe(13);
        win(t);
        expect(reload(t).trace!.atlas.mode).toBe(0);
        if (c.reward === 104) expect(t.trace!.atlas.relics).toContain(2);
        else expect(t.shards).toBe(s.shards + 2);
      }
    }
    play(s, "pass");
    expect(s.gold).toBe(100);
  }
});
test("risk alternatives: no extra station, no recruiting between waves, one reward", () => {
  for (const mode of [1, 2, 3, 4]) {
    const s = field(mode === 4 ? 25 : 20, mode === 4 ? 0 : 1);
    expect(modes(s)).toContain(mode);
    const base = battle(s);
    play(s, "risk", mode);
    const node = s.node;
    play(s, "go");
    const b = battle(reload(s)),
      foes = b.units.filter((a) => a.id < 0);
    if (mode === 1) expect(foes[0].max).toBeGreaterThan(base.units[1].max);
    if (mode === 3) {
      b.time = 99;
      tick(b);
      expect(b.history.some((e) => e.reason === "毒霧")).toBe(true);
    }
    foes.forEach((u) => (u.hp = 0));
    tick(b);
    if (mode === 2 || mode === 4) {
      expect(b.end).toBe("");
      expect(foes.filter((u) => u.hp)).toHaveLength(
        mode === 4 ? 1 : foes.length,
      );
      expect(act(s, "deal")).toBe(false);
      expect(act(s, "feed", 1, 2)).toBe(false);
      foes.forEach((u) => (u.hp = 0));
      tick(b);
    }
    expect(finish(s, b)).toBe(true);
    expect(s.node).toBe(node + 1);
    expect(s.trace!.round).toBe(1);
    if (mode === 4) expect(s.trace!.atlas.relics).toContain(3);
  }
});
test("night resurrects once and only a real win counts, defeat claims once", () => {
  const s = field();
  s.trace!.atlas.hard = true;
  play(s, "go");
  const b = battle(s),
    f = b.units[1];
  f.hp = 1;
  f.burn = 50;
  f.burner = 1;
  b.time = 19;
  tick(b);
  expect(b.night).toBe(0);
  expect(f.hp).toBeGreaterThan(1);
  b.units[0].hp = 0;
  tick(b);
  expect(finish(s, b)).toBe(true);
  expect(s.trace!.progress).toBe(0);
  const w = { ...emptyWallet(), active: "map", seed: s.seed };
  expect(claim(w, s)).toBe(true);
  expect(claim(w, reload(s))).toBe(false);
  const t = field();
  t.trace!.atlas.hard = true;
  win(t);
  const normal = field();
  win(normal);
  expect(t.trace!.progress - normal.trace!.progress).toBe(1);
});
test("5/10/15 points replace each other, worked and gleam capped at 20%", () => {
  for (let i = 0; i <= 3; i++) {
    const e = begin("test", all.slice(0, 15 + i), true);
    e.progress = 90;
    expect(payout(e)).toEqual([50, 30, 5 * i, 80 + 5 * i]);
    e.atlas.gleam = true;
    expect(payout(e)[2]).toBe(5 * i + 5);
    e.worked = 1;
    e.died = true;
    expect(payout(e)).toEqual([50, 0, 20, 70]);
  }
});
test("all 22 powers: first kill uses finite range, shield only on first true ally death (0,1)", () => {
  expect(powers).toHaveLength(22);
  const s = field(20, 1, [0, 1]);
  const b = battle(s);
  const [u, x, y, z] = b.units;
  const friend = { ...u, id: 2, hp: 1, burn: 2, burner: x.id };
  b.units.push(friend);
  b.time = 19;
  Object.assign(x, { hp: 1, burn: 2, burner: u.id });
  y.x = x.x;
  y.y = x.y;
  z.y = x.y + 220;
  tick(b);
  expect(y.taken).toBe(180);
  expect(z.taken).toBe(0);
  expect(b.chain).toBe(false);
  expect(u.shield).toBe(95);
  expect(b.fallen).toBe(true);
  expect(b.history.filter((e) => e.label === "最後援手")).toHaveLength(1);
});
test("elite draft, full armory and bounty (2,14,18)", () => {
  let s = field(20, 1, [2, 18]);
  win(s);
  play(s, "next");
  s = reload(s);
  expect(s.gold).toBe(125);
  const [a, b] = s.trace!.atlas.loot;
  expect(a).not.toBe(b);
  expect(act(s, "road", 1)).toBe(false);
  play(s, "loot", b);
  expect(s.gear[b]).toBe(0);
  expect(s.gear[a]).toBe(-1);
  expect(act(reload(s), "loot", a)).toBe(false);
  s = field(20, 1, [14, 18]);
  s.gear.fill(0);
  win(s, true);
  expect(s.shards).toBe(3);
  expect(s.gold).toBe(117);
});
test("class-linked powers (3–7), gear openings (12,13), elite exposure (21)", () => {
  for (let i = 0; i < 5; i++) {
    const s = field(20, 1, [i + 3, 21]);
    s.party[0].k = i;
    s.field[0].x = 80;
    const [h, f] = battle(s).units;
    expect(f.exposed).toBe(120);
    if (i === 0) expect(h.opening).toBe(true);
    if (i === 1) expect(f.slow).toBe(60);
    if (i === 2) expect(h.haste).toBe(160);
    if (i === 3) expect(h.shield).toBe(70);
    if (i === 4) {
      s.party.push({ ...s.party[0], id: 2, hurt: true });
      win(s);
      expect(s.party[1].hurt).toBe(false);
    }
  }
  const t = field(20, 1, [12, 13]);
  expect(battle(t).units[0].opening).toBe(true);
  t.gear.fill(1, 0, 3);
  expect(battle(t).units[0].shield).toBe(90);
});
test("four card and heart contract, bust refund once, heal on 17 (8–11)", () => {
  const s = field(20, 0, [8, 11]);
  const top = (cards: number[]) => {
    s.deck = s.deck.filter((c) => !cards.includes(c)).concat(cards.reverse());
  };
  top([14, 15, 5, 8]);
  play(s, "deal");
  play(s, "draw");
  play(s, "draw");
  play(s, "stand");
  expect(s.offers[0].xp).toBe(35);
  expect(s.offers[0].borrow).toBe(true);
  play(s, "pick", 0);
  expect(battle(reload(s)).units[1].shield).toBe(35);
  s.trace!.atlas.powers = [9, 10];
  s.party[0].hurt = true;
  top([9, 6]);
  play(s, "deal");
  play(s, "stand");
  expect(s.party[0].hurt).toBe(false);
  for (const [i, c] of [
    [0, [10, 19, 12]],
    [1, [11, 32, 22]],
  ] as const) {
    const before = s.gold - minimum(s);
    top([...c]);
    play(s, "deal");
    play(s, "draw");
    expect(reload(s).gold).toBe(before + (i ? 0 : 1));
  }
});
test("pass, forge, camp, boss credit and relief calculated once (15–17,19,20)", () => {
  const s = field(21, 0, [15, 16]);
  expect(s.gold).toBe(102);
  const t = game(21);
  t.trace!.atlas.powers = [16];
  t.embers = 0;
  play(t, "road", 0);
  play(t, "forge", 0, t.deck[0]);
  expect(reload(t).embers).toBe(1);
  const a = game(25);
  a.trace!.atlas.powers = [17, 19];
  a.trace!.atlas.doubled = true;
  play(a, "road", 0);
  play(a, "take", 1);
  expect(a.party[0].xp).toBe(18);
  win(a);
  expect(reload(a).trace!.atlas.gleam).toBe(true);
  const poor = field(20, 0, [20]);
  poor.gold = 2;
  win(poor);
  expect(poor.gold).toBe(18);
});
