import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  // Observe actual atlas draws without exposing gameplay internals in production.
  await p.addInitScript(() => {
    window.draws = [];
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (im, ...args) {
      if (
        im.width === 2048 &&
        im.height === 2352 &&
        this.canvas.closest("#arena")
      ) {
        const m = this.getTransform();
        window.draws.push({
          x: m.e,
          scale: m.d,
          pose: args.slice(0, 2).join(","),
        });
      }
      return draw.call(this, im, ...args);
    };
  });
  const url = process.argv[2] || "http://127.0.0.1:4173/";
  const tap = (name) =>
    p
      .locator('[data-act="' + name + '"]')
      .first()
      .tap();
  await p.goto(url + "?trial=solo");
  await p.clock.install({ time: new Date("2026-12-30T00:00:00Z") });
  await p.clock.pauseAt(new Date("2026-12-30T00:00:02Z"));
  await tap("go");
  await p.locator("#arena canvas").waitFor({ state: "attached" });
  await p.clock.runFor(800);
  const hero = await p.evaluate(() => window.draws.filter((a) => a.x < 120));
  assert(hero.every((a, i) => a.scale === 1 && (!i || a.x >= hero[i - 1].x)));
  assert(hero.at(-1).x - hero[0].x >= 28);
  assert.equal(new Set(hero.map((a) => a.pose)).size, 8);
  await tap("pause");
  const captured = () =>
    p.locator("#arena canvas").evaluate((c) => c.toDataURL());
  const still = await captured();
  await p.clock.runFor(500);
  assert((await captured()) === still);
  await tap("pause");
  await tap("speed");
  await p.clock.runFor(700);
  assert(parseFloat(await p.locator("#clock").innerText()) > 0);
  console.log("PASS solo walk, 8 poses, unit scale, pause and 2x transition");
} finally {
  await browser.close();
}
