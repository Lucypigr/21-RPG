import { suit } from "./suit";
import "./style.css";
import {
  act,
  start,
  rank,
  level,
  gain,
  score,
  quality,
  route,
  foes,
  items,
  skills,
  traits,
  names,
  jobs,
  rates,
  type Run,
  type Hero,
} from "./core/run";
import { bustOdds } from "./core/hand";
import { finish } from "./core/battle";
import { stage } from "./stage";
import { muted, unlock, toggle, sound } from "./sound";

const main = document.querySelector("main")!;
const key = "fatecards-act1-v1";
let raw = localStorage.getItem(key),
  s: Run,
  view = "home",
  selected = 0,
  material = 0,
  player: ReturnType<typeof stage>,
  busy = false;
function error() {
  main.innerHTML =
    "<section>存檔無法讀寫，已停止操作。請保留原始資料並檢查瀏覽器儲存空間或版本。</section>";
}
function save() {
  if (localStorage.getItem(key) !== raw) {
    location.reload();
    return false;
  }
  try {
    const next = JSON.stringify(s);
    localStorage.setItem(key, next);
    raw = next;
    return true;
  } catch {
    error();
    return false;
  }
}
window.addEventListener("storage", (e) => {
  if (e.key === key) location.reload();
});
const img = (k: number) => `<img src="./${k}.png" alt="${names[k]}">`;
const btn = (a: string, label: string, c = "", disabled = false) =>
  `<button data-act="${a}" class="${c}" ${disabled ? "disabled" : ""}>${label}</button>`;
const primary = (a: string, label: string, d = false) =>
  btn(a, label, "primary", d);
const title = (t: string) =>
  `<header>${btn("back", "‹ 返回")}<h2>${t}</h2>${mute()}</header>`;
const mute = () => btn("mute", muted ? "靜音" : "音效", "mute");
const textCard = (n: number) =>
  "♠♥♣♦"[Math.floor(n / 13)] +
  ["A", 2, 3, 4, 5, 6, 7, 8, 9, 10, "J", "Q", "K"][n % 13];
