/// <reference types="vite/client" />
import { maxXP, forms, form, options, eligible } from "./core/mastery";
import { risks, modes } from "./core/atlas";
import { mapPrize } from "./roads";
import { summonRank, adjacent, tidy, canReplace, replace } from "./core/squad";
import type { Division } from "./core/build";
import {
  starters,
  careers,
  routes,
  canPromote,
  poolFor,
  introduction,
} from "./core/career";
import { trial, storage, meter, prefix, bootstrapPreview } from "./trial";
import eight from "../tests/saves/goal2-eight.json?raw";
let trialStats = "";
// Mix roles across four disposable battles. No demo state is read by campaigns.
const demoOrder = [120, 109, 103, 117, 119, 110, 106, 127];
const demoForms = [
  ...demoOrder.map((m) => form(m)!),
  ...forms.filter((f) => !demoOrder.includes(f[0])),
];
const demoGroups = Math.ceil(demoForms.length / 8);
const group =
  Math.abs(
    parseInt(new URLSearchParams(location.search).get("group") || "0", 10) || 0,
  ) % demoGroups;
import {
  zone,
  enemyPoint,
  place,
  type Point,
  radius,
  inside,
  distance,
  neighbor,
} from "./core/field";
import { activities, restore } from "./core/run";
import { stats, attackRange } from "./core/battle";
import {
  equipment,
  roster,
  branches,
  mainSeal,
  tags,
  slots,
  role,
  thresholds,
  milestones,
  furnace,
  earnedXP,
  worn,
  xpParts,
  preview,
  inherit,
  itemName,
} from "./core/build";
import { entries, seals, eliteTrait } from "./core/traits";

import "./style.css";
import "./expedition.css";
import "./dark-ages.local.css";
import "./court.css";

import "./summon.css";
import { codex, monster, remember, roadMap, roads } from "./roads";
import {
  area,
  beasts,
  boss,
  depth,
  enemies,
  fork,
  lands,
  marker,
  ready,
  hasRelic,
} from "./core/voyage";
let night = false;
let shortRun = false,
  rune = -1;

import { cards, present, skip, paintHand } from "./summon";
import {
  act,
  start,
  rank,
  level,
  gain,
  score,
  quality,
  route,
  opponents,
  items,
  skills,
  names,
  jobs,
  chances,
  minimum,
  upgrade,
  permanent,
  cost,
  type Run,
  type Hero,
} from "./core/run";
import { bustOdds } from "./core/hand";
import { finish } from "./core/battle";
import { stage } from "./stage";
import { settings } from "./settings";
import { pulse, reduced } from "./preferences";
import { muted, unlock, toggle, sound } from "./sound";

import {
  tree,
  bindTree,
  welcome,
  editor,
  skillBar,
  glyph,
  camera,
} from "./eternal-ui";
import {
  begin,
  buy,
  claim,
  emptyWallet,
  hasNode,
  wallet,
} from "./core/eternal";
const purseKey = prefix + "fatecards-eternal-v1";
let purse = emptyWallet(),
  purseRaw: string | null = null,
  intro = 0,
  focusMark = -1,
  operation = 4,
  cardPick = -1;
import "./pixel.css";
import { mark, jobArt, gearArt, skillArt, summary, bindHints } from "./pixel";
const main = document.querySelector("main")!;
bindHints(main);

const key = prefix + "fatecards-act1-v1";
let raw: string | null = null,
  s: Run,
  view = "home",
  selected = 0,
  player: ReturnType<typeof stage>,
  busy = false;
function error() {
  main.innerHTML =
    "<section>存檔無法讀寫，已停止操作。請保留原始資料並檢查瀏覽器儲存空間或版本。</section>";
}
function save() {
  if (storage.getItem(key) !== raw || storage.getItem(purseKey) !== purseRaw) {
    location.reload();
    return false;
  }
  try {
    const next = JSON.stringify(s);
    const prior = raw ? JSON.parse(raw) : null;
    if (
      raw &&
      !trial &&
      prior.party?.every((h: Hero) => h.xp <= 520 && !h.mastery) &&
      s.party.some((h) => h.xp > 520 || h.mastery) &&
      !storage.getItem(key + "-before-mastery")
    )
      storage.setItem(key + "-before-mastery", raw);
    if (
      raw &&
      prior.wagerVersion === undefined &&
      storage.getItem(key + "-before-wager") === null
    )
      storage.setItem(key + "-before-wager", raw);
    if (
      raw &&
      prior.chaosReady === true &&
      storage.getItem(key + "-before-refund") === null
    )
      storage.setItem(key + "-before-refund", raw);
    if (
      raw &&
      !Object.hasOwnProperty.call(prior, "careerVersion") &&
      storage.getItem(key + "-before-career") === null
    )
      storage.setItem(key + "-before-career", raw);
    if (
      raw &&
      !Object.hasOwnProperty.call(prior, "field") &&
      !storage.getItem(key + "-before-field")
    )
      storage.setItem(key + "-before-field", raw);
    if (
      raw &&
      !Object.hasOwnProperty.call(prior, "ledger") &&
      !storage.getItem(key + "-before-g02")
    )
      storage.setItem(key + "-before-g02", raw);
    if (
      raw &&
      s.voyage &&
      !prior.voyage &&
      !storage.getItem(key + "-before-g03")
    )
      storage.setItem(key + "-before-g03", raw);
    if (raw && !prior.growth && !storage.getItem(key + "-before-growth"))
      storage.setItem(key + "-before-growth", raw);
    if (
      raw &&
      !prior.trace &&
      s.trace &&
      !storage.getItem(key + "-before-eternal")
    )
      storage.setItem(key + "-before-eternal", raw);
    if (
      raw &&
      prior.trace &&
      !prior.trace.squad &&
      !storage.getItem(key + "-before-heroes")
    )
      storage.setItem(key + "-before-heroes", raw);
    if (
      raw &&
      prior.trace &&
      !prior.trace.atlas &&
      !storage.getItem(key + "-before-map")
    )
      storage.setItem(key + "-before-map", raw);
    // Journal only transactions that change both records. A crash after writing
    // the run leaves an exact matching snapshot for recovery, never a new credit.
    const updated = JSON.stringify(purse);
    const changes =
      !trial && updated !== (purseRaw ?? JSON.stringify(emptyWallet()));
    if (changes)
      storage.setItem(
        purseKey + "-journal",
        JSON.stringify({ before: purseRaw, after: updated, next }),
      );
    storage.setItem(key, next);
    if (changes) {
      storage.setItem(purseKey, updated);
      purseRaw = updated;
      localStorage.removeItem(purseKey + "-journal");
    }
    remember(s);
    raw = next;
    return true;
  } catch {
    error();
    return false;
  }
}
window.addEventListener("storage", (e) => {
  if (!trial && (e.key === key || e.key === purseKey)) location.reload();
});
const img = (k: number) => `<img src="./art/unit${k}.png" alt="${names[k]}">`;
const btn = (a: string, label: string, c = "", disabled = false) =>
  `<button data-act="${a}" class="${c}" ${disabled ? "disabled" : ""}>${label}</button>`;
const primary = (a: string, label: string, d = false) =>
  btn(a, label, "primary", d);
const textCard = (n: number) =>
  "♠♥♣♦"[Math.floor(n / 13)] +
  ["A", 2, 3, 4, 5, 6, 7, 8, 9, 10, "J", "Q", "K"][n % 13];
const icon = (i: number) =>
  `<i class="ico" style="--i:${i}" aria-hidden="true"></i>`;
const audioButton = () =>
  btn(
    "mute",
    icon(12) + "<span>" + (muted ? "靜音" : "音效") + "</span>",
    "mute " + (muted ? "off" : ""),
  );
const mute = () =>
  '<div class="controls">' +
  audioButton() +
  btn(
    "settings",
    '<svg aria-label="設定" role="img" class="cog" viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="#996443" d="M6 2h4v2h3v2h2v5h-2v2h-3v3H6v-3H3v-2H1V6h2V4h3z"/><path fill="#ffdc90" d="M6 0h4v3h1V2h3v3h-1v1h3v4h-3v1h1v3h-3v-1h-1v2H6v-2H5v1H2v-3h1v-1H0V6h3V5H2V2h3v1h1z"/><path fill="#182036" d="M6 4h4v1h1v1h1v4h-1v1h-1v1H6v-1H5v-1H4V6h1V5h1z"/><path fill="#8df3d4" d="M6 6h4v4H6z"/></svg>',
    "settings",
  ) +
  "</div>";
const title = (name: string, a = "back") =>
  `<header>${btn(a, icon(11) + "<span>" + (a === "home" ? "首頁" : "返回") + "</span>", "back")}<h2>${name}</h2>${mute()}</header>`;
const rule = (t: string) => `<div class="rule">${t}</div>`;
const hero = (id: number) => s.party.find((h) => h.id === id)!;
const look = (h: Hero) => form(h.mastery)?.[2] ?? names[h.k];
const figure = (h: Hero) =>
  h.mastery
    ? `<i class="wanderer veteran" role="img" aria-label="${look(h)}" style="background-image:url(./art/forms/${h.mastery}-idle.png);background-size:800% 100%;background-position-y:0"></i>`
    : actor(h.k);
const portrait = (h: Hero) =>
  h.mastery
    ? `<img src="./art/forms/${h.mastery}-face.png" alt="${look(h)}">`
    : img(h.k);
const label = (h: Hero) => look(h) + " #" + h.id;
const crew = () => s.slots.filter((v) => v > 0).map(hero);
const actor = (k: number) =>
  `<i role="img" aria-label="${names[k]}" class="wanderer" style="--job:${k}"></i>`;
const face = (k: number) => `<div class="face">${img(k)}</div>`;
function journey() {
  if (fork(s))
    return (
      '<div class="journey">' +
      lands
        .map(
          (name, i) =>
            '<span class="' +
            (i === area(s) ? "here" : i < area(s) ? "visited" : "") +
            '">' +
            icon([0, 3, 1, 5, 8][i]) +
            name.slice(-2) +
            "</span>",
        )
        .join("") +
      "</div>"
    );

  return (
    '<div class="journey" aria-label="冒險進度">' +
    route
      .map(
        (name, i) =>
          '<span class="' +
          (i < s.node ? "visited" : i === s.node ? "here" : "") +
          '">' +
          icon([0, 3, 1, 5, 8][i]) +
          name.slice(0, 2) +
          "</span>",
      )
      .join("") +
    "</div>"
  );
}
const motes = () =>
  '<div class="motes">' +
  Array.from(
    { length: 14 },
    (_, i) =>
      `<i style="left:${(i * 31) % 98}%;top:${30 + i * 5}%;animation-delay:-${i * 0.52}s"></i>`,
  ).join("") +
  "</div>";
