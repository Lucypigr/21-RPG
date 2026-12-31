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
  if (m === 4 && i >= 3) return;
  c.save();
  c.translate(x, y);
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
    c.translate(-20, -9 + wave);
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
    c.translate(-11, 0);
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
const skull = await loadImage(root + "bone/idle.png");
const ground = await loadImage(root + "road.png");
const ridge = await loadImage(root + "ridge.png");

const W = 144,
  H = 128,
  ox = 72,
  oy = 86;
const sheet = canvas(20 * W, 20 * H),
  reserve = canvas(25 * W, 24 * H),
  idle = canvas(8 * 72, 25 * 64);
const poses = ["idle", "run", "attack", "hit", "death"];
if (animals) {
  for (const [k, [folder, width, pivot, floor, zoom, dir]] of specs.entries()) {
    const animal = k === 5 || k === 9;
    for (const [m, action] of poses.entries()) {
      const bow = k === 7 && m < 3;
      const [source, w, px, py, scale] = bow
        ? ["ranger", 100, 46, 67, 1.25]
        : [folder, width, pivot, floor, zoom];
      const anim = animal && action === "hit" ? "look" : action;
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
          : root + source + "/" + action + ".png",
      );
      const count = src.width / w;
      if (!Number.isInteger(count) || count < 2) throw Error(folder + action);
      const loop = m < 2;
      for (let i = 0; i < 8; i++) {
        const frame = loop
          ? Math.floor((i * count) / 8)
          : Math.round((i * (count - 1)) / 7);
        const g = canvas(W, H);
        g.translate(ox, oy - (k === 6 && m !== 4 ? 7 : 0));
        g.scale(dir * scale, scale);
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
        for (let j = 0; j < a.length; j += 4) {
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
        ink.putImageData(im, 0, 0);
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
        cel.drawImage(ink.canvas, 0, 0);
        const n = k * 40 + m * 8 + i;
        if (k >= 10) {
          dress(cel, k, m, i);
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
} else if (!existsSync(out + "company.png"))
  throw Error("Set FOREST_ANIMALS to the extracted forest-animals directory");
else
  console.log(
    "Reusing packaged game sprites. Set FOREST_ANIMALS for source rebuild.",
  );
// A shaded clearing. Keep the high-contrast tree line outside the fighting space.
const court = canvas(240, 375);
const wood = await loadImage(root + "meadow.png");
let terrainSeed = 7;
const random = () =>
  (terrainSeed = (terrainSeed * 16807) % 2147483647) / 2147483647;
court.fillStyle = "#375a50";
court.fillRect(0, 0, 240, 375);
court.drawImage(ground, 0, 96, 240, 114, 0, 0, 240, 114);
for (let y = 99; y < 375; y++) {
  const depth = y - 99;
  for (let x = 0; x < 240; x++) {
    const bank = Math.abs((x - 119 + 12 * Math.cos(y / 24)) / 118);
    const shade =
      bank ** 3 +
      Math.max(0, 1 - depth / 48) +
      Math.max(0, (depth - 201) / 62) +
      0.13 * Math.sin(x / 17 + y / 12) +
      0.068 * Math.cos(x / 9 - y / 3) +
      random() * 0.052;
    if (depth < 13 + Math.sin(x / 20) * 3 + random() * 4) continue;
    court.fillStyle = [
      "#527360",
      "#486b59",
      "#446556",
      "#3d6055",
      "#32554f",
      "#29484a",
      "#223d42",
      "#1b323e",
    ][Math.max(0, Math.min(7, Math.floor(shade * 4) + 1))];
    court.fillRect(x, y, 1, 1);
  }
}
for (let n = 0; n < 270; n++) {
  const x = Math.floor(random() * 240),
    y = 117 + Math.floor(random() * 257);
  court.fillStyle = n % 3 ? "#192e3924" : "#d3e88130";
  court.fillRect(x, y, 2 + Math.floor(random() * 6), 1);
  court.fillRect(x - 2, y + 2, 2, 1);
}
for (let i = 0; i < 95; i++) {
  const x =
      (i % 2 ? 230 : -6) + (i % 2 ? -1 : 1) * Math.floor(random() ** 3 * 64),
    y = 95 + Math.floor(random() * 270);
  court.globalAlpha = 0.65;
  court.drawImage(wood, 128, i % 3 ? 128 : 64, 16, 16, x, y, 16, 16);
}
court.globalAlpha = 1;
for (const [x, y] of [
  [-9, 119],
  [215, 177],
  [4, 289],
  [197, 347],
  [212, 104],
]) {
  court.drawImage(wood, 224, 64, 32, 32, x, y, 32, 32);
}
for (const [x, y] of [
  [-22, 69],
  [211, 68],
  [226, 232],
  [-36, 198],
  [-16, 307],
  [15, 339],
  [211, 310],
  [174, 347],
]) {
  court.drawImage(wood, 160, 112, 48, 48, x, y, 48, 48);
}
save(court, "causeway");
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
