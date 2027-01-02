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
 <h3>牌組 · ${s.deck.length + s.discard.length} 張</h3><p>${Array.from({ length: 13 }, (_, i) => cardLabel(i).slice(1) + "×" + s.deck.concat(s.discard).filter((id) => id % 13 === i).length).join("　")}</p>
 ${v.edits.map(([, k, id]) => runes[k][0] + " " + cardLabel(id)).join(" · ")}
 ${codex()}</div>`;
}
export function roads(s: Run, op: number) {
  const v = s.voyage!,
    side = v.side;
  const head = (text: string, content: string) =>
    `<section class="roads"><div class="horizon"><b>${text}</b><small>${s.gold} 金　${s.shards} 碎片</small></div>${content}</section>`;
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
        `<small>先探索，再整隊戰鬥。岔路影響下次險路，選定後無法更換。</small>`,
    );
  }
  const type = service(s, side);
  const pass = button("pass", "繼續前進", "不花費，放棄這次機會");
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
          stamp(
            c.reward >= 20 ? c.reward - 20 : type === "奇遇" ? id : c.reward,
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