const crest = `<svg viewBox="0 0 240 48" class="crest" aria-hidden="true"><defs><path id="wing" d="M101 23 90 14H5L23 18H83L90 22H35L53 26H80L86 30H59L73 34H92L105 26ZM88 11 93 6 98 11 93 16Z"/></defs><use href="#wing"/><use href="#wing" transform="translate(240 0) scale(-1 1)"/><path fill="none" stroke="currentColor" stroke-width="2" d="m120 3 18 20-18 20-18-20Z"/><path d="m120 7 3 13 10 3-10 3-3 12-3-12-10-3 10-3Z"/></svg>`;
function home() {
  return `<article class="home">${motes()}<aside>${mute().replace(audioButton(), "")}</aside>
<div class="logo"><div class="sigil"><i>♠</i><i>♦</i><i>♣</i></div>${crest}<h1>命牌</h1><h2>無盡征途</h2><small>FATECARDS</small></div>
<div class="vanguard">${[2, 0, 1].map(actor).join("")}</div><footer>${view === "menu" ? '<small class="save-line">' + (s.phase === "won" ? "冒險完成" : s.phase === "lost" ? "旅途終止" : fork(s) ? marker(s) : route[s.node]) + "　·　旅伴 " + s.party.length + " 人</small>" + primary("continue", "繼續旅程") + btn("new", "新冒險") + btn("home", "返回", "back") : primary(raw ? "playMenu" : "new", mark("sword") + "遊玩") + (purse.earned ? btn("eternal", glyph(48) + " 永痕") : "")}</footer></article>`;
}
const purpose = ["近戰", "遠程", "遠程", "近戰", "遠程"];
const tier = (q: number) => `<span class="tier q${q}">${quality[q]}</span>`;
const typeOfHit = (k: number) => ([1, 4].includes(role(k)) ? "魔法" : "物理");
function ability(k: number, first = false, m?: number) {
  return `<div class="ability">${skillArt(k)}<span>${first ? "首擊及" : ""}每 3 擊</span><p>${summary(k, m)}</p></div>`;
}
function ordinary(k: number) {
  return `<div class="ordinary">${jobArt(k)}<span>普攻</span><p>單體 100% · ${typeOfHit(k)}</p></div>`;
}
function hintRow(title: string, text: string) {
  return (
    '<details class="hint"><summary>' +
    title +
    "</summary><p>" +
    text +
    "</p></details>"
  );
}
function moveInfo(h: Pick<Hero, "k" | "mastery">) {
  const [title, desc] = skills[h.k].split(" · ");
  const details =
    h.mastery === 115
      ? desc.replace("15 點護甲，持續 5.5 秒", "25 點護甲，持續 6 秒")
      : h.mastery === 108
        ? "依序打擊 4 次，115%、88%、61%、50%。敵少可重複。"
        : h.mastery === 109
          ? "首次全體各 115%，後續" + desc
          : desc;
  return hintRow(
    title + " · 判定",
    details +
      " " +
      tactics(h.k) +
      (role(h.k) === 2
        ? " 優先射程內低血量者。敵人緩速時，攻擊等待 −10%。"
        : "") +
      " 倍率按攻擊力計，未含防禦、暴擊與加成。",
  );
}
function tactics(k: number) {
  if (k === 10 || k === 13)
    return "嘲諷讓敵人優先攻擊自己。技能傷害與治療的共同加成也提高此護盾。";
  if (k === 18)
    return "嘲諷讓敵人優先攻擊自己。優先替生命比例較低的隊友擋傷，差距小時偏向近處。";
  if (k === 3 || k === 23) return "嘲諷讓敵人優先攻擊自己。";
  return [4, 14, 19].includes(k)
    ? "優先治療生命比例較低的友方，差距小時偏向近處，也可能選自己。"
    : k === 21
      ? "護盾優先給生命比例最低的友方，也可能選自己。"
      : "";
}
function growthPanel() {
  const g = s?.growth ?? { version: 1 as const, earned: 0, rank: 0 };
  const next = g.rank + 1,
    price = cost[next] - cost[g.rank],
    balance = permanent(g);
  return `<details class="growth"><summary>${icon(6)} 永久碎片 ${balance} <b>首領培養 Lv.${next} ${next === 3 ? "已滿" : "▾"}</b></summary>
 ${s && summonRank(s) > g.rank ? "<small>本局永痕召喚 Lv." + (summonRank(s) + 1) + "，與首領培養取較高值，不疊加。</small>" : ""}
 <small>每位首領 +2，跨局保留。新旅伴及往後召喚生效，起始 XP 不可轉移。上限 Lv.3。</small>
 ${next === 3 ? "" : btn("upgrade:" + next, "花 " + price + " 永久碎片 · 升至 Lv." + (next + 1), "primary", balance < price || s?.phase === "fight")}
 </details>`;
}
function choose() {
  return (
    title("初始旅伴") +
    `<section class="choose origin">
  ${btn("length", shortRun ? "森林短途　·　切換至五境" : "五境遠征　·　切換至短途", "length")}
 ${!shortRun && purse.owned.includes(44) ? btn("night", night ? "✓ 夜行 · 岔路敵生命 +12%，首敵復起 25%，每勝進度 +1" : "普通 · 點此選夜行挑戰", "length") : ""}
  ${raw ? '<p class="warn">選定英雄後會取代上次旅程。</p>' : ""}
  ${starters.map((k) => btn("start:" + k, actor(k) + "<div><b>" + names[k] + "</b><small>" + jobArt(k) + jobs[k] + " · " + purpose[k] + " · " + rangeText(k) + "</small>" + ability(k) + "</div><span>›</span>", "founder q0 job" + k)).join("")}
  ${s?.growth?.earned ? growthPanel() : ""}<div class="trailnote"><b>普通 · 普攻 100% · 每 3 擊施技</b><p>首勝開放守衛　第二勝開放祭司</p><p>Lv.5 轉職　7 強化　8 覺醒　10 二轉</p></div></section>`
  );
}
function nextGoal() {
  if (crew().some(eligible)) return "Lv.10 可二轉 · 編隊養成選擇路線";
  if (
    fork(s) &&
    crew().some(
      (h) =>
        h.k >= 10 &&
        !h.practice &&
        level(h.xp) >= milestones[h.path?.length || 0],
    )
  )
    return "有技能可提升 · 編隊養成選擇分支";
  if (fork(s) && crew().some(canPromote))
    return "隊員可轉職 · 編隊養成選擇路線";
  if (fork(s))
    return beasts[enemies(s)[0]][2] + " · " + beasts[enemies(s)[0]][3];

  if (s.trace && s.trace.squad.job >= 0)
    return "下次召喚包含" + jobs[s.trace.squad.job];
  const guest = introduction(s);
  if (guest !== undefined) return "新職業 · 下次召喚成功可選" + jobs[guest];
  if (s.party.some(canPromote)) return "可轉職 · 打開編隊養成選擇路線";
  if (!s.draws) return "拖曳佈陣　·　18～20 點停牌，21 點三選一";
  if (s.node < 2)
    return (
      "本戰勝利解鎖" +
      jobs[s.node + 3] +
      "　·　召喚池 " +
      poolFor(s.node).length +
      " 職"
    );
  return s.node >= 3
    ? "精英已解鎖八人與魂爐 · 營火可鍛造"
    : "用命魂承襲培養英雄，Lv.5 可轉職";
}
let arrival = 0,
  hint = "";
// Keep one decoded strip per visible pawn. WebKit can evict the shared
// CSS background between pointer events. Until the atlas loads, keep the
// original CSS actor visible, including when canvas contexts are unavailable.
const atlas = new Image();
let atlasReady = false;
function mountStrips() {
  if (!atlasReady) return;
  for (const sprite of main.querySelectorAll<HTMLElement>(
    ".field.ready .pawn .wanderer:not(.painted):not(.veteran)",
  )) {
    const row = Number(sprite.style.getPropertyValue("--job"));
    const strip = document.createElement("canvas");
    strip.width = 576;
    strip.height = 64;
    const ctx = strip.getContext("2d");
    if (!ctx) continue;
    ctx.drawImage(atlas, 0, row * 64, 576, 64, 0, 0, 576, 64);
    sprite.append(strip);
    sprite.classList.add("painted");
  }
}
// WebKit exposes naturalWidth before drawImage can copy the first frame.
atlas.onload = async () => {
  try {
    if (atlas.decode) await atlas.decode();
    atlasReady = true;
    mountStrips();
  } catch {
    // Keep the CSS sprite if decoding fails.
  }
};
atlas.src = "./art/party.png";
function ring(p: Point, k: number) {
  return `<svg class="reach" aria-hidden="true" style="left:${p.x / 4.8}%;top:${p.y / 6}%" viewBox="-240 -240 480 480">
  <circle r="${radius(attackRange(k))}" fill="#ffda381f" stroke="#ffe56dbf" stroke-width="1.5"/></svg>`;
}
const rangeText = (k: number) => "射程 " + attackRange(k);
// Keep the same square world on narrow and tall screens, including Safari 15.
const fitField = new ResizeObserver(([entry]) => {
  const { width, height } = entry.contentRect;
  (entry.target as HTMLElement).style.setProperty(
    "--side",
    Math.min(width, height) + "px",
  );
});
function field() {
  const foes = opponents(s),
    active = s.phase === "map" && view === "play" && ready(s);
  const pack = fork(s) ? enemies(s) : [];
  const at = (p: Point) => `left:${p.x / 4.8}%;top:${p.y / 6}%`;
  const focus =
    moving && active && s.slots.includes(selected) ? hero(selected) : null;
  const origin = focus ? s.field[s.slots.indexOf(focus.id)] : null;
  return `<div class="scene">${title(fork(s) ? marker(s) : route[s.node], "home")}
 <div class="scout">${focus ? rangeText(focus.k) : fork(s) ? (!ready(s) ? "整備旅團 · 依路線決定遭遇" : beasts[pack[0]][0] + " · " + beasts[pack[0]][3]) : "第 " + (s.node + 1) + " / 5 站　·　" + (foes.length > 3 ? names[foes[0]] + "與 " + (foes.length - 1) + " 名親衛" : foes.map((k) => names[k]).join("、") || "全員療傷，金 +8，底注延續")}</div>
 <div class="fieldView"><div ${fork(s) ? 'style="--biome:url(' + new URL("./art/view" + area(s) + ".png", document.baseURI).href + ')"' : ""} class="field ${fork(s) ? "realm" : ""} ${active ? "ready" : ""} ${moving && active ? "placing" : ""}">
 ${focus && origin ? ring(origin, focus.k) : ""}
 <div class="zone" style="${at({ x: zone.left, y: zone.top })};width:${(zone.right - zone.left) / 4.8}%;height:${(zone.bottom - zone.top) / 6}%"></div>
 ${(!ready(s) && s.voyage?.side === -1 ? [] : foes).map((k, i) => `<div class="pawn hostile" style="${at(enemyPoint(i, foes.length))}">${pack.length ? monster(pack[i]) : actor(k)}</div>`).join("")}
 ${crew()
   .map(
     (h) =>
       `<button data-act="pawn:${h.id}" aria-label="${label(h)}" ${active ? "" : "disabled"} class="pawn q${h.q} ${moving && selected === h.id ? "chosen" : ""} ${h.id === arrival ? "arrive" : ""}" style="${at(s.field[s.slots.indexOf(h.id)])}">${figure(h)}<small>${h.hurt ? "✚ " : ""}${level(h.xp)}</small></button>`,
   )
   .join("")}
 </div></div></div>`;
}
const coin =
  '<svg class="coin" viewBox="0 0 12 12" aria-hidden="true" shape-rendering="crispEdges"><path fill="#7b3c1d" d="M3 1h6v1h2v2h1v5h-2v2H8v1H4v-1H2V9H0V4h1V2h2Z"/><path fill="#f8b13d" d="M3 0h6v1h1v1h1v2h1v3h-1v2H9v1H3V9H1V7H0V4h1V2h2Z"/><path fill="#fff5aa" d="M3 1h6v1H4v1H3v2H1V3h1V2h1Z"/><path fill="#b75e19" d="M5 3h3v1h1v3H7v1H4V7H3V5h2Z"/><path fill="#ffe36b" d="M6 3h1v2h1v1H7v1H5V5h1Z"/></svg>';
let wager = 2,
  previewPoints = 18;
