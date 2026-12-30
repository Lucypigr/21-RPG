import { chromium } from "playwright";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const b = await chromium.launch();
try {
  const p = await b.newPage({
    viewport: { width: 1280, height: 800 },
    offline: true,
  });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e);
    console.log(e);
  });
  await p.addInitScript(() => {
    window.effects = 0;
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...args) {
      window.effects++;
      return start.apply(this, args);
    };
  });
  await p.goto(pathToFileURL(resolve("../Fatecards.html")).href);
  for (const a of ["new", "start:0", "go"])
    await p.click('[data-act="' + a + '"]');
  await p.waitForFunction(
    () => parseFloat(document.querySelector("#clock")?.textContent) > 0.4,
  );
  await p.click("[data-act=pause]");
  await p.screenshot({ path: "evidence/desktop.png" });
  assert(await p.evaluate(() => window.effects >= 3));
  assert.deepEqual(errors, []);
  console.log("offline PASS");
} finally {
  await b.close();
}
