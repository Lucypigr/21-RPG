// Compose the licensed troupe frames with keyed pixel costumes. Run with Node 24.
import { bounds } from "../src/bounds.ts";
import { forms } from "../src/core/mastery.ts";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { mkdirSync, writeFileSync } from "node:fs";
const dir = "public/art/forms/";
mkdirSync(dir, { recursive: true });
const sheet = await loadImage("public/art/troupe.png");
const canvas = (w, h) => {
  const g = createCanvas(w, h).getContext("2d");
  g.imageSmoothingEnabled = false;
  return g;
};
const save = (g, file) =>
  writeFileSync(dir + file + ".png", g.canvas.toBuffer("image/png"));
const colors = [
  "fc9950",
  "9ab9e8",
  "f63454",
  "47dae2",
  "c49dff",
  "ff6947",
  "5ad4ff",
  "c7e7fc",
  "ffff59",
  "ce72ff",
  "8ce7c7",
  "96c4ff",
  "a8ee4f",
  "ff9e54",
  "64edd6",
  "9ba7ff",
  "ffec7d",
  "ff652c",
  "a1cdeb",
  "ffb840",
  "ebc165",
  "efffa3",
  "92c553",
  "ff642e",
  "fbd787",
  "70ecc7",
  "ec6186",
  "ffcc48",
  "f5beff",
  "50ffa7",
];
const gear = [
  "duel",
  "wall",
  "bat",
  "fan",
  "axe",
  "fang",
  "frost",
  "shard",
  "arc",
  "storm",
  "bone",
  "soul",
  "vial",
  "horn",
  "scope",
  "pierce",
  "arrows",
  "rocket",
  "keep",
  "flag",
  "lion",
  "sun",
  "thorn",
  "fire",
  "mitre",
  "drop",
  "mace",
  "harp",
  "wing",
  "tree",
];
function dress(g, id, pose, px, py, front) {
  const type = gear[id - 100],
    rgb = colors[id - 100].match(/../g).map((x) => parseInt(x, 16));
  const shade = (t) =>
    "rgb(" + rgb.map((c) => Math.round(c * t)).join(",") + ")";
  const pal = [
    "#110e25",
    shade(0.36),
    shade(0.68),
    shade(1),
    "#fff2c1",
    "#fff",
  ];
  const frame = pose % 8,
    rise = Math.round(Math.sin((frame * Math.PI) / 4) * 2),
    cast = pose >= 40;
  const rect = (x, y, w, h, c) => {
    g.fillStyle = pal[c];
    g.fillRect(Math.round(x), Math.round(y), w, h);
  };
  function line(x, y, X, Y, w, c) {
    const n = Math.max(1, Math.abs(X - x), Math.abs(Y - y));
    for (let j = 0; j <= n; j++)
      rect(x + ((X - x) * j) / n, y + ((Y - y) * j) / n, w, w, c);
  }
  function diamond(x, y, r, c = 3) {
    for (let j = -r; j <= r; j++) {
      let n = r - Math.abs(j);
      rect(x - n, y + j, 2 * n + 1, 1, c);
    }
  }
  function gem(x, y, r = 3) {
    diamond(x, y, r + 1, 0);
    diamond(x, y, r, 2);
    diamond(x, y, r - 1, 3);
    rect(x - 1, y - 1, 2, 2, 5);
  }
  function blade(x, y, X, Y) {
    line(x - 2, y - 2, X, Y, 5, 0);
    line(x - 1, y - 1, X, Y, 3, 2);
    line(x, y, X, Y, 2, 4);
    line(x - 4, y + 2, x + 5, y - 3, 3, 1);
    line(x - 4, y + 2, x + 5, y - 3, 1, 3);
    gem(x, y, 2);
  }
  function tower(x, y, r) {
    for (let j = 0; j < r * 2 + 6; j++) {
      const n = r - Math.max(0, 2 - j, j - r * 2 + 1);
      rect(x - n - 1, y + j, 2 * n + 3, 1, 0);
      rect(x - n, y + j, 2 * n + 1, 1, 3);
      if (j > 1) rect(x - n + 2, y + j, Math.max(1, 2 * n - 3), 1, 1);
    }
    rect(x - 1, y + 1, 3, r * 2 + 1, 2);
    gem(x, y + r, r - 4);
  }
  g.save();
  g.translate(px, py);
  if (pose >= 32 && pose < 40) {
    g.rotate(-0.16 * frame);
    g.globalAlpha *= 1 - frame / 8;
  }
  if (!front) {
    if (type === "duel") {
      blade(-12, 0, -25, -18 - rise);
      blade(-16, 5, -32, -6 - rise);
    }
    if (type === "wall") {
      tower(-14, -12, 10);
      tower(-22, 1, 7);
    }

    const y = -14 - rise;
    function ray(x, y, X, Y) {
      line(x - 1, y - 1, X - 1, Y - 1, 3, 0);
      line(x, y, X, Y, 1, 3);
    }
    function halo(x, y, r) {
      for (let i = 0; i < 44; i++) {
        const a = (i * Math.PI) / 22;
        rect(x + r * Math.sin(a), y + r * Math.cos(a), 2, 2, 3);
      }
    }
    function flare(x, y, n) {
      for (let j = 0; j < n; j++) {
        const h = 3 + ((j * 7 + frame) % 11);
        line(x + j * 3, y, x + j * 3 + rise, y - h, 3, 2);
        line(x + j * 3, y, x + j * 3 + rise, y - h / 2, 2, 4);
      }
    }
    function rod() {
      ray(-11, 16, -20, y);
      gem(-20, y, 4);
    }
    switch (type) {
      case "bat":
        for (let i = 0; i < 21; i++) {
          let t = Math.floor(i / 7);
          rect(-10 - i, 4 - i + rise, 2, Math.max(2, 12 - t * 3 - (i % 7)), 1);
          rect(-10 - i, 2 - i + rise, 2, 2, 3);
        }
        gem(-23, -10 + rise);
        break;
      case "fan":
        for (let i = 0; i < 4; i++)
          blade(-11, 2, -12 - i * 6, y - 7 + i * i * 2);
        break;
      case "axe":
        rod();
        for (let i = -9; i <= 9; i++) {
          const h = Math.abs(i) + 2;
          rect(-20 + i, y - h / 2, 1, h, 2);
          rect(-20 + i, y - h / 2, 1, 2, 4);
        }
        break;
      case "fang":
        blade(-12, 4, -24, y - 6);
        for (let i = 0; i < 4; i++)
          diamond(-16 - i * 3, -1 - i * 5, 4 - (i % 2), 3);
        break;
      case "frost":
        rod();
        for (let i = 0; i < 6; i++) {
          let a = i * 1.047;
          ray(
            -20,
            y,
            -20 + Math.round(Math.cos(a) * 10),
            y + Math.round(Math.sin(a) * 10),
          );
        }
        halo(-20, y, 7);
        break;
      case "shard":
        for (let i = 0; i < 3; i++) {
          const x = -12 - i * 7,
            t = y + i * 6;
          line(x, t + 14, x - 4, t, 4, 2);
          line(x, t + 10, x - 4, t, 1, 5);
          diamond(x - 3, t, 3);
        }
        break;
      case "arc":
        for (let i = 0; i < 4; i++) {
          const x = -8 - i * 7,
            t = -5 - (i % 3) * 6 - rise;
          ray(x, t, x - 7, t + (i < 2 ? -6 : 6));
          gem(x, t);
        }
        break;
      case "storm":
        rod();
        for (let i = 0; i < 3; i++) {
          let x = -13 - i * 7;
          ray(x, y - 4, x - 5, y + 3);
          ray(x - 5, y + 3, x, y + 3);
          ray(x, y + 3, x - 6, y + 11);
        }
        break;
      case "bone":
        rod();
        rect(-26, y - 6, 13, 10, 4);
        rect(-24, y + 3, 9, 4, 4);
        for (const i of [-24, -19]) rect(i, y - 2, 4, 4, 0);
        rect(-21, y + 2, 2, 2, 1);
        break;
      case "soul":
        halo(-19, y, 10);
        gem(-19, y, 5);
        for (let i = 0; i < 4; i++) diamond(-25 + i * 3, y + 11 + i * 4, 2);
        break;
      case "vial":
        for (let i = 0; i < 2; i++) {
          const x = -16 - i * 9,
            t = y + i * 6;
          rect(x - 2, t - 4, 5, 9, 4);
          gem(x, t + 5, 5);
          diamond(x, t - 8, 1);
        }
        break;
      case "horn":
        for (let j = 0; j < 3; j++) {
          ray(-8, j * 4, -26, y + 8 + j * 4);
          ray(-26, y + 8 + j * 4, -30, y - 3 + j * 4);
        }
        tower(-15, -3, 6);
        break;
      case "scope":
        ray(-12, 5, -25, y);
        halo(-23, y, 8);
        ray(-34, y, -12, y);
        ray(-23, y - 10, -23, y + 10);
        gem(-23, y, 2);
        break;
      case "pierce":
        blade(-10, 7, -23, y);
        diamond(-23, y, 8, 1);
        diamond(-23, y, 6, 3);
        diamond(-23, y, 3, 0);
        break;
      case "arrows":
        for (let i = 0; i < 4; i++) {
          let x = -12 - i * 6;
          ray(-9, 6, x, y + i * 3);
          diamond(x, y + i * 3, 3, 4);
        }
        tower(-13, -2, 6);
        break;
      case "rocket":
        for (let i = 0; i < 3; i++) ray(-10, 7, -17 - i * 5, y + 6);
        flare(-27, y + 6, 5);
        break;
      case "keep":
        tower(-18, -14, 11);
        for (let i = 0; i < 3; i++) rect(-29 + i * 9, -18, 5, 6, 3);
        break;
      case "flag":
        ray(-12, 16, -16, -22);
        gem(-16, -22, 2);
        for (let i = 0; i < 17; i++) {
          const t = -19 + Math.round(Math.sin(i * 0.35 + frame * 0.8) * 2);
          rect(-16 - i, t, 1, 14 - (i % 4), 2);
          rect(-16 - i, t, 1, 2, 4);
        }
        diamond(-24, -12, 3, 4);
        break;
      case "lion":
        tower(-17, -8, 8);
        for (let i = 0; i < 3; i++) {
          diamond(-23 + i * 6, -11 - (i % 2) * 5, 3);
          rect(-24 + i * 6, -11 - (i % 2) * 5, 3, 8, 3);
        }
        break;
      case "sun":
        for (let i = 0; i < 8; i++)
          diamond(
            -17 + Math.round(13 * Math.sin(i * 0.785)),
            -4 + Math.round(13 * Math.cos(i * 0.785)),
            3,
            4,
          );
        halo(-17, -4, 10);
        tower(-17, -10, 7);
        break;
      case "thorn":
        for (let i = 0; i < 5; i++)
          blade(-12, 1, -29 + Math.abs(i - 2) * 4, y + i * 7);
        tower(-15, -6, 7);
        break;
      case "fire":
        flare(-25, -6, 6);
        tower(-17, -9, 9);
        break;
      case "mitre":
        rod();
        diamond(-20, y, 8, 3);
        rect(-21, y - 6, 3, 13, 4);
        rect(-25, y - 2, 11, 3, 4);
        break;
      case "drop":
        for (let i = 0; i < 3; i++) {
          let x = -11 - i * 8,
            t = y + i * 6;
          diamond(x, t, 5);
          diamond(x, t - 3, 3, 4);
          rect(x - 1, t - 9, 2, 6, 3);
        }
        break;
      case "mace":
        rod();
        for (let i = 0; i < 4; i++)
          diamond(
            -20 + Math.round(8 * Math.sin(i * 1.57)),
            y + Math.round(8 * Math.cos(i * 1.57)),
            4,
          );
        gem(-20, y, 6);
        break;
      case "harp":
        for (let i = 0; i < 5; i++) ray(-25 + i * 3, y + i, -21 + i * 2, 3);
        ray(-27, y - 2, -10, y + 4);
        gem(-18, 4);
        break;
      case "wing":
        for (let i = 0; i < 5; i++) {
          line(-11, i * 3, -31 + i * 3, y + i * 6, 4, 2);
          line(-11, i * 3, -31 + i * 3, y + i * 6, 2, 4);
        }
        break;
      case "tree":
        rod();
        for (let i = 0; i < 5; i++)
          diamond(-30 + i * 5, y + Math.abs(i - 2) * 4 - 4, 5, i % 2 ? 2 : 3);
        gem(-20, y + 2);
        break;
    }
    // mantle
    for (let j = 0; j < 17; j++) {
      let x = -7 - j * 0.55 + Math.sin((frame + j) * 0.6) * j * 0.16;
      rect(x - 2, j, 8, 1, 0);
      rect(x - 1, j, 6, 1, 1);
      rect(x, j, 2, 1, j > 14 ? 4 : 2);
    }
  } else {
    line(-9, -2, -3, -3, 5, 0);
    line(-9, -2, -3, -3, 3, 2);
    line(-9, -2, -3, -3, 1, 4);
    gem(-7, 0, 3);
    if (cast && frame < 7)
      for (let j = 0; j < 5; j++)
        diamond(
          -18 + ((frame * 2 + j * 7) % 33),
          -7 - ((frame * 3 + j * 5) % 17),
          1,
          j % 2 ? 3 : 5,
        );
  }
  g.restore();
}
const gallery = canvas(6 * 100, 5 * 85);
for (const [id, k] of forms) {
  if (!gear[id - 100]) continue;
  const atlas = canvas(192 * 8, 160 * 6),
    strip = canvas(72 * 8, 64);
  for (let pose = 0; pose < 48; pose++) {
    const [sx, sy, w, h, ox, oy, body] = bounds[k * 48 + pose],
      f = canvas(192, 160);
    // Shoulder follows the moving core, excluding projectiles, weapons and debris.
    const temp = canvas(192, 160);
    temp.drawImage(sheet, sx, sy, w, body, 96 + ox, 118 + oy, w, body);
    const data = temp.getImageData(0, 0, 192, 160).data;
    let x = 0,
      y = 0,
      n = 0;
    for (let a = 78; a < 118; a++)
      for (let b = 78; b < 117; b++)
        if (data[(a * 192 + b) * 4 + 3] > 100) {
          x += b;
          y += a;
          n++;
        }
    const dx = Math.round(n ? x / n : 96),
      dy = Math.round(n ? y / n - 7 : 97);
    if (n > 15) dress(f, id, pose, dx, dy, false);
    f.drawImage(temp.canvas, 0, 0);
    if (n > 15) dress(f, id, pose, dx, dy, true);
    const X = (pose % 8) * 192,
      Y = Math.floor(pose / 8) * 160;
    atlas.save();
    atlas.translate(X, Y + 118);
    atlas.scale(1, -0.42);
    atlas.globalAlpha = 0.19;
    atlas.drawImage(f.canvas, 0, -118);
    atlas.restore();
    atlas.drawImage(f.canvas, X, Y);
    if (pose < 8)
      strip.drawImage(f.canvas, 60, 58, 72, 64, pose * 72, 0, 72, 64);
    if (!pose)
      gallery.drawImage(
        f.canvas,
        46,
        42,
        100,
        85,
        ((id - 100) % 6) * 100,
        Math.floor((id - 100) / 6) * 85,
        100,
        85,
      );
  }
  const face = canvas(72, 64);
  face.drawImage(strip.canvas, 0, 0);
  save(face, id + "-face");
  save(strip, id + "-idle");
  save(atlas, id);
}
save(gallery, "lineup");
