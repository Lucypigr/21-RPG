import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
const [engine = "chromium", url = "http://127.0.0.1:4381/"] =
  process.argv.slice(2);
const dir =
  "evidence/earn-" + engine + (url.startsWith("https") ? "-live" : "");
mkdirSync(dir, { recursive: true });
const b = await { chromium, webkit }[engine].launch(),
  size = { width: 390, height: 844 },
  ctx = await b.newContext({
    viewport: size,
    isMobile: true,
    hasTouch: true,
    ...(process.env.VIDEO ? { recordVideo: { dir, size } } : {}),
  });
const page = await ctx.newPage(),
  errors = [];
page.setDefaultTimeout(12000);
const pk = "fatecards-eternal-v1",
  key = "fatecards-act1-v1";
const read = (k) =>
  page.evaluate((k) => JSON.parse(localStorage.getItem(k)), k);
const button = (p, a) => p.locator('[data-act="' + a + '"]').first();
async function tap(...actions) {
  for (const a of actions) {
    await button(page, a).tap();
    await page.waitForTimeout(90);
  }
}
const shot = async (n) => {
  await page.waitForTimeout(350);
  await page.screenshot({ path: dir + "/" + n + ".png" });
};
page.on("pageerror", (e) => errors.push(e.message));
try {
  await page.goto(url);
  await shot("home0");
  assert.equal(await button(page, "eternal").count(), 0);
  let earned = 0,
    runs = 0;
  while (earned < 20 && runs < 4) {
    runs++;
    if (runs > 1) await tap("playMenu");
    await tap("new", "length", "start:0");
    assert.equal((await read(pk)).earned, earned);
    for (let i = 0; i < 5; i++) {
      const s = await read(key);
      await tap("go");
      if (s.node === 3) continue;
      await tap("speed", "speed");
      await page.locator(".report").waitFor({ timeout: 40000 });
      if ((await read(key)).phase !== "report") break;
      await tap("next");
    }
    if (runs === 1) {
      await page.locator(".intro").waitFor();
      await page.waitForTimeout(920);
      await shot("unlock");
      await tap("understood");
    } else assert.equal(await page.locator(".intro").count(), 0);
    await shot("award" + runs);
    const r = await read(key);
    assert(r.trace.receipt[3] >= 5 && r.trace.receipt[3] <= 15);
    earned += r.trace.receipt[3];
    assert.equal((await read(pk)).earned, earned);
    console.log("settled", runs, r.phase, r.node, r.trace.receipt, earned);
    await tap("home");
  }
  await shot("home1");
  await page.reload();
  const p2 = await ctx.newPage();
  await p2.goto(url);
  for (const p of [page, p2]) {
    await button(p, "eternal").tap();
    const mark = button(p, "node:0");
    await mark.waitFor();
    const m = await mark.boundingBox();
    await p.mouse.move(m.x + m.width / 2, m.y + m.height / 2);
    await p.mouse.down();
    await p.waitForTimeout(610);
    await p.mouse.up();
    await button(p, "buyMark:0").waitFor();
  }
  await shot("confirm");
  await Promise.allSettled(
    [page, p2].map((p) => button(p, "buyMark:0").evaluate((e) => e.click())),
  );
  await page.waitForTimeout(800);
  await p2.close();
  assert.deepEqual((await read(pk)).owned, [0]);
  assert.equal((await read(pk)).earned, earned);
  await page.reload();
  await tap("eternal");
  await shot("bought");
  assert.equal(await page.locator(".mark").count(), 5);
  await tap("home", "playMenu", "new", "start:0", "wager", "deal");
  for (let i = 0; i < 3 && (await read(key)).phase === "offer"; i++)
    await tap("pick:0", "wager", "deal");
  await tap("peek");
  await shot("peek");
  const h = await read(key);
  assert.equal(h.trace.seen, 1);
  assert.deepEqual(h.trace.skills, [0]);
  await tap("draw");
  const d = await read(key),
    pile = d.hand.length ? d.hand : d.discard;
  assert.equal(pile.at(-1), h.deck.at(-1));
  assert.equal(d.gold, h.gold);
  assert.deepEqual(errors, []);
  console.log(
    "PASS earned without fixtures, concurrent purchase, next run peek",
    earned - 20,
  );
} finally {
  await ctx.close();
  if (process.env.VIDEO) await page.video().saveAs(dir + "/earn.webm");
  await b.close();
}
