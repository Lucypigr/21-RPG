// Hand-plotted 16px silhouettes. Use text alongside symbols so colour is never required.
const shapes = {
  sword:
    "M12 1h3v4h-1v2h-2v2h-2v2H8v2H6v-2H4V9H2V7h2v1h2V6h2V4h2V2h2ZM3 11h2v2H3v2H1v-2h2Z",
  wand: "M9 1h4v2h2v4h-2v2H9V7H7V3h2ZM6 8h2v3H6v2H4v2H1v-2h2v-2h2V9h1ZM2 2h1v1h2v1H3v2H2V4H0V3h2Z",
  bow: "M3 1h6v1h3v2h2v3h1v6h-2V8h-1V5h-1v2H9v2H7v2H5v3H2v-3h2V9h2V7h2V5h2V4H8V3H3ZM12 1h3v3h-3Z",
  guard:
    "M7 1h2v1h4v1h2v6h-1v2h-2v2h-2v1H9v1H7v-1H6v-1H4v-2H2V9H1V3h2V2h4ZM8 4v8h1v-1h2V9h1V5h-2V4Z",
  heal: "M6 1h4v5h5v4h-5v5H6v-5H1V6h5Z",
  heart: "M2 3h2V2h3v2h2V2h3v1h2v2h1v4h-2v2h-2v2H9v2H7v-2H5v-2H3V9H1V5h1Z",
  target:
    "M7 0h2v2h3v2h2v3h2v2h-2v3h-2v2H9v2H7v-2H4v-2H2V9H0V7h2V4h2V2h3ZM5 4v1H4v6h1v1h6v-1h1V5h-1V4ZM6 6h4v4H6Z",
  star: "M7 0h2v4h2v2h4v3h-4v2H9v4H7v-4H5V9H1V6h4V4h2Z",
  gem: "M5 1h6v2h2v2h2v4h-2v2h-2v2H9v2H7v-2H5v-2H3V9H1V5h2V3h2ZM6 4v2H4v3h2v2h1V4Z",
  clock:
    "M5 1h6v1h2v2h2v8h-2v2h-2v1H5v-1H3v-2H1V4h2V2h2ZM5 4v1H4v6h1v1h6v-1h1V5h-1V4ZM7 5h2v3h2v2H7Z",
  party:
    "M6 1h4v5H6ZM1 4h3v4H1ZM12 4h3v4h-3ZM5 8h6v2h1v5H4v-5h1ZM0 10h3v4H0ZM13 10h3v4h-3Z",
  cards: "M1 1h9v2H3v8H1ZM5 4h10v11H5ZM9 6v2H7v3h2v2h2v-2h2V8h-2V6Z",
  boot: "M5 2h7v7h2v2h2v3H4v-2H2v-2h3ZM0 4h4v2H0ZM1 7h3v2H1Z",
  flame:
    "M7 0h2v2h2v3h1v2h1V4h1v2h1v6h-2v2h-2v1H5v-1H3v-2H1V7h2v2h1V6h2V4h1ZM7 9v2H6v2h4v-3H9V8H8v1Z",
  ring: "M5 1h6v1h2v3h-2v1h2v2h1v4h-2v2h-2v1H6v-1H4v-2H2V8h1V6h2V5H3V2h2ZM6 7v1H5v4h6V8h-1V7Z",
  vest: "M4 1h2v2h4V1h2v1h2v2h2v4h-3v7H3V8H0V4h2V2h2ZM5 6v2h2v2h2V8h2V6H9v1H7V6Z",
  eye: "M5 3h6v1h2v2h2v1h1v2h-1v1h-2v2h-2v1H5v-1H3v-2H1V9H0V7h1V6h2V4h2ZM6 5v1H4v4h2v1h4v-1h2V6h-2V5ZM7 6h2v4H7Z",
  sound:
    "M1 6h3V4h2V2h2v12H6v-2H4v-2H1ZM10 5h2v6h-2ZM12 2h2v2h1v8h-1v2h-2v-2h1V4h-1Z",
  note: "M5 2h9v10h-1v1H9v-3h1V9h2V5H7v9H6v1H2v-4h3Z",
  bolt: "M8 1h6L9 7h5L4 16l2-7H2Z",
  skull:
    "M5 1h6v1h2v2h2v6h-2v2h-2v3H9v-2H7v2H5v-3H3v-2H1V4h2V2h2ZM4 6v3h3V6ZM9 6v3h3V6Z",
};
export type Mark = keyof typeof shapes;
export function mark(name: Mark, tone = "#f4cd83", accent = false) {
  return `<svg aria-hidden="true" class="px" viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="${tone}" fill-rule="evenodd" d="${shapes[name]}"/><path fill="#fff9d9" opacity=".8" d="M5 4h2v1H5ZM4 5h1v2H4Z"/>${accent ? '<path fill="#fff3c2" d="M12 0h2v2h2v2h-2v2h-2V4h-2V2h2Z"/>' : ""}</svg>`;
}
const items: Mark[] = [
  "sword",
  "vest",
  "ring",
  "flame",
  "guard",
  "gem",
  "wand",
  "vest",
  "eye",
  "sword",
  "vest",
  "guard",
  "bow",
  "guard",
  "ring",
  "wand",
  "guard",
  "boot",
  "sword",
  "vest",
  "ring",
  "bolt",
  "vest",
  "skull",
];
const tones = [
  "#c4d7e8",
  "#ff9168",
  "#7bd4ff",
  "#71abff",
  "#84e2ae",
  "#e1abff",
  "#ffbf5d",
  "#fff28a",
];
export const gearArt = (i: number) =>
  mark(items[i], tones[Math.floor(i / 3)], i >= 12);
