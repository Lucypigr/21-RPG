import { webkit } from "playwright";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const url = process.argv[2] || "http://127.0.0.1:4173/";
const files = readFileSync("assets/PUBLISHED.sha256", "utf8")
  .trim()
  .split("\n")
  .map((line) => line.split(/ +/)[1]);
const script = readFileSync("dist/index.html", "utf8").match(/src="(.*?)"/)[1];
const b = await webkit.launch();
try {
  const errors = [],
    seen = new Set();
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const blobs = new Set();
  // The battle renderer loads PNGs via fetch, then creates temporary URLs for decoding.
  await p.addInitScript(() => {
    const create = URL.createObjectURL.bind(URL);
    window.spriteHashes = new Map();
    URL.createObjectURL = (data) => {
      const key = create(data);
      if (data instanceof Blob) {
        window.spriteHashes.set(
          key,
          data
            .arrayBuffer()
            .then(async (bytes) =>
              Array.from(
                new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
                (v) => v.toString(16).padStart(2, "0"),
              ).join(""),
            ),
        );
      }
      return key;
    };
  });
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (res) => {
    if (res.status() >= 400) errors.push(res.url());
    if (
      res.request().resourceType() === "image" ||
      /\.(webp|png|gif|jpg)(\?|$)/.test(res.url())
    ) {
      if (res.url().startsWith("blob:")) {
        blobs.add(res.url());
        return;
      }
      const path = res.url().slice(url.length);
      if (!files.includes(path)) errors.push(res.url());
      seen.add(path);
    }
  });
  const tap = (a) =>
    p
      .locator('[data-act="' + a + '"]')
      .first()
      .tap();
  await p.goto(url);
  assert.equal(
    await p.locator("script[type=module]").getAttribute("src"),
    script,
  );
  await p.screenshot({ path: "evidence/live-home.png" });
  await tap("new");
  await tap("start:0");
  await tap("team");
  await tap("book");
  assert.equal(await p.locator(".pages .wanderer").count(), 20);
  await tap("team");
  await tap("back");
  await tap("go");
  await p.waitForFunction(
    () => parseFloat(document.querySelector("#clock")?.textContent) > 0.85,
  );
  await tap("pause");
  await p.screenshot({ path: "evidence/live-fight.png" });
  console.log(
    url,
    script,
    Array.from(seen),
    await p.locator("main").innerText(),
  );
  for (const file of [
    "troupe",
    "summit",
    "causeway",
    "trail",
    "party",
    "impacts",

    "bolts",
  ])
    assert(seen.has("art/" + file + ".png"), file);
  const manifest = readFileSync("assets/PUBLISHED.sha256", "utf8")
    .trim()
    .split("\n");
  async function verifyImages() {
    assert(blobs.size === 4, "expected decoded sprite sheets");
    for (const key of blobs) {
      const hash = await p.evaluate((k) => window.spriteHashes.get(k), key);
      const source = manifest
        .find((line) => line.startsWith(hash + " "))
        ?.split(/ +/)[1];
      assert(source && seen.has(source), "Unknown decoded image " + hash);
      console.log("Decoded image verified", source, hash);
    }

    blobs.clear();
  }
  await verifyImages();
  // The isolated Playwright context never touches an existing player's save.
  await p.evaluate(
    (save) => localStorage.setItem("fatecards-act1-v1", save),
    readFileSync("tests/saves/goal2-eight.json", "utf8"),
  );
  await p.reload();
  await tap("continue");
  await tap("shop");
  await tap("challenge");
  await p.waitForFunction(
    () => JSON.parse(localStorage.getItem("fatecards-act1-v1")).guarded,
  );
  await tap("back");
  await tap("go");
  await p.waitForFunction(
    () => parseFloat(document.querySelector("#clock")?.textContent) > 3,
  );
  await tap("pause");
  assert.equal(await p.locator(".squad .vital").count(), 8);
  await p.screenshot({ path: "evidence/live-eight.png" });
  assert(seen.has("art/troupe.png"));
  await verifyImages();
  console.log("8 vs 6", await p.locator("main").innerText());
  assert.deepEqual(errors, []);
  console.log("PASS");
} finally {
  await b.close();
}
