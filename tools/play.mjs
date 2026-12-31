import { chromium, webkit } from "playwright";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const engine = process.argv[2] || "chromium",
  seed = Number(process.argv[3] || 3),
  w = Number(process.argv[4] || 390),
  lose = process.argv[5] === "lose";
const dir = "evidence/" + engine + "-" + w + (lose ? "-loss" : "");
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
  p.setDefaultTimeout(45000);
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
      /^(deal|stand|draw|pick|feed|go|gear|next|consume|branch|trade|favorite)(:|$)/.test(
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
  await p.goto("http://127.0.0.1:4173/?seed=" + seed);
  await p.waitForSelector("button");
  await shot("home");
  await tap("new");
  await shot("choose");
  await tap("start:" + (seed % 5));
  await shot("camp");
  let first = true,
    fed = false;
  for (let n = 0; n < 5; n++) {
    if (!lose) {
      while (
        (await state()).tickets &&
        (await state()).party.length < (n === 4 ? 8 : 6)
      ) {
        await tap("deal");
        if (first && (await state()).phase === "hand") {
          first = false;
          await shot("hand");
          const before = await state();
          await p.reload();
          await tap("continue");
          assert.deepEqual(await state(), before);
        }
        while ((await state()).phase === "hand") {
          const points = Number(await p.locator(".score strong").textContent());
          await tap(points < 18 ? "draw" : "stand");
        }
        const r = await state();
        console.log(r.note);
        if (r.offers.length) {
          if (r.offers.length === 3) await shot("choice");
          await tap("pick:0");
        }
      }
      await tap("team");
      let r = await state();
      if (n === 0) await shot("team");
      if (n === 0) {
        const original = r.slots.indexOf(1),
          empty = r.slots.indexOf(0);
        // navigator.locks may resolve after the touch has returned. Do not replay the tap.
        const waitForMove = async (index) => {
          const started = Date.now();
          await p.waitForFunction(
            (i) =>
              JSON.parse(localStorage.getItem("fatecards-act1-v1")).slots[i] ===
              1,
            index,
            { timeout: 3500 },
          );
          console.log(
            "move confirmed",
            index,
            Date.now() - started,
            "ms after tap helper",
          );
        };
        await tap("cell:" + original);
        await tap("cell:" + empty);
        await waitForMove(empty);
        assert.equal((await state()).slots[empty], 1);
        await tap("cell:" + empty);
        await tap("cell:" + original);
        await waitForMove(original);
        assert.deepEqual((await state()).slots, r.slots);
      }
      for (let i = 0; i < 3; i++) if (r.gear[i] === 0) await tap("gear:1:" + i);
      if (!fed && r.party.length >= 3) {
        await tap("bag");
        await shot("compare");
        await tap("bag");
        const slot = r.slots.indexOf(2);
        await tap("cell:" + slot);
        await tap("gear:2:0");
        assert.equal((await state()).gear[0], 2);
        await tap("cell:" + slot);
        await tap("cell:" + r.slots.indexOf(1));
        await tap("inherit");
        await tap("material:2");
        await tap("review");
        await shot("inherit");
        assert(await p.locator("[data-act=consume]").isDisabled());
        await tap("edit");
        await tap("review");
        await tap("arm");
        await tap("consume");
        assert.equal((await state()).gear[0], 0);
        await p.waitForTimeout(700);
        await shot("ascend");
        await tap("close");
        await tap("gear:1:0");
        await tap("back");
        fed = true;
        assert.equal((await state()).fed, 1);
      } else await tap("back");
    }
    if (n === 3 && !lose) {
      await tap("shop");
      await tap("trade:0");
      await tap("trade:1");
      await tap("trade:9");
      await tap("trade:7");
      await shot("upgrade");
      await tap("back");
      assert(!(await state()).slots.includes(-1));
    }
    if (n === 4 && !lose) {
      const snapshot = await state();
      console.log("boss roster", snapshot.slots);
      assert.equal(snapshot.slots.filter((i) => i > 0).length, 8);
      const { writeFileSync } = await import("node:fs");
      writeFileSync(dir + "/boss.json", JSON.stringify(snapshot));
    }
    await tap("go");
    if (n === 3) continue;
    await p.waitForSelector("canvas");
    if (n === 4)
      await p.evaluate(() => {
        window.samples = [];
        let last = performance.now();
        requestAnimationFrame(function frame(t) {
          if (!document.querySelector("canvas")) return;
          window.samples.push(t - last);
          last = t;
          requestAnimationFrame(frame);
        });
      });
    if (n === 0) {
      await p.waitForTimeout(850);
      await tap("pause");
      let clock = await p.locator("#clock").textContent();
      await shot("paused");
      assert.equal(await p.locator("#clock").textContent(), clock);
      await tap("pause");
    }
    await tap("speed");
    await tap("speed");
    await p.waitForTimeout(650);
    await shot("battle" + n);
    await p.waitForSelector(".stats", { timeout: 60000 });
    console.log(n, (await state()).phase);
    if (n === 4)
      console.log(
        "recorded RAF",
        await p.evaluate(() => {
          const a = window.samples.sort((a, b) => a - b);
          return [
            a.length,
            (1000 * a.length) / a.reduce((a, b) => a + b, 0),
            a[Math.floor(a.length * 0.95)],
          ];
        }),
      );
    if (n === 0 && !lose) {
      const saved = await state();
      await tap("replay");
      await p.waitForSelector("canvas");
      await tap("speed");
      await tap("speed");
      await p.waitForSelector(".stats", { timeout: 60000 });
      assert.deepEqual(await state(), saved);
    }
    if ((await state()).phase !== "report") break;
    await tap("next");
  }
  await shot("end");
  assert.equal((await state()).phase, lose ? "lost" : "won");
  await tap("new");
  await tap("start:0");
  assert.equal((await state()).node, 0);
  assert.deepEqual(errors, []);
  await context.close();
  await p.video().saveAs(dir + "/run.webm");
  await p.video().delete();
  console.log("PASS", engine, w);
} finally {
  await browser.close();
}
