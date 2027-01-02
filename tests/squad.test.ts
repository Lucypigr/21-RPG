import { expect, test } from "vitest";
import { start, restore, act, level, type Run } from "../src/core/run";
import {
  begin,
  balance,
  buy,
  nodes,
  emptyWallet,
  wallet,
  payout,
} from "../src/core/eternal";
import { earnedXP, preview, inherit, tags, xpParts } from "../src/core/build";
import { battle, tick, finish } from "../src/core/battle";
import { compatible, eliteTrait, traitLimit } from "../src/core/traits";
import { canReplace } from "../src/core/squad";
const skills = Array.from({ length: 15 }, (_, i) => 15 + i);
const reload = (s: Run) => restore(JSON.stringify(s));
function game(ids = skills, seed = 2) {
  const s = start(seed, 0);
  s.trace = begin("hero", ids, true);
  return s;
}
function offer(s: Run, a = 2) {
  s.deck = s.deck.filter((id) => id !== 0 && id !== 9).concat(9, 0);
  expect(act(s, "deal", a)).toBe(true);
  expect(s.offers).toHaveLength(3);
  return s.offers[0];
}
function add(s: Run, id: number, k = 2) {
  const h = { ...s.party[0], id, k, t: 3, q: 0, extra: [] };
  s.serial = id;
  s.party.push(h);
  return h;
}
test("shared V1 wallet buys 15 hero nodes for 990 only along the specified edges", () => {
  const w = emptyWallet();
  w.earned = 1010;
  expect(buy(w, 0)).toBe(true);
  const parents = [-1, 15, 15, 17, 16, -1, 20, 20, 21, 22, -1, 25, 25, 26, 27];
  for (const i of skills) {
    expect(nodes[i][3]).toBe(parents[i - 15]);
    if (i % 5) expect(buy({ ...w, owned: [] }, i)).toBe(false);
    const before = balance(w);
    expect(buy(w, i)).toBe(true);
    expect(buy(w, i)).toBe(false);
    expect(before - balance(w)).toBe([20, 50, 60, 100, 100][i % 5]);
  }
  const stored = wallet(JSON.stringify(w));
  expect(balance(stored)).toBe(0);
  const s = game(stored.owned);
  expect(offer(s).xp).toBe(60);
  expect(act(s, "pick", 0)).toBe(true);
  expect(act(s, "deal", 3)).toBe(true);
  if (s.phase === "hand") expect(act(s, "peek")).toBe(true);
});
test.each([0, 1, 2])(
  "permanent summon rank %i is fixed across stakes; gift never recoverable",
  (rank) => {
    for (const stake of [2, 20]) {
      const s = game([[], [15], [15, 17, 18]][rank]);
      const h = offer(s, stake);
      expect(level(h.xp)).toBe(1 + rank);
      expect(earnedXP(h)).toBe(0);
      expect(xpParts(s.party[0], h).recover).toBe(0);
      expect(act(s, "pick", 0)).toBe(true);
      expect(act(s, "promote", h.id, 10 + h.k)).toBe(false);
      h.xp = 180;
      expect(act(s, "promote", h.id, 10 + h.k)).toBe(true);
      expect(reload(s).party[1].k).toBe(h.k);
    }
  },
);
test("old growth and new gift use maximum, not sum; migrate V1 without granting skills", () => {
  const s = game([]);
  s.growth = { version: 1, earned: 8, rank: 1 };
  const old = JSON.parse(JSON.stringify(s));
  delete old.trace.squad;
  const a = restore(JSON.stringify(old));
  expect(a.trace!.skills).toEqual([]);
  expect(offer(a).xp).toBe(25);
  s.trace = begin("hero", skills, true);
  expect(offer(s).xp).toBe(60);
  expect(reload(s).offers[0].xp).toBe(60);
});
test("respec retains identity, legal upgrades, locks and investment across reload", () => {
  const s = game(),
    h = s.party[0];
  Object.assign(h, { xp: 520, k: 10, path: [2, 1, 1], locked: true });
  const before = { ...h };
  expect(act(s, "respec", 1, 11)).toBe(false);
  expect(act(s, "respec", 1, 15)).toBe(true);
  expect(h).toEqual({ ...before, k: 15 });
  expect(act(reload(s), "respec", 1, 10)).toBe(false);
});
test.each([false, true])(
  "single-pool inheritance, overflow %s, consumes once",
  (overflow) => {
    const s = game(),
      a = s.party[0],
      b = add(s, 2),
      m = add(s, 3);
    a.xp = overflow ? 848 : 15;
    a.t = 4;
    m.xp = 160;
    m.initial = 60;
    m.t = 0;
    s.gear[0] = 3;
    const d = { second: 2, overflow, from: 3, trait: 0, slot: 0 };
    const p = preview(s, 1, [3], 0, d)!;
    expect(p.total).toBe(75);
    expect(p.share).toBe(overflow ? 73 : 37);
    expect(preview(s, 1, [3], 0, { second: 3 })).toBeUndefined();
    const sum = a.xp + b.xp,
      rev = s.rev;
    expect(inherit(s, 1, [3], 0, true, rev, d)).toBe(true);
    expect(a.xp + b.xp - sum).toBe(p.total);
    expect(a.t).toBe(0);
    expect(inherit(s, 1, [3], 0, true, rev, d)).toBe(false);
    expect(s.gear[0]).toBe(0);
    expect(reload(s).trace!.squad.transfer).toBe(true);
    expect(preview(s, 2, [1], 0, { from: 1 })).toBeUndefined();
  },
);
test("elite and incompatible affixes cannot be transferred to another slot", () => {
  const s = game(),
    h = s.party[0];
  h.t = 3;
  const m = add(s, 2);
  m.t = 24;
  m.q = 2;
  expect(preview(s, 1, [2], 0, { from: 2 })).toBeUndefined();
  h.q = 3;
  h.extra = [27];
  expect(canReplace(h, 0, 24)).toBe(false);
  expect(canReplace(h, 1, 24)).toBe(true);
});
test("guarantee, growth pool and weighted reroll respect rarity, uniqueness and RNG", () => {
  const qualities = new Set<number>();
  for (let seed = 1; seed <= 180; seed++) {
    let s = game(skills, seed * 7919),
      ref = game([], seed * 7919);
    expect(act(s, "seek", 4)).toBe(false);
    expect(act(s, "seek", 2)).toBe(true);
    expect(act(s, "train")).toBe(true);
    s = reload(s);
    const h = offer(s, 20);
    expect(h.q).toBe(offer(ref, 20).q);
    expect(s.streams.recruit).toBe(ref.streams.recruit);
    expect(h.k).toBe(2);
    qualities.add(h.q);
    for (const a of s.offers) {
      expect([0, 1, 2, 7, 8, 9, 12, 36]).toContain(a.t);
      expect(tags(a)).toHaveLength(traitLimit(a.q));
    }
    act(s, "pick", 0);
    expect(act(s, "seek", 0)).toBe(false);
    expect(act(s, "train")).toBe(false);
    const slot = h.q === 3 ? 1 : 0,
      old = tags(h)[slot];
    expect(act(s, "reroll", h.id, slot)).toBe(true);
    const next = s.trace!.squad.choice!.next;
    expect(next).not.toBe(old);
    s = reload(s);
    expect(act(s, "go")).toBe(false);
    expect(act(s, "decide", h.id, seed % 2)).toBe(true);
    const a = tags(s.party[1]);
    expect(a[slot]).toBe(seed % 2 ? next : old);
    if (h.q < 2) expect(a.some(eliteTrait)).toBe(false);
    if (h.q === 3) expect(compatible(a[0], a[1])).toBe(true);
    expect(act(s, "reroll", h.id, 0)).toBe(false);
  }
  expect(qualities.size).toBe(4);
});
test("unsuccessful wager retains pending selection; a single offer respects it before guest", () => {
  let s = game();
  s.node = 1;
  act(s, "seek", 1);
  s.deck = s.deck.filter((i) => ![1, 2].includes(i)).concat(1, 2);
  act(s, "deal", 2);
  act(s, "stand");
  s = reload(s);
  expect(s.trace!.squad.job).toBe(1);
  s.shards = 3;
  expect(act(s, "redeem")).toBe(true);
  expect(s.offers[0].k).toBe(1);
  act(s, "pick", 0);
  expect(act(s, "reroll", 1, 0)).toBe(false);
  s.shards = 3;
  act(s, "redeem");
  expect(s.offers[0].k).toBe(3);
});
function duel(withEscape: boolean) {
  const s = game();
  add(s, 2);
  add(s, 3);
  s.slots[1] = 2;
  s.field[1] = { x: 190, y: 252 };
  if (withEscape) act(s, "escape", 1);
  act(s, "reserve", 3);
  return s;
}
function strike(s: Run) {
  act(s, "go");
  const b = battle(reload(s)),
    [a, g, m] = b.units;
  a.hp = 5;
  a.shield = 0;
  a.wait = g.wait = 500;
  m.wind = 1;
  m.target = a.id;
  m.x = a.x + 50;
  m.y = a.y;
  m.atk = 100;
  return { b, a, g, m };
}
test.each([true, false])(
  "replacement keeps formation cap and true death history, retreat %s",
  (escape) => {
    const s = duel(escape),
      { b, a, m } = strike(s);
    tick(b);
    expect(a.retired).toBe(escape);
    expect(b.fallen).toBe(!escape);
    expect(b.sub).toBe(3);
    const sub = b.units[b.units.length - 1];
    expect(sub.opening).toBe(true);
    expect(b.units.filter((u) => u.id > 0 && u.hp)).toHaveLength(2);
    m.atk = 1;
    m.wait = 500;
    for (let i = 0; i < 25 && !sub.count; i++) tick(b);
    expect([sub.casts, sub.count]).toEqual([1, 1]);
    while (!b.end) tick(b);
    expect(finish(s, b)).toBe(true);
    const e = reload(s).trace!;
    expect(e.died).toBe(!escape);
    expect(e.squad.bench).toBe(-1);
    expect(e.squad.flee).toBe(escape ? -1 : 0);
    expect(payout(e)[1] > 0).toBe(escape);
    expect(finish(s, b)).toBe(false);
  },
);
test("only lethal, direct hits redirect once; guard actually takes damage", () => {
  const s = duel(false);
  expect(act(s, "cover", 1, 3)).toBe(false);
  expect(act(s, "cover", 1, 2)).toBe(true);
  act(s, "lethal", 1);
  const { b, a, g, m } = strike(s);
  a.hp = 300;
  m.atk = 12;
  tick(b);
  expect(a.hp).toBeLessThan(300);
  expect(b.covered).toBe(0);
  a.hp = 1;
  m.wind = 1;
  m.target = 1;
  tick(b);
  expect(a.hp).toBe(1);
  expect(g.hp).toBeLessThan(g.max);
  expect(b.covered).toBe(2);
  m.wind = 1;
  m.target = 1;
  tick(b);
  expect(a.hp).toBe(0);
  expect(b.history.filter((e) => e.label === "代受")).toHaveLength(1);
});
test("area damage bypasses interception; instant revival records death without filling occupied slot", () => {
  const s = duel(false);
  act(s, "cover", 1, 2);
  const { b, a, m } = strike(s);
  a.path = [1, 1, 2];
  m.special = true;
  m.k = 9;
  tick(b);
  expect(b.covered).toBe(0);
  expect(b.fallen).toBe(true);
  expect(a.revived).toBe(true);
  expect(b.sub).toBe(0);
});