export const jobArt = (k: number) =>
  mark(
    (["sword", "wand", "bow", "guard", "heal"] as Mark[])[k % 5],
    ["#ffab83", "#b4acff", "#80e4bf", "#9aceff", "#f1d984"][k % 5],
  );
const strikes: Mark[] = [
  "sword",
  "flame",
  "bow",
  "guard",
  "heal",
  "guard",
  "star",
  "skull",
  "guard",
  "heal",
  "sword",
  "bolt",
  "eye",
  "guard",
  "clock",
  "sword",
  "skull",
  "bow",
  "flame",
  "heart",
];
export const skillArt = (k: number) =>
  mark(strikes[k < 5 ? k : k - 5] ?? "star", "#88e3db", k >= 10);
const brief = [
  "單體 100% × 2",
  "全體 155%｜燃燒 3.75 秒，每秒 3",
  "單體 260%",
  "單體 100%｜嘲諷 2.8 秒，直傷 −55%",
  "單補 300%｜全滿改打 100%",
  "單體 125%｜盾 15、嘲諷 2.2 秒，減傷 55% 並反擊 80%",
  "全體 110%｜緩速 3 秒",
  "單體 180–245%｜中毒 8 秒，每秒 4",
  "單體 90%｜盾 35、嘲諷 4.6 秒，直傷 −55%",
  "淨化並治療 2 人 180%｜首位回滿再打 85%",
  "全體 115%｜自療 70%＋每敵 30%，上限 190%",
  "雷擊 115% → 88% → 61%｜敵少可重複",
  "降甲 15 點 5.5 秒｜單體 175%，敵血低於 45% 改 340%",
  "單體 115%｜盾 18、嘲諷 2.8 秒，減傷 55% 並護友",
  "全隊等待 −25% 持續 3.1 秒｜單補 170%、單體 60%",
  "單體 170%｜中毒或血低於 45% 改 300%，流血 4.5 秒",
  "單體 135%｜友盾 15，影僕 6 秒每秒 42%",
  "全體 135%｜主目標追加 60%",
  "全體 85%｜燃燒 4.5 秒、嘲諷 2.8 秒，直傷 −55%",
  "每戰復活 1 人回 35%｜否則全補 100%、單體 65%",
];
export function summary(k: number, m?: number) {
  const text = brief[k < 5 ? k : k - 5];
  if (m === 115) return text.replace("15 點 5.5", "25 點 6");
  if (m === 108) return text.replace("61%", "61% → 50%");
  if (m === 109) return "首次全體 115%｜之後 " + text;
  return text;
}
// Native summary handles tap, Enter and Space. A hold only opens these disclosures.
export function bindHints(root: HTMLElement) {
  let timer = 0,
    hold: HTMLElement | null = null,
    x = 0,
    y = 0;
  const cancel = () => {
    clearTimeout(timer);
    hold = null;
  };
  root.addEventListener("pointerdown", (e) => {
    cancel();
    const node = (e.target as HTMLElement).closest<HTMLElement>(
      "details.hint > summary",
    );
    if (!node || !e.isPrimary) return;
    x = e.clientX;
    y = e.clientY;
    timer = window.setTimeout(() => {
      if (node.isConnected) {
        hold = node;
        (node.parentElement as HTMLDetailsElement).open = true;
      }
    }, 450);
  });
  root.addEventListener("pointermove", (e) => {
    if (Math.hypot(e.clientX - x, e.clientY - y) > 8) cancel();
  });
  root.addEventListener("pointercancel", cancel);
  root.addEventListener("pointerup", () => {
    clearTimeout(timer);
    if (hold) timer = window.setTimeout(cancel, 250);
  });
  root.addEventListener(
    "click",
    (e) => {
      if (hold?.contains(e.target as Node) && e.detail) e.preventDefault();
      cancel();
    },
    true,
  );
}
