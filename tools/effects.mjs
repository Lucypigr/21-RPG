import { createCanvas } from "@napi-rs/canvas";
import { writeFileSync } from "node:fs";
const c = createCanvas(64 * 8, 64 * 10).getContext("2d");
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
        const a = -2.9 + t * 3;
        arc(10 + j * 7, 14, 38, 7, a, a + 1.4, color);
        arc(10 + j * 7, 14, 41, 2, a, a + 1.5, white);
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
writeFileSync("public/art/effects.png", c.canvas.toBuffer("image/png"));
