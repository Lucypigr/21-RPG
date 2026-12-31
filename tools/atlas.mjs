// All artwork comes from named source sheets. No interpolation between poses.
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { writeFileSync, existsSync } from "node:fs";
const root = "assets/studio/",
  out = "public/art/";
const animals = process.env.FOREST_ANIMALS;
const canvas = (w, h) => {
  const c = createCanvas(w, h).getContext("2d");
  c.imageSmoothingEnabled = false;
  return c;
};
const save = (c, n) =>
  writeFileSync(out + n + ".png", c.canvas.toBuffer("image/png"));
const specs = [
  // Folder, frame width, planted X/Y, scale, facing
  ["blade", 162, 81, 101, 1, 1],
  ["ember", 150, 72, 100, 0.88, 1],
  ["ranger", 100, 46, 67, 1.25, 1],
  ["warden", 180, 90, 114, 0.96, 1],
  ["dawn", 231, 111, 141, 0.56, 1],
  ["wolf", 41, 19, 24, 1.85, 1],
  ["wing", 87, 44, 62, 1.16, -1],
  ["bone", 150, 75, 101, 0.9, -1],
  ["horn", 150, 75, 101, 1.29, -1],
  ["stag", 62, 29, 38, 1.55, 1],
];
// Additional rigs use the same pixel grid, with bespoke silhouettes and equipment.
const knight = ["knight", 140, 70, 83, 1.14, 1],
  war = ["war", 184, 92, 125, 0.59, 1],
  spear = ["spear", 150, 75, 97, 1.12, 1],
  shadow = ["shadow", 250, 131, 167, 0.48, 1];
