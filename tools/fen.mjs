// Composite Ansimuz layers on a shared 2x stage grid. Water samples the
// actual treeline, broken by horizontal wavelets and a strip of moonlight.
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { writeFileSync } from "node:fs";
const make = (w, h) => {
  const g = createCanvas(w, h).getContext("2d");
  g.imageSmoothingEnabled = false;
  return g;
};
const [ridge, elm, pines, bank, grove] = await Promise.all(
  ["ridge", "elm", "pines", "bank", "grove"].map((n) =>
    loadImage("assets/studio/" + n + ".png"),
  ),
);
let seed = 752;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function grade(im, colors) {
  const t = make(im.width, im.height);
  t.drawImage(im, 0, 0);
  const d = t.getImageData(0, 0, im.width, im.height),
    p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const v = Math.min(
      colors.length - 1.01,
      ((p[i] * 0.31 + p[i + 1] * 0.55 + p[i + 2] * 0.14) / 150) *
        (colors.length - 1),
    );
    const a = Math.floor(v),
      f = v - a;
    for (let j = 0; j < 3; j++)
      p[i + j] = colors[a][j] * (1 - f) + colors[a + 1][j] * f;
  }
  t.putImageData(d, 0, 0);
  return t.canvas;
}
const night = [
  [14, 12, 32],
  [28, 23, 49],
  [50, 35, 65],
  [88, 52, 76],
  [151, 85, 95],
];
const branch = grade(elm, night),
  trees = grade(pines, night),
  rock = grade(bank, night),
  leaves = grade(grove, night);
const g = make(240, 300);
g.drawImage(ridge, 41, 0, 240, 106, 0, 0, 240, 87);
g.drawImage(ridge, 41, 106, 240, 96, 0, 87, 240, 36);
function edge(x, y, w, h) {
  g.beginPath();
  g.moveTo(x, y);
  for (let i = 0; i < w; i++)
    g.lineTo(
      x + i,
      y + h * (1 - i / w) ** 0.6 + Math.sign(h) * Math.floor(rand() * 7),
    );
  g.lineTo(x + w, y);
  g.clip();
}
g.fillStyle = "#aa446431";
g.fillRect(0, 0, 240, 123);
for (let i = 0; i < 2; i++) {
  g.save();
  if (i) {
    g.translate(240, 0);
    g.scale(-1, 1);
  }
  g.drawImage(trees, -24, 6, 150, 114);
  g.drawImage(branch, -90, -14, 126, 122);
  g.drawImage(rock, -52, -10, 145, 118);
  g.drawImage(trees, -22, 9, 170, 112);
  g.save();
  edge(0, 109, 81, -29);
  g.drawImage(leaves, 0, 153, 137, 78, -22, 75, 112, 39);
  g.restore();
  g.restore();
}
g.fillStyle = "#332438";
g.fillRect(0, 108, 240, 192);
for (let y = 108; y < 300; y++) {
  const a = (y - 108) / 192;
  g.fillStyle = [
    "#794251",
    "#684052",
    "#5f3e50",
    "#563a50",
    "#50364b",
    "#49334a",
    "#402f48",
    "#372a41",
    "#2a2339",
  ][Math.floor(8.95 * a)];
  g.fillRect(0, y, 240, 1);
  g.globalAlpha = 0.24 - 0.17 * a;
  g.drawImage(
    g.canvas,
    0,
    107 - Math.floor(a * 106),
    240,
    1,
    Math.floor((rand() - 0.5) * 8),
    y,
    240,
    1,
  );
  g.globalAlpha = 1;
  for (let j = 0; j < 3; j++) {
    const x = Math.floor(rand() * 245 - 8),
      w = 2 + Math.floor(rand() ** 2 * 16);
    g.fillStyle = rand() > 0.53 ? "#ffc7961c" : "#170f2e33";
    g.fillRect(x, y, w, 1);
  }
  const width = Math.round((4 + rand() * 32) * (1 - a * 0.45));
  g.fillStyle = "rgba(255,169,106," + (0.16 * (1 - a) + rand() * 0.09) + ")";
  g.fillRect(122 - Math.round(rand() * width), y, width, 1);
}
for (let i = 0; i < 2; i++) {
  g.save();
  if (i) {
    g.translate(240, 0);
    g.scale(-1, 1);
  }
  g.save();
  edge(0, -2, 76, 29);
  g.drawImage(leaves, 0, 0, 137, 75, -14, -13, 102, 55);
  g.restore();
  g.save();
  edge(0, 308, 141, -54 + i * 8);
  g.drawImage(leaves, 0, 159, 220, 81, -26, 240 + i * 6, 175, 79);
  g.restore();
  g.save();
  edge(0, 265, 26, -47);
  g.drawImage(rock, -81, 140, 118, 127);
  g.restore();
  g.save();
  edge(0, 274, 29, -37);
  g.drawImage(leaves, 56, 179, 90, 56, -31, 217, 65, 64);
  g.restore();
  g.restore();
}
writeFileSync("public/art/causeway.png", g.canvas.toBuffer("image/png"));

