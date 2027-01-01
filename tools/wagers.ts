import { act, start, minimum, score } from "../src/core/run";
import { battle, finish, tick } from "../src/core/battle";
import { level, role, slots } from "../src/core/build";
import assert from "node:assert/strict";
const count = Number(process.argv[2] || 500);
for (const strategy of ["low", "high", "mix", "all"])
  for (const focus of [true, false]) {
    const totals = {
      paid: 0,
      bets: 0,
      hit: 0,
      purple: 0,
      legend: 0,
      bust: 0,
      noGold: 0,
      loss1: 0,
      loss2: 0,
      loss3: 0,
      boss: 0,
      alive: 0,
      maxLv: 0,
      level: 0,
      damage: 0,
      wins: 0,
      spentXP: 0,
      turns: 0,
      balance: 0,
    };
    // Adjacent integers cluster the first LCG roll. Span the 32-bit seed space.
    for (let i = 1; i <= count; i++) {
      const seed = process.argv.includes("adjacent")
        ? i
        : Math.imul(i, 0x9e3779b1) >>> 0;
      const s = start(seed, i % 3);
      let paid = 0,
        rewards = s.gold;
      while (String(s.phase) === "map") {
        if (s.node === 3) {
          assert(act(s, "go"));
          rewards += 8;
          continue;
        }
        while (s.party.length < slots(s) + 6) {
          if (s.shards >= 3) assert(act(s, "redeem"));
          else {
            if (s.gold < minimum(s)) break;
            const bet =
              strategy === "all"
                ? s.gold
                : Math.min(
                    s.gold,
                    Math.max(
                      minimum(s),
                      strategy === "high"
                        ? 10
                        : strategy === "mix" && !s.hands
                          ? 7
                          : 2,
                    ),
                  );
            assert(act(s, "deal", bet));
            paid += bet;
            totals.bets++;
            while (s.phase === "hand") act(s, score(s) < 18 ? "draw" : "stand");
            if (s.note.includes("爆牌")) {
              totals.bust++;
              if (!s.gold) totals.noGold++;
            }
          }
          if (s.offers.length) {
            const pick = s.offers.findIndex(
              (h) => !s.party.some((v) => role(v.k) === role(h.k)),
            );
            assert(act(s, "pick", Math.max(0, pick)));
            const h = s.party.at(-1)!;
            totals.hit++;
            if (h.q >= 2) totals.purple++;
            if (h.q === 3) totals.legend++;
            if (s.party.length > (focus ? 6 : slots(s))) {
              const food = s.party
                .slice(1)
                .sort((a, b) => a.q - b.q || a.xp - b.xp)[0];
              const target = s.party
                .filter((v) => v !== food && v.xp < 520)
                .sort((a, b) => (focus ? b.xp - a.xp : a.xp - b.xp))[0];
              if (target) act(s, "feed", target.id, food.id, true);
            }
          }
        }
        for (const h of s.party) {
          if (!s.slots.includes(h.id) && s.slots.includes(0))
            act(s, "move", h.id, s.slots.indexOf(0));
          act(s, "promote", h.id, 10 + role(h.k) + 5 * ((seed + h.id) % 3));
          while (act(s, "branch", h.id, 1)) {}
        }
        for (let i = 0; i < 3; i++) if (s.gear[i] === 0) act(s, "gear", 1, i);
        if (s.node === 4) {
          if (process.argv[3] === "guarded") assert(act(s, "challenge"));
          totals.boss++;
          totals.alive += s.slots.filter((x) => x > 0).length;
          totals.maxLv += Math.max(...s.party.map((h) => level(h.xp)));
          totals.level +=
            s.party.reduce((n, h) => n + level(h.xp), 0) / s.party.length;
          totals.spentXP += s.ledger.reduce((n, x) => n + x.amount, 0);
        }
        assert(act(s, "go"));
        const b = battle(s);
        while (!b.end) tick(b);
        if (s.node === 4) {
          totals.damage += b.units
            .filter((u) => u.id > 0)
            .reduce((n, u) => n + u.dealt, 0);
          totals.turns += b.time / 20;
        }
        const before = s.gold;
        assert(finish(s, b));
        const earned =
          b.end === "win" ? [20, 25, 32, 0, s.guarded ? 55 : 40][b.node] : 0;
        assert.equal(s.gold - before, earned);
        rewards += earned;
        assert.equal(s.gold, rewards - paid);
        assert(s.gold >= 0);
        act(s, "next");
      }
      totals.paid += paid;
      totals.balance += s.gold;
      if (s.node === 5) totals.wins++;
      else if (s.node === 0) totals.loss1++;
      else if (s.node === 1) totals.loss2++;
      else if (s.node === 2) totals.loss3++;
    }
    console.log(JSON.stringify({ strategy, focus, count, ...totals }));
  }