test("untrained ranks, failed selection and used reroll cannot gain an extra roll", () => {
  const s = game([20]);
  const h = offer(s);
  act(s, "pick", 0);
  expect(act(s, "escape", 1)).toBe(false);
  const prior = s.streams.trait;
  expect(act(s, "reroll", h.id, 2)).toBe(false);
  expect(s.streams.trait).toBe(prior);
  const t = h.t;
  expect(act(s, "reroll", h.id, 0)).toBe(true);
  expect(h.t).not.toBe(t);
  expect(s.trace!.squad.choice).toBeNull();
  const after = reload(s);
  expect(act(after, "reroll", h.id, 0)).toBe(false);
  expect(after.streams.trait).toBe(s.streams.trait);
});
test("batched sharing respects both caps, consumes furnace once, and records loss", () => {
  const s = game(),
    b = add(s, 2),
    a = s.party[0];
  a.xp = 849;
  b.xp = 848;
  add(s, 3).xp = 519;
  add(s, 4).xp = 519;
  s.embers = 1;
  const p = preview(s, 1, [3, 4], 0, { second: 2 })!;
  expect(p.total).toBe(p.loss + 3);
  expect(inherit(s, 1, [3, 4], 0, true, s.rev, { second: 2 })).toBe(true);
  expect(s.embers).toBe(0);
  expect([a.xp, b.xp]).toEqual([850, 850]);
  // Both material heroes carried 519 earned XP. The ledger includes the unrecovered 40% as well as overflow.
  expect(p.total).toBe(45 + 2 * (10 + 311));
  expect(s.ledger[0]).toMatchObject({
    amount: 1,
    shared: 2,
    lost: p.loss + 2 * (519 - 311),
  });
  expect(s.trace!.died).toBe(false);
});
test("cover resets per fight, retreat and substitution do not, battle replay is deterministic", () => {
  const s = duel(true);
  expect(act(s, "cover", 1, 2)).toBe(true);
  act(s, "go");
  const a = battle(s),
    b = battle(reload(s));
  for (const f of [a, b]) {
    const [hero, guard, enemy] = f.units;
    hero.hp = 1;
    guard.hp = 1000;
    hero.wait = guard.wait = 150;
    enemy.atk = 50;
    enemy.x = hero.x + 5;
    enemy.y = hero.y;
    for (let i = 0; i < 2; i++) {
      enemy.target = 1;
      enemy.wind = 1;
      tick(f);
    }
    expect(f.covered).toBe(2);
    expect(f.escaped).toBe(1);
    expect(f.sub).toBe(3);
    enemy.hp = 1;
    enemy.wait = 900;
    while (!f.end) tick(f);
  }
  expect(a.history).toEqual(b.history);
  expect(finish(s, a)).toBe(true);
  expect(finish(s, b)).toBe(false);
  const next = reload(s);
  expect(act(next, "next")).toBe(true);
  expect(act(next, "reserve", 3)).toBe(false);
  expect(act(next, "escape", 1)).toBe(false);
  act(next, "go");
  const f = battle(next);
  expect(f.cover?.guard).toBe(2);
  expect(f.reserve).toBeNull();
});
test("second hero joining from reserve cannot make a ninth active fighter or be called twice", () => {
  const s = game();
  s.node = 4;
  for (let i = 2; i <= 9; i++) add(s, i);
  s.slots = [1, 2, 3, 4, 5, 6, 7, 8];
  expect(act(s, "reserve", 9)).toBe(true);
  act(s, "go");
  const b = battle(s);
  b.units[0].hp = 0;
  tick(b);
  expect(b.units.filter((u) => u.id > 0 && u.hp)).toHaveLength(8);
  b.units[1].hp = 0;
  tick(b);
  expect(b.units.filter((u) => u.id > 0 && u.hp)).toHaveLength(7);
  expect(b.history.filter((e) => e.label === "補位")).toHaveLength(1);
});
