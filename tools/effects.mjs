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
for (let k = 0; k < 10; k++)
  for (let f = 0; f < 8; f++) {
    c.save();
    c.translate(f * 64, k * 64);
    c.beginPath();
    c.rect(0, 0, 64, 64);
    c.clip();
    const t = f / 8,
      color = palettes[k],
      white = "#fffadb";
    const line = (points, w, col) => {
      c.beginPath();
      for (let i = 0; i < points.length; i += 2)
        c.lineTo(points[i], points[i + 1]);
      c.lineWidth = w;
      c.strokeStyle = col;
      c.stroke();
    };
    const arc = (x, y, r, w, start, end, col) => {
      c.beginPath();
      c.arc(x, y, r, start, end);
      c.lineWidth = w;
      c.strokeStyle = col;
      c.stroke();
    };
    const glow = c.createRadialGradient(32, 32, 0, 32, 32, 30);
    glow.addColorStop(0, color + "b0");
    glow.addColorStop(1, color + "00");
    c.globalAlpha = Math.min(1, (1 - t) * 2);
    c.fillStyle = glow;
    c.fillRect(0, 0, 64, 64);
    if (k === 9) {
      const x = 27 + Math.sin(2 * f) * 5;
      const points = [
        34,
        0,
        x,
        13,
        x + 4,
        15,
        21 + f,
        28,
        34,
        24,
        29,
        39,
        38,
        34,
        31,
        54,
      ];
      line(points, 7, color);
      line(points, 3, white);
      line([x, 13, 43, 11, 50, 18, 55, 18], 1, white);
    } else if (k === 1 || k === 8) {
      for (let j = -2; j <= 2; j++) {
        const x = 32 + j * 7,
          y = 49 - Math.sin((f / 8) * Math.PI) * (37 - 7 * Math.abs(j));
        line([x, 51, x - 3, 45, x + 3, y + 10, x - 1, y], 7, color);
        line([x, 50, x - 2, 46, x + 3, y + 13], 3, "#ffca40");
      }
      arc(32, 44, 6 + t * 15, 2, 0, 7, white);
    } else if (k === 4) {
      const y = 38 - 22 * t;
      for (const w of [9, 5]) {
        line([32, y - 11, 32, y + 11], w, w === 9 ? color : white);
        line([21, y, 43, y], w, w === 9 ? color : white);
      }
      for (let j = 0; j < 3; j++) {
        c.save();
        c.translate(32, 54 - j * 7 - 15 * t);
        c.scale(1, 0.28);
        arc(0, 0, 18 + t * 7, 3, j + f, j + f + 4, color);
        c.restore();
      }
    } else if (k === 3 || k === 6) {
      for (let j = 0; j < 2; j++)
        arc(
          32,
          32,
          10 + j * 7 + t * 13,
          3 - j,
          f + j * 2,
          5 + f + j * 2,
          j ? white : color,
        );
    } else if (k === 2 || k === 7) {
      for (let j = 0; j < 6; j++) {
        const a = j * 1.047;
        line(
          [
            32 + 8 * t * Math.cos(a),
            32 + 8 * t * Math.sin(a),
            32 + (9 + t * 24) * Math.cos(a),
            32 + (9 + t * 24) * Math.sin(a),
          ],
          j % 2 ? 2 : 3,
          j % 2 ? white : color,
        );
      }
    } else {
      for (let j = 0; j < (k === 5 ? 3 : 1); j++) {
        // Sweep a tapered crescent through the centre, leaving room for the tips.
        const shift = (j - 1) * 9,
          travel = Math.min(1, (f + 1) / 4);
        const edge = [];
        for (let n = 0; n <= 14; n++) {
          const v = (travel * n) / 14;
          const x = k === 5 ? 43 - 29 * v + shift : 7 + 49 * v;
          const y =
            k === 5 ? 8 + 46 * v : 48 - 37 * v + 13 * Math.sin(Math.PI * v);
          edge.push(x, y);
        }
        for (let n = 1; n <= 14; n++) {
          const pts = edge.slice(n * 2 - 2, n * 2 + 2),
            w = Math.sin((n * Math.PI) / 15) * (k === 5 ? 5 : 10);
          line(pts, w + 2, color);
          line(pts, w * 0.55, white);
        }
      }
    }
    for (let j = 0; j < 9; j++) {
      c.fillStyle = j % 2 ? white : color;
      const r = 6 + t * 28;
      c.fillRect(
        Math.round(32 + r * Math.cos(2.4 * j)),
        Math.round(32 + r * Math.sin(2.4 * j)),
        2,
        2,
      );
    }
    c.restore();
  }
// Hand-animated accents by Ansimuz. Sample at the fixed impact cadence.
for (const [file, row, w, h, count] of [
  ["strike", 0, 31, 32, 3],
  ["blast", 8, 112, 128, 9],
  ["vanish", 10, 48, 48, 8],
]) {
  const source = await loadImage("assets/studio/" + file + ".png");
  for (let f = 0; f < 8; f++) {
    const x = Math.floor((f * count) / 8) * w;
    c.imageSmoothingEnabled = false;
    if (row === 8) c.clearRect(f * 64, 8 * 64, 64, 64);
    c.drawImage(source, x, 0, w, h, f * 64, row * 64, 64, 64);
  }
}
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
    c.globalAlpha = Math.min(1, 2 * (1 - t));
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
    const glow = g.createRadialGradient(45, 16, 0, 45, 16, 21);
    glow.addColorStop(0, hue + "ff");
    glow.addColorStop(1, hue + "00");
    g.fillStyle = glow;
    g.fillRect(20, 0, 44, 32);
    function pixel(x, y, w, h, color) {
      g.fillStyle = color;
      g.fillRect(x, Math.round(y), w, h);
    }
    const arrow = k === 2 || k === 7;
    for (let j = 0; j < 44; j++) {
      const y = Math.sin(((j - i * 3) * Math.PI) / 12) * (44 - j) * 0.17;
      pixel(j, 16 + y, 2, 2, hue + "88");
      pixel(j, 15 - y, 1, 1, white + "b0");
      if (!arrow) {
        const r = Math.round(
          (1 + Math.sin(j * 0.4 + i * 0.8) * 0.45) * j * 0.13,
        );
        pixel(j, 16 - r, 2, 2 * r + 1, hue + "9a");
        pixel(j, 16 + y * 0.45, 2, 1 + j / 17, k === 1 ? "#ffbc41" : white);
      }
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
      for (let j = -8; j <= 8; j++) {
        const h = Math.abs(j);
        pixel(46 + j, 8 + h, 1, 17 - 2 * h, white);
      }
      pixel(46, 4, 1, 24, white);
      if (k === 6 || k === 9)
        for (let j = -10; j <= 10; j++)
          pixel(55 - Math.floor((j * j) / 17), 16 + j, 2, 1, hue);
    }
    g.restore();
  }
writeFileSync("public/art/bolts.png", bolts.canvas.toBuffer("image/png"));
