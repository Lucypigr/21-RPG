// Replay at 1× without mutating the legacy save, through normal touch controls.
import { chromium } from "playwright";
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  for (const name of process.argv[2] === "guild"
    ? ["guild"]
    : process.argv[2] === "solo"
      ? ["solo"]
      : ["solo", "boss"]) {
    const size = { width: 390, height: 844 };
    const ctx = await browser.newContext({
      viewport: size,
      isMobile: true,
      hasTouch: true,
      recordVideo: { dir: "evidence", size },
    });
    const page = await ctx.newPage(),
      errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    if (process.env.DUEL_AUDIO)
      await page.addInitScript(() => {
        const connect = AudioNode.prototype.connect;
        AudioNode.prototype.connect = function (to, ...args) {
          if (to === this.context.destination) {
            if (!window.recorder) {
              const out = this.context.createMediaStreamDestination();
              window.out = out;
              window.chunks = [];
              window.recorder = new MediaRecorder(out.stream);
              window.recorder.ondataavailable = (e) =>
                window.chunks.push(e.data);
              // Retain silence between cues. An optional timecode strip in
              // the bottom eight pixels lets mux.mjs undo capture-clock drift.
              const silence = this.context.createConstantSource();
              silence.offset.value = 0;
              silence.connect(out);
              silence.start();
              const time = this.context.currentTime,
                source = this.context;
              const bar = document.createElement("canvas");
              bar.width = 320;
              bar.height = 8;
              bar.style.cssText =
                "position:fixed;bottom:0;left:0;z-index:9999;pointer-events:none;width:320px;height:8px";
              document.body.append(bar);
              const g = bar.getContext("2d");
              function stamp() {
                const bits =
                  0x8000 | Math.round((source.currentTime - time) * 100);
                for (let i = 0; i < 16; i++) {
                  g.fillStyle = bits & (1 << i) ? "white" : "black";
                  g.fillRect(20 * i, 0, 20, 8);
                }
                requestAnimationFrame(stamp);
              }
              stamp();
              window.recorder.start();
              window.audioStart = performance.now();
            }
            connect.call(this, window.out);
          }
          return connect.call(this, to, ...args);
        };
      });
    if (name !== "solo")
      await page.addInitScript(
        (save) => localStorage.setItem("fatecards-act1-v1", save),
        readFileSync(
          name === "guild"
            ? "tests/saves/goal2-eight.json"
            : "tests/saves/map4.json",
          "utf8",
        ),
      );
    await page.goto("http://127.0.0.1:4173/?seed=3");
    const tap = (a) =>
      page
        .locator('[data-act="' + a + '"]')
        .first()
        .tap();
    if (name !== "solo") await tap("continue");
    else {
      await tap("new");
      await tap("start:0");
    }
    if (name === "guild") {
      await tap("fire");
      await tap("challenge");
      await page.waitForFunction(
        () => JSON.parse(localStorage.getItem("fatecards-act1-v1")).guarded,
      );
      await tap("back");
    }
    await tap("go");
    await page.waitForFunction(() =>
      document.querySelector("#foepercent")?.textContent.includes("%"),
    );
    assert.equal(
      await page.locator(".squad .vital").count(),
      name === "solo" ? 1 : name === "guild" ? 8 : 6,
    );
    await page.waitForFunction(
      () => parseFloat(document.querySelector("#clock")?.textContent) >= 1.6,
    );
    await page
      .locator("main")
      .screenshot({ path: "evidence/" + name + "-fight.png" });
    await page.waitForSelector(".stats", { timeout: 115000 });
    console.log(name, await page.locator(".stats").innerText());
    await page.waitForTimeout(600);
    assert.deepEqual(errors, []);
    if (process.env.DUEL_AUDIO) {
      const offset = await page.evaluate(() => window.audioStart);
      console.log("audio start ms", offset);
      const bytes = await page.evaluate(
        () =>
          new Promise((resolve) => {
            recorder.onstop = async () =>
              resolve(
                Array.from(
                  new Uint8Array(await new Blob(chunks).arrayBuffer()),
                ),
              );
            recorder.stop();
          }),
      );

      assert(bytes.length > 5000);
      writeFileSync("evidence/" + name + "-audio.webm", Buffer.from(bytes));
    }
    await ctx.close();
    await page.video().saveAs("evidence/" + name + ".webm");
    await page.video().delete();
  }
} finally {
  await browser.close();
}
