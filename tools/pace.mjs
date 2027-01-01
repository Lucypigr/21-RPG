import { webkit, chromium } from "playwright";
import assert from "node:assert/strict";
const [url, engine = "webkit", count = "2"] = process.argv.slice(2);
const b = await { webkit, chromium }[engine].launch();
try {
  for (let i = 0; i < +count; i++)
    for (const scenario of ["solo", "eight"])
      for (const speed of [1, 4]) {
        const p = await b.newPage({
          viewport:
            engine === "webkit"
              ? { width: 320, height: 568 }
              : { width: 390, height: 844 },
          isMobile: true,
          hasTouch: true,
        });
        try {
          const tap = (a) =>
            p
              .locator('[data-act="' + a + '"]')
              .first()
              .tap();
          await p.goto(url + "?trial=" + scenario);
          await p.waitForSelector('[data-act="go"]');
          const load = Math.round(await p.evaluate(() => performance.now()));
          await tap("go");
          if (speed === 4) {
            await tap("speed");
            await tap("speed");
          }
          await p.waitForSelector("canvas");
          await p.waitForFunction(
            () => parseFloat(document.querySelector("#clock")?.textContent) > 0,
          );
          const result = await p.evaluate(
            () =>
              new Promise((resolve) => {
                let prev;
                const ms = [];
                requestAnimationFrame(function sample(t) {
                  if (prev) ms.push(t - prev);
                  prev = t;
                  if (
                    !document.querySelector("canvas") ||
                    parseFloat(document.querySelector("#clock")?.textContent) >=
                      12 ||
                    ms.length >= 800
                  ) {
                    ms.sort((a, b) => a - b);
                    resolve([
                      ms.length,
                      +(
                        (1000 * ms.length) /
                        ms.reduce((a, b) => a + b, 0)
                      ).toFixed(1),
                      +ms[Math.floor(ms.length * 0.95)].toFixed(1),
                    ]);
                  } else requestAnimationFrame(sample);
                });
              }),
          );
          assert(result[0] > 10);
          console.log(engine, i, scenario, speed, load, ...result);
        } catch (e) {
          console.error(scenario, speed, e.message.slice(0, 160));
          process.exitCode = 1;
        } finally {
          await p.close();
        }
      }
} finally {
  await b.close();
}
