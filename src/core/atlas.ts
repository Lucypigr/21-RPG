import type { Run } from "./run";
import { boss, elite, fork, pick, ready } from "./voyage";
import { role } from "./build";

export const powers = [
  ["連鎖反應", "每戰首殺炸傷 210 內其餘敵人各 180，不連鎖。"],
  ["最後援手", "每戰首名隊友倒下，其餘隊友得 95 盾。"],
  ["挑件好的", "精英掉裝有兩件可用時，選一件帶走。"],
  ["搶先一步", "劍士首次攻擊直接施技。"],
  ["冷場", "有法師上陣，開場全敵緩速 3 秒。"],
  ["追風", "遊俠開場加速 8 秒。"],
  ["掩護我", "有守衛上陣，後排開場得 70 盾。"],
  ["出診", "祭司參戰獲勝，治好所有傷員。"],
  ["四平八穩", "四張以上成功召喚，新人獲 35 經驗。"],
  ["差一口氣", "每站首次接受爆牌退 1 金。"],
  ["剛好十七", "停在 17 點可治好第一名傷員。"],
  ["紅心同盟", "成功召喚用到兩張紅心，新人下場帶 35 盾。"],
  ["全副武裝", "穿滿三件的英雄開場得 90 盾。"],
  ["輕裝上路", "沒有裝備的英雄首次攻擊施技。"],
  ["收破爛", "裝備已集齊時，精英戰勝改得 3 單局碎片。"],
  ["不逛也行", "放棄站點服務可得 2 金。"],
  ["回爐", "使用工坊成功改牌後補 1 爐火，上限 4。"],
  ["露營達人", "使用營地服務時全隊另得 18 經驗。"],
  ["懸賞令", "對精英戰無人倒下獲勝，多 8 金。"],
  ["拾光", "獲得能力後擊敗任一首領，結算能力收益 +5 個百分點，上限 20%。"],
  ["雨天基金", "戰勝時若戰前剩不到 5 金，多領 5 金。"],
  ["拆招", "敵方精英開場暴露弱點 6 秒。"],
] as const;
export const atlasState = () => ({
  hard: false,
  mode: 0,
  rerolled: false,
  doubled: false,
  second: false,
  gleam: false,
  refund: -1,
  offers: [] as number[],
  powers: [] as number[],
  loot: [] as number[],
  relics: [] as number[],
});
export const power = (s: Run, id: number) =>
  !!s.trace?.atlas.powers.includes(id);
export const artifact = (s: Run, id: number) =>
  !!s.trace?.atlas.relics.includes(id);
