import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium, webkit } from "playwright";
const key = "fatecards-act1-v1",
  url = process.argv[2] || "http://127.0.0.1:4173/";
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const button = (a) => page.locator('[data-act="' + a + '"]').first();
    const tap = (a) => button(a).tap();
    const state = () =>
      page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
    const revision = (rev) =>
      page.waitForFunction(
        ([key, rev]) => JSON.parse(localStorage.getItem(key)).rev === rev,
        [key, rev],
      );
    const shot = async (name) => {
      await page.waitForTimeout(600);
      await page.screenshot({
        path: "evidence/field-" + engine.name() + "-" + name + ".png",
      });
    };
    await page.goto(url + "?seed=3");
    await tap("new");
    await tap("start:0");
    await page.locator(".field.ready").waitFor();
    const f = await page.locator(".field").boundingBox();
    const xy = (x, y) => [
      f.x + (f.width * x) / 480,
      f.y + (f.height * y) / 600,
    ];
    if (engine === chromium) {
      const session = await page.context().newCDPSession(page);
      async function touch(type, x, y) {
        const [a, b] = xy(x, y);
        await session.send("Input.dispatchTouchEvent", {
          type,
          touchPoints:
            type === "touchEnd" || type === "touchCancel"
              ? []
              : [{ x: a, y: b }],
        });
      }
      for (const type of ["touchCancel", "touchEnd"]) {
        await touch("touchStart", 196, 312);
        await touch("touchMove", 144, 338);
        await touch("touchMove", 83, 400);
        await touch(type);
        await page.waitForTimeout(400);
        const s = await state();
        assert.equal(s.rev, type === "touchCancel" ? 0 : 1);
        assert(Math.abs(s.field[0].x - (s.rev ? 83 : 196)) < 2);
      }
    }
    if (engine === chromium) {
      await tap("done");
      await page.locator(".field.placing").waitFor({ state: "detached" });
    }
    await tap("pawn:1");
    await page.locator(".field.placing").waitFor();
    await page.touchscreen.tap(...xy(361, 437));
    console.log(engine.name(), await page.locator(".dock").innerText());
    await page.getByText(/超出範圍/).waitFor();
    await tap("done");
    await tap("wager");
    await tap("deal");
    await button("pick:0").waitFor();
    await shot("offers");
    await tap("pick:0");
    await page.locator(".field.ready").waitFor();
    assert.equal(await page.locator(".field .pawn[data-act]").count(), 2);
    await shot("join");
    const old = readFileSync("tests/saves/goal2-eight.json", "utf8");
    await page.evaluate(([k, s]) => localStorage.setItem(k, s), [key, old]);
    await page.reload();
    await tap("playMenu");
    await tap("continue");
    await shot("eight");
    const before = await state();
    assert.deepEqual(before, JSON.parse(old));
    await tap("pawn:1");
    await page.locator(".field.placing").waitFor();
    await shot("placing");
    await page.touchscreen.tap(...xy(155, 222));
    await revision(before.rev + 1);
    const near = await state();
    assert(
      Math.abs(near.field[0].x - 155) < 2 &&
        Math.abs(near.field[0].y - 222) < 2,
    );
    await tap("pawn:5");
    await page.locator('.chosen[data-act="pawn:5"]').waitFor();
    assert.deepEqual(await state(), near);
    await page.mouse.move(...xy(218, 198));
    await page.mouse.down();
    await page.mouse.move(...xy(155, 222), { steps: 8 });
    await page.mouse.up();
    await revision(near.rev + 1);
    const swapped = await state();
    assert.deepEqual(swapped.slots.slice(0, 2), [5, 1]);
    assert.equal(
      await page.evaluate(
        (k) => localStorage.getItem(k + "-before-field"),
        key,
      ),
      old,
    );
    await tap("team");
    await tap("select:1");
    await tap("bench:1");
    await revision(swapped.rev + 1);
    await tap("back");
    await tap("deploy:1");
    await page.touchscreen.tap(...xy(219, 206));
    await revision(swapped.rev + 2);
    const moved = await state();
    assert.equal(moved.slots.filter((x) => x > 0).length, 8);
    assert.notDeepEqual(moved.field, swapped.field);
    await page.reload();
    await tap("playMenu");
    await tap("continue");
    assert.deepEqual(await state(), moved);
    await tap("fire");
    await tap("challenge");
    await revision(moved.rev + 1);
    await tap("back");
    await shot("challenge");
    for (const [width, height] of [
      [320, 568],
      [390, 844],
    ]) {
      await page.setViewportSize({ width, height });
      assert(
        await page.evaluate(() => {
          const field = document
            .querySelector(".field")
            .getBoundingClientRect();
          const line = document.querySelector(".scout");
          return (
            field.right <= innerWidth + 1 &&
            line.scrollWidth <= line.clientWidth + 1 &&
            document.querySelectorAll(".field .pawn").length === 14
          );
        }),
      );
    }
    await tap("go");
    await page.waitForFunction(
      () => parseFloat(document.querySelector("#clock")?.textContent) > 1.1,
    );
    await tap("pause");
    await shot("battle");
    assert.equal(await page.locator(".field,[data-act=deal]").count(), 0);
    assert.deepEqual(errors, []);
    console.log(engine.name(), "PASS", moved.field);
  } finally {
    await browser.close();
  }
}
