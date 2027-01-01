import assert from "node:assert/strict";
import { webkit, chromium } from "playwright";
const [engine = "webkit", url = "http://127.0.0.1:4173/"] =
  process.argv.slice(2);
const browser = await { webkit, chromium }[engine].launch();
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(url + "?trial=solo");
  await p.locator("button.pawn").tap();
  await p.waitForFunction(
    () => document.querySelectorAll(".pawn canvas").length === 2,
  );
  assert(
    await p.locator(".pawn canvas").evaluateAll((strips) =>
      strips.every((c) =>
        c
          .getContext("2d")
          .getImageData(0, 0, 72, 64)
          .data.some((x) => x > 0),
      ),
    ),
  );
  await p.locator('[data-act="go"]').tap();
  await p.waitForFunction(
    () => parseFloat(document.getElementById("clock").textContent) >= 1.3,
  );
  await p.locator('[data-act="pause"]').tap();
  const canvas = p.locator("#arena canvas");
  const sample = () => canvas.evaluate((c) => c.toDataURL());
  const on = await sample();
  await canvas.tap({ position: { x: 15, y: 15 } });
  await p.waitForTimeout(150);
  const off = await sample();
  assert.notEqual(
    on === off,
    true,
    "tapping empty ground should hide the circle",
  );
  const box = await canvas.boundingBox();
  const scale = Math.min(box.width / 480, box.height / 600);
  await canvas.tap({
    position: { x: box.width / 2 - 5 * scale, y: box.height / 2 + 47 * scale },
  });
  await p.waitForTimeout(150);
  assert.notEqual(
    (await sample()) === off,
    true,
    "tapping hero should restore the circle",
  );
  assert.deepEqual(errors, []);
  console.log(engine, "PASS solo first paint, inspect and dismiss in battle");
} finally {
  await browser.close();
}
