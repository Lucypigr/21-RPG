import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch();
try {
  for (const url of process.argv.slice(2)) {
    const p = await b.newPage({
      isMobile: true,
      hasTouch: true,
      viewport: { width: 390, height: 844 },
    });
    const c = await p.context().newCDPSession(p);
    await p.goto(url + "?trial=eight");
    const field = p.locator(".field.ready");
    await field.waitFor();
    assert.equal(await field.locator("button.pawn").count(), 8);
    const box = await field.boundingBox();
    const point = (x, y) => ({
      x: box.x + (x * box.width) / 480,
      y: box.y + (y * box.height) / 600,
    });
    const finger = (type, x, y) =>
      c.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [point(x, y)],
      });
    await finger("touchStart", 196, 326);
    await finger("touchMove", 175, 326);
    await p.waitForTimeout(750);
    await p.evaluate(() => {
      window.framesMs = [];
      window.startTime = performance.now();
      let prior;
      function sample(t) {
        if (prior) window.framesMs.push(t - prior);
        prior = t;
        if (t - window.startTime < 4300) requestAnimationFrame(sample);
      }
      requestAnimationFrame(sample);
    });
    let n = 0;
    for (const start = Date.now(); Date.now() - start < 4500; n++) {
      const t = (Date.now() - start) * 0.003;
      await finger("touchMove", 161 + 60 * Math.cos(t), 324 + 34 * Math.sin(t));
    }
    const values = await p.evaluate(() => window.framesMs);
    const fps = (values.length * 1000) / values.reduce((sum, t) => sum + t, 0);
    const p95 = values.sort((a, b) => a - b)[Math.floor(values.length * 0.95)];
    console.log(url, {
      moves: n,
      frames: values.length,
      fps: fps.toFixed(1),
      p95: p95.toFixed(1),
      overlay: await field.locator(".reach").count(),
    });
    assert(values.length > 30);
    await finger("touchEnd");
    await p.close();
  }
} finally {
  await b.close();
}
