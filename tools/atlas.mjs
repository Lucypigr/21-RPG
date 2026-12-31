// Pixel atlas baker. Coordinates refer to the trimmed 148px working images.
// Each row has a different articulation mask and pivot. Foot registration (48,84).
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { writeFileSync } from "node:fs";
const sheet = createCanvas(96 * 20, 96 * 10),
  out = sheet.getContext("2d");
const joints = [
  // right blade, staff, bow, shield, scepter
  [
    83,
    96,
    -39,
    53,
    [64, 94, 78, 76, 144, 21, 148, 28, 148, 115, 100, 115, 94, 102, 69, 111],
  ],
  [99, 94, -26, 40, [77, 120, 97, 76, 120, 36, 148, 30, 148, 148, 84, 148]],
  [
    107,
    91,
    -10,
    11,
    [95, 84, 107, 66, 116, 13, 148, 7, 148, 140, 108, 132, 102, 103, 96, 101],
  ],
  [94, 91, 15, -20, [87, 62, 122, 45, 148, 50, 148, 148, 89, 148, 75, 120]],
  [104, 91, -19, 31, [92, 79, 102, 53, 88, 0, 148, 0, 148, 148, 98, 148]],
  // wolf jaw, imp wings, crossbow, axe, stag head
  [48, 90, 20, -15, [0, 89, 22, 81, 55, 91, 37, 121, 0, 120]],
  [77, 68, -23, 25, [64, 62, 80, 0, 148, 0, 148, 110, 128, 90, 97, 81]],
  [69, 91, 10, -15, [0, 72, 44, 64, 58, 79, 92, 86, 75, 96, 0, 99]],
  [53, 94, 44, -45, [0, 36, 29, 60, 38, 82, 76, 93, 70, 109, 0, 119]],
  [59, 72, 16, -22, [0, 0, 103, 0, 77, 48, 63, 69, 44, 81, 0, 82]],
];
const poses = [
  // breath, stride, windup, release, stagger, collapse
  [0, 0, 0],
  [1, -2, 0],
  [0, -4, 0],
  [-1, -2, 0],
  [0, -3, 9],
  [2, -6, 0],
  [0, -2, -9],
  [-2, 0, 0],
  [-3, 1, 0],
  [-7, 4, 0],
  [-10, 7, 0],
  [9, -2, 0],
  [12, 2, 0],
  [6, 1, 0],
  [-9, -3, 0],
  [-6, 0, 0],
  [-2, 1, 0],
  [-4, 10, 0],
  [-8, 23, 0],
  [-12, 39, 0],
];
for (let k = 0; k < 10; k++) {
  const img = await loadImage("public/" + k + ".png");
  const [px, py, prep, fire, poly] = joints[k],
    d = k < 5 ? 1 : -1;
  const parts = [0, 1, 2, 3, 4].map((i) => {
    const ctx = createCanvas(148, 148).getContext("2d");
    ctx.drawImage(img, 0, 0);
    ctx.globalCompositeOperation =
      i === 4 ? "destination-in" : "destination-out";
    ctx.beginPath();
    for (let j = 0; j < poly.length; j += 2) ctx.lineTo(poly[j], poly[j + 1]);
    ctx.closePath();
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    const cut = [53, 62, 64, 66, 62, 81, 68, 71, 61, 69][k];
    if (i === 0) ctx.clearRect(0, cut, 148, 148);
    if (i === 1) {
      ctx.clearRect(0, 0, 148, cut - 5);
      ctx.clearRect(0, 119, 148, 29);
    }
    if (i === 2 || i === 3) {
      ctx.clearRect(0, 0, 148, 115);
      ctx.clearRect(i === 2 ? 74 : 0, 115, 74, 33);
    }
    return ctx.canvas;
  });
  for (const [f, [x, y, stride]] of poses.entries()) {
    const ctx = createCanvas(288, 288).getContext("2d");
    ctx.translate(70, 104);
    const turn = [
      0,
      1,
      3,
      1,
      3,
      5,
      -4,
      -2,
      0.4 * prep,
      0.75 * prep,
      prep,
      0.4 * fire,
      fire,
      0.5 * fire,
      -10,
      -6,
      0,
      10,
      26,
      50,
    ][f];
    const lift = k === 6 ? y * 2 : y,
      dx = x * d;
    function bone(i, X, Y, rot, ox, oy) {
      ctx.save();
      ctx.translate(X + ox, Y + oy);
      ctx.rotate((rot * Math.PI) / 180);
      ctx.drawImage(parts[i], -X, -Y);
      ctx.restore();
    }
    if (f >= 17) {
      ctx.translate(74, 135);
      ctx.rotate(-d * (f - 16) * 0.34);
      ctx.translate(-74, -135);
    }
    // Joint seams use an opaque dark underlayer, never interpolated on screen.
    ctx.fillStyle = "#21152b";
    ctx.beginPath();
    ctx.ellipse(74 + dx * 0.6, 85 + lift * 0.6, 20, 35, 0, 0, 7);
    ctx.fill();
    for (let leg = 0; leg < 2; leg++) {
      const side = leg ? 1 : -1;
      bone(
        2 + leg,
        74 + side * 18,
        115,
        side * stride,
        dx * 0.22 + stride * side * 0.55,
        Math.min(0, side * stride * 0.6),
      );
    }
    bone(1, 74, 112, x * 0.4 * d, dx * 0.65, lift * 0.52);
    bone(0, 74, 67, x * 0.52 * d, dx, lift);
    if ([1, 2, 4, 7, 8].includes(k)) {
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(76 + dx, 90 + lift);
      ctx.lineTo(px + dx + (f === 12 || f === 11 ? d * 6 : 0), py + lift * 0.8);
      ctx.lineWidth = 14;
      ctx.strokeStyle = "#19132a";
      ctx.stroke();
      ctx.lineWidth = 8;
      ctx.strokeStyle = [
        "",
        "#945489",
        "#237576",
        "",
        "#fff2ce",
        "",
        "",
        "#b79668",
        "#994135",
      ][k];
      ctx.stroke();
    }
    bone(4, px, py, turn, dx + (f === 12 || f === 11 ? d * 6 : 0), lift * 0.8);
    const tile = createCanvas(96, 96).getContext("2d");
    tile.imageSmoothingQuality = "high";
    tile.drawImage(ctx.canvas, 0, 0, 96, 96);
    const im = tile.getImageData(0, 0, 96, 96),
      a = im.data;
    for (let i = 0; i < a.length; i += 4) {
      if (a[i + 3] < 116) {
        a[i + 3] = 0;
        continue;
      }
      const low = a[i + 3] < 211;
      a[i + 3] = 255;
      for (let c = 0; c < 3; c++) {
        let v = low ? [25, 17, 40][c] : a[i + c];
        // Warm upper edges and violet reflected light tie all ten rows to the courtyard.
        const top = !a[i - 384 + 3] && !low;
        if (top) v = v * 0.77 + [62, 42, 29][c];
        else if (v < 100) v = v * 0.91 + [6, 4, 14][c];
        if (f === 14) v = v * 0.46 + [139, 88, 75][c];
        a[i + c] = Math.round(v / 17) * 17;
      }
    }
    out.putImageData(im, f * 96, k * 96);
  }
}
writeFileSync("public/art/actors.png", sheet.toBuffer("image/png"));