function card(id: number) {
  const icon = textCard(id)[0],
    sym = suit(icon),
    r = rank(id),
    corner = textCard(id).slice(1) + "<br>" + sym;
  return `<div class="card ${"♥♦".includes(icon) ? "red" : ""}"><b>${corner}</b><div>${r > 10 ? img([0, 4, 3][r - 11]) : r === 1 ? "<strong>" + sym + "</strong>" : Array.from({ length: r }, () => "<i>" + sym + "</i>").join("")}</div><b>${corner}</b></div>`;
}
function home() {
  return `<article class="home"><aside>${mute()}</aside><div class="logo"><small>F A T E C A R D S</small><h1>命牌</h1><h2>✦　無 盡 征 途　✦</h2></div>
 <div class="fan">${card(11)}${card(26)}${card(23)}</div>
 <footer>${raw ? primary("continue", "繼續旅程") + btn("new", "新冒險") : primary("new", "開啟新冒險")}<small>第一幕　·　低語森林</small></footer></article>`;
}
function choose() {
  return (
    title("選擇旅伴") +
    `<section><p>帶一名英雄進入森林。其餘同伴可用命牌召喚。</p><div class="list">${jobs.map((j, k) => btn("start:" + k, img(k) + "<div><b>" + names[k] + "　" + j + "</b><br>" + skills[k] + "</div>", "row")).join("")}</div>${raw ? "<p>選擇後將取代這台裝置上的舊旅程。</p>" : ""}</section>`
  );
}
function map() {
  const n = s.node;
  return `<div class="vista"><header>${btn("home", "首頁")}<h2>低語森林</h2>${mute()}</header><div class="cast">${s.slots
    .filter((x) => x > 0)
    .map((id) => img(hero(id).k))
    .join("")}</div></div>
 <section class="camp"><div class="resource"><span>召喚券　${s.tickets}</span><span>碎片　${s.shards} / 3</span><span>上陣　${s.slots.filter((v) => v > 0).length} / 6</span></div>
 <p class="notice ${s.note.includes("承襲") ? "soul" : ""}" role="status">${s.note}</p>
 <div class="path">${route.map((_, i) => `<span class="${i === n ? "here" : i < n ? "past" : ""}">${i < n ? "✓" : ["Ⅰ", "Ⅱ", "Ⅲ", "♨", "♛"][i]}</span>`).join("")}</div>
 <div class="encounter"><div><small>${["普通戰", "普通戰", "精英戰", "營地", "首領戰"][n]}　·　${n + 1} / 5</small><h2>${route[n]}</h2>${foes[n].map((k) => names[k]).join("、") || "全員療傷，獲得兩張券"}</div>${n === 3 ? "<strong>♨</strong>" : img(foes[n][0])}</div>
 <div class="pair">${btn("deal", "命牌召喚", "", !s.tickets || s.party.length >= 12)}${btn("team", "編隊與養成")}</div>
 ${s.shards >= 3 ? btn("redeem", "兌換普通英雄 · 3 碎片", "", s.party.length >= 12) : ""}
 ${primary("go", n === 3 ? "在營火旁休整" : "進入" + (n === 4 ? "首領戰" : "戰鬥"))}
 <small>${s.party.length >= 12 ? "隊伍已滿，請先承襲" : n === 4 ? "鹿王半血後加速，雷暴攻擊全隊" : "戰鬥全自動 · 出發前記得裝備月刃"}</small></section>`;
}
function hand() {
  const pile = s.deck.length ? s.deck : s.discard;
  const odds = bustOdds(s.hand.map(rank), pile.map(rank))!,
    n = score(s);
  const result = n < 17 ? "無英雄" : n === 17 ? "碎片 +1" : "召喚一名英雄";
  return `<article class="table"><header>券　${s.tickets}<h2>命牌召喚</h2>${mute()}</header><section>
 <div class="score"><small>目前點數</small><strong>${n}</strong></div>
 <div class="cards" style="--step:${Math.min(115, 165 / (s.hand.length - 1))}px">${s.hand.map(card).join("")}</div>
 <h2>下一抽爆牌率　${(odds.probability * 100).toFixed(1)}%</h2><p>剩餘 ${odds.total} 張中有 ${odds.busts} 張會爆牌</p>
 <div class="panel">停牌 · ${result}<br><small>${n >= 18 ? rates[n - 18].map((v, i) => quality[i] + v / 10 + "%").join(" ") : "17 得碎片，18–20 召喚，21 三選一"}</small></div>
 <div class="pair">${btn("stand", "停牌")}${primary("draw", "抽一張")}</div>
 <small>A 自動計 1 或 11 · J Q K 計 10<br>連續失敗 ${s.fails} 次 · 第四次失敗保底普通英雄</small></section></article>`;
}
function offer() {
  return `<article class="table"><header>${btn("home", "首頁")}<h2>命魂甦醒</h2>${mute()}</header><section><h2>${s.note}</h2><p>${s.offers.length === 3 ? "三選一 · 選擇一名旅伴" : "點選英雄加入隊伍"}</p>
 <div class="list">${s.offers.map((h, i) => btn("pick:" + i, img(h.k) + "<div><b>" + quality[h.q] + " · " + names[h.k] + "</b><br>" + skills[h.k] + "<br><small>" + traits[h.t] + "</small></div>", "row glow q" + h.q)).join("")}</div></section></article>`;
}
const hero = (id: number) => s.party.find((h) => h.id === id)!;
const label = (h: Hero) => names[h.k] + " #" + h.id;
function team() {
  const h = hero(selected) || s.party[0],
    f = hero(material);
  const cell = (id: number, i: number) =>
    id < 0
      ? '<div class="locked">未解鎖</div>'
      : btn(
          "cell:" + i,
          id
            ? img(hero(id).k) + "<small>" + names[hero(id).k] + "</small>"
            : "＋",
          "cell " + (h.id === id ? "active" : ""),
        );
  return (
    title("編隊與養成") +
    `<section>${
      view === "feed"
        ? `<h2>命魂承襲 · ${label(h)}</h2><p>選擇一名未鎖定的素材，裝備會退回背包。</p>
 ${
   f
     ? `<div class="panel"><p>${quality[f.q]} · ${label(f)} ${s.slots.includes(f.id) ? "（已上陣）" : "（候補）"}<br>${traits[f.t]}</p>素材將永久消失<br>${label(h)} +${gain(h, f)} XP · Lv.${level(h.xp)} → ${level(h.xp + gain(h, f))}<p>升級每級提高 17% 基礎攻擊及生命</p>${primary("feed:" + h.id + ":" + f.id, "確認永久消耗", !gain(h, f))}</div>`
     : s.party
         .filter((v) => v !== h)
         .map((v) =>
           btn(
             "material:" + v.id,
             label(v) +
               " · " +
               quality[v.q] +
               (v.locked ? " 已鎖定" : " +" + gain(h, v) + " XP"),
             "",
             v.locked,
           ),
         )
         .join("")
 }
 ${btn("team", "取消")}`
        : `
 <small>前排 · 點選英雄，再點格子交換或移動</small><div class="grid">${s.slots.map(cell).join("")}</div>
 <small>後排　／　候補 ${
   s.party
     .filter((v) => !s.slots.includes(v.id))
     .map((v) => btn("select:" + v.id, label(v)))
     .join("") || "無"
 }</small>
 <div class="panel"><div class="row">${img(h.k)}<div><b>${label(h)} · ${quality[h.q]}</b><br>Lv.${level(h.xp)}　${h.xp} XP ${h.hurt ? "重傷 55% HP" : ""}<br>${skills[h.k]}</div></div>
 <small>${traits[h.t]}　${h.birth.map(textCard).join(" ")}</small></div>
 ${s.gear.map((id, i) => (id >= 0 ? btn("gear:" + h.id + ":" + i, items[i] + "　" + (id === h.id ? "卸下" : id ? "從 " + label(hero(id)) + " 轉移" : "裝備"), id === h.id ? "active" : "") : "")).join("")}
 <div class="pair">${btn("lock:" + h.id, h.locked ? "解鎖" : "鎖定")}${btn("bench:" + h.id, "轉候補", "", !s.slots.includes(h.id) || s.slots.filter((v) => v > 0).length === 1)}</div>
 ${primary("inherit", "命魂承襲", s.party.length < 2)}`
    }</section>`
  );
}
function report() {
  return `<div class="vista"><h1>${s.phase === "lost" ? "旅途終止" : s.phase === "won" ? "破曉之誓" : "戰鬥勝利"}</h1></div><section><h2>${s.note}</h2><small>召喚 ${s.hits} / ${s.draws}　·　承襲 ${s.fed} 次</small><div class="panel stats">${s.summary}</div>
 ${s.phase === "report" ? primary("next", "回到森林") : primary("new", "再啟冒險") + btn("home", "回首頁")}</section>`;
}
function render() {
  const top = main.scrollTop;
  main.scrollTop = 0;
  if (view === "home") main.innerHTML = home();
  else if (view === "choose") main.innerHTML = choose();
  else if (s.phase === "fight") {
    main.innerHTML = `<section><small>低語森林　/　自動戰鬥</small><h2>${route[s.node]}</h2><div id="clock">0 s</div></section><div id="arena"></div><section><b id="status">接敵中</b><div class="pair">${btn("pause", "暫停")}${btn("speed", "1×")}</div><small>綠色為友方 · 90 秒內擊倒所有敵人</small>${mute()}</section>`;
    player = stage(s, (b) => {
      if (finish(s, b) && save()) {
        sound(s.phase === "lost" ? "lost" : "won");
        render();
      }
    });
  } else
    main.innerHTML =
      s.phase === "hand"
        ? hand()
        : s.phase === "offer"
          ? offer()
          : s.phase !== "map"
            ? report()
            : view === "team" || view === "feed"
              ? team()
              : map();
  if (view === "team" && moving) main.scrollTop = top;
}
let moving = false;
main.onclick = async (e) => {
  const el = (e.target as HTMLElement).closest("button");
  if (!el || el.disabled || busy) return;
  unlock();
  const [a, u, v] = el.dataset.act!.split(":"),
    x = Number(u),
    y = Number(v);
  if (a === "mute") {
    toggle();
    el.textContent = muted ? "靜音" : "音效";
    sound("tap");
    return;
  }
  if (a === "pause") {
    el.textContent = player.pause() ? "繼續" : "暫停";
    return;
  }
  if (a === "speed") {
    el.textContent = player.faster() + "×";
    return;
  }
  let cmd = a,
    X = x,
    Y = y;
  switch (a) {
    case "home":
      view = "home";
      break;
    case "new":
      moving = false;
      view = "choose";
      break;
    case "continue":
      view = "play";
      break;
    case "back":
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
      material = 0;
      moving = false;
      selected = hero(selected)?.id || s.party[0].id;
      break;
    case "inherit":
      view = "feed";
      material = 0;
      break;
    case "material":
      material = x;
      break;
    case "select":
      selected = x;
      moving = true;
      break;
    case "cell":
      if (!moving && s.slots[x] > 0) {
        selected = s.slots[x];
        moving = true;
        break;
      }
      cmd = "move";
      X = selected;
      Y = x;
      moving = false;
    default: {
      busy = true;
      const transact = () => {
        if (raw !== localStorage.getItem(key)) {
          location.reload();
          return;
        }
        if (cmd === "start") {
          const fixed = new URLSearchParams(location.search).get("seed");
          s = start(
            fixed
              ? Number(fixed) >>> 0
              : crypto.getRandomValues(new Uint32Array(1))[0],
            x,
          );
          selected = 1;
        } else if (!act(s, cmd, X, Y)) return;
        if (!save()) return;
        if (!["gear", "move", "bench", "lock"].includes(cmd)) view = "play";
        sound(
          s.phase === "offer"
            ? "offer"
            : s.note.includes("爆牌") && ["draw", "stand"].includes(cmd)
              ? "bust"
              : cmd,
        );
        render();
      };
      try {
        if (navigator.locks) await navigator.locks.request(key, transact);
        else transact();
      } finally {
        busy = false;
      }
      return;
    }
  }
  sound("tap");
  render();
};
try {
  if (raw) {
    s = JSON.parse(raw);
    if (
      s.version !== 1 ||
      !s.party.length ||
      s.deck.length + s.hand.length + s.discard.length !== 52
    )
      throw Error();
  }
  render();
} catch {
  error();
}
