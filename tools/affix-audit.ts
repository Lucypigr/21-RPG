// Same opening, seed and opponent. Compare legal Lv.1 legendary pairs against
// two noncombat traits. A short solo stress test, not a campaign win estimate.
import { start } from "../src/core/run";
import { battle, tick } from "../src/core/battle";
import { entries, compatible } from "../src/core/traits";
import assert from "node:assert/strict";
const rows = [];
for (const { id: a, name } of entries)
  for (const { id: b, name: other } of entries) {
    if (b <= a || !compatible(a, b)) continue;
    let dealt = 0,
      wins = 0,
      casts = 0;
    for (let k = 0; k < 5; k++)
      for (let seed = 1; seed <= 4; seed++) {
        const s = start(seed, 0);
        s.node = 4;
        Object.assign(s.party[0], { k, q: 3, t: a, extra: [b] });
        const f = battle(s);
        while (!f.end) tick(f);
        const u = f.units.find((v) => v.id === 1)!;
        assert(Number.isFinite(u.dealt));
        dealt += u.dealt;
        casts += u.casts;
        wins += Number(f.end === "win");
      }
    rows.push({ a, b, name: name + "＋" + other, dealt, casts, wins });
  }
const base = rows.find((r) => r.a === 0 && r.b === 1)!;
console.log(
  rows.length,
  "pairs,",
  rows.length * 20,
  "battles, wins",
  rows.reduce((n, r) => n + r.wins, 0),
  "reference",
  base,
);
console.table(rows.sort((a, b) => b.dealt - a.dealt).slice(0, 8));
