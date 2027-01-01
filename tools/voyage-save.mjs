// Supply the previous Pages build on a separate local port. Only a fresh browser profile is used.
import { webkit } from "playwright";
import assert from "node:assert/strict";
import { writeFileSync, mkdirSync } from "node:fs";
const [prev = "http://127.0.0.1:4300/", candidate = "http://127.0.0.1:4173/"] =
  process.argv.slice(2);
const b = await webkit.launch();
try {
  const p = await b.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  });
  p.setDefaultTimeout(16000);
  const key = "fatecards-act1-v1";
  const stored = (suffix = "") =>
    p.evaluate((k) => localStorage.getItem(k), key + suffix);
  const tap = async (a) => {
    await p
      .locator('[data-act="' + a + '"]')
      .first()
      .tap();
    await p.waitForTimeout(180);
  };
  console.log(
    "prior",
    await (await p.request.get(prev + "version.txt")).text(),
  );
  await p.goto(prev + "?seed=217");
  for (const a of [
    "new",
    "length",
    "start:0",
    "team",
    "gear:1:0",
    "back",
    "wager",
    "deal",
  ])
    await tap(a);
  await p.locator("[data-act=stand]").waitFor();
  const hand = await stored();
  const original = JSON.parse(hand);
  assert.equal(original.phase, "hand");
  assert(!original.voyage);
  mkdirSync("evidence", { recursive: true });
  writeFileSync("evidence/070-hand.json", hand);
  await p.goto(candidate);
  await p.evaluate(([k, v]) => localStorage.setItem(k, v), [key, hand]);
  await p.reload();
  await tap("continue");
  assert.equal(await stored(), hand);
  await p.screenshot({ path: "evidence/071-continued.png" });
  await tap("stand");
  await tap("pick:0");
  const after = await stored();
  const r = JSON.parse(after);
  assert.equal(r.gold, original.gold);
  assert.equal(r.party.length, 2);
  assert.deepEqual(r.gear, original.gear);
  assert(!r.voyage);
  await p.reload();
  await tap("new");
  await tap("start:1");
  assert(JSON.parse(await stored()).voyage);
  assert.equal(await stored("-before-g03"), after);
  assert.equal(await stored("-before-growth"), hand);
  console.log(
    "PASS paid 0.7.0 hand, no re-charge, equipment, backup of short save before new expedition",
  );
} finally {
  await b.close();
}
