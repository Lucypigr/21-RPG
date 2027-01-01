// Hypnobius, Dark Ages UI v1.0. Keep the tilesheet outside the checkout.
// Only game-specific surfaces are baked into the runtime stylesheet.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { homedir } from "node:os";
import { createHash } from "node:crypto";
import { createCanvas, loadImage } from "@napi-rs/canvas";
const input =
  process.env.DARK_AGES_PNG ||
  homedir() + "/.local/share/fatecards/32x32-Tilesheet.png";
const target = "src/dark-ages.local.css";
const sha = (b) => createHash("sha256").update(b).digest("hex");
const manifest = "assets/DARK-AGES.sha256";
if (!process.env.DARK_AGES_PNG && !existsSync(input)) {
  if (
    existsSync(target) &&
    existsSync(manifest) &&
    sha(readFileSync(target)) === readFileSync(manifest, "utf8").split(" ")[0]
  )
    process.exit(0);
}
const bytes =
  process.env.DARK_AGES_PNG || existsSync(input)
    ? readFileSync(input)
    : execFileSync("python3", ["tools/fetch-dark-ages.py"], { timeout: 80000 });
if (
  sha(bytes) !==
  "dfa3c1127feb17e7625c3a5826bf12ec75f9525c5da0d0ba7c22997b70435850"
)
  throw Error("Unreviewed tilesheet");
const source = await loadImage(bytes);
const assets = [];
function skin(name, x, y, w, h, shade = 0) {
  const tile = createCanvas(w, h),
    ctx = tile.getContext("2d");
  ctx.drawImage(source, x, y, w, h, 0, 0, w, h);
  // Retain pixel edges while grading the metal for the sunset environment.
  const data = ctx.getImageData(0, 0, w, h),
    p = data.data;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const n = 4 * (j * w + i);
      if (!p[n + 3]) continue;
      const factor = 1 + shade * (0.3 - j / h);
      p[n] = p[n] * factor + 2;
      p[n + 1] *= factor;
      p[n + 2] *= factor;
    }
  ctx.putImageData(data, 0, 0);
  assets.push([name, tile.toBuffer("image/png")]);
}
skin("court", 0, 0, 96, 96, 0.16);
skin("vellum", 96, 0, 96, 96, 0.09);
skin("inset", 210, 18, 60, 60, 0.16);
skin("bronze", 0, 104, 64, 19, 0.25);
skin("blue", 128, 104, 64, 19, 0.27);
skin("clasp", 147, 96, 26, 9, 0.08);
skin("slot", 194, 101, 28, 27, 0.13);
skin("focus", 256, 101, 32, 27, 0.15);
skin("divider", 292, 262, 88, 16, 0.09);
skin("flourish", 323, 192, 58, 21, 0.11);
skin("gauge", 102, 141, 84, 7, 0.2);
const css =
  ":root{" +
  assets
    .map(
      ([k, b]) =>
        "--da-" +
        k +
        ':url("data:image/png;base64,' +
        b.toString("base64") +
        '");',
    )
    .join("") +
  "}\n";
const checks =
  [sha(css) + "  runtime", ...assets.map(([k, b]) => sha(b) + "  " + k)].join(
    "\n",
  ) + "\n";
if (process.argv.includes("--review")) writeFileSync(manifest, checks);
if (readFileSync(manifest, "utf8") !== checks)
  throw Error("Unexpected game surfaces");
writeFileSync(target, css);
