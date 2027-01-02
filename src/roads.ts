import { mark, gearArt } from "./pixel";

import { treasures, powers, owns, power } from "./core/atlas";
import { glyph } from "./eternal-ui";
import { equipment } from "./core/build";
import { names, opponents, type Run } from "./core/run";
import { hasTeam } from "./core/build";
import {
  area,
  beasts,
  boss,
  cardLabel,
  change,
  choices,
  depth,
  elite,
  enemies,
  events,
  gearOffer,
  forgeable,
  forgeCost,
  hasRelic,
  incident,
  lands,
  marker,
  relics,
  runes,
  service,
  steps,
} from "./core/voyage";
import { storage, prefix } from "./trial";
import "./roads.css";
const treasureArt = (id: number) =>
  mark((["guard", "star", "skull", "boot"] as const)[id], "#ffcf74", true);
const recordKey = prefix + "fc-atlas-v1";
function discoveries() {
  try {
    const ids = JSON.parse(storage.getItem(recordKey) || "[]");
    if (Array.isArray(ids))
      return new Set<string>(
        ids.filter((k) => typeof k === "string" && /^[ermf]\d+$/.test(k)),
      );
  } catch {}
  return new Set<string>();
}
export function remember(s: Run) {
  const v = s.voyage;
  if (!v) return;
  const ids = discoveries();
  if (s.phase === "fight" && s.node < 5)
    opponents(s).forEach((k) => ids.add("f" + k));
  if (s.phase === "fight" && s.node >= 5)
    enemies(s).forEach((i) => ids.add("m" + i));
  v.visits.forEach((i) => ids.add("e" + i));
  v.artifacts.forEach((i) => ids.add("r" + i));
  try {
    storage.setItem(recordKey, JSON.stringify([...ids]));
  } catch {}
}
export const monster = (i: number) =>
  `<i class="beast ${i >= 19 ? "arch" : ""}" role="img" aria-label="${beasts[i][0]}" style="--row:${i}"></i>`;
const stamp = (i: number) => `<i class="sigil" style="--glyph:${i % 15}"></i>`;
const relic = (i: number) =>
  `<div class="loreLine">${stamp(i)}<span><b>${relics[i][0]}</b>　${relics[i][1]}</span></div>`;
export function codex() {
  const seen = discoveries();
  const count = (prefix: string) =>
    [...seen].filter((k) => k.startsWith(prefix)).length;
  return `<details class="archives"><summary>遠征圖鑑　魔物 ${count("m") + count("f")}/28 · 遺物 ${count("r")}/15</summary>
 <p>${names
   .slice(5, 10)
   .filter((_, i) => seen.has("f" + (i + 5)))
   .join("、")}</p>
 ${beasts.map(([name, , skill, tip], i) => (seen.has("m" + i) ? `<div class="loreLine">${monster(i)}<span><b>${name} · ${skill}</b><br>${tip}</span></div>` : "")).join("")}
 ${relics.map((_, i) => (seen.has("r" + i) ? relic(i) : "")).join("")}
 <p>奇遇 ${count("e")}/15　${
   events
     .filter((_, i) => seen.has("e" + i))
     .map((e) => e[0])
     .join("、") || "在岔路作出選擇即可記錄"
 }</p></details>`;
}
const button = (
  a: string,
  title: string,
  body: string,
  art = "",
  disabled = false,
) =>
  `<button data-act="${a}" ${disabled ? "disabled" : ""}>${art}<span><b>${title}</b><small>${body}</small></span></button>`;