function oddsRow(points: number, amount: number) {
  return (
    '<div class="payout">' +
    chances(points, amount)
      .map(
        (w, i) => `<span class="q${i}">${quality[i]}<b>${w / 10}%</b></span>`,
      )
      .join("") +
    "</div>"
  );
}
function table() {
  const floor = minimum(s);
  const option = (v: number, text: string) =>
    btn(
      "amount:" + v,
      text,
      v === wager ? "active" : "",
      v < floor || v > s.gold,
    );
  return `<section class="dock stakes">
 <div class="wallet">${hasNode(s, 22) ? btn("recruitMenu", glyph(22) + (s.trace!.squad.job >= 0 ? jobs[s.trace!.squad.job] : "招募"), "seekBtn") : mark("cards")} ${coin}${s.gold} 金 <b>底注 ${floor} → 下手 ${floor + 1}</b></div>
 <div class="chips">${option(floor, "最低")}${option(wager - 1, "−1")}<strong aria-live="polite">${wager} 金</strong>${option(wager + 1, "+1")}${option(wager + 5, "+5")}${option(s.gold, "全押")}</div>
 <div class="points" aria-label="切換點數查看召喚機率">${[18, 19, 20, 21].map((n) => btn("points:" + n, n + " 點", previewPoints === n ? "active" : "")).join("")}</div>
 ${oddsRow(previewPoints, wager)}
 <small>${previewPoints} 點${previewPoints === 21 ? "三選一" : "停牌"} · Lv.${summonRank(s) + 1} · 餘 ${s.gold - wager} 金</small>
 <small class="risknote">${s.fails === 3 ? "本手失敗保底普通英雄" : "爆牌失去押金 · 第 4 敗保底普通"}<br>加注升品質機率 · 底注每手 +1，戰後重置</small>
 <div class="pair">${btn("back", "返回")}${primary("deal", "下注 " + wager + " 金")}</div></section>`;
}
function riskPanel() {
  const m = s.trace?.atlas;
  if (!m || !fork(s)) return "";
  const list = modes(s);
  if (!list.length && !m.mode && !m.hard) return "";
  const label = (i: number) =>
    risks[i][0] + (i ? " · 勝利另得 " + risks[i][2] + " 金" : "");
  const note = m.hard ? "夜行 · 首敵復起 25%，全敵生命 +12% · 進度 +1" : "";
  const body =
    list.length && m.mode < 5
      ? `<details class="risk"><summary>${glyph(40)} ${label(m.mode)}　▾ 挑戰</summary>${[0, ...list].map((i) => btn("risk:" + i, label(i) + "<small>" + risks[i][1] + "</small>")).join("")}</details>`
      : m.mode
        ? "<b>" + label(m.mode) + "</b>"
        : "";
  return (
    body +
    (m.mode ? "<small>" + risks[m.mode][1] + " · 進度 +1</small>" : "") +
    (note ? "<small>" + note + "</small>" : "")
  );
}
function map() {
  if (!ready(s)) return roads(s, rune);
  if (view === "wager") return table();
  if (trial)
    return `<section class="dock trial">
  <div class="trial-kicker">戰鬥試玩　·　不寫入存檔</div>
  <h2>${moving ? label(hero(selected)) : trial === "masters" ? "二轉小隊 · " + (group + 1) + " / " + demoGroups : trial === "solo" ? "燼刃　對　夜狼" : "八人小隊　對　鹿王親衛"}</h2>
  <small role="status">${moving ? hint || "點空地移動 · 點隊友改選 · 拖到隊友換位" : trial === "solo" ? "拖曳燼刃調整起點，開戰後自動交手" : `遊俠射程 ${attackRange(2)}、法師 ${attackRange(1)}，進入射程即可先攻`}</small>
  <div class="pair">${moving ? btn("done", "完成佈陣") : btn("swapTrial", trial === "masters" ? "換一組二轉" : trial === "solo" ? "改試八對六" : "改試單挑")}${primary("go", "開始戰鬥")}</div>
  </section>`;

  const n = s.node,
    full = s.party.length >= slots(s) + 6,
    bench = s.party.filter((h) => !s.slots.includes(h.id));
  const controls = moving
    ? `<div class="lineup"><b class="named q${hero(selected).q}">${label(hero(selected))} ${tier(hero(selected).q)}</b>${s.slots.includes(selected) && (fork(s) || n !== 3) ? primary("go", "開戰") : ""}${btn("done", "完成")}</div>
 <small role="status">${hint || "點空地移動 · 點隊友改選 · 拖到隊友換位"}</small>
 <div class="pair">${btn("team", "英雄養成")}${btn("arrange", "自動排列")}</div>`
    : `<p role="status" class="notice ${s.note.includes("爆牌") ? "warn" : ""}">${full ? "名額已滿，請先承襲 · " + s.note : s.note}</p>
 <div class="pair">${btn("wager", mark("cards") + "下注 " + minimum(s) + " 金起", "deal", s.gold < minimum(s) || full)}${btn("team", mark("party") + "編隊養成")}</div>
 ${s.shards >= 3 ? btn("redeem", "兌換普通英雄 · 3 碎片", "", full) : ""}
 ${riskPanel()}<div class="${n >= 3 ? "pair" : "marchbtn"}">${fork(s) ? btn("routeMap", icon(8) + "路線遺物") : n >= 3 ? btn("fire", icon(9) + "營火活動") : ""}${primary("go", mark("sword") + (fork(s) && boss(s) ? "挑戰首領" : n === 3 ? "營火休整" : n === 4 ? "迎戰鹿王" : "進入戰鬥"))}</div>
 <small>${s.gold < minimum(s) ? "金幣不足 · 可直接出發，戰勝再下注" : nextGoal()}</small>`;
  return `<section class="dock">${moving ? "" : journey()}<div class="travellers"><div class="stock"><span>${coin}<b>${s.gold}</b> 金</span><span>${mark("gem", "#b9acff")}碎片 ${s.shards}/3</span><span>${mark("party", "#80dfc8")}上陣 ${crew().length}/${slots(s)}</span></div>
 ${bench.length ? `<div class="reserves">候補 ${bench.map((h) => btn("deploy:" + h.id, portrait(h) + label(h) + tier(h.q), "q" + h.q + " " + (h.id === arrival ? "arrive" : selected === h.id && moving ? "active" : ""))).join("")}</div>` : ""}
 ${controls}</div></section>`;
}
function hand() {
  const pile = s.deck.length ? s.deck : s.discard;
  const odds = bustOdds(s.hand.map(rank), pile.map(rank))!,
    n = score(s);
  if (s.trace?.pending)
    return `<section class="drawdock"><div class="ledgerTitle"><h2>${n} 點 · 即將爆牌</h2><span>已押 ${s.stake} 金</span></div><div class="altar">${cards(s.hand, pile.length)}<p>棄掉最後一張，保留原注與其餘手牌。</p></div><div class="decision">${skillBar(s)}</div></section>`;
  const result =
    n >= 18 && s.hand.length >= 5 && hasNode(s, 9)
      ? n === 18 && hasRelic(s, 0)
        ? "三選一"
        : "二選一"
      : n < 17
        ? s.fails === 3
          ? ""
          : "無英雄"
        : n === 17
          ? hasRelic(s, 6)
            ? "碎片 +2"
            : "碎片 +1"
          : n === 18 && hasRelic(s, 0)
            ? "二選一"
            : "召喚 1 人";
  if (s.trace?.seen) {
    odds.probability = Number(
      bustOdds(s.hand.map(rank), [rank(s.deck[s.deck.length - 1])])!.busts,
    );
    odds.total = 1;
    odds.busts = odds.probability;
  }
  const safe = odds.probability < 0.33;
  const guaranteed = n < 18 && s.fails === 3;

  return `<section class="drawdock">
  <div class="ledgerTitle"><h2>${mark("cards")} 第 ${s.hands + 1} 手</h2><span>${coin}${s.gold} 金</span></div>
  <div class="altar">
  <div class="reading"><div class="score"><strong>${n}</strong> / 21 點</div>
  <div class="risk ${safe ? "safe" : ""}">爆牌率 <b>${(odds.probability * 100).toFixed(1)}%</b></div></div>
  ${cards(s.hand, pile.length)}
  <div class="forecast">停牌　<b>${result}${guaranteed ? (n === 17 ? " ＋ 保底英雄" : "保底英雄") : ""}</b></div>
  </div>
  <div class="decision">
  <div class="stakeLine"><strong>已押 ${s.stake} 金</strong><span>下手底注 ${minimum(s) + 1} 金 · ${odds.busts}/${odds.total} 張爆牌</span></div>
  ${
    n >= 18
      ? '<div class="odds">' +
        chances(n, s.stake)
          .map(
            (v, i) =>
              `<span class="q${i}">${quality[i]} <b>${v / 10}%</b></span>`,
          )
          .join("") +
        "</div>"
      : "<small>17 點得碎片　18–20 點召喚　21 點三選一</small>"
  }
  <div class="pair">${btn("stand", "停牌", n >= 18 ? "primary" : "")}${btn("draw", icon(3) + "抽一張", n >= 18 ? "" : "primary")}</div>
  <small class="handHelp">連敗 ${s.fails} 次，第四敗保底普通 · ${s.voyage?.edits.some(([, op, id]) => op === 15 && s.hand.includes(id)) ? "薪火 · 英雄首勝 +25 XP" : "A=1或11，JQK=10"}</small>
  </div></section>`;
}
function offer() {
  const first = s.offers[0];
  const many = s.offers.length > 1;
  return `<section class="reveal q${first.q}">
${rule(s.note)}
<div class="birth">${first.birth.map(textCard).join(" ")} · 餘 ${s.gold} 金 · 下手底注 ${minimum(s)} 金</div>
<small>${many ? (s.offers.length === 2 ? "二選一" : "三選一") : "點選英雄加入"} · ${quality[first.q]} ${tags(first).length} 詞綴</small>
<div class="recruits">${s.offers
    .map((h, i) =>
      btn(
        "pick:" + i,
        '<div class="token">' +
          figure(h) +
          '</div><div class="pickcopy"><b class="named">' +
          look(h) +
          "</b>" +
          tier(h.q) +
          " <small>" +
          jobs[role(h.k)] +
          " Lv." +
          level(h.xp) +
          "</small>" +
          '<span class="traitLine">' +
          tags(h)
            .map(
              (t) =>
                gem(groups.indexOf(entries[t].tag)) +
                (eliteTrait(t) ? "高階 " : "") +
                entries[t].name,
            )
            .join(" · ") +
          "</span>" +
          ability(h.k) +
          "</div>",
        (many ? "candidate" : "choice") + " q" + h.q,
      ),
    )
    .join("")}</div>
${s.offers.map((h) => '<details class="hint receipt q' + h.q + '"><summary>' + look(h) + " · 詞綴與命契</summary>" + facts(h, false) + "</details>").join("")}</section>`;
}
let batch: number[] = [],
  stamp = 0,
  armed = false,
  sortBy = 0,
  filterBy = 0,
  showGear = false,
  review = false;
let ceremony:
  | { from: number[]; to: number; level: number; old: number }
  | undefined;
const gem = (i: number) =>
  '<svg aria-hidden="true" class="rune" viewBox="0 0 20 20"><path d="' +
  [
    "M10 1 18 9 10 19 2 9Z M10 5V14M6 9H14",
    "M3 10 10 2 17 10H13V17H7V10Z",
    "M2 3 9 6 17 2 14 13 9 18 4 13Z M9 6V15",
    "M10 2 12 8 18 10 12 12 10 18 8 12 2 10 8 8Z",
    "M11 2 4 11H9L8 18 16 8H11Z",
  ][i] +
  '"/></svg>';