// Journey atlas. A single continuous track spans approach, combat and exit.
// At the encounter the moon and its reflection share the stage centre.
const road = make(640, 708);
road.drawImage(ridge, 0, 0, 320, 106, 0, 0, 320, 87);
road.drawImage(ridge, 0, 106, 320, 96, 0, 87, 320, 36);
road.fillStyle = "#aa446431";
road.fillRect(0, 0, 320, 123);
for (let y = 108; y < 300; y++) {
  const a = (y - 108) / 192;
  road.fillStyle = [
    "#794251",
    "#684052",
    "#5f3e50",
    "#563a50",
    "#50364b",
    "#49334a",
    "#402f48",
    "#372a41",
    "#2a2339",
  ][Math.floor(8.95 * a)];
  road.fillRect(0, y, 320, 1);
  road.globalAlpha = 0.26 - 0.17 * a;
  road.drawImage(
    road.canvas,
    0,
    107 - Math.floor(a * 106),
    320,
    1,
    Math.floor((rand() - 0.5) * 8),
    y,
    320,
    1,
  );
  road.globalAlpha = 1;
  const w = Math.round((4 + rand() * 32) * (1 - a * 0.45));
  road.fillStyle = "rgba(255,169,106," + (0.16 * (1 - a) + rand() * 0.09) + ")";
  road.fillRect(163 - Math.round(rand() * w), y, w, 1);
}
road.save();
road.beginPath();
road.rect(0, 300, 640, 108);
road.clip();
for (const [x, h] of [
  [-28, 111],
  [64, 107],
  [163, 80],
  [257, 114],
  [350, 119],
]) {
  road.drawImage(trees, x, 412 - h, 150, h);
}
for (const [x, w, h] of [
  [2, 121, 129],
  [98, 46, 53],
  [270, 95, 105],
  [364, 94, 121],
]) {
  road.drawImage(branch, x, 411 - h, w, h);
}
road.restore();
// Ground detail passes beneath planted feet. Near leaves frame the road.
road.save();
road.translate(0, 408);
road.beginPath();
road.rect(0, 0, 640, 300);
road.clip();
for (let y = 108; y < 300; y++) {
  for (let j = 0; j < 9; j++) {
    const x = Math.floor(rand() * 640);
    road.fillStyle = rand() > 0.53 ? "#ffc79621" : "#170f2e40";
    road.fillRect(x, y, 2 + Math.floor(rand() ** 2 * 16), 1);
  }
}
function fringe(x, y, w, edgeY) {
  road.save();
  road.beginPath();
  road.moveTo(x, edgeY);
  for (let i = 0; i < w; i++) {
    const falloff = Math.sin((Math.PI * i) / w) ** 1.6;
    road.lineTo(
      x + i,
      edgeY + Math.round((y - edgeY) * falloff * (0.72 + 0.28 * rand())),
    );
  }
  road.lineTo(x + w, edgeY);
  road.clip();
}
for (const [x, y, w] of [
  [-60, 244, 183],
  [98, 275, 166],
  [223, 260, 109],
  [362, 277, 148],
  [451, 246, 149],
  [584, 269, 128],
]) {
  fringe(x, Math.max(y, 262), w, 300);
  road.drawImage(leaves, 0, 159, 220, 81, x, y, w, 76);
  road.restore();
}
for (const [x, y] of [
  [-12, -41],
  [100, -57],
  [208, -53],
  [398, -47],
  [544, -40],
]) {
  fringe(x, y + 72, 137, 0);
  road.drawImage(leaves, 0, 0, 137, 75, x, y, 137, 75);
  road.restore();
}
road.restore();
writeFileSync("public/art/journey.png", road.canvas.toBuffer("image/png"));
