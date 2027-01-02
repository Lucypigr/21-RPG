import { describe, expect, test } from "vitest";
import { start, restore, act, score, type Run } from "../src/core/run";
import { battle, finish, tick, stats } from "../src/core/battle";
import {
  balance,
  begin,
  buy,
  claim,
  emptyWallet,
  nodes,
  payout,
  wallet,
} from "../src/core/eternal";
import { change } from "../src/core/voyage";
const all = nodes.slice(0, 15).map((_, i) => i);
const reload = (s: Run) => restore(JSON.stringify(s));
function make(ids: number[] = all, long = false) {
  const s = start(42, 0, long);
  s.trace = begin("current", ids, true);
  return s;
}
function hand(cards: number[], ids = all) {
  const s = make(ids);
  if (s.trace!.edit) expect(act(s, "imprint", -1)).toBe(true);
  s.deck = s.deck
    .filter((id) => !cards.includes(id))
    .concat(cards.slice().reverse());
  expect(act(s, "deal")).toBe(true);
  return s;
}
function fight(s: Run) {
  expect(act(s, "go")).toBe(true);
  const b = battle(s);
  while (!b.end) tick(b);
  expect(finish(s, b)).toBe(true);
  expect(finish(s, b)).toBe(false);
  return b;
}
test("15 exact costs, branch prerequisites, irreversible single purchases, no overdraft", () => {
  const w = emptyWallet();
  expect(buy(w, 0)).toBe(false);
  w.earned = 1000;
  expect(nodes.slice(0, 15)).toHaveLength(15);
  for (const i of all.filter((i) => i % 5)) expect(buy(w, i)).toBe(false);
  for (const i of all) {
    const old = balance(w);
    expect(buy(w, i)).toBe(true);
    expect(buy(w, i)).toBe(false);
    expect(balance(w)).toBe(old - nodes[i][2]);
    expect(wallet(JSON.stringify(w))).toEqual(w);
  }
  expect(balance(w)).toBe(25);
  expect(() => wallet(JSON.stringify({ ...w, earned: 1 }))).toThrow();
});
test("peek observes real top, exchange once, follows draws, cooldown spans bets", () => {
  const s = hand([1, 2, 3, 4, 5, 6, 7]);
  expect(act(s, "peek")).toBe(true);
  expect(s.deck.slice(-2)).toEqual([4, 3]);
  expect(act(s, "flipTop")).toBe(true);
  expect(s.deck.slice(-2)).toEqual([3, 4]);
  for (const cmd of ["peek", "replaceCard", "skipTop", "flipTop"])
    expect(act(s, cmd)).toBe(false);
  expect(act(s, "draw")).toBe(true);
  expect(s.hand[s.hand.length - 1]).toBe(4);
  expect(s.trace!.seen).toBe(1);
  expect(reload(s)).toEqual(s);
  act(s, "stand");
  act(s, "deal");
  expect(act(s, "peek")).toBe(false);
  expect(s.trace!.peekAt).toBe(2);
});
test("peek passes discard recycle boundary and paid skip consumes exactly two", () => {
  const s = hand([1, 2, 3]);
  s.discard = s.deck.splice(0, s.deck.length - 1);
  act(s, "peek");
  expect(s.deck.length).toBe(50);
  const top = s.deck.slice(-2);
  expect(act(s, "skipTop")).toBe(true);
  expect(s.gold).toBe(16);
  expect(s.discard).toEqual([3]);
  expect(s.deck[s.deck.length - 1]).toBe(top[0]);
  expect(act(s, "skipTop")).toBe(false);
  expect(reload(s)).toEqual(s);
  const a = hand([1, 2, 3], [0, 2]);
  act(a, "peek");
  a.gold = 1;
  expect(a.trace!.peekAt).toBe(3);
  expect(a.trace!.seen).toBe(1);
  expect(act(a, "skipTop")).toBe(false);
});
test("replacement may bust and cannot combine with undo", () => {
  const s = hand([9, 2, 8, 11]);
  act(s, "draw");
  expect(score(s)).toBe(22);
  expect(s.trace!.pending).toBe(true);
  expect(act(s, "replaceCard")).toBe(false);
  const t = hand([9, 1, 2, 11]);
  act(t, "draw");
  expect(score(t)).toBe(15);
  expect(act(t, "replaceCard")).toBe(true);
  expect(t.phase).toBe("map");
  expect(t.note).toContain("爆牌");
  expect(t.trace!.replaceAt).toBe(3);
  expect(t.trace!.pending).toBe(false);
  expect(t.shards).toBe(1);
  expect(reload(t)).toEqual(t);
});
test("undo is persisted, limited by run and hand, never refunds or awards a cancelled bust", () => {
  for (const uses of [1, 2]) {
    let s = hand(
      [9, 1, 10, 11, 14, 22, 23, 24, 27, 35, 36, 37],
      uses === 1 ? [5, 6] : [5, 6, 8],
    );
    for (let i = 0; i < uses; i++) {
      const before = s.hand.slice(),
        gold = s.gold;
      act(s, "draw");
      s = reload(s);
      expect(s.trace!.pending).toBe(true);
      for (const cmd of ["draw", "stand", "deal", "peek", "go"])
        expect(act(s, cmd)).toBe(false);
      expect(act(s, "undoBust")).toBe(true);
      expect(s.hand).toEqual(before);
      expect(s.gold).toBe(gold);
      expect(s.shards).toBe(0);
      expect(s.fails).toBe(i);
      act(s, "draw");
      expect(s.phase).toBe("map");
      expect(act(s, "undoBust")).toBe(false);
      act(s, "deal");
    }
    act(s, "draw");
    expect(s.trace!.pending).toBe(false);
  }
});
test("exact 22 accepted once every three battles and still busts", () => {
  const s = hand([9, 1, 10, 14, 22, 23]);
  for (let j = 0; j < 2; j++) {
    act(s, "draw");
    expect(score(s)).toBe(22);
    expect(act(s, "acceptBust")).toBe(true);
    expect(s.shards).toBe(1);
    expect(s.fails).toBe(j + 1);
    expect(s.trace!.nearAt).toBe(3);
    expect(act(s, "acceptBust")).toBe(false);
    if (!j) act(s, "deal");
  }
});
test("five cards expand equal-quality offers but cannot duplicate summons or override 21", () => {
  for (const last of [3, 4, 5, 6]) {
    const s = hand([1, 2, 3 + 13, 4 + 13, last]);
    for (let j = 0; j < 3; j++) act(s, "draw");
    if (s.phase === "hand") act(s, "stand");
    expect(s.offers.length).toBe(last === 6 ? 3 : 2);
    expect(new Set(s.offers.map((h) => h.q)).size).toBe(1);
    expect(act(s, "pick", 1)).toBe(true);
    expect(act(s, "pick", 0)).toBe(false);
    expect(s.party.length).toBe(2);
    expect(reload(s)).toEqual(s);
  }
});
test.each([0, 1, 2, 3, 5])(
  "opening modification %i lasts a run, coexists with forge and extra edit",
  (op) => {
    const s = make(all, true);
    expect(act(s, "go")).toBe(false);
    expect(act(s, "imprint", op, 4)).toBe(true);
    expect(act(s, "imprint", op, 4)).toBe(false);
    expect(s.deck.filter((c) => c === 4).length).toBe(op === 1 ? 2 : 0);
    if (op > 1)
      expect(s.deck.filter((c) => c === change(4, op))).toHaveLength(2);
    expect(reload(s)).toEqual(s);
    s.node = 4;
    act(s, "go");
    const b = battle(s);
    b.units.filter((v) => v.id < 0).forEach((v) => (v.hp = 0));
    tick(b);
    expect(finish(s, b)).toBe(true);
    expect(s.trace!.edit).toBe(true);
    expect(reload(s)).toEqual(s);
    act(s, "next");
    expect(act(s, "imprint", 1, 7)).toBe(true);
    expect(act(s, "imprint", 1, 7)).toBe(false);
    expect(reload(s)).toEqual(s);
    expect(new Set(make().deck).size).toBe(52);
  },
);
test("skip changes nothing, number cards only and branch locks enforced", () => {
  const s = make([10]);
  expect(act(s, "imprint", 1, 4)).toBe(false);
  expect(act(s, "imprint", -1)).toBe(true);
  expect(s.deck).toEqual(start(42, 0).deck);
  const t = make();
  for (const id of [0, 10, 11, 12])
    expect(act(t, "imprint", 2, id)).toBe(false);
  expect(act(t, "imprint", 0, 4)).toBe(true);
  expect(reload(t)).toEqual(t);
});
test("actual combat death persists after revival, active carrier trades attack for capped bonus", () => {
  const s = make([]);
  const h = s.party[0],
    base = stats(s, h).atk;
  expect(act(s, "carrier", 1)).toBe(true);
  expect(stats(s, h).atk).toBeLessThan(base);
  act(s, "go");
  const b = battle(s),
    [u, v] = b.units;
  u.path = [1, 1, 2];
  u.hp = 1;
  u.shield = 0;
  v.x = u.x + 40;
  v.y = u.y;
  v.wind = 1;
  v.target = u.id;
  v.atk = 10;
  tick(b);
  expect(b.fallen).toBe(true);
  expect(u.revived).toBe(true);
  expect(u.hp).toBeGreaterThan(0);
  while (!b.end) tick(b);
  expect(finish(s, b)).toBe(true);
  expect(s.trace!.died).toBe(true);
  expect(s.trace!.worked).toBe(1);
  const parts = payout(s.trace!);
  expect(parts[1]).toBe(0);
  expect(parts[2]).toBeGreaterThan(0);
  expect(parts[2]).toBeLessThanOrEqual((s.trace!.progress + 10) * 0.2);
});
test("no retrospective awards, duplicate claims, trial imports or mid-run restart income", () => {
  const s = make([]),
    w = { ...emptyWallet(), active: "current", seed: 42 };
  expect(claim(w, s)).toBe(false);
  fight(s);
  expect(s.phase).toBe("report");
  expect(claim(w, s)).toBe(false);
  act(s, "next");
  fight(s);
  while (s.phase === "report") {
    act(s, "next");
    if (s.node === 3) act(s, "go");
    fight(s);
  }
  const copy = reload(s);
  expect(claim({ ...w, active: "another" }, s)).toBe(false);
  expect(claim(w, s)).toBe(true);
  const amount = w.earned;
  expect(amount).toBeGreaterThanOrEqual(5);
  expect(amount).toBeLessThanOrEqual(15);
  for (const old of [s, copy, reload(s), start(42, 0)])
    expect(claim(w, old)).toBe(false);
  expect(w.earned).toBe(amount);
});