const groups = ["素材", "成長", "戰鬥", "探索", "取捨"];
function facts(h: Hero, birth = true, compact = false) {
  const line = (name: string, desc: string) =>
    compact
      ? hintRow(name, desc)
      : "<p><strong>" + name + "</strong> " + desc + "</p>";
  const seal = mainSeal(h);
  return (
    '<div class="facts">' +
    (h.initial && birth
      ? "<small>起始 " +
        h.initial +
        " XP 不可轉移 · 實練 " +
        earnedXP(h) +
        " XP</small>"
      : "") +
    (h.spark ? '<p class="spark">薪火 · 首勝 +25 XP</p>' : "") +
    tags(h)
      .map((i) => {
        const e = entries[i];
        return line(
          gem(groups.indexOf(e.tag)) +
            (eliteTrait(i) ? "高階 · " : "") +
            e.name,
          e.desc,
        );
      })
      .join("") +
    (seal ? line(mark("cards") + "主契", seals[seal]) : "") +
    (h.mark ? line(mark("star") + "刻印", seals[h.mark]) : "") +
    (birth && h.birth.length
      ? "<small>出生牌 " + h.birth.map(textCard).join(" ") + "</small>"
      : "") +
    "</div>"
  );
}
function book() {
  return (
    title("旅團圖鑑", "team") +
    '<section class="book">' +
    codex() +
    '<details class="hint"><summary>每 3 擊施技 · 傷害判定</summary><p>技能取代普攻。倍率依施放者攻擊力計算，未計入敵方防禦、暴擊與其他加成。嘲諷讓敵人優先攻擊自己。持續傷害每秒結算，護盾會先吸收傷害。</p></details>' +
    jobs
      .map(
        (job, r) =>
          "<details " +
          (r === role(hero(selected).k) ? "open" : "") +
          "><summary>" +
          jobArt(r) +
          job +
          (poolFor(s.node).includes(r) ? "" : " · 第" + (r - 2) + "勝解鎖") +
          '</summary><div class="pages">' +
          roster
            .filter((k) => role(k) === r)
            .map(
              (k) =>
                "<div>" +
                actor(k) +
                "<b>" +
                names[k] +
                "</b>" +
                ordinary(k) +
                ability(k) +
                moveInfo({ k }) +
                options(k)
                  .map(
                    ([mastery, , name, text]) =>
                      '<div class="codexJob">' +
                      figure({ ...hero(selected), mastery }) +
                      "<b>" +
                      name +
                      "</b><small>" +
                      text +
                      "</small></div>",
                  )
                  .join("") +
                "</div>",
            )
            .join("") +
          "</div></details>",
      )
      .join("") +
    rule("命契 · 每人一主契一刻印") +
    '<details><summary>出生牌判定與優先順序</summary><div class="receipt">' +
    "<p>出生牌合計 18～21 點時，由上往下只套用首個符合的效果。</p>" +
    [6, 5, 7, 1, 2, 3, 4, 8, 9, 10]
      .map(
        (i) =>
          "<p>" +
          [
            "",
            "♠ 三張",
            "♥ 三張",
            "♣ 三張",
            "♦ 三張",
            "三張同階",
            "起手 A 加一張 10 點牌",
            "至少五張",
            "同階對子",
            "至少三張連號，A 算 1",
            "舊旅程限定",
          ][i] +
          "　" +
          seals[i] +
          "</p>",
      )
      .join("") +
    "</div></details>" +
    rule("英雄詞綴 · " + entries.length) +
    "<small>普通、精良、史詩各 1 個，傳說 2 個。史詩及傳說可抽 1 個高階詞綴。增傷、攻速各限一種，同組互斥。</small>" +
    groups
      .map(
        (g, j) =>
          "<details><summary>" +
          gem(j) +
          g +
          "</summary>" +
          entries
            .filter((e) => e.tag === g)
            .map(
              (e) =>
                '<div class="receipt"><b>' +
                (eliteTrait(e.id) ? "高階 · " : "") +
                e.name +
                "</b>　權重 " +
                e.weight +
                (e.group ? " · 互斥組 " + e.group : "") +
                "<p>" +
                e.desc +
                "</p></div>",
            )
            .join("") +
          "</details>",
      )
      .join("") +
    "<details><summary>裝備效果 · 24 件</summary>" +
    equipment
      .map(
        (text, i) =>
          '<div class="receipt q' +
          Math.floor(i / 6) +
          '">' +
          tier(Math.floor(i / 6)) +
          " " +
          ["武器", "防具", "飾品"][i % 3] +
          " · " +
          text +
          "</div>",
      )
      .join("") +
    "</details>" +
    (s.ledger.length ? rule("承襲紀錄") : "") +
    s.ledger
      .map(
        (x) =>
          '<div class="receipt">#' +
          x.to +
          " 承襲 #" +
          x.ids.join("、#") +
          " · +" +
          x.amount +
          (x.second ? " XP · #" + x.second + " +" + x.shared : "") +
          " XP" +
          (x.affix !== undefined ? " · " + entries[x.affix].name : "") +
          "<br>折損 " +
          x.lost +
          " XP　退回 " +
          (x.items.map(itemName).join("、") || "無") +
          "</div>",
      )
      .join("") +
    btn("team", "回到編隊") +
    "</section>"
  );
}
function fire() {
  return (
    title("旅團營火") +
    '<section class="fire">' +
    journey() +
    rule("持有 " + s.gold + " 金") +
    "<p>" +
    s.note +
    "</p><small>八人上陣 · 魂爐剩 " +
    s.embers +
    " 次，每份素材 +" +
    furnace +
    " XP。<br>鍛造與探索各限一次，精英獎勵擇一。</small>" +
    activities(s)
      .map((a) =>
        btn(
          "camp:" + a.id,
          icon([4, 4, 5, 0, 9, 3, 6, 5, 8, 5, 9][a.id]) +
            a.name +
            (a.cost ? "<b>" + a.cost + " 金</b>" : "<b>領取</b>"),
          "",
          s.gold < a.cost,
        ),
      )
      .join("") +
    (s.node === 4
      ? btn(
          "challenge",
          icon(8) +
            (s.guarded ? "親衛挑戰 · 改回普通" : "挑戰親衛 · 六敵可切回"),
        )
      : "") +
    primary("back", "回到森林") +
    "</section>"
  );
}
let division: Division = {};
function sharing(h: Hero) {
  const t = s.trace?.squad;
  if (!t || (!hasNode(s, 16) && !hasNode(s, 23))) return "";
  const buttons: string[] = [];
  if (hasNode(s, 16))
    for (const target of s.party) {
      for (const overflow of [false, true]) {
        if (overflow && !hasNode(s, 19)) continue;
        const p = preview(s, h.id, batch, stamp, {
          ...division,
          second: target.id,
          overflow,
        });
        if (!p) continue;
        const chosen =
          division.second === target.id && !!division.overflow === overflow;
        buttons.push(
          btn(
            "divide:" + target.id + ":" + Number(overflow),
            (chosen ? "✓ " : "") +
              (overflow ? "轉溢出" : "平分") +
              " · " +
              label(target) +
              " +" +
              p.share,
            chosen ? "primary" : "",
          ),
        );
      }
    }
  if (hasNode(s, 23) && !t.transfer)
    for (const v of s.party.filter((a) => batch.includes(a.id))) {
      tags(v).forEach((id, trait) =>
        tags(h).forEach((old, slot) => {
          if (!canReplace(h, slot, id)) return;
          const on =
            division.from === v.id &&
            division.trait === trait &&
            division.slot === slot;
          buttons.push(
            btn(
              "passTrait:" + v.id + ":" + (trait * 2 + slot),
              (on ? "✓ " : "") +
                "#" +
                v.id +
                " " +
                entries[id].name +
                " 取代 " +
                entries[old].name,
              on ? "primary" : "",
            ),
          );
        }),
      );
    }
  return buttons.length
    ? '<div class="orders"><small>可選 · 分配經驗或傳詞綴（每局一次）</small>' +
        buttons.join("") +
        "</div>"
    : "";
}
function recruitOptions() {
  const t = s.trace!.squad;
  return (
    '<div class="orders"><b>下一次成功召喚</b><small>各限一次，選定即保留至成功，不影響品質或下注。</small>' +
    (t.job === -1
      ? poolFor(s.node)
          .map((k) => btn("seek:" + k, "指定 · " + jobs[k]))
          .join("")
      : t.job >= 0
        ? "已指定 " + jobs[t.job]
        : "已使用指定職業") +
    "<br>" +
    (hasNode(s, 24)
      ? !t.trained
        ? btn("train", "指定一項養成詞綴")
        : t.trainingSpent
          ? "養成指定已用"
          : "已指定養成詞綴"
      : "") +
    "</div>"
  );
}
function orders(h: Hero) {
  const t = s.trace?.squad;
  if (!t || s.phase !== "map") return "";
  const buttons: string[] = [];
  if (t.fresh === h.id && !t.rerolled && hasNode(s, 20))
    tags(h).forEach((id, i) =>
      buttons.push(
        btn(
          "reroll:" + h.id + ":" + i,
          glyph(20) + " 重抽 " + entries[id].name + " · 每局一次",
        ),
      ),
    );
  if (hasNode(s, 17) && h.k >= 10 && level(h.xp) >= 5 && !t.respec) {
    buttons.push(btn("reclass:" + h.id, glyph(17) + " 改個主意 · 重新轉職"));
  }
  const field = s.slots.includes(h.id);
  if (field && hasNode(s, 25) && t.flee >= 0)
    buttons.push(
      btn(
        "escape:" + h.id,
        glyph(25) + (t.flee === h.id ? " ✓ 已指定撤退" : " 致命時撤退"),
        t.flee === h.id ? "primary" : "",
      ),
    );
  if (!field && hasNode(s, 26) && t.bench >= 0)
    buttons.push(
      btn(
        "reserve:" + h.id,
        glyph(26) +
          (t.bench === h.id ? " ✓ 已指定補位" : " 自動補位") +
          (hasNode(s, 28) ? " · 入場施技" : ""),
        t.bench === h.id ? "primary" : "",
      ),
    );
  if (field && hasNode(s, 27)) {
    const near = crew().filter((v) => adjacent(s, h.id, v.id));
    for (const a of near) {
      const on = t.ward === h.id && t.guard === a.id;
      buttons.push(
        btn(
          "cover:" + h.id + ":" + a.id,
          glyph(27) + (on ? " ✓ " : " ") + label(a) + " 幫我擋",
          on ? "primary" : "",
        ),
      );
    }
    if (!near.length)
      buttons.push("<small>布陣時靠近隊友（145 內）即可指定代受。</small>");
    if (t.ward === h.id && hasNode(s, 29))
      buttons.push(
        btn(
          "lethal:" + h.id,
          glyph(29) + (t.lethal ? " ✓ 只擋致命傷" : " 改為只擋致命傷"),
          t.lethal ? "primary" : "",
        ),
      );
  }
  const active = [
    t.flee > 0 ? "撤退 #" + t.flee : t.flee < 0 ? "撤退已用" : "",
    t.bench > 0 ? "補位 #" + t.bench : t.bench < 0 ? "補位已用" : "",
    t.ward
      ? "#" + t.guard + " 保護 #" + t.ward + (t.lethal ? "（致命）" : "")
      : "",
  ]
    .filter(Boolean)
    .join(" · ");
  return buttons.length || active
    ? '<div class="orders">' +
        (active ? "<small>" + active + "</small>" : "") +
        buttons.join("") +
        "</div>"
    : "";
}

