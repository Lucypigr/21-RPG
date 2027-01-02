import { maxXP } from "./mastery";
import { canReplace, replace, tidy } from "./squad";
import { hasNode } from "./eternal";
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
export const milestones = [5, 7, 8] as const;
export const furnace = 45;
export const thresholds = [0, 25, 60, 110, 180, 270, 380, 520, 680, maxXP];
export const level = (xp: number) => thresholds.filter((x) => xp >= x).length;
export const branches = [
  ["利鋒 · 技能直接傷害與治療提高 25%", "守心 · 生命上限提高 25%"],
  ["迅捷 · 攻擊等待縮短 18%", "聖壁 · 每次施技給自己 30 點護盾"],
  ["破曉 · 首次行動即施技", "不屈 · 每戰首次倒下時恢復 40% 生命"],
];
export const equipment = [
  "月刃 · 攻擊力增加 5 點。",
  "杉甲 · 生命上限增加 45 點。",
  "星環 · 攻擊等待縮短 20%。",
  "燎鋒 · 普攻點燃目標 5 秒，每秒造成 3 點傷害。",
  "刺盾 · 受到直接攻擊後若存活，以攻擊力 25% 反擊。誓盾破鋒改為 80%，不重複反擊。",
  "泉石 · 自己施放的治療量提高 35%。",
  "霜枝 · 每次施技讓主目標緩速 3 秒，移速降低 40%、攻擊等待延長 40%。",
  "絲衣 · 魔法抗性增加 18 點，減少所受魔法傷害。",
  "鷹眼 · 暴擊率增加 18 個百分點，穩健者仍不能暴擊。",
  "獵矛 · 目標生命低於 40% 時，直接傷害提高 40%。",
  "鐵衣 · 護甲增加 18 點，減少所受物理傷害。",
  "暮印 · 每次開戰時自身獲得 60 點護盾。",
  "藤弓 · 普攻使目標中毒 6 秒，每秒造成 4 點傷害。",
  "霧甲 · 免疫移動及攻擊等待的緩速效果。",
  "日輪 · 每次普攻後，回復自身攻擊力 15% 的生命。",
  "鳴杖 · 技能的群體打擊及引雷各段增傷 25%，不含單體追加攻擊。",
  "岩盾 · 每戰首次受到直接攻擊時，傷害減少 65%。",
  "霜羽 · 出手時主目標有緩速，下一次攻擊等待縮短 30%。",
  "淬刃 · 暴擊時傷害倍率從 150% 提高到 210%。",
  "月袍 · 自己受到的治療量提高 40%。",
  "雙結 · 附近 145 距離內有存活隊友時，直接傷害提高 15%。",
  "星錘 · 每次直接命中後，目標護甲降低 15 點，持續 5 秒，最低為 0。",
  "護符甲 · 自身生命低於 40% 時，受到的直接傷害減少 25%。",
  "魂鐘 · 擊殺敵人時，回復自身生命上限的 20%。",
];
export const itemName = (i: number) => equipment[i].split(" · ")[0];
export const hasTeam = (s: Run, t: number) =>
  s.party.some((h) => s.slots.includes(h.id) && has(h, t));
export const slots = (s: Run) => s.slots.filter((i) => i >= 0).length;
export const worn = (s: Run, id: number) =>
  s.gear.flatMap((v, i) => (v === id ? [i] : []));
export const earnedXP = (h: Hero) => Math.max(0, h.xp - (h.initial ?? 0));
export function xpParts(to: Hero, f: Hero) {
  const base = Math.floor(
    [10, 22, 36, 50][f.q] *
      (has(f, 0) ? 1.5 : has(f, 7) ? 1.8 : has(f, 36) ? 2 : 1),
  );
  const rate = has(f, 1) ? 75 : 60;
  const recover = Math.floor((earnedXP(f) * rate) / 100);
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
  Math.min(maxXP - to.xp, xpParts(to, f).total);
export type Division = {
  second?: number;
  overflow?: boolean;
  from?: number;
  trait?: number;
  slot?: number;
};
export function preview(
  s: Run,
  id: number,
  ids: number[],
  stamp = 0,
  d: Division = {},
) {
  if (s.trace?.squad.choice) return;
  const to = s.party.find((h) => h.id === id);
  if (!to || !ids.length || new Set(ids).size !== ids.length || to.xp >= maxXP)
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
      (!has(donor, 6) && !donor.q && level(earnedXP(donor)) < 2))
  )
    return;
  const cost = stamp ? (list.some((h) => has(h, 11)) ? 1 : 2) : 0;
  const charges = Math.min(s.embers, list.length);
  const total =
    charges * furnace +
    (s.voyage?.artifacts.includes(5) ? 12 * list.length : 0) +
    list.reduce((a, h) => a + xpParts(to, h).total, 0);
  // Calculate once against the original recipient and original donor traits.
  const second = s.party.find((v) => v.id === d.second);
  if (
    d.second &&
    (!second ||
      second === to ||
      list.includes(second) ||
      second.xp >= maxXP ||
      !hasNode(s, d.overflow ? 19 : 16))
  )
    return;
  const share = second
    ? Math.min(
        maxXP - second.xp,
        d.overflow ? Math.max(0, total + to.xp - maxXP) : Math.floor(total / 2),
      )
    : 0;
  if (second && !share) return;
  const xp = Math.min(maxXP, to.xp + total - share);
  const source = list.find((h) => h.id === d.from);
  const affix = source ? tags(source)[d.trait ?? 0] : undefined;
  if (
    d.from &&
    (!source ||
      affix === undefined ||
      !hasNode(s, 23) ||
      s.trace?.squad.transfer ||
      !canReplace(to, d.slot ?? 0, affix))
  )
    return;
  return {
    to,
    charges,
    list,
    cost,
    seal,
    total,
    xp,
    second,
    share,
    affix,
    loss: total + to.xp - xp - share,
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
  d: Division = {},
) {
  if (s.phase !== "map" || rev !== s.rev) return false;
  const p = preview(s, id, ids, stamp, d);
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
    ...(p.second ? { second: p.second.id, shared: p.share } : {}),
    ...(p.affix !== undefined ? { affix: p.affix } : {}),
    lost:
      p.loss +
      list.reduce((a, h) => a + earnedXP(h) - xpParts(to, h).recover, 0),
    items: p.returned,
    seal,
  });
  s.note =
    "承襲 +" + (xp - to.xp) + " XP　Lv." + level(to.xp) + " → " + level(xp);
  to.xp = xp;
  if (p.second) {
    p.second.xp += p.share;
    s.note += " · 分出 " + p.share + " XP";
  }
  if (p.affix !== undefined) {
    replace(to, d.slot ?? 0, p.affix);
    s.trace!.squad.transfer = true;
  }
  tidy(s);
  s.rev++;
  return true;
}
