import { level, role, milestones } from "./build";
import type { Hero, Run } from "./run";

export const starters = [0, 1, 2] as const;
export const careers = (k: number) =>
  [10, 15, 20].map((base) => base + role(k));
export const canPromote = (h: Hero) => h.k < 5 && level(h.xp) >= milestones[0];
export const poolFor = (node: number) =>
  Array.from({ length: 3 + Math.min(2, node) }, (_, i) => i);
export const introduction = (s: Run) => {
  const k = s.node + 2;
  return (k === 3 || k === 4) &&
    !s.flags.includes("初遇" + k) &&
    !s.party.some((h) => role(h.k) === k)
    ? k
    : undefined;
};
// Indexed by the original hero IDs. Descriptions mirror the existing battle effects.
export const routes: Record<number, string> = {
  10: "適合缺前排的隊伍，能反擊但不能攻擊全體",
  15: "敵人越多回復越多，超過四名不再增加",
  20: "搭配荊毒弩使可提早打出高傷害，沒有護盾",
  11: "減慢敵人接近後排的速度，單次傷害較低",
  16: "單挑能集中三擊，多敵時傷害分散",
  21: "適合持久戰，護盾保人，傷害需時間累積",
  12: "適合高生命上限的敵人，缺少群攻",
  17: "隊友的物理攻擊也能受益，對低護甲目標幫助較少",
  22: "適合清雜兵，缺少破甲與持續傷害",
  13: "適合保護後排，需治療支援長戰",
  18: "適合保護單一主力，自己承傷增加",
  23: "適合被圍攻，不能代替隊友承傷",
  14: "適合解除持續傷害，一次最多照顧兩人",
  19: "適合快攻隊，單次治療量偏低",
  24: "適合高壓戰，復活當次沒有群療",
};