function feed(h: Hero) {
  const p = preview(s, h.id, batch, stamp, division);
  let list = s.party.filter(
    (v) =>
      v !== h &&
      (!filterBy ||
        tags(v).some((i) => entries[i].tag === groups[filterBy - 1])),
  );
  list.sort((a, b) =>
    sortBy === 0
      ? gain(h, b) - gain(h, a)
      : sortBy === 1
        ? a.q - b.q
        : a.t - b.t,
  );
  const l = level(h.xp);
  const selectedPreview = p
    ? '<div class="preview q' +
      h.q +
      '">' +
      figure(h) +
      "<div><b>" +
      label(h) +
      tier(h.q) +
      "</b>　Lv." +
      l +
      " → " +
      level(p.xp) +
      "<h2>+" +
      (p.xp - h.xp) +
      " XP</h2><small>" +
      p.xp +
      " / " +
      (thresholds[level(p.xp)] || maxXP) +
      " XP　溢出 " +
      p.loss +
      (p.charges ? " · 含魂爐 +" + furnace * p.charges : "") +
      (hasRelic(s, 5) ? " · 白銀書 +" + 12 * p.list.length : "") +
      "</small></div></div>"
    : `<div class="preview target q${h.q}">${figure(h)}<div><small>承襲對象 ${tier(h.q)}</small><p><b>${label(h)}</b>　Lv.${l}</p><meter value="${h.xp}" max="${thresholds[l] || maxXP}"></meter><small>${h.xp} / ${thresholds[l] || maxXP} XP</small></div></div>`;
  if (review && p) {
    const before = stats(s, h),
      future = {
        ...h,
        extra: h.extra?.slice(),
        xp: p.xp,
        mark: p.seal || h.mark,
      };
    if (p.affix !== undefined) replace(future, division.slot ?? 0, p.affix);
    const after = stats(s, future);
    return (
      title("確認承襲", "edit") +
      '<section class="inherit">' +
      selectedPreview +
      sharing(h) +
      (p.second
        ? "<p>" +
          label(p.second) +
          " +" +
          p.share +
          " XP · Lv." +
          level(p.second.xp + p.share) +
          "</p>"
        : "") +
      (p.affix !== undefined
        ? "<p>傳入 " + entries[p.affix].name + "</p>"
        : "") +
      "<p>生命 " +
      before.max +
      " → " +
      after.max +
      "　攻擊 " +
      before.atk +
      " → " +
      after.atk +
      "</p><small>" +
      (milestones
        .filter((n) => l < n && n <= level(p.xp))
        .map((n) => "達到 Lv." + n + " 分支")
        .join("、") || "技能分支不變") +
      "</small>" +
      p.list
        .map((v) => {
          const x = xpParts(h, v);
          return (
            '<div class="receipt q' +
            v.q +
            '"><b class="named">' +
            label(v) +
            "　" +
            quality[v.q] +
            (s.slots.includes(v.id) ? " · 上陣" : " · 候補") +
            "</b>" +
            facts(v) +
            "<small>基礎 " +
            x.base +
            "　繼承 " +
            x.recover +
            " (" +
            x.rate +
            "%) · 折損 " +
            (earnedXP(v) - x.recover) +
            "　配對 +" +
            x.bonus +
            "　合計 " +
            x.total +
            "</small>" +
            (preview(s, h.id, batch, v.id)
              ? btn(
                  "stamp:" + v.id,
                  stamp === v.id
                    ? "取消傳承 " + seals[mainSeal(v)].split(" ·")[0]
                    : "傳承 " +
                        seals[mainSeal(v)] +
                        " · " +
                        preview(s, h.id, batch, v.id)!.cost +
                        " 金",
                  stamp === v.id ? "active" : "",
                )
              : "") +
            "</div>"
          );
        })
        .join("") +
      '<div class="receipt">返還裝備　' +
      (p.returned.map(itemName).join("、") || "無") +
      (p.seal || h.mark
        ? "<p>刻印　" + seals[p.seal || h.mark!] + "</p>"
        : "") +
      (p.cost ? "花費 " + p.cost + " / " + s.gold + " 金" : "") +
      '</div><small>精良以上、實練 25 XP 或誓約信使可傳主契。每位英雄只能接受一次刻印，原主契不變。素材的刻印不轉移。</small><p class="warn">以下 ' +
      p.list.length +
      " 人將永久消失，無法撤回</p>" +
      (p.guard
        ? btn(
            "arm",
            (armed ? "☑" : "□") + " 我確認消耗上陣或高品質英雄",
            armed ? "active" : "",
          )
        : "") +
      primary(
        "consume",
        "永久消耗 · 承襲",
        p.cost > s.gold || (p.guard && !armed),
      ) +
      btn("edit", "返回調整") +
      btn("team", "取消") +
      "</section>"
    );
  }
  return (
    title("命魂承襲") +
    '<section class="inherit">' +
    selectedPreview +
    '<div class="pair">' +
    btn("sort", "排序 · " + ["經驗", "品質", "詞綴"][sortBy]) +
    btn("filter", filterBy ? groups[filterBy - 1] : "全部詞綴") +
    "</div>" +
    (s.embers
      ? "<small>魂爐剩 " +
        s.embers +
        " 份 · 每份另加 " +
        furnace +
        " XP</small>"
      : "") +
    (list.length
      ? "<small>可複選 · 鎖定與最愛受保護</small>"
      : "<small>此分類沒有素材，請切換詞綴篩選。</small>") +
    list
      .map((v) =>
        btn(
          "material:" + v.id,
          '<div class="face">' +
            portrait(v) +
            "</div>" +
            '<div><b class="named">' +
            label(v) +
            "</b> " +
            tier(v.q) +
            "<small>" +
            jobs[role(v.k)] +
            " Lv." +
            level(v.xp) +
            (s.slots.includes(v.id) ? " · 上陣" : " · 候補") +
            "</small>" +
            facts(v, false) +
            "</div><b>" +
            (v.locked
              ? "已鎖定"
              : v.favorite
                ? "最愛"
                : (batch.includes(v.id) ? "✓ " : "+") + gain(h, v) + " XP") +
            "</b>",
          "material q" + v.q + " " + (batch.includes(v.id) ? "active" : ""),
          v.locked || !!v.favorite,
        ),
      )
      .join("") +
    '<div class="pair dock">' +
    btn("team", "取消") +
    primary("review", "預覽 · " + batch.length + " 人", !p) +
    "</div></section>"
  );
}
let routePreview = -1;
function training(h: Hero) {
  const step = h.path?.length || 0;
  const target = milestones[step];
  const xp = thresholds[target - 1];
  const type = ["專精", "技能強化", "覺醒"][step];
  const stages =
    '<div class="milestones">' +
    ["轉職", "強化", "覺醒", "二轉"]
      .map(
        (v, i) =>
          '<span class="' +
          ((i === 3 ? h.mastery : i === 0 ? h.k >= 10 : step > i)
            ? "achieved"
            : "") +
          '">Lv.' +
          (milestones[i] ?? 10) +
          " " +
          v +
          "</span>",
      )
      .join("") +
    "</div>";
  if (canPromote(h)) {
    const list = careers(h.k);
    const picked = list.includes(routePreview);
    return (
      stages +
      `<div class="career">${rule("轉職 · 三選一")}
 <small>點選預覽 · 確認後不可改選，保留培養與裝備</small>
 ${list.map((k) => btn("previewJob:" + k, actor(k) + "<div><b>" + names[k] + "</b> " + tier(h.q) + ability(k) + "<small>" + routes[k] + "</small></div>", "routecard q" + h.q + " job" + role(k) + (routePreview === k ? " chosen" : ""))).join("")}
 ${picked ? '<div class="showcase q' + h.q + '"><i class="skilldemo" style="--job:' + routePreview + '"></i><div><b>' + names[routePreview] + "</b><p>射程 " + attackRange(routePreview) + " · " + typeOfHit(routePreview) + "攻擊</p></div></div>" + primary("promote:" + h.id + ":" + routePreview, "確認轉職 · " + names[routePreview]) : ""}</div>`
    );
  }
  if (!target) {
    const f = form(h.mastery);
    if (f)
      return (
        stages +
        rule("Lv.10 · " + f[2]) +
        '<div class="masterLearned">' +
        figure(h) +
        '<p class="learned">' +
        f[3] +
        "</p></div>" +
        (f[0] === 120 && s.slots.includes(h.id)
          ? '<div class="ward"><small>指定護衛對象 · 再點一次取消</small>' +
            crew()
              .filter((v) => v !== h)
              .map((v) =>
                btn(
                  "escort:" + h.id + ":" + v.id,
                  (v.id === h.escort ? "✓ " : "") + label(v),
                  v.id === h.escort ? "active" : "",
                ),
              )
              .join("") +
            "</div>"
          : "")
      );
    if (!eligible(h))
      return (
        stages +
        '<div class="goalhint">Lv.10 二轉 · ' +
        (h.practice ? "再上陣獲勝一次" : "還差 " + (maxXP - h.xp) + " XP") +
        "</div>"
      );
    const choices = options(h.k),
      pick = choices.find((a) => a[0] === routePreview);
    return (
      stages +
      '<div class="career mastery">' +
      rule("Lv.10 二轉 · 二選一") +
      "<small>保留原技能與培養。百分比以攻擊力計算，特殊上限另註。</small>" +
      choices
        .map(([id, , name, text]) =>
          btn(
            "previewJob:" + id,
            figure({ ...h, mastery: id }) +
              "<div><b>" +
              name +
              "</b><p>" +
              text +
              "</p></div>",
            "routecard q" + h.q + (id === routePreview ? " chosen" : ""),
          ),
        )
        .join("") +
      (pick
        ? primary("master:" + h.id + ":" + pick[0], "確認二轉 · " + pick[2])
        : "") +
      "</div>"
    );
  }
  if (h.practice)
    return (
      stages +
      '<div class="goalhint">再上陣獲勝一次，並達 Lv.' +
      target +
      " 可" +
      type +
      "</div>"
    );
  if (h.xp < xp)
    return (
      stages +
      '<div class="goalhint">再 ' +
      (xp - h.xp) +
      " XP 可" +
      (h.k < 5 ? "轉職" : type) +
      "　·　" +
      (s.embers ? "魂爐剩 " + s.embers + " 次" : "承襲可獲得 XP") +
      "</div>"
    );
  return (
    stages +
    rule("Lv." + target + " " + type + " · 二選一") +
    (step === 1 ? "<small>技能直接傷害與治療 +10%，再選一項強化</small>" : "") +
    '<div class="pair">' +
    branches[step]
      .map((v, i) =>
        btn(
          "branch:" + h.id + ":" + (i + 1),
          mark(
            (["sword", "heart", "clock", "guard", "bolt", "heal"] as const)[
              step * 2 + i
            ],
          ) + v,
        ),
      )
      .join("") +
    "</div>"
  );
}
function powers(h: Hero) {
  const st = stats(s, h),
    path = h.path || [];
  return (
    `<div class="powers q${h.q}">
    <div class="numbers">${[
      [
        mark("heart", "#ff897e"),
        "生命",
        (h.hurt ? Math.ceil(st.max * 0.55) + "/" : "") + st.max,
      ],
      [mark("sword"), "攻擊", st.atk],
      [mark("target"), "射程", attackRange(h.k)],
      [mark("star"), "暴擊", st.crit + "%"],
      [mark("guard", "#9cd6ff"), "護甲", st.armor],
      [mark("gem", "#ceb7ff"), "魔抗", st.resist],
      [mark("clock"), "等待", (st.interval / 20).toFixed(2) + " 秒"],
    ]
      .map(([ic, n, val]) => "<span>" + ic + n + " <b>" + val + "</b></span>")
      .join("")}</div>
 <div class="moves">${ordinary(h.k)}${ability(h.k, path[2] === 1, h.mastery)}${moveInfo(h)}</div>
 ${facts(h, true, true)}
 ${training(h)}
    ${orders(h)}
    ${path.map((v, i) => '<p class="learned">' + branches[i][v - 1] + "</p>").join("")}
    ${path[1] ? "<p>技能強化 · 技能直接傷害與治療提高 10%</p>" : ""}
    ${h.borrow ? "<p>借光 · 下次參戰獲得 35 點護盾</p>" : ""}
    ${s.trace?.enabled ? btn("carrier:" + h.id, (s.trace.carrier === h.id ? "取消" : "啟用") + "撿碎片 · 攻擊 −15%", "", s.phase !== "map") + "<small>指定一人，出戰造成傷害後能力收益 +20 個百分點，合計上限 20%。" + (s.trace.worked ? "本局已生效" : "") + "</small>" : ""}
    ${btn("bag", showGear ? "收合背包" : "比較裝備 · " + s.gear.filter((x) => x >= 0).length + " 件")}` +
    (showGear
      ? '<div class="bag">' +
        equipment
          .map((name, i) => {
            const owner = s.gear[i],
              old = worn(s, h.id).find((v) => v % 3 === i % 3);
            if (owner < 0) return "";
            const next = stats(
              {
                ...s,
                gear: s.gear.map((v, j) =>
                  j === i ? (owner === h.id ? 0 : h.id) : old === j ? 0 : v,
                ),
              },
              h,
            );
            const delta = (v: number) => (v > 0 ? "+" + v : String(v));
            return btn(
              "gear:" + h.id + ":" + i,
              gearArt(i) +
                "<div><b>" +
                name +
                "</b><br><small>" +
                ["武器", "防具", "飾品"][i % 3] +
                " · " +
                quality[Math.floor(i / 6)] +
                " · " +
                (owner === h.id
                  ? "已穿戴"
                  : old === undefined
                    ? "空格"
                    : "替換 " + itemName(old)) +
                "<br>" +
                ((
                  [
                    ["生命", next.max - st.max],
                    ["攻擊", next.atk - st.atk],
                    ["暴擊", next.crit - st.crit],
                    ["護甲", next.armor - st.armor],
                    ["魔抗", next.resist - st.resist],
                    ["等待秒", (next.interval - st.interval) / 20],
                  ] as const
                )
                  .filter(([, d]) => d !== 0)
                  .map(([n, d]) => n + delta(d) + (n === "暴擊" ? "%" : ""))
                  .join(" · ") || "效果變更") +
                "</small></div><b>" +
                (owner === h.id ? "卸下" : owner ? "取自 #" + owner : "裝備") +
                "</b>",
              "q" + Math.floor(i / 6) + (owner === h.id ? " active" : ""),
            );
          })
          .join("") +
        "<small>初始月刃、戰利品或營火鍛造。每類限一件，換下的裝備回到背包。</small></div>"
      : "") +
    "</div>"
  );
}
function team() {
  const h = hero(selected) || s.party[0];
  if (view === "feed") return feed(h);
  const reserve = s.party.filter((v) => !s.slots.includes(v.id));
  return (
    title("編隊養成") +
    `<section class="team">
    <div class="lineup"><b>上陣 ${crew().length} / ${slots(s)}</b>${btn("deploy:" + h.id, "戰場佈陣")}</div>
    <div class="roster">${crew()
      .map((v) =>
        btn(
          "select:" + v.id,
          portrait(v) +
            "<span>#" +
            v.id +
            (canPromote(v) || eligible(v) ? " ↑" : "") +
            "</span>" +
            tier(v.q),
          "q" + v.q + (v.id === h.id ? " active" : ""),
        ),
      )
      .join("")}</div>
    ${reserve.length ? '<div class="reserves">候補 ' + reserve.map((v) => btn("select:" + v.id, portrait(v) + label(v) + tier(v.q), "q" + v.q + (v.id === h.id ? " active" : ""))).join("") + "</div>" : ""}
 <div class="detail job${h.k} q${h.q}"><div class="portrait">${figure(h)}</div><div><b>${label(h)}</b><em>${tier(h.q)} · ${jobs[role(h.k)]}</em>
 <p>Lv.${level(h.xp)}　${h.xp} XP ${h.hurt ? "重傷 55% HP" : ""}</p><meter aria-label="經驗" max="${thresholds[level(h.xp)] || maxXP}" value="${h.xp}"></meter>
 ${
   worn(s, h.id).length
     ? '<small class="wear">' +
       worn(s, h.id)
         .map((i) => gearArt(i) + itemName(i))
         .join(" ") +
       "</small>"
     : ""
 }<meter class="hpTrack" aria-label="出戰生命" max="${stats(s, h).max}" value="${h.hurt ? Math.ceil(stats(s, h).max * 0.55) : stats(s, h).max}"></meter></div>
</div>${fork(s) && s.gear.some((v, i) => v === 0 && crew().some((h) => !worn(s, h.id).some((j) => j % 3 === i % 3))) ? btn("outfit", "全隊配裝 · 只填上陣空位") : ""}${powers(h)}
 ${
   showGear
     ? ""
     : '<div class="gear">' +
       items
         .map(
           (_, i) => equipment[worn(s, h.id).find((j) => j % 3 === i % 3) ?? i],
         )
         .map((item, i) => {
           i = equipment.indexOf(item);
           const id = s.gear[i],
             [name, stat] = item.split(" · ");
           return btn(
             "gear:" + h.id + ":" + i,
             gearArt(i) +
               "<b>" +
               name +
               "</b><br>" +
               stat +
               "<br><span>" +
               (id < 0
                 ? "未取得"
                 : id === h.id
                   ? "卸下"
                   : id
                     ? "轉移 #" + id
                     : "裝備") +
               "</span>",
             "q" + Math.floor(i / 6) + (id === h.id ? " active" : ""),
             id < 0,
           );
         })
         .join("") +
       "</div>"
 }
 <div class="pair utilities">${btn("lock:" + h.id, icon(10) + (h.locked ? "已鎖 · 解鎖" : "鎖定"), h.locked ? "active" : "")}${btn("favorite:" + h.id, h.favorite ? "★ 最愛" : "☆ 最愛", h.favorite ? "active" : "")}${btn("bench:" + h.id, "轉候補", "", !s.slots.includes(h.id) || crew().length === 1)}</div>
 ${primary("inherit", icon(9) + "命魂承襲", s.party.length < 2 || h.xp >= maxXP)}${btn("book", "旅團圖鑑與承襲紀錄")}${growthPanel()}</section>`
  );
}
function report() {
  const team = crew(),
    rec = s.trace?.squad;
  if (rec?.lastSub && hero(rec.lastSub) && !team.includes(hero(rec.lastSub)))
    team.push(hero(rec.lastSub));
  const actions = rec
    ? [
        [rec.lastGuard, "代受"],
        [rec.lastExit, "撤退"],
        [rec.lastSub, "補位"],
      ]
        .filter(([id]) => id)
        .map(([id, action]) => "#" + id + " " + action)
        .join("　·　")
    : "";
  const rows = s.summary.split("\n");
  const peak = Math.max(
    1,
    ...rows.map((row) => Number(row.match(/\d+/)?.[0]) || 0),
  );
  return `<article class="report ${s.phase === "lost" ? "defeat" : ""}"><div class="vista">${mute()}${crest}<h1>${s.phase === "lost" ? "旅途終止" : s.phase === "won" ? (s.voyage ? "五境凱旋" : "破曉之誓") : "戰鬥勝利"}</h1>${
    s.phase === "lost"
      ? '<div class="fallen">' +
        (fork(s) ? monster(enemies(s)[0]) : actor(opponents(s)[0])) +
        "</div>"
      : '<div class="survivors">' +
        team
          .filter((h) => !h.hurt && h.id !== rec?.lastExit)
          .map((h) => figure(h))
          .join("") +
        "</div>"
  }</div><section>
${trial ? rule("試玩結算　·　未存檔") + "<small>" + trialStats + "</small>" : rule(s.note) + "<small>召喚 " + s.hits + " / " + s.draws + "　·　承襲 " + s.fed + " 次</small>"}
${s.trace?.receipt ? `<div class="income"><b>${glyph(48)} 永痕碎片 ＋${s.trace.receipt[3]}</b><small>進度 +${s.trace.receipt[0]}　無死亡 +${s.trace.receipt[1]}　能力收益 +${s.trace.receipt[2]}${s.trace.worked ? " (#" + s.trace.worked + ")" : ""}</small></div>` : ""}
${actions ? "<small class=orders>" + actions + "</small>" : ""}
<div class="panel stats"><div><span>出戰英雄</span><span>${mark("sword")}傷害</span><span>${mark("guard", "#9aceff")}承傷</span><span>${mark("heal", "#77deb1")}治療</span></div>${team
    .map(
      (h, i) =>
        `<div class="q${h.q}" style="--damage:${(100 * Number(rows[i]?.match(/\d+/)?.[0] || 0)) / peak}%"><span class="named">${portrait(h)}${look(h)}${h.id === rec?.lastExit ? " ↩" : h.hurt || rows[i]?.includes("倒下") ? " †" : ""}</span>${(rows[i]?.match(/\d+/g) || []).map((n) => "<span>" + n + "</span>").join("")}</div>`,
    )
    .join("")}</div>
${s.log ? "<details><summary>戰鬥分析 · " + s.log.split(" · ")[0] + "</summary><p>" + s.log + "</p></details>" : ""}
${trial ? primary("retryTrial", "重新佈陣") + btn("home", "回遊戲首頁") : s.replay ? btn("replay", "重播戰鬥") : ""}
${trial ? "" : s.phase === "report" ? primary("next", fork(s) ? "前往" + marker(s) : "回到森林") : primary("new", "再啟冒險") + btn("home", "回首頁")}${s.voyage && ["won", "lost"].includes(s.phase) ? codex() : ""}</section></article>`;
}
function arena() {
  return `<article class="battle"><div class="scene"><header><div id="clock">0 s</div><h2>${fork(s) ? marker(s) : route[s.node]}</h2>${mute()}</header>
<div class="enemy"><span>${fork(s) ? beasts[enemies(s)[0]][0] : names[opponents(s)[0]]}</span><div class="health"><i id="enemyhp"></i></div><span id="foepercent"></span></div>
<div id="arena"></div></div>
<section><div id="status" aria-live="off">自動戰鬥　·　接敵中</div>
<div class="squad ${crew().length > 6 ? "full" : ""} ${crew().length <= 2 ? "compact" : ""}">${crew()
    .map(
      (h) =>
        `<div class="q${h.q}"><div class="face">${portrait(h)}</div><div class="vital">${crew().length <= 2 ? look(h) : ""}<div class="health"><i id="hp${h.id}"></i></div><span id="num${h.id}"></span></div></div>`,
    )
    .join("")}</div>
<div class="pair">${btn("pause", "Ⅱ　暫停")}${btn("speed", "▶　1×")}</div>${trial ? '<small id="meter">試玩　·　測量幀率中</small>' : "<small>自動戰鬥　·　90 秒內擊倒所有敵人</small>"}</section></article>`;
}

