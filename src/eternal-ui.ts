import { allowed, balance, hasNode, nodes, type Wallet } from "./core/eternal";
import { forgeable, change, cardLabel } from "./core/voyage";
import type { Run } from "./core/run";
import "./eternal.css";

// Hand-plotted 16px glyphs. Branch tint is separate from the gilded frame.
const eye =
  "M1 7h2V5h2V4h6v1h2v2h2v2h-2v2h-2v1H5v-1H3V9H1zM5 6v4h6V6zM7 7h2v2H7z";
const card = "M3 2h10v12H3zM5 4v8h6V4z";
const plus = "M7 5h2v2h2v2H9v2H7V9H5V7h2z";
const star = "M7 1h2v4h2v2h4v2h-4v2H9v4H7v-4H5V9H1V7h4V5h2z";
const paths = [
  eye,
  eye + "M3 1h10v1H3zM3 14h10v1H3z",
  "M2 4h3v2h2v2h2v2h2v2H8v-2H6V8H4V6H2zM10 4h3v2h-2v2H9V6h1zM6 10v2H4v2H1v-2h2v-2zM1 1h14v1H1z",
  "M1 4h9V1h2v2h2v2h2v1H1zM15 10H6v-2H4v2H2v2H0v1h4v2h2v-3h9z",
  "M3 1h10v3h-2v2H9v4h2v2h2v3H3v-3h2v-2h2V6H5V4H3zM5 3h6v1H5zM6 12h4v1H6z",
  "M1 5h2V3h3V1h2v7H1zM6 4h6v2h2v6h-2v2H4v-2h6v-2h2V7H6z",
  "M2 2h12v8h-2v2h-2v2H6v-2H4v-2H2zM4 6h8v2H4z",
  "M3 3h10v10H3zM5 5v6h6V5zM7 7h2v2H7z",
  "M1 4h2V2h3v2h4V2h3v2h2v5h-2v2h-2v2H9v2H7v-2H5v-2H3V9H1zM4 6h2v2H4z",
  card + "M6 5h4v2H8v1h2v3H6V9h2V8H6z",
  "M7 1h2v2h2v2h2v2h2v2h-2v2h-2v2H9v2H7v-2H5v-2H3V9H1V7h2V5h2V3h2zM7 5v6h2V5z",
  plus + "M1 4h2V2h9v2H3v8H1zM6 13h8v2H6z",
  card + plus,
  card + "M6 7h4v2H6z",
  star,
  // Hero constellations: rank chevrons, recruitment sigils, battlefield orders.
  "M2 7h2V5h2V3h4v2h2v2h2v3h-3V8H9v5H7V8H5v2H2z",
  "M7 14V8H3v2H1V4h6v2H5v1h6V6H9V4h6v6h-2V8H9v6z",
  "M1 5h2V3h8V1h2v2h2v3h-2v2h-2V6H4v4H1zM15 11h-2v2H5v2H3v-2H1v-3h2V8h2v2h7V8h3z",
  "M2 6h2V4h2V2h4v2h2v2h2v3h-3V7H9V5H7v2H5v2H2zM2 12h2v-2h2V8h4v2h2v2h2v3h-3v-2H9v-2H7v2H5v2H2z",
  "M1 2h4v4h6V2h4v5h-2v2h-3v5H6V9H3V7H1z",
  "M4 1h8v2h2v9h-2v2H4v-2H2V3h2zM4 4v3h3V4zM9 9v3h3V9zM7 7v2h2V7z",
  "M1 3h6v10H1zM3 5v6h2V5zM9 3h6v10H9zM11 5v6h2V5z",
  "M7 0h2v3h3v2h2v2h2v2h-2v2h-2v2H9v3H7v-3H4v-2H2V9H0V7h2V5h2V3h3zM5 5v6h6V5zM7 7h2v2H7z",
  "M1 1h7v2H3v5H1zM8 13h5V8h2v7H8zM5 4h5v2H8v2h2V6h2v5H7V9H5z",
  "M1 4h6V2h2v2h6v10H1zM3 7v2h10V7zM7 8h2v3H7z",
  "M7 2h3v3H8v2H6v2h2v2h2v3H7v-2H5v-2H3V6h2V4h2zM12 4h2v8h-2z",
  "M1 4h9V1h2v2h2v2h2v2H1zM15 10H6V8H4v2H2v2H0v1h4v2h2v-3h9z",
  "M1 2h5V1h4v1h5v7h-2v2h-2v2H9v2H7v-2H5v-2H3V9H1zM4 5v3h2v2h2V5z",
  "M9 1h5v2h-2v2h-2v2h4v2h-2v2h-2v2H8v2H5v-3h2V9H2V7h2V5h2V3h3z",
  "M1 2h14v8h-2v2h-2v2H5v-2H3v-2H1z" + plus,
  // Map skills, indexed after the hero sigils.
  star + "M1 1h2v2H1zM13 13h2v2h-2z",
  "M1 1h6v6H1zM9 1h6v6H9zM1 9h6v6H1zM9 9h6v6H9z",
  "M3 3h8V1l4 4-4 4V6H4v3H1V5h2zM5 7v3h7V8h3v5H5v2l-4-4z",
  eye + "M6 1h4v2H6zM6 13h4v2H6z",
  "M1 3h6v10H1zM3 5v6h2V5zM9 3h6v10H9zM11 5v6h2V5z",
  "M5 1h6l-1 4h2v2h2v6h-2v2H4v-2H2V7h2V5h2zM7 7v5h2V7z",
  "M1 4h10V1l4 4-4 4V6H1zM15 10H5V7l-4 4 4 4v-3h10z",
  "M1 5h2V3h10v2h2v3H9V7H7v1H1zM1 9h6v2h2V9h6v5H1z",
  "M1 7l3-5h8l3 5v2H1zM2 10h12v5H2zM5 10v4h3v-4z",
  "M1 3h14v5H1zM4 5v2h2V5zM10 5v2h2V5zM1 10h2V9h2v3h2v-2h2v2h2V9h2v1h2v4H1z",
  "M3 1h10v8h-2v3H9v2H7v-2H5V9H3zM7 3v7h2V3z",
  "M1 2l6 6-6 6v-4l2-2-2-2zM8 2l6 6-6 6v-4l2-2-2-2z",
  "M2 4h3V2h6v2h3v6H2zM3 11h2v3H3zM7 12h2v3H7zM11 11h2v3h-2z",
  "M1 3l4 4 3-6 3 6 4-4-2 9H3zM3 13h10v2H3z",
  "M10 1H6v2H4v2H2v6h2v2h2v2h6v-2h2v-2H9V9H7V4h3zM12 3h2v2h-2z",
  "M2 8l6-7 6 7-6 7zM6 8l2 3 2-3-2-3z",
  "M1 8l4-6 4 6-4 6zM8 8l4-6 4 6-4 6z",
  "M5 6l3-5 3 5-3 5zM1 11l3-4 3 4-3 4zM9 11l3-4 3 4-3 4z",
  "M6 1h4v2h2v2h2v5h-2v2h-2v2H8v2H6v-3H4v-2H2V5h2V3h2zM5 5v4h1V6h2V4H6v1z",
];
export const glyph = (i: number) =>
  `<svg class="sig" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${paths[i]}"/></svg>`;
