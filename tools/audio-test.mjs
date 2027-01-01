import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const b = await chromium.launch();
try {
  const p = await b.newPage();
  await p.addInitScript(() => {
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (to, ...args) {
      if (to === this.context.destination) {
        if (!window.recorder) {
          const out = this.context.createMediaStreamDestination();
          window.out = out;
          window.chunks = [];
          window.recorder = new MediaRecorder(out.stream);
          window.recorder.ondataavailable = (e) => window.chunks.push(e.data);
          window.recorder.start();
        }
        connect.call(this, window.out);
      }
      return connect.call(this, to, ...args);
    };
  });
  await p.goto("http://127.0.0.1:4173/?seed=3");
  for (const a of [
    "new",
    "start:0",
    "wager",
    "deal",
    "pick:0",
    "wager",
    "deal",
    "draw",
    "draw",
    "wager",
    "deal",
    "draw",
    "draw",
    "pick:0",
    "team",
    "gear:1:0",
    "inherit",
    "material:2",
    "review",
    "arm",
    "consume",
    "forest",
    "go",
  ]) {
    await p.click('[data-act="' + a + '"]');
    await p.waitForTimeout(420);
  }
  await p.waitForSelector(".stats");
  const bytes = await p.evaluate(
    () =>
      new Promise((resolve) => {
        recorder.onstop = async () =>
          resolve(
            Array.from(new Uint8Array(await new Blob(chunks).arrayBuffer())),
          );
        recorder.stop();
      }),
  );
  assert(bytes.length > 5000);
  writeFileSync("evidence/sound.webm", Buffer.from(bytes));
} finally {
  await b.close();
}
