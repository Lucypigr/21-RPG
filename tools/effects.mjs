import { createCanvas, loadImage } from "@napi-rs/canvas";
import { writeFileSync } from "node:fs";
const c = createCanvas(64 * 8, 64 * 26).getContext("2d");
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
// An authored strike beneath each guild emblem.
[4, 1, 0, 4, 2, 1, 2, 3, 4, 2, 5, 3, 0, 5, 2].forEach((id, index) =>
  hitStrip(index + 11, id, colors[index]),
);
for (let k = 10; k < 25; k++)
  for (let i = 0; i < 8; i++) {
    const t = i / 8,
      col = colors[k - 10],
      amplitude = Math.sin((Math.PI * (i + 1)) / 9);
    c.save();
    c.translate(i * 64, 64 * (k + 1));
    c.beginPath();
    c.rect(0, 0, 64, 64);
    c.clip();
    c.globalAlpha = Math.min(0.78, 1.4 * (1 - t));
    function stroke(points, width = 2, color = col) {
      c.beginPath();
      for (let n = 0; n < points.length; n += 2)
        c.lineTo(Math.round(points[n]), Math.round(points[n + 1]));
      c.lineWidth = width;
      c.strokeStyle = color;
      c.stroke();
    }
    const edge = (p, w = 5) => {
      stroke(p, w);
      stroke(p, 1.5, "#ffffee");
    };
    c.translate(32, 32);
    if ([10, 13, 18, 23].includes(k)) {
      c.scale(0.5 + 0.5 * amplitude, 0.5 + 0.5 * amplitude);
      edge([0, -25, 20, -16, 15, 8, 0, 26, -15, 8, -20, -16, 0, -25]);
      edge([-10, -2, 0, 10, 11, -10]);
      if (k === 23 || k === 13)
        for (const x of [-20, 20])
          edge([x, 24, x * 1.2, 10, x, -23 * amplitude], 4);
    } else if (k === 11 || k === 12 || k === 22) {
      for (let j = -2; j < 3; j++) {
        c.save();
        c.rotate(0.42 * j + (k === 12 ? 1.57 : 0));
        c.translate(0, 17 - 22 * amplitude);
        const tip = k === 22 ? -34 : -25;
        edge([0, 14, -4, -6, 0, tip, 4, -6, 0, 14], 3);
        if (k === 12) stroke([-8, -9, 0, -3, 7, -9]);
        c.restore();
      }
    } else if (k === 16 || k === 17) {
      for (let d of [-1, 1])
        edge([
          d * 20,
          -31,
          d * 8,
          -17,
          d * (10 + 8 * amplitude),
          -14,
          0,
          0,
          d * 11,
          3,
          d * 3,
          24,
        ]);
    } else if (k === 21 || k === 15 || k === 20) {
      for (let d of [-1, 1]) {
        c.rotate(Math.PI);
        const p = [];
        for (let j = 0; j < 20; j++) {
          let a = i * 0.4 + j * 0.12;
          p.push(Math.cos(a) * 24, Math.sin(a) * 24);
        }
        edge(p, 6);
      }
      if (k === 20) edge([-24, 17, 25, -22]);
    } else {
      for (let d of [-1, 1])
        edge([0, 17, d * 16, 9, d * 26, -20 * amplitude, d * 8, -9, 0, 9], 4);
      edge([0, -26, 0, 6]);
      edge([-9, -14, 9, -14]);
    }
    c.restore();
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