const spot = (i: number) =>
  i >= 45
    ? [180, 1285 + (i - 45) * 94]
    : [
        60 +
          120 * Math.floor((i % 15) / 5) +
          [0, -30, 30, -30, 30][
            [13, 18].includes(i) ? 4 : [14, 19].includes(i) ? 3 : i % 5
          ],
        (i >= 30 ? 855 : 453) +
          (i < 15 ? -1 : 1) * [88, 205, 205, 316, 316][i % 5],
      ];
export function tree(w: Wallet, focus: number) {
  const shown = nodes
    .map((n, i) => i)
    .filter((i) => nodes[i][3] < 0 || w.owned.includes(nodes[i][3]));
  const item = nodes[focus];
  return `<div class="skyTree">
 <div class="pan"><div class="branches">
 <svg class="thread" viewBox="0 0 360 1560"><g fill="none" stroke-width="2">${shown
   .map((i) => {
     const [x, y] = spot(i),
       parent = nodes[i][3],
       [a, b] =
         parent < 0
           ? [180, i >= 45 ? 1228 : i >= 30 ? 855 : 453]
           : spot(parent);
     return `<path d="M${x} ${y}V${y + (i < 15 ? 40 : -40)}L${a} ${b + (i < 15 ? -26 : 26)}V${b}" stroke="${w.owned.includes(i) ? "#ffd477" : "#7d7964"}"/>`;
   })
   .join(
     "",
   )}<path d="M180 453V855M180 855L1 915V1202L180 1228" stroke="#ab9257"/><path d="M180 836l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" fill="#ffda81"/></g><path fill="#ffe8a6" d="M180 429l6 18 18 6-18 6-6 18-6-18-18-6 18-6z"/></svg>
 ${shown
   .map((i) => {
     const [x, y] = spot(i);
     return `<button class="mark ${w.owned.includes(i) ? "lit" : ""}" data-act="node:${i}" style="left:${x}px;top:${y}px;--tone:${["#70ffe1", "#ff98b0", "#bba5ff", "#ffbc71", "#67ceff", "#b2f58c", "#ff9ccb", "#ffdd86", "#a3b7ff", "#6ff8f1"][Math.floor(i / 5)]}" aria-label="${nodes[i][0]}" aria-pressed="${w.owned.includes(i)}">${glyph(i)}<small class="price">${w.owned.includes(i) ? "✓" : nodes[i][2]}</small></button>`;
   })
   .join("")}</div></div>
 <div class="treeBar"><button class="back" data-act="home">‹ 返回</button><b>${glyph(48)} ${balance(w)}</b></div>
 ${
   item
     ? `<div class="veil"><div class="jewel">${glyph(focus)}<h2>${item[0]}</h2><p>${item[1]}</p><small>前置 · ${nodes[Number(item[3])]?.[0] ?? "無"}　費用 · ${item[2]} 枚</small>
 ${w.owned.includes(focus) ? "<p>已解鎖 · 新冒險永久生效</p>" : `<button class="primary" data-act="buyMark:${focus}" ${balance(w) < item[2] ? "disabled" : ""}>${balance(w) < item[2] ? "尚缺 " + (item[2] - balance(w)) + " 枚" : "確認解鎖"}</button>`}<button data-act="closeMark">返回</button></div></div>`
     : ""
 }</div>`;
}
export const camera = { x: 0, y: 0, z: 1 };
export function bindTree(root: HTMLElement, open: (i: number) => void) {
  const pan = root.querySelector<HTMLElement>(".pan")!,
    layer = root.querySelector<HTMLElement>(".branches")!;
  const points = new Map<number, { x: number; y: number }>();
  let tap: HTMLElement | null = null;
  let timer = 0,
    origin = { x: 0, y: 0 };
  const paint = () => {
    const limX = Math.max(68, 180 * camera.z - pan.clientWidth / 2 + 32),
      limY = Math.max(96, 420 * camera.z - pan.clientHeight / 2 + 72);
    camera.x = Math.max(-limX, Math.min(limX, camera.x));
    camera.y = Math.max(-limY - 660 * camera.z, Math.min(limY, camera.y));
    layer.style.transform = `translate(${camera.x}px,${camera.y}px) scale(${camera.z})`;
  };
  const pose = () => {
    const [a, b] = [...points.values()];
    return b
      ? {
          x: (a.x + b.x) / 2,
          y: (a.y + b.y) / 2,
          d: Math.hypot(a.x - b.x, a.y - b.y),
        }
      : { ...a, d: 0 };
  };
  paint();
  pan.oncontextmenu = (e) => e.preventDefault();
  pan.onpointerdown = (e) => {
    clearTimeout(timer);
    pan.setPointerCapture(e.pointerId);
    origin = { x: e.clientX, y: e.clientY };
    points.set(e.pointerId, origin);
    const target = (e.target as HTMLElement).closest("button");
    tap = points.size === 1 ? target : null;
    if (points.size === 1 && target)
      timer = window.setTimeout(() => {
        tap = null;
        if (pan.isConnected) open(Number(target.dataset.act!.split(":")[1]));
      }, 470);
  };
  pan.onpointermove = (e) => {
    if (!points.has(e.pointerId)) return;
    if (Math.hypot(e.clientX - origin.x, e.clientY - origin.y) > 7) {
      tap = null;
      clearTimeout(timer);
    }
    const prev = pose();
    points.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const now = pose();
    const r = pan.getBoundingClientRect();
    const z = prev.d
      ? Math.max(0.7, Math.min(2.8, (camera.z * now.d) / prev.d))
      : camera.z;
    camera.x +=
      now.x -
      prev.x +
      (prev.x - r.x - r.width / 2 - camera.x) * (1 - z / camera.z);
    camera.y +=
      now.y -
      prev.y +
      (prev.y - r.y - r.height / 2 - camera.y) * (1 - z / camera.z);
    camera.z = z;
    paint();
  };
  pan.onpointercancel =
    pan.onpointerup =
    pan.onlostpointercapture =
      (e) => {
        const node = tap;
        tap = null;
        clearTimeout(timer);
        points.delete(e.pointerId);
        if (e.type === "pointerup" && node && pan.isConnected)
          open(Number(node.dataset.act!.split(":")[1]));
      };
  pan.onwheel = (e) => {
    e.preventDefault();
    camera.z = Math.max(0.7, Math.min(2.8, camera.z - e.deltaY * 0.002));
    paint();
  };
}
export function welcome(n: number) {
  return `<div class="veil intro"><div class="jewel">${glyph(48)}<h2>永痕初現</h2><b>永痕碎片 ＋${n}</b><p>這些碎片可以永久強化接下來的冒險</p><small>回首頁進入永痕，點選或長按查看能力。</small><button class="primary" data-act="understood">收下</button></div></div>`;
}
export function skillBar(s: Run) {
  const e = s.trace;
  if (!e) return "";
  const act = (i: number, cmd: string, wait = 0, extra = "") =>
    hasNode(s, i)
      ? `<button title="${nodes[i][0]}" aria-label="${nodes[i][0]}" data-act="${cmd}" ${wait > 0 ? "disabled" : ""}>${glyph(i)}${wait > 0 ? wait + "回" : extra}</button>`
      : "";
  const left = 1 + Number(hasNode(s, 8)) - e.undos;
  if (e.pending)
    return `<div class="tricks">${act(6, "undoBust", 0, "不算！ ×" + left)}<button data-act="acceptBust">接受爆牌</button></div>`;
  const tools =
    act(0, "peek", e.peekAt - e.round) +
    (e.modified ? "" : act(5, "replaceCard", e.replaceAt - e.round)) +
    (e.seen && !e.modified
      ? (s.gold >= 2 ? act(2, "skipTop", 0, "−2金") : "") +
        (e.seen === 2 ? act(3, "flipTop") : "")
      : "");
  const info =
    (hasNode(s, 6) && !e.modified && left
      ? `<span>${glyph(6)}×${left}</span>`
      : "") +
    (hasNode(s, 7)
      ? `<span>${glyph(7)}${e.nearAt > e.round ? e.nearAt - e.round + "回" : "22"}</span>`
      : "");
  return tools || info
    ? `<div class="tricks">${e.seen ? `<div class="peek">下張　${s.deck.slice(-e.seen).reverse().map(cardLabel).join("　→　")}</div>` : ""}${tools}${info}</div>`
    : "";
}
export function editor(s: Run, op: number, pick: number) {
  const e = s.trace!;
  const ops = [4, 5, 6, 7, 2, 3, 1, 0].filter((i) =>
    e.skills.includes(i >= 4 ? 10 : i >= 2 ? 11 : i ? 12 : 13),
  );
  const items = [...new Set(s.deck.concat(s.discard))].sort((a, b) => a - b);
  const valid = (id: number) => allowed(e, op, id) && forgeable(s, id, op);
  return `<section class="engrave"><h2>${s.node ? "首領贈禮" : "開局改牌"}</h2><small>任選一項 · 僅本局有效</small><div>${ops.map((k) => `<button data-act="operation:${k}" class="${k === op ? "primary" : ""}">${["移除", "複製", "＋1", "−1", "♠", "♥", "♣", "♦"][k]}</button>`).join("")}</div>
 <div class="deckGrid">${items.map((i) => `<button data-act="selectCard:${i}" class="${i === pick ? "primary" : ""}" ${valid(i) ? "" : "disabled"} aria-label="${cardLabel(i)}"><canvas width="160" height="240" data-card="${i}"></canvas></button>`).join("")}</div>
 <p>${valid(pick) ? cardLabel(pick) + " → " + (op === 0 ? "移除" : op === 1 ? "多一張" : cardLabel(change(pick, op))) : "選一張牌"}</p>
 <div><button data-act="imprint:-1:0">略過</button><button class="primary" data-act="imprint:${op}:${pick}" ${valid(pick) ? "" : "disabled"}>確認改牌</button></div></section>`;
}
