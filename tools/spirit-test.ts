// Run via vite-node with vite preview serving the production build.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { battle, tick } from "../src/core/battle";
import { formation } from "../src/core/field";

const save = JSON.parse(readFileSync("tests/saves/goal2-eight.json", "utf8"));
save.party.find((h: { id: number }) => h.id === 12).k = 21;
save.guarded = true;
save.field = formation();
const fight = battle(save);
while (!fight.end) tick(fight);
const strikes = fight.history.filter((e) => e.spiritOwner === 12).slice(0, 4);
assert(strikes.length >= 3);
assert(strikes.every((e) => e.tick % 20 === 0));
console.log(
  "Expected spirit hits",
  strikes.map((e) => [e.tick, e.to]),
);
const browser = await chromium.launch();
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const errors: Error[] = [];
  p.on("pageerror", (error) => errors.push(error));
  await p.addInitScript(
    ({ save }) => {
      localStorage.setItem("fatecards-act1-v1", JSON.stringify(save));
      const proto = CanvasRenderingContext2D.prototype,
        draw = proto.drawImage;
      let recovery = false;
      proto.drawImage = function (
        this: CanvasRenderingContext2D,
        ...args: Parameters<typeof draw>
      ) {
        const [im, , y] = args;
        if (
          im instanceof HTMLImageElement &&
          im.width === 512 &&
          y >= 32 * 64 &&
          Math.fround(Math.abs(this.getTransform().a)) === 0.75
        ) {
          const pose = y / 64;
          if (pose >= 0) {
            const now = pose === 35;
            if (now && !recovery)
              console.log(
                "strike@" + document.querySelector("#clock")?.textContent,
              );
            recovery = now;
          }
        }
        return draw.apply(this, args);
      } as typeof draw;
    },
    { save },
  );
  const seen: number[] = [];
  p.on("console", (m) => {
    if (m.text().startsWith("strike@"))
      seen.push(parseFloat(m.text().slice(7)));
  });
  await p.goto("http://127.0.0.1:4173/");
  for (const action of ["continue", "go"])
    await p
      .locator('[data-act="' + action + '"]')
      .first()
      .tap();
  await p.waitForFunction(
    (until) =>
      parseFloat(document.querySelector("#clock")?.textContent || "0") > until,
    strikes.at(-1)!.tick / 20 + 0.35,
  );
  console.log("Recorded recovery frames", seen);
  for (const [index, e] of strikes.entries())
    assert(Math.abs(seen[index] - e.tick / 20) <= 0.1);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
