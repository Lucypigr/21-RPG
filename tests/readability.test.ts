import { test, expect } from "vitest";
import { battle, tick } from "../src/core/battle";
import { start, skills } from "../src/core/run";
import { roster } from "../src/core/build";
// One full-health target with no resistance, other bonuses or random variance.
// Includes the fallback attacks of healers and the capped poison arrow.
const totals = [
  200, 155, 260, 100, 100, 125, 110, 245, 90, 85, 115, 264, 175, 115, 60, 170,
  135, 195, 85, 65,
];
test.each(roster)(
  "hero %i resolves basic and skill damage as described",
  (k) => {
    const [title, text] = skills[k].split(" · ");
    expect(text).toMatch(/攻擊力/);
    for (const special of [false, true]) {
      const s = start(1, 0);
      s.party[0].k = k;
      const b = battle(s);
      const [u, v] = b.units;
      b.units = [u, v];
      Object.assign(u, {
        ts: [22],
        path: [],
        gear: [],
        seals: [],
        atk: 100,
        crit: 0,
        wind: 1,
        wait: 0,
        count: special ? 3 : 2,
        special,
        target: v.id,
      });
      Object.assign(v, {
        x: u.x + 75,
        y: u.y,
        hp: 5000,
        max: 5000,
        resist: 0,
        armor: 0,
        count: 1,
        wait: 999,
      });
      tick(b);
      expect(5000 - v.hp, title).toBe(
        special ? totals[roster.indexOf(k)] : 100,
      );
    }
  },
);
