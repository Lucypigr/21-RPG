import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 320, height: 568 },
    hasTouch: true,
    isMobile: true,
  });
  const tap = async (a) => {
    const writes = /^(lock|gear|bench|draw|deal|pick|stand)(:|$)/.test(a);
    const rev = writes ? (await state()).rev : null;
    await page.locator('[data-act="' + a + '"]').tap();
    if (writes)
      await page.waitForFunction(
        (prev) =>
          JSON.parse(localStorage.getItem("fatecards-act1-v1")).rev > prev,
        rev,
        { timeout: 5000 },
      );
    else if (a.startsWith("start:")) await page.locator(".map").waitFor();
  };
  const state = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("fatecards-act1-v1")));
  await page.goto("http://127.0.0.1:4173/?seed=2");
  await tap("new");
  await tap("start:2");
  await tap("wager");
  await tap("deal");
  while (Number(await page.locator(".score strong").textContent()) < 18) {
    assert.equal(
      await page.locator(".primary").getAttribute("data-act"),
      "draw",
    );
    await tap("draw");
  }
  assert.equal(await page.locator(".score strong").textContent(), "20");
  assert.equal(
    await page.locator(".primary").getAttribute("data-act"),
    "stand",
  );
  assert.deepEqual(await page.locator(".odds b").allTextContents(), [
    "50%",
    "40%",
    "9%",
    "1%",
  ]);
  const button = await page.locator(".primary").boundingBox();
  assert(button.y + button.height <= 568 && button.height >= 44);
  await page.waitForTimeout(500);
  await page.screenshot({ path: "evidence/hand20.png" });
  await tap("stand");
  await tap("pick:0");
  await tap("team");
  await tap("lock:1");
  assert((await state()).party[0].locked);
  await tap("gear:1:0");
  assert.equal((await state()).gear[0], 1);
  await tap("gear:1:0");
  assert.equal((await state()).gear[0], 0);
  await tap("lock:1");
  assert(!(await state()).party[0].locked);
  await tap("bench:1");
  assert(!(await state()).slots.includes(1));
  await tap("select:1");
  await tap("deploy:1");
  const rect = await page.locator(".field").boundingBox();
  await page.touchscreen.tap(
    rect.x + rect.width * 0.33,
    rect.y + rect.height * 0.8,
  );
  await page.waitForFunction(() =>
    JSON.parse(localStorage.getItem("fatecards-act1-v1")).slots.includes(1),
  );
  assert.equal((await state()).slots[0], 1);
  console.log(
    "PASS seed 2: 20, rates, stand, pick, lock, equip, remove, unlock, bench and restore",
  );
} finally {
  await browser.close();
}
