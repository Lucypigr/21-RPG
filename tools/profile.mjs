import { chromium, webkit } from "playwright";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const [label = "after", base = "http://127.0.0.1:4173/"] =
  process.argv.slice(2);
const duration = Number(process.argv[5] ?? 2300);
for (const engine of [chromium, webkit]) {
  if (process.argv[4] && engine.name() !== process.argv[4]) continue;
  const b = await engine.launch();
  try {
    for (const n of label === "duels"
      ? ["solo", 14]
      : label === "field"
        ? [8, 14]
        : label === "before"
          ? ["solo", 0, 4]
          : ["solo", 0, 4, 8, 14]) {
      const p = await b.newPage({
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      });
      const save =
        n === "solo"
          ? null
          : Number(n) >= 8
            ? readFileSync("tests/saves/goal2-eight.json", "utf8")
            : readFileSync("tests/saves/map" + n + ".json", "utf8");
      if (save)
        await p.addInitScript(
          (data) => localStorage.setItem("fatecards-act1-v1", data),
          save,
        );
      const errors = [];
      p.on("pageerror", (e) => errors.push(e));
      await p.goto(base + "?seed=3");
      const tap = (a) =>
        p
          .locator('[data-act="' + a + '"]')
          .first()
          .tap();
      if (!save) {
        await tap("new");
        await tap("start:0");
      } else {
        await tap("continue");
        assert.equal(
          await p.evaluate(() => localStorage.getItem("fatecards-act1-v1")),
          save,
        );
      }
      if (n === 14) {
        await tap("shop");
        await tap("challenge");
        await p.waitForFunction(
          () => JSON.parse(localStorage.getItem("fatecards-act1-v1")).guarded,
        );
        await tap("back");
      }
      await tap("go");
      await p.waitForFunction(
        () => parseFloat(document.querySelector("#clock")?.textContent) >= 0.35,
      );
      const perf = await p.evaluate(async (sampleMs) => {
        const a = [],
          loaded = performance.getEntriesByType("navigation")[0].loadEventEnd;
        await new Promise((resolve) => {
          let last;
          requestAnimationFrame(function f(t) {
            if (last !== undefined) a.push(t - last);
            last = t;
            if (
              a.reduce((s, v) => s + v, 0) >= sampleMs ||
              !document.querySelector("canvas")
            )
              resolve();
            else requestAnimationFrame(f);
          });
        });
        return {
          loaded,
          frames: a.length,
          fps: (1000 * a.length) / a.reduce((s, v) => s + v, 0),
          p95: a.sort((a, b) => a - b)[Math.ceil(a.length * 0.95) - 1],
        };
      }, duration);
      console.log(label, engine.name(), n, JSON.stringify(perf));
      await p.screenshot({
        path: "evidence/" + label + engine.name() + n + ".png",
      });
      assert.deepEqual(errors, []);
      await p.close();
    }
  } finally {
    await b.close();
  }
}
