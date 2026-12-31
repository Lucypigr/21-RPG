// Replay at 1× without mutating the legacy save, through normal touch controls.
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  for (const name of process.argv[2] === "guild"
    ? ["guild"]
    : ["solo", "boss"]) {
    const size = { width: 390, height: 844 };
    const ctx = await browser.newContext({
      viewport: size,
      isMobile: true,
      hasTouch: true,
      recordVideo: { dir: "evidence", size },
    });
    const page = await ctx.newPage(),
      errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    if (name !== "solo")
      await page.addInitScript(
        (save) => localStorage.setItem("fatecards-act1-v1", save),
        readFileSync(
          name === "guild"
            ? "tests/saves/goal2-eight.json"
            : "tests/saves/map4.json",
          "utf8",
        ),
      );
    await page.goto("http://127.0.0.1:4173/?seed=3");
    const tap = (a) => page.locator('[data-act="' + a + '"]').first().tap();
    if (name !== "solo") await tap("continue");
    else {
      await tap("new");
      await tap("start:0");
    }
    if (name === "guild") {
      await tap("shop");
      await tap("challenge");
      await page.waitForFunction(
        () => JSON.parse(localStorage.getItem("fatecards-act1-v1")).guarded,
      );
      await tap("back");
    }
    await tap("go");
    await page.waitForFunction(() =>
      document.querySelector("#foepercent")?.textContent.includes("%"),
    );
    assert.equal(
      await page.locator(".squad .vital").count(),
      name === "solo" ? 1 : name === "guild" ? 8 : 6,
    );
    await page.waitForSelector(".stats", { timeout: 115000 });
    console.log(name, await page.locator(".stats").innerText());
    await page.waitForTimeout(600);
    assert.deepEqual(errors, []);
    await ctx.close();
    await page.video().saveAs("evidence/" + name + ".webm");
    await page.video().delete();
  }
} finally {
  await browser.close();
}
