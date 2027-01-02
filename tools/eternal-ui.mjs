import assert from "node:assert/strict";
import { chromium, webkit } from "playwright";
import { mkdirSync } from "node:fs";
const [engine = "chromium", url = "http://127.0.0.1:4381/"] =
  process.argv.slice(2);
const dir =
  "evidence/eternal-" + engine + (url.startsWith("https") ? "-live" : "");
mkdirSync(dir, { recursive: true });
const b = await { chromium, webkit }[engine].launch(),
  size =
    engine === "webkit"
      ? { width: 320, height: 568 }
      : { width: 390, height: 844 };
const ctx = await b.newContext({
  isMobile: true,
  hasTouch: true,
  viewport: size,
  ...(process.env.VIDEO ? { recordVideo: { dir, size } } : {}),
});
const p = await ctx.newPage();
p.setDefaultTimeout(8000);
const errors = [];
p.on("pageerror", (e) => {
  console.log(e);
  errors.push(e.message);
});
const act = (a) => p.locator('[data-act="' + a + '"]').first(),
  tap = async (a) => {
    console.log(a);
    await act(a).tap();
    await p.waitForTimeout(130);
  };
const shot = async (n) => {
  await p.waitForTimeout(280);
  await p.screenshot({ path: dir + "/" + n + ".png" });
};
const key = "fatecards-act1-v1",
  pk = "fatecards-eternal-v1",
  read = (k = key) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), k);
