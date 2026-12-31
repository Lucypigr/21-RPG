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
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (res) => {
    if (res.status() >= 400) errors.push(res.url());
    if (
      res.request().resourceType() === "image" ||
      /\.(webp|png|gif|jpg)(\?|$)/.test(res.url())
    ) {
      const path = res.url().slice(url.length);
      if (!files.includes(path)) errors.push(res.url());
      seen.add(path);
    }
  });
  const tap = (a) => p.locator('[data-act="' + a + '"]').tap();
  await p.goto(url);
  assert.equal(
    await p.locator("script[type=module]").getAttribute("src"),
    script,
  );
  await p.screenshot({ path: "evidence/live-home.png" });
  await tap("new");
  await tap("start:0");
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
    "company",
    "summit",
    "causeway",
    "trail",
    "party",
    "impacts",
    "bolts",
  ])
    assert(seen.has("art/" + file + ".png"), file);
  assert.deepEqual(errors, []);
  console.log("PASS");
} finally {
  await b.close();
}
