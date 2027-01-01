import { chromium, webkit } from "playwright";
import { readFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const engine = process.argv[2] || "webkit",
  url = process.argv[3] || "http://127.0.0.1:4173/",
  w = Number(process.argv[4] || 320),
  size = { width: w, height: w === 320 ? 568 : 844 };
const dir = "evidence/roads-" + engine + "-" + w;
mkdirSync(dir, { recursive: true });
const b = await { chromium, webkit }[engine].launch();
try {
  const ctx = await b.newContext({
    viewport: size,
    isMobile: true,
    hasTouch: true,
    ...(process.env.VIDEO ? { recordVideo: { dir, size } } : {}),
  });
  const p = await ctx.newPage(),
    errors = [];
  p.setDefaultTimeout(12000);
  p.on("pageerror", (e) => {
    console.error(e);
    errors.push(e.message);
  });
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const key = "fatecards-act1-v1";
  const state = () =>
    p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
  const tap = async (a) => {
    console.log(a);
    await p
      .locator('[data-act="' + a + '"]')
      .first()
      .tap();
    await p.waitForTimeout(120);
  };
  const shot = async (a) => {
    await p.waitForTimeout(300);
    await p.screenshot({ path: dir + "/" + a + ".png" });
    assert(
      await p.evaluate(
        () => document.querySelector("main").scrollWidth <= innerWidth + 1,
      ),
    );
  };
  await p.goto(url + "?seed=1");
  async function load(n, weak = false) {
    const s = JSON.parse(
      readFileSync(process.env.SNAP + "/1-" + n + ".json", "utf8"),
    );
    if (weak) {
      s.slots = s.slots.map((i) => (i === s.party[0].id ? i : 0));
    }
    await p.evaluate(
      ([k, s]) => localStorage.setItem(k, JSON.stringify(s)),
      [key, s],
    );
    await p.reload();
    await tap("playMenu");
    await tap("continue");
    assert.equal((await state()).node, n);
  }
  if (!process.env.PERF) {
    for (const n of [5, 6, 7, 8]) {
      await load(n);
      await shot("road" + n);
      await tap("road:0");
      await shot("choice" + n);
      if (n === 7) {
        await tap("rune:15");
        await shot("engrave");
        await p.locator('[data-act^="forge:15:"]:enabled').first().tap();
      } else {
        if (n === 8) await tap("refresh");
        await p.locator('[data-act^="take:"]:enabled').first().tap();
      }
      await p.locator("[data-act=wager]").waitFor();
      const saved = await state();
      await p.reload();
      await tap("playMenu");
      await tap("continue");
      assert.deepEqual(await state(), saved);
      await tap("routeMap");
      await p.locator(".chronicle summary").tap();
      await p
        .locator(".chronicle")
        .evaluate((f) => (f.scrollTop = f.scrollHeight));
      await shot("relics" + n);
      await tap("back");
    }
  }
  for (const n of process.env.PERF ? [32] : [11, 18, 25, 32, -32]) {
    await load(Math.abs(n), n < 0);
    await tap("road:0");
    await tap("take:0");
    await shot("lineup" + n);
    await tap("go");
    await p.waitForSelector("#arena canvas");
    if (process.env.PERF) {
      await p.waitForTimeout(1200);
      console.log(
        "late boss",
        await p.evaluate(
          () =>
            new Promise((resolve) => {
              let last = 0,
                frames = [],
                sum = 0;
              function update(t) {
                if (last) {
                  frames.push(t - last);
                  sum += t - last;
                }
                last = t;
                if (sum < 9500) requestAnimationFrame(update);
                else
                  resolve({
                    fps: (frames.length * 1000) / sum,
                    p95: frames.sort((a, b) => a - b)[
                      Math.floor(0.95 * frames.length)
                    ],
                  });
              }
              requestAnimationFrame(update);
            }),
        ),
      );
      await shot("measured" + n);
      break;
    }
    await p.waitForTimeout(2400);
    await shot("meet" + n);
    await tap("speed");
    await tap("speed");
    await p.waitForTimeout(2000);
    await shot("clash" + n);
    await p.waitForSelector(".stats", { timeout: 150000 });
    const r = await state();
    console.log(n, r.phase, r.note);
    await shot("end" + n);
    if (n < 0) {
      assert.equal(r.phase, "lost");
      await tap("new");
      await tap("start:1");
      assert.equal((await state()).node, 0);
    } else if (n === 32) {
      assert.equal(r.phase, "won");
      await tap("replay");
      await p.waitForSelector("#arena canvas");
      await tap("speed");
      await tap("speed");
      await p.waitForSelector(".stats", { timeout: 150000 });
      assert.deepEqual(await state(), r);
    }
  }
  assert.deepEqual(errors, []);
  await ctx.close();
  if (process.env.VIDEO) await p.video().saveAs(dir + "/boss.webm");
  console.log("PASS");
} finally {
  await b.close();
}