const session = engine === "chromium" ? await ctx.newCDPSession(p) : null;
async function touch(type, xy) {
  await session.send("Input.dispatchTouchEvent", {
    type: "touch" + type,
    touchPoints: xy.map(([x, y], id) => ({ x, y, id })),
  });
}
async function hold(i) {
  const box = await act("node:" + i).boundingBox(),
    x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  if (session) await touch("Start", [[x, y]]);
  else {
    await p.mouse.move(x, y);
    await p.mouse.down();
  }
  await p.waitForTimeout(590);
  if (session) await touch("End", []);
  else await p.mouse.up();
  await p.locator(".jewel").waitFor();
}
try {
  await p.goto(url);
  if (!process.env.FIXTURE) {
    await shot("start");
    assert.equal(await p.locator(".home button").count(), 2);
    await tap("new");
    assert.equal(await p.locator(".growth").count(), 0);
    await tap("length");
    await tap("start:0");
    assert.equal((await read(pk)).earned, 0);
    let before;
    for (let i = 0; i < 5; i++) {
      const s = await read();
      assert.equal(s.phase, "map");
      before = s;
      await tap("go");
      if (s.node === 3) continue;
      await tap("speed");
      await tap("speed");
      await p.locator(".report").waitFor({ timeout: 40000 });
      if ((await read()).phase !== "report") break;
      await tap("next");
    }
    await p.locator(".intro").waitFor();
    await p.waitForTimeout(850);
    await shot("intro");
    await tap("understood");
    await shot("settle");
    const earned = (await read(pk)).earned;
    assert(earned >= 5 && earned <= 15);
    console.log("first", earned);
    const legacy = JSON.parse((await read()).replay);
    delete legacy.trace;
    await tap("home");
    await shot("home");
    assert.equal(await p.locator(".home button").count(), 3);
    await tap("eternal");
    await shot("roots");
    assert.equal(await p.locator(".mark").count(), 10);
    await tap("node:0");
    assert.equal(await p.locator(".jewel").count(), 1);
    await tap("closeMark");
    await hold(0);
    assert(await act("buyMark:0").isDisabled());
    await shot("hold");
    await tap("closeMark");
    await p.reload();
    await tap("playMenu");
    await tap("continue");
    assert.equal(await p.locator(".intro").count(), 0);
    assert.equal((await read(pk)).earned, earned);
    // Re-import the same pre-settlement normal adventure after its receipt was consumed.
    await p.evaluate(
      ([k, r]) => localStorage.setItem(k, JSON.stringify(r)),
      [key, before],
    );
    await p.reload();
    await tap("playMenu");
    await tap("continue");
    await tap("go");
    await tap("speed");
    await tap("speed");
    await p.locator(".report").waitFor({ timeout: 40000 });
    assert.equal((await read(pk)).earned, earned);
    assert.equal(await p.locator(".intro").count(), 0);
    console.log("PASS actual first award, reload and import");
    if (session) {
      // A pre-V1 in-flight battle in two tabs sharing one empty account.
      const old = await b.newContext({
        isMobile: true,
        hasTouch: true,
        viewport: size,
      });
      const tabs = await Promise.all([old.newPage(), old.newPage()]);
      await tabs[0].goto(url);
      await tabs[0].evaluate(
        ([k, v]) => localStorage.setItem(k, JSON.stringify(v)),
        [key, legacy],
      );
      await Promise.all(
        tabs.map(async (t) => {
          await t.goto(url);
          for (const a of ["playMenu", "continue", "speed", "speed"])
            await t
              .locator("[data-act=" + a + "]")
              .first()
              .tap();
        }),
      );
      await tabs[0].waitForFunction(
        (k) => JSON.parse(localStorage.getItem(k))?.earned > 0,
        pk,
        { timeout: 40000 },
      );
      await tabs[0].waitForTimeout(1200);
      const [w, run, backup] = await tabs[0].evaluate(
        (keys) => keys.map((k) => JSON.parse(localStorage.getItem(k))),
        [pk, key, key + "-before-eternal"],
      );
      assert.deepEqual(backup, legacy);
      assert.equal(w.earned, run.trace.receipt[3]);
      assert.equal(w.active, "");
      assert.equal(
        (
          await Promise.all(tabs.map((t) => t.locator(".intro").count()))
        ).reduce((a, b) => a + b),
        1,
      );
      await old.close();
      console.log("PASS two tabs, one legacy award and backup", w.earned);
    }
  }
  // An isolated balance fixture covers late purchases without granting anything in the game.
  const reset = async (owned) => {
    await p.evaluate(
      ([pk, w]) => localStorage.setItem(pk, JSON.stringify(w)),
      [pk, { version: 1, earned: 1000, owned, active: "", seed: 0 }],
    );
    await p.reload();
  };
  await reset([]);
  await tap("eternal");
  await act("node:0").press("Enter");
  await p.locator(".jewel").waitFor();
  await tap("closeMark");
  assert.deepEqual((await read(pk)).owned, []);
  await hold(0);
  await tap("buyMark:0");
  await shot("branch");
  assert.deepEqual((await read(pk)).owned, [0]);
  assert.equal(await p.locator(".mark").count(), 12);
  await tap("home");
  if (await act("playMenu").count()) await tap("playMenu");
  await tap("new");
  await tap("start:0");
  await tap("wager");
  await tap("deal");
  if ((await read()).phase === "hand") {
    await tap("peek");
    await shot("first-peek");
    assert.equal((await read()).trace.seen, 1);
  }
  await reset(Array.from({ length: 15 }, (_, i) => i));
  await tap("eternal");
  await shot("full");
  assert.equal(await p.locator(".mark").count(), 22);
  if (session) {
    const pose = () =>
      p.locator(".branches").evaluate((el) => el.style.transform);
    const start = await pose();
    await touch("Start", [
      [145, 400],
      [245, 400],
    ]);
    await touch("Move", [
      [90, 400],
      [300, 400],
    ]);
    await touch("End", []);
    await p.waitForTimeout(150);
    const zoom = await pose();
    assert.notEqual(start, zoom);
    await touch("Start", [[90, 400]]);
    await touch("Move", [[160, 490]]);
    await touch("End", []);
    await p.waitForTimeout(140);
    assert.notEqual(await pose(), zoom);
    await shot("pan");
  }
  await tap("home");
  if (await act("playMenu").count()) await tap("playMenu");
  await tap("new");
  await tap("start:1");
  await shot("edit");
  await tap("operation:1");
  await tap("selectCard:4");
  await tap("imprint:1:4");
  assert.equal((await read()).deck.length, 53);
  await tap("team");
  await tap("carrier:1");
  assert.equal((await read()).trace.carrier, 1);
  await shot("carrier");
  await tap("back");
  await tap("wager");
  await tap("deal");
  if ((await read()).phase === "hand") {
    await tap("peek");
    await shot("peek");
    const top = (await read()).deck.slice(-2);
    await tap("flipTop");
    assert.deepEqual((await read()).deck.slice(-2), top.reverse());
    await shot("flipped");
    await p.reload();
    await tap("playMenu");
    await tap("continue");
    assert.equal((await read()).trace.modified, true);
  }
  // Use a valid 53-card run to reproduce the same 22 on both browsers.
  const r = await read();
  const pile = [...r.deck, ...r.hand, ...r.discard];
  for (const id of [9, 1, 10]) pile.splice(pile.indexOf(id), 1);
  Object.assign(r, {
    phase: "hand",
    deck: [...pile, 10],
    hand: [9, 1],
    discard: [],
    offers: [],
  });
  Object.assign(r.trace, {
    seen: 0,
    modified: false,
    undos: 0,
    pending: false,
  });
  for (const action of ["undoBust", "acceptBust"]) {
    await p.evaluate(
      ([k, r]) => localStorage.setItem(k, JSON.stringify(r)),
      [key, r],
    );
    await p.reload();
    await tap("playMenu");
    await tap("continue");
    await tap("draw");
    assert.equal((await read()).trace.pending, true);
    await shot("rescue");
    await p.reload();
    await tap("playMenu");
    await tap("continue");
    await tap(action);
    const after = await read();
    assert.equal(after.gold, r.gold);
    assert.equal(after.trace.pending, false);
    if (action === "undoBust") assert.deepEqual(after.hand, [9, 1]);
    else assert.equal(after.shards, r.shards + 1);
  }
  assert.deepEqual(errors, []);
  console.log("PASS purchase, gestures, edit, carrier, hand", engine);
} finally {
  await ctx.close();
  if (process.env.VIDEO) await p.video().saveAs(dir + "/run.webm");
  await b.close();
}
