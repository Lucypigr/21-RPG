import { maxXP } from "./mastery";
import { owns, artifact, power, treasures } from "./atlas";
import type { Run } from "./run";
import { hasTeam, equipment } from "./build";
export const lands = [
  "低語森林",
  "亡者古堡",
  "永凍山脈",
  "熔火地脈",
  "命運深淵",
];
// Sprite row is stable across saves. Combat role selects range and projectile family.
export const beasts = [
  ["骨盾兵", 5, "列盾", "為最弱友軍加盾"],
  ["墓鼠", 5, "齧傷", "使目標流血"],
  ["幽燈", 6, "汲魂", "攻擊後治療傷兵"],
  ["霜狼人", 5, "獵殺", "追擊殘血目標"],
  ["雪傘妖", 7, "孢霧", "群體中毒"],
  ["冰凝膠", 6, "凝霜", "緩速並獲盾"],
  ["焰顱", 6, "燃星", "點燃全隊"],
  ["獄犬", 5, "撲火", "追擊燃燒目標"],
  ["熔岩眼", 7, "灼線", "破甲射擊"],
  ["渡鴉", 7, "噤聲", "延後下一擊"],
  ["夢魘", 5, "驚夢", "加速全體敵軍"],
  ["迷魂", 6, "奪光", "驅散護盾再攻擊"],
  ["墓園巨魔", 8, "震盪", "全體傷害並嘲諷"],
  ["偽金匣", 8, "吞金", "吞盾轉成自身護盾"],
  ["冰沼蟾", 8, "凍舌", "全體緩速，重擊前排"],
  ["寒潮祭使", 6, "潮生", "治療全軍並加速"],
  ["熔火巨獸", 8, "烈息", "引爆全隊燃燒"],
  ["獄火術士", 6, "業火", "點燃並削弱護甲"],
  ["千瞳使", 7, "逆觀", "連射兩名最虛弱者"],
  ["葬鐘騎士", 9, "王城誓約", "親衛在場減傷，鳴鐘為全軍加盾"],
  ["霜脊古龍", 9, "冰河吐息", "交替冰封與碎冰，優先解除緩速"],
  ["熔冠魔君", 9, "熔心", "全場燃燒，半血後引爆餘燼"],
  ["命運裁決者", 9, "命數輪轉", "輪替物理與法術屏障，每第三次施技破盾"],
] as const;
export const relics = [
  ["分岔王冠", "18 點成功時改為二選一"],
  ["餘燼杯", "每戰前首次爆牌得 1 碎片"],
  ["紅心燈", "紅心出生的英雄開場獲 45 盾"],
  ["黑桃鐵棘", "黑桃出生者受擊反傷 20% 攻擊力"],
  ["藍焰墨", "法師施技後點燃目標 5 秒"],
  ["白銀書", "每份承襲素材多給 12 經驗"],
  ["碎星鐘", "17 點額外得 1 碎片"],
  ["回春角", "勝利後治好一名傷員"],
  ["雙生杖", "同花兩張以上的英雄首次出手放技能"],
  ["旅行秤", "每間商店首次刷新免費"],
  ["北風骨", "守衛施技使敵方全體緩速 3 秒"],
  ["旅人針", "每次戰勝精英多得 6 金"],
  ["方塊鏡", "方塊出生者對緩速目標增傷 30%"],
  ["草葉印", "梅花出生者施技為最弱隊友加 20 盾"],
  ["孤星", "隊伍不超過 4 人時，每人開場加 95 盾、攻擊 +30%"],
];
export const runes = [
  ["剪裁", "永久移除這張牌", 6],
  ["雙生", "複製一張放入棄牌", 5],
  ["升階", "牌階 +1，K 不可升", 3],
  ["降階", "牌階 −1，A 不可降", 3],
  ["黑桃", "改為 ♠", 2],
  ["紅心", "改為 ♥", 2],
  ["梅花", "改為 ♣", 2],
  ["方塊", "改為 ♦", 2],
  ["倒影", "A ↔ K、2 ↔ Q，依序反轉", 3],
  ["對折", "牌階減半向上取整", 4],
  ["七曜", "改為 7", 5],
  ["王印", "改為 K", 4],
  ["星火", "改為 A", 7],
  ["預言", "餘牌 ≥3 時移至牌頂", 4],
  ["暮影", "餘牌 ≥3 時沉至牌底", 2],
  ["薪火刻印", "召喚含此牌的英雄首次上陣獲勝 +25 XP，每人一次，保底除外", 5],
] as const;
export const events = [
  ["守墓人的稅", "交出 5 金", "拿走陪葬金", 0, 1],
  ["倒懸鐘", "收下殘片", "鳴鐘引來衛兵", 2, 3],
  ["腐朽劍架", "買下遺劍", "拆下黃銅", 4, 5],
  ["雪盲旅人", "以藥草相助", "交換路線", 6, 7],
  ["斷裂冰橋", "搶救行囊", "繞道休息", 1, 8],
  ["白鹿足印", "尋找泉水", "追獵鹿群", 9, 3],
  ["焚書爐", "投入金幣", "撿起殘頁", 10, 2],
  ["岩漿渡船", "付渡資", "硬闖熱浪", 0, 11],
  ["壓鑄間", "鍛造武具", "熔解礦石", 4, 12],
  ["鏡中人", "接受倒影", "打碎鏡子", 13, 14],
  ["沉默判官", "獻上碎片", "挑戰命運", 15, 3],
  ["黑星井", "許願", "帶走井金", 10, 1],
  ["商隊遺跡", "護送倖存者", "清點貨物", 6, 5],
  ["荊棘花園", "採下血花", "紮營煮茶", 11, 8],
  ["觀星臺", "研習星象", "典當星圖", 13, 12],
] as const;
const rewards = [
  ["−5 金，下一戰全隊 +75 盾", 5],
  ["+12 金，下戰敵攻 +20%", 0],
  ["+2 碎片", 0],
  ["+16 金，下戰敵人生命 +25%", 0],
  ["−6 金，獲得裝備", 6],
  ["+6 金", 0],
  ["−3 金，全隊 +25 經驗", 3],
  ["下戰全隊開場加速 8 秒", 0],
  ["治癒全員，+2 金", 0],
  ["全隊治癒且 +10 經驗", 0],
  ["−5 金，魂爐 +2 次（上限 4）", 5],
  ["+3 碎片，下戰敵攻 +20%", 0],
  ["+9 金，下戰全隊少 15% 生命", 0],
  ["首位上陣英雄 +55 經驗", 0],
  ["下戰敵方減甲 20 並獲 1 碎片", 0],
  ["−1 碎片，+12 金", 0],
] as const;
export const steps = 7;
export const endNode = 5 + 4 * steps;
export function embark() {
  return {
    version: 1,
    side: -1,
    done: false,
    roll: 0,
    boon: -1,
    artifacts: [] as number[],
    edits: [] as number[][],
    history: [] as number[],
    visits: [] as number[],
    lastBust: -1,
  };
}
export type Voyage = ReturnType<typeof embark>;
export const hasRelic = (s: Run, i: number) =>
  !!s.voyage?.artifacts.includes(i);
