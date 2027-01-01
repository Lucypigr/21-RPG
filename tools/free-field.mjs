import assert from "node:assert/strict";
import { readFileSync, mkdirSync } from "node:fs";
import { chromium, webkit } from "playwright";
const [engine = "chromium", base = "http://127.0.0.1:4173/"] =
  process.argv.slice(2);
const b = await { chromium, webkit }[engine].launch();
const key = "fatecards-act1-v1",
  dir =
    "evidence/formation-" + engine + (base.startsWith("https") ? "-live" : "");
mkdirSync(dir, { recursive: true });
try {
  const size =
    engine === "chromium"
      ? { width: 390, height: 844 }
      : { width: 320, height: 568 };
  const ctx = await b.newContext({
    viewport: size,
    isMobile: true,
    hasTouch: true,
    ...(process.env.VIDEO ? { recordVideo: { dir, size } } : {}),
  });
  const p = await ctx.newPage(),
    errors = [];
  p.setDefaultTimeout(12000);
  p.on("pageerror", (e) => {
    console.error(e);
    errors.push(e.message);
  });
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const cdp = engine === "chromium" ? await ctx.newCDPSession(p) : null;
  const button = (a) => p.locator('[data-act="' + a + '"]').first();
  const tap = async (a) => {
    await button(a).tap();
    await p.waitForTimeout(120);
  };
  const state = () =>
    p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
  const shot = async (name) => {
    await p.waitForTimeout(130);
    await p.screenshot({ path: dir + "/" + name + ".png" });
  };
  const field = p.locator(".field.ready");
  const xy = async (x, y) => {
    const r = await field.boundingBox();
    return [r.x + (r.width * x) / 480, r.y + (r.height * y) / 600];
  };
  async function gesture(type, x, y) {
    const [a, b] = await xy(x, y);
    if (cdp)
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touch" + type,
        touchPoints: ["End", "Cancel"].includes(type) ? [] : [{ x: a, y: b }],
      });
    else if (type === "End") await p.mouse.up();
    else {
      await p.mouse.move(a, b);
      if (type === "Start") await p.mouse.down();
    }
  }
  async function check(id, x, y, r) {
    const chosen = field.locator('.chosen[data-act="pawn:' + id + '"]');
    await chosen.waitFor();
    const data = await chosen.evaluate((el) => {
      const field = el.parentElement,
        ring = field.querySelector(".reach"),
        e = ring.querySelector("circle"),
        m = e.getBoundingClientRect(),
        f = field.getBoundingClientRect();
      return {
        x: ((m.x + m.width / 2 - f.x) * 480) / f.width,
        y: ((m.y + m.height / 2 - f.y) * 600) / f.height,
        rx: (m.width * 480) / f.width,
        ry: (m.height * 480) / f.width,
        px: parseFloat(el.style.left) * 4.8,
        py: parseFloat(el.style.top) * 6,
        noise: document.querySelectorAll(
          ".scope,.inreach,.reach rect,.reach path",
        ).length,
        targets: [...field.querySelectorAll(".hostile")].map((h) => {
          const x = parseFloat(h.style.left) / 100,
            y = parseFloat(h.style.top) / 100;
          return [
            Math.round(x * 480),
            Math.round(y * 600),
            Math.hypot(
              f.x + x * f.width - m.x - m.width / 2,
              f.y + y * f.height - m.y - m.height / 2,
            ) <=
              m.width / 2,
          ];
        }),
      };
    });
    assert(
      Math.abs(Math.round(data.x) - x) <= 2 &&
        Math.abs(Math.round(data.y) - y) <= 2,
      JSON.stringify(data),
    );
    assert(
      Math.abs(data.px - data.x) < 0.1 && Math.abs(data.py - data.y) < 0.1,
    );
    assert(
      Math.abs(data.rx * 0.75 - r) < 0.15 &&
        Math.abs(data.ry * 0.75 - r) < 0.15,
      JSON.stringify(data),
    );
    assert.equal(data.noise, 0);
    for (const [a, b, mark] of data.targets)
      assert.equal(
        mark,
        Math.hypot(
          (Math.round(a) - Math.round(data.x)) * 1.5,
          (Math.round(b) - Math.round(data.y)) * 1.2,
        ) <= r,
      );
  }
  await p.goto(base);
  for (const n of [1, 3, 6, 8]) {
    console.log(engine, n, "start");
    const fixture = JSON.parse(
      readFileSync("tests/saves/goal2-eight.json", "utf8"),
    );
    fixture.guarded = true;
    fixture.rev = 0;
    fixture.slots = fixture.slots.map((id, i) => (i < n ? id : 0));
    fixture.party.find((h) => h.id === 5).k = 2;
    fixture.party.find((h) => h.id === 11).k = 1;
    await p.evaluate(
      ([k, r]) => localStorage.setItem(k, JSON.stringify(r)),
      [key, fixture],
    );
    await p.reload();
    await tap("playMenu");
    await tap("continue");
    assert.equal(await field.locator("button.pawn").count(), n);
    await tap("pawn:1");
    await check(1, 196, 326, 100);
    if (n > 1) {
      await tap("pawn:5");
      await check(5, 218, 198, 510);
      await shot(n + "-bow");
      await tap("pawn:11");
      await check(11, 223, 454, 470);
      await tap("pawn:1");
      assert.deepEqual(await state(), fixture);
    }
    await p.touchscreen.tap(...(await xy(151, 273)));
    await p.waitForFunction(
      (k) => JSON.parse(localStorage.getItem(k)).rev === 1,
      key,
    );
    await check(1, 151, 273, 100);
    await tap("done");
    await gesture("Start", 151, 273);
    await gesture("Move", 198, 304);
    await check(1, 198, 304, 100);
    await gesture("Move", 255, 370);
    await check(1, 255, 370, 100);
    await shot(n + "-drag");
    if (n === 3) {
      for (let j = 1; j <= 12; j++) {
        const x = 255 - j * 7;
        await gesture("Move", x, 370);
        await check(1, x, 370, 100);
        await shot("stride-" + String(j).padStart(2, "0"));
      }
      await gesture("Move", 255, 370);
    }
    await gesture("End", 255, 370);
    await p.waitForFunction(
      (k) => JSON.parse(localStorage.getItem(k)).rev === 2,
      key,
    );
    await check(1, 255, 370, 100);
    const moved = await state();
    assert.equal(await field.locator(".reach circle").count(), 1);
    if (n > 1) {
      const { x, y } = moved.field[0];
      await gesture("Start", x, y);
      await gesture("Move", 218, 198);
      await field.locator(".exchange").waitFor();
      await gesture("End", 218, 198);
      await p.waitForFunction(
        (k) => JSON.parse(localStorage.getItem(k)).rev === 3,
        key,
      );
      await check(1, 218, 198, 100);
      assert.deepEqual((await state()).slots, [
        5,
        1,
        ...fixture.slots.slice(2),
      ]);
      await tap("pawn:5");
      await check(5, x, y, 510);
    }
    if (n === 8) {
      await gesture("Start", moved.field[0].x, moved.field[0].y);
      await gesture("Move", 236, 198);
      await check(5, 236, 198, 510);
      await gesture("End", 236, 198);
      await p.waitForFunction(
        (k) => JSON.parse(localStorage.getItem(k)).rev === 4,
        key,
      );
      const close = await state();
      assert.deepEqual(close.slots.slice(0, 2), [5, 1]);
      assert(Math.abs(close.field[0].x - 236) <= 2);
      for (const [id, range] of [
        [1, 100],
        [5, 510],
        [1, 100],
      ]) {
        const box = await button("pawn:" + id).boundingBox();
        await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
        const pos = close.field[close.slots.indexOf(id)];
        await check(id, pos.x, pos.y, range);
      }
      assert.deepEqual(await state(), close);
    }
    await shot(n + "-set");
    const final = await state();
    await p.reload();
    await tap("playMenu");
    await tap("continue");
    assert.deepEqual(await state(), final);
    await tap("pawn:1");
    await tap("go");
    await p.locator("#arena canvas").waitFor();
    await p.waitForFunction(
      () => parseFloat(document.querySelector("#clock").textContent) > 1.2,
    );
    await tap("pause");
    await shot(n + "-combat");
    assert.deepEqual((await state()).field, final.field);
    assert.equal(await p.locator(".vital").count(), n);
    console.log(n, "PASS", final.slots, final.field[0]);
  }
  await p.reload();
  await tap("playMenu");
  await tap("new");
  await tap("start:0");
  await tap("pawn:1");
  await p.touchscreen.tap(...(await xy(218, 198)));
  await p.waitForTimeout(400);
  assert(Math.abs((await state()).field[0].x - 218) <= 2);
  await tap("arrange");
  assert.deepEqual((await state()).field[0], { x: 196, y: 326 });
  assert.deepEqual(errors, []);
  await ctx.close();
  if (process.env.VIDEO) await p.video().saveAs(dir + "/formation.webm");
  console.log("PASS empty hint, auto-arrange, clean console", size);
} finally {
  await b.close();
}
