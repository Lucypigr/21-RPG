import { test, expect } from "vitest";
import { act, score, start, type Hero } from "../src/core/run";
import { level, role, slots } from "../src/core/build";
import { battle, finish, tick } from "../src/core/battle";
const modes = ["單核心", "平均", "普通", "支援", "魔法", "高品質"];
function trial(seed: number, m: number) {
  const s = start(seed, [0, 2, 0, 1, 1, 2][m]);
  let elapsed = 0,
    casts = 0,
    used = 0,
    why = "",
    boss = 0;
  const value = (h: Hero) =>
    m === 2
      ? 3 - h.q
      : m === 3
        ? Number([3, 4].includes(role(h.k))) * 4 + h.q
        : m === 4
          ? Number(role(h.k) === 1) * 4 + h.q
          : m === 1
            ? -s.party.filter((v) => role(v.k) === role(h.k)).length
            : h.q;
  const target = m === 0 ? 3 : m === 1 ? 8 : 6;
  let loops = 0;
  while (String(s.phase) === "map") {
    if (++loops > 5) throw Error("route");
    if (s.node === 3) {
      if (m === 0) act(s, "trade", 10);
      else {
        act(s, "trade", 0);
        act(s, "trade", 1);
      }
      act(s, "trade", 7);
      act(s, "trade", 9);
    }
    if (s.gold >= 3 && ((m === 0 && s.node < 3) || s.gold >= 7 || s.node === 4))
      act(s, "trade", 2);
    if (s.node === 3) {
      act(s, "go");
      continue;
    }
    while (s.tickets || s.shards >= 3) {
      if (!act(s, s.shards >= 3 ? "redeem" : "deal")) break;
      while (s.phase === "hand")
        act(s, score(s) < (m === 5 ? 20 : 18) ? "draw" : "stand");
      if (!s.offers.length) continue;
      const pick = s.offers.slice().sort((a, b) => value(b) - value(a))[0];
      act(s, "pick", s.offers.indexOf(pick));
      const roster = s.party
        .slice(1)
        .sort((a, b) => value(a) - value(b) || a.xp - b.xp);
      if (
        s.party.length > Math.min(target, slots(s)) ||
        (m === 2 && pick.q > 0)
      ) {
        const f = roster[0],
          to =
            m === 0
              ? s.party[0]
              : s.party.filter((v) => v !== f).sort((a, b) => a.xp - b.xp)[0];
        act(s, "feed", to.id, f.id, true);
      }
    }
    for (const h of s.party) {
      if (!s.slots.includes(h.id) && s.slots.includes(0))
        act(s, "move", h.id, s.slots.indexOf(0));
      act(s, "promote", h.id, 10 + role(h.k) + 5 * ((seed + h.id) % 3));
      while (act(s, "branch", h.id, m === 3 ? 2 : 1)) {}
    }
    for (let i = 0; i < 3; i++) if (s.gear[i] === 0) act(s, "gear", 1, i);
    if (s.node === 4) act(s, "challenge");
    act(s, "go");
    const b = battle(s);
    while (!b.end) tick(b);
    const team = b.units.filter((u) => u.id > 0);
    elapsed += b.time / 20;
    casts += team.reduce((n, u) => n + u.casts, 0);
    if (s.node === 4) {
      boss = b.time / 20;
      used = team.length;
    }
    if (b.end === "loss")
      why =
        b.time === 1800
          ? "超時"
          : b.history.filter((e) => e.to > 0 && e.value > 0).pop()?.reason ||
            "倒下";
    finish(s, b);
    act(s, "next");
  }
  return {
    seed,
    node: s.node,
    xp: s.party.reduce((n, h) => n + h.xp, 0),
    peak: Math.max(...s.party.map((h) => h.xp)),
    avg: s.party.reduce((n, h) => n + level(h.xp), 0) / s.party.length,
    shards: s.shards,
    gold: s.gold,
    tickets: s.tickets,
    spent: s.draws,
    fed: s.fed,
    hits: s.hits,
    quality: s.party.filter((h) => h.q).length,
    casts,
    used,
    boss,
    elapsed,
    why,
  };
}
for (const [m, name] of modes.entries())
  test(
    "構築 " + name,
    () => {
      const rows = Array.from({ length: 180 }, (_, i) => trial(i + 1, m));
      const tally = (key: "why" | "node") =>
        rows.reduce<Record<string, number>>((r, v) => {
          r[v[key]] = (r[v[key]] || 0) + 1;
          return r;
        }, {});
      const dist = (key: keyof ReturnType<typeof trial>) => {
        const a = rows.map((v) => Number(v[key])).sort((a, b) => a - b);
        return [
          Math.round((a.reduce((x, y) => x + y) / a.length) * 100) / 100,
          ...[18, 90, 162, 179].map((i) => +a[i].toFixed(2)),
        ];
      };
      console.log(
        "構築",
        name,
        JSON.stringify({
          end: tally("node"),
          why: tally("why"),
          ...Object.fromEntries(
            Object.keys(rows[0])
              .slice(2, -1)
              .map((k) => [k, dist(k as keyof ReturnType<typeof trial>)]),
          ),
        }),
      );
      expect(
        rows.every(
          (v) =>
            v.gold >= 0 && v.shards >= 0 && v.tickets >= 0 && v.peak <= 520,
        ),
      ).toBe(true);
      if (m === 2) expect(rows.every((v) => v.quality === 0)).toBe(true);
    },
    60000,
  );
