import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch();
try {
  for (const reducedMotion of ["reduce", "no-preference"]) {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion,
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const button = (a) => p.locator('[data-act="' + a + '"]').first();
    const state = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem("fatecards-act1-v1")));
    await p.addInitScript(() => {
      localStorage.setItem(
        "fc-preferences-v1",
        JSON.stringify({ effects: false, rumble: false, shake: false }),
      );
      window.starts = 0;
      const start = OscillatorNode.prototype.start;
      OscillatorNode.prototype.start = function (...args) {
        window.starts++;
        return start.apply(this, args);
      };
    });
    await p.goto("http://127.0.0.1:4173/?seed=1");
    for (const a of ["new", "start:0", "wager"]) await button(a).tap();
    const double = async (a) =>
      button(a).evaluate((el) => {
        el.click();
        el.click();
      });
    await double("deal");
    await button("pick:2").waitFor();
    const paid = await state();
    assert.equal(paid.gold, 18);
    assert.equal(paid.draws, 1);
    assert.equal(paid.offers.length, 3);
    if (reducedMotion === "reduce")
      assert.equal(await p.locator(".flight").count(), 0);
    await double("pick:2");
    await button("wager").waitFor();
    const joined = await state();
    assert.equal(joined.party.length, 2);
    assert.equal(joined.party[1].id, paid.offers[2].id);
    assert.equal(joined.gold, 18);
    await button("skipFX").tap();
    await p.waitForTimeout(1400);
    assert.deepEqual(await state(), joined);
    assert.equal(await p.locator(".summonFX,.flight").count(), 0);
    assert.equal(await p.evaluate(() => window.starts), 0);
    await p.reload();
    await button("continue").tap();
    await button("wager").waitFor();
    assert.deepEqual(await state(), joined);
    assert.deepEqual(errors, []);
    console.log("PASS double deal/pick, muted, skip, reload", reducedMotion);
    await p.close();
  }
} finally {
  await b.close();
}
