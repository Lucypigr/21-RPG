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
const img = (k: number) => `<img src="./art/unit${k}.png" alt="${names[k]}">`;
const btn = (a: string, label: string, c = "", disabled = false) =>
  `<button data-act="${a}" class="${c}" ${disabled ? "disabled" : ""}>${label}</button>`;
const primary = (a: string, label: string, d = false) =>
  btn(a, label, "primary", d);
const textCard = (n: number) =>
  "♠♥♣♦"[Math.floor(n / 13)] +
  ["A", 2, 3, 4, 5, 6, 7, 8, 9, 10, "J", "Q", "K"][n % 13];
function card(id: number, index: number) {
  const icon = textCard(id)[0],
    sym = suit(icon),
    r = rank(id),
    corner = textCard(id).slice(1) + "<br>" + sym;
  const offset = index - (s.hand.length - 1) / 2;
  return `<div style="--turn:${offset * Math.min(9, 26 / s.hand.length)}deg;--dip:${Math.abs(offset) * 6}px" class="card ${"♥♦".includes(icon) ? "red" : ""}"><b>${corner}</b><div>${r > 10 ? "<strong class=royal>" + textCard(id).slice(1) + sym + "</strong>" : r === 1 ? "<strong>" + sym + "</strong>" : Array.from({ length: r }, () => "<i>" + sym + "</i>").join("")}</div><b>${corner}</b></div>`;
}
const icon = (i: number) =>
  `<i class="ico" style="--i:${i}" aria-hidden="true"></i>`;
const mute = () =>
  btn(
    "mute",
    icon(12) + "<span>" + (muted ? "靜音" : "音效") + "</span>",
    "mute " + (muted ? "off" : ""),
  );
const title = (name: string, a = "back") =>
  `<header>${btn(a, icon(11) + "<span>" + (a === "home" ? "首頁" : "返回") + "</span>", "back")}<h2>${name}</h2>${mute()}</header>`;
const rule = (t: string) => `<div class="rule">${t}</div>`;
const hero = (id: number) => s.party.find((h) => h.id === id)!;
const label = (h: Hero) => names[h.k] + " #" + h.id;
const crew = () => s.slots.filter((v) => v > 0).map(hero);
const actor = (k: number) =>
  `<i role="img" aria-label="${names[k]}" class="wanderer" style="--job:${k}"></i>`;