function feedback(cmd: string, id: number) {
  const h = s.party.find((v) => v.id === id);
  const bust = ["draw", "stand"].includes(cmd) && s.note.includes("爆牌");
  const offer = s.phase === "offer" ? s.offers[0] : null;
  let message = offer
    ? offer.birth.length && s.offers.length === 3 && s.note.startsWith("21 點")
      ? "21 點　✦　三選一"
      : quality[offer.q] + "旅伴現身"
    : bust
      ? s.note.split("·").slice(0, 2).join(" · ")
      : (cmd === "promote" || cmd === "master") && h
        ? look(h) + "　轉職完成"
        : cmd === "branch" && h
          ? ["專精已定", "技能強化", "覺醒完成"][(h.path?.length || 1) - 1]
          : cmd === "gear" && h
            ? look(h) + "　裝備已更新"
            : cmd === "camp" || cmd === "outfit"
              ? s.note
              : cmd === "arrange"
                ? "已重新佈陣"
                : cmd === "next" && s.node <= 2
                  ? "解鎖新職業　" + jobs[s.node + 2]
                  : cmd === "pick"
                    ? s.note
                    : "";
  if (cmd === "consume")
    pulse(ceremony && ceremony.level > ceremony.old ? 22 : 12);
  if (cmd === "deal")
    message = "−" + s.stake + " 金" + (message ? " · " + message : "");
  if (bust && offer) message = "爆牌　·　保底召喚";
  if (cmd === "draw" && !message) pulse(8);
  if (!message) return;
  if (
    offer ||
    bust ||
    ["promote", "branch", "pick", "draw", "deal"].includes(cmd)
  )
    pulse(offer?.q ? 22 : 14);
  const panel = main.querySelector(".sheet");
  const note = document.createElement("div");
  note.className =
    "feedback " + (bust ? "failed" : offer?.q ? "rare q" + offer.q : "");
  note.setAttribute("role", "status");
  note.textContent = message;
  if (panel) note.classList.add("onSheet");
  main.querySelector(".feedback")?.remove();
  main.append(note);
  setTimeout(() => note.remove(), reduced() ? 800 : 1280);
}
let replaying = false;
function render() {
  fitField.disconnect();
  skip();
  const top = main.querySelector(".sheet")?.scrollTop || 0;
  main.scrollTop = 0;
  let panel = "";
  if (view === "eternal") {
    main.innerHTML = tree(purse, focusMark);
    bindTree(main, (i) => {
      // The release of the opening touch must not activate the new dialog.
      main.addEventListener("click", suppressDrag, true);
      setTimeout(
        () => main.removeEventListener("click", suppressDrag, true),
        380,
      );
      focusMark = i;
      sound("tap");
      render();
    });
    return;
  }
  if (
    view === "play" &&
    s?.phase === "map" &&
    s.trace &&
    (s.trace.atlas.offers.length || s.trace.atlas.loot.length)
  ) {
    main.innerHTML = mapPrize(s);
    return;
  }
  if (view === "play" && s?.phase === "map" && s.trace?.edit) {
    main.innerHTML = editor(s, operation, cardPick);
    paintHand(main);
    return;
  }
  if (view === "home" || view === "menu") main.innerHTML = home();
  else if (view === "choose") main.innerHTML = choose();
  else if (view === "recruitMenu")
    panel =
      title("招募永痕", "toBet") +
      "<section>" +
      recruitOptions() +
      btn("toBet", "返回下注") +
      "</section>";
  else if (view === "reclass") {
    const h = hero(selected),
      choices = careers(h.k).filter((k) => k !== h.k);
    panel =
      title("重新轉職", "team") +
      '<section class="orders"><small>同系任選一次，保留已選專精、強化與覺醒，不重領獎勵。</small>' +
      choices
        .map((k) =>
          btn(
            "previewJob:" + k,
            actor(k) +
              "<div><b>" +
              names[k] +
              "</b>" +
              ability(k, h.path?.[2] === 1) +
              "<small>" +
              routes[k] +
              "</small></div>",
            "routecard " + (routePreview === k ? "primary" : ""),
          ),
        )
        .join("") +
      (choices.includes(routePreview)
        ? primary(
            "respec:" + h.id + ":" + routePreview,
            (h.mastery ? "需重選二轉 · " : "") +
              "確認改為" +
              names[routePreview],
          )
        : "") +
      btn("team", "取消") +
      "</section>";
  } else if (view === "book") panel = book();
  else if (view === "routeMap") panel = title("五境遠征") + roadMap(s);
  else if (view === "fire") panel = fire();
  else if (ceremony) {
    panel =
      title("命魂承襲", "close") +
      '<section class="ascend">' +
      rule(s.note) +
      '<div class="ritual">' +
      ceremony.from.map((k) => img(k)).join("") +
      actor(ceremony.to) +
      "</div><h2>" +
      names[ceremony.to] +
      "　Lv." +
      ceremony.level +
      "</h2><p>" +
      (ceremony.level > ceremony.old ? "等級提升" : "命魂融入") +
      "</p><p>已返還　" +
      (s.ledger[s.ledger.length - 1]?.items.map(itemName).join("、") ||
        "無裝備") +
      "</p>" +
      primary(
        "close",
        canPromote(hero(selected)) ? "選擇轉職路線" : "查看英雄",
      ) +
      btn("forest", "回到森林") +
      "</section>";
  } else if (s.phase === "fight") {
    main.innerHTML = arena();
    const stats = trial ? meter(document.getElementById("meter")!) : null;
    player = stage(
      s,
      (b) => {
        if (stats) trialStats = stats.result();
        if (replaying) {
          replaying = false;
          s = restore(raw!);
          render();
          return;
        }
        void exclusive(() => {
          if (storage.getItem(key) !== raw) {
            location.reload();
            return;
          }
          if (!finish(s, b)) return;
          const first = !purse.earned;
          if (!trial && claim(purse, s) && first) intro = s.trace!.receipt![3];
          if (save()) {
            pulse(22);
            sound(s.phase === "lost" ? "lost" : "won");
            render();
          }
        }).catch(error);
      },
      stats?.frame,
      moving ? selected : 0,
    );
    moving = false;
  } else if (view === "team" || view === "feed") panel = team();
  else if (!["map", "hand", "offer"].includes(s.phase))
    main.innerHTML = report();
  if (
    view !== "home" &&
    view !== "menu" &&
    view !== "choose" &&
    ["map", "hand", "offer"].includes(s.phase)
  ) {
    const dock =
      s.phase === "hand"
        ? hand()
        : s.phase === "offer"
          ? offer()
          : panel
            ? ""
            : map();
    const base = main.querySelector<HTMLElement>(".base");
    if (base && s.phase !== "map" && !panel) {
      base.parentElement!.className = "map board " + s.phase;
      base.querySelector("section")!.outerHTML = dock;
      const ground = base.querySelector(".field")!;
      ground.classList.remove("ready", "placing");
      ground.querySelector(".reach")?.remove();
      ground.querySelectorAll("button").forEach((b) => (b.disabled = true));
    } else
      main.innerHTML = `<article class="map board ${s.phase} ${!ready(s) ? "choosing" : ""} ${view === "wager" ? "betting" : ""}"><div class="base" ${panel ? "inert aria-hidden=true" : ""}>${field()}${dock}</div>${panel ? `<div class="sheet" role="dialog" aria-modal="true">${panel}</div>` : ""}</article>`;
    main.querySelector(".trickRail")?.remove();
    if (s.phase === "hand" && !s.trace?.pending && skillBar(s))
      main
        .querySelector(".scene")
        ?.insertAdjacentHTML(
          "beforeend",
          '<div class="trickRail">' + skillBar(s) + "</div>",
        );
    const risk = main.querySelector<HTMLDetailsElement>(".risk");
    if (risk)
      risk.ontoggle = () => {
        if (risk.open) risk.scrollIntoView({ block: "nearest" });
      };
    const viewport = main.querySelector(".fieldView");
    if (viewport) fitField.observe(viewport);
    if (!panel) mountStrips();
    arrival = 0;
    const sheet = main.querySelector(".sheet");
    if (
      sheet &&
      main.dataset.last === view &&
      (view === "fire" || view === "team")
    )
      sheet.scrollTop = top;
  }
  if (s?.phase === "hand" || main.querySelector(".roads canvas[data-card]"))
    paintHand(main);
  const t = s?.trace?.squad;
  if (
    t?.choice &&
    s.phase === "map" &&
    !["home", "menu", "choose", "eternal"].includes(view)
  ) {
    const h = hero(t.fresh),
      old = tags(h)[t.choice.slot];
    main.insertAdjacentHTML(
      "beforeend",
      '<div class="veil intro"><div class="jewel">' +
        glyph(20) +
        "<h2>留下哪一項？</h2>" +
        [old, t.choice.next]
          .map((id, i) =>
            btn(
              "decide:" + h.id + ":" + i,
              (i ? "新 · " : "原 · ") +
                entries[id].name +
                "<small>" +
                entries[id].desc +
                "</small>",
              i ? "primary" : "",
            ),
          )
          .join("") +
        "</div></div>",
    );
  } else if (
    t?.fresh &&
    view === "play" &&
    s.phase === "map" &&
    !panel &&
    !moving &&
    ready(s)
  ) {
    main
      .querySelector(".scene")
      ?.insertAdjacentHTML(
        "beforeend",
        '<div class="trickRail">' +
          btn("freshHero:" + t.fresh, glyph(20) + " 重抽詞綴") +
          "</div>",
      );
  }
  if (intro && view === "play")
    main.insertAdjacentHTML("beforeend", welcome(intro));
  main.dataset.last = view;
  main
    .querySelectorAll<HTMLButtonElement>("button[data-act^='select:']")
    .forEach((el) => {
      const h = hero(Number(el.dataset.act!.split(":")[1]));
      el.setAttribute(
        "aria-label",
        label(h) + " " + quality[h.q] + " Lv." + level(h.xp),
      );
      el.classList.add("q" + h.q);
    });

  const slide = main.querySelector<HTMLElement>(".sheet");
  if (slide) slide.dataset.view = view;
  main
    .querySelectorAll("button.active,button.chosen")
    .forEach((b) => b.setAttribute("aria-pressed", "true"));
}
// Serialize read/compare/write across tabs, including Safari without Web Locks.
async function exclusive(fn: () => void) {
  if (trial) return fn();
  if (navigator.locks) return navigator.locks.request(key, fn);
  return new Promise<void>((resolve, reject) => {
    const db = indexedDB.open(key + "-mutex", 1);
    db.onupgradeneeded = () => db.result.createObjectStore("mutex");
    db.onerror = () => reject(db.error);
    db.onsuccess = () => {
      const tx = db.result.transaction("mutex", "readwrite");
      tx.objectStore("mutex").get(0).onsuccess = () => fn();
      tx.oncomplete = () => {
        db.result.close();
        resolve();
      };
      tx.onabort = () => {
        db.result.close();
        reject(tx.error);
      };
    };
  });
}
let moving = false,
  lastBranch = -1000;
