import { chromium, webkit } from "playwright";
const [url = "http://127.0.0.1:4501/", engine = "chromium"] =
  process.argv.slice(2);
const b = await { chromium, webkit }[engine].launch();
const battleOnly = process.env.BATTLE_ONLY === "1";
const order = ["before", "after", "after", "before"];
try {
  for (const path of battleOnly ? [...order, ...order] : order) {
    const p = await b.newPage({
      isMobile: true,
      hasTouch: true,
      viewport: { width: 390, height: 844 },
    });
    p.setDefaultTimeout(12000);
    const tap = (a) =>
      p
        .locator('[data-act="' + a + '"]')
        .first()
        .tap();
    const open = async (q) => {
      await p.goto(url + path + "/?" + q);
      await p.waitForLoadState("networkidle");
    };
    const measure = async (actions) =>
      p.evaluate(async (actions) => {
        const t = [];
        const frame = () =>
          new Promise((resolve) => requestAnimationFrame(resolve));
        let last = await frame();
        for (let i = 0; i < 180; i++) {
          if (actions.length && i % 5 === 0) {
            const el = document.querySelector(
              '[data-act="' + actions[(i / 5) % actions.length] + '"]',
            );
            if (!el)
              throw Error(
                i +
                  " " +
                  [...document.querySelectorAll("button")].map(
                    (e) => e.dataset.act,
                  ),
              );
            el.click();
          }
          const now = await frame();
          t.push(now - last);
          last = now;
        }
        t.sort((a, b) => a - b);
        return {
          fps: +(180000 / t.reduce((a, b) => a + b)).toFixed(1),
          p95: +t[170].toFixed(1),
          over33: t.filter((x) => x > 33.4).length,
        };
      }, actions);
    let ui, load;
    if (!battleOnly) {
      await open("seed=2");
      load = await p.evaluate(() =>
        Math.round(performance.getEntriesByType("navigation")[0].loadEventEnd),
      );
      await tap("new");
      await tap("start:2");
      await p.waitForSelector('[data-act="wager"]');
      await p.waitForTimeout(450);
      ui = await measure(["team", "back", "wager", "back"]);
    }
    await open("trial=masters");
    await tap("go");
    await p.waitForSelector("#arena canvas");
    await p.waitForTimeout(1200);
    const combat = await measure([]);
    await p.waitForSelector("#arena canvas");
    console.log(JSON.stringify({ path, engine, load, ui, combat }));
    await p.close();
  }
} finally {
  await b.close();
}
