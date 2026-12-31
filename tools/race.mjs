import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const url = "http://127.0.0.1:4173/",
  key = "fatecards-act1-v1";
for (const [engine, fallback] of [
  [chromium, false],
  [webkit, true],
]) {
  const b = await engine.launch();
  try {
    const ctx = await b.newContext({
      isMobile: true,
      hasTouch: true,
      viewport: { width: 390, height: 844 },
    });
    if (fallback)
      await ctx.addInitScript(() =>
        Object.defineProperty(navigator, "locks", { value: undefined }),
      );
    const one = await ctx.newPage(),
      two = await ctx.newPage();
    const old = JSON.parse(readFileSync("tests/saves/map4.json"));
    old.gear = [5, 8, 5];
    old.party[1].birth = [0, 23];
    old.party[1].q = 2;
    await one.goto(url);
    await one.evaluate(
      ([k, s]) => localStorage.setItem(k, s),
      [key, JSON.stringify(old)],
    );
    const tap = (p, a) => p.locator('[data-act="' + a + '"]').tap();
    await Promise.all(
      [one, two].map(async (p) => {
        await p.goto(url);
        for (const a of [
          "continue",
          "team",
          "inherit",
          "material:5",
          "material:8",
          "review",
          "stamp:5",
          "arm",
        ])
          await tap(p, a);
        assert(await p.locator("[data-act=consume]").isEnabled());
      }),
    );
    await one.screenshot({
      path: "evidence/batch-" + engine.name() + ".png",
      fullPage: true,
    });
    // Begin both double clicks within the same task on each tab.
    await Promise.all(
      [one, two].map((p) =>
        p.evaluate(() => {
          const e = document.querySelector("[data-act=consume]");
          e.click();
          e.click();
        }),
      ),
    );
    const check = await ctx.newPage();
    await check.goto(url);
    await check.waitForFunction(
      (k) => JSON.parse(localStorage.getItem(k)).ledger?.length === 1,
      key,
    );
    await check.reload();
    await tap(check, "continue");
    const state = await check.evaluate(
      (k) => JSON.parse(localStorage.getItem(k)),
      key,
    );
    assert.equal(state.rev, old.rev + 1);
    assert.equal(state.gold, 2);
    assert.equal(state.fed, 3);
    assert.equal(state.party[0].mark, 6);
    assert.equal(state.party.length, 4);
    assert.equal(state.party[0].xp, 39 + 35 + 21);
    assert.deepEqual(state.gear.slice(0, 3), [0, 0, 0]);
    assert.deepEqual(state.ledger[0].ids, [5, 8]);
    console.log(
      engine.name(),
      fallback ? "IndexedDB" : "Web Locks",
      state.ledger[0],
      state.party[0].xp,
    );
  } finally {
    await b.close();
  }
}
