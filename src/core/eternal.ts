import type { Run } from "./run";
import { change, forgeable } from "./voyage";

export const nodes = [
  ["作弊！", "每 3 個備戰回合可偷看下一張牌。", 20, -1],
  ["再看一張", "偷看時同時看見第二張牌。", 50, 0],
  ["不要這張", "偷看後可付 2 金棄掉牌堆頂牌。", 55, 0],
  ["偷換順序", "偷看後可交換頂端兩張牌。", 100, 1],
  ["熟能生巧", "偷看冷卻縮短到 2 個備戰回合。", 100, 2],
  ["換一張！", "每 3 個備戰回合可替換最後一張手牌，仍可能爆牌。", 20, -1],
  ["不算！", "每局一次，爆牌時可棄掉肇事牌，保留原注。", 55, 5],
  ["差一點", "剛好 22 點並接受爆牌時，單局碎片 +1。冷卻 3 回合。", 50, 5],
  ["再給一次機會", "每局可取消兩次爆牌。", 100, 6],
  ["五張也行", "至少五張達 18～20 點時，同品質候選 +1，僅選一人。", 100, 7],
  ["換個花色", "開局可改一張牌的花色。各改牌效果共用一次機會。", 20, -1],
  ["加一減一", "可改一張 2～10 的數字牌，牌階 +1 或 −1。", 50, 10],
  ["多一張", "可複製一張牌加入本局牌庫。", 55, 10],
  ["少一張", "可從本局牌庫移除一張牌。", 100, 12],
  ["再改一次", "五境遠征擊敗鹿王後，再獲一次改牌機會。", 100, 11],
] as const;
export type Wallet = {
  version: 1;
  earned: number;
  owned: number[];
  active: string;
  seed: number;
};
export const emptyWallet = (): Wallet => ({
  version: 1,
  earned: 0,
  owned: [],
  active: "",
  seed: 0,
});
export const balance = (w: Wallet) =>
  w.earned - w.owned.reduce((a, i) => a + nodes[i][2], 0);
export function buy(w: Wallet, i: number) {
  const n = nodes[i];
  if (
    !Number.isInteger(i) ||
    !n ||
    w.owned.includes(i) ||
    (n[3] !== -1 && !w.owned.includes(n[3])) ||
    balance(w) < n[2]
  )
    return false;
  w.owned.push(i);
  return true;
}
const nat = (x: number) => Number.isSafeInteger(x) && x >= 0;
export function wallet(raw: string | null) {
  if (!raw) return emptyWallet();
  const w: Wallet = JSON.parse(raw);
  if (
    w.version !== 1 ||
    !nat(w.earned) ||
    typeof w.active !== "string" ||
    !Number.isInteger(w.seed) ||
    !Array.isArray(w.owned)
  )
    throw Error("Invalid wallet");
  const check = { ...w, owned: [] as number[] };
  for (const i of w.owned) if (!buy(check, i)) throw Error("Invalid purchase");
  return check;
}
export function begin(id: string, skills: number[], enabled: boolean) {
  return {
    id,
    skills: [...skills],
    enabled,
    round: 0,
    progress: 0,
    died: false,
    carrier: 0,
    worked: 0,
    peekAt: 0,
    replaceAt: 0,
    nearAt: 0,
    undos: 0,
    seen: 0,
    modified: false,
    pending: false,
    edit: skills.includes(10),
    changes: [] as [number, number, number][],
    receipt: undefined as number[] | undefined,
  };
}
export type Trace = ReturnType<typeof begin>;
export const hasNode = (s: Run, i: number) => !!s.trace?.skills.includes(i);
export function payout(e: Trace) {
  const base = 10 + e.progress;
  const path = Math.round(base * 0.5),
    safe = Math.round(base * (e.died ? 0.5 : 0.8)) - path;
  const bonus = e.worked ? Math.floor(base * 0.2) : 0;
  return [path, safe, bonus, path + safe + bonus];
}
export function claim(w: Wallet, s: Run) {
  const e = s.trace;
  if (
    !e ||
    !e.id ||
    !e.round ||
    e.receipt ||
    w.active !== e.id ||
    w.seed !== s.seed ||
    !["lost", "won"].includes(s.phase)
  )
    return false;
  e.receipt = payout(e);
  w.earned += e.receipt[3];
  w.active = "";
  return true;
}
export function allowed(e: Trace, k: number, id: number) {
  if (!nat(id) || id >= 52 || !Number.isInteger(k)) return false;
  const skill =
    k === 0
      ? 13
      : k === 1
        ? 12
        : k === 2 || k === 3
          ? 11
          : k >= 4 && k <= 7
            ? 10
            : -1;
  return (
    e.skills.includes(skill) && (skill !== 11 || (id % 13 >= 1 && id % 13 <= 9))
  );
}
export function edit(s: Run, k: number, id: number) {
  const e = s.trace;
  if (!e?.edit || s.phase !== "map") return false;
  if (k !== -1) {
    if (!allowed(e, k, id) || !forgeable(s, id, k)) return false;
    const pile = s.deck.includes(id) ? s.deck : s.discard;
    const at = pile.indexOf(id);
    if (k === 0) pile.splice(at, 1);
    else if (k === 1) s.deck.push(id);
    else pile[at] = change(id, k);
    e.changes.push([s.node, k, id]);
  }
  e.edit = false;
  s.rev++;
  return true;
}
export function validateTrace(s: Run) {
  const e = s.trace;
  if (e === undefined) return true;
  if (
    !e ||
    typeof e.id !== "string" ||
    e.id.length > 80 ||
    ![e.enabled, e.died, e.pending, e.modified, e.edit].every(
      (v) => typeof v === "boolean",
    ) ||
    !Array.isArray(e.skills) ||
    !Array.isArray(e.changes) ||
    ![
      e.round,
      e.progress,
      e.worked,
      e.carrier,
      e.peekAt,
      e.replaceAt,
      e.nearAt,
      e.undos,
      e.seen,
    ].every(nat)
  )
    return false;
  const w = { ...emptyWallet(), earned: 5000 };
  if (
    !e.skills.every((i) => buy(w, i)) ||
    e.round > 33 ||
    e.progress > 250 ||
    e.undos > Number(hasNode(s, 6)) + Number(hasNode(s, 8)) ||
    e.seen > 2 ||
    e.seen > s.deck.length ||
    e.changes.length > 2
  )
    return false;
  if (
    e.edit &&
    (!hasNode(s, 10) ||
      !["map", "report"].includes(s.phase) ||
      ![0, 5].includes(s.node) ||
      e.changes.some(([n]) => n === s.node) ||
      (s.node === 5 && (!s.voyage || !hasNode(s, 14))))
  )
    return false;
  if (
    e.pending &&
    (s.phase !== "hand" || e.modified || !hasNode(s, 6) || s.hand.length < 3)
  )
    return false;
  if (
    e.receipt &&
    (!["lost", "won"].includes(s.phase) ||
      JSON.stringify(e.receipt) !== JSON.stringify(payout(e)))
  )
    return false;
  return e.changes.every(
    ([n, k, id], i) =>
      n <= s.node &&
      ((n === 0 && i === 0) ||
        (n === 5 &&
          !!s.voyage &&
          hasNode(s, 14) &&
          (!i || e.changes[0][0] === 0))) &&
      allowed(e, k, id),
  );
}
