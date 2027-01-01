import { level, role } from "./build";
import type { Hero, Run } from "./run";

export const starters = [0, 1, 2] as const;
export const careers = (k: number) =>
  [10, 15, 20].map((base) => base + role(k));
export const canPromote = (h: Hero) => h.k < 5 && level(h.xp) >= 3;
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
export const routes: Record<number, [string, string]> = {
  10: ["反擊前鋒", "適合缺坦隊，靠受擊反擊，群傷較少"],
  15: ["吸血橫掃", "適合多敵戰，最多按四敵回血，單挑收益低"],
  20: ["流血斬殺", "適合首領戰，敵人殘血時最強，缺乏自保"],
  11: ["群體控場", "替脆弱後排爭取時間，爆發較低"],
  16: ["連鎖爆發", "適合快速清場，多敵時傷害分散"],
  21: ["影僕護援", "適合持久戰，護盾保人，傷害需時間累積"],
  12: ["劇毒消耗", "敵人血量上限越高越痛，缺少群攻"],
  17: ["破甲追擊", "適合物理隊，對低甲目標收益小"],
  22: ["穿射群攻", "適合清雜兵，缺少破甲與持續傷害"],
  13: ["嘲諷重盾", "適合保護後排，需治療支援長戰"],
  18: ["代受傷害", "適合保護單一主力，自己承傷增加"],
  23: ["火盾反燒", "適合被圍攻，不能代替隊友承傷"],
  14: ["雙療淨化", "適合對抗灼傷和流血，群療範圍有限"],
  19: ["全隊加速", "適合快攻隊，單次治療量偏低"],
  24: ["復甦群療", "適合高壓戰，每名祈者只能救援一次"],
};
