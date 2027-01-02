import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
import { forms } from "../src/core/mastery.ts";
const url = process.argv[2] || "http://127.0.0.1:4495/classes-50/";
const dir = "evidence/demo" + (url.startsWith("https") ? "-live" : "");
mkdirSync(dir, { recursive: true });
const browser = await chromium.launch();
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  p.setDefaultTimeout(8000);
  const errors = [],
    all = new Map();
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await p.goto(url + "?trial=masters");
  for (let group = 0; group < Math.ceil(forms.length / 8); group++) {
    if (group) await p.locator('[data-act="swapTrial"]').tap();
    await p.waitForSelector(".pawn .veteran");
    await p.waitForLoadState("networkidle");
    const sprites = await p
      .locator(".pawn .veteran")
      .evaluateAll((list) =>
        list.map((el) => [el.getAttribute("aria-label"), el.outerHTML]),
      );
    assert.equal(sprites.length, 8);
    for (const [name, html] of sprites) all.set(name, html);
    await p.screenshot({ path: dir + "/team" + group + ".png" });
    console.log(group, ...sprites.map((a) => a[0]));
  }
  assert.equal(all.size, forms.length);
  await p.locator('[data-act="go"]').tap();
  await p.waitForSelector("#arena canvas");
  await p.waitForTimeout(2900);
  await p.screenshot({ path: dir + "/combat.png" });
  await p.waitForSelector(".stats", { timeout: 65000 });
  assert.equal(
    await p.evaluate(
      () =>
        Object.keys(localStorage).filter((k) => k.includes("fatecards-"))
          .length,
    ),
    0,
  );
  assert.deepEqual(errors, []);
  // Mount the actual identical CSS actors side-by-side solely in the evidence page.
  await p.setViewportSize({ width: 1200, height: 940 });
  await p.evaluate(
    (html) => {
      const root = document.createElement("section");
      root.id = "gallery";
      root.innerHTML = html;
      document.body.replaceChildren(root);
    },
    forms
      .map(([, k, n]) => "<div>" + all.get(n) + "<b>" + n + "</b></div>")
      .join(""),
  );
  await p.addStyleTag({
    content: `#gallery{display:grid;grid-template-columns:repeat(6,1fr);gap:2px;background:#28293a;padding:12px;width:1200px;position:absolute;inset:0 auto auto 0;height:930px}#gallery div{background:radial-gradient(#303449,#121728);text-align:center;color:#ffe7b6;font:20px "Noto Sans CJK TC"}#gallery .wanderer{width:144px;height:128px;margin:0 auto;animation:none}`,
  });
  await p.waitForTimeout(500);
  await p.locator("#gallery").screenshot({ path: dir + "/lineup.png" });
  console.log("PASS", all.size);
} finally {
  await browser.close();
}
