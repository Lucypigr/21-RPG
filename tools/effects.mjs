import { createCanvas, loadImage } from "@napi-rs/canvas";
import { writeFileSync } from "node:fs";
const c = createCanvas(64 * 8, 64 * 37).getContext("2d");
const palettes = [
  "#ff9d41",
  "#ff492d",
  "#6affbd",
  "#74caff",
  "#72ffbd",
  "#ff6169",
  "#eb7eff",
  "#dfac75",
  "#fa5532",
  "#b679ff",
];
// Original frame strips from Ansimuz. Recolour the ink, retaining white cores.
const strips = [
  ["slash-horizontal", 5],
  ["slash-upward", 5],
  ["electro-shock", 9],
  ["energy-smack", 8],
  ["spark", 7],
  ["blast", 9],
  ["vanish", 8],
  ["guard", 8],
  ["splash", 3],
  ["crescent", 6],
];
const sources = await Promise.all(
  strips.map(([name]) => loadImage("assets/studio/" + name + ".png")),
);
function hitStrip(row, id, color) {
  const im = sources[id],
    count = strips[id][1],
    w = im.width / count,
    h = im.height;
  const width = Math.round((60 * w) / Math.max(w, h)),
    height = Math.round((60 * h) / Math.max(w, h));
  c.imageSmoothingEnabled = false;
  for (let f = 0; f < 8; f++) {
    const x = f * 64,
      y = row * 64;
    c.drawImage(
      im,
      Math.round((f * (count - 1)) / 7) * w,
      0,
      w,
      h,
      x + Math.floor((64 - width) / 2),
      y + Math.floor((64 - height) / 2),
      width,
      height,
    );
    const pixels = c.getImageData(x, y, 64, 64),
      a = pixels.data;
    for (let j = 0; j < a.length; j += 4) {
      const l = (a[j] + a[j + 1] + a[j + 2]) / 765;
      for (let ch = 0; ch < 3; ch++)
        a[j + ch] =
          parseInt(color.slice(1 + 2 * ch, 3 + 2 * ch), 16) *
            Math.min(1, l * 1.8) +
          Math.max(0, l - 0.67) * 720;
    }
    c.putImageData(pixels, x, y);
  }
}
[0, 5, 3, 4, 2, 1, 3, 4, 5, 2, 6].forEach((id, row) =>
  hitStrip(row, id, palettes[row] ?? "#ffb482"),
);
// Separate rows for the fifteen guild signatures. Row 10 remains the common death.
const colors = [
  "#ffa449",
  "#7aeaff",
  "#bded56",
  "#eda878",
  "#38ffe9",
  "#70d5ff",
  "#f58aff",
  "#7cc3ff",
  "#c7ebff",
  "#f4bd49",
  "#ff614f",
  "#dd75ff",
  "#ffe674",
  "#fa623a",
  "#ff94c4",
];
// Guild signatures, protection, wake, storm, restoration and finisher.
[7, 2, 1, 7, 2, 9, 2, 0, 7, 3, 1, 9, 0, 5, 2].forEach((id, index) =>
  hitStrip(index + 11, id, colors[index]),
);
[
  [7, "#73bcff"],
  [8, "#ffa68a"],
  [2, "#c3adff"],
  [2, "#64ffbf"],
  [9, "#ffb975"],
  [5, "#fec478"],
].forEach(([id, hue], i) => hitStrip(26 + i, id, hue));
// Gothicvania Ghost. Keep the same center while cropping the empty vertical margin.
for (const [row, name] of [
  "Appear",
  "Idle",
  "Chase",
  "Shriek",
  "Vanish",
].entries()) {
  const source = await loadImage("assets/studio/ghost-" + name + ".png");
  const count = source.width / 64;
  for (let i = 0; i < 8; i++) {
    const frame = Math.min(count - 1, Math.floor((i * count) / 8));
    const x = i * 64,
      y = (32 + row) * 64;
    c.drawImage(source, frame * 64, 8, 64, 64, x, y, 64, 64);
    // Cool rim keeps the hood separate from the dark shoreline.
    const data = c.getImageData(x, y, 64, 64),
      ink = data.data.slice();
    for (let p = 0; p < ink.length; p += 4) {
      if (ink[p + 3]) {
        data.data[p] += 19;
        data.data[p + 1] += 19;
        data.data[p + 2] += 42;
      } else if (
        [p - 4, p + 4, p - 256, p + 256].some((n) => ink[n + 3] > 158)
      ) {
        data.data.set([109, 229, 241, 202], p);
      }
    }
    c.putImageData(data, x, y);
  }
}
writeFileSync("public/art/impacts.png", c.canvas.toBuffer("image/png"));

// Eight phases per physical arrow / magic bolt. The bright tip sits at (49,16).
const fire = await loadImage("assets/studio/fire-ball.png");
const bolts = createCanvas(512, 320).getContext("2d");
for (const k of [1, 2, 4, 6, 7, 9])
  for (let i = 0; i < 8; i++) {
    const g = bolts,
      hue = palettes[k],
      white = "#fffce2";
    g.save();
    g.translate(i * 64, k * 32);
    g.beginPath();
    g.rect(0, 0, 64, 32);
    g.clip();
    function pixel(x, y, w, h, color) {
      g.fillStyle = color;
      g.fillRect(x, Math.round(y), w, h);
    }
    const arrow = k === 2 || k === 7;
    for (let j = 0; j < 44; j++) {
      const y = Math.sin(((j - i * 3) * Math.PI) / 12) * (44 - j) * 0.17;
      pixel(j, 16 + y, 2, 2, hue + "88");
      pixel(j, 15 - y, 1, 1, white + "b0");
    }
    if (arrow) {
      pixel(19, 14, 29, 5, "#241635");
      pixel(20, 15, 29, 2, white);
      for (let j = 0; j < 8; j++) {
        pixel(42 + j, 10 + j, 2, 13 - j * 2, hue);
        pixel(42 + j, 13 + j * 0.5, 2, 7 - j, white);
        for (const d of [-1, 1]) pixel(16 + j, 15 + d * (7 - j), 6, 2, hue);
      }
    } else {
      g.clearRect(0, 0, 64, 32);
      g.imageSmoothingEnabled = false;
      g.drawImage(fire, (i % 3) * 52, 0, 52, 29, 0, 1, 52, 29);
      if (k !== 1) {
        const frame = g.getImageData(i * 64, k * 32, 64, 32),
          px = frame.data;
        for (let j = 0; j < px.length; j += 4) {
          const power = px[j] / 255,
            white = px[j + 2];
          for (let ch = 0; ch < 3; ch++)
            px[j + ch] =
              parseInt(hue.slice(1 + 2 * ch, 3 + 2 * ch), 16) * power + white;
        }
        g.putImageData(frame, i * 64, k * 32);
      }
    }
    g.restore();
  }
writeFileSync("public/art/bolts.png", bolts.canvas.toBuffer("image/png"));
