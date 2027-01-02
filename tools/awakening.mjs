// This snapshot is a branch-selection fixture. Regular play is exercised in play.mjs.
import { readFileSync } from "node:fs";
import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
const key = "fatecards-act1-v1",
  data = JSON.parse(readFileSync("tests/saves/map4.json"));
// Put the v1 party before two playable fights so each specialization can be practiced.
data.node = 0;
data.embers = 4;
data.party[0].xp = 680;
const small = process.argv[2] === "webkit";
const b = await (small ? webkit : chromium).launch();
try {
  const p = await b.newPage({
    viewport: small ? { width: 320, height: 568 } : { width: 375, height: 667 },
    isMobile: true,
    hasTouch: true,
  });
  await p.goto(process.argv[3] || "http://127.0.0.1:4173/");
  await p.evaluate(
    ([k, s]) => localStorage.setItem(k, s),
    [key, JSON.stringify({ ...data, gold: 6 })],
  );
  await p.reload();
  const tap = async (a) => {
    await p
      .locator('[data-act="' + a + '"]')
      .first()
      .tap();
    if (/^(camp|branch|consume)/.test(a)) await p.waitForTimeout(600);
  };
  const state = () =>
    p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
  const shot = async (name) => {
    await p.waitForTimeout(400);
    assert(
      await p.evaluate(
        () => document.querySelector("main").scrollWidth <= innerWidth + 1,
      ),
    );
    await p.screenshot({
      path: "evidence/" + (small ? "small-" : "") + name + ".png",
    });
  };
  for (const a of ["playMenu", "continue", "team", "book"]) await tap(a);
  assert.equal(await p.locator(".pages > div > .wanderer").count(), 20);
  assert.equal(await p.locator(".pages .veteran").count(), 30);
  await shot("guide");
  for (const a of [
    "team",
    "inherit",
    "material:5",
    "material:8",
    "material:11",
    "material:12",
    "review",
  ])
    await tap(a);
  await shot("batch");
  await tap("arm");
  await tap("consume");
  await tap("close");
  assert.equal((await state()).party[0].xp, 850);
  assert.equal(
    await p.evaluate((k) => localStorage.getItem(k + "-before-career"), key),
    JSON.stringify({ ...data, gold: 6 }),
  );
  await tap("previewJob:13");
  await shot("guard-preview");
  await p.waitForTimeout(450);
  await shot("guard-still");
  await p.locator('[data-act="promote:1:13"]').scrollIntoViewIfNeeded();
  await shot("guard-confirm");
  await tap("promote:1:13");
  await p.waitForTimeout(600);
  for (const a of [1, 2, 1]) {
    await p.locator('[data-act="branch:1:1"]').scrollIntoViewIfNeeded();
    await shot("level" + ((await state()).party[0].path?.length || 0));
    await tap("branch:1:" + a);
    if ((await state()).party[0].path.length < 3) {
      assert.equal(await p.locator('[data-act="branch:1:1"]').count(), 0);
      for (const action of ["back", "go", "speed", "speed"]) await tap(action);
      await p.waitForSelector(".stats", { timeout: 80000 });
      await tap("next");
      await tap("team");
    }
  }
  assert.deepEqual((await state()).party[0].path, [1, 2, 1]);
  assert(await p.locator("[data-act=inherit]").isDisabled());
  assert.equal(
    await p.evaluate(
      (k) => JSON.parse(localStorage.getItem(k + "-before-g02")).party[0].xp,
      key,
    ),
    680,
  );
  await p.reload();
  await tap("playMenu");
  await tap("continue");
  await tap("team");
  assert(await p.locator(".powers .facts").isVisible());
  await shot("awakened");
  assert.deepEqual((await state()).party[0].path, [1, 2, 1]);
  console.log("PASS book, XP cap, sequential skill choices, v1 backup, reload");
} finally {
  await b.close();
}