export function roadMap(s: Run) {
  const v = s.voyage!;
  return `<div class="chronicle">${lands.map((l, i) => `<div class="landmark ${i === area(s) ? "here" : ""}" style="background-image:url(./art/${i ? "view" + i : "causeway"}.png)"><b>${l}</b><small>${i < area(s) ? "已通過" : i === area(s) ? marker(s) : "未抵達"}</small></div>`).join("")}
 <p>旅途紀錄　${v.history.map((x, i) => (i % steps === 0 ? " │ " : "") + (i % steps === steps - 1 ? "冠" : x ? "◆" : "◇")).join("")}　◇ 穩健　◆ 險路</p>
 <h3>遺物 · ${v.artifacts.length}</h3>${v.artifacts.map(relic).join("") || "通過鹿王後可選第一件遺物"}
 ${s.trace?.atlas.relics.map((i) => "<p>" + treasureArt(i) + treasures[i].join(" · ") + "</p>").join("") ?? ""}
 ${s.trace?.atlas.powers.map((i) => "<p>" + powers[i].join(" · ") + "</p>").join("") ?? ""}
 <h3>牌組 · ${s.deck.length + s.discard.length} 張</h3><p>${Array.from({ length: 13 }, (_, i) => cardLabel(i).slice(1) + "×" + s.deck.concat(s.discard).filter((id) => id % 13 === i).length).join("　")}</p>
 ${v.edits.map(([, k, id]) => runes[k][0] + " " + cardLabel(id)).join(" · ")}
 ${codex()}</div>`;
}
export function roads(s: Run, op: number) {
  const v = s.voyage!,
    side = v.side;
  const head = (text: string, content: string) =>
    `<section class="roads"><div class="horizon"><b>${text}</b><small>${mark("ring")}${s.gold} 金　${mark("gem", "#c8afff")}${s.shards}</small></div>${content}</section>`;
  if (side < 0) {
    const option = (x: number) => {
      const pack = enemies(s, x),
        hard = elite(s, x),
        chief = beasts[pack[0]];
      return button(
        "road:" + x,
        service(s, x) +
          "　·　" +
          (boss(s) ? "首領" : hard ? "精英" : "遭遇") +
          " +" +
          (boss(s) ? 25 : hard ? 17 + Number(hasRelic(s, 11)) * 6 : 11) +
          " 金",
        chief[0] +
          "等 " +
          pack.length +
          " 敵 · " +
          chief[3] +
          (hard ? " · 掉裝" : "") +
          (depth(s) < 5
            ? " · 下一險路 " +
              service(
                {
                  ...s,
                  node: s.node + 1,
                  voyage: { ...v, history: v.history.concat(x) },
                },
                1,
              )
            : ""),
        monster(pack[0]),
      );
    };
    return head(
      boss(s) ? "王座前的營地" : "選擇路線",
      `<div class="forkrail">${Array.from({ length: steps }, (_, i) => `<span class="${i === depth(s) ? "now" : i < depth(s) ? "past" : ""}">${i === steps - 1 ? "王" : i + 1}</span>`).join("")}</div>` +
        option(0) +
        (boss(s) ? "" : option(1)) +
        `<small>先探索、再整隊 · 選定後不可更換，會影響下次險路</small>`,
    );
  }
  const type = service(s, side);
  const pass = button(
    "pass",
    "繼續前進",
    power(s, 15) ? "放棄服務 · 得 2 金" : "不花費，放棄這次機會",
  );
  const special = [
    "旅行商人",
    "交換商人",
    "封印寶藏",
    "星夜秘店",
    "寶箱怪",
  ].indexOf(type);
  if (special >= 0) {
    const stock = choices(s);
    const shopIcon = (id: number) => {
      if (id >= 300)
        return (
          '<canvas width="160" height="240" data-card="' +
          ((id - 300) % 52) +
          '"></canvas>'
        );
      if (special === 1) return gearArt(gearOffer(s));
      if (id === 100) return mark("heal", "#7ce4ac");
      if (id === 101 || id === 102) return mark("gem", "#bdaaff");
      if (id === 103) return mark("guard", "#78caff");
      if (id === 104) return monster(13);
      return treasureArt(id - 105);
    };
    const art =
      special === 4
        ? monster(13)
        : special === 2
          ? glyph(37)
          : merchant(special);
    return head(
      type,
      `<div class="caravan">${art}<span>${["補給 · 限選一件", "只收未穿戴的裝備。", "選擇代價，或帶著封印迎戰。", "限選一件", "箱裡有動靜，金牙會吞盾。"][special]}</span></div>` +
        (stock
          .map((c, i) =>
            button(
              "take:" + i,
              c.name,
              c.detail,
              shopIcon(c.reward),
              s.gold < c.price,
            ),
          )
          .join("") || "<small>沒有可交換的裝備。</small>") +
        pass,
    );
  }
  if (type === "命牌工坊") {
    if (op < 0)
      return head(
        type,
        `<small>本次限改一張，保留至本局結束。牌庫 44～60 張，同牌最多 3 張，同點最多 8 張。</small><div class="runeGrid">${runes.map(([name, ,], k) => button("rune:" + k, name, forgeCost(s, k) + " 金 · " + runes[k][1], stamp(k), s.gold < forgeCost(s, k))).join("")}</div>` +
          pass,
      );
    const pile = s.deck.concat(op === 13 || op === 14 ? [] : s.discard);
    return head(
      runes[op][0] + " · " + forgeCost(s, op) + " 金",
      button("rune:-1", "‹ 返回工坊", runes[op][1]) +
        `<small>點牌立即鍛造 · 先改未抽牌，灰色不可改</small><div class="runeGrid">${[
          ...new Set(pile),
        ]
          .sort((a, b) => a - b)
          .map((id) => {
            const result = change(id, op);
            return button(
              "forge:" + op + ":" + id,
              cardLabel(id) + " ×" + pile.filter((i) => i === id).length,
              result < 0
                ? "移除"
                : result === id
                  ? runes[op][0]
                  : "→ " + cardLabel(result),
              `<canvas width="160" height="240" data-card="${id}"></canvas>`,
              !forgeable(s, id, op),
            );
          })
          .join("")}</div>`,
    );
  }
  const cost = hasRelic(s, 9) ? 0 : hasTeam(s, 34) ? 1 : 2;
  const id = incident(s);
  return head(
    type === "奇遇" ? events[id][0] : type,
    choices(s)
      .map((c, i) =>
        button(
          "take:" + i,
          c.name,
          c.detail,
          c.reward === 4 && gearOffer(s) >= 0
            ? gearArt(gearOffer(s))
            : c.reward === 9
              ? mark("heal", "#84e8ac")
              : c.reward === 14
                ? mark("sword")
                : c.reward === 7
                  ? mark("bolt")
                  : stamp(
                      c.reward >= 20
                        ? c.reward - 20
                        : type === "奇遇"
                          ? id
                          : c.reward,
                    ),
          s.gold < c.price || (c.reward === 15 && !s.shards),
        ),
      )
      .join("") +
      (type === "神秘商人" && !v.roll && s.gear.filter((g) => g < 0).length >= 2
        ? button(
            "refresh",
            "更換裝備 · " + cost + " 金",
            "每間店限一次",
            "",
            s.gold < cost,
          )
        : "") +
      pass,
  );
}

