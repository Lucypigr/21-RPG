// Two live browser tabs compete for the same rank with enough currency for both.
import { chromium, webkit } from "playwright";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const key = "fatecards-act1-v1";
const url = process.argv[2] || "http://127.0.0.1:4173/";
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  try {
    const ctx = await browser.newContext({
      hasTouch: true,
      isMobile: true,
      viewport: { width: 390, height: 844 },
    });
    const tabs = [await ctx.newPage(), await ctx.newPage()];
    const fixture = JSON.parse(
      readFileSync(process.env.SNAP + "/1-32.json", "utf8"),
    );
    fixture.growth.earned = 28;
    await tabs[0].goto(url);
    await tabs[0].evaluate(
      ([k, s]) => localStorage.setItem(k, JSON.stringify(s)),
      [key, fixture],
    );
    await Promise.all(
      tabs.map(async (p) => {
        await p.goto(url);
        await p.locator('[data-act="new"]').tap();
        await p.locator(".growth summary").tap();
        await p.locator('[data-act="upgrade:1"]').scrollIntoViewIfNeeded();
      }),
    );
    // A storage event can navigate the other tab before its queued input.
    const attempts = await Promise.allSettled(
      tabs.map((p) =>
        p.locator('[data-act="upgrade:1"]').tap({ timeout: 3000 }),
      ),
    );
    assert(attempts.some((t) => t.status === "fulfilled"));
    for (const p of tabs) {
      await p.reload();
      const r = await p.evaluate(
        (k) => JSON.parse(localStorage.getItem(k)),
        key,
      );
      assert.deepEqual(r, {
        ...fixture,
        growth: { ...fixture.growth, rank: 1 },
        rev: fixture.rev + 1,
      });
    }
    console.log(
      engine.name(),
      "PASS simultaneous purchase: one debit, one revision",
      attempts.map((t) => t.status),
    );
  } finally {
    await browser.close();
  }
}
