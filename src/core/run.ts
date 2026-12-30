import { points, outcome, type Rank } from "./hand";
export const names = [
  "燼刃",
  "火漆術師",
  "青羽獵手",
  "鐵杉守望",
  "晨禱者",
  "夜狼",
  "翼魔",
  "枯骨弩手",
  "赤角屠夫",
  "幽冕鹿王",
];
export const jobs = ["劍士", "魔法師", "遊俠", "守衛", "祭司"];
export const skills = [
  "雙斬 · 連擊兩次",
  "焰潮 · 灼擊全體",
  "穿心 · 追擊弱敵",
  "鐵壁 · 嘲諷減傷",
  "曙光 · 治療傷者",
  "撕咬",
  "音爆",
  "骨箭",
  "裂地",
  "幽冕雷暴",
];
export const traits = [
  "餘火 · 素材基礎經驗 +50%",
  "蓄魂 · 回收率 75%",
  "勤修 · 承襲 +10%",
  "先鋒 · 加速接敵",
  "追獵 · 鎖定傷者",
  "鏡守 · 首擊減半",
];
export const quality = ["普通", "稀有", "史詩", "傳奇"];
export const rates = [
  [850, 140, 9, 1],
  [700, 260, 37, 3],
  [500, 400, 90, 10],
  [250, 500, 220, 30],
];
export const items = ["月刃 · 攻擊 +5", "杉甲 · 生命 +45", "星環 · 攻速 +25%"];
export const route = [
  "林間小徑",
  "斷橋伏擊",
  "赤角隘口",
  "旅人營火",
  "月蝕王庭",
];
export const foes = [[5], [6, 7], [8, 5], [], [9, 6, 7]];
export type Hero = {
  id: number;
  k: number;
  q: number;
  xp: number;
  t: number;
  locked: boolean;
  hurt: boolean;
  birth: number[];
};
export function start(seed: number, k: number) {
  const s = {
    version: 1,
    seed,
    streams: { deck: seed ^ 38745, recruit: seed ^ 76539, trait: seed ^ 955 },
    rev: 0,
    node: 0,
    tickets: 3,
    shards: 0,
    fails: 0,
    serial: 0,
    deck: Array.from({ length: 52 }, (_, i) => i),
    discard: [] as number[],
    hand: [] as number[],
    offers: [] as Hero[],
    party: [] as Hero[],
    slots: [0, 0, 0, -1, 0, 0, 0, -1],
    gear: [0, -1, -1],
    phase: "map" as
      | "map"
      | "hand"
      | "offer"
      | "fight"
      | "report"
      | "won"
      | "lost",
    note: "召喚同伴，或帶著月刃出發。",
    summary: "",
    fed: 0,
    draws: 0,
    hits: 0,
  };
  shuffle(s);
  join(s, create(s, k, 0));
  return s;
}
export type Run = ReturnType<typeof start>;
function roll(s: Run, key: keyof Run["streams"], n: number) {
  s.streams[key] = (Math.imul(s.streams[key], 1664525) + 1013904223) >>> 0;
  return Math.floor((s.streams[key] / 4294967296) * n);
}
function shuffle(s: Run) {
  for (let i = s.deck.length - 1; i > 0; i--) {
    const j = roll(s, "deck", i + 1);
    [s.deck[i], s.deck[j]] = [s.deck[j], s.deck[i]];
  }
}
function create(s: Run, k: number, q: number): Hero {
  return {
    id: ++s.serial,
    k,
    q,
    t: roll(s, "trait", traits.length),
    xp: 0,
    hurt: false,
    locked: false,
    birth: [...s.hand],
  };
}
function join(s: Run, h: Hero) {
  s.party.push(h);
  let i = [0, 3].includes(h.k) ? 0 : 4;
  i = s.slots.indexOf(0, i);
  if (i < 0) i = s.slots.indexOf(0);
  if (i >= 0) s.slots[i] = h.id;
}
export const rank = (id: number) => ((id % 13) + 1) as Rank;
export const score = (s: Run) => points(s.hand.map(rank));
export const level = (xp: number) =>
  [0, 25, 60, 110, 180, 270, 380, 520].filter((x) => xp >= x).length;