specs.push(
  knight,
  shadow,
  spear,
  war,
  specs[1],
  specs[3],
  specs[4],
  specs[2],
  knight,
  shadow,
  war,
  specs[1],
  spear,
  specs[0],
  specs[4],
);
const palette = [
  "db9950",
  "70cfee",
  "a6d843",
  "a59176",
  "70eed2",
  "a8cafa",
  "d477fc",
  "4489ba",
  "d4e5fa",
  "ffd075",
  "de6b45",
  "8156e0",
  "ffe291",
  "ef523e",
  "fa93b6",
];
function dress(c, k, m, i) {
  const hue = "#" + palette[k - 10],
    black = "#14122b",
    gold = "#ffeb9f",
    white = "#fff9ea";
  const x = ox,
    y = oy - 27 + (m === 1 ? Math.round(2 * Math.sin(i * 1.57)) : 0);
  if (m === 4 && i >= 2) return;
  c.save();
  c.translate(x, y);
  if (![10, 13, 18, 23].includes(k)) c.scale(0.72, 0.72);
  c.lineJoin = "round";
  const shape = (color, ...pts) => {
    c.beginPath();
    for (let j = 0; j < pts.length; j += 2) c.lineTo(pts[j], pts[j + 1]);
    c.closePath();
    c.fillStyle = color;
    c.strokeStyle = black;
    c.lineWidth = 2;
    c.stroke();
    c.fill();
  };
  const jewel = (x, y, r, col = hue) => {
    shape(col, x, y - r, x + r * 0.6, y, x, y + r, x - r * 0.6, y);
    c.fillStyle = white;
    c.fillRect(x - 1, y - r * 0.55, 2, 3);
  };
  const wave = Math.round(Math.sin(i * 0.785) * 3);
  if ([10, 13, 18, 23].includes(k)) {
    // Keep the head and weapon visible through the action.
    c.translate((m === 2 ? 16 : 11) + Math.round(wave * 0.5), 10);
    c.scale(0.68, 0.68);
    const w = k === 13 ? 12 : k === 18 ? 8 : 9;
    shape(gold, -w, -10, 0, -14, w, -10, w - 1, 6, 0, 16, 1 - w, 6);
    shape("#283453", 3 - w, -8, 0, -11, w - 3, -8, w - 4, 5, 0, 12, 4 - w, 5);
    jewel(0, 0, 6);
    for (const side of [-1, 1])
      shape(
        hue,
        side * 3,
        0,
        side * (w - 3),
        -6,
        side * (w - 4),
        3,
        side * 3,
        7,
      );
    if (k === 23 || k === 13)
      for (const side of [-1, 1])
        shape(hue, side * 5, -8, side * 14, -20, side * 11, -5);
  } else if ([14, 19, 24].includes(k)) {
    c.translate(-24, -7 + wave);
    if (k === 19) {
      shape(gold, 0, -8, 7, -3, 4, 8, -4, 8, -7, -3);
      shape(hue, -9, -4, 0, -9, 9, -4);
      jewel(0, 2, 4, white);
    } else {
      for (const side of [-1, 1])
        shape(
          hue,
          0,
          6,
          side * 11,
          -8,
          side * 7,
          2,
          side * 10,
          0,
          side * 6,
          8,
          0,
          10,
        );
      jewel(0, 1, 6, gold);
    }
  } else if ([12, 17, 22].includes(k)) {
    c.translate(-15, 0);
    shape(hue, -9, -6, -3, -8, 9, 5, 4, 10);
    for (let j = 0; j < 3; j++) {
      let x = -8 + j * 3;
      shape(
        k === 22 ? gold : hue,
        x,
        -6,
        x - 8,
        -16 - j * 2,
        x - 5,
        -16 - j * 2,
        x + 2,
        -7,
      );
    }
    if (k === 22) jewel(-12, -21 + wave, 6);
  } else if (k === 15 || k === 20) {
    for (let j = 0; j < 2; j++)
      shape(
        j ? white : hue,
        -5,
        -6,
        -18,
        -10 + wave,
        -26,
        -6 + wave + j * 4,
        -21,
        -6 + j * 4,
        -7,
        -2,
      );
    if (k === 20) shape(gold, -10, -9, -17, -19, -4, -8);
  } else if (k === 11 || k === 16 || k === 21) {
    for (let j = 0; j < 3; j++) {
      const a = j * 1.5 + i * 0.785;
      const x = Math.round(Math.cos(a) * 18),
        y = -23 + Math.round(5 * Math.sin(a));
      if (k === 16)
        shape(
          gold,
          x,
          y - 7,
          x - 5,
          y,
          x,
          y,
          x - 2,
          y + 6,
          x + 6,
          y - 2,
          x + 1,
          y - 2,
        );
      else jewel(x, y, k === 21 ? 4 : 7, k === 21 ? "#e665ed" : hue);
    }
    if (k === 21)
      for (const z of [-1, 1])
        shape(
          hue,
          z * 6,
          -12,
          z * 9,
          -26,
          z * 16,
          -29,
          z * 12,
          -20,
          z * 12,
          -12,
        );
  }
  c.restore();
}
// Preserve the painter's swing contour, with a narrow bright edge and a
// translucent wake. Restrict the mask to connected swathes of effect ink.
// Small highlights on armour and steel must stay opaque.
function cutTrail(data, w, h, source, k) {
  const key = {
    warden: 255,
    horn: 255,
    war: 255,
    knight: 252,
    spear: 240,
    dawn: 255,
  }[source];
  if (!key && source !== "blade") return;
  const mask = new Uint8Array(w * h);
  for (let i = 0; i < mask.length; i++) {
    const j = i * 4,
      r = data[j],
      g = data[j + 1],
      b = data[j + 2];
    if (
      data[j + 3] > 154 &&
      (source === "blade"
        ? (r === 45 && g === 255 && b === 243) ||
          (r >= 250 && b === 255 && g === 255)
        : r === key && g === key && b === key)
    )
      mask[i] = 1;
  }
  for (let i = 0; i < mask.length; i++) {
    if (mask[i] !== 1) continue;
    const cluster = [i];
    mask[i] = 2;
    for (let t = 0; t < cluster.length; t++) {
      const p = cluster[t];
      for (const q of [p - 1, p + 1, p - w, p + w]) {
        if (mask[q] === 1) {
          mask[q] = 2;
          cluster.push(q);
        }
      }
    }
    if (cluster.length < 64) continue;
    for (const p of cluster) mask[p] = 3;
  }
  const color =
    k === 8
      ? [255, 127, 61]
      : k === 0
        ? [255, 87, 116]
        : k === 3
          ? [94, 218, 255]
          : k >= 10
            ? [0, 2, 4].map((o) =>
                parseInt(palette[k - 10].slice(o, o + 2), 16),
              )
            : [123, 255, 212];
  for (let p = 0; p < mask.length; p++) {
    if (mask[p] !== 3) continue;
    const edge = mask[p - w] !== 3 || mask[p - 1] !== 3;
    const inside = mask[p + w] !== 3 || mask[p + 1] !== 3;
    const band = mask[p - 2 * w] !== 3 || mask[p - 2] !== 3;
    const light = edge ? 0.76 : inside ? 0.32 : 0;
    for (let ch = 0; ch < 3; ch++)
      data[p * 4 + ch] = color[ch] * (1 - light) + 255 * light;
    data[p * 4 + 3] = edge ? 242 : band ? 196 : inside ? 149 : 68;
  }
  return mask;
}

const skull = await loadImage(root + "bone/idle.png");
const ground = await loadImage(root + "road.png");
const ridge = await loadImage(root + "ridge.png");

const W = 144,
  H = 128,
  ox = 72,
  oy = 86;
const sheet = canvas(20 * W, 20 * H),
  reserve = canvas(25 * W, 24 * H),
  idle = canvas(8 * 72, 25 * 64),
  skills = canvas(8 * 192, 25 * 160);
