import assert from "node:assert/strict";
import { chromium, webkit } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
const [engine = "chromium", url = "http://127.0.0.1:4493/map-v3/"] =
  process.argv.slice(2);
const dir =
  (process.env.RISKS ? "evidence/risk-" : "evidence/map-") +
  engine +
  (url.startsWith("https") ? "-live" : "");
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
const prefix = url.includes("pixel-ui/") ? "pixel-ui:" : "map-v3:",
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
const all = Array.from({ length: 18 }, (_, i) => 30 + i);
async function load(s = null, owned = all) {
  await p.evaluate(
    ([pk, key, owned, s]) => {
      localStorage.setItem(
        pk,
        JSON.stringify({
          version: 1,
          earned: 1170,
          owned,
          active: s?.trace.id || "",
          seed: s?.seed || 0,
        }),
      );
      if (s) localStorage.setItem(key, JSON.stringify(s));
      else localStorage.removeItem(key);
    },
    [pk, key, owned, s],
  );
  await p.reload();
  if (s) await seq("playMenu", "continue");
}
async function drag(d) {
  const y = size.height - 70;
  if (session) {
    await touch("Start", [[153, y]]);
    await touch("Move", [[153, y - d]]);
    await touch("End", []);
  } else {
    await p.mouse.move(153, y);
    await p.mouse.down();
    await p.mouse.move(153, y - d, { steps: 10 });
    await p.mouse.up();
  }
  await p.waitForTimeout(170);
}
const fixture = (n) =>
  JSON.parse(
    readFileSync(
      (process.env.SNAP || "evidence/map-saves") + "/1-" + n + ".json",
    ),
  );
try {
  await p.goto(url);
  if (process.env.RISKS) {
    for (const mode of [2, 3, 1]) {
      const initial = fixture(20);
      await load(initial);
      await seq("road:" + (mode === 1 ? 1 : 0), "pass");
      await p.locator(".risk summary").tap();
      await tap("risk:" + mode);
      await shot("risk" + mode);
      await tap("go");
      const start = await read();
      assert.equal(start.phase, "fight");
      assert.equal(start.trace.atlas.mode, mode);
      await seq("speed", "speed");
      if (mode === 2)
        await p
          .getByText("第二波", { exact: true })
          .waitFor({ timeout: 45000 });
      else
        await p.waitForFunction(
          () =>
            parseFloat(document.querySelector("#clock")?.textContent) >= 5.1,
        );
      assert.equal(await act("wager").count(), 0);
      await shot("clash" + mode);
      await act("next").waitFor({ timeout: 45000 });
      const end = await read();
      assert.equal(end.node, initial.node + 1);
      assert.equal(end.trace.round, initial.trace.round + 1);
      assert.equal(end.trace.atlas.mode, 0);
      await shot("report" + mode);
      await p.reload();
      await seq("playMenu", "continue");
      assert.deepEqual(await read(), end);
      writeFileSync(dir + "/" + mode + ".json", JSON.stringify({ start, end }));
      console.log("WIN", mode, end.note);
    }
  } else {
    await load(null, []);
    await tap("eternal");
    await drag(356);
    await hold(30);
    await shot("unlock");
    await tap("buyMark:30");
    assert.deepEqual((await read(pk)).owned, [30]);
    await load();
    await tap("eternal");
    await drag(393);
    await drag(170);
    await shot("tree");
    await drag(385);
    await shot("income");
    await seq("home", "new", "night");
    await shot("night");
    await tap("start:0");
    assert((await read()).trace.atlas.hard);
    await load(fixture(18));
    await seq("road:0", "take:0", "go");
    await tap("speed");
    await tap("speed");
    await act("next").waitFor({ timeout: 45000 });
    await tap("next");
    const before = (await read()).trace.atlas.offers;
    assert.equal(before.length, 4);
    await shot("draft");
    await tap("again");
    const reroll = (await read()).trace.atlas.offers;
    assert.notDeepEqual(before, reroll);
    await seq("boon:" + reroll[0]);
    await shot("second");
    await p.reload();
    await seq("playMenu", "continue");
    assert.equal(await act("again").count(), 0);
    await tap("boon:" + reroll[1]);
    assert.deepEqual((await read()).trace.atlas.powers, reroll.slice(0, 2));
    await shot("road");
    for (const [name, node] of [
      ["merchant", 8],
      ["mimic", 6],
      ["shop", 8],
      ["barter", 8],
      ["treasure", 6],
    ]) {
      const s = fixture(node);
      s.seed = Number(
        process.env[name] ||
          { merchant: 3, mimic: 8, shop: 1, barter: 2, treasure: 2 }[name],
      );
      s.gold = 100;
      s.gear[0] = 0;
      await load(s);
      await tap("road:0");
      await shot(name);
      await tap("take:0");
      if (name === "mimic") {
        await tap("go");
        await p.waitForTimeout(2800);
        await shot("fight");
        await seq("speed", "speed");
        await act("next").waitFor({ timeout: 40000 });
        await shot("loot");
        assert((await read()).trace.atlas.relics.includes(2));
      }
    }
    await load(fixture(25));
    await seq("road:0", "pass");
    await p.locator(".risk summary").tap();
    await shot("risk");
    await tap("risk:4");
    await shot("ready");
    await tap("go");
    await seq("speed", "speed");
    await act("next").waitFor({ timeout: 45000 });
    await shot("king");
    assert((await read()).trace.atlas.relics.includes(3));
  }
  assert.deepEqual(errors, []);
  console.log("PASS", engine);
} catch (e) {
  await shot("error");
  console.log((await p.locator("main").innerText()).slice(-350));
  throw e;
} finally {
  await ctx.close();
  if (process.env.VIDEO) await p.video().saveAs(dir + "/run.webm");
  await b.close();
}
