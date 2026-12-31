import type { Hero, Run } from "./run";
import { covenant } from "./traits";
export const roster = [
  0,
  1,
  2,
  3,
  4,
  ...Array.from({ length: 15 }, (_, i) => i + 10),
];
export const role = (k: number) => (k >= 10 ? k % 5 : k);
export const tags = (h: Hero) => [h.t, ...(h.extra || [])];
export const has = (h: Hero, t: number) => tags(h).includes(t);
export const mainSeal = (h: Hero) => (h.chaos ? 10 : covenant(h.birth));
export const thresholds = [0, 25, 60, 110, 180, 270, 380, 520];
export const level = (xp: number) => thresholds.filter((x) => xp >= x).length;
export const branches = [
  ["利鋒 · 技能 +25%", "守心 · 生命 +25%"],
  ["迅捷 · 間隔 −18%", "聖壁 · 施技護盾 +30"],
  ["破曉 · 首次行動即施技", "不屈 · 致命傷復活一次 40%"],
];
export const equipment = [
  "月刃 · 攻擊 +5",
  "杉甲 · 生命 +45",
  "星環 · 攻速 +25%",
  "燎鋒 · 普攻點燃",
  "刺盾 · 反擊 25%",
  "泉石 · 治療 +35%",
  "霜枝 · 技能緩速",
  "絲衣 · 抗性 +18",
  "鷹眼 · 暴擊 +18%",
  "獵矛 · 低血追斬 +40%",
  "鐵衣 · 護甲 +18",
  "暮印 · 開場護盾 +60",
  "藤弓 · 普攻下毒",
  "霧甲 · 免緩速",
  "日輪 · 普攻吸血 15%",
  "鳴杖 · 對群技 +25%",
  "岩盾 · 初次承傷 −65%",
  "霜羽 · 對緩速敵加速",
  "淬刃 · 暴傷 +60%",
  "月袍 · 受療 +40%",
  "雙結 · 相鄰增傷 +15%",
  "星錘 · 破甲 15",
  "護符甲 · 低血減傷 25%",
  "魂鐘 · 擊殺回復 20%",
];
export const itemName = (i: number) => equipment[i].split(" · ")[0];
export const hasTeam = (s: Run, t: number) =>
  s.party.some((h) => s.slots.includes(h.id) && has(h, t));
export const slots = (s: Run) => s.slots.filter((i) => i >= 0).length;
export const worn = (s: Run, id: number) =>
  s.gear.flatMap((v, i) => (v === id ? [i] : []));
export function xpParts(to: Hero, f: Hero) {
  const base = Math.floor(
    [10, 18, 30, 50][f.q] *
      (has(f, 0) ? 1.5 : has(f, 7) ? 1.8 : has(f, 36) ? 2 : 1),
  );
  const rate = has(f, 1) ? 75 : 60;
  const recover = Math.floor((f.xp * rate) / 100);
  const match = mainSeal(f);
  const same = role(f.k) === role(to.k);
  const bonus =
    (same && has(f, 12) ? 7 : !same && has(f, 9) ? 8 : 0) +
    (match >= 1 && match <= 4 && match === mainSeal(to) && has(f, 8) ? 10 : 0);
  const sum = base + recover + bonus;
  const total = Math.floor(
    (sum + (has(to, 2) ? Math.min(12, Math.floor(sum / 10)) : 0)) *
      (has(f, 40) ? 0.7 : 1),
  );
  return { base, rate, recover, bonus, total };
}
export const gain = (to: Hero, f: Hero) =>
  Math.min(520 - to.xp, xpParts(to, f).total);
export function preview(s: Run, id: number, ids: number[], stamp = 0) {
  const to = s.party.find((h) => h.id === id);
  if (!to || !ids.length || new Set(ids).size !== ids.length || to.xp >= 520)
    return;
  const list = s.party.filter((h) => ids.includes(h.id));
  if (
    list.length !== ids.length ||
    list.some((h) => h === to || h.locked || h.favorite)
  )
    return;
  const donor = list.find((h) => h.id === stamp);
  const seal = donor ? mainSeal(donor) : 0;
  if (
    stamp &&
    (!donor ||
      !seal ||
      to.mark ||
      mainSeal(to) === seal ||
      (!has(donor, 6) && !donor.q && level(donor.xp) < 2))
  )
    return;
  const cost = stamp ? (list.some((h) => has(h, 11)) ? 1 : 2) : 0;
  const charges = Math.min(s.embers, list.length);
  const total =
    charges * 85 + list.reduce((a, h) => a + xpParts(to, h).total, 0);
  const xp = Math.min(520, to.xp + total);
  return {
    to,
    charges,
    list,
    cost,
    seal,
    total,
    xp,
    loss: total + to.xp - xp,
    returned: list.flatMap((h) => worn(s, h.id)),
    guard: list.some((h) => h.q >= 2 || s.slots.includes(h.id)),
  };
}
export function inherit(
  s: Run,
  id: number,
  ids: number[],
  stamp: number,
  confirm: boolean,
  rev: number,
) {
  if (s.phase !== "map" || rev !== s.rev) return false;
  const p = preview(s, id, ids, stamp);
  if (!p || p.cost > s.gold || (p.guard && !confirm)) return false;
  const { to, list, xp, seal } = p;
  s.embers -= p.charges;
  s.gold -= p.cost;
  if (seal) to.mark = seal;
  if (list.some((h) => has(h, 10))) to.borrow = true;
  s.slots = s.slots.map((v) => (ids.includes(v) ? 0 : v));
  if (!s.slots.some((v) => v > 0)) s.slots[s.slots.indexOf(0)] = id;
  s.gear = s.gear.map((v) => (ids.includes(v) ? 0 : v));
  s.party = s.party.filter((h) => !ids.includes(h.id));
  s.fed += ids.length;
  s.ledger.push({
    cmd: s.seed + ":" + rev,
    to: id,
    ids,
    amount: xp - to.xp,
    lost: p.loss + list.reduce((a, h) => a + h.xp - xpParts(to, h).recover, 0),
    items: p.returned,
    seal,
  });
  s.note =
    "承襲 +" + (xp - to.xp) + " XP　Lv." + level(to.xp) + " → " + level(xp);
  to.xp = xp;
  s.rev++;
  return true;
}
