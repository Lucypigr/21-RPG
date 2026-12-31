import { chromium, webkit } from "playwright";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const [engine = "chromium", url = "http://127.0.0.1:4173/", width = "390"] =
  process.argv.slice(2);
const browser = await { chromium, webkit }[engine].launch();
const w = Number(width),
  size = { width: w, height: w === 320 ? 568 : 844 };
const record = process.env.TRIAL_VIDEO;
const tag = (url.startsWith("https") ? "live" : "local") + "-" + engine + w;
const original = {
  "fatecards-act1-v1": readFileSync("tests/saves/map4.json", "utf8"),
  "fc-muted": "1",
  "fatecards-act1-v1-before-field": "original backup",
};
try {
  const ctx = await browser.newContext({
    viewport: size,
    isMobile: true,
    hasTouch: true,
    ...(record ? { recordVideo: { dir: "evidence", size } } : {}),
  });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.addInitScript((entries) => {
    if (!sessionStorage.seeded) {
      for (const [k, v] of Object.entries(entries)) localStorage.setItem(k, v);
      sessionStorage.seeded = "yes";
    }
  }, original);
  const check = async () =>
    assert.deepEqual(await p.evaluate(() => ({ ...localStorage })), original);
  const el = (a) => p.locator('[data-act="' + a + '"]').first();
  const tap = (a) => el(a).tap();
  const shot = (n) =>
    p.screenshot({ path: "evidence/trial-" + tag + "-" + n + ".png" });
  await p.goto(url + "?trial=solo");
  for (const scenario of ["solo", "eight"]) {
    const n = scenario === "solo" ? 1 : 8;
    await el("go").waitFor();
    assert.equal(await p.locator(".field button.pawn").count(), n);
    await shot(scenario);
    const box = await el("go").boundingBox();
    assert(box.y + box.height <= size.height + 1 && box.height >= 44);
    await tap("mute");
    await tap("pawn:1");
    await el("done").waitFor();
    await tap("done");
    await tap("go");
    await p.waitForFunction(() =>
      document.querySelector("#meter")?.textContent.includes("FPS"),
    );
    assert.equal(await p.locator(".vital").count(), n);
    await tap("pause");
    const clock = await p.locator("#clock").innerText();
    await p.waitForTimeout(300);
    assert.equal(await p.locator("#clock").innerText(), clock);
    await tap("pause");
    await p.waitForFunction(
      (t) => parseFloat(document.querySelector("#clock")?.textContent) >= t,
      n === 1 ? 2 : 6,
    );
    await shot(scenario + "-battle");
    await tap("speed");
    await tap("speed");
    await p.waitForSelector(".stats", { timeout: 90000 });
    const stats = await p.locator(".report small").first().innerText();
    console.log(tag, scenario, stats);
    assert.match(stats, /\d+\.\d FPS.*P95 \d+ ms/);
    await shot(scenario + "-report");
    await check();
    if (n === 1) {
      await tap("retryTrial");
      await el("swapTrial").waitFor();
      await tap("swapTrial");
      await p.waitForURL("**/?trial=eight");
    }
  }
  await tap("home");
  await el("continue").waitFor();
  await check();
  await tap("continue");
  await el("go").waitFor();
  await check();
  assert.deepEqual(errors, []);
  await ctx.close();
  if (record) await p.video().saveAs("evidence/trial-" + tag + ".webm");
  console.log("PASS", tag);
} finally {
  await browser.close();
}
