import { webkit, chromium } from "playwright";
for (const engine of [chromium, webkit]) {
  const b = await engine.launch();
  try {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const c = engine === chromium ? await p.context().newCDPSession(p) : null;
    for (const port of process.argv.slice(2)) {
      await p.goto("http://127.0.0.1:" + port + "/?trial=eight");
      await p.locator("button.pawn").first().tap();
      await p.locator("[data-act=go]").tap();
      await p.waitForFunction(
        () => parseFloat(document.querySelector("#clock").textContent) >= 1,
      );
      const m = async () =>
        c
          ? Math.round((await c.send("Runtime.getHeapUsage")).usedSize / 1024)
          : null;
      const before = await m();
      const data = await p.evaluate(async () => {
        const d = [];
        let prev;
        for (let i = 0; i <= 240; i++) {
          const t = await new Promise(requestAnimationFrame);
          if (prev) d.push(t - prev);
          prev = t;
        }
        return {
          load: performance.getEntriesByType("navigation")[0].loadEventEnd,
          fps: 240000 / d.reduce((a, b) => a + b),
          p95: d.sort((a, b) => a - b)[228],
          canvas: [...document.querySelectorAll("canvas")].reduce(
            (a, c) => a + c.width * c.height * 4,
            0,
          ),
        };
      });
      console.log(engine.name(), port, JSON.stringify(data), before, await m());
    }
  } finally {
    await b.close();
  }
}
