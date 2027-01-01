import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
const [url = "http://127.0.0.1:4173/", engine = "chromium"] =
  process.argv.slice(2);
const browser = await { chromium, webkit }[engine].launch();
try {
  for (const mode of ["eight", "solo"]) {
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const dir = "evidence/walk-" + mode;
    mkdirSync(dir, { recursive: true });
    // Observe the actual source rectangles and transforms presented to the canvas.
    await p.addInitScript(() => {
      window.poses = [];
      window.shots = [];
      window.layers = {};
      const draw = CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage = function (im, ...args) {
        if (im.width === 640 && im.height === 708)
          window.layers[args[1]] = args[0];
        if (this.canvas.closest("#arena")) {
          if (im instanceof HTMLCanvasElement && im.width === 240)
            window.poses = [];
          if (im.width === 512 && im.height === 320)
            window.shots.push({ role: args[1] / 32, x: this.getTransform().e });
          if (im.width === 2048 && im.height === 2352) {
            const m = this.getTransform();
            window.poses.push({
              x: m.e,
              left: m.e + m.a * args[4],
              right: m.e + m.a * (args[4] + args[6]),
              scale: m.d,
              pose: args.slice(0, 2).join(","),
            });
          }
        }
        return draw.call(this, im, ...args);
      };
    });
    const tap = (name) =>
      p
        .locator('[data-act="' + name + '"]')
        .first()
        .tap();
    await p.goto(url + "?trial=" + mode);
    if (mode === "eight") {
      for (const [id, range] of [
        [13, 510],
        [12, 470],
        [1, 100],
      ]) {
        await tap("pawn:" + id);
        assert.match(
          await p.locator(".scout").innerText(),
          new RegExp("射程 " + range),
        );
        await tap("done");
      }
    }
    await p.clock.install({ time: new Date("2026-12-30T00:00:00Z") });
    await p.clock.pauseAt(new Date("2026-12-30T00:00:02Z"));
    await tap("go");
    await p.locator("#arena canvas").waitFor({ state: "attached" });
    const sample = async (ms) => {
      await p.clock.fastForward(ms);
      return p.evaluate(() => ({
        poses: window.poses,
        layers: window.layers,
        clock: document.querySelector("#clock")?.textContent,
      }));
    };
    const save = async (name) => {
      const img = await p
        .locator("#arena canvas")
        .evaluate((c) => c.toDataURL().split(",")[1]);
      writeFileSync(dir + "/" + name + ".png", Buffer.from(img, "base64"));
    };
    const start = await sample(50);
    assert.equal(start.clock, "行進中");
    const n = mode === "solo" ? 1 : 8;
    const heroes = (a) => a.poses.filter((x) => x.x < 150);
    assert.equal(heroes(start).length, n);
    await save("start");
    const steps = [start];
    for (let i = 0; i < 20; i++) steps.push(await sample(50));
    const enemies = mode === "solo" ? 1 : 6;
    for (const a of steps) {
      assert.equal(a.poses.length, n + enemies);
      assert.equal(heroes(a).length, n);
      assert(
        a.poses.every(
          (v) =>
            Math.min(v.left, v.right) >= 0 && Math.max(v.left, v.right) <= 300,
        ),
        JSON.stringify(a.poses),
      );
    }
    assert(
      steps
        .at(-1)
        .poses.some(
          (v) => v.x >= 150 && v.x < start.poses.find((a) => a.x >= 150).x,
        ),
    );
    for (let i = 0; i < n; i++) {
      const row = steps.map((a) => heroes(a)[i]);
      assert(
        row.every(
          (v, j) => Math.fround(v.scale) === 1 && (!j || v.x >= row[j - 1].x),
        ),
      );
      assert.equal(new Set(row.map((v) => v.pose)).size, 8);
    }
    const moved = steps.at(-1);
    const shifts = [0, 300, 408].map((y) => moved.layers[y] - start.layers[y]);
    assert(shifts[2] > shifts[1] && shifts[1] > shifts[0] && shifts[0] > 0);
    await save("moving");
    await tap("pause");
    const captured = () =>
      p.locator("#arena canvas").evaluate((c) => c.toDataURL());
    const still = await captured();
    await sample(500);
    assert((await captured()) === still);
    await tap("pause");
    await tap("speed");
    for (let i = 0; i < 2; i++) await sample(80);
    await save("approach");
    for (let i = 0; i < 21; i++) await sample(20);
    if (mode === "eight") {
      const shots = await p.evaluate(() => window.shots);
      console.log("opening flight samples", shots);
      assert.equal(shots[0].role, 2);
      for (const role of [2, 1]) {
        const trail = shots.filter((s) => s.role === role);
        assert(trail.length >= 3 && trail.at(-1).x > trail[0].x);
      }
      console.log(
        "PASS opening bow and spell projectiles",
        shots.map((s) => s.role),
      );
    }
    const fight = await sample(100);
    assert(parseFloat(fight.clock) > 0);
    assert.equal(fight.layers[408], 230);
    await save("contact");
    await tap("speed");
    let exit;
    for (let i = 0; i < 160; i++) {
      const a = await sample(120);
      if (a.clock === "再出發") {
        exit = a;
        break;
      }
      assert.deepEqual(a.layers, fight.layers);
    }
    assert(exit);
    await save("exit");
    const later = await sample(140);
    assert(later.layers[408] > exit.layers[408]);
    assert(later.poses.length > 0 && later.poses.length <= n);
    await save("onward");
    for (let i = 0; i < 5; i++) await sample(190);
    assert(await p.locator(".stats").isVisible());
    console.log(
      "PASS",
      mode,
      n,
      "walkers; layer shifts",
      shifts,
      "survivors",
      later.poses.length,
    );
    await p.close();
  }
} finally {
  await browser.close();
}