export const area = (s: Run) =>
  s.voyage && s.node >= 5
    ? Math.min(4, 1 + Math.floor((s.node - 5) / steps))
    : 0;
export const depth = (s: Run) => (s.node - 5) % steps;
export const boss = (s: Run) => depth(s) === steps - 1;
export const fork = (s: Run) => !!area(s) && s.node < endNode;
export const ready = (s: Run) => !fork(s) || s.voyage!.done;
export const marker = (s: Run) =>
  lands[area(s)] + " · " + (depth(s) + 1) + "/" + steps;
// Independent keyed streams: looking ahead never consumes a draw or rerolls a reward.
export function pick(s: Run, key: number, n: number) {
  let z =
    s.seed ^ Math.imul(s.node + 13, 2654435761) ^ Math.imul(key, 2246822519);
  z = Math.imul(z ^ (z >>> 16), 0x7feb352d);
  z = Math.imul(z ^ (z >>> 15), 0x846ca68b);
  return ((z ^ (z >>> 16)) >>> 0) % n;
}
export const elite = (s: Run, side: number) =>
  !boss(s) && side === 1 && depth(s) > 0;
export function enemies(s: Run, side = s.voyage!.side) {
  const a = area(s) - 1,
    d = depth(s),
    start = 3 * a;
  const list = Array.from(
    { length: 3 + Number(d >= 2) + Number(a >= 2) },
    (_, i) =>
      start +
      ((pick(s, 10 + side, 3) + i + (i >= 3 ? pick(s, 50 + i, 3) : 0)) % 3),
  );
  if (boss(s)) list.splice(0, 2, 19 + a);
  else if (elite(s, side)) list[0] = [12, 13, 15, 17][a] + pick(s, 22, 2);
  if (s.trace?.atlas.mode === 6) list.push(13);
  return list;
}
export function service(s: Run, side: number) {
  const base = originalService(s, side);
  const variants =
    base === "神秘商人"
      ? [35, 36, 38]
      : base === "寶藏" || base === "奇遇"
        ? [37, 39]
        : [];
  const slots = variants.filter((i) => owns(s, i));
  if (!slots.length) return base;
  const id = slots[pick(s, 4100 + side, slots.length + 2)];
  return id === undefined
    ? base
    : ["旅行商人", "交換商人", "封印寶藏", "星夜秘店", "寶箱怪"][id - 35];
}
export function originalService(s: Run, side: number) {
  const d = depth(s);
  if (d === 0) return side ? "寶藏" : "遺物";
  if (boss(s)) return "營地";
  const route = s.voyage!.history.slice(-1)[0] ?? 0;
  const left = ["奇遇", "命牌工坊", "神秘商人", "奇遇", "命牌工坊"][d - 1];
  return side
    ? ["命牌工坊", "遺物", "寶藏", "神秘商人", "奇遇"][
        (d - 1 + route + pick(s, 3, 3)) % 5
      ]
    : left;
}
export function incident(s: Run) {
  const base = (area(s) - 1) * 3;
  const pool = [base, base + 1, base + 2, 12, 13, 14];
  const unseen = pool.filter((x) => !s.voyage!.visits.includes(x));
  return unseen[pick(s, 77, unseen.length)] ?? base;
}
export const cardLabel = (id: number) =>
  "♠♥♣♦"[Math.floor(id / 13)] +
  ["A", 2, 3, 4, 5, 6, 7, 8, 9, 10, "J", "Q", "K"][id % 13];
