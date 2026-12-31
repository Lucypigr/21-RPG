import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { createHash } from "node:crypto";
// Only the reviewed files may ship. A new asset needs its own credit and an explicit manifest update.
const allowed = readFileSync("assets/PUBLISHED.sha256", "utf8")
  .trim()
  .split("\n")
  .map((l) => l.split(/ +/));
for (const [sum, path] of allowed)
  assert.equal(
    createHash("sha256")
      .update(readFileSync("dist/" + path))
      .digest("hex"),
    sum,
    path,
  );
const files = readdirSync("dist", { recursive: true });
const images = files.filter((f) =>
  /\.(?:png|webp|svg|avif|jpg|jpeg|gif)$/i.test(f),
);
assert.deepEqual(images.sort(), allowed.map((x) => x[1]).sort());
// Phaser embeds its default textures and blend-mode probe. Require exact upstream bytes.
const engine = readFileSync("node_modules/phaser/dist/phaser.js", "utf8");
for (const path of files.filter((f) => /\.(js|css|html)$/.test(f))) {
  const text = readFileSync("dist/" + path, "utf8");
  for (const [image] of text.matchAll(
    /data:image\/(?:png|webp);base64,[A-Za-z0-9+/=]+/gi,
  ))
    assert(engine.includes(image), "unexpected embedded bitmap in " + path);
  assert.doesNotMatch(
    text,
    /\b(?:cast|actors|forest|dusk|court|effects)\.(png|webp)|\.\/[0-9]\.png/i,
    path,
  );
}
const guild = await loadImage("dist/art/guild.png"),
  sheet = await loadImage("dist/art/company.png"),
  c = createCanvas(144, 128).getContext("2d");
assert.equal(sheet.width, 2880);
assert.equal(sheet.height, 2560);
for (let k = 0; k < 25; k++) {
  const counts = [];
  for (let m = 0; m < 5; m++) {
    const distinct = new Set();
    for (let i = 0; i < 8; i++) {
      const cols = k < 10 ? 20 : 25,
        n = (k < 10 ? k : k - 10) * 40 + m * 8 + i;
      c.clearRect(0, 0, 144, 128);
      c.drawImage(
        k < 10 ? sheet : guild,
        (n % cols) * 144,
        Math.floor(n / cols) * 128,
        144,
        128,
        0,
        0,
        144,
        128,
      );
      const d = c.getImageData(0, 0, 144, 128).data;
      let a = 0;
      for (let j = 0; j < 144 * 128; j++)
        if (d[j * 4 + 3]) {
          a++;
          assert(
            j % 144 !== 0 && j % 144 !== 143 && j >= 144 && j < 144 * 127,
            "edge contact at " + [k, m, i],
          );
        }
      assert(a > 12, "empty " + n);
      distinct.add(createHash("sha256").update(d).digest("hex"));
    }
    counts.push(distinct.size);
  }
  console.log(k, counts);
  assert(
    counts.every((x) => x > 1),
    "static " + k,
  );
}
console.log(
  images.length,
  "reviewed PNGs, 1000 nonempty frames, 125 animated sequences",
);
// Catch a shifted party row or missing phases before the first tap on a phone.
for (const [name, w, h, rows] of [
  ["party", 72, 64, Array.from({ length: 25 }, (_, i) => i)],
  ["impacts", 64, 64, Array.from({ length: 26 }, (_, i) => i)],
  ["bolts", 64, 32, [1, 2, 4, 6, 7, 9]],
]) {
  const im = await loadImage("dist/art/" + name + ".png");
  assert.equal(im.width, w * 8);
  assert.equal(im.height, h * (rows.at(-1) + 1));
  const g = createCanvas(w, h).getContext("2d");
  for (const row of rows) {
    const poses = new Set();
    for (let i = 0; i < 8; i++) {
      g.clearRect(0, 0, w, h);
      g.drawImage(im, i * w, row * h, w, h, 0, 0, w, h);
      const data = g.getImageData(0, 0, w, h).data;
      assert(
        data.some((v, j) => j % 4 === 3 && v),
        name + " empty " + row + " frame " + i,
      );
      poses.add(createHash("sha256").update(data).digest("hex"));
    }
    assert(poses.size > 1, name + " static " + row);
  }
  console.log(name, rows.length, "animated rows");
}