const poses = ["idle", "run", "attack", "hit", "death", "skill"];
if (animals) {
  for (const [k, [folder, width, pivot, floor, zoom, dir]] of specs.entries()) {
    const animal = k === 5 || k === 9;
    for (const [m, action] of poses.entries()) {
      const W = m === 5 ? 192 : 144,
        H = m === 5 ? 160 : 128,
        ox = W / 2,
        oy = H - 42;
      const bow = k === 7 && (m < 3 || m === 5);
      const [source, w, px, py, scale] = bow
        ? ["ranger", 100, 46, 67, 1.25]
        : [folder, width, pivot, floor, zoom];
      const file =
        m === 5
          ? k === 23
            ? "finisher"
            : existsSync(root + source + "/skill.png")
              ? "skill"
              : "attack"
          : action;
      const anim = animal && action === "hit" ? "look" : file;
      const src = await loadImage(
        animal
          ? animals +
              "/large/" +
              folder +
              "/" +
              anim +
              "/" +
              folder +
              "_" +
              anim +
              "_w.png"
          : root + source + "/" + file + ".png",
      );
      const count = src.width / w;
      if (!Number.isInteger(count) || count < 2) throw Error(folder + action);
      const loop = m < 2;
      // Stage displays slots 0–4 during wind-up, slot 5 on contact.
      const attackFrames = {
        warden: [0, 0, 1, 1, 2, 3, 4, 6],
        knight: [0, 1, 2, 2, 3, 4, 4, 5],
        war: [0, 0, 1, 1, 1, 2, 2, 3],
        horn: [0, 1, 2, 4, 5, 6, 7, 7],
        blade:
          file === "skill"
            ? [0, 0, 1, 1, 1, 2, 3, 6]
            : [0, 1, 2, 2, 3, 4, 5, 6],
        spear: file === "skill" ? [0, 0, 1, 1, 2, 3, 3, 4] : null,
      };
      const timing = m === 2 || m === 5 ? attackFrames[source] : null;
      for (let i = 0; i < 8; i++) {
        const frame = timing
          ? timing[i]
          : loop
            ? Math.floor((i * count) / 8)
            : Math.round((i * (count - 1)) / 7);
        const g = canvas(W, H);
        g.translate(ox, oy - (k === 6 && m !== 4 ? 7 : 0));
        const fit = scale;
        g.scale(dir * fit, fit);
        g.drawImage(src, w * frame, 0, w, src.height, -px, -py, w, src.height);
        if (bow) {
          g.clearRect(-16, -50, 11, 29);
          const bob = m === 1 ? [0, -2, -1, 0, 0, -2, -1, 0][i] : 0;
          g.drawImage(
            skull,
            81,
            50,
            9,
            11,
            -5,
            (m === 2 ? -39 : -37) + bob,
            10,
            12,
          );
        }
        const im = g.getImageData(0, 0, W, H),
          a = im.data;
        const swing = m === 2 || m === 5;
        const trail = swing ? cutTrail(a, W, H, source, k) : undefined;
        for (let j = 0; j < a.length; j += 4) {
          if (trail?.[j / 4] === 3) continue;
          if (a[j + 3] < 155) {
            a[j + 3] = 0;
            continue;
          }
          const r = a[j],
            b = a[j + 2],
            v = a[j + 1],
            l = 0.27 * r + 0.57 * v + 0.16 * b;
          let rgb = [r, v, b];
          if (k === 0 && v > r * 1.18) rgb = [v * 1.65, r * 0.8, b * 0.72];
          if (k === 3 && Math.abs(b - r) < 65)
            rgb = [l * 0.69, l * 0.97, l * 1.32];
          if (k === 4 && b > r * 1.07) rgb = [l * 0.84, l * 1.55, l * 1.62];
          if (animal && m === 3 && i < 3)
            rgb = [l * 1.5 + 82, l * 1.1 + 26, l * 1.1 + 21];
          else if (k === 5) rgb = [l * 0.87 + 6, l * 1.06 + 5, l * 1.36 + 10];
          if (k === 6) rgb = [r * 1.35 + 19, v + 7, b * 1.6 + 15];
          if (k === 7) rgb = [l * 1.28, l * 1.12, l * 0.91];
          if (k === 8 && v > r * 1.04) rgb = [v * 1.52, r * 0.72, b * 0.7];
          else if (k === 9) rgb = [l * 1.3 + 9, l * 0.86 + 4, l * 1.64 + 17];
          if (k >= 10 && Math.max(r, b, v) - Math.min(r, b, v) > 13) {
            const hue = palette[k - 10];
            rgb = [0, 2, 4].map(
              (i) =>
                (parseInt(hue.slice(i, i + 2), 16) * l) / 142 +
                Math.max(l - 174, 0),
            );
          }
          for (let ch = 0; ch < 3; ch++)
            a[j + ch] = Math.round((rgb[ch] * 1.1 + [5, 4, 9][ch]) / 6) * 6;
          a[j + 3] = 255;
        }
        // Outline only exterior neighbours. Preserve the artist's internal forms.
        const ink = canvas(W, H);
        // Keep a dark silhouette around the character, not behind the sweep.
        const solid = g.createImageData(W, H);
        solid.data.set(a);
        for (let j = 3; j < a.length; j += 4)
          if (a[j] !== 255) solid.data[j] = 0;
        ink.putImageData(solid, 0, 0);
        const cel = canvas(W, H);
        for (const [x, y] of [
          [0, 1],
          [0, -1],
          [1, 0],
          [-1, 0],
        ])
          cel.drawImage(ink.canvas, x, y);
        cel.globalCompositeOperation = "source-in";
        cel.fillStyle = "#120f22";
        cel.fillRect(0, 0, W, H);
        cel.globalCompositeOperation = "source-over";
        ink.putImageData(im, 0, 0);
        cel.drawImage(ink.canvas, 0, 0);
        // Flame-side rim on upper contours. Preserve internal shading.
        const rim = cel.getImageData(0, 0, W, H),
          p = rim.data;
        for (let y = 1; y < oy - 3; y++)
          for (let x = 1; x < W - 1; x++) {
            const j = (y * W + x) * 4;
            if (
              a[j + 3] !== 255 ||
              a[j + 3 - 4 * W] ||
              a[j + 3 + 4 * (k >= 5 && k <= 9 ? -1 : 1)]
            )
              continue;
            p[j] = Math.min(255, p[j] + 76);
            p[j + 1] += 43;
            p[j + 2] += 18;
          }
        cel.putImageData(rim, 0, 0);
        if (k >= 10) {
          cel.save();
          cel.translate(ox - 72, oy - 86);
          dress(cel, k, m === 5 ? 2 : m, i);
          cel.restore();
        }
        if (m === 5) {
          skills.drawImage(cel.canvas, i * W, k * H);
          continue;
        }
        const n = k * 40 + m * 8 + i;
        if (k >= 10) {
          const p = n - 400;
          reserve.drawImage(cel.canvas, (p % 25) * W, Math.floor(p / 25) * H);
        } else
          sheet.drawImage(cel.canvas, (n % 20) * W, Math.floor(n / 20) * H);
        if (!m)
          idle.drawImage(
            cel.canvas,
            ox - 36,
            oy - 60,
            72,
            64,
            i * 72,
            k * 64,
            72,
            64,
          );
        if (!i && !m) {
          const portrait = canvas(58, 58);
          portrait.drawImage(
            cel.canvas,
            ox - 29,
            oy - 54,
            58,
            58,
            0,
            0,
            58,
            58,
          );
          save(portrait, "unit" + k);
        }
      }
    }
  }
  save(reserve, "guild");
  save(sheet, "company");
  save(idle, "party");
  save(skills, "skills");
  await import("./bounds.mjs");
} else if (!existsSync(out + "company.png"))
  throw Error("Set FOREST_ANIMALS to the extracted forest-animals directory");