main.onclick = async (e) => {
  if (drag) return;
  const target = e.target as HTMLElement;
  if (
    !busy &&
    target.closest(".field.ready") &&
    !target.closest("button") &&
    moving
  ) {
    await relocate(fieldPoint(target.closest(".field")!, e.clientX, e.clientY));
    return;
  }
  const el = target.closest("button");
  if (!el || el.disabled || busy || !el.isConnected) return;
  skip();
  if (el.dataset.act === "skipFX") return;
  unlock();
  const [a, u, v] = el.dataset.act!.split(":"),
    x = Number(u),
    y = Number(v);
  if (a === "settings") {
    const battle = main.querySelector(".battle") ? player : null;
    const resume = battle && !battle.paused();
    if (resume) battle.pause();
    settings(() => {
      const audio = main.querySelector(".mute");
      if (audio) audio.outerHTML = audioButton();
      if (resume) battle.pause();
    });
    return;
  }
  if (a === "mute") {
    toggle();
    el.outerHTML = audioButton();
    sound("tap");
    return;
  }
  if (a === "pause") {
    const stopped = player.pause();
    el.textContent = stopped ? "▶　繼續" : "Ⅱ　暫停";
    main.querySelector(".battle")!.classList.toggle("stopped", stopped);
    sound("pause");
    return;
  }
  if (a === "speed") {
    el.textContent = "▶　" + player.faster() + "×";
    sound("tap");
    return;
  }
  if (a !== "master" && a !== "previewJob" && a !== "promote" && a !== "respec")
    routePreview = -1;
  if (a === "branch") {
    if (performance.now() - lastBranch < 500) return;
    lastBranch = performance.now();
  }
  let cmd = a,
    X = a === "deal" ? wager : x,
    Y = y;
  if (trial && ["home", "retryTrial", "swapTrial"].includes(a)) {
    if (a === "retryTrial") location.reload();
    else
      location.assign(
        a === "home"
          ? "./"
          : trial === "masters"
            ? "?trial=masters&group=" + ((group + 1) % demoGroups)
            : trial === "solo"
              ? "?trial=eight"
              : "?trial=solo",
      );
    return;
  }
  switch (a) {
    case "node":
      if (view !== "eternal" || !purse.earned) return;
      focusMark = x;
      break;
    case "understood":
      intro = 0;
      break;
    case "playMenu":
      view = "menu";
      break;
    case "eternal":
      if (!purse.earned) return;
      view = "eternal";
      focusMark = -1;
      Object.assign(camera, {
        x: 0,
        y: 0,
        z: Math.min(1, (main.clientWidth - 10) / 375),
      });
      break;
    case "closeMark":
      focusMark = -1;
      break;
    case "buyMark": {
      if (view !== "eternal" || focusMark !== x || trial) return;
      busy = true;
      try {
        await exclusive(() => {
          if (
            purseRaw !== storage.getItem(purseKey) ||
            raw !== storage.getItem(key)
          ) {
            location.reload();
            return;
          }
          if (!buy(purse, x)) return;
          const next = JSON.stringify(purse);
          storage.setItem(purseKey, next);
          purseRaw = next;
          focusMark = -1;
          sound("level");
          pulse(20);
          render();
        });
      } catch {
        error();
      } finally {
        busy = false;
      }
      return;
    }
    case "operation":
      operation = x;
      cardPick = -1;
      break;
    case "selectCard":
      cardPick = x;
      break;
    case "replay":
      s = restore(s.replay);
      replaying = true;
      view = "play";
      break;
    case "book":
      view = "book";
      break;
    case "recruitMenu":
      view = "recruitMenu";
      break;
    case "toBet":
      view = "wager";
      break;
    case "freshHero":
      selected = x;
      moving = false;
      view = "team";
      break;
    case "reclass":
      view = "reclass";
      break;
    case "wager":
      wager = minimum(s);
      previewPoints = 18;
      view = "wager";
      break;
    case "amount":
    case "points":
      if (view !== "wager") return;
      if (a === "points") previewPoints = x;
      else wager = x;
      sound(a === "amount" ? "coin" : "tap");
      const prev = main.querySelector<HTMLElement>(".stakes")!;
      const scroll = prev.scrollTop;
      const offset = Array.from(prev.querySelectorAll("button")).indexOf(el);
      prev.outerHTML = table();
      const next = main.querySelector<HTMLElement>(".stakes")!;
      next.scrollTop = scroll;
      next.querySelectorAll("button")[offset]?.focus({ preventScroll: true });
      return;
    case "fire":
      view = "fire";
      break;
    case "arm":
      armed = !armed;
      break;
    case "divide":
      if (division.second === x && !!division.overflow === !!y) {
        delete division.second;
        delete division.overflow;
      } else Object.assign(division, { second: x, overflow: !!y });
      armed = false;
      break;
    case "passTrait":
      if (
        division.from === x &&
        division.trait === Math.floor(y / 2) &&
        division.slot === y % 2
      )
        delete division.from;
      else
        Object.assign(division, {
          from: x,
          trait: Math.floor(y / 2),
          slot: y % 2,
        });
      armed = false;
      break;
    case "review":
      division = {};
      review = true;
      armed = false;
      break;
    case "edit":
      review = false;
      armed = false;
      stamp = 0;
      break;
    case "stamp":
      stamp = stamp === x ? 0 : x;
      armed = false;
      break;
    case "filter":
      filterBy = (filterBy + 1) % (groups.length + 1);
      break;
    case "sort":
      sortBy = (sortBy + 1) % 3;
      break;
    case "previewJob":
      routePreview = x;
      break;
    case "bag":
      showGear = !showGear;
      break;
    case "forest":
      ceremony = undefined;
      view = "play";
      break;
    case "close":
      ceremony = undefined;
      view = "team";
      break;
    case "home":
      moving = false;
      hint = "";
      view = "home";
      break;
    case "routeMap":
      view = "routeMap";
      break;
    case "rune":
      rune = x;
      break;
    case "night":
      night = !night;
      break;
    case "length":
      shortRun = !shortRun;
      break;
    case "new":
      night = false;
      shortRun = false;
      rune = -1;
      moving = false;
      view = "choose";
      break;
    case "continue":
      view = "play";
      break;
    case "back":
      moving = false;
      view =
        view === "choose"
          ? "home"
          : view === "feed"
            ? "team"
            : s.phase === "offer"
              ? "home"
              : "play";
      break;
    case "team":
      view = "team";
      batch = [];
      review = armed = false;
      filterBy = stamp = 0;
      showGear = false;
      moving = false;
      selected = hero(selected)?.id || s.party[0].id;
      break;
    case "inherit":
      division = {};
      moving = false;
      view = "feed";
      batch = [];
      review = armed = false;
      filterBy = stamp = 0;
      showGear = false;
      break;
    case "material":
      batch = batch.includes(x) ? batch.filter((i) => i !== x) : [...batch, x];
      break;
    case "select":
      selected = x;
      showGear = false;
      break;
    case "done":
      moving = false;
      hint = "";
      break;
    case "deploy":
      selected = x;
      view = "play";
      moving = true;
      hint =
        !s.slots.includes(x) && !s.slots.includes(0)
          ? "滿編 · 點一名上陣英雄替換"
          : s.slots.includes(x)
            ? ""
            : "點空地上陣 · 點隊友替換";
      break;
    case "pawn":
      if (!moving || s.slots.includes(selected)) {
        moving = !moving || selected !== x;
        selected = x;
        hint = "";
        break;
      }
      cmd = "move";
      X = selected;
      Y = s.slots.indexOf(x);
    // Fall through to the same serialized save transaction as all roster edits.
    default: {
      busy = true;
      const transact = () => {
        const previous = s?.hand.length ?? 0;
        if (raw !== storage.getItem(key)) {
          location.reload();
          return;
        }
        if (
          (cmd === "master" || cmd === "promote" || cmd === "respec") &&
          (routePreview !== Y || selected !== X)
        )
          return;
        if (cmd === "start") {
          const fixed = new URLSearchParams(location.search).get("seed");
          s = start(
            fixed
              ? Number(fixed) >>> 0
              : crypto.getRandomValues(new Uint32Array(1))[0],
            x,
            !shortRun,
            s?.growth,
          );
          const id = fixed
            ? ""
            : Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
          if (id) {
            purse.active = id;
            purse.seed = s.seed;
          }
          s.trace = begin(id, purse.owned, !!purse.earned);
          s.trace.atlas.hard = night && !shortRun && hasNode(s, 44);
          operation = 4;
          cardPick = -1;
          selected = 1;
        } else if (cmd === "upgrade") {
          if (!["choose", "team"].includes(view) || !upgrade(s, X)) return;
          if (!save()) return;
          sound("level");
          render();
          main.querySelector(".growth")?.scrollIntoView({ block: "nearest" });
          return;
        } else if (cmd === "consume") {
          const h = hero(selected),
            old = level(h.xp),
            from = batch.map((i) => hero(i).k);
          if (
            !review ||
            !inherit(s, selected, batch, stamp, armed, s.rev, division)
          )
            return;
          ceremony = { from, to: h.k, old, level: level(h.xp) };
          review = armed = moving = false;
          batch = [];
          stamp = 0;
        } else if (!act(s, cmd, X, Y)) return;
        if (cmd === "imprint") {
          operation = 4;
          cardPick = -1;
        }
        if (cmd === "promote") {
          routePreview = -1;
          showGear = false;
        }
        if (cmd === "respec") {
          view = "team";
          routePreview = -1;
        }
        if (cmd === "pick") {
          arrival = s.party[s.party.length - 1].id;
        }
        if (["bench", "move", "arrange", "start"].includes(cmd)) {
          moving = false;
          hint = "";
        }
        if (!save()) return;
        rune = -1;
        if (
          ![
            "seek",
            "train",
            "escape",
            "cover",
            "lethal",
            "reserve",
            "reroll",
            "decide",
            "respec",
            "carrier",
            "outfit",
            "gear",
            "move",
            "arrange",
            "bench",
            "lock",
            "master",
            "escort",
            "branch",
            "promote",
            "favorite",
            "camp",
            "challenge",
          ].includes(cmd)
        )
          view = "play";
        if (
          ["pick", "draw", "deal", "replaceCard", "acceptBust"].includes(cmd)
        ) {
          render();
          present(
            cmd,
            s,
            previous - Number(cmd === "replaceCard" || cmd === "acceptBust"),
          );
          return;
        }
        sound(
          ["reroll", "decide", "respec", "seek", "train"].includes(cmd) ||
            (cmd === "consume" && ceremony && ceremony.level > ceremony.old)
            ? "level"
            : s.phase === "offer"
              ? ["offer", "rare", "epic", "legend"][s.offers[0].q]
              : s.note.includes("爆牌") && ["draw", "stand"].includes(cmd)
                ? "bust"
                : s.note.includes("碎片 +1") && cmd === "stand"
                  ? "shard"
                  : cmd,
        );
        render();
        feedback(cmd, X);
        if (
          [
            "escape",
            "cover",
            "lethal",
            "reserve",
            "reroll",
            "decide",
            "respec",
            "seek",
            "train",
          ].includes(cmd)
        ) {
          const active =
            main.querySelector(".orders") || main.querySelector(".detail");
          active?.classList.add("attuned");
          if (!["seek", "train"].includes(cmd))
            active?.scrollIntoView({ block: "center" });
        }
        if (cmd === "gear" || cmd === "branch" || cmd === "promote") {
          const effect = main.querySelector<HTMLElement>(
            cmd === "gear" ? ".gear" : ".milestones",
          );
          effect?.classList.add("attuned");
        }
        if (cmd === "master" || cmd === "promote" || cmd === "branch")
          main
            .querySelector(".milestones")
            ?.scrollIntoView({ block: "center" });
      };
      try {
        await exclusive(transact);
      } catch {
        error();
      } finally {
        busy = false;
      }
      return;
    }
  }
  sound("tap");
  if (a === "pawn" || a === "done") refreshField();
  else render();
  if (a === "bag" && showGear)
    main.querySelector(".bag")?.scrollIntoView({ block: "nearest" });
  if (a === "freshHero" || a === "divide" || a === "passTrait")
    main.querySelector(".orders")?.scrollIntoView({ block: "center" });
  if (a === "select")
    main.querySelector(".detail")?.scrollIntoView({ block: "start" });
  if (a === "previewJob") {
    main.querySelector(".career")?.scrollIntoView({ block: "start" });
    if (innerHeight < 720)
      main
        .querySelector(".career .primary")
        ?.scrollIntoView({ block: "nearest" });
  }
};
try {
  if (trial) {
    s = trial === "solo" ? start(3, 0) : restore(eight);
    if (trial === "masters") {
      s.guarded = true;
      s.slots.forEach((id, i) => {
        const [mastery, k] = demoForms[(group * 8 + i) % demoForms.length];
        Object.assign(hero(id), {
          k,
          mastery,
          xp: maxXP,
          path: [1, 1, 1],
          practice: false,
          hurt: false,
          ...(mastery === 120 ? { escort: s.slots[(i + 1) % 8] } : {}),
        });
      });
    }
    if (trial === "eight") {
      s.party.find((h) => h.id === 12)!.k = 21;
      s.party.find((h) => h.id === 13)!.k = 2;
      s.guarded = true;
    }
    view = "play";
    selected = 1;
    storage.setItem(key, JSON.stringify(s));
  }
  bootstrapPreview();
  raw = storage.getItem(key);
  purseRaw = storage.getItem(purseKey);
  const journal = storage.getItem(purseKey + "-journal");
  if (journal && !trial) {
    const j = JSON.parse(journal);
    if (j.next === raw && j.before === purseRaw) {
      wallet(j.after);
      storage.setItem(purseKey, j.after);
      purseRaw = j.after;
      localStorage.removeItem(purseKey + "-journal");
    }
  }
  purse = wallet(purseRaw);
  if (raw) {
    s = restore(raw);
    // Only an existing pre-V1, unfinished adventure may migrate on this device.
    if (
      !trial &&
      !s.trace &&
      !purseRaw &&
      !["lost", "won"].includes(s.phase) &&
      !new URLSearchParams(location.search).has("seed")
    ) {
      purse.active = "legacy-" + s.seed;
      purse.seed = s.seed;
      s.trace = begin(purse.active, [], false);
      s.trace.died = s.node > 0 || s.party.some((h) => h.hurt);
    }
  }
  render();
} catch {
  error();
}

