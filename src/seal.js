// Frame sequencing and tint compositing from the approved preview (aadb447).
const colors = ["#d6decd", "#8bd0ff", "#d6a0f8", "#ffdb83"];
const sheets = {
  "magic-seal-build": { n: 11, s: 64 },
  "magic-seal-loop": { n: 9, s: 64 },
  "magic-seal-dissolve": { n: 16, s: 64 },
  "hit-spark": { n: 10, s: 64 },
  portal: { n: 10, s: 64 },
  "skull-idle": { n: 12, s: 32 },
};

const images = {},
  tintCache = new Map();
import sources from "./summon.local.js";
for (const k of [...Object.keys(sheets), "party", "deck"]) {
  const im = (images[k] = new Image());
  im.src = k === "party" ? "./art/party.png" : sources[k];
  im.decode().catch(() => {});
}
// Crop in whole native pixels, independent of CSS layout and device pixel ratio.
export function paintCard(canvas, id) {
  const deck = images.deck;
  function draw() {
    const ctx = canvas.getContext("2d");
    ctx.drawImage(
      deck,
      (id % 13) * 160,
      Math.floor(id / 13) * 240,
      160,
      240,
      0,
      0,
      160,
      240,
    );
  }
  if (deck.naturalWidth) draw();
  else deck.addEventListener("load", draw, { once: true });
}
export function painter(cv, kind, hero, q) {
  const ctx = cv.getContext("2d"),
    animation = { start: performance.now() };
  const stage = {
    kind,
    hero,
    q,
    particles:
      kind === "hero"
        ? burst(colors[q], q * 0.17, 10 + q * 8)
        : kind === "21"
          ? burst("#ffce78", 0, 20)
          : burst("#dc795f", 0.2, 14),
  };
  function burst(c, seed = 0, count = 18) {
    let a = [];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + seed,
        v = 40 + ((i * 17) % 64);
      a.push({
        angle,
        v,
        sz: i % 5 === 0 ? 3 : 2,
        col: i % 4 === 0 ? "#fff0c1" : c,
        off: (i % 5) * 0.025,
      });
    }
    return a;
  }

  function sheet(name, frame, x, y, w, h = w, alpha = 1, tint = null) {
    const im = images[name],
      s = sheets[name];
    if (!im?.complete || !im.naturalWidth) return;
    let source = im;
    if (tint) {
      const key = name + ":" + tint;
      if (!tintCache.has(key)) {
        const buf = document.createElement("canvas");
        buf.width = im.naturalWidth;
        buf.height = im.naturalHeight;
        const bc = buf.getContext("2d");
        bc.drawImage(im, 0, 0);
        bc.globalCompositeOperation = "source-atop";
        bc.globalAlpha = 0.74;
        bc.fillStyle = tint;
        bc.fillRect(0, 0, buf.width, buf.height);
        tintCache.set(key, buf);
      }
      source = tintCache.get(key);
    }
    frame = Math.max(0, Math.min(s.n - 1, Math.floor(frame)));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(
      source,
      frame * s.s,
      0,
      s.s,
      s.s,
      Math.round(x - w / 2),
      Math.round(y - h / 2),
      Math.round(w),
      Math.round(h),
    );
    ctx.restore();
  }
  function heroDraw(k, x, y, size, alpha = 1) {
    const im = images.party;
    if (!im.naturalWidth) return;
    const frame = Math.floor((performance.now() - animation.start) / 125) % 8;
    const w = (size * 72) / 64;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(
      im,
      frame * 72,
      k * 64,
      72,
      64,
      Math.round(x - w / 2),
      Math.round(y - size),
      Math.round(w),
      Math.round(size),
    );
    ctx.restore();
  }
  function ellipse(x, y, rx, ry, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function light(x, y, r, col, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(0.4, col + "55");
    g.addColorStop(1, col + "00");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    ctx.restore();
  }
  function particles(arr, p, x, y) {
    for (const q of arr) {
      let u = Math.max(0, p - q.off);
      if (u <= 0 || u >= 1) continue;
      {
        const k = 1 - Math.pow(1 - u, 2);
        let px = x + Math.cos(q.angle) * q.v * k,
          py = y + Math.sin(q.angle) * q.v * k - u * 17;
        ctx.globalAlpha = Math.max(0, 1 - u);
        ctx.fillStyle = q.col;
        ctx.fillRect(Math.round(px), Math.round(py), q.sz, q.sz);
      }
    }
    ctx.globalAlpha = 1;
  }
  function drawStage(progress) {
    let w = cv.width,
      h = cv.height;
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = false;
    const x = w / 2,
      y = h * 0.46,
      ground = h * 0.7,
      sz = Math.min(w * 0.52, h * 0.76);
    if (stage.kind === "21") {
      const p = progress;
      light(
        x,
        y,
        sz * 0.72,
        "#ffcc62",
        0.27 * Math.sin(Math.PI * Math.min(1, p + 0.12)),
      );
      sheet(
        p < 0.52 ? "magic-seal-build" : "magic-seal-loop",
        p < 0.52 ? (p / 0.52) * 10 : p * 8,
        x,
        y,
        sz * 0.94,
        sz * 0.94,
        0.85,
      );
      if (p < 1) {
        sheet("hit-spark", p * 9, x, y, sz * 0.73, sz * 0.73, 0.8);
        particles(stage.particles, p, x, y);
      } else sheet("magic-seal-loop", 5, x, y, sz * 0.92, sz * 0.92, 0.75);
      return;
    }
    if (stage.kind === "bust") {
      const p = progress;
      const ss =
        Math.min(h * 0.48, 108) * (p < 0.22 ? 0.68 + (0.32 * p) / 0.22 : 1);
      light(
        x,
        y,
        sz * 0.65,
        "#943e35",
        0.38 * (p < 0.4 ? 1 : Math.max(0.25, 1 - p)),
      );
      if (p < 1) particles(stage.particles, p, x, y);
      sheet(
        "skull-idle",
        p === 1 ? 2 : p * 11,
        x,
        y + 3,
        ss * 1.45,
        ss * 1.45,
        Math.min(1, p * 8 + 0.2),
      );
      return;
    }
    if (stage.kind === "hero") {
      const p = progress,
        q = stage.q,
        col = colors[q],
        heroSize = Math.min(h * 0.47, 111);
      light(
        x,
        y,
        sz * 0.8,
        col,
        p < 1 ? 0.2 + Math.sin(Math.PI * p) * 0.19 : 0.17,
      );
      ellipse(x, ground + 5, sz * 0.29, 8, "#14171299");
      const sealSize = sz * (q === 0 ? 0.8 : 1.1 + q * 0.1);
      if (p < 0.28)
        sheet(
          "magic-seal-build",
          (p / 0.28) * 10,
          x,
          ground,
          sealSize,
          sealSize * 0.4,
          1,
          q === 3 ? null : col,
        );
      else if (p > 0.8 && p < 1)
        sheet(
          "magic-seal-dissolve",
          ((p - 0.8) / 0.2) * 15,
          x,
          ground,
          sealSize,
          sealSize * 0.4,
          0.9,
          q === 3 ? null : col,
        );
      else
        sheet(
          "magic-seal-loop",
          (p * 14) % 9,
          x,
          ground,
          sealSize,
          sealSize * 0.4,
          p === 1 ? 0.6 : 1,
          q === 3 ? null : col,
        );
      if (q >= 2 && p > 0.12 && p < 0.86)
        sheet(
          "portal",
          ((p - 0.12) / 0.74) * 9,
          x,
          y + 7,
          sz * 1.14,
          sz * 1.14,
          0.8,
          q === 3 ? col : null,
        );
      const appear = Math.min(1, Math.max(0, (p - 0.23) / 0.23));
      if (q === 3 && p > 0.25 && p < 0.82) {
        ctx.save();
        ctx.globalAlpha = 0.18 * Math.sin((Math.PI * (p - 0.25)) / 0.57);
        ctx.fillStyle = "#ffe1a2";
        ctx.fillRect(Math.round(x - 20), 0, 40, ground);
        ctx.restore();
      }
      if (appear > 0)
        heroDraw(
          stage.hero,
          x,
          ground + (1 - appear) * 15,
          heroSize * (0.85 + 0.15 * appear),
          appear,
        );
      if (p > 0.35 && p < 1) {
        particles(stage.particles, (p - 0.35) / 0.65, x, y + 8);
        if (p < 0.7)
          sheet(
            "hit-spark",
            ((p - 0.35) / 0.35) * 9,
            x,
            y,
            sz * 0.7,
            sz * 0.7,
            0.45,
          );
      }
    }
  }
  return drawStage;
}
