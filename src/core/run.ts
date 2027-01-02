import { maxXP, form, eligible } from "./mastery";
import { power, mapAction } from "./atlas";
import { heroAction, summonRank, tidy, canReplace } from "./squad";
import { edit, hasNode, validateTrace, type Trace } from "./eternal";
import {
  embark,
  type Voyage,
  hasRelic,
  validVoyage,
  travel,
  ready,
  endNode,
  fork,
  enemies,
  beasts,
} from "./voyage";
import { starters, poolFor, introduction, canPromote, careers } from "./career";
import { formation, freeSpawn, validField } from "./field";
import { rollTraits, entries, traitLimit } from "./traits";
import {
  level,
  inherit,
  milestones,
  thresholds,
  roster,
  role,
  equipment,
  hasTeam,
  slots,
  tags,
} from "./build";
export { level, gain } from "./build";
export { traits } from "./traits";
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
  "誓盾破鋒",
  "霜刻賢者",
  "荊毒弩使",
  "磐石壁壘",
  "泉靈醫者",
  "月潮劍客",
  "雷紋行者",
  "巡夜斥候",
  "銀誓衛士",
  "旅燈牧者",
  "荒原斬者",
  "幽影召魂者",
  "星矢射手",
  "熔甲護衛",
  "餘暉祈者",
];
export const jobs = ["劍士", "法師", "遊俠", "守衛", "祭司"];
export const skills = [
  "雙斬 · 對同一名敵人連斬 2 次，每次造成攻擊力 100% 的傷害。",
  "焰潮 · 對全體敵人各造成攻擊力 155% 的傷害，並點燃 3.75 秒，每秒受 3 點傷害。",
  "穿心 · 對單一敵人造成攻擊力 260% 的傷害。",
  "鐵壁 · 對單一敵人造成攻擊力 100% 的傷害。蓄力起嘲諷 2.8 秒，受到的直接傷害減少 55%。",
  "曙光 · 為一名受傷友方恢復攻擊力 300% 的生命。全員滿血時改對單一敵人造成 100% 攻擊力傷害。",
  "撕咬",
  "音爆",
  "骨箭",
  "裂地",
  "幽冕雷暴",
  "盾反 · 單體 125% 攻擊力傷害，自身獲得 15 點護盾。接著嘲諷 2.2 秒，期間直接減傷 55%，每次受到直接攻擊後存活便以攻擊力 80% 反擊。",
  "寒潮 · 對全體敵人各造成 110% 攻擊力傷害，緩速 3 秒，移速降低 40%、攻擊等待延長 40%。",
  "荊棘 · 單體 180% 攻擊力傷害。依敵人生命上限等比例增傷，每 20 點增加 1 個百分點，最高 245%。另使其中毒 8 秒，每秒受 4 點傷害。",
  "石牢 · 單體 90% 攻擊力傷害，自身獲得 35 點護盾。蓄力起嘲諷 4.6 秒，直接減傷 55%。",
  "清泉 · 為最多 2 名友方各恢復攻擊力 180% 的生命，解除流血、燃燒、中毒和緩速。首位目標回滿後，另對單一敵人造成 85% 攻擊力傷害。",
  "月浪 · 對全體敵人各造成 115% 攻擊力傷害。自身回復相當於攻擊力 70% 的生命，每名敵人再加 30%，最多回復 190%。",
  "引雷 · 依序打擊 3 次，分別造成攻擊力 115%、88%、61% 的傷害。敵人不足 3 名時從第一名開始重複攻擊。",
  "夜襲 · 先降低單一敵人 15 點護甲，持續 5.5 秒。再造成 175% 攻擊力傷害，目標生命低於 45% 時改為 340%。",
  "銀誓 · 單體 115% 攻擊力傷害，自身獲得 18 點護盾。蓄力起嘲諷 2.8 秒，直接減傷 55%。出手後為一名隊友擋下嘲諷期間的直接攻擊。",
  "引路 · 全隊加速 3.1 秒，攻擊等待縮短 25%。為一名友方恢復攻擊力 170% 的生命，並對單一敵人造成 60% 攻擊力傷害。",
  "裂創 · 單體 170% 攻擊力傷害。目標中毒或生命低於 45% 時改為 300%。另使其流血 4.5 秒，每秒受 5 點傷害。",
  "影僕 · 單體 135% 攻擊力傷害，給一名友方 15 點護盾。召喚影僕 6 秒，每秒對首名存活敵人造成 42% 攻擊力傷害。",
  "星落 · 對全體敵人各造成 135% 攻擊力傷害，再對主目標追加 1 次 60% 攻擊力傷害。",
  "熔爐 · 全體敵人各受 85% 攻擊力傷害並燃燒 4.5 秒，每秒受 3 點傷害。蓄力起嘲諷 2.8 秒，直接減傷 55%。期間受到直接攻擊時點燃攻擊者 5 秒，每秒受 3 點傷害。",
  "返照 · 每戰可復活一名未復活過的隊友，回復其 35% 生命。不能復活時，為全隊各恢復攻擊力 100% 的生命，並對單一敵人造成 65% 攻擊力傷害。與不屈共用復活機會。",
];
export const quality = ["普通", "精良", "史詩", "傳說"];
export const rates = [
  [850, 140, 9, 1],
  [700, 260, 37, 3],
  [500, 400, 90, 10],
  [250, 500, 220, 30],
];
export const minimum = (s: Pick<Run, "hands">) => 2 + s.hands;
// Mix the point-specific base distribution towards a bounded premium pool.
// Integer cumulative cutoffs keep every displayed percentage exact.
export function chances(points: number, stake: number) {
  const base = rates[points - 18];
  const extra = Math.max(0, stake - 2);
  const weight = extra ** 2 / (extra ** 2 + 81);
  const mix = (n: number, cap: number) => Math.round(n + (cap - n) * weight);
  const shift = points - 18;
  const legendary = mix(base[3], 130 + shift * 35);
  const epic = mix(base[2] + base[3], 510 + shift * 80);
  const rare = mix(1000 - base[0], 910 + shift * 25);
  return [1000 - rare, rare - epic, epic - legendary, legendary];
}
// Total earned is monotone. Subtract cumulative costs instead of spending a second balance.
export const cost = [0, 8, 28];
export type Growth = { version: 1; earned: number; rank: number };
export const permanent = (g: Growth) => g.earned - cost[g.rank];
export const validGrowth = (g: Growth) =>
  g?.version === 1 &&
  Number.isInteger(g.rank) &&
  g.rank >= 0 &&
  g.rank < cost.length &&
  Number.isSafeInteger(g.earned) &&
  g.earned >= cost[g.rank] &&
  g.earned <= Number.MAX_SAFE_INTEGER - 100 &&
  g.earned % 2 === 0;
