import { createCanvas, loadImage } from "@napi-rs/canvas";
import { writeFileSync } from "node:fs";
const save = (ctx, n) =>
  writeFileSync("public/art/" + n + ".png", ctx.canvas.toBuffer("image/png"));
for (const [n, file] of [
  "Border_64x64_2",
  "Selected_Slot",
  "Buttons_1",
].entries()) {
  const src = await loadImage("assets/gpe/" + file + ".png");
  const c = createCanvas(64, 64).getContext("2d");
  c.imageSmoothingEnabled = false;
  c.drawImage(
    src,
    ...(n === 2 ? [2, 2, 60, 26] : [0, 0, 64, 64]),
    0,
    0,
    64,
    64,
  );
  const im = c.getImageData(0, 0, 64, 64);
  for (let i = 0; i < im.data.length; i += 4) {
    const a = im.data,
      l = a[i] / 255;
    if (n === 0) {
      a[i] = l * 196;
      a[i + 1] = l * 180;
      a[i + 2] = l * 158;
    }
    if (n === 2) {
      a[i] = l * 341;
      a[i + 1] = l * 270;
      a[i + 2] = l * 151;
    }
  }
  c.putImageData(im, 0, 0);
  c.clearRect(7, 7, 50, 50);
  for (let i = 0; i < 4; i++) {
    c.translate(64, 0);
    c.rotate(Math.PI / 2);
    for (const [x, y, w, h, col] of [
      [0, 0, 10, 10, "#21152b"],
      [1, 1, 8, 8, "#956139"],
      [1, 1, 7, 7, "#f6cf80"],
      [2, 2, 5, 5, "#49283a"],
      [3, 3, 3, 3, n === 1 ? "#87fff3" : "#ffe7a2"],
      [9, 1, 7, 2, "#ffc879"],
      [1, 9, 2, 7, "#ffc879"],
      [10, 6, 3, 2, "#be8c50"],
      [6, 10, 2, 3, "#be8c50"],
    ]) {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    }
  }
  save(c, ["frame", "select", "gold"][n]);
}
// Pixel glyphs on a shared 20px grid
const c = createCanvas(20 * 14, 20).getContext("2d");
function path(color, p) {
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.closePath();
  c.fill();
}
function rect(color, x, y, w, h) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
const a = "#ffda86",
  w = "#fff8ce",
  b = "#ad5a3b",
  t = "#51d8db",
  l = "#8ea6de",
  d = "#21152f",
  v = "#bd88ff";
function diamond(color, x, y, r) {
  for (let i = -r; i <= r; i++)
    rect(color, x - r + Math.abs(i), y + i, 2 * (r - Math.abs(i)) + 1, 1);
}
function blade() {
  path(l, [5, 13, 14, 3, 18, 2, 17, 7, 8, 15]);
  path(w, [5, 13, 14, 3, 18, 2, 7, 14]);
  for (let i = 0; i < 5; i++) rect(b, 2 + i, 16 - i, 2, 2);
  for (let i = 0; i < 8; i++) rect(a, 2 + i, 9 + i, 2, 2);
  diamond(t, 6, 13, 1);
}
for (let i = 0; i < 14; i++) {
  c.save();
  c.translate(i * 20, 0);
  switch (i) {
    case 0:
      blade();
      break;
    case 1:
      path(
        l,
        [
          2, 4, 7, 2, 10, 6, 13, 2, 18, 4, 19, 9, 15, 10, 15, 17, 5, 17, 5, 10,
          1, 9,
        ],
      );
      rect("#4d518a", 6, 7, 8, 9);
      diamond(a, 10, 10, 4);
      diamond(t, 10, 10, 2);
      rect(w, 3, 4, 4, 2);
      rect(w, 13, 4, 4, 2);
      break;
    case 2:
      for (let j = 0; j < 24; j++) {
        let r = (j * Math.PI) / 12;
        rect(
          j > 12 ? w : a,
          Math.round(9 + 5 * Math.cos(r)),
          Math.round(11 + 5 * Math.sin(r)),
          3,
          3,
        );
      }
      diamond(b, 10, 5, 5);
      diamond(t, 10, 5, 4);
      diamond(w, 9, 4, 1);
      break;
    case 3:
      for (let j = 0; j < 2; j++) {
        c.translate(4 + j * 2, 5 - j * 4);
        rect(a, 0, 0, 10, 14);
        rect("#442958", 1, 1, 8, 12);
        diamond(j ? t : v, 5, 6, 3);
      }
      break;
    case 4:
      for (let j = 0; j < 3; j++) {
        rect(a, 2 + 5 * j, 10 - (j % 2) * 4, 5, 6);
        rect(w, 3 + 5 * j, 5 - (j % 2) * 4, 3, 4);
        rect(b, 3 + 5 * j, 14 - (j % 2) * 4, 3, 2);
      }
      break;
    case 5:
      rect(a, 1, 4, 18, 12);
      rect(b, 2, 5, 16, 10);
      rect(d, 0, 9, 3, 3);
      rect(d, 17, 9, 3, 3);
      diamond(w, 10, 10, 4);
      diamond(b, 10, 10, 2);
      break;
    case 6:
      path(v, [10, 0, 16, 8, 11, 19, 4, 12]);
      path(w, [10, 0, 10, 9, 4, 12]);
      path(t, [4, 12, 10, 9, 11, 19]);
      break;
    case 7:
      rect(b, 2, 15, 16, 3);
      path("#ff672a", [4, 15, 2, 7, 7, 10, 10, 1, 16, 10, 18, 8, 16, 15]);
      diamond(w, 10, 12, 3);
      break;
    case 8:
      path(a, [2, 5, 7, 9, 10, 2, 13, 9, 18, 5, 16, 16, 4, 16]);
      rect(b, 4, 14, 12, 1);
      diamond("#ee4860", 10, 10, 2);
      break;
    case 9:
      diamond(t, 10, 10, 8);
      diamond(d, 10, 10, 6);
      diamond(w, 10, 10, 4);
      diamond(t, 10, 10, 2);
      break;
    case 10:
      rect(a, 4, 8, 12, 10);
      rect(a, 6, 2, 8, 8);
      rect(d, 8, 4, 4, 4);
      rect(d, 9, 11, 2, 4);
      break;
    case 11:
      for (let j = 0; j < 6; j++) {
        rect(a, 4 + j, 8 - j, 3, 3);
        rect(a, 4 + j, 9 + j, 3, 3);
      }
      rect(w, 6, 9, 12, 2);
      break;
    case 12:
      rect(a, 2, 7, 6, 7);
      path(w, [5, 8, 11, 3, 11, 17, 5, 13]);
      rect(t, 13, 7, 2, 6);
      rect(a, 16, 5, 1, 10);
      break;
    case 13:
      diamond(a, 10, 10, 7);
      diamond(b, 10, 10, 5);
      rect(w, 9, 6, 2, 8);
      rect(w, 6, 9, 8, 2);
  }
  c.restore();
}
save(c, "icons");
