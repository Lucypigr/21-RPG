// Replay at 1× without mutating the legacy save, through normal touch controls.
import { chromium } from "playwright";
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  for (const name of process.argv[2] === "guild"
    ? ["guild"]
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
      await tap("shop");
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
