import { chromium, webkit } from "playwright";
import { mkdirSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";
const [
  name = "new",
  origin = "http://127.0.0.1:4173/",
  engine = "chromium",
  set = "320,390,430,844,1280",
] = process.argv.slice(2);
const b = await { chromium, webkit }[engine].launch();
try {
  for (const width of set.split(",").map(Number)) {
    const height = {
        320: 568,
        390: 844,
        430: 932,
        844: 390,
        1280: 800,
        568: 320,
      }[width],
      dir = "evidence/" + name + "-" + engine + width;
    mkdirSync(dir, { recursive: true });
    const p = await b.newPage({
      viewport: { width, height },
      hasTouch: width < 1000,
      isMobile: width < 1000,
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(12000);
    const tap = async (a) => {
      const el = p.locator('[data-act="' + a + '"]').first();
      if (width < 1000) await el.tap();
      else await el.click();
      await p.waitForTimeout(120);
    };
    const shot = async (a) => {
      await p.waitForTimeout(340);
      await p.screenshot({ path: dir + "/" + a + ".png" });
      const problem = await p.evaluate(() => {
        const issues = [];
        for (const el of document.querySelectorAll(
          "main,.sheet,.base>section,dialog[open],.team,.reveal,.inherit,.fire,.report,.book,.powers,.options",
        )) {
          if (el.scrollWidth > el.clientWidth + 2)
            issues.push([el.className, el.scrollWidth, el.clientWidth]);
        }
        for (const btn of document.querySelectorAll("button:not(:disabled)")) {
          if (!btn.offsetWidth || btn.closest("[inert],details:not([open])"))
            continue;
          const r = btn.getBoundingClientRect();
          if (r.height < 43.9 || r.width < 43.9)
            issues.push([
              btn.dataset.act || btn.dataset.pref,
              r.width,
              r.height,
            ]);
        }
        return issues;
      });
      if (problem.length) console.log(width, a, problem.slice(0, 4));
    };
    await p.goto(origin + "?seed=3");
    await shot("home");
    if (await p.locator("[data-act=settings]").count()) {
      await tap("settings");
      await shot("settings");
      for (const key of [
        "music",
        "effects",
        "master",
        "master",
        "reduce",
        "close",
      ])
        await p.locator("[data-pref=" + key + "]").click();
      await p.reload();
      await tap("settings");
      for (const key of ["music", "reduce"])
        assert.equal(
          await p
            .locator("[data-pref=" + key + "]")
            .getAttribute("aria-checked"),
          "true",
        );
      for (const key of ["music", "effects", "reduce", "close"])
        await p.locator("[data-pref=" + key + "]").click();
    }
    await tap("new");
    await shot("choose");
    await tap("start:0");
    await shot("camp");
    await tap("pawn:1");
    await shot("placing");
    await tap("done");
    await tap("wager");
    await shot("stake");
    await tap("deal");
    await shot("choice");
    await tap("pick:0");
    await tap("wager");
    await tap("deal");
    await shot("hand");
    for (let i = 0; i < 2; i++) await tap("draw");
    await shot("bust");

    await tap("team");
    await shot("team");
    await tap("bag");
    await shot("gear");
    await tap("bag");
    await tap("book");
    await shot("book");
    await tap("team");
    await tap("inherit");
    await shot("feed");
    await tap("material:2");
    await tap("review");
    await shot("review");
    const old = readFileSync("tests/saves/goal2-eight.json", "utf8");
    await p.evaluate(
      (raw) => localStorage.setItem("fatecards-act1-v1", raw),
      old,
    );
    await p.reload();
    await tap("continue");
    await shot("full");
    await tap("fire");
    await shot("campfire");
    await tap("back");
    await tap("go");
    await p.waitForSelector("canvas");
    await p.waitForTimeout(2000);
    await tap("pause");
    await shot("pause");
    if (await p.locator("[data-act=settings]").count()) {
      await tap("settings");
      await p.locator("[data-pref=close]").click();
      assert(await p.locator(".stopped").count());
    }
    assert.deepEqual(errors, []);
    console.log("PASS", width);
    await p.close();
  }
} finally {
  await b.close();
}