export function gain(to: Hero, from: Hero) {
  const base = [10, 18, 30, 50][from.q] * (from.t === 0 ? 1.5 : 1);
  return Math.min(
    520 - to.xp,
    Math.floor(
      (base + Math.floor(from.xp * (from.t === 1 ? 0.75 : 0.6))) *
        (to.t === 2 ? 1.1 : 1),
    ),
  );
}
function draw(s: Run) {
  if (!s.deck.length) {
    s.deck = s.discard;
    s.discard = [];
    shuffle(s);
  }
  s.hand.push(s.deck.pop()!);
}
function settle(s: Run) {
  const result = outcome(s.hand.map(rank));
  const ok = result === "summon" || result === "choice";
  if (result === "shard") s.shards++;
  s.fails = ok ? 0 : s.fails + 1;
  const pity = s.fails === 4;
  s.note =
    score(s) +
    " 點 · " +
    (result === "bust"
      ? "爆牌"
      : result === "shard"
        ? "碎片 +1"
        : ok
          ? "召喚成功"
          : "未能召喚");
  if (ok || pity) {
    s.fails = 0;
    s.hits++;
    if (pity) s.note += " · 保底";
    let r = roll(s, "recruit", 1000);
    const q = pity ? 0 : rates[score(s) - 18].findIndex((w) => (r -= w) < 0);
    const pool = [0, 1, 2, 3, 4];
    s.offers = Array.from({ length: result === "choice" ? 3 : 1 }, () =>
      create(s, pool.splice(roll(s, "recruit", pool.length), 1)[0], q),
    );
  }
  s.discard.push(...s.hand);
  s.hand = [];
  s.phase = s.offers.length ? "offer" : "map";
}
export function act(s: Run, a: string, x = 0, y = 0): boolean {
  if (s.phase === "hand") {
    if (a === "draw") draw(s);
    else if (a !== "stand") return false;
    if (a === "stand" || score(s) >= 21) settle(s);
  } else if (s.phase === "offer" && a === "pick" && s.offers[x]) {
    const h = s.offers[x];
    join(s, h);
    s.note =
      quality[h.q] +
      " · " +
      names[h.k] +
      (s.slots.includes(h.id) ? " 已上陣" : " 加入候補");
    s.offers = [];
    s.phase = "map";
  } else if (s.phase === "report" && a === "next") {
    s.phase = "map";
  } else if (s.phase === "map") {
    const h = s.party.find((v) => v.id === x);
    const f = s.party.find((v) => v.id === y);
    switch (a) {
      case "deal":
        if (!s.tickets || s.party.length >= 12) return false;
        s.tickets--;
        s.draws++;
        s.phase = "hand";
        draw(s);
        draw(s);
        if (score(s) === 21) settle(s);
        break;
      case "redeem":
        if (s.shards < 3 || s.party.length >= 12) return false;
        s.shards -= 3;
        s.offers = [create(s, roll(s, "recruit", 5), 0)];
        s.note = "碎片兌換";
        s.phase = "offer";
        break;
      case "lock":
        if (!h) return false;
        h.locked = !h.locked;
        break;
      case "gear":
        if (!h || !(s.gear[y] >= 0)) return false;
        s.gear[y] = s.gear[y] === x ? 0 : x;
        break;
      case "move": {
        if (!h || !(s.slots[y] >= 0)) return false;
        const old = s.slots.indexOf(x);
        if (old >= 0) s.slots[old] = s.slots[y];
        s.slots[y] = x;
        break;
      }
      case "bench":
        if (
          !h ||
          !s.slots.includes(x) ||
          s.slots.filter((v) => v > 0).length <= 1
        )
          return false;
        s.slots[s.slots.indexOf(x)] = 0;
        break;
      case "feed":
        if (!h || !f || h === f || f.locked || !gain(h, f)) return false;
        s.note = names[h.k] + " 承襲 +" + gain(h, f) + " XP";
        h.xp += gain(h, f);
        s.fed++;
        s.gear = s.gear.map((v) => (v === y ? 0 : v));
        s.slots = s.slots.map((v) =>
          v === y ? (s.slots.includes(x) ? 0 : x) : v,
        );
        s.party = s.party.filter((v) => v !== f);
        break;
      case "go":
        if (s.node === 3) {
          s.node++;
          s.party.forEach((v) => (v.hurt = false));
          s.tickets += 2;
          s.note = "營火休整 · 全員復原，召喚券 +2";
        } else s.phase = "fight";
        break;
      default:
        return false;
    }
  } else return false;
  s.rev++;
  return true;
}
