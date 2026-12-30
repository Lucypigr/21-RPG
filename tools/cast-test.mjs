import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
// Synthetic art check, independent of real saved-run tests.
const save = JSON.parse(readFileSync("tests/saves/map4.json"));
save.party[1].k = 1;
save.party[2].k = 4;
const b = await chromium.launch();
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e));
  await p.addInitScript(
    (s) => localStorage.setItem("fatecards-act1-v1", s),
    JSON.stringify(save),
  );
  await p.goto("http://127.0.0.1:4173/");
  const tap = (a) => p.locator('[data-act="' + a + '"]').tap();
  await tap("continue");
  await tap("go");
  await p.waitForFunction(
    () => parseFloat(document.querySelector("#clock")?.textContent) > 1,
  );
  await tap("pause");
  for (const [width, height] of [
    [844, 390],
    [375, 667],
    [390, 844],
  ]) {
    await p.setViewportSize({ width, height });
    await p.screenshot({ path: "evidence/rotate-" + width + ".png" });
    for (const a of ["pause", "speed"]) {
      const box = await p.locator('[data-act="' + a + '"]').boundingBox();
      console.log(width, a, box);
      assert(box.y + box.height <= height + 1 && box.height >= 44);
    }
  }
  await p.evaluate(() => {
    window.skills = [];
    new MutationObserver((records) => {
      for (const r of records)
        for (const n of r.addedNodes) window.skills.push(n.textContent);
    }).observe(document.querySelector("#status"), { childList: true });
  });
  await tap("pause");
  await p.waitForFunction(
    () =>
      window.skills.some((t) => t.includes("曙光")) &&
      window.skills.some((t) => t.includes("焰潮")),
  );
  await p.screenshot({ path: "evidence/party5.png" });
  console.log(await p.evaluate(() => window.skills));
  await tap("speed");
  await tap("speed");
  await p.waitForSelector(".stats");
  const result = await p.locator(".stats").innerText();
  console.log(result);
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
