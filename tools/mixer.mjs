// Observe the real output buses without replacing audio or simulating vibration.
import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
const url = process.argv[2] || "http://127.0.0.1:4173/";
for (const [name, engine, width, height] of [
  ["chromium", chromium, 568, 320],
  ["webkit", webkit, 320, 568],
]) {
  const b = await engine.launch();
  try {
    const p = await b.newPage({
      viewport: { width, height },
      hasTouch: true,
      isMobile: true,
    });
    await p.addInitScript(() => {
      window.channels = [];
      window.pulses = [];
      const connect = AudioNode.prototype.connect;
      AudioNode.prototype.connect = function (...args) {
        if (args[0] === this.context.destination) window.channels.push(this);
        return connect.apply(this, args);
      };
      if (navigator.vibrate) {
        const vibrate = navigator.vibrate.bind(navigator);
        navigator.vibrate = (ms) => {
          const result = vibrate(ms);
          window.pulses.push({ ms, result });
          return result;
        };
      }
    });
    await p.goto(url);
    const open = () => p.locator("[data-act=settings]").first().tap();
    const toggle = (k) => p.locator("[data-pref=" + k + "]").tap();
    const levels = () =>
      p.evaluate(() => window.channels.map((n) => +n.gain.value.toFixed(3)));
    await open();
    await toggle("music");
    await p.locator("input[type=range]").focus();
    await p.keyboard.press("ArrowLeft");
    assert.deepEqual(await levels(), [0.65, 0.565]);
    await toggle("master");
    assert.deepEqual(await levels(), [0, 0]);
    await toggle("master");
    await toggle("effects");
    assert.deepEqual(await levels(), [0, 0.565]);
    if (await p.locator("[data-pref=rumble]").isEnabled()) {
      await toggle("rumble");
      assert.equal(await p.evaluate(() => window.pulses[0].ms), 18);
    }
    console.log(name, await levels(), await p.evaluate(() => window.pulses));
    await toggle("close");
    await p.reload();
    await open();
    assert.equal(await p.locator("output").innerText(), "65%");
    assert.deepEqual(await levels(), [0, 0.565]);
    await p
      .locator(".optionsList")
      .evaluate((el) => (el.scrollTop = el.scrollHeight));
    assert(
      await p.evaluate(() => {
        const list = document
            .querySelector(".optionsList")
            .getBoundingClientRect(),
          footer = document
            .querySelector("[data-pref=close]")
            .getBoundingClientRect();
        return list.bottom <= footer.top + 1 && footer.bottom <= innerHeight;
      }),
    );
    await toggle("close");
    console.log("PASS", name);
  } finally {
    await b.close();
  }
}
