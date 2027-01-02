import { chromium, webkit } from "playwright";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { forms } from "../src/core/mastery.ts";
const [engine = "chromium", url = "http://127.0.0.1:4495/classes-50/"] =
  process.argv.slice(2);
const dir =
  "evidence/classes-" + engine + (url.startsWith("https") ? "-live" : "");
mkdirSync(dir, { recursive: true });
const browser = await { chromium, webkit }[engine].launch();
const size =
  engine === "webkit"
    ? { width: 320, height: 568 }
    : { width: 390, height: 844 };
const context = await browser.newContext({
  viewport: size,
  hasTouch: true,
  isMobile: true,
  ...(process.env.VIDEO ? { recordVideo: { dir, size } } : {}),
});
const p = await context.newPage(),
  errors = [];
p.setDefaultTimeout(5500);
p.on("pageerror", (e) => {
  console.error(e);
  errors.push(e.message);
});
p.on("response", (r) => {
  if (r.status() >= 400) errors.push(r.url());
});
const tap = async (a) => {
  console.log(a);
  await p
    .locator('[data-act="' + a + '"]')
    .first()
    .tap();
  await p.waitForTimeout(110);
};
const shot = async (n) => {
  await p.waitForTimeout(180);
  await p.screenshot({ path: dir + "/" + n + ".png" });
  assert(
    await p.evaluate(
      () => document.querySelector("main").scrollWidth <= innerWidth + 1,
    ),
  );
};
const key = "classes-50:fatecards-act1-v1",
  state = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
try {
  const s = JSON.parse(readFileSync("evidence/hero-saves/8.json"));
  for (const [i, id] of s.slots.entries()) {
    const h = s.party.find((a) => a.id === id);
    const choice = forms.find(
      (a) => a[0] === [120, 109, 103, 117, 119, 110, 106, 127][i],
    );
    Object.assign(h, {
      k: choice[1],
      xp: 850,
      path: [1, 1, 1],
      hurt: false,
      practice: false,
    });
    if (i) h.mastery = choice[0];
  }
  await p.addInitScript((s) => {
    if (localStorage.getItem("map-v3:fatecards-act1-v1")) return;
    localStorage.setItem("map-v3:fatecards-act1-v1", JSON.stringify(s));
    localStorage.setItem(
      "map-v3:fatecards-eternal-v1",
      JSON.stringify({
        version: 1,
        earned: 990,
        owned: s.trace.skills,
        seed: s.seed,
        active: s.trace.id,
      }),
    );
  }, s);
  await p.goto(url);
  for (const a of [
    "playMenu",
    "continue",
    "team",
    "select:1",
    "previewJob:120",
  ])
    await tap(a);
  await shot("compare");
  await tap("master:1:120");
  await shot("master");
  await tap("escort:1:5");
  assert.equal((await state()).party[0].escort, 5);
  await p.reload();
  for (const a of ["playMenu", "continue"]) await tap(a);
  assert.equal((await state()).party[0].mastery, 120);
  assert.deepEqual(
    await p.evaluate(() =>
      JSON.parse(localStorage.getItem("map-v3:fatecards-act1-v1")),
    ),
    s,
  );
  assert.equal(
    await p.evaluate(() => localStorage.getItem("fatecards-act1-v1")),
    null,
  );
  await shot("squad");
  await tap("go");
  await p.waitForSelector("#arena canvas");
  for (let i = 0; i < 18; i++) {
    await p.waitForTimeout(165);
    await shot("fight" + String(i).padStart(2, "0"));
  }
  await p.waitForSelector(".stats", { timeout: 90000 });
  await shot("report");
  assert.deepEqual(errors, []);
  await context.close();
  if (process.env.VIDEO) await p.video().saveAs(dir + "/classes.webm");
  console.log("PASS", size);
} finally {
  await browser.close();
}
