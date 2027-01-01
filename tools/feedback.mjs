import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
import { readFileSync, mkdirSync } from "node:fs";
const [engine = "chromium", url = "http://127.0.0.1:4173/"] =
  process.argv.slice(2);
const b = await { webkit, chromium }[engine].launch();
const dir = "evidence/feedback-" + engine;
mkdirSync(dir, { recursive: true });
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(15000);
  const tap = async (a) => {
    await p
      .locator('[data-act="' + a + '"]')
      .first()
      .tap();
    await p.waitForTimeout(160);
  };
  const pref = async (k) => {
    await p.locator('[data-pref="' + k + '"]').tap();
    await p.waitForTimeout(90);
  };
  const shot = async (a) => {
    await p.waitForTimeout(300);
    await p.screenshot({ path: dir + "/" + a + ".png" });
  };
  await p.goto(url);
  await p.emulateMedia({ reducedMotion: "reduce" });
  await tap("settings");
  assert(await p.locator("[data-pref=shake]").isDisabled());
  assert(await p.locator("[data-pref=reduce]").isDisabled());
  const capability = await p.evaluate(
    () => typeof navigator.vibrate === "function",
  );
  assert.equal(await p.locator("[data-pref=rumble]").isDisabled(), !capability);
  console.log("Vibration API", capability);
  await shot("reduced");
  await pref("close");
  await tap("new");
  await tap("start:0");
  await tap("go");
  await p.waitForSelector("canvas");
  assert(!["行進中", "再出發"].includes(await p.locator("#clock").innerText()));
  await tap("settings");
  const clock = await p.locator("#clock").innerText();
  await pref("music");
  await pref("effects");
  await pref("master");
  assert.equal(await p.locator("#clock").innerText(), clock);
  await pref("close");
  await p.waitForTimeout(650);
  assert.notEqual(await p.locator("#clock").innerText(), clock);
  await p.reload();
  await tap("settings");
  for (const [k, v] of [
    ["music", "true"],
    ["effects", "false"],
    ["master", "false"],
  ])
    assert.equal(
      await p.locator("[data-pref=" + k + "]").getAttribute("aria-checked"),
      v,
    );
  await pref("effects");
  await pref("music");
  await pref("master");
  await pref("close");
  await p.emulateMedia({ reducedMotion: "no-preference" });
  const key = "fatecards-act1-v1";
  const data = JSON.parse(readFileSync("tests/saves/map4.json"));
  const load = async (data) => {
    await p.evaluate(
      ([key, data]) => localStorage.setItem(key, JSON.stringify(data)),
      [key, data],
    );
    await p.reload();
    await tap("continue");
  };
  if (engine === "chromium") {
    for (let k = 10; k < 25; k++) {
      Object.assign(data.party[0], { k: k % 5, xp: 520, path: [], q: k % 4 });
      await load(data);
      await tap("team");
      assert.equal(await p.locator(".routecard").count(), 3);
      await tap("previewJob:" + k);
      await p.locator(".showcase").scrollIntoViewIfNeeded();
      await shot("route" + k);
      await tap("promote:1:" + k);
      await p.waitForFunction(
        ([key, k]) => JSON.parse(localStorage.getItem(key)).party[0].k === k,
        [key, k],
      );
    }
  }
  const fixture = structuredClone(data);
  fixture.party = fixture.party.slice(0, 1);
  fixture.slots = fixture.slots.map((i) => (i === 1 || i < 0 ? i : 0));
  fixture.gear = fixture.gear.map((i) => (i > 0 ? 0 : i));
  Object.assign(fixture.party[0], { xp: 0, k: 1, path: [], q: 0 });
  await load(fixture);
  await tap("go");
  await p.waitForSelector("canvas");
  await tap("speed");
  await tap("speed");
  await p.waitForSelector(".defeat", { timeout: 60000 });
  await shot("defeat");
  await tap("new");
  await tap("start:2");
  await p.waitForSelector(".map");
  assert.equal(
    await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).node, key),
    0,
  );
  assert.deepEqual(errors, []);
  console.log("PASS", engine);
} finally {
  await b.close();
}