const face = (k: number) => `<div class="face">${img(k)}</div>`;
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
  return `<article class="home">${motes()}<aside>${mute()}</aside>
<div class="logo">${crest}<h1>命牌</h1><h2>無盡征途</h2><small>FATECARDS</small></div>
<div class="vanguard">${[2, 0, 1].map(actor).join("")}</div><footer>${raw ? primary("continue", "繼續旅程") + btn("new", "新冒險") : primary("new", "開啟新冒險") + rule("第一幕　低語森林")}</footer></article>`;
}
function choice(k: number, a: string, h?: Hero) {
  return btn(
    a,
    face(k) +
      `<div><b>${names[k]}</b><em>${h ? quality[h.q] : jobs[k]}</em><p>${skills[k]}</p>${h ? "<small>" + traits[h.t] + "</small>" : ""}</div><span>›</span>`,
    "choice job" + k + " q" + (h?.q ?? 0),
  );
}
function choose() {
  return (
    title("選擇旅伴") +
    `<section class="choose">${rule("選擇一位初始英雄")}${raw ? '<p class="warn">選定英雄後，會取代上次旅程。</p>' : ""}${jobs.map((_, i) => choice(i, "start:" + i)).join("")}<small>選擇一位，其他旅伴可透過命牌召喚。</small></section>`
  );
}
function map() {
  const n = s.node,
    c = crew(),
    type = ["普通", "普通", "精英", "營地", "首領"];
  return `<article class="map"><div class="vista">${title("低語森林", "home")}<div class="resource"><span>${icon(5)}券 ${s.tickets}</span><span>${icon(6)}碎片 ${s.shards}/3</span><span>${icon(4)}上陣 ${c.length}/6</span></div>${motes()}
<div class="cast">${c.map((h) => actor(h.k)).join("")}</div></div>
<section class="camp"><div class="path">${type.map((t, i) => `<div class="${i === n ? "here" : i < n ? "past" : ""}"><span>${i < n ? "✓" : icon([0, 0, 1, 7, 8][i])}</span>${t}</div>`).join("")}</div>
<p role="status" class="notice ${s.note.includes("承襲") ? "soul" : s.note.includes("爆牌") ? "warn" : ""}">${s.note}</p>
<div class="encounter"><div><small>第 ${n + 1} 站　·　${type[n]}</small><h2>${route[n]}</h2>${foes[n].map((k) => names[k]).join("、") || "全員療傷，獲得兩張券"}</div>${n === 3 ? icon(7) : img(foes[n][0])}</div>
<div class="pair">${btn("deal", icon(3) + "命牌召喚", "", !s.tickets || s.party.length >= 12)}${btn("team", icon(4) + "編隊養成")}</div>
${s.shards >= 3 ? btn("redeem", "兌換普通英雄 · 3 碎片", "", s.party.length >= 12) : ""}
${primary("go", icon(n === 3 ? 7 : 0) + (n === 3 ? "營火休整" : n === 4 ? "迎戰鹿王" : "進入戰鬥"))}
<small>${s.party.length >= 12 ? "名額已滿，請先承襲" : n === 4 ? "鹿王半血後加速，雷暴攻擊全隊" : s.gear[0] === 0 ? "點「編隊養成」，為英雄裝備月刃" : "戰鬥全自動，可暫停與加速"}</small>
</section></article>`;
}
function hand() {
  const pile = s.deck.length ? s.deck : s.discard;
  const odds = bustOdds(s.hand.map(rank), pile.map(rank))!,
    n = score(s);
  const result =
    n < 17
      ? s.fails === 3
        ? ""
        : "無英雄"
      : n === 17
        ? "碎片 +1"
        : "召喚一名英雄";
  const safe = odds.probability < 0.33;
  const guaranteed = n < 18 && s.fails === 3;
  return `<article class="table"><header><span>${icon(5)} ${s.tickets}</span><h2>命牌召喚</h2>${mute()}</header>
  <section>
  <div class="altar">${motes()}<div class="score" style="--arc:${(n / 21) * 360}deg"><strong>${n}</strong><small>目前點數</small></div>
  <div class="cards" style="--step:${Math.min(99, 174 / (s.hand.length - 1))}px">${s.hand.map(card).join("")}</div></div>
  <div class="decision">
  <div class="risk ${safe ? "safe" : ""}"><div>再抽一張的爆牌率 <b>${(odds.probability * 100).toFixed(1)}%</b></div>
  <div class="track"><i style="width:${100 * odds.probability}%"></i></div>
  <small>剩餘 ${odds.total} 張　·　其中 ${odds.busts} 張會爆牌</small></div>
  <div class="forecast">現在停牌　<b>${result}${guaranteed ? (n === 17 ? " ＋ 保底英雄" : "保底英雄") : ""}</b></div>
  ${n >= 18 ? '<div class="odds">' + rates[n - 18].map((v, i) => `<span class="q${i}">${quality[i]} <b>${v / 10}%</b></span>`).join("") + "</div>" : "<small>17 點得碎片　18–20 點召喚　21 點三選一</small>"}
  <div class="pair">${btn("stand", "停牌", n >= 18 ? "primary" : "")}${btn("draw", icon(3) + "抽一張", n >= 18 ? "" : "primary")}</div>
  <small>連續失敗 ${s.fails} 次　·　第四次失敗保底普通英雄<br>A 可計 1 或 11　·　J Q K 計 10</small>
  </div></section></article>`;
}
function offer() {
  const cards = s.offers[0].birth;
  return (
    title("命魂甦醒", "home") +
    `<section class="reveal q${s.offers[0].q}">${motes()}<div class="seal">${icon(9)}</div>
${rule(s.note)}<div>${cards.map(textCard).join("　")}</div><p>${s.offers.length === 3 ? "同品質三選一 · 選擇旅伴" : "點選英雄加入隊伍"}</p>
${s.offers.map((h, i) => choice(h.k, "pick:" + i, h)).join("")}</section>`
  );
}
function feed(h: Hero, f?: Hero) {
  return (
    title("命魂承襲") +
    `<section class="inherit">${rule("受體 · " + label(h))}
${
  f
    ? `<div class="panel" role="group" aria-label="承襲確認"><div class="transfer">${img(f.k)}${icon(9)}${img(h.k)}</div><b>${quality[f.q]} · ${label(f)} ${s.slots.includes(f.id) ? "（已上陣）" : "（候補）"}</b><p>${traits[f.t]}</p><hr><h2>+${gain(h, f)} XP</h2>Lv.${level(h.xp)} → Lv.${level(h.xp + gain(h, f))}<p>每級提高 17% 基礎攻擊及生命</p><p class="warn">素材會永久消失，裝備退回背包。</p></div>${primary("feed:" + h.id + ":" + f.id, "確認永久消耗", !gain(h, f))}`
    : "<p>選擇一名未鎖定的英雄作為素材</p>" +
      s.party
        .filter((v) => v !== h)
        .map((v) =>
          btn(
            "material:" + v.id,
            face(v.k) +
              "<div>" +
              label(v) +
              " · " +
              quality[v.q] +
              "<br><small>" +
              traits[v.t] +
              "</small></div><b>" +
              (v.locked ? "已鎖定" : "+" + gain(h, v) + " XP") +
              "</b>",
            "material",
            v.locked,
          ),
        )
        .join("")
}
${btn("team", "取消")}</section>`
  );
}
function team() {
  const h = hero(selected) || s.party[0],
    f = hero(material);
  if (view === "feed") return feed(h, f);
  const reserve = s.party.filter((v) => !s.slots.includes(v.id));
  const cell = (id: number, i: number) =>
    id < 0
      ? '<div class="locked">' + icon(10) + "</div>"
      : btn(
          "cell:" + i,
          id
            ? img(hero(id).k) + "<small>" + names[hero(id).k] + "</small>"
            : "＋",
          "cell " +
            (id ? "filled q" + hero(id).q : "empty") +
            (h.id === id ? " active" : ""),
        );
  return (
    title("編隊養成") +
    `<section class="team"><div class="formation"><div class="lineup"><b>出戰陣容</b><span>${crew().length} / 6</span></div><small>${moving ? "選擇目標格，交換或移動英雄" : "點選英雄查看詳情，再點格子換位"}</small>
 <div class="grid"><span>前排</span>${s.slots.slice(0, 4).map(cell).join("")}<span>後排</span>${s.slots
   .slice(4)
   .map((id, i) => cell(id, i + 4))
   .join("")}</div></div>
 ${reserve.length ? '<div class="reserve">候補 ' + reserve.map((v) => btn("select:" + v.id, label(v))).join("") + "</div>" : ""}
 <div class="detail job${h.k} q${h.q}"><div class="portrait">${actor(h.k)}</div><div><b>${label(h)}</b><em>${quality[h.q]}</em>
 <p>Lv.${level(h.xp)}　${h.xp} XP ${h.hurt ? "重傷 55% HP" : ""}</p><meter max="520" value="${h.xp}"></meter>
 <p>${skills[h.k]}</p><small>${traits[h.t]}</small></div>
 ${h.birth.length ? "<small>出生牌　" + h.birth.map(textCard).join(" ") + "</small>" : ""}</div>
 <div class="gear">${items
   .map((item, i) => {
     const id = s.gear[i],
       [name, stat] = item.split(" · ");
     return btn(
       "gear:" + h.id + ":" + i,
       icon(i) +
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
       id === h.id ? "active" : "",
       id < 0,
     );
   })
   .join("")}</div>
 <div class="pair utilities">${btn("lock:" + h.id, icon(10) + (h.locked ? "已鎖 · 解鎖" : "鎖定"), h.locked ? "active" : "")}${btn("bench:" + h.id, "轉候補", "", !s.slots.includes(h.id) || crew().length === 1)}</div>
 ${primary("inherit", icon(9) + "命魂承襲", s.party.length < 2)}</section>`
  );
}
function report() {
  const rows = s.summary.split("\n");
  return `<article class="report ${s.phase === "lost" ? "defeat" : ""}"><div class="vista">${crest}<h1>${s.phase === "lost" ? "旅途終止" : s.phase === "won" ? "破曉之誓" : "戰鬥勝利"}</h1>${
    s.phase === "lost"
      ? ""
      : '<div class="survivors">' +
        crew()
          .filter((h) => !h.hurt)
          .map((h) => actor(h.k))
          .join("") +
        "</div>"
  }</div><section>
${rule(s.note)}<small>召喚 ${s.hits} / ${s.draws}　·　承襲 ${s.fed} 次</small>
<div class="panel stats"><div><span>出戰英雄</span><span>傷害</span><span>承傷</span><span>治療</span></div>${crew()
    .map(
      (h, i) =>
        `<div><span>${img(h.k)}${names[h.k]}${h.hurt ? " †" : ""}</span>${(rows[i]?.match(/\d+/g) || []).map((n) => "<span>" + n + "</span>").join("")}</div>`,
    )
    .join("")}</div>
${s.phase === "report" ? primary("next", "回到森林") : primary("new", "再啟冒險") + btn("home", "回首頁")}</section></article>`;
}
function arena() {
  return `<article class="battle"><div class="scene"><header><div id="clock">0 s</div><h2>${route[s.node]}</h2>${mute()}</header>
<div class="enemy"><span>${names[foes[s.node][0]]}</span><div class="health"><i id="enemyhp"></i></div><span id="foepercent"></span></div>
<div id="arena"></div></div>
<section><div id="status" aria-live="off">自動戰鬥　·　接敵中</div>
<div class="squad ${crew().length <= 2 ? "compact" : ""}">${crew()
    .map(
      (h) =>
        `<div>${face(h.k)}<div class="vital">${crew().length <= 2 ? names[h.k] : ""}<div class="health"><i id="hp${h.id}"></i></div><span id="num${h.id}"></span></div></div>`,
    )
    .join("")}</div>
<div class="pair">${btn("pause", "Ⅱ　暫停")}${btn("speed", "▶　1×")}</div><small>自動戰鬥　·　90 秒內擊倒所有敵人</small></section></article>`;
}

function render() {
  const top = main.scrollTop;
  main.scrollTop = 0;
  if (view === "home") main.innerHTML = home();
  else if (view === "choose") main.innerHTML = choose();
  else if (s.phase === "fight") {
    main.innerHTML = arena();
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
    el.outerHTML = mute();
    sound("tap");
    return;
  }
  if (a === "pause") {
    el.textContent = player.pause() ? "▶　繼續" : "Ⅱ　暫停";
    return;
  }
  if (a === "speed") {
    el.textContent = "▶　" + player.faster() + "×";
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
            ? s.offers[0]?.q >= 2
              ? "epic"
              : "offer"
            : s.note.includes("爆牌") && ["draw", "stand"].includes(cmd)
              ? "bust"
              : s.note.includes("碎片 +1") && cmd === "stand"
                ? "shard"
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
