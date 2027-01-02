import { options, eligible, maxXP } from "../src/core/mastery";
import { modes } from "../src/core/atlas";
import { begin, payout } from "../src/core/eternal";
import { writeFileSync, mkdirSync } from "node:fs";
import { start, act, score, minimum, restore, type Run } from "../src/core/run";
import { inherit, slots, level, role } from "../src/core/build";
import { battle, finish, tick } from "../src/core/battle";
import {
  service,
  choices,
  ready,
  forgeable,
  boss,
  elite,
} from "../src/core/voyage";
import assert from "node:assert/strict";
const plans = ["均衡", "主核", "反擊", "法術", "速召", "承襲"];
const tactical = !!process.env.TACTICAL;
const N = Number(process.argv[2] || 5);
for (let plan = 0; plan < 6; plan++) {
  const deaths: Record<number, number> = {},
    lengths: number[] = [],
    elapsed: number[] = [],
    counts: number[] = [];
  let won = 0;
  const stages: number[][] = [[], [], []];
  const rank = Number(process.env.RANK || 0);
  for (let seed = 1; seed <= N; seed++) {
    let s = start(seed, plan === 3 ? 1 : seed % 3, true, {
      version: 1,
      rank,
      earned: [0, 8, 28][rank],
    });
    const trace = process.env.ECONOMY;
    if (trace)
      s.trace = begin(
        "sim",
        process.env.HEROES
          ? Array.from(
              { length: process.env.HEROES === "all" ? 15 : 5 },
              (_, i) => (Number(process.env.HEROES) || 15) + i,
            )
          : [],
        true,
      );
    const maps = process.env.MAPS;
    if (maps && s.trace) {
      s.trace.skills.push(
        ...(maps === "partial"
          ? [30, 35, 40, 45]
          : Array.from({ length: 18 }, (_, i) => 30 + i)),
      );
      s.trace.atlas.hard = maps === "night" || maps === "dark";
    }
    if (process.env.CARDS && s.trace) {
      s.trace.skills.unshift(...Array.from({ length: 15 }, (_, i) => i));
      s.trace.edit = true;
    }
    const reached = new Set<number>();
    let turns = 0,
      time = 0,
      commands = 0;
    const play = (a: string, x?: number, y?: number) => {
      assert(act(s, a, x, y), s.node + " " + a);
      commands++;
    };
    while (!["lost", "won"].includes(s.phase) && turns++ < 40) {
      if (s.phase === "report") play("next");
      if (s.trace?.edit)
        play(
          "imprint",
          1,
          s.deck.concat(s.discard).find((i) => forgeable(s, i, 1)),
        );
      if (maps && s.trace) {
        const m = s.trace.atlas;
        if (m.loot.length) play("loot", m.loot[0]);
        if (m.offers.length) {
          if (seed % 2 === 0 && maps !== "partial") play("again");
          play("boon", m.offers[0]);
          if (m.second) play("boon", m.offers[0]);
          console.log("DRAFT", plan, seed, s.node, m.powers.join(","));
        }
      }
      if (!ready(s)) {
        if (process.env.SNAP && seed <= 2 && plan === 0) {
          mkdirSync(process.env.SNAP, { recursive: true });
          writeFileSync(
            process.env.SNAP + "/" + seed + "-" + s.node + ".json",
            JSON.stringify(s),
          );
        }
        let side = boss(s) ? 0 : (s.node + seed) % 2;
        play("road", side);
        const t = service(s, side);
        if (maps) console.log("VISIT", t);
        if (
          t === "命牌工坊" &&
          s.gold >= 8 &&
          s.deck.some((c) => forgeable(s, c, 11))
        )
          play(
            "forge",
            11,
            s.deck.find((c) => forgeable(s, c, 11)),
          );
        else if (t === "命牌工坊") play("pass");
        else {
          const i = choices(s).findIndex(
            (c) => c.price <= s.gold && (c.reward !== 15 || s.shards),
          );
          play(i === -1 ? "pass" : "take", i);
        }
      }
      const team = () => s.party.filter((h) => s.slots.includes(h.id));
      const sorted = () =>
        team()
          .filter((h) => h.xp < maxXP)
          .sort((a, b) =>
            plan === 1 || plan === 5
              ? a.id - b.id
              : plan === 2
                ? Number(role(b.k) === 3) - Number(role(a.k) === 3) ||
                  a.xp - b.xp
                : plan === 3
                  ? Number(role(b.k) === 1) - Number(role(a.k) === 1) ||
                    a.xp - b.xp
                  : a.xp - b.xp,
          );
      if (
        s.trace?.skills.includes(22) &&
        s.trace.squad.job === -1 &&
        s.node >= 2
      )
        play("seek", 4);
      if (s.trace?.skills.includes(24) && !s.trace.squad.trained) play("train");
      for (let i = 0; i < 8; i++) {
        if (
          s.party.length >= slots(s) + 6 ||
          (!sorted().length && team().length >= 8)
        )
          break;
        if (s.shards >= 3) play("redeem");
        else if (s.gold >= minimum(s)) {
          play(
            "deal",
            Math.min(
              s.gold,
              minimum(s) + (plan === 4 ? 0 : s.node >= 4 ? 5 : 1),
            ),
          );
          while (s.phase === "hand")
            play(
              s.trace?.pending ? "undoBust" : score(s) < 18 ? "draw" : "stand",
            );
        } else break;
        if (s.phase === "offer") {
          const pick = s.offers.findIndex(
            (h) => role(h.k) === (plan === 2 ? 3 : plan === 3 ? 1 : 4),
          );
          play("pick", Math.max(0, pick));
          const m = s.party[s.party.length - 1],
            to = sorted()[0];
          if (
            !(
              tactical &&
              s.trace?.skills.includes(26) &&
              s.trace.squad.bench === 0 &&
              !s.slots.includes(m.id) &&
              s.party.length === team().length + 1
            ) &&
            to &&
            to !== m &&
            (!s.slots.includes(m.id) ||
              (plan === 5 && team().length > 4 && s.node < 6 && s.node > 1))
          ) {
            assert(inherit(s, to.id, [m.id], 0, true, s.rev));
            commands += 4;
          }
        }
      }
      for (const h of team()) {
        if (h.k < 5 && level(h.xp) >= 5)
          play(
            "promote",
            h.id,
            plan === 2 && h.k === 3
              ? 13
              : plan === 3 && h.k === 1
                ? 16
                : h.k + [10, 15, 20][(plan + seed + h.id) % 3],
          );
        while (h.k >= 10 && act(s, "branch", h.id, plan === 2 ? 2 : 1))
          commands++;
        if (eligible(h)) {
          play("master", h.id, options(h.k)[(seed + plan + h.id) % 2][0]);
          console.error("MASTER", plan, seed, s.node, h.mastery);
        }
      }
      s.gear.forEach((g, i) => {
        if (!g) {
          const h = team().find(
            (h) => !s.gear.some((id, j) => j % 3 === i % 3 && id === h.id),
          );
          if (h) play("gear", h.id, i);
        }
      });
      for (let step = 0; step < 3; step++)
        if (
          !reached.has(step) &&
          team().some((h) => (h.path?.length || 0) > step)
        ) {
          reached.add(step);
          stages[step].push(s.node - Number(s.node >= 4));
        }
      if (
        trace &&
        seed % 2 &&
        !s.trace!.worked &&
        team().length &&
        s.trace!.carrier !== team()[0].id
      )
        play("carrier", team()[0].id);
      if (s.trace?.skills.includes(25)) {
        const t = s.trace.squad,
          back = s.party.find((h) => !s.slots.includes(h.id));
        const front = tactical
          ? team().sort(
              (a, b) =>
                s.field[s.slots.indexOf(b.id)].x -
                s.field[s.slots.indexOf(a.id)].x,
            )
          : team();
        if (t.flee === 0) play("escape", front[0].id);
        if (t.bench === 0 && back) play("reserve", back.id);
        for (const ward of tactical ? front : [front[0]])
          for (const a of front)
            if (!t.guard && act(s, "cover", ward.id, a.id))
              play("lethal", ward.id);
      }
      if (maps === "night" && !s.trace!.atlas.mode) {
        const avail = modes(s);
        if (avail.length) play("risk", avail[(s.node + seed) % avail.length]);
      }
      play("go");
      if (s.phase !== "fight") continue;
      if (seed === 1 || maps) s = restore(JSON.stringify(s));
      const b = battle(s);
      while (!b.end) tick(b);
      assert(finish(s, b));
      if (tactical && (b.escaped || b.sub || b.covered))
        console.log("ORDERS", plan, seed, b.node, b.escaped, b.sub, b.covered);
      if (trace && b.node === 4)
        console.log("FOREST", plan, seed, s.phase, ...payout(s.trace!));
      time += b.time / 20;
      assert(!finish(s, b));
      if (seed === 1) {
        s = restore(JSON.stringify(s));
        if (process.env.TRACE)
          console.log(
            plan,
            s.node,
            s.phase,
            s.gold,
            s.party.map((h) => h.k + "." + level(h.xp)).join(","),
            b.time / 20,
          );
      }
    }
    if (trace)
      console.log(
        "INCOME",
        plan,
        seed,
        s.phase,
        s.node,
        Number(s.trace!.died),
        Number(!!s.trace!.worked),
        ...payout(s.trace!),
      );
    if (s.phase === "won") {
      won++;
      lengths.push(Math.round(time));
      counts.push(commands);
      elapsed.push(Math.round((time + commands * 3) / 60));
    } else deaths[s.node] = (deaths[s.node] || 0) + 1;
  }
  const median = (a: number[]) =>
    a.sort((a, b) => a - b)[Math.floor(a.length / 2)];
  console.log(plans[plan], {
    won,
    deaths,
    rank,
    firstAfterWins: stages.map(median),
    time: median(lengths),
    commands: median(counts),
    minutes: median(elapsed),
  });
}
