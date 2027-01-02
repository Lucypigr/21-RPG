// Both versions must be hosted on the same local static server.
// Run squad-fixtures.ts first. Fixed setup, no recording during measurements.
import { chromium, webkit } from "playwright";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const [host = "http://127.0.0.1:4493/", cycles = "3"] = process.argv.slice(2);
const mastery = !!process.env.MASTERY;
const inputOnly = !!process.env.INPUT_ONLY;
for (const engine of [chromium, webkit]) {
  if (process.env.ENGINE && process.env.ENGINE !== engine.name()) continue;
  const browser = await engine.launch();
  try {
    for (let j = 0; j < Number(cycles); j++)
      for (const size of inputOnly ? [8] : mastery ? [1, 6, 8] : [6, 8])
        for (const scenario of mastery
          ? j % 2
            ? ["advanced", "classes-50", "map-v3"]
            : ["map-v3", "classes-50", "advanced"]
          : j % 2
            ? ["map-v3", "hero-v2"]
            : ["hero-v2", "map-v3"]) {
          const path = scenario === "advanced" ? "classes-50" : scenario;
          const p = await browser.newPage({
            viewport: { width: 390, height: 844 },
            isMobile: true,
            hasTouch: true,
          });
          const errors = [];
          p.on("pageerror", (e) => errors.push(e.message));
          const c =
            engine === chromium ? await p.context().newCDPSession(p) : null;
          const heap = async () =>
            c
              ? Math.round(
                  (await c.send("Runtime.getHeapUsage")).usedSize / 1024,
                )
              : null;
          const s = JSON.parse(
            readFileSync(
              "evidence/hero-saves/" + (size === 1 ? 6 : size) + ".json",
            ),
          );

          if (mastery) {
            if (size === 1)
              s.slots = s.slots.map((v, i) => (i === 0 || v < 0 ? v : 0));
            const lineup = [
              [18, 120],
              [16, 109],
              [15, 103],
              [22, 117],
              [13, 119],
              [21, 110],
              [11, 106],
              [19, 127],
            ];
            s.slots.forEach((id, i) => {
              if (id < 1) return;
              const [k, m] = lineup[i];
              Object.assign(
                s.party.find((h) => h.id === id),
                {
                  k,
                  path: [1, 1, 1],
                  hurt: false,
                  xp: scenario === "advanced" ? 850 : 520,
                  ...(scenario === "advanced" ? { mastery: m } : {}),
                },
              );
            });
          } else
            Object.assign(s.trace.squad, {
              guard: 5,
              ward: 1,
              flee: 1,
              bench: 18,
            });
          await p.addInitScript(
            ([s, path]) => {
              const k = path + ":";
              localStorage.setItem(k + "fatecards-act1-v1", JSON.stringify(s));
              if (s.trace) {
                localStorage.setItem(k + "ready", "1");
                localStorage.setItem(
                  k + "fatecards-eternal-v1",
                  JSON.stringify({
                    version: 1,
                    earned: 990,
                    owned: s.trace.skills,
                    seed: s.seed,
                    active: "fixture",
                  }),
                );
              }
            },
            [s, path],
          );
          await p.goto(host + path + "/");
          const tap = (a) =>
            p
              .locator('[data-act="' + a + '"]')
              .first()
              .tap();
          await tap("playMenu");
          await tap("continue");
          await p.evaluate(() => {
            document.addEventListener(
              "pointerdown",
              () => (window.t = performance.now()),
              { once: true, capture: true },
            );
            document.addEventListener(
              "click",
              () => (window.clickTime = performance.now() - window.t),
              { once: true, capture: true },
            );
            new MutationObserver((_, o) => {
              if (document.querySelector(".battle")) {
                window.mount = performance.now() - window.t;
                o.disconnect();
                requestAnimationFrame(
                  () => (window.delay = performance.now() - window.t),
                );
              }
            }).observe(document.body, { childList: true, subtree: true });
          });
          await tap("go");
          if (inputOnly) {
            await p.waitForFunction(() => window.delay > 0);
            const result = await p.evaluate(() => ({
              click: window.clickTime,
              mount: window.mount,
              input: window.delay,
              load: performance.getEntriesByType("navigation")[0].loadEventEnd,
            }));
            assert.deepEqual(errors, []);
            console.log(
              JSON.stringify({ engine: engine.name(), size, path, ...result }),
            );
            await p.close();
            continue;
          }
          await p.waitForFunction(
            () =>
              parseFloat(document.querySelector("#clock")?.textContent) >= 1,
          );
          const before = await heap();
          const data = await p.evaluate(async () => {
            const times = [];
            let last;
            for (let i = 0; i <= 180; i++) {
              const t = await new Promise(requestAnimationFrame);
              if (i) times.push(t - last);
              last = t;
            }
            return {
              load: performance.getEntriesByType("navigation")[0].loadEventEnd,
              input: window.delay,
              fps: 180000 / times.reduce((a, b) => a + b),
              p95: times.sort((a, b) => a - b)[170],
              canvas: [...document.querySelectorAll("canvas")].reduce(
                (a, c) => a + c.width * c.height * 4,
                0,
              ),
            };
          });
          assert.deepEqual(errors, []);
          assert.equal(await p.locator(".squad .vital").count(), size);
          console.log(
            JSON.stringify({
              engine: engine.name(),
              size,
              path: scenario,
              ...data,
              before,
              after: await heap(),
            }),
          );
          await p.close();
        }
  } finally {
    await browser.close();
  }
}
