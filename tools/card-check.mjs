import { chromium } from "playwright";
import { readFileSync, readdirSync, mkdirSync } from "node:fs";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const file = readdirSync("dist/assets").find((x) => x.endsWith(".js"));
const hash = readFileSync("assets/SUMMON.sha256", "utf8").split(" ")[0];
const source = [
  ...readFileSync("dist/assets/" + file, "utf8").matchAll(
    /data:image\/png;base64,([A-Za-z0-9+/=]+)/g,
  ),
].find(
  (m) =>
    createHash("sha256").update(Buffer.from(m[1], "base64")).digest("hex") ===
    hash,
);
const deck = await loadImage(Buffer.from(source[1], "base64"));
const ctx = createCanvas(160, 240).getContext("2d");
function expected(id) {
  ctx.drawImage(
    deck,
    (id % 13) * 160,
    Math.floor(id / 13) * 240,
    160,
    240,
    0,
    0,
    160,
    240,
  );
  return createHash("sha256")
    .update(ctx.getImageData(0, 0, 160, 240).data)
    .digest("hex");
}
const b = await chromium.launch();
try {
  const p = await b.newPage({
    viewport: { width: 320, height: 568 },
    hasTouch: true,
    isMobile: true,
  });
  const key = "fatecards-act1-v1";
  const tap = (a) =>
    p
      .locator('[data-act="' + a + '"]')
      .first()
      .tap();
  await p.goto((process.argv[2] || "http://127.0.0.1:4173/") + "?seed=2");
  await tap("new");
  await tap("start:0");
  await tap("wager");
  await tap("deal");
  await p.locator(".drawdock").waitFor();
  const original = await p.evaluate(
    (k) => JSON.parse(localStorage.getItem(k)),
    key,
  );
  assert.equal(original.phase, "hand");
  const seen = new Set();
  mkdirSync("evidence/cards67", { recursive: true });
  // Synthetic mid-hand snapshots for image coverage, separate from actual gameplay.
  for (const ids of [
    [0, 13, 26, 39, 1, 14, 27, 40, 2, 15],
    ...Array.from({ length: 26 }, (_, i) => [i, i + 26]),
  ]) {
    const s = {
      ...original,
      trace: undefined, // Legacy render fixture includes hands already above 21.
      hand: ids,
      deck: [...original.deck, ...original.hand].filter(
        (v) => !ids.includes(v),
      ),
    };
    await p.evaluate(
      ([k, s]) => localStorage.setItem(k, JSON.stringify(s)),
      [key, s],
    );
    await p.reload();
    await tap("playMenu");
    await tap("continue");
    await p.waitForFunction(
      () =>
        document
          .querySelector(".talon canvas")
          ?.getContext("2d")
          .getImageData(80, 120, 1, 1).data[3],
    );
    const rows = await p.locator(".spread canvas").evaluateAll((els) =>
      Promise.all(
        els.map(async (c) => {
          const r = c.getBoundingClientRect();
          const pixels = c.getContext("2d").getImageData(0, 0, 160, 240).data;
          return [
            +c.dataset.card,
            Array.from(
              new Uint8Array(await crypto.subtle.digest("SHA-256", pixels)),
              (v) => v.toString(16).padStart(2, "0"),
            ).join(""),
            r.x,
            r.right,
            r.width / r.height,
          ];
        }),
      ),
    );
    assert.deepEqual(
      rows.map((r) => r[0]),
      [...ids, 52],
    );
    for (const [id, digest, x, right, ratio] of rows) {
      assert.equal(digest, expected(id));
      assert(x >= 0 && right <= 320 && Math.abs(ratio - 2 / 3) < 0.01);
      seen.add(id);
    }
    if (ids.length > 2 || ids[0] === 11)
      await p.screenshot({ path: "evidence/cards67/" + ids[0] + ".png" });
  }
  assert.equal(seen.size, 53);
  console.log("53/53 exact RGBA crops and aspect ratios, 320x568");
} finally {
  await b.close();
}