export function change(id: number, k: number) {
  const n = (id % 13) + 1,
    o = id - n + 1;
  if (k === 0) return -1;
  if (k === 1 || k >= 13) return id;
  if (k >= 4 && k <= 7) return (k - 4) * 13 + n - 1;
  const next =
    k === 2
      ? n + 1
      : k === 3
        ? n - 1
        : k === 8
          ? 14 - n
          : k === 9
            ? Math.ceil(n / 2)
            : [7, 13, 1][k - 10];
  return next < 1 || next > 13 ? id : o + next - 1;
}
export function forgeCost(s: Run, k: number) {
  return runes[k][2] - Number(hasTeam(s, 33));
}
export function forgeable(s: Run, id: number, k: number) {
  if (
    !Number.isInteger(k) ||
    !runes[k] ||
    !Number.isInteger(id) ||
    id < 0 ||
    id > 51
  )
    return false;
  const next = change(id, k),
    pile = s.deck.concat(s.discard);
  if (k === 15)
    return (
      pile.includes(id) &&
      !s.voyage!.edits.some(([, op, c]) => op === 15 && c === id)
    );
  if (k >= 13)
    return (
      s.deck.length >= 3 &&
      s.deck.includes(id) &&
      s.deck[k === 13 ? s.deck.length - 1 : 0] !== id
    );
  if (!pile.includes(id) || (next === id && k !== 1)) return false;
  if (k === 0) return pile.length > 44;
  if (k === 1 && pile.length >= 60) return false;
  return (
    pile.filter((c) => c === next).length < 3 &&
    pile.filter((c) => c % 13 === next % 13).length < 8
  );
}
function forge(s: Run, k: number, id: number) {
  if (!forgeable(s, id, k) || s.gold < forgeCost(s, k)) return false;
  const pile = s.deck.includes(id) ? s.deck : s.discard;
  const next = change(id, k);
  if (k === 1) s.discard.push(id);
  else if (k === 15) {
    /* Rank and suit inscription is recorded in edits. */
  } else if (k >= 13) {
    pile.splice(pile.indexOf(id), 1);
    if (k === 13) pile.push(id);
    else pile.unshift(id);
  } else if (k === 0) pile.splice(pile.indexOf(id), 1);
  else pile[pile.indexOf(id)] = next;
  s.gold -= forgeCost(s, k);
  s.voyage!.edits.push([s.node, k, id]);
  s.note =
    runes[k][0] +
    " · " +
    cardLabel(id) +
    (next < 0 ? " 已移除" : next === id ? "" : " → " + cardLabel(next));
  return true;
}
export function relicOffers(s: Run) {
  return relics
    .map((_, i) => i)
    .filter((i) => !hasRelic(s, i))
    .sort((a, b) => pick(s, 200 + a, 10000) - pick(s, 200 + b, 10000))
    .slice(0, 3);
}
export function gearOffer(s: Run) {
  const unseen = equipment.map((_, i) => i).filter((i) => s.gear[i] === -1);
  const first = pick(s, 100, unseen.length);
  return (
    unseen[
      (first +
        s.voyage!.roll * (1 + pick(s, 101, Math.max(1, unseen.length - 1)))) %
        unseen.length
    ] ?? -1
  );
}
export type Choice = {
  name: string;
  detail: string;
  price: number;
  reward: number;
};
export function choices(s: Run): Choice[] {
  const v = s.voyage!,
    type = service(s, v.side),
    g = gearOffer(s);
  const reward = (i: number, name: string): Choice => ({
    name,
    reward: i,
    price: rewards[i][1],
    detail:
      rewards[i][0] +
      (i === 4 ? " · " + (g < 0 ? "已集齊，改得 3 碎片" : equipment[g]) : ""),
  });
  const offer = (reward: number, name: string, detail: string, price = 0) => ({
    reward,
    name,
    detail: detail + (price ? " · " + price + " 金" : ""),
    price,
  });
  if (type === "旅行商人")
    return [
      offer(100, "急救包", "全體療傷並獲得 1 爐火", 3),
      offer(101, "碎晶袋", "獲得 2 單局碎片", 5),
    ];
  if (type === "交換商人")
    return s.gear.flatMap((v, i) =>
      v === 0 && g >= 0
        ? [
            offer(
              200 + i,
              "交出 " +
                equipment[i].split(" · ")[0] +
                " → " +
                equipment[g].split(" · ")[0],
              equipment[g].split(" · ")[1] + " · 不可取回",
            ),
          ]
        : [],
    );
  if (type === "封印寶藏")
    return [
      offer(102, "買鑰匙", "取得 3 單局碎片", 6),
      offer(
        103,
        "破封挑戰",
        "本戰敵人各帶 190 盾 · 勝利另得 10 金與 2 單局碎片",
      ),
    ];
  if (type === "寶箱怪")
    return [
      offer(
        104,
        "挑戰金牙",
        "本戰追加吞盾怪 · 勝利另得 14 金" +
          (artifact(s, 2) ? "" : "及金牙，往後每勝 +3 金"),
      ),
    ];
  if (type === "星夜秘店") {
    const out = treasures
      .slice(0, 2)
      .flatMap(([n, d], i) =>
        artifact(s, i) ? [] : [offer(105 + i, n, d, 9)],
      );
    for (const k of [12, 15]) {
      const id = s.deck.concat(s.discard).find((c) => forgeable(s, c, k));
      if (id !== undefined)
        out.push(
          offer(
            300 + k * 52 + id,
            runes[k][0] + " · " + cardLabel(id),
            runes[k][1],
            forgeCost(s, k),
          ),
        );
    }
    return out;
  }
  if (type === "遺物")
    return relicOffers(s).map((i) => ({
      name: relics[i][0],
      detail: relics[i][1],
      price: 0,
      reward: 20 + i,
    }));
  if (type === "奇遇") {
    const [, a, b, x, y] = events[incident(s)];
    return [reward(x, a), reward(y, b)];
  }
  if (type === "神秘商人")
    return [reward(4, "裝備箱"), reward(10, "魂爐"), reward(6, "訓練手冊")];
  if (type === "營地")
    return [reward(9, "療傷"), reward(7, "突襲"), reward(14, "破城")];
  return [reward(5, "收下金幣"), reward(2, "拾取碎片"), reward(13, "領隊秘卷")];
}
export function travel(s: Run, cmd: string, x: number, y: number) {
  if (!fork(s) || s.phase !== "map") return false;
  const v = s.voyage!;
  if (v.done) return false;
  if (v.side < 0) {
    if (cmd !== "road" || !(x === 0 || x === 1) || (boss(s) && x !== 0))
      return false;
    v.side = x;
    return true;
  }
  const type = service(s, v.side);
  if (cmd === "refresh") {
    const cost = hasRelic(s, 9) ? 0 : hasTeam(s, 34) ? 1 : 2;
    if (
      type !== "神秘商人" ||
      v.roll ||
      s.gear.filter((g) => g < 0).length < 2 ||
      s.gold < cost
    )
      return false;
    v.roll++;
    s.gold -= cost;
    return true;
  }
  if (cmd === "forge") {
    if (type !== "命牌工坊" || !forge(s, x, y)) return false;
    if (power(s, 16)) s.embers = Math.min(4, s.embers + 1);
    if (artifact(s, 1)) s.shards++;
  } else if (cmd === "pass") {
    s.note = "保留資源，繼續出發";
    if (power(s, 15)) {
      s.gold += 2;
      s.note += " · 金 +2";
    }
  } else if (cmd === "take" && type !== "命牌工坊") {
    const c = choices(s)[x];
    if (
      !Number.isInteger(x) ||
      !c ||
      s.gold < c.price ||
      (c.reward === 15 && !s.shards)
    )
      return false;
    if (type === "奇遇") v.visits.push(incident(s));
    const i = c.reward;
    if (i < 300) s.gold -= c.price;
    if (i >= 300) {
      if (!forge(s, Math.floor((i - 300) / 52), (i - 300) % 52)) return false;
    } else if (i >= 200) {
      const g = gearOffer(s);
      if (g < 0 || s.gear[i - 200] !== 0) return false;
      s.gear[i - 200] = -1;
      s.gear[g] = 0;
    } else if (i === 100) {
      s.party.forEach((h) => (h.hurt = false));
      s.embers = Math.min(4, s.embers + 1);
    } else if (i === 101 || i === 102) s.shards += i === 101 ? 2 : 3;
    else if (i === 103 || i === 104) s.trace!.atlas.mode = i === 103 ? 5 : 6;
    else if (i === 105 || i === 106) s.trace!.atlas.relics.push(i - 105);
    else if (i >= 20) v.artifacts.push(i - 20);
    else {
      v.boon = i;
      s.gold += [0, 12, 0, 16, 0, 6, 0, 0, 2, 0, 0, 0, 9, 0, 0, 12][i];
      s.shards += i === 2 ? 2 : i === 11 ? 3 : i === 14 ? 1 : i === 15 ? -1 : 0;
      if (i === 4) {
        const g = gearOffer(s);
        if (g >= 0) s.gear[g] = 0;
        else s.shards += 3;
      }
      if (i === 10) s.embers = Math.min(4, s.embers + 2);
      for (const h of s.party) {
        if (i === 8 || i === 9) h.hurt = false;
        const gain =
          i === 6
            ? 25
            : i === 9
              ? 10
              : i === 13 && h.id === s.slots.find((n) => n > 0)
                ? 55
                : 0;
        h.xp = Math.min(maxXP, h.xp + gain);
      }
    }
    if (type === "營地" && power(s, 17))
      for (const h of s.party) h.xp = Math.min(maxXP, h.xp + 18);
    s.note = c.name + " · " + c.detail;
  } else return false;
  v.done = true;
  v.history.push(v.side);
  return true;
}
export function validVoyage(s: Run, cards: number[]) {
  const v = s.voyage;
  const count = Array(52).fill(1);
  for (const [, op, id] of s.trace?.changes ?? []) {
    if (!count[id]) return false;
    if (op !== 1) count[id]--;
    const to = change(id, op);
    if (to >= 0) count[to]++;
  }
  if (!v)
    return (
      s.node <= 5 &&
      cards.every((id) => --count[id] >= 0) &&
      count.every((n) => n === 0)
    );
  const index = (n: number, max: number) =>
    Number.isInteger(n) && n >= 0 && n < max;
  if (
    (s.node < 5 &&
      (v.done || v.side !== -1 || v.artifacts?.length || v.visits?.length)) ||
    v.version !== 1 ||
    s.node > endNode ||
    ![-1, 0, 1].includes(v.side) ||
    typeof v.done !== "boolean" ||
    (v.done && v.side === -1) ||
    ![0, 1].includes(v.roll) ||
    !index(v.boon + 1, 17) ||
    !index(v.lastBust + 1, s.node + 2) ||
    !Array.isArray(v.history) ||
    !Array.isArray(v.edits) ||
    !Array.isArray(v.artifacts) ||
    !Array.isArray(v.visits) ||
    v.history.length !== Math.max(0, s.node - 5) + Number(v.done) ||
    !v.history.every((k) => index(k, 2)) ||
    v.artifacts.some((k) => !index(k, relics.length)) ||
    new Set(v.artifacts).size !== v.artifacts.length ||
    v.visits.some((k) => !index(k, events.length)) ||
    (!ready(s) && ["fight", "hand", "offer", "lost"].includes(s.phase))
  )
    return false;

  let last = 4;
  for (const [node, k, id] of v.edits) {
    if (
      !index(node, s.node + 1) ||
      node <= last ||
      !index(k, runes.length) ||
      !index(id, 52) ||
      !count[id]
    )
      return false;
    last = node;
    const to = change(id, k);
    if (k !== 1) count[id]--;
    if (to >= 0) count[to]++;
  }
  return (
    cards.length >= 44 &&
    cards.length <= 60 &&
    cards.every((id) => --count[id] >= 0) &&
    count.every((n) => n === 0)
  );
}
