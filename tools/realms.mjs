// Build in-game animation banks directly from the reviewed CC0 source folders.
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { readdirSync, writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const root = process.env.FATE_ART;
if (!root) throw Error("Set FATE_ART to the extracted source collection");
const G = "Legacy Collection/Assets/Gothicvania/";
const ctx = (w, h) => {
  const c = createCanvas(w, h).getContext("2d");
  c.imageSmoothingEnabled = false;
  return c;
};
const save = (g, f) =>
  writeFileSync("public/art/" + f + ".png", g.canvas.toBuffer("image/png"));
const files = new Map();
async function get(path) {
  const data = readFileSync(root + "/" + path);
  files.set(path, createHash("sha256").update(data).digest("hex"));
  return loadImage(data);
}
const rows = [
  ["@Skeleton", "Idle", "Walk", "Attack"],
  ["@Rat", "idle", "run", "attack_bite"],
  ["Ghost-Files", "Idle", "Chase", "Shriek"],
  ["WereWolf", "Idle", "run", "jump"],
  ["@Mushroom", "Idle", "Run", "Attack"],
  ["@Slime", "idle", "walk", "attack"],
  ["Fire-Skull-Files", "Fire", "Fire", "NoFire"],
  ["Hell-Hound-Files", "Idle", "Run", "Jump"],
  ["@Flying eye", "Flight", "Flight", "Attack"],
  ["crow", "idle", "fly", "front"],
  ["Nightmare-Files", "Idle", "Run", "Run"],
  ["enemy-ghost", "no-particles", "Particles", "Particles"],
  ["Ogre", "Idle", "walk", "Attack"],
  ["@Mimic", "idle_transformed", "walk", "attack_1"],
  ["mutant-toad", "idle", "jump", "attack"],
  ["meerman", "", "", ""],
  ["Hell-Beast-Files", "Idle", "Idle", "Breath"],
  ["@wizard", "Idle", "Run", "Attack2"],
  ["flying-eye-demon", "", "", ""],
  ["Terrible Knight", "Idle", "Run", "SwordSlash"],
  ["Grotto-escape-2-boss-dragon", "idle", "idle", "breath"],
  ["demon-Files", "Idle", "Idle", "DemonAttackBreath"],
  ["death", "walk", "No-lamp-walk", "rise"],
];
async function sequence(name, action) {
  if (name.startsWith("@")) {
    const folder =
      name === "@wizard"
        ? "evil-wizard-2/EVil Wizard 2/Sprites"
        : (["@Slime", "@Mimic", "@Rat"].includes(name)
            ? "monsters-creatures-fantasy-2/Monsters Creatures Fantasy 2/"
            : "monsters-creatures-fantasy/Monsters_Creatures_Fantasy/") +
          name.slice(1);
    const im = await get(folder + "/" + action + ".png");
    const n = im.height;
    return Array.from({ length: im.width / n }, (_, i) => {
      const c = ctx(n, n);
      c.drawImage(im, -n * i, 0);
      return c.canvas;
    });
  }
  const folder =
    G +
    "Characters/" +
    name +
    "/" +
    (name === "Hell-Beast-Files"
      ? action + "/Sprites/"
      : (name.startsWith("Grotto") ? "sprites/" : "Sprites/") +
        (action ? action + "/" : ""));
  return Promise.all(
    readdirSync(root + "/" + folder)
      .filter((f) => f.endsWith(".png") && !f.startsWith("."))
      .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
      .map((f) => get(folder + f)),
  );
}
const bank = ctx(24 * 96, rows.length * 80);
for (const [i, [name, ...actions]] of rows.entries()) {
  const clips = await Promise.all(actions.map((a) => sequence(name, a)));
  const box = (im) => {
    const g = ctx(im.width, im.height);
    g.drawImage(im, 0, 0);
    const data = g.getImageData(0, 0, im.width, im.height).data;
    let x = im.width,
      y = im.height,
      r = 0,
      b = 0;
    for (let j = 3; j < data.length; j += 4)
      if (data[j] > 50) {
        const u = (j >> 2) % im.width,
          v = Math.floor((j >> 2) / im.width);
        x = Math.min(x, u);
        y = Math.min(y, v);
        r = Math.max(r, u);
        b = Math.max(b, v);
      }
    return [x, y, r, b];
  };
  const [l, t, r, b] = box(clips[0][0]),
    size = [
      40, 25, 36, 42, 34, 28, 32, 35, 31, 29, 40, 36, 52, 41, 36, 44, 45, 48,
      40, 52, 54, 55, 56,
    ][i];
  const ratio = Math.min(size / (b - t + 1), 65 / (r - l + 1));
  for (const [j, frames] of clips.entries())
    for (let k = 0; k < 8; k++) {
      const f = frames[Math.round(((frames.length - 1) * k) / 7)],
        [left, top, right, bottom] = box(f);
      const w = right - left + 1,
        h = bottom - top + 1;
      if (w <= 0 || h <= 0) throw Error(name);
      const attack = j === 2 ? Math.sin((Math.PI * k) / 7) : 0;
      const scale =
        Math.min(94 / w, 70 / h, ratio) *
        (1 + attack * (frames.length < 4 ? 0.1 : 0));
      const W = Math.round(w * scale),
        H = Math.round(h * scale);
      const flip = [0, 1, 3, 4, 5, 8, 11, 13, 14, 17, 18, 19, 22].includes(i);
      bank.save();
      bank.translate((j * 8 + k) * 96 + 48, 80 * i + 72);
      if (flip) bank.scale(-1, 1);
      bank.drawImage(
        f,
        left,
        top,
        w,
        h,
        -Math.floor(W / 2),
        -H -
          Math.round(
            [2, 6, 8, 9, 11, 18].includes(i) ? 4 + 3 * Math.sin(k * 0.79) : 0,
          ),
        W,
        H,
      );
      bank.restore();
    }
}
save(bank, "adversaries");
// Each diorama provides distant scenery, a moving skyline and a causeway.
let state = 381;
const rand = (n) =>
  Math.floor(((state = Math.imul(state, 16807) >>> 0) / 4294967296) * n);
const bg = (f) => get(G + "Environments/" + f + ".png");
const tile = (g, im, y, w, h, offset = 0) => {
  for (let x = offset; x < 640; x += w) g.drawImage(im, x, y, w, h);
};
for (let i = 1; i < 5; i++) {
  const g = ctx(640, 708);
  const [base, edge, lit, spark] = [
    [],
    ["#17222c", "#101824", "#465262", "#e6da91"],
    ["#354b69", "#243655", "#9dbbd1", "#e1ffff"],
    ["#381f30", "#1f1226", "#774030", "#ff9431"],
    ["#251735", "#140e23", "#552c62", "#ed70ac"],
  ][i];
  const rect = (x, y, w, h, c) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  };
  rect(0, 0, 640, 300, base);
  if (i === 1)
    tile(
      g,
      await bg(
        "Old-dark-Castle-tileset-Files/PNG/old-dark-castle-interior-background",
      ),
      -24,
      480,
      152,
      -41,
    );
  if (i === 2) {
    for (const p of ["back", "middle", "near"]) {
      const f = await bg("Rocky Pass Files/PNG/" + p);
      tile(g, f, p === "near" ? 278 : -17, 316, 130, -20);
    }
    const a = g.getImageData(0, 0, 640, 450),
      d = a.data;
    for (let j = 0; j < d.length; j += 4) {
      const l = 0.35 * d[j] + 0.5 * d[j + 1] + 0.15 * d[j + 2];
      d[j] = l * 0.82;
      d[j + 1] = l * 1.12 + 14;
      d[j + 2] = l * 1.25 + 40;
    }
    g.putImageData(a, 0, 0);
  }
  if (i === 3) {
    tile(g, await bg("lava-background/PNG/background"), -10, 315, 160, -72);
    tile(g, await bg("lava-background/PNG/middle-rocks"), 324, 209, 91, -5);
  }
  if (i === 4) {
    tile(
      g,
      await bg("Living-Tissue-Platform-Files/PNG/layers/bakground"),
      -22,
      155,
      155,
      -37,
    );
    const x = 143,
      y = 55;
    for (let a = 0; a < 360; a += 2) {
      const r = (a * Math.PI) / 180;
      rect(
        x + Math.round(43 * Math.cos(r)),
        y + Math.round(43 * Math.sin(r)),
        1,
        a % 12 === 0 ? 4 : 1,
        spark,
      );
    }
    for (let j = -22; j <= 22; j++) {
      const r = Math.round(Math.sqrt(22 * 22 - j * j));
      rect(x - r - 1, y + j, 2 * r + 2, 1, j > 2 ? "#db4586" : "#f99fb8");
      rect(x - r, y + j, 2 * r, 1, "#0b0715");
    }
  }
  const horizon = 100;
  rect(0, horizon, 640, 300 - horizon, base);
  for (let y = horizon; y < 300; ) {
    const h = 5 + Math.floor((y - horizon) / 13);
    for (let x = -rand(h * 3); x < 640; ) {
      const w = h * 2 + rand(h * 3);
      rect(x, y, w, 1, i === 3 && rand(6) === 0 ? spark : edge);
      rect(x, y, 1, h, edge);
      rect(x + 1, y + 1, rand(w), 1, lit + "75");
      for (let j = 0; j < 4; j++)
        rect(
          x + rand(w),
          y + rand(h),
          1 + rand(5),
          1,
          rand(2) ? lit + "55" : edge + "90",
        );
      x += w;
    }
    y += h;
  }
  // Low broken reflections picked from the actual backdrop.
  for (let y = 0; y < 91; y++) {
    g.globalAlpha = 0.26 * (1 - y / 100);
    g.drawImage(g.canvas, rand(6), 99 - y, 634, 1, rand(6), 100 + y, 634, 1);
  }
  g.globalAlpha = 1;
  if (i === 1 || i === 4) {
    for (let x = 0; x < 640; x += i === 1 ? 64 : 110) {
      for (let y = 316; y < 404; y += 9) {
        rect(x, y, 9, 8, edge);
        rect(x, y, 2, 8, lit);
      }
      rect(x - 4, 314, 17, 4, lit);
      rect(x - 3, 400, 15, 5, edge);
      rect(x + 1, 369, 7, 6, "#100d1f");
      rect(x + 3, 360, 3, 10, spark);
      rect(x + 2, 364, 5, 4, "#fffdd3");
    }
  }
  for (let j = 0; j < 1100; j++)
    rect(
      rand(640),
      510 + rand(192),
      rand(3) + 1,
      1,
      rand(2) ? lit + "60" : edge + "70",
    );
  for (let j = 0; j < 210; j++)
    rect(
      rand(640),
      411 + rand(288),
      i === 2 ? 2 : 1,
      rand(3) + 1,
      spark + "8a",
    );
  for (let j = 0; j < 120; j++) {
    let x = rand(640),
      h = 4 + rand(36);
    for (let y = 0; y < h; y++)
      rect(
        x - Math.floor(y / 4),
        708 - h + y,
        1 + Math.floor(y / 2),
        1,
        y < 2 ? spark : edge,
      );
  }
  save(g, "land" + i);
  const still = ctx(240, 300);
  for (const [x, y, h] of [
    [41, 0, 300],
    [83, 300, 108],
    [230, 408, 300],
  ])
    still.drawImage(g.canvas, x, y, 240, h, 0, 0, 240, h);
  save(still, "view" + i);
}
writeFileSync(
  "assets/REALMS.sha256",
  Array.from(files, ([k, v]) => v + "  " + k)
    .sort()
    .join("\n") + "\n",
);
// 15 hand-specified 16-pixel heraldic motifs. Shadows and bevels follow the silhouettes.
const glyphs = [
  "1001001/1101011/1111111/1011101/0111110/0111110",
  "1111111/0110110/0111010/0011100/0001000/0001000/0011100",
  "0001000/0011100/0111110/0101010/0101010/0111110/0011100/0001000",
  "0001000/1001001/0101010/0111110/0011100/0101010/1001001",
  "0011100/0001000/0011100/0111110/1100011/1011101/0111110",
  "1110111/1011101/1111111/1011101/1111111/1011101/1110111",
  "0001000/0011100/0101110/0111110/0111110/1111111/0001000",
  "0000011/0000111/0011110/0111100/1110000/0110010/0011100",
  "0100010/1110111/0100010/0011100/0001000/0001000/0011100",
  "0001000/1111111/0101010/1011101/1111111/0001000/0011100",
  "1100000/1100011/0111111/0011100/0110110/1110011/1100011",
  "0001100/0011110/0110110/0111100/0011000/0110000/1100000",
  "0011100/0111110/1101011/0111110/0011100/0001000/0001000/0011100",
  "0000001/0001111/0111011/0110111/1101110/1011100/1100000",
  "0001000/0001000/0011100/1111111/0011100/0001000/0001000",
];
const icons = ctx(24 * 15, 24);
glyphs.forEach((spec, i) => {
  const color = [
    "#ffcc63",
    "#fd8250",
    "#ec727b",
    "#a497ef",
    "#70cefe",
    "#c1c4db",
    "#f3b765",
    "#85e6a9",
    "#b897fc",
    "#efe3ba",
    "#87c7ea",
    "#66c4af",
    "#cc78de",
    "#87c675",
    "#fecc77",
  ][i];
  const m = spec.split("/");
  for (let pass = 0; pass < 2; pass++)
    m.forEach((row, y) =>
      [...row].forEach((p, x) => {
        if (p === "0") return;
        const a = i * 24 + 5 + x * 2,
          b = 4 + y * 2;
        if (!pass) {
          icons.fillStyle = "#0c1015";
          icons.fillRect(a - 1, b - 1, 4, 5);
          return;
        }
        icons.fillStyle = color;
        icons.fillRect(a, b, 2, 2);
        icons.fillStyle = "#fff2c8";
        if (m[y - 1]?.[x] !== "1") icons.fillRect(a, b, 2, 1);
        icons.fillStyle = "#39172a88";
        if (m[y + 1]?.[x] !== "1") icons.fillRect(a, b + 1, 2, 1);
      }),
    );
});
save(icons, "relics");
