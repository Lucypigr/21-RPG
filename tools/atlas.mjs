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
    const ox = (m === 2 ? 12 : 7) + wave;
    c.translate(ox, 3);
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
  idle = canvas(8 * 72, 20 * 64);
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
            a[j + ch] = rgb[ch] * 1.06 + [3, 3, 8][ch];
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
        if ((k < 5 || k >= 10) && !m)
          idle.drawImage(
            cel.canvas,
            ox - 36,
            oy - 60,
            72,
            64,
            i * 72,
            (k < 5 ? k : k - 5) * 64,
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
// Pixel stage. Use authored forest edges and terrain samples around a mossy stone causeway.
const court = canvas(192, 300);
court.drawImage(ground, 0, 0, 240, 224, 0, -64, 192, 179);
let seed = 192;
const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// Assemble a perspective floor from the road's grass and earth, interspersed with worn paving.
for (let y = 110; y < 300; y += 4) {
  for (let x = -12; x < 192; x += 19) {
    const edge = Math.abs(x - 87) / (66 + (y - 110) * 0.25);
    const grass = rng() < Math.pow(edge, 3) * 0.63;
    court.drawImage(
      ground,
      grass ? 95 + Math.floor(15 * rng()) : 42 + Math.floor(28 * rng()),
      204 + Math.floor(15 * rng()),
      22,
      5,
      x,
      y,
      24,
      5,
    );
  }
}
for (let y = 117; y < 277; ) {
  const h = 4 + Math.round((y - 110) / 20),
    w = 4 * h;
  for (let x = -Math.floor(rng() * w); x < 192; ) {
    const a = Math.round((0.72 + rng() * 0.55) * w);
    const d = Math.abs(x + a * 0.5 - 96) / (78 + (y - 110) * 0.18);
    if (rng() > 0.12 + 0.43 * d * d) {
      const v = Math.round(14 * rng());
      const dy = y + Math.floor(rng() * 3);
      for (let j = 0; j < h - 1; j++) {
        const offset = Math.floor(2 * rng()) + (j < 2 || j > h - 4 ? 2 : 0);
        court.fillStyle =
          j === 0
            ? "#68707599"
            : j === h - 2
              ? "#141b28cb"
              : "rgba(" + (48 + v) + "," + (50 + v) + "," + (60 + v) + ",.92)";
        court.fillRect(x + offset, dy + j, a - 2 * offset, 1);
      }
      for (let k = 0; k < 10; k++) {
        court.fillStyle = k % 3 ? "#191e3335" : "#968d822a";
        court.fillRect(
          x + Math.floor(rng() * a),
          dy + Math.floor(rng() * h),
          1 + Math.floor(rng() * 6),
          1,
        );
      }
    }
    x += a;
  }
  y += h;
}
court.drawImage(ground, 0, 189, 240, 35, 0, 91, 192, 24);
for (let i = 0; i < 180; i++) {
  const y = 108 + Math.floor(173 * rng()),
    x = Math.floor(32 * rng() * rng());
  const left = i % 2 === 1;
  court.drawImage(
    ground,
    94 + Math.floor(rng() * 18),
    198 + Math.floor(rng() * 19),
    19,
    7,
    left ? x - 16 : 190 - x,
    y,
    19,
    7,
  );
}
const light = court.createLinearGradient(0, 0, 170, 90);
for (const [t, color] of [
  [0, "#0b172d44"],
  [0.23, "#fbe49720"],
  [0.245, "#fce4a72c"],
  [0.33, "#fceaab09"],
  [0.38, "#fff5b518"],
  [0.44, "#fffbc408"],
  [0.46, "#0f233111"],
  [0.7, "#0c0c281a"],
  [1, "#13172900"],
])
  light.addColorStop(t, color);
court.fillStyle = light;
court.fillRect(0, 0, 192, 300);
save(court, "causeway");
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