// Small portraits drawn on a 24px grid. Cloak and trade badge identify each shop.
function merchant(kind: number) {
  const [trim, cloth, light] =
    kind === 0
      ? ["#ffdf86", "#98492a", "#e98e45"]
      : kind === 1
        ? ["#8dfedc", "#206070", "#4ab493"]
        : ["#fac8ff", "#633688", "#ae6be4"];
  return `<svg class="vendor" viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true">
 <path fill="#100f22" d="M4 19h2v-4H4v-4H2V8h3V5h3V3h4V1h7v3h-3v2h2v2h3v3h-2v5h-2v2h3v2h2v4H2v-3h2z"/>
 <path fill="${cloth}" d="M6 8h2V6h2V4h3V2h5v1h-3v3h2v2h2v2H6zM5 11h2v4h2v2h6v-2h2v-4h1v5h-2v2h3v2h2v3H3v-2h2v-2h3v-2H6v-2H5z"/>
 <path fill="${light}" d="M8 8V6h2V4h3V3h2v1h-2v2h-2v2zM4 21h2v-2h3v2H7v2H4zM15 19h3v2h2v2h-3v-2h-2z"/>
 <path fill="${trim}" d="M3 9h17v1H3zM7 7h10v1H7zM8 17h2v1h4v-1h2v2h-2v1h-4v-1H8zM11 20h2v3h-2z"/>
 <path fill="#ffe899" d="M8 12h2v2H8zM14 12h2v2h-2z"/>
 <path fill="#fffada" d="M13 6h1V4h1v2h1v1h-1v1h-1V7h-1z"/>
 </svg>`;
}
export function mapPrize(s: Run) {
  const m = s.trace!.atlas;
  const loot = !!m.loot.length;
  return `<div class="mapGift"><section><header>${glyph(loot ? 37 : 34)}<small>${loot ? "精英戰利品" : "第三境 · 永凍山脈"}</small></header>
 <h2>${loot ? "選擇裝備" : m.second ? "再帶走一項？" : "選擇旅途能力"}</h2>
 <p>${loot ? "選一件收進背包" : m.second ? "兩個都想要 · 本局限一次" : "保留至本局結束 · 可從路線遺物查看"}</p>
 ${loot ? m.loot.map((i) => button("loot:" + i, equipment[i].split(" · ")[0], equipment[i].split(" · ")[1], gearArt(i))).join("") : m.offers.map((i) => button("boon:" + i, powers[i][0], powers[i][1], glyph([40, 27, 37, 15, 17, 25, 29, 26, 9, 6, 7, 10, 18, 28, 36, 35, 38, 20, 42, 47, 45, 43][i]))).join("")}
 ${m.second ? button("enough", "只帶一項", "繼續前進") : !loot && !m.rerolled && owns(s, 32) ? button("again", "重抽", "重新抽取整批 · 本局限一次", glyph(32)) : ""}</section></div>`;
}
