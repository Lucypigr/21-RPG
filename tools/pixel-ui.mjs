import { chromium, webkit } from "playwright";
import { mkdirSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";
const [
  url = "http://127.0.0.1:4501/after/",
  engine = "chromium",
  width = "390",
  dir = "evidence/pixel-" + engine + width,
] = process.argv.slice(2);
const w = Number(width),
  height = w === 320 ? 568 : w === 430 ? 932 : 844;
mkdirSync(dir, { recursive: true });
const b = await { chromium, webkit }[engine].launch();
const p = await b.newPage({
  isMobile: true,
  hasTouch: true,
  viewport: { width: w, height },
});
p.setDefaultTimeout(12000);
if (process.env.INSETS) {
  const session = await p.context().newCDPSession(p);
  await session.send("Emulation.setSafeAreaInsetsOverride", {
    insets: { top: 47, bottom: 34, left: 0, right: 0 },
  });
}
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("response", (r) => {
  if (r.status() >= 400) errors.push(r.url());
});
const tap = async (a) => {
  console.log(a);
  await p
    .locator('[data-act="' + a + '"]')
    .first()
    .tap();
  await p.waitForTimeout(155);
};
const shot = async (n) => {
  await p.waitForTimeout(220);
  await p.screenshot({ path: dir + "/" + n + ".png" });
  const overflow = await p.evaluate(() =>
    [
      ...document.querySelectorAll(
        "main,button,.sheet>section,.dock,.powers,dialog",
      ),
    ]
      .filter(
        (el) =>
          !el.matches(".pawn") &&
          el.clientWidth &&
          el.scrollWidth > el.clientWidth + 3,
      )
      .map((el) => [
        el.className,
        el.textContent.slice(0, 13),
        el.scrollWidth - el.clientWidth,
      ]),
  );
  if (overflow.length) console.log(n, JSON.stringify(overflow).slice(0, 350));
};
try {
  await p.goto(url + "?seed=2");
  await shot("home");
  await tap("settings");
  await shot("settings");
  await p.locator('[data-pref="close"]').tap();
  await tap("new");
  await shot("start");
  await tap("start:2");
  await shot("map");
  await tap("team");
  await shot("team");
  if (await p.locator(".moves summary").count()) {
    const hint = p.locator(".moves summary").first();
    await hint.tap();
    assert.equal(await p.locator(".moves details[open]").count(), 1);
    await hint.press("Enter");
    assert.equal(await p.locator(".moves details[open]").count(), 0);
    const box = await hint.boundingBox();
    await p.mouse.move(box.x + 10, box.y + 8);
    await p.mouse.down();
    await p.waitForTimeout(530);
    await p.mouse.up();
    assert.equal(await p.locator(".moves details[open]").count(), 1);
    await hint.tap();
  }
  await tap("book");
  await shot("book");
  await tap("team");
  await tap("back");
  await tap("wager");
  await shot("wager");
  await tap("deal");
  await p.waitForTimeout(1300);
  await shot("hand");
  const prefix = url.includes("pixel-ui/") ? "pixel-ui:" : "";
  const key = prefix + "fatecards-act1-v1";
  const state = () =>
    p.evaluate((key) => JSON.parse(localStorage.getItem(key)), key);
  while ((await state()).phase === "hand") {
    await tap(
      Number(await p.locator(".score strong").textContent()) < 18
        ? "draw"
        : "stand",
    );
    await p.waitForTimeout(850);
  }
  if ((await state()).phase === "offer") {
    await shot("offer");
    await tap("pick:0");
    await p.waitForTimeout(2000);
  }
  const data = JSON.parse(
    readFileSync("evidence/growth-quest-chromium-390/point18.json"),
  );
  await p.evaluate(
    ([k, s]) => localStorage.setItem(k, JSON.stringify(s)),
    [key, data],
  );
  await p.reload();
  await tap("playMenu");
  await tap("continue");
  await shot("route");
  await tap("road:0");
  await shot("reward");
  await p.locator('[data-act^="take:"]:enabled').first().tap();
  await p.waitForTimeout(300);
  await tap("team");
  await shot("advanced");
  if (url.includes("/pixel-ui/")) {
    const slot = p.locator(".gear button").first();
    await slot.scrollIntoViewIfNeeded();
    const width = await slot.evaluate((btn) => {
      const node = [...btn.childNodes].find(
        (n) => n.nodeType === 3 && n.textContent.trim(),
      );
      const r = document.createRange();
      r.selectNode(node);
      return r.getBoundingClientRect().width;
    });
    assert(width > 55, "equipment effect wrapped under icon");
    await shot("slots");
  }
  await tap("bag");
  await shot("gear");
  await tap("bag");
  await tap("previewJob:103");
  await shot("mastery");
  await tap("master:1:103");
  assert.equal((await state()).party.find((h) => h.id === 1).mastery, 103);
  await tap("back");
  await tap("go");
  await p.waitForSelector("#arena canvas");
  await p.waitForTimeout(2800);
  await shot("fight");
  await tap("speed");
  await tap("speed");
  await p.waitForSelector(".stats", { timeout: 65000 });
  await shot("report");
  if (url.includes("/pixel-ui/"))
    assert.deepEqual(
      await p.evaluate(() =>
        Object.keys(localStorage).filter(
          (k) => k.includes("fatecards-") && !k.startsWith("pixel-ui:"),
        ),
      ),
      [],
    );
  assert.deepEqual(errors, []);
  console.log("PASS");
} finally {
  await b.close();
}
