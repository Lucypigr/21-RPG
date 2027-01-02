import type { Hero, Run } from "./run";
import { tags, level } from "./build";
import { careers, poolFor } from "./career";
import { compatible, eliteTrait, entries } from "./traits";
import { hasNode } from "./eternal";
import { openingDistance } from "./field";

// V1 boss purchases remain permanent. Neither source stacks with the other.
export const summonRank = (s: Run) =>
  Math.max(s.growth.rank, hasNode(s, 18) ? 2 : hasNode(s, 15) ? 1 : 0);
export function canReplace(h: Hero, slot: number, id: number) {
  const a = tags(h);
  return (
    Number.isInteger(slot) &&
    a[slot] !== undefined &&
    !!entries[id] &&
    Number.isInteger(id) &&
    !a.includes(id) &&
    (h.q >= 2 || !eliteTrait(id)) &&
    a.every((v, i) => i === slot || compatible(id, v))
  );
}
export function replace(h: Hero, slot: number, id: number) {
  if (slot === 0) h.t = id;
  else h.extra![slot - 1] = id;
}
export function adjacent(s: Run, a: number, b: number) {
  const x = s.slots.indexOf(a),
    y = s.slots.indexOf(b);
  return (
    a > 0 &&
    b > 0 &&
    x >= 0 &&
    y >= 0 &&
    x !== y &&
    openingDistance(s.field[x], s.field[y]) <= 145
  );
}
export function tidy(s: Run) {
  for (const h of s.party)
    if (h.escort && (!s.slots.includes(h.id) || !s.slots.includes(h.escort)))
      delete h.escort;
  const t = s.trace?.squad;
  if (!t) return;
  if (!s.party.some((h) => h.id === t.fresh)) t.fresh = 0;
  if (t.flee > 0 && !s.slots.includes(t.flee)) t.flee = 0;
  if (
    t.bench > 0 &&
    (s.slots.includes(t.bench) || !s.party.some((h) => h.id === t.bench))
  )
    t.bench = 0;
  if (!adjacent(s, t.ward, t.guard)) {
    t.ward = t.guard = 0;
    t.lethal = false;
  }
}
export function heroAction(
  s: Run,
  a: string,
  x: number,
  y: number,
  roll: (n: number) => number,
) {
  const t = s.trace!.squad,
    h = s.party.find((v) => v.id === x),
    owns = (i: number) => hasNode(s, i);
  if (t.choice) {
    const { slot, next } = t.choice;
    if (
      a !== "decide" ||
      !h ||
      h.id !== t.fresh ||
      ![0, 1].includes(y) ||
      !canReplace(h, slot, next)
    )
      return false;
    if (y) replace(h, slot, next);
    t.choice = null;
    t.fresh = 0;
    s.note = y ? "已換上新詞綴" : "已保留原詞綴";
    return true;
  }
  switch (a) {
    case "respec":
      if (
        !owns(17) ||
        t.respec ||
        !h ||
        h.k < 10 ||
        level(h.xp) < 5 ||
        h.k === y ||
        !careers(h.k).includes(y)
      )
        return false;
      h.k = y;
      delete h.mastery;
      delete h.escort;
      t.respec = true;
      s.note = "已改職 · 保留原技能選項";
      break;
    case "reroll": {
      if (!owns(20) || !h || t.rerolled || t.fresh !== x) return false;
      const pool = entries.filter((e) => canReplace(h, y, e.id));
      if (!pool.length) return false;
      let p = roll(pool.reduce((sum, e) => sum + e.weight, 0));
      const next = pool.find((e) => (p -= e.weight) < 0)!.id;
      t.rerolled = true;
      if (owns(21)) t.choice = { slot: y, next };
      else {
        replace(h, y, next);
        t.fresh = 0;
      }
      s.note = "重抽 · " + entries[next].name;
      break;
    }
    case "seek":
      if (!owns(22) || t.job !== -1 || !poolFor(s.node).includes(x))
        return false;
      t.job = x;
      s.note = "下次召喚已指定職業";
      break;
    case "train":
      if (!owns(24) || t.trained) return false;
      t.trained = true;
      s.note = "下次召喚帶有養成詞綴";
      break;
    case "escape":
      if (!owns(25) || !h || !s.slots.includes(x) || t.flee < 0) return false;
      t.flee = t.flee === x ? 0 : x;
      s.note = t.flee ? "已安排撤退" : "已取消撤退";
      break;
    case "reserve":
      if (!owns(26) || !h || s.slots.includes(x) || t.bench < 0) return false;
      t.bench = t.bench === x ? 0 : x;
      s.note = t.bench ? "已指定候補" : "已取消補位";
      break;
    case "cover":
      if (!owns(27) || !adjacent(s, x, y)) return false;
      if (t.ward === x && t.guard === y) t.ward = t.guard = 0;
      else {
        t.ward = x;
        t.guard = y;
      }
      t.lethal = false;
      s.note = t.guard ? "已指定代受" : "已取消代受";
      break;
    case "lethal":
      if (!owns(29) || !t.ward || t.ward !== x) return false;
      t.lethal = !t.lethal;
      s.note = t.lethal ? "只擋致命傷" : "代受首次單體攻擊";
      break;
    default:
      return undefined;
  }
  return true;
}