export const owns = (s: Run, id: number) => !!s.trace?.skills.includes(id);
export function matches(s: Run, i: number) {
  const active = s.party.filter((h) => s.slots.includes(h.id));
  return (
    (i >= 3 && i <= 7 && active.some((h) => role(h.k) === i - 3)) ||
    (i === 12 &&
      active.some((h) => s.gear.filter((g) => g === h.id).length === 3)) ||
    (i === 13 && active.some((h) => !s.gear.includes(h.id))) ||
    (i === 1 && active.length >= 5) ||
    (i === 2 && s.gear.filter((g) => g < 0).length >= 2) ||
    (i === 14 && !s.gear.includes(-1)) ||
    (i === 20 && s.gold < 5)
  );
}
export function draft(s: Run) {
  const m = s.trace!.atlas;
  const pool = powers
    .map((_, i) => i)
    .filter((i) => !power(s, i) && !m.offers.includes(i));
  const order = (i: number) => pick(s, (m.rerolled ? 3100 : 3000) + i, 100000);
  pool.sort((a, b) => order(a) - order(b));
  if (owns(s, 33)) {
    const fit =
      pool.find((i) => matches(s, i)) ??
      powers.findIndex((_, i) => matches(s, i) && !power(s, i));
    if (fit >= 0) {
      if (pool.includes(fit)) pool.splice(pool.indexOf(fit), 1);
      pool.unshift(fit);
    }
  }
  m.offers = pool.slice(0, owns(s, 31) ? 4 : 3);
}
export const risks = [
  ["普通", "照原規則戰鬥", 0],
  ["強襲", "敵生命 +25% · 攻擊 +10%", 8],
  ["雙波", "第二波 55% 生命 · 我方不回復", 12],
  ["毒霧", "每 5 秒全隊受 12 傷", 9],
  ["王影", "擊倒後再戰 45% 生命王影 · 王印", 16],
  ["破封", "敵方開場各 190 盾 · 另得 2 單局碎片", 10],
  ["金牙寶箱怪", "追加吞盾寶箱怪 · 金牙", 14],
] as const;
export const treasures = [
  ["晨鐘", "戰鬥開始全隊得 40 盾"],
  ["暮星", "每次使用工坊額外獲 1 單局碎片"],
  ["金牙", "戰勝額外領 3 金"],
  ["王印", "前排開場加速 5 秒"],
] as const;
export function modes(s: Run) {
  if (!fork(s) || !ready(s) || !owns(s, 40)) return [];
  const v = s.voyage!;
  return [
    elite(s, v.side) ? 1 : 0,
    !boss(s) && owns(s, 41) ? 2 : 0,
    owns(s, 42) ? 3 : 0,
    boss(s) && owns(s, 43) ? 4 : 0,
  ].filter(Boolean);
}
export function mapAction(s: Run, a: string, x: number) {
  const m = s.trace!.atlas;
  if (m.loot.length) {
    if (a !== "loot" || !m.loot.includes(x) || s.gear[x] !== -1) return false;
    s.gear[x] = 0;
    m.loot = [];
    return true;
  }
  if (m.offers.length) {
    if (a === "again" && owns(s, 32) && !m.rerolled && !m.second) {
      m.rerolled = true;
      draft(s);
      return true;
    }
    if (a === "enough" && m.second) {
      m.offers = [];
      m.second = false;
      return true;
    }
    if (a !== "boon" || !m.offers.includes(x)) return false;
    m.powers.push(x);
    s.note = "獲得 · " + powers[x][0];
    if (m.second) m.doubled = true;
    if (owns(s, 34) && !m.doubled) {
      m.second = true;
      m.offers = m.offers.filter((i) => i !== x);
    } else {
      m.second = false;
      m.offers = [];
    }
    return true;
  }
  if (a === "risk") {
    const options = modes(s);
    if (!options.length || m.mode >= 5 || !(x === 0 || options.includes(x)))
      return false;
    m.mode = x;
    return true;
  }
  return undefined;
}
export function validAtlas(s: Run) {
  const m = s.trace!.atlas;
  const unique = (a: number[], limit: number) =>
    Array.isArray(a) &&
    new Set(a).size === a.length &&
    a.every((i) => Number.isInteger(i) && i >= 0 && i < limit);
  if (
    !m ||
    ![m.hard, m.doubled, m.rerolled, m.second, m.gleam].every(
      (x) => typeof x === "boolean",
    ) ||
    !unique(m.offers, powers.length) ||
    !unique(m.powers, powers.length) ||
    !unique(m.loot, s.gear.length) ||
    !unique(m.relics, 4) ||
    !Number.isInteger(m.refund) ||
    m.refund < -1 ||
    m.refund > s.node ||
    !Number.isInteger(m.mode) ||
    !risks[m.mode]
  )
    return false;
  if (
    m.relics.some((i) => !owns(s, [38, 38, 39, 43][i])) ||
    (m.second && !m.offers.length) ||
    (m.refund >= 0 && !power(s, 9))
  )
    return false;
  if (
    (m.hard && (!s.voyage || !owns(s, 44))) ||
    (m.rerolled && !owns(s, 32)) ||
    (m.gleam && !power(s, 19)) ||
    m.offers.some((i) => power(s, i)) ||
    m.loot.some((i) => s.gear[i] !== -1)
  )
    return false;
  if (
    (m.offers.length || m.powers.length || m.rerolled) &&
    (!s.voyage || s.node < 19 || !owns(s, 30))
  )
    return false;
  if (
    (m.doubled ? m.powers.length !== 2 : m.powers.length > 1) ||
    ((m.second || m.doubled) && !owns(s, 34)) ||
    (m.second && m.doubled)
  )
    return false;
  if (
    m.offers.length &&
    (s.node !== 19 ||
      m.offers.length !== (owns(s, 31) ? 4 : 3) - Number(m.second) ||
      m.powers.length !== Number(m.second))
  )
    return false;
  if (
    (m.loot.length && (!power(s, 2) || m.loot.length !== 2)) ||
    ((m.offers.length || m.loot.length) && !["report", "map"].includes(s.phase))
  )
    return false;
  return (
    !m.mode ||
    (fork(s) &&
      ready(s) &&
      (m.mode < 5
        ? modes(s).includes(m.mode)
        : owns(s, m.mode === 5 ? 37 : 39)))
  );
}
