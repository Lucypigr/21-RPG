// The first six indices are already present in v1 saves.
export const entries = [
  "餘火|素材|當作素材時，提供的基礎 XP 增加 50%。|基礎",
  "蓄魂|素材|當作素材時，可傳給對方已累積 XP 的 75%，通常為 60%。",
  "勤修|成長|吸收素材時多得 10% XP，每名素材最多多給 12 XP。",
  "先鋒|戰鬥|開戰前 5 秒，移動速度加倍。",
  "追獵|戰鬥|優先攻擊剩餘生命比例較低的敵人，仍會考慮距離與嘲諷。|目標",
  "鏡守|戰鬥|每戰第一次受到直接攻擊時，傷害減半。",
  "誓約信使|素材|當作素材時，即使只有普通 Lv.1 也可傳承主契，仍需付金幣。",
  "破碎容器|素材|生命上限降低 15%。當作素材時，基礎 XP 增加 80%。|基礎",
  "共鳴血脈|素材|當作素材時，若雙方主契是相同花色，額外提供 10 XP。",
  "異域知識|素材|作為不同基礎職業英雄的培養素材時，額外提供 8 XP。|學派",
  "借光|素材|當作素材時，讓對方下次參戰獲得 35 點護盾，不重複累加。",
  "遺產匠人|素材|當作素材時，整批傳承主契少花 1 金，同批只折一次。",
  "同門|素材|作為相同基礎職業英雄的培養素材時，額外提供 7 XP。|學派",
  "厚積|成長|Lv.1～3 攻擊力降低 5%，從 Lv.4 起改為提高 12%。|曲線",
  "天生靈敏|成長|Lv.1～3 攻擊等待縮短 15%，從 Lv.4 起改為延長 5%。|曲線",
  "倦怠|成長|戰勝經驗減半（向下取整），不影響其他經驗。",
  "精研|成長|選定 Lv.5 專精後，技能直接傷害與治療提高 12%。",
  "羈絆|成長|附近 145 距離內有存活隊友時，攻擊等待縮短 12%。|隊形",
  "獨行|成長|附近 145 距離內沒有存活隊友時，直接傷害提高 16%。|隊形",
  "堅毅|成長|上次參戰曾損失生命，下次參戰時獲得 25 點護盾。",
  "銳眼|戰鬥|優先攻擊護甲較低的敵人，仍會考慮距離與嘲諷。|目標",
  "護短|戰鬥|每次開始施技，給生命比例最低的友方（含自己，守衛與祭司也考慮距離） 12 點護盾。",
  "穩健|戰鬥|直接攻擊不會暴擊，也沒有隨機傷害浮動，仍受防禦影響。",
  "霜脈|戰鬥|每戰首次施技讓目標緩速 3 秒，移速降低 40%、攻擊等待延長 40%。",
  "火性|戰鬥|直接攻擊燃燒中的敵人時，傷害提高 16%。",
  "靜心|戰鬥|免疫緩速。自己治療時，超出上限的部分變成受治者的護盾，每次最多 18 點。",
  "救急|戰鬥|生命比例最低的友方（含自己，守衛與祭司也考慮距離）生命低於 35% 時，給予 30 點護盾，每戰一次。",
  "餘震|戰鬥|施放全體攻擊或引雷，且場上有多名敵人時，對主目標追加 1 次 35% 攻擊力傷害。",
  "回聲|戰鬥|每第 2 次施技追加單體 60% 攻擊力傷害。祭司施技後仍有傷者時，改為一名友方回復攻擊力 60% 的生命。",
  "尋蹤|探索|上陣時，營火的精英獎勵可改選 2 金，取代 2 枚碎片。",
  "野外醫護|探索|營火休整時上陣，下一戰全隊各得 12 點護盾。",
  "鍛材識別|探索|上陣時，營火鍛造裝備從 3 金降為 1 金。",
  "藏書|探索|上陣時可在營火解讀石碑，全隊對鹿王的直接傷害提高 8%。",
  "巧手|探索|上陣時，營火將一張 A 移到牌頂只需 1 金，通常要 2 金。",
  "商旅|探索|上陣時，營火重選鍛造圖紙只需 1 金，通常要 2 金。",
  "魯莽|取捨|攻擊力提高 14%，但受到的直接傷害也提高 15%。",
  "脆弱|取捨|生命上限降低 25%。當作素材時，提供雙倍基礎 XP。|基礎",
  "貪能|取捨|技能直接傷害與治療提高 25%，施技後的攻擊等待延長 40%。",
  "疲憊|取捨|開戰前 8 秒攻擊等待延長 30%，之後改為縮短 12%。",
  "誓約束縛|取捨|開戰站位在前排時直接傷害提高 15%，在後排則降低 10%。",
  "斑駁命痕|取捨|當作素材時提供的 XP 減少 30%。選定覺醒後技能直接傷害與治療提高 20%。",
].map((s, id) => {
  const [name, tag, desc, group] = s.split("|");
  return {
    id,
    name,
    tag,
    desc,
    group,
    weight: tag === "探索" ? 5 : tag === "取捨" ? 7 : 10,
  };
});
export const traits = entries.map((e) => e.name + " · " + e.desc);
// A legendary can combine utility and specialization, never two burst multipliers.
export const traitLimit = (q: number) => (q === 3 ? 2 : 1);
export const eliteTrait = (id: number) =>
  [23, 24, 25, 26, 27, 28, 37, 40].includes(id);
