import { chromium, webkit } from "playwright";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const engine = process.argv[2] || "chromium",
  seed = 382,
  w = Number(process.argv[4] || 390);
const normal = process.env.NORMAL === "1";
const dir =
  (normal ? "evidence/normal-" : "evidence/career-") + engine + "-" + w;
mkdirSync(dir, { recursive: true });
const browser = await { chromium, webkit }[engine].launch();
try {
  const size = { width: w, height: w === 320 ? 568 : 844 };
  const context = await browser.newContext({
    viewport: size,
    hasTouch: true,
    isMobile: true,
    recordVideo: { dir, size },
  });
  const p = await context.newPage();
  p.setDefaultTimeout(16000);
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e);
    console.log(e);
  });
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const state = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem("fatecards-act1-v1")));
  const tap = async (a) => {
    const writes =
      /^(deal|stand|draw|pick|feed|go|gear|next|consume|branch|trade|favorite|promote)(:|$)/.test(
        a,
      );
    const prior = writes ? (await state()).rev : null;
    await p
      .locator('[data-act="' + a + '"]')
      .first()
      .tap();
    if (writes) {
      await p.waitForFunction(
        (rev) =>
          JSON.parse(localStorage.getItem("fatecards-act1-v1")).rev > rev,
        prior,
        { timeout: 8000 },
      );
    } else if (a.startsWith("start:")) {
      await p.locator(".map").waitFor();
    } else await p.waitForTimeout(100);
  };
  const shot = async (a) => {
    await p.waitForTimeout(480);
    await p.screenshot({ path: dir + "/" + a + ".png" });
    assert(
      await p.evaluate(
        () => document.querySelector("main").scrollWidth <= innerWidth + 1,
      ),
      a,
    );
  };
  await p.goto((process.argv[3] || "http://127.0.0.1:4173/") + "?seed=" + seed);
  const seq = async (...actions) => {
    for (const a of actions) {
      console.log(a);
      await tap(a);
      if (/^(trade|branch|promote|consume)/.test(a))
        await p.waitForTimeout(550);
    }
  };
  await seq("new");
  await shot("starter");
  await seq("start:0", "shop", "trade:2", "back", "team", "gear:1:0", "back");
  let choice = false;
  for (let n = 0; n < 5; n++) {
    assert.equal((await state()).node, n);
    if (n === 3) {
      await seq(
        "shop",
        "trade:0",
        "trade:1",
        "trade:10",
        "trade:7",
        "trade:9",
        "back",
        "go",
      );
      continue;
    }
    if (n === 1 || n === 2) await shot("unlock" + n);
    while (
      (await state()).tickets &&
      (await state()).party.length < (n === 4 ? 14 : 6)
    ) {
      await seq("deal");
      while ((await state()).phase === "hand")
        await seq(
          Number(await p.locator(".score strong").textContent()) < 18
            ? "draw"
            : "stand",
        );
      const r = await state();
      if (r.offers.length === 3) {
        assert.equal(new Set(r.offers.map((h) => h.k)).size, 3);
        choice = true;
        await shot("choice");
      }
      if (r.offers.length) await seq("pick:0");
    }
    if (n === 1 || n === 2)
      assert((await state()).party.some((h) => h.k === n + 2));
    if (n === 4) {
      assert(choice);
      await seq("team", "select:1");
      for (const [stage, ids] of [
        [3, [2]],
        [5, [5]],
        [8, [16, 3, 7]],
      ]) {
        await seq("inherit", ...ids.map((id) => "material:" + id), "review");
        if (await p.locator("[data-act=arm]").count()) await seq("arm");
        await seq("consume", "close");
        if (stage === 3) {
          for (const k of [10, 20, 15]) await seq("previewJob:" + k);
          await shot("routes");
          await seq("promote:1:15");
        }
        await p.locator('[data-act="branch:1:1"]').scrollIntoViewIfNeeded();
        await shot("level" + stage);
        await seq("branch:1:1");
      }
      const r = await state();
      assert.equal(r.party[0].xp, 520);
      assert.equal(r.party[0].k, 15);
      assert.deepEqual(r.party[0].path, [1, 1, 1]);
      assert.equal(r.gear[0], 1);
      await shot("awake");
      await p.reload();
      await seq("continue");
      assert.deepEqual(await state(), r);
      for (const id of r.party
        .filter((h) => !r.slots.includes(h.id))
        .map((h) => h.id)) {
        await seq("deploy:" + id);
        const rect = await p.locator(".field").boundingBox(),
          s = await state(),
          pos = s.field[s.slots.indexOf(0)];
        await p.touchscreen.tap(
          rect.x + (rect.width * pos.x) / 480,
          rect.y + (rect.height * pos.y) / 600,
        );
        await p.waitForFunction(
          (id) =>
            JSON.parse(
              localStorage.getItem("fatecards-act1-v1"),
            ).slots.includes(id),
          id,
          { timeout: 2500 },
        );
      }
      assert((await state()).slots.every((i) => i > 0));
      await shot("eight");
    }
    await seq("go");
    await p.waitForSelector("canvas");
    if (n === 4) {
      for (let i = 0; i < 5; i++) {
        await p.waitForTimeout(850);
        await shot("boss" + i);
      }
    }
    if (!normal) await seq("speed", "speed");
    await p.waitForSelector(".stats", { timeout: 125000 });
    if (n !== 4) await seq("next");
  }
  assert.equal((await state()).phase, "won");
  await shot("won");
  assert.deepEqual(errors, []);
  await context.close();
  await p.video().saveAs(dir + "/career.webm");
  console.log("PASS");
} finally {
  await browser.close();
}
