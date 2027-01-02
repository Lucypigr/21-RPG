import { webkit } from "playwright";
import assert from "node:assert/strict";
const [
  old = "http://127.0.0.1:4493/hero-v2/",
  preview = "http://127.0.0.1:4493/map-v3/",
] = process.argv.slice(2);
const b = await webkit.launch();
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const key = "hero-v2:fatecards-act1-v1",
    pk = "hero-v2:fatecards-eternal-v1";
  const data = (k) => p.evaluate((k) => localStorage.getItem(k), k);
  const tap = async (a) => {
    await p
      .locator('[data-act="' + a + '"]')
      .first()
      .tap();
    await p.waitForTimeout(180);
  };
  await p.goto(old);
  await tap("new");
  await tap("start:0");
  await tap("wager");
  await tap("deal");
  const raw = await data(key),
    w = JSON.parse(await data(pk));
  assert.equal(JSON.parse(raw).trace.atlas, undefined);
  // A wallet with one card skill and 20 unspent points; no change to the run.
  w.earned = 40;
  w.owned = [0];
  await p.evaluate(
    ([k, v]) => localStorage.setItem(k, JSON.stringify(v)),
    [pk, w],
  );
  await p.goto(preview);
  await tap("eternal");
  const m = await p.locator('[data-act="node:15"]').boundingBox();
  await p.mouse.move(m.x + m.width / 2, m.y + m.height / 2);
  await p.mouse.down();
  await p.waitForTimeout(650);
  await p.mouse.up();
  await tap("buyMark:15");
  await p.reload();
  assert.deepEqual(
    JSON.parse(await data("map-v3:fatecards-eternal-v1")).owned,
    [0, 15],
  );
  await tap("playMenu");
  await tap("continue");
  const s = JSON.parse(raw);
  if (s.phase === "offer") await tap("pick:0");
  else await tap("stand");
  const v = JSON.parse(await data("map-v3:fatecards-act1-v1"));
  assert.equal(v.seed, s.seed);
  assert.equal(v.gold, s.gold);
  assert.deepEqual(v.trace.skills, []);
  assert.equal(await data("map-v3:fatecards-act1-v1" + "-before-map"), raw);
  await p.goto(old);
  await tap("playMenu");
  await tap("continue");
  assert.equal(await data(key), raw);
  assert.deepEqual(JSON.parse(await data(pk)), w);
  console.log(
    "PASS V2 hand, previous wallet, purchase, isolation, backup, re-open V2",
  );
} finally {
  await b.close();
}
