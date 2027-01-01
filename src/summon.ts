import { points } from "./core/hand";
import { rank, quality, names, type Run } from "./core/run";
import { cue } from "./sound";
import { prefs, pulse, reduced } from "./preferences";
import { painter, paintCard } from "./seal.js";

const surface = (id: number) =>
  `<canvas width="160" height="240" data-card="${id}"></canvas>`;
export function paintHand(root: HTMLElement) {
  root
    .querySelectorAll<HTMLCanvasElement>("canvas[data-card]")
    .forEach((el) => paintCard(el, Number(el.dataset.card)));
}
export function cards(ids: number[], left: number) {
  const faces = ids
    .map((id) => {
      const x = id % 13,
        y = Math.floor(id / 13);
      return `<div role="img" aria-label="${["黑桃", "紅心", "梅花", "方塊"][y]}${["A", 2, 3, 4, 5, 6, 7, 8, 9, 10, "J", "Q", "K"][x]}" class="card myth" >${surface(id)}</div>`;
    })
    .join("");
  return `<div class="cards spread" style="--gaps:${ids.length - 1}"><div class="fan">${faces}</div><div class="myth talon">${surface(52)}<span>${left} 張</span></div></div>`;
}

// Effects are consumers of a successful transaction. Cancellation never calls act().
let cancel = () => {};
export function skip() {
  cancel();
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) skip();
});

export function present(cmd: string, s: Run, previous: number) {
  const hero = cmd === "pick" ? s.party[s.party.length - 1] : null;
  const deal = cmd === "deal";
  // settle appends the complete hand, including when draw recycled the discard.
  const ids = s.hand.length
    ? s.hand
    : s.discard.slice(-(deal ? 2 : previous + 1));
  const total = points(ids.map(rank));
  const kind = s.trace?.pending
    ? null
    : hero
      ? "hero"
      : total === 21
        ? "21"
        : total > 21
          ? "bust"
          : null;
  const field = document.querySelector<HTMLElement>(".board .field")!;
  const overlay = document.createElement("div");
  overlay.className = "summonFX " + (kind || "");
  const q = hero?.q ?? 0;
  const title = hero
    ? quality[q] + " · " + names[hero.k]
    : total === 21
      ? "21 點 · 三選一"
      : total + " 點 · 爆牌" + (s.offers.length ? " · 保底" : "");
  const stationary = reduced() || !Element.prototype.animate;
  let frame = 0,
    timer = 0,
    closed = false;
  const cleanup: (() => void)[] = [];
  cancel = () => {
    closed = true;
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    cleanup.forEach((fn) => fn());
    overlay.remove();
    cancel = () => {};
  };
  if (kind) {
    overlay.innerHTML =
      `<canvas></canvas><strong role="status"></strong><button data-act="skipFX">略過</button>` +
      (!hero ? cards(ids, s.deck.length || s.discard.length - ids.length) : "");
    field.append(overlay);
    paintHand(overlay);
  }
  function stage() {
    if (!kind) {
      cancel();
      return;
    }
    const label = overlay.querySelector("strong")!;
    label.textContent = title;
    label.style.color = hero
      ? ["#d6decd", "#8bd0ff", "#d6a0f8", "#ffdb83"][q]
      : kind === "21"
        ? "#ffdb83"
        : "#ff9486";
    cue(hero ? "summon" : kind === "21" ? "21" : "bust");
    pulse(hero ? (q >= 2 ? 20 : 12) : kind === "21" ? 18 : 35);
    if (kind === "bust" && prefs.shake && !stationary) {
      const shake = field.animate(
        [0, -3, 3, -2, 2, 0].map((x) => ({
          transform: "translateX(" + x + "px)",
        })),
        300,
      );
      cleanup.push(() => shake.cancel());
    }
    const cv = overlay.querySelector("canvas")!;
    cv.width = cv.clientWidth;
    cv.height = cv.clientHeight;
    const paint = painter(cv, kind, hero?.k ?? 0, q);
    const duration = hero
      ? [610, 760, 930, 1120][q]
      : kind === "21"
        ? 480
        : 620;
    const start = performance.now();
    function tick(now: number) {
      const p = stationary
        ? 1
        : Math.min(1, Math.max(0, (now - start) / duration));
      paint(p);
      if (p < 1) frame = requestAnimationFrame(tick);
      else timer = window.setTimeout(skip, stationary ? 900 : 650);
    }
    tick(start);
  }
  if (hero) {
    stage();
    return;
  }
  const row = kind ? overlay : document.querySelector(".drawdock")!;
  const targets = Array.from(
    row.querySelectorAll<HTMLElement>(".myth.card"),
  ).slice(deal ? -2 : -1);
  const score = row.querySelector<HTMLElement>(".score strong");
  if (score) {
    score.dataset.count = String(
      points(ids.slice(0, -targets.length).map(rank)),
    );
    cleanup.push(() => delete score.dataset.count);
  }
  const from = row.querySelector(".talon")!.getBoundingClientRect();
  targets.forEach((target) => {
    target.style.visibility = "hidden";
    cleanup.push(() => (target.style.visibility = ""));
  });
  async function fly() {
    for (const [i, target] of targets.entries()) {
      cue("draw");
      if (!stationary) {
        const dest = target.getBoundingClientRect(),
          dx = from.left + from.width / 2 - dest.left - dest.width / 2,
          dy = from.top + from.height / 2 - dest.top - dest.height / 2;
        const e = document.createElement("div");
        e.className = "myth flight";
        Object.assign(e.style, {
          left: dest.left + "px",
          top: dest.top + "px",
          width: dest.width + "px",
          height: dest.height + "px",
        });
        e.innerHTML = surface(52);
        paintHand(e);
        document.body.append(e);
        let motion: Animation;
        cleanup.push(() => {
          motion?.cancel();
          e.remove();
        });
        const edge =
          "translate(" +
          dx * 0.35 +
          "px," +
          (dy * 0.4 - 14) +
          "px) rotate(-5deg) scaleX(.015) scaleY(.95)";
        motion = e.animate(
          [
            {
              transform:
                "translate(" +
                dx +
                "px," +
                dy +
                "px) rotate(-10deg) scale(.70)",
            },
            { transform: edge },
          ],
          {
            duration: 130,
            easing: "cubic-bezier(.20,.70,.30,1)",
            fill: "forwards",
          },
        );
        await motion.finished.catch(() => {});
        if (closed) return;
        paintCard(
          e.querySelector("canvas")!,
          Number(target.querySelector("canvas")!.dataset.card),
        );
        motion = e.animate(
          [
            { transform: edge },
            {
              transform: "translate(0,-3px) rotate(1deg) scale(1.05)",
              offset: 0.78,
            },
            { transform: "translate(0,0) rotate(0) scale(1)" },
          ],
          {
            duration: 160,
            easing: "cubic-bezier(.16,.7,.25,1)",
            fill: "forwards",
          },
        );
        await motion.finished.catch(() => {});
        if (closed) return;
        e.remove();
      }
      target.style.visibility = "";
      if (score) {
        score.dataset.count = String(
          points(ids.slice(0, ids.length - targets.length + i + 1).map(rank)),
        );
        if (!stationary)
          score.animate(
            [
              { transform: "scale(1.28)", color: "#fff6ba" },
              { transform: "scale(1)" },
            ],
            250,
          );
      }
    }
    stage();
  }
  void fly().catch(skip);
}