function fieldPoint(field: Element, x: number, y: number): Point {
  const b = field.getBoundingClientRect();
  return {
    x: Math.round(((x - b.left) * 480) / b.width),
    y: Math.round(((y - b.top) * 600) / b.height),
  };
}
function swapTarget(id: number, p: Point) {
  if (!inside(p)) return -1;
  let best = -1,
    limit = zone.gap;
  s.field.forEach((q, i) => {
    if (s.slots[i] <= 0 || s.slots[i] === id) return;
    const d = distance(p, q);
    if (d < limit) {
      best = i;
      limit = d;
    }
  });
  return best;
}
// Keep the animated sprites mounted while aiming, including on WebKit.
function refreshField() {
  const ground = main.querySelector<HTMLElement>(".field.ready");
  if (
    !ground ||
    ground.querySelectorAll("button.pawn").length !== crew().length
  )
    return render();
  const template = document.createElement("template");
  template.innerHTML = field();
  const next = template.content;
  ground.className = next.querySelector(".field")!.className;
  ground.closest(".scene")!.querySelector(".scout")!.textContent =
    next.querySelector(".scout")!.textContent;
  ground.querySelector(".reach")?.remove();
  const range = next.querySelector(".reach");
  if (range) ground.prepend(range);
  const foes = next.querySelectorAll(".hostile");
  ground
    .querySelectorAll(".hostile")
    .forEach((foe, i) => (foe.className = foes[i].className));
  for (const h of crew()) {
    const key = '[data-act="pawn:' + h.id + '"]';
    const a = ground.querySelector<HTMLElement>(key),
      b = next.querySelector<HTMLElement>(key);
    if (!a || !b) return render();
    a.className = b.className;
    a.style.cssText = b.style.cssText;
  }
  main.querySelector(".dock")!.outerHTML = map();
}
async function relocate(p: Point, swap = -1) {
  busy = true;
  try {
    await exclusive(() => {
      if (storage.getItem(key) !== raw) {
        location.reload();
        return;
      }
      if (!inside(p)) hint = "超出範圍 · 請點青色區域";
      else if (!s.slots.includes(selected) && !s.slots.includes(0))
        hint = "滿編 · 點一名上陣英雄替換";
      else if (
        !(swap >= 0 ? act(s, "move", selected, swap) : place(s, selected, p))
      )
        hint = "腳點重疊 · 稍微挪開即可";
      else {
        tidy(s);
        if (!save()) return;
        hint = swap >= 0 ? "已換位 · 點空地可繼續移動" : "";
        sound("tap");
      }
      refreshField();
    });
  } catch {
    error();
  } finally {
    busy = false;
  }
}
type Drag = {
  el: HTMLElement;
  field: HTMLElement;
  start: Point;
  origin: Point;
  hero: number;
  pointer: number;
  live: boolean;
};
let drag: Drag | undefined;
function projected(d: Drag, e: PointerEvent) {
  const now = fieldPoint(d.field, e.clientX, e.clientY);
  return {
    x: d.origin.x + now.x - d.start.x,
    y: d.origin.y + now.y - d.start.y,
  };
}
// Touch browsers can redirect a tap on empty ground to a nearby button,
// or omit the first click after dragging. Resolve placement from the raw point.
let tapPoint:
  | { id: number; target: HTMLElement; x: number; y: number }
  | undefined;
main.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0) return;
  main.removeEventListener("click", suppressDrag, true);
  tapPoint = undefined;
  if (drag || busy) return;
  const target = document.elementFromPoint(e.clientX, e.clientY);
  const treeBack = target?.closest<HTMLElement>(".treeBar button");
  if (treeBack) {
    tapPoint = {
      id: e.pointerId,
      target: treeBack,
      x: e.clientX,
      y: e.clientY,
    };
    return;
  }
  let el = target?.closest<HTMLElement>(".ready .pawn[data-act]");
  // Overlapping hit boxes must not let the selected sprite capture its neighbour.
  if (el) {
    let nearest = Infinity;
    for (const pawn of el.parentElement!.querySelectorAll<HTMLElement>(
      "button.pawn",
    )) {
      const box = pawn.getBoundingClientRect();
      if (
        e.clientX < box.left ||
        e.clientX > box.right ||
        e.clientY < box.top ||
        e.clientY > box.bottom
      )
        continue;
      const d = Math.hypot(
        e.clientX - box.left - box.width / 2,
        e.clientY - box.top - box.height / 2,
      );
      if (d < nearest) {
        nearest = d;
        el = pawn;
      }
    }
  }
  if (!el) {
    const hit =
      moving &&
      target?.closest<HTMLElement>(
        '.field.ready,button[data-act="done"],button[data-act="arrange"]',
      );
    if (hit)
      tapPoint = { id: e.pointerId, target: hit, x: e.clientX, y: e.clientY };
    return;
  }
  const field = el.parentElement!,
    id = Number(el.dataset.act!.split(":")[1]);
  el.setPointerCapture(e.pointerId);
  drag = {
    el,
    field,
    start: fieldPoint(field, e.clientX, e.clientY),
    origin: s.field[s.slots.indexOf(id)],
    hero: id,
    pointer: e.pointerId,
    live: false,
  };
};
main.onpointermove = (e) => {
  const d = drag;
  if (!d || d.pointer !== e.pointerId) return;
  const p = projected(d, e),
    { el, field, hero: id } = d,
    k = hero(id).k;
  if (!d.live) {
    if (distance(p, d.origin) < 7) return;
    d.live = true;
    field.querySelector(".reach")?.remove();
    const title = main.querySelector(".travellers .lineup .named");
    if (title)
      title.outerHTML = `<b class="named q${hero(id).q}">${label(hero(id))} ${tier(hero(id).q)}</b>`;
    field.querySelector(".chosen")?.classList.remove("chosen");
    field.classList.add("placing");
    field.insertAdjacentHTML("afterbegin", ring(p, k));
    field.closest(".scene")!.querySelector(".scout")!.textContent =
      rangeText(k);
    el.classList.add("chosen", "dragging");
  }
  const swap = swapTarget(id, p);
  el.classList.toggle(
    "invalid",
    !inside(p) || (swap < 0 && neighbor(s, id, p) >= 0),
  );
  el.style.left = p.x / 4.8 + "%";
  el.style.top = p.y / 6 + "%";
  const reach = field.querySelector<SVGSVGElement>(".reach")!;
  reach.style.left = el.style.left;
  reach.style.top = el.style.top;
  field
    .querySelectorAll<HTMLElement>("[data-act]")
    .forEach((a) =>
      a.classList.toggle(
        "exchange",
        swap >= 0 && a.dataset.act === "pawn:" + s.slots[swap],
      ),
    );
};
function cancelDrag(e: PointerEvent) {
  if (tapPoint?.id === e.pointerId) tapPoint = undefined;
  if (drag?.pointer !== e.pointerId) return;
  drag = undefined;
  refreshField();
}
main.onpointercancel = cancelDrag;
main.onlostpointercapture = cancelDrag;
main.onpointerup = (e) => {
  if (tapPoint?.id === e.pointerId) {
    const { x, y, target } = tapPoint;
    tapPoint = undefined;
    main.addEventListener("click", suppressDrag, true);
    if (
      !busy &&
      target.isConnected &&
      Math.hypot(x - e.clientX, y - e.clientY) < 10
    ) {
      if (target.matches("button")) target.click();
      else void relocate(fieldPoint(target, x, y));
    }
    return;
  }

  const d = drag;
  if (!d || d.pointer !== e.pointerId) return;
  drag = undefined;
  if (busy) return;
  if (!d.live) d.el.click();
  main.addEventListener("click", suppressDrag, true);
  if (!d.live) return;
  selected = d.hero;
  moving = true;
  const p = projected(d, e);
  void relocate(p, swapTarget(selected, p));
};

function suppressDrag(e: MouseEvent) {
  if (!e.isTrusted || !e.detail) return;
  main.removeEventListener("click", suppressDrag, true);
  e.preventDefault();
  e.stopImmediatePropagation();
}
