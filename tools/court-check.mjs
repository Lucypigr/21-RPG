import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch();
try {
  for (const base of process.argv.slice(2)) {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    p.setDefaultTimeout(8000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const debug = await p.context().newCDPSession(p);
    async function memory() {
      await debug.send("HeapProfiler.collectGarbage");
      const { usedSize } = await debug.send("Runtime.getHeapUsage");
      return {
        heapKiB: Math.round(usedSize / 1024),
        nodes: (await debug.send("Memory.getDOMCounters")).nodes,
      };
    }
    const tap = async (a) => {
      await p
        .locator('[data-act="' + a + '"]')
        .first()
        .tap();
      await p.waitForTimeout(80);
    };
    await p.goto(base + "?seed=3");
    await p.waitForSelector('[data-act="new"]');
    console.log(
      base,
      await p.evaluate(() => ({
        loadMs: Math.round(
          performance.getEntriesByType("navigation")[0].loadEventEnd,
        ),
        paintMs: performance
          .getEntriesByType("paint")
          .map((t) => Math.round(t.startTime)),
        bytes: performance
          .getEntriesByType("resource")
          .reduce((n, t) => n + t.encodedBodySize, 0),
      })),
    );
    await tap("new");
    await tap("start:0");
    for (let i = 1; i <= 12; i++) {
      await tap("team");
      await tap("back");
      if (i === 2 || i === 12) console.log("team return", i, await memory());
    }
    await tap("wager");
    await tap("deal");
    await tap("pick:0");
    await tap("wager");
    await tap("deal");
    if (await p.locator(".reading").count()) {
      for (const [width, height] of [
        [320, 568],
        [375, 667],
        [390, 844],
        [430, 932],
        [414, 736],
        [568, 320],
        [844, 390],
      ]) {
        await p.setViewportSize({ width, height });
        await p.waitForTimeout(100);
        const layout = await p.evaluate(() => {
          const dock = document.querySelector(".drawdock");
          const cards = [...dock.querySelectorAll(".card")].map((e) =>
            e.getBoundingClientRect(),
          );
          const a = dock
            .querySelector("[data-act=draw]")
            .getBoundingClientRect();
          return {
            w: innerWidth,
            h: innerHeight,
            overflow: dock.scrollWidth - dock.clientWidth,
            scroll: dock.scrollHeight - dock.clientHeight,
            gap: cards[1].left - cards[0].right,
            free: innerHeight - a.bottom,
            button: a.height,
          };
        });
        console.log(layout);
        assert(layout.overflow <= 1 && layout.button >= 44 && layout.gap >= 0);
        if (width < height) assert(layout.free >= 0);
      }
    }
    assert.deepEqual(errors, []);
    await p.close();
  }
} finally {
  await b.close();
}
