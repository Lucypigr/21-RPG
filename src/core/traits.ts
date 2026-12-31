// The first six indices are already present in v1 saves.
export const entries = [
  "餘火|素材|基礎經驗 +50%|基礎",
  "蓄魂|素材|回收 75%（上限 85%）",
  "勤修|成長|承襲經驗 +10%（每人最多 +12）",
  "先鋒|戰鬥|前 5 秒移速加倍",
  "追獵|戰鬥|優先追擊殘血|目標",
  "鏡守|戰鬥|首次承傷減半",
  "誓約信使|素材|可傳主契，免品質與等級門檻",
  "破碎容器|素材|基礎經驗 +80%，生命 −15%|基礎",
  "共鳴血脈|素材|同花命契相同 +10 XP",
  "異域知識|素材|異職 +8 XP|學派",
  "借光|素材|受體下次參戰獲 35 護盾，不疊",
  "遺產匠人|素材|本批刻印省 1 金，限一次",
  "同門|素材|同職 +7 XP|學派",
  "厚積|成長|Lv4 起攻擊 +18%，此前 −5%|曲線",
  "天生靈敏|成長|Lv1–3 行動間隔 −20%，之後 +5%|曲線",
  "倦怠|成長|勝利只得 1 XP",
  "精研|成長|選定首個分支後技能 +12%",
  "羈絆|成長|相鄰友軍存活時行動間隔 −12%|隊形",
  "獨行|成長|無相鄰友軍時傷害 +16%|隊形",
  "堅毅|成長|上次參戰受傷，開場 +25 護盾",
  "銳眼|戰鬥|優先鎖定低甲|目標",
  "護短|戰鬥|每次施技為最弱隊友加 12 護盾",
  "穩健|戰鬥|固定傷害，不暴擊",
  "霜脈|戰鬥|首次施技令目標緩速 3 秒",
  "火性|戰鬥|對燃燒敵人傷害 +25%",
  "靜心|戰鬥|免緩速，治療溢出轉盾最多 18",
  "救急|戰鬥|友方血量低於 35% 加 30 護盾，限一次",
  "餘震|戰鬥|範圍傷害技追加一次 45% 攻擊",
  "回聲|戰鬥|每第二次施技追加一次 60% 攻擊或治療",
  "尋蹤|探索|精英後獎勵可改選 2 金，限一次",
  "野外醫護|探索|休整時全員下戰 +12 護盾",
  "鍛材識別|探索|營火鍛造省 2 金，限一次",
  "藏書|探索|營火石碑解讀鹿王弱點，下戰對王 +8%",
  "巧手|探索|營地換牌省 1 金，限一次",
  "商旅|探索|重選補給省 1 金，限一次",
  "魯莽|取捨|攻擊 +18%，承傷 +15%",
  "脆弱|取捨|基礎經驗 +100%，生命 −25%|基礎",
  "貪能|取捨|技能 +35%，施技後間隔 +40%",
  "疲憊|取捨|前 8 秒間隔 +30%，之後 −18%",
  "誓約束縛|取捨|前排傷害 +15%，後排 −10%",
  "斑駁命痕|取捨|素材經驗 −30%，覺醒技能 +30%",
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
export function rollTraits(q: number, roll: (n: number) => number) {
  const n = q === 0 ? 1 + roll(2) : q === 1 ? 1 + roll(3) : 2 + roll(2);
  let pool = entries.slice();
  const ids: number[] = [];
  while (ids.length < n) {
    let p = roll(pool.reduce((a, b) => a + b.weight, 0));
    const e = pool.find((v) => (p -= v.weight) < 0)!;
    ids.push(e.id);
    pool = pool.filter((v) => v !== e && (!e.group || v.group !== e.group));
  }
  return ids;
}
export const seals = [
  "無契",
  "黑桃 · 物理 +12%",
  "紅心 · 生命與治療 +12%",
  "梅花 · 每次施技回復自身 8%",
  "方塊 · 技能 +18%",
  "三重 · 每次施技追加兩段 40%",
  "天命 · 首次技能 +60%",
  "細流 · 每四次行動回復最弱友軍 10%",
  "雙星 · 暴擊 +10%",
  "順流 · 行動間隔 −12%",
  "混沌 · 傷害 +25%，生命 −15%",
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
