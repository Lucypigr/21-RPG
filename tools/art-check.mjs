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
const expectedUI = new Set(
  readFileSync("assets/DARK-AGES.sha256", "utf8")
    .trim()
    .split("\n")
    .slice(1)
    .map((line) => line.split(" ")[0]),
);
const summon = new Set();
for (const line of readFileSync("assets/SUMMON.sha256", "utf8")
  .trim()
  .split("\n"))
  summon.add(line.split(" ")[0]);
const seenUI = new Set();
for (const path of files.filter((f) => /\.(js|css|html)$/.test(f))) {
  const text = readFileSync("dist/" + path, "utf8");
  for (const [image] of text.matchAll(
    /data:image\/(?:png|webp);base64,[A-Za-z0-9+/=]+/gi,
  )) {
    const hash = createHash("sha256")
      .update(Buffer.from(image.split(",")[1], "base64"))
      .digest("hex");
    if (path.endsWith(".css") && expectedUI.has(hash)) seenUI.add(hash);
    else if (path.endsWith(".js") && summon.has(hash)) seenUI.add(hash);
    else
      assert(engine.includes(image), "unexpected embedded bitmap in " + path);
  }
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
  ["skills", 192, 160, Array.from({ length: 25 }, (_, i) => i)],
  ["impacts", 64, 64, Array.from({ length: 37 }, (_, i) => i)],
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

// Confirm the shipped runtime atlas really contains the approved poses,
// including the body offsets used to reconstruct the original foot anchor.
const text = readFileSync("src/bounds.ts", "utf8");
const rects = Array.from(text.matchAll(/\[([-\d, ]+)\]/g), (m) =>
  m[1].split(",").map(Number),
);
assert.equal(rects.length, 1200);
const atlas = await loadImage("dist/art/troupe.png"),
  special = await loadImage("dist/art/skills.png");
const orig = createCanvas(192, 160).getContext("2d"),
  actual = createCanvas(192, 160).getContext("2d");
for (const [index, [x, y, w, total, left, top, height]] of rects.entries()) {
  const k = Math.floor(index / 48),
    pose = index % 48,
    skill = pose >= 40;
  const W = skill ? 192 : 144,
    H = skill ? 160 : 128,
    cols = skill ? 8 : k < 10 ? 20 : 25;
  const f = skill ? k * 8 + pose - 40 : (k < 10 ? k : k - 10) * 40 + pose;
  const name = "unit " + k + " pose " + pose;
  assert(
    x >= 0 &&
      y >= 0 &&
      x + w <= atlas.width &&
      y + total <= atlas.height &&
      height <= total,
    name,
  );
  orig.clearRect(0, 0, W, H);
  actual.clearRect(0, 0, W, H);
  orig.drawImage(
    skill ? special : k < 10 ? sheet : guild,
    (f % cols) * W,
    Math.floor(f / cols) * H,
    W,
    H,
    0,
    0,
    W,
    H,
  );
  actual.drawImage(
    atlas,
    x,
    y,
    w,
    height,
    W / 2 + left,
    H - 42 + top,
    w,
    height,
  );
  const from = orig.getImageData(0, 0, W, H).data,
    to = actual.getImageData(0, 0, W, H).data;
  // The renderer's sixth strike slot is the first frame of contact.
  // Ensure solid body ink survives and the translucent wake isn't shown early.
  if (
    [0, 3, 8, 10, 13, 15, 18, 20, 23].includes(k) &&
    (skill || (pose >= 16 && pose < 24))
  ) {
    const phase = pose % 8;
    let solid = 0,
      wake = 0;
    for (let j = 3; j < from.length; j += 4) {
      if (from[j] === 255) solid++;
      if (from[j] === 68) wake++;
    }
    assert(solid > 120, "missing body " + name);
    if (phase < 5) assert(wake < 16, "premature arc " + name);
    if (phase === 5) assert(wake > 64, "missing contact trail " + name);
  }
  for (let i = 3; i < from.length; i += 4) {
    if (
      from[i] === 255 &&
      (to[i] !== 255 ||
        from[i - 3] !== to[i - 3] ||
        from[i - 2] !== to[i - 2] ||
        from[i - 1] !== to[i - 1])
    )
      throw Error("shifted opaque pixel " + name);
    if (from[i] > to[i]) throw Error("missing pixel " + name);
  }
}
console.log("1200 packed poses matched source pixels and foot anchors");

assert.deepEqual(seenUI, new Set([...expectedUI, ...summon]));
console.log(seenUI.size, "verified Dark Ages and summon surfaces");
const bank = await loadImage("dist/art/adversaries.png");
assert.deepEqual([bank.width, bank.height], [96 * 24, 80 * 23]);
const poseCanvas = createCanvas(96, 80).getContext("2d");
for (let i = 0; i < 23 * 24; i++) {
  poseCanvas.clearRect(0, 0, 96, 80);
  poseCanvas.drawImage(bank, -(i % 24) * 96, -Math.floor(i / 24) * 80);
  assert(
    poseCanvas
      .getImageData(0, 0, 96, 80)
      .data.some((v, j) => j % 4 === 3 && v > 80),
    "empty pose " + i,
  );
}
// Mastery skins have six independent animated rows. Verify actual pixels,
// not just file names or a release manifest.
const skins = images.filter((f) => /^art\/forms\/\d+\.png$/.test(f));
const { forms } = await import("../src/core/mastery.ts");
assert.deepEqual(
  skins.sort(),
  forms.map(([id]) => "art/forms/" + id + ".png").sort(),
);
const portraits = new Set();
const cell = createCanvas(192, 160).getContext("2d");
for (const name of skins) {
  const atlas = await loadImage("dist/" + name);
  assert.deepEqual([atlas.width, atlas.height], [1536, 960]);
  for (let row = 0; row < 6; row++) {
    const poses = new Set();
    for (let frame = 0; frame < 8; frame++) {
      cell.clearRect(0, 0, 192, 160);
      cell.drawImage(atlas, -192 * frame, -160 * row);
      const pixels = cell.getImageData(0, 0, 192, 160).data;
      assert(
        pixels.some((v, j) => j % 4 === 3 && v > 50),
        name + " empty " + row + "," + frame,
      );
      const hash = createHash("sha256").update(pixels).digest("hex");
      poses.add(hash);
      if (!row && !frame) portraits.add(hash);
    }
    assert(poses.size > 1, name + " static " + row);
  }
}
assert.equal(portraits.size, skins.length);
console.log(skins.length, "unique forms", skins.length * 48, "poses");
