import { chromium, webkit } from "playwright";
import { mkdirSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";
const engine = process.argv[2] || "webkit",
  base = process.argv[3] || "http://127.0.0.1:4173/";
const dir =
  "evidence/growth-" + engine + (base.startsWith("https") ? "-public" : "");
mkdirSync(dir, { recursive: true });
const b = await { webkit, chromium }[engine].launch();
try {
  const p = await b.newPage({
    viewport:
      engine === "webkit"
        ? { width: 320, height: 568 }
        : { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  p.setDefaultTimeout(18000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const key = "fatecards-act1-v1";
  const state = async (suffix = "") =>
    p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key + suffix);
  const el = (a) => p.locator('[data-act="' + a + '"]').first();
  const tap = async (...actions) => {
    for (const a of actions) {
      console.log(a);
      await el(a).tap();
      await p.waitForTimeout(230);
    }
  };
  const snap = async (name) => {
    await p.waitForTimeout(250);
    await p.screenshot({ path: dir + "/" + name + ".png" });
    assert(
      await p.evaluate(
        () => document.querySelector("main").scrollWidth <= innerWidth + 1,
      ),
    );
  };
  const inject = async (s) => {
    await p.evaluate(
      ([k, s]) => localStorage.setItem(k, JSON.stringify(s)),
      [key, s],
    );
    await p.reload();
  };
  const open = async () => {
    await p.locator(".growth summary").tap();
    await p.waitForTimeout(350);
  };
  await p.goto(base + "?seed=261");
  await tap("new");
  assert.equal(await p.locator(".growth").count(), 0);
  await tap("start:0", "wager", "deal", "draw");
  await el("pick:0").waitFor();
  const offers = (await state()).offers;
  assert(
    offers.length === 3 &&
      offers.every((h) => h.q === 3 && h.xp === 0 && h.extra.length === 1),
  );
  await snap("legend");
  await tap("pick:0", "team", "select:" + offers[0].id);
  await p
    .locator(".detail")
    .evaluate((e) => e.scrollIntoView({ block: "start" }));
  await snap("hero");
  const old = JSON.parse(readFileSync("tests/saves/goal2-eight.json"));
  await inject(old);
  await tap("playMenu");
  await tap("continue", "team", "lock:1");
  const migrated = await state();
  assert.deepEqual(await state("-before-growth"), old);
  assert(migrated.party.every((h) => !h.extra?.length));
  assert.deepEqual(migrated.gear, old.gear);
  assert.deepEqual(migrated.streams, old.streams);
  await p.reload();
  await tap("playMenu");
  await tap("continue");
  assert.deepEqual(await state(), migrated);
  const final = JSON.parse(readFileSync(process.env.SNAP + "/1-32.json"));
  assert.deepEqual(final.growth, { version: 1, rank: 0, earned: 8 });
  await inject(final);
  await tap("playMenu");
  await tap("continue", "road:0", "take:0", "go");
  await p.waitForSelector("#arena canvas");
  await tap("speed", "speed");
  await p.waitForSelector(".stats", { timeout: 120000 });
  const paid = await state();
  assert.equal(paid.phase, "won");
  assert.equal(paid.growth.earned, 10);
  await snap("victory");
  await tap("replay");
  await p.waitForSelector("#arena canvas");
  await tap("speed", "speed");
  await p.waitForSelector(".stats", { timeout: 120000 });
  assert.deepEqual(await state(), paid);
  await tap("new");
  await open();
  await el("upgrade:1").scrollIntoViewIfNeeded();
  await snap("available");
  await el("upgrade:1").evaluate((e) => {
    e.click();
    e.click();
  });
  await p.waitForFunction(
    (k) => JSON.parse(localStorage.getItem(k)).growth.rank === 1,
    key,
  );
  const bought = await state();
  assert.deepEqual(bought.growth, { version: 1, rank: 1, earned: 10 });
  assert.equal(bought.rev, paid.rev + 1);
  assert.deepEqual(bought.party, paid.party);
  assert.equal(bought.shards, paid.shards);
  await p.reload();
  await tap("playMenu", "new", "start:1", "wager", "deal", "draw");
  await el("pick:0").waitFor();
  assert((await state()).offers.every((h) => h.xp === 25));
  await snap("rank2");
  await tap("pick:0", "team");
  await open();
  assert(await el("upgrade:2").isDisabled());
  // Synthetic account at the second purchase threshold. Do not credit any live account.
  const fixture = await state();
  fixture.growth.earned = 28;
  await inject(fixture);
  await tap("playMenu");
  await tap("continue", "team");
  await open();
  await tap("upgrade:2");
  assert.equal((await state()).growth.rank, 2);
  await open();
  await p
    .locator(".growth")
    .evaluate((e) => e.scrollIntoView({ block: "center" }));
  await snap("maximum");
  assert.equal(await p.locator("[data-act^='upgrade:']").count(), 0);
  await p.reload();
  await tap("playMenu", "new", "start:2", "wager", "deal", "draw");
  await el("pick:0").waitFor();
  assert((await state()).offers.every((h) => h.xp === 60 && h.initial === 60));
  assert.deepEqual(errors, []);
  console.log(
    "PASS migration, final reward, replay, permanent shop, reload, future summons",
  );
} finally {
  await b.close();
}
