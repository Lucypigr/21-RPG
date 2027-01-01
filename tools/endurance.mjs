// Stay on one origin and repeatedly return to the existing, unrewarded replay.
import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch();
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const tap = (a) =>
    p
      .locator('[data-act="' + a + '"]')
      .first()
      .tap();
  await p.goto("http://127.0.0.1:4173/?seed=3");
  await tap("new");
  await tap("start:0");
  await tap("go");
  let start = Date.now(),
    original;
  for (let i = 0; i < 14; i++) {
    if (i) await tap("replay");
    await p.waitForSelector("canvas");
    assert.equal(await p.locator("canvas").count(), 1);
    if (i % 2 === 1) {
      await tap("speed");
      await tap("speed");
    }
    if (i % 3 === 0) {
      await tap("pause");
      await tap("settings");
      await p.locator("[data-pref=close]").click();
      assert.equal(await p.locator(".stopped").count(), 1);
      await tap("pause");
    }
    await p.waitForSelector(".stats", { timeout: 60000 });
    const raw = await p.evaluate(() =>
      localStorage.getItem("fatecards-act1-v1"),
    );
    if (i === 0) original = raw;
    assert.equal(raw, original);
    assert.equal(await p.locator("canvas,dialog").count(), 0);
    console.log(
      i + 1,
      Math.round((Date.now() - start) / 1000),
      await p.locator("*").count(),
    );
  }
  assert.deepEqual(errors, []);
  console.log("PASS replay");
} finally {
  await b.close();
}
