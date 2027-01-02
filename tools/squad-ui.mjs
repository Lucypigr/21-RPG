import assert from "node:assert/strict";
import { chromium, webkit } from "playwright";
import { mkdirSync } from "node:fs";
const [engine = "chromium", url = "http://127.0.0.1:4391/"] =
  process.argv.slice(2);
const dir =
  "evidence/squad-" + engine + (url.startsWith("https") ? "-live" : "");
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
const prefix = url.includes("/classes-50/")
    ? "classes-50:"
    : url.includes("/hero-v2/")
      ? "hero-v2:"
      : "",
  key = prefix + "fatecards-act1-v1",
  pk = prefix + "fatecards-eternal-v1",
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
import { readFileSync } from "node:fs";
const seq = async (...acts) => {
  for (const a of acts) await tap(a);
};
const all = Array.from({ length: 15 }, (_, i) => 15 + i);
async function load(fixture, owned = all) {
  const save = fixture
    ? JSON.parse(readFileSync("evidence/hero-saves/" + fixture + ".json"))
    : null;
  await p.evaluate(
    ([pk, key, owned, s]) => {
      localStorage.setItem(
        pk,
        JSON.stringify({
          version: 1,
          earned: 990,
          owned,
          active: s ? "fixture" : "",
          seed: s?.seed || 0,
        }),
      );
      if (s) localStorage.setItem(key, JSON.stringify(s));
      else localStorage.removeItem(key);
    },
    [pk, key, owned, save],
  );
  await p.reload();
  if (save) await seq("playMenu", "continue");
}
try {
  await p.goto(url + "?seed=261");
  if (!process.env.ONLY) {
    await load(null, []);
    await tap("eternal");
    await shot("roots");
    assert.equal(await p.locator(".mark").count(), 10);
    await hold(15);
    await shot("hold");
    await tap("buyMark:15");
    assert.deepEqual((await read(pk)).owned, [15]);
    await shot("opened");
    await seq("home", "new", "start:0", "wager", "deal", "draw");
    assert((await read()).offers.every((h) => h.xp === 25));
    await shot("lv2");
    await load(null);
    await tap("eternal");
    if (session) {
      await touch("Start", [[170, 630]]);
      await touch("Move", [[170, 495]]);
      await touch("End", []);
    } else {
      await p.mouse.move(150, 470);
      await p.mouse.down();
      await p.mouse.move(150, 280);
      await p.mouse.up();
    }
    await shot("tree");
    await seq(
      "home",
      "new",
      "start:0",
      "wager",
      "recruitMenu",
      "seek:2",
      "train",
    );
    await shot("recruit");
    await seq("toBet", "deal", "draw");
    await p.locator('[data-act="pick:0"]').waitFor();
    const h = (await read()).offers[0];
    assert.equal(h.k, 2);
    assert.equal(h.xp, 60);
    await shot("lv3");
    await seq("pick:0", "freshHero:" + h.id, "reroll:" + h.id + ":0");
    const next = (await read()).trace.squad.choice.next;
    await shot("reroll");
    await p.reload();
    await seq("playMenu", "continue", "decide:" + h.id + ":1");
    assert.equal((await read()).party[1].t, next);
  }
  if (!process.env.ONLY || process.env.ONLY === "feed") {
    await load("feed");
    await seq("team", "reclass:1", "previewJob:15");
    await shot("respec");
    await seq(
      "respec:1:15",
      "inherit",
      "material:3",
      "review",
      "divide:2:1",
      "passTrait:3:0",
    );
    await shot("split");
    await tap("consume");
    const s = await read();
    assert.equal(s.party[0].k, 15);
    assert.equal(s.party[0].t, 0);
    assert.equal(s.party[1].xp, 71);
    assert.equal(s.party[0].xp, 850);
  }
  await load(6);
  await seq(
    "team",
    "select:1",
    "escape:1",
    "cover:1:5",
    "lethal:1",
    "lethal:1",
  );
  await shot("orders");
  await seq("select:18", "reserve:18");
  await shot("reserve");
  await seq("back");
  await p.reload();
  await seq("playMenu", "continue", "go");
  await p.waitForFunction(
    () => parseFloat(document.querySelector("#clock")?.textContent) >= 1.8,
  );
  await shot("guard");
  await p.locator("#hp18").waitFor({ timeout: 45000 });
  await shot("reinforce");
  await seq("speed", "speed");
  await p.locator(".report").waitFor({ timeout: 60000 });
  const s = await read();
  assert.equal(s.trace.squad.flee, -1);
  assert.equal(s.trace.squad.bench, -1);
  assert.equal(s.trace.died, true); // two other teammates die in this encounter
  assert.equal(s.trace.receipt[1], 0);
  assert.equal(await p.locator(".stats > div").count(), 8);
  assert.match(await p.locator(".report").innerText(), /撤退.*補位/);
  await shot("summary");
  assert.deepEqual(errors, []);
  console.log("PASS", engine, s.trace.receipt);
} catch (e) {
  await shot("error");
  console.log((await p.locator("main").innerText()).slice(-320));
  throw e;
} finally {
  await ctx.close();
  if (process.env.VIDEO) await p.video().saveAs(dir + "/run.webm");
  await b.close();
}