export function upgrade(s: Run, rank: number) {
  const g = s.growth;
  if (
    !validGrowth(g) ||
    rank !== g.rank + 1 ||
    rank >= cost.length ||
    g.earned < cost[rank] ||
    s.phase === "fight"
  )
    return false;
  g.rank = rank;
  s.rev++;
  return true;
}
export function unlockCamp(s: Run) {
  if (s.node >= 2 && s.slots[3] === -1) s.slots[3] = 0;
  if (s.node >= 3) {
    if (s.slots[7] === -1) s.slots[7] = 0;
    if (!s.flags.includes("魂爐")) {
      s.flags.push("魂爐");
      s.embers = 4;
    }
  }
}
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
  initial?: number;
  mastery?: number;
  escort?: number;
  practice?: boolean;
  spark?: boolean;
  t: number;
  extra?: number[];
  favorite?: boolean;
  mark?: number;
  chaos?: boolean;
  borrow?: boolean;
  scar?: boolean;
  path?: number[];
  locked: boolean;
  hurt: boolean;
  birth: number[];
};
function extension(seed: number) {
  return {
    trace: undefined as Trace | undefined,
    careerVersion: 1,
    field: formation(),
    gold: 4,
    flags: [] as string[],
    embers: 0,
    guarded: false,
    supply: 3 + ((seed >>> 0) % 21),
    ledger: [] as {
      cmd: string;
      to: number;
      ids: number[];
      amount: number;
      second?: number;
      shared?: number;
      affix?: number;
      lost: number;
      items: number[];
      seal: number;
    }[],
    log: "",
    replay: "",
  };
}
export function start(
  seed: number,
  k: number,
  long = false,
  previous?: Growth,
) {
  if (previous && !validGrowth(previous)) throw Error("Invalid growth");
  if (!starters.some((id) => id === k)) throw Error("Unavailable starter");
  const s = {
    ...extension(seed),
    growth: previous
      ? { ...previous }
      : { version: 1 as const, earned: 0, rank: 0 },
    voyage: long ? embark() : (undefined as Voyage | undefined),
    version: 1,
    seed,
    streams: { deck: seed ^ 38745, recruit: seed ^ 76539, trait: seed ^ 955 },
    rev: 0,
    node: 0,
    gold: 20,
    wagerVersion: 1,
    hands: 0,
    stake: 0,
    shards: 0,
    fails: 0,
    serial: 0,
    deck: Array.from({ length: 52 }, (_, i) => i),
    discard: [] as number[],
    hand: [] as number[],
    offers: [] as Hero[],
    party: [] as Hero[],
    slots: [0, 0, 0, -1, 0, 0, 0, -1],
    gear: [0, ...Array(equipment.length - 1).fill(-1)] as number[],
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
  const [t, ...extra] = rollTraits(
    q,
    (n) => roll(s, "trait", n),
    s.trace?.squad.trained === true &&
      hasNode(s, 24) &&
      !s.trace.squad.trainingSpent,
  );
  const rank = summonRank(s);
  return {
    id: ++s.serial,
    k,
    q,
    t,
    extra,
    xp: thresholds[rank],
    ...(rank ? { initial: thresholds[rank] } : {}),
    hurt: false,
    locked: false,
    birth: [...s.hand],
  };
}
function join(s: Run, h: Hero) {
  s.party.push(h);
  let i = [0, 3].includes(role(h.k)) ? 0 : 4;
  i = s.slots.indexOf(0, i);
  if (i < 0) i = s.slots.indexOf(0);
  if (i >= 0) {
    s.field[i] = freeSpawn(s, i);
    s.slots[i] = h.id;
  }
}
export const rank = (id: number) => ((id % 13) + 1) as Rank;
export const score = (s: Run) => points(s.hand.map(rank));
function reveal(s: Run, n: number) {
  if (s.deck.length < n) {
    const top = s.deck;
    s.deck = s.discard;
    s.discard = [];
    shuffle(s);
    s.deck.push(...top);
  }
}
function draw(s: Run) {
  if (s.trace?.seen) s.trace.seen--;
  if (!s.deck.length) {
    s.deck = s.discard;
    s.discard = [];
    shuffle(s);
  }
  s.hand.push(s.deck.pop()!);
}
function settle(s: Run) {
  const e = s.trace;
  const near = e && hasNode(s, 7) && score(s) === 22 && e.round >= e.nearAt;
  if (e) {
    e.pending = false;
    e.seen = 0;
    if (near) {
      s.shards++;
      e.nearAt = e.round + 3;
    }
  }
  s.hands++;
  const result = outcome(s.hand.map(rank));
  const ok = result === "summon" || result === "choice";
  if (result === "shard") s.shards += hasRelic(s, 6) ? 2 : 1;
  const cup =
    result === "bust" && hasRelic(s, 1) && s.voyage!.lastBust !== s.node;
  if (cup) {
    s.voyage!.lastBust = s.node;
    s.shards++;
  }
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
  if (e && result === "bust" && power(s, 9) && e.atlas.refund !== s.node) {
    e.atlas.refund = s.node;
    s.gold++;
    s.note += " · 退 1 金";
  }
  if (result === "shard" && power(s, 10)) {
    const h = s.party.find((h) => h.hurt);
    if (h) h.hurt = false;
  }
  if (ok || pity) {
    s.fails = 0;
    s.hits++;
    if (pity) s.note += " · 保底";
    let r = roll(s, "recruit", 1000);
    const q = pity
      ? 0
      : chances(score(s), s.stake).findIndex((w) => (r -= w) < 0);
    s.offers = recruit(
      s,
      q,
      result === "choice"
        ? 3
        : 1 +
            Number(!pity && score(s) === 18 && hasRelic(s, 0)) +
            Number(!pity && s.hand.length >= 5 && hasNode(s, 9)),
    );
    if (
      !pity &&
      s.voyage?.edits.some(([, op, id]) => op === 15 && s.hand.includes(id))
    )
      for (const hero of s.offers) hero.spark = true;
  }
  if (ok)
    for (const h of s.offers) {
      if (power(s, 8) && s.hand.length >= 4) h.xp += 35;
      if (
        power(s, 11) &&
        s.hand.filter((id) => Math.floor(id / 13) === 1).length >= 2
      )
        h.borrow = true;
    }
  if (near) s.note += " · 差一點 碎片 +1";
  if (cup || (result === "shard" && hasRelic(s, 6))) s.note += " · 遺物碎片 +1";
  s.note += " · 注 " + s.stake + " 金";
  s.discard.push(...s.hand);
  s.hand = [];
  s.phase = s.offers.length ? "offer" : "map";
}
function recruit(s: Run, q: number, count: number) {
  const pool = poolFor(s.node);
  const guest = introduction(s);
  const t = s.trace?.squad;
  const job = t && hasNode(s, 22) && pool.includes(t.job) ? t.job : undefined;
  if (t && job !== undefined) t.job = -2;
  if (t) t.fresh = 0;
  const offers = Array.from({ length: count }, (_, i) => {
    // Keep the same number of RNG draws, even for a guaranteed introduction.
    const index = roll(s, "recruit", pool.length);
    const fixed =
      i === 0 && job !== undefined
        ? job
        : guest !== undefined && pool.includes(guest)
          ? guest
          : undefined;
    if (fixed === guest && guest !== undefined) s.flags.push("初遇" + guest);
    const pick = fixed === undefined ? index : pool.indexOf(fixed);
    return create(s, pool.splice(pick, 1)[0], q);
  });
  if (t?.trained) t.trainingSpent = true;
  return offers;
}
export function act(
  s: Run,
  a: string,
  x = a === "deal" ? minimum(s) : 0,
  y = 0,
  approved = false,
): boolean {
  const e = s.trace;
  if (e?.edit && s.phase === "map") {
    if (a !== "imprint" || !edit(s, x, y)) return false;
    if (x === 1) {
      shuffle(s);
    }
    return true;
  }
  if (s.phase === "map" && e) {
    const mapResult = mapAction(s, a, x);
    if (mapResult !== undefined) {
      if (mapResult) s.rev++;
      return mapResult;
    }
    const result = heroAction(s, a, x, y, (n) => roll(s, "trait", n));
    if (result !== undefined) {
      if (result) s.rev++;
      return result;
    }
  }
  if (
    a === "carrier" &&
    e?.enabled &&
    s.phase === "map" &&
    s.party.some((h) => h.id === x)
  ) {
    e.carrier = e.carrier === x ? 0 : x;
    s.rev++;
    return true;
  }
  if (s.phase === "hand") {
    if (e?.pending) {
      if (
        a === "undoBust" &&
        !e.modified &&
        e.undos < 1 + Number(hasNode(s, 8))
      ) {
        e.pending = false;
        e.modified = true;
        e.undos++;
        s.discard.push(s.hand.pop()!);
      } else if (a === "acceptBust") settle(s);
      else return false;
    } else if (a === "peek" && e && hasNode(s, 0) && e.round >= e.peekAt) {
      e.seen = hasNode(s, 1) ? 2 : 1;
      reveal(s, e.seen);
      e.peekAt = e.round + (hasNode(s, 4) ? 2 : 3);
    } else if (
      a === "skipTop" &&
      e?.seen &&
      !e.modified &&
      hasNode(s, 2) &&
      s.gold >= 2
    ) {
      s.gold -= 2;
      s.discard.push(s.deck.pop()!);
      e.seen--;
      e.modified = true;
    } else if (
      a === "flipTop" &&
      e?.seen === 2 &&
      !e.modified &&
      hasNode(s, 3)
    ) {
      const i = s.deck.length - 1;
      [s.deck[i], s.deck[i - 1]] = [s.deck[i - 1], s.deck[i]];
      e.modified = true;
    } else {
      if (
        a === "replaceCard" &&
        e &&
        hasNode(s, 5) &&
        !e.modified &&
        e.round >= e.replaceAt &&
        score(s) < 21
      ) {
        const removed = s.hand.pop()!;
        draw(s);
        s.discard.push(removed);
        e.modified = true;
        e.replaceAt = e.round + 3;
      } else if (a === "draw") draw(s);
      else if (a !== "stand") return false;
      if (
        score(s) > 21 &&
        e &&
        !e.modified &&
        hasNode(s, 6) &&
        e.undos < 1 + Number(hasNode(s, 8))
      )
        e.pending = true;
      else if (a === "stand" || score(s) >= 21) settle(s);
    }
  } else if (s.phase === "offer" && a === "pick" && s.offers[x]) {
    const h = s.offers[x];
    join(s, h);
    if (e && hasNode(s, 20) && !e.squad.rerolled) e.squad.fresh = h.id;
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

    if (!ready(s)) {
      if (!travel(s, a, x, y)) return false;
      s.rev++;
      return true;
    }
    switch (a) {
      case "arrange":
        s.field = formation();
        break;
      case "deal":
        if (
          !Number.isSafeInteger(x) ||
          x < minimum(s) ||
          x > s.gold ||
          s.party.length >= slots(s) + 6
        )
          return false;
        if (e) e.squad.fresh = 0;
        s.gold -= x;
        s.stake = x;
        s.draws++;
        if (e) {
          e.modified = false;
          e.seen = 0;
        }
        s.phase = "hand";
        draw(s);
        draw(s);
        if (score(s) === 21) settle(s);
        break;
      case "redeem":
        if (s.shards < 3 || s.party.length >= slots(s) + 6) return false;
        s.shards -= 3;
        s.offers = recruit(s, 0, 1);
        s.note = "碎片兌換";
        s.phase = "offer";
        break;
      case "outfit": {
        if (!fork(s)) return false;
        let count = 0;
        s.gear.forEach((owner, i) => {
          if (owner !== 0) return;
          const target = s.slots.find(
            (id) =>
              id > 0 && !s.gear.some((v, j) => j % 3 === i % 3 && v === id),
          );
          if (target) {
            s.gear[i] = target;
            count++;
          }
        });
        if (!count) return false;
        s.note = "已為上陣英雄穿戴 " + count + " 件裝備";
        break;
      }
      case "favorite":
        if (!h) return false;
        h.favorite = !h.favorite;
        break;
      case "master": {
        if (!h || !eligible(h) || form(y)?.[1] !== h.k) return false;
        h.mastery = y;
        s.note = "二轉 · " + form(y)![2];
        break;
      }
      case "escort": {
        if (
          !h ||
          h.mastery !== 120 ||
          h.id === y ||
          !s.slots.includes(x) ||
          !s.slots.includes(y) ||
          y <= 0
        )
          return false;
        if (h.escort === y) delete h.escort;
        else h.escort = y;
        break;
      }
      case "promote": {
        if (!h || !canPromote(h) || !careers(h.k).includes(y)) return false;
        h.k = y;
        s.note = names[y] + " · 轉職完成";
        break;
      }
      case "branch": {
        if (!h || h.k < 10 || ![1, 2].includes(y)) return false;
        const step = h.path?.length || 0;
        if (h.practice || step >= 3 || level(h.xp) < milestones[step])
          return false;
        h.path = [...(h.path || []), y];
        if (step < 2) h.practice = true;
        break;
      }
      case "challenge":
        if (s.node !== 4) return false;
        s.guarded = !s.guarded;
        s.note = s.guarded ? "親衛挑戰 · 六敵圍攻" : "恢復普通鹿王戰";
        break;
      case "camp": {
        const a = activities(s).find((v) => v.id === x);
        if (!a || s.gold < a.cost) return false;
        s.gold -= a.cost;
        s.flags.push(a.key);
        s.note = a.name;
        switch (x) {
          case 3:
            s.gear[s.supply] = 0;
            break;
          case 4:
            s.supply = 3 + ((s.supply - 3 + 10) % 21);
            break;
          case 5: {
            const i = s.deck.findIndex((c) => rank(c) === 1);
            if (i >= 0) s.deck.push(...s.deck.splice(i, 1));
            break;
          }
          case 6:
            s.gold += 2;
            break;
          case 7:
            s.shards += 2;
            break;
          case 8:
            break;
        }
        break;
      }
      case "lock":
        if (!h) return false;
        h.locked = !h.locked;
        break;
      case "gear":
        if (!h || !(s.gear[y] >= 0)) return false;
        const off = s.gear[y] === x;
        s.gear = s.gear.map((v, i) =>
          i === y ? (off ? 0 : x) : i % 3 === y % 3 && v === x ? 0 : v,
        );
        break;
      case "move": {
        if (!h || !(s.slots[y] >= 0)) return false;
        const old = s.slots.indexOf(x);
        if (!s.slots[y]) s.field[y] = freeSpawn(s, y);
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
        return inherit(s, x, [y], 0, approved, s.rev);
      case "go":
        if (e) e.squad.fresh = 0;
        if (s.node === 3) {
          if (hasTeam(s, 30)) s.flags.push("醫護");
          s.node++;
          s.party.forEach((v) => (v.hurt = false));
          s.gold += 8;
          s.note = "營火休整 · 全員復原，金 +8 · 底注延續";
        } else s.phase = "fight";
        break;
      default:
        return false;
    }
  } else return false;
  tidy(s);
  s.rev++;
  return true;
}

export function activities(s: Run) {
  const offers: { id: number; key: string; name: string; cost: number }[] = [];
  const add = (id: number, key: string, name: string, cost: number) => {
    if (!s.flags.includes(key)) offers.push({ id, key, name, cost });
  };
  if (s.node === 3 || s.node === 4) {
    if (!s.flags.includes("裝備")) {
      add(3, "裝備", "鍛造 " + equipment[s.supply], hasTeam(s, 31) ? 1 : 3);
      add(4, "刷新", "重選鍛造圖紙", hasTeam(s, 34) ? 1 : 2);
    }
    if (s.deck.some((c) => rank(c) === 1))
      add(5, "巧手", "將牌庫一張 A 換至頂端", hasTeam(s, 33) ? 1 : 2);
    if (hasTeam(s, 32)) add(8, "藏書", "解讀石碑 · 對鹿王 +8%", 0);
    if (!s.flags.includes("精英")) {
      add(7, "精英", "精英遺物 · 碎片 +2", 0);
      if (hasTeam(s, 29)) add(6, "精英", "尋蹤 · 改領 2 金", 0);
    }
  }
  return offers;
}
export function restore(raw: string): Run {
  const old = JSON.parse(raw);
  // Retire both legacy flags before the next save so refunds cannot stack.
  const { chaosReady, chaosSpent, tickets, ...journey } = old;
  const s: Run = { ...extension(old.seed), ...journey };
  const legacy = old.growth === undefined;
  if (legacy) s.growth = { version: 1, earned: 0, rank: 0 };
  if (!validGrowth(s.growth)) throw Error("Invalid growth");
  const valid = (x: number) => Number.isSafeInteger(x) && x >= 0;
  if (old.wagerVersion === undefined) {
    if (!valid(tickets) || !valid(s.gold)) throw Error("Invalid purse");
    // Sum of 2,3,...,n+1. In-flight legacy hands were already paid.
    s.gold +=
      (tickets * (tickets + 3)) / 2 + (s.phase === "hand" ? tickets : 0);
    s.wagerVersion = 1;
    s.hands = 0;
    s.stake = s.phase === "hand" ? 2 : 0;
    if (typeof s.note === "string" && s.note.includes("券"))
      s.note = s.note.replace(/[^·，]*券[^·，]*/g, "舊額度已折金");
  } else if (tickets !== undefined) throw Error("Mixed purse");
  const ids = new Set(s.party.map((h) => h.id));
  const cards = [...s.deck, ...s.hand, ...s.discard];
  const occupied = s.slots.filter((v) => v > 0);
  if (
    s.version !== 1 ||
    s.wagerVersion !== 1 ||
    s.hands > s.draws ||
    s.hands > Number.MAX_SAFE_INTEGER - 3 ||
    s.gold > Number.MAX_SAFE_INTEGER - 1000 ||
    (s.phase === "hand" && s.stake < minimum(s)) ||
    s.careerVersion !== 1 ||
    !validField(s.field, s.slots) ||
    !["map", "fight", "report", "won", "lost", "hand", "offer"].includes(
      s.phase,
    ) ||
    !s.party.length ||
    s.slots.some((i) => i < 0 && i !== -1) ||
    !valid(s.embers) ||
    s.embers > 4 ||
    !valid(s.supply) ||
    s.supply < 3 ||
    s.supply >= equipment.length ||
    !valid(s.hits) ||
    !valid(s.draws) ||
    !valid(s.fed) ||
    !valid(s.fails) ||
    s.fails > 3 ||
    !Array.isArray(s.ledger) ||
    !Array.isArray(s.flags) ||
    !Number.isInteger(s.seed) ||
    ![s.streams.deck, s.streams.recruit, s.streams.trait].every(
      Number.isInteger,
    ) ||
    [s.note, s.log, s.summary].some(
      (v) => typeof v !== "string" || v.includes("<"),
    ) ||
    s.ledger.some(
      (row) =>
        ![row.to, row.amount, row.lost, ...row.ids, ...row.items].every(valid),
    ) ||
    s.gear.some(
      (id, i) =>
        id > 0 && s.gear.some((v, j) => j < i && j % 3 === i % 3 && v === id),
    ) ||
    (s.node === (s.voyage ? endNode : 5)) !== (s.phase === "won") ||
    (s.phase === "fight" && s.node === 3) ||
    (s.phase === "hand") !== s.hand.length >= 2 ||
    (s.phase === "offer") !== s.offers.length > 0 ||
    new Set(s.offers.map((h) => h.id)).size !== s.offers.length ||
    ids.size !== s.party.length ||
    s.slots.length !== 8 ||
    !occupied.length ||
    occupied.length !== new Set(occupied).size ||
    occupied.some((i) => !ids.has(i)) ||
    ![s.gold, s.shards, s.stake, s.hands, s.rev, s.serial, s.node].every(
      valid,
    ) ||
    !validateTrace(s) ||
    (s.trace &&
      s.phase === "hand" &&
      (s.trace.pending
        ? score(s) <= 21 || points(s.hand.slice(0, -1).map(rank)) >= 21
        : score(s) >= 21)) ||
    !validVoyage(s, cards) ||
    cards.some((c) => !valid(c) || c >= 52) ||
    ![3, equipment.length].includes(s.gear.length) ||
    s.gear.some((i) => i !== 0 && i !== -1 && !ids.has(i)) ||
    [...s.party, ...s.offers].some(
      (h) =>
        !valid(h.id) ||
        !h.id ||
        h.id > s.serial ||
        !roster.includes(h.k) ||
        !valid(h.xp) ||
        (h.initial !== undefined &&
          (![25, 60].includes(h.initial) ||
            h.initial > h.xp ||
            h.initial > thresholds[summonRank(s)])) ||
        (h.practice !== undefined && typeof h.practice !== "boolean") ||
        (h.spark !== undefined && typeof h.spark !== "boolean") ||
        (h.extra !== undefined && !Array.isArray(h.extra)) ||
        (!legacy &&
          (tags(h).length > traitLimit(h.q) ||
            new Set(tags(h)).size !== tags(h).length)) ||
        h.xp > maxXP ||
        (h.mastery !== undefined &&
          (form(h.mastery)?.[1] !== h.k ||
            h.xp < maxXP ||
            h.path?.length !== 3 ||
            !!h.practice ||
            !ids.has(h.id))) ||
        (h.escort !== undefined &&
          (h.mastery !== 120 ||
            !ids.has(h.escort) ||
            !s.slots.includes(h.id) ||
            !s.slots.includes(h.escort) ||
            h.id === h.escort)) ||
        !valid(h.q) ||
        h.q > 3 ||
        !Array.isArray(h.birth) ||
        h.birth.some((c) => !valid(c) || c >= 52) ||
        !valid(h.mark ?? 0) ||
        (h.mark ?? 0) > 10 ||
        (h.path?.length ?? 0) > 3 ||
        h.path?.some(
          (v, i) => ![1, 2].includes(v) || level(h.xp) < [3, 5, 8][i],
        ) ||
        tags(h).some((t) => !valid(t) || !entries[t]),
    ) ||
    (s.phase === "offer" && !s.offers.length) ||
    s.offers.some((h) => ids.has(h.id))
  )
    throw Error("Invalid journey");
  const orders = s.trace?.squad;
  if (orders) {
    const fresh = s.party.find((h) => h.id === orders.fresh);
    if (
      (orders.fresh && (!fresh || s.phase !== "map" || !hasNode(s, 20))) ||
      (orders.choice &&
        (!fresh ||
          !canReplace(fresh, orders.choice.slot, orders.choice.next))) ||
      (orders.job >= 0 &&
        (!hasNode(s, 22) || !poolFor(s.node).includes(orders.job))) ||
      (orders.trainingSpent && !orders.trained) ||
      (orders.lethal && !hasNode(s, 29))
    )
      throw Error("Invalid squad");
  }
  // Older heroes keep their original first affixes in stored order. Never touch RNG or re-grant XP.
  if (legacy)
    for (const h of [...s.party, ...s.offers]) {
      if (h.extra)
        h.extra = [...new Set(h.extra.filter((id) => id !== h.t))].slice(
          0,
          traitLimit(h.q) - 1,
        );
    }
  if (chaosReady === true && !chaosSpent) {
    if (!valid(s.gold + 2)) throw Error("Invalid journey");
    s.gold += 2;
    if (s.note?.includes("下次爆牌")) s.note = "未使用的補給已退回 2 金";
  }
  if (old.wagerVersion === undefined) unlockCamp(s);
  while (s.gear.length < equipment.length) s.gear.push(-1);
  return s;
}

export const opponents = (s: Run) =>
  fork(s)
    ? enemies(s).map((i) => beasts[i][1])
    : s.guarded && s.node === 4
      ? [9, 6, 7, 5, 8, 5]
      : foes[s.node];