else
  console.log(
    "Reusing packaged game sprites. Set FOREST_ANIMALS for source rebuild.",
  );
await import("./fen.mjs");
// Preserve the existing summit starfield independently of terrain generation.
let seed = 107592631;
const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const cover = canvas(192, 368);
cover.drawImage(ridge, 87, 0, 201, 240, 0, 88, 192, 230);
cover.fillStyle = "#3e2e53";
cover.fillRect(0, 0, 192, 88);
for (let i = 0; i < 75; i++) {
  cover.fillStyle = i % 4 ? "#fff6c455" : "#fff4de";
  cover.fillRect(Math.floor(192 * rng()), Math.floor(91 * rng()), 1, 1);
}
for (let j = 0; j < 40; j++) {
  cover.globalAlpha = j / 40;
  cover.drawImage(ground, 0, 147 + j, 240, 1, 0, 202 + j, 192, 1);
}
cover.globalAlpha = 1;
cover.drawImage(ground, 0, 187, 240, 37, 0, 242, 192, 44);
cover.drawImage(ground, 0, 219, 240, 5, 0, 286, 192, 82);
for (let j = 0; j < 45; j++) {
  cover.fillStyle = "rgba(11,13,30," + j / 44 + ")";
  cover.fillRect(0, 261 + j, 192, 1);
}
cover.fillStyle = "#0b0d1e";
cover.fillRect(0, 306, 192, 62);
save(cover, "summit");
const forest = canvas(240, 224);
forest.drawImage(ground, 0, 0);
save(forest, "trail");
