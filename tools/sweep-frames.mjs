import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
// Frame-step the real preview canvas for an exact drawing comparison, not an FPS test.
const [url, dir, trial = "eight", duration = "9"] = process.argv.slice(2);
assert(url && dir);
mkdirSync(dir, { recursive: true });
const b = await chromium.launch();
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e));
  await p.goto(url + "?trial=" + trial);
  await p.locator('[data-act="mute"]').tap();
  await p.clock.install({ time: new Date("2026-12-30T00:00:00Z") });
  await p.clock.pauseAt(new Date("2026-12-30T00:00:02Z"));
  await p.locator('[data-act="go"]').tap();
  await p.locator("#arena canvas").waitFor({ state: "attached" });
  await p.clock.runFor(16);
  for (let i = 0; i < Number(duration) * 20; i++) {
    await p.clock.runFor(50);
    const data = await p.evaluate(
      () => document.querySelector("#arena canvas").toDataURL().split(",")[1],
    );
    writeFileSync(
      dir + "/" + String(i).padStart(3, "0") + ".png",
      Buffer.from(data, "base64"),
    );
    if (i === 119) await p.screenshot({ path: dir + "/six.png" });
  }
  console.log(trial, await p.locator("#clock").innerText());
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
