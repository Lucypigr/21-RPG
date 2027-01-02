import { chromium, webkit } from "playwright";
import { readFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const [engine = "chromium", url = "http://127.0.0.1:4173/"] =
  process.argv.slice(2);
const b = await { chromium, webkit }[engine].launch();
const dir =
  "evidence/gold-" + engine + (url.startsWith("https") ? "-live" : "");
mkdirSync(dir, { recursive: true });
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const key = "fatecards-act1-v1";
  const data = () =>
    p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
  const button = (a) => p.locator('[data-act="' + a + '"]').first();
  const tap = async (a) => {
    await button(a).tap();
    await p.waitForTimeout(180);
  };
  const shot = async (x) => {
    await p.waitForTimeout(300);
    await p.screenshot({ path: dir + "/" + x + ".png" });
  };
  const chips = async (text) => {
    await p.getByRole("button", { name: text, exact: true }).tap();
    await p.waitForTimeout(160);
  };
  await p.goto(url + "?seed=382");
  await tap("new");
  await tap("start:0");
  await tap("team");
  await tap("gear:1:0");
  await tap("back");
  const initial = await data();
  await tap("wager");
  await shot("open");
  assert.deepEqual(await p.locator(".payout b").allTextContents(), [
    "85%",
    "14%",
    "0.9%",
    "0.1%",
  ]);
  for (const text of ["+5", "+1", "−1", "最低", "全押"]) await chips(text);
  await tap("points:21");
  assert.deepEqual(await data(), initial);
  assert.equal(await button("deal").textContent(), "下注 20 金");
  const rates = (await p.locator(".payout b").allTextContents()).map((s) =>
    parseFloat(s),
  );
  assert(
    Math.abs(rates.reduce((a, b) => a + b) - 100) < 0.001 &&
      rates[3] > 3 &&
      rates[3] < 24,
  );
  await shot("all");
  await tap("back");
  assert.deepEqual(await data(), initial);
  await tap("wager");
  await chips("全押");
  await tap("deal");
  const paid = await data();
  assert.equal(paid.gold, 0);
  assert.equal(paid.stake, 20);
  assert.equal(paid.draws, 1);
  await p.reload();
  await tap("playMenu");
  await tap("continue");
  assert.deepEqual(await data(), paid);
  await shot("hand");
  while ((await data()).phase === "hand") await tap("draw");
  const bust = await data();
  assert.equal(bust.fails, 1);
  assert.equal(bust.gold, 0);
  assert.equal(bust.hands, 1);
  assert(await button("wager").isDisabled());
  await shot("bust");
  await tap("go");
  await p.waitForSelector("canvas");
  await tap("speed");
  await tap("speed");
  await p.waitForSelector(".stats", { timeout: 60000 });
  const won = await data();
  assert.equal(won.gold, 20);
  assert.equal(won.hands, 0);
  await shot("win");
  await tap("replay");
  await p.waitForSelector("canvas");
  await tap("speed");
  await tap("speed");
  await p.waitForSelector(".stats", { timeout: 60000 });
  assert.deepEqual(await data(), won);
  await tap("next");
  await tap("wager");
  await shot("reset");
  const old = JSON.parse(readFileSync("tests/saves/map4.json", "utf8"));
  old.gold = 6;
  old.tickets = 3;
  await p.evaluate(
    ([k, v]) => localStorage.setItem(k, JSON.stringify(v)),
    [key, old],
  );
  await p.reload();
  await tap("playMenu");
  await tap("continue");
  await tap("fire");
  await tap("challenge");
  const migrated = await data();
  assert.equal(migrated.gold, 15);
  assert(!("tickets" in migrated));
  assert.deepEqual(
    await p.evaluate(
      (k) => JSON.parse(localStorage.getItem(k + "-before-wager")),
      key,
    ),
    old,
  );
  await p.reload();
  await tap("playMenu");
  await tap("continue");
  await tap("fire");
  await tap("challenge");
  assert.equal((await data()).gold, 15);
  assert.deepEqual(errors, []);
  console.log("PASS", engine, url, {
    rates,
    bust: bust.note,
    won: won.gold,
    migrated: migrated.gold,
  });
} finally {
  await b.close();
}