const damage = [13, 16, 18, 24, 27, 28, 35, 37, 39, 40];
const speed = [14, 17, 38];
export function compatible(a: number, b: number) {
  return (
    a !== b &&
    (!entries[a].group || entries[a].group !== entries[b].group) &&
    !(eliteTrait(a) && eliteTrait(b)) &&
    ![damage, speed].some((g) => g.includes(a) && g.includes(b))
  );
}
export function rollTraits(
  q: number,
  roll: (n: number) => number,
  training = false,
) {
  const n = traitLimit(q);
  let pool = entries.filter((e) => q >= 2 || !eliteTrait(e.id));
  const ids: number[] = [];
  while (ids.length < n) {
    const candidates =
      training && !ids.length
        ? pool.filter((v) => [0, 1, 2, 7, 8, 9, 12, 36].includes(v.id))
        : pool;
    let p = roll(candidates.reduce((a, b) => a + b.weight, 0));
    const e = candidates.find((v) => (p -= v.weight) < 0)!;
    ids.push(e.id);
    pool = pool.filter((v) => compatible(v.id, e.id));
  }
  return ids;
}
export const seals = [
  "",
  "黑桃 · 物理直接傷害提高 12%。",
  "紅心 · 生命上限與施放的治療量各提高 12%。",
  "梅花 · 每次施技後，回復自身生命上限的 8%。",
  "方塊 · 技能直接傷害與治療提高 18%。",
  "三重 · 每次施技後對主目標追加 2 次傷害，每次為攻擊力的 40%。",
  "天命 · 每戰首次技能的直接傷害與治療提高 60%。",
  "細流 · 每第 4 次攻擊，為一名友方回復其生命上限的 10%，優先照顧生命比例較低者。",
  "雙星 · 暴擊率增加 10 個百分點。",
  "順流 · 攻擊等待縮短 12%。",
  "混沌 · 直接傷害提高 25%，生命上限降低 15%。",
];
import { points, type Rank } from "./hand";
export function covenant(cards: number[]) {
  const ranks = cards.map((c) => ((c % 13) + 1) as Rank);
  if (points(ranks) > 21 || points(ranks) < 18) return 0;
  if (ranks.length === 2 && ranks.includes(1) && Math.max(...ranks) >= 10)
    return 6;
  if (ranks.some((r) => ranks.filter((v) => v === r).length >= 3)) return 5;
  if (cards.length >= 5) return 7;
  for (let i = 0; i < 4; i++)
    if (cards.filter((c) => Math.floor(c / 13) === i).length >= 3) return i + 1;
  if (new Set(ranks).size < cards.length) return 8;
  return ranks.length >= 3 &&
    Math.max(...ranks) - Math.min(...ranks) === ranks.length - 1
    ? 9
    : 0;
}
