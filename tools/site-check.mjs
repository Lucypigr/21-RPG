import { createHash } from "node:crypto";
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
  // Validate the actual composited PNGs, not just the name of the CSS bundle.
  const surfaces = readFileSync("assets/DARK-AGES.sha256", "utf8")
    .trim()
    .split("\n")
    .slice(1)
    .map((line) => line.split(/ +/));
  for (const [hash, name] of surfaces) {
    const raw = await p.evaluate(async (k) => {
      // WebKit escapes punctuation in raw CSS custom properties. Resolve a URL first.
      const probe = document.createElement("i");
      probe.style.backgroundImage = "var(--da-" + k + ")";
      document.body.append(probe);
      const value = getComputedStyle(probe).backgroundImage;
      probe.remove();
      const src = value.match(/data:image\/png;base64,[A-Za-z0-9+/=]+/)?.[0];
      if (!src) throw Error("Missing UI surface " + k);
      const im = new Image();
      im.src = src;
      await im.decode();
      if (!im.naturalWidth) throw Error("Invalid UI surface " + k);
      return src.split(",")[1];
    }, name);
    assert.equal(
      createHash("sha256").update(Buffer.from(raw, "base64")).digest("hex"),
      hash,
      name,
    );
  }
  assert.equal(surfaces.length, 11);
  console.log("Verified", surfaces.length, "Dark Ages surfaces");
  await tap("new");
  await tap("start:0");
  await tap("team");
  assert.match(
    await p
      .locator(".detail")
      .evaluate((el) => getComputedStyle(el).borderImageSource),
    /data:image\/png/,
  );
  await tap("book");
  assert.equal(await p.locator(".pages > div > .wanderer").count(), 20);
  assert.equal(await p.locator(".pages .veteran").count(), 30);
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
    "journey",
    "icons",
    "party",
    "impacts",

    "bolts",
  ])
    assert(seen.has("art/" + file + ".png"), file);
  const manifest = readFileSync("assets/PUBLISHED.sha256", "utf8")
    .trim()
    .split("\n");
  // The old trail backdrop is no longer painted in the Dark Ages roster.
  // Keep verifying the published legacy resource explicitly.
  const digest = await p.evaluate(async () => {
    const r = await fetch("art/trail.png");
    if (!r.ok) throw Error("unavailable legacy resource");
    return Array.from(
      new Uint8Array(
        await crypto.subtle.digest("SHA-256", await r.arrayBuffer()),
      ),
      (n) => n.toString(16).padStart(2, "0"),
    ).join("");
  });
  assert(
    manifest.some(
      (line) => line.startsWith(digest + " ") && line.endsWith("art/trail.png"),
    ),
  );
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
    (save) =>
      localStorage.setItem(
        (location.pathname.includes("/pixel-ui/")
          ? "pixel-ui:"
          : location.pathname.includes("/classes-50/")
            ? "classes-50:"
            : location.pathname.includes("/map-v3/")
              ? "map-v3:"
              : location.pathname.includes("/hero-v2/")
                ? "hero-v2:"
                : "") + "fatecards-act1-v1",
        save,
      ),
    readFileSync("tests/saves/goal2-eight.json", "utf8"),
  );
  await p.reload();
  await tap("playMenu");
  await tap("continue");
  await tap("fire");
  await tap("challenge");
  await p.waitForFunction(
    () =>
      JSON.parse(
        localStorage.getItem(
          (location.pathname.includes("/pixel-ui/")
            ? "pixel-ui:"
            : location.pathname.includes("/classes-50/")
              ? "classes-50:"
              : location.pathname.includes("/map-v3/")
                ? "map-v3:"
                : location.pathname.includes("/hero-v2/")
                  ? "hero-v2:"
                  : "") + "fatecards-act1-v1",
        ),
      ).guarded,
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
