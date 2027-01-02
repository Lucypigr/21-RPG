import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
const [engine = "chromium", url = "http://127.0.0.1:4173/", mode = "video"] =
  process.argv.slice(2);
const dir = "evidence/summon-" + engine + "-" + mode;
mkdirSync(dir, { recursive: true });
const b = await { chromium, webkit }[engine].launch();
const viewport =
  mode === "small" ? { width: 320, height: 568 } : { width: 390, height: 844 };
try {
  const p = await b.newPage({
    viewport,
    hasTouch: true,
    isMobile: true,
    ...(mode === "video" ? { recordVideo: { dir, size: viewport } } : {}),
  });
  p.setDefaultTimeout(15000);
  const errors = [];
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push([r.status(), r.url().slice(0, 80)]);
  });
  async function pixels() {
    if (["pre", "post"].includes(mode)) return;
    await p.waitForFunction(() => {
      const c = document.querySelector(".summonFX > canvas");
      if (!c || !c.width || !c.height) return false;
      const data = c
        .getContext("2d")
        .getImageData(0, 0, c.width, c.height).data;
      let n = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] > 180) n++;
      return n > 80;
    });
  }
  p.on("pageerror", (e) => errors.push(e.message));
  const tap = async (a) => {
    await p
      .locator('[data-act="' + a + '"]')
      .first()
      .tap();
    await p.waitForTimeout(50);
  };
  const state = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem("fatecards-act1-v1")));
  const shot = async (name, delay = 0) => {
    await p.waitForTimeout(delay);
    if (mode !== "pre" && mode !== "post")
      await p.screenshot({ path: dir + "/" + name + ".png" });
  };
  for (const [seed, action, q, index] of [
    [8, "draw", -1],
    [217, "stand", 0, 0],
    [6, "stand", 1, 0],
    [1, "", 2, 1],
    [261, "draw", 3, 2],
  ]) {
    await p.goto(url + "?seed=" + seed);
    await p.evaluate(() => localStorage.clear());
    await p.reload();
    await tap("new");
    await tap("start:0");
    await tap("wager");
    await p.evaluate(() => {
      window.frames67 = [];
      let start = performance.now();
      function step(t) {
        if (t > start) window.frames67.push(t - start);
        start = t;
        requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
    await tap("deal");
    if (!["pre", "post"].includes(mode))
      await p.waitForFunction(() => !document.querySelector(".flight"));
    await shot("hand" + seed, ["pre", "post"].includes(mode) ? 760 : 160);
    let paid = await state();
    assert.equal(paid.gold, 18);
    assert.equal(paid.draws, 1);
    if (action) await tap(action);
    if (action === "draw") await shot("draw" + seed, 115);
    if (action !== "stand") await pixels();
    await shot(
      "result" + seed,
      ["pre", "post"].includes(mode) && action === "draw" ? 414 : 100,
    );
    const ready = await state();

    if (q < 0) {
      assert(ready.note.includes("爆牌"));
      await p.waitForTimeout(1010);
    } else {
      assert.equal(ready.offers.length, action === "stand" ? 1 : 3);
      let h = ready.offers[index];
      assert.equal(h.q, q);
      const name = await p
        .locator('[data-act="pick:' + index + '"] .named')
        .innerText();
      await p.waitForTimeout(action === "stand" ? 320 : 720);
      await tap("pick:" + index);
      await shot("summon" + q, [245, 333, 426, 539][q]);
      if (!["pre", "post"].includes(mode)) {
        await pixels();
        const msg = await p.locator(".summonFX strong").innerText();
        assert(
          msg.includes(name) &&
            msg.includes(["普通", "精良", "史詩", "傳說"][q]),
          msg,
        );
      }
      const joined = await state();
      assert.equal(joined.party.length, 2);
      assert.equal(joined.party[1].id, h.id);
      assert.equal(joined.party[1].k, h.k);
      assert.equal(joined.party[1].q, h.q);
      if (q === 1 && !["pre", "post"].includes(mode)) await tap("skipFX");
      await p.waitForTimeout(1300);
      assert.equal(await p.locator(".flight,.summonFX").count(), 0);
      assert.deepEqual(await state(), joined);
    }
    const stats = await p.evaluate(() => {
      const a = window.frames67.sort((a, b) => a - b);
      return [
        a.length,
        +((1000 * a.length) / a.reduce((x, y) => x + y, 0)).toFixed(1),
        +a[Math.floor(a.length * 0.95)].toFixed(1),
      ];
    });
    console.log(seed, ready.note, q, stats);
    const final = await state();
    await p.reload();
    await tap("playMenu");
    await tap("continue");
    assert.deepEqual(await state(), final);
  }
  assert.deepEqual(errors, []);
  await p.close();
} finally {
  await b.close();
}
