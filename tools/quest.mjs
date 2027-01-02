import { chromium, webkit } from "playwright";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";
const engine = process.argv[2] || "chromium",
  seed = 382,
  w = Number(process.argv[4] || 390);
const normal = process.env.NORMAL === "1";
const dir = "evidence/growth-quest-" + engine + "-" + w;
mkdirSync(dir, { recursive: true });
const browser = await { chromium, webkit }[engine].launch();
try {
  const size = { width: w, height: w === 320 ? 568 : 844 };
  const context = await browser.newContext({
    viewport: size,
    hasTouch: true,
    isMobile: true,
    ...(process.env.VIDEO ? { recordVideo: { dir, size } } : {}),
  });
  const p = await context.newPage();
  p.setDefaultTimeout(16000);
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e);
    console.log(e);
  });
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const state = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem("fatecards-act1-v1")));
  const tap = async (a) => {
    const writes =
      /^(deal|stand|draw|pick|feed|go|gear|next|consume|branch|camp|favorite|promote)(:|$)/.test(
        a,
      );
    const prior = writes ? (await state()).rev : null;
    await p
      .locator('[data-act="' + a + '"]')
      .first()
      .tap();
    if (writes) {
      await p.waitForFunction(
        (rev) =>
          JSON.parse(localStorage.getItem("fatecards-act1-v1")).rev > rev,
        prior,
        { timeout: 8000 },
      );
    } else if (a.startsWith("start:")) {
      await p.locator(".map").waitFor();
    } else await p.waitForTimeout(40);
  };
  const shot = async (a) => {
    await p.waitForTimeout(220);
    await p.screenshot({ path: dir + "/" + a + ".png" });
    assert(
      await p.evaluate(
        () => document.querySelector("main").scrollWidth <= innerWidth + 1,
      ),
      a,
    );
  };
  await p.goto((process.argv[3] || "http://127.0.0.1:4173/") + "?seed=" + seed);
  const seq = async (...actions) => {
    for (const a of actions) {
      console.log(a);
      await tap(a);
      if (/^(camp|branch|promote|consume)/.test(a)) await p.waitForTimeout(550);
    }
  };
  const checkpoint = Number(process.env.RESUME || 0);
  if (checkpoint) {
    await p.evaluate(
      (raw) => localStorage.setItem("fatecards-act1-v1", raw),
      readFileSync(dir + "/point" + checkpoint + ".json", "utf8"),
    );
    await p.reload();
    await tap("playMenu");
    await tap("continue");
  } else {
    await seq("new");
    await shot("starter");
    await seq("start:0", "team", "gear:1:0", "back");
    let choice = false;
    for (let n = 0; n < 5; n++) {
      assert.equal((await state()).node, n);
      if (n === 3) {
        await seq("fire", "camp:7", "back", "go");
        continue;
      }
      if (n === 1 || n === 2) await shot("unlock" + n);
      while (
        (await state()).gold >= 2 + (await state()).hands &&
        (await state()).party.length < (n === 4 ? 14 : n === 2 ? 8 : 6)
      ) {
        await seq("wager", "deal");
        while ((await state()).phase === "hand")
          await seq(
            Number(await p.locator(".score strong").textContent()) < 18
              ? "draw"
              : "stand",
          );
        const r = await state();
        if (r.offers.length === 3) {
          assert.equal(new Set(r.offers.map((h) => h.k)).size, 3);
          choice = true;
          await shot("choice");
        }
        if (r.offers.length) await seq("pick:0");
      }
      if (n === 1 || n === 2)
        assert((await state()).party.some((h) => h.k === n + 2));
      if (n === 4) {
        assert(choice);
        await seq("team", "select:1");
        await seq(
          "inherit",
          ...[2, 5, 16, 3, 7, 4].map((id) => "material:" + id),
          "review",
        );
        if (await p.locator("[data-act=arm]").count()) await seq("arm");
        await seq("consume", "close");
        for (const k of [10, 20, 15]) await seq("previewJob:" + k);
        await shot("routes");
        await seq("promote:1:15", "branch:1:1");
        const r = await state();
        assert(r.party[0].xp >= 180 && r.party[0].xp < 520);
        assert.equal(r.party[0].k, 15);
        assert.deepEqual(r.party[0].path, [1]);
        assert.equal(r.gear[0], 1);
        assert.equal(await p.locator("[data-act='branch:1:1']").count(), 0);
        await shot("promoted");
        await p.reload();
        await seq("playMenu", "continue");
        assert.deepEqual(await state(), r);
        for (const id of r.party
          .filter((h) => !r.slots.includes(h.id))
          .map((h) => h.id)) {
          await seq("deploy:" + id);
          const rect = await p.locator(".field").boundingBox(),
            s = await state(),
            pos = s.field[s.slots.indexOf(0)];
          await p.touchscreen.tap(
            rect.x + (rect.width * pos.x) / 480,
            rect.y + (rect.height * pos.y) / 600,
          );
          await p.waitForFunction(
            (id) =>
              JSON.parse(
                localStorage.getItem("fatecards-act1-v1"),
              ).slots.includes(id),
            id,
            { timeout: 2500 },
          );
        }
        assert((await state()).slots.every((i) => i > 0));
        await tap("done");
        await shot("eight");
      }
      await seq("go");
      await p.waitForSelector("canvas");
      if (n === 4) {
        for (let i = 0; i < 5; i++) {
          await p.waitForTimeout(850);
          await shot("boss" + i);
        }
      }
      if (!normal) await seq("speed", "speed");
      await p.waitForSelector(".stats", { timeout: 125000 });
      await seq("next");
    }
  }
  const find = (a) => p.locator('[data-act^="' + a + '"]:enabled').first();
  for (let n = checkpoint || 5; n < 33; n++) {
    const d = (n - 5) % 7;
    writeFileSync(dir + "/point" + n + ".json", JSON.stringify(await state()));
    await shot("road" + n);
    await tap("road:" + (d === 6 ? 0 : d === 0 ? 0 : n % 4 === 0 ? 1 : 0));
    await shot("choice" + n);
    if (await find("rune:11").count()) {
      await tap("rune:11");
      await shot("forge" + n);
      if (!(await find("forge:").count())) {
        await tap("rune:-1");
        await tap("rune:2");
        await shot("alternate" + n);
      }
      await find("forge:").tap();
    } else if (n === 11) await tap("take:2");
    else if (await find("take:").count()) await find("take:").tap();
    else await tap("pass");
    await p.locator("[data-act=wager]").waitFor();
    if (d === 0) {
      await tap("routeMap");
      await shot("map" + n);
      await tap("back");
    }
    if (n === 7) {
      const paid = await state();
      await p.reload();
      await tap("playMenu");
      await tap("continue");
      assert.deepEqual(await state(), paid);
    }
    if ((await state()).shards >= 3 && (await state()).party.length < 14)
      await seq("redeem", "pick:0");
    const r = await state();
    const reserve = r.party.filter((h) => !r.slots.includes(h.id));
    if (reserve.length >= 2 || (d === 6 && reserve.length)) {
      const h = r.party
        .filter((h) => r.slots.includes(h.id) && h.xp < 850)
        .sort(
          (a, b) => Number(b.id === 1) - Number(a.id === 1) || a.xp - b.xp,
        )[0];
      if (h) {
        await seq(
          "team",
          "select:" + h.id,
          "inherit",
          ...reserve.map((h) => "material:" + h.id),
          "review",
        );
        if (await p.locator("[data-act=arm]").count()) await tap("arm");
        await seq("consume", "close");
        if (h.k < 5 && (await find("previewJob:").count())) {
          const route = h.k + 10 + (h.k === 4 ? 10 : 0);
          await seq("previewJob:" + route, "promote:" + h.id + ":" + route);
        }
        while (await find("branch:").count())
          await seq("branch:" + h.id + ":1");
        await tap("back");
      }
    }
    for (let j = 0; j < 2; j++) {
      const v = await state();
      if (v.gold < 7 + v.hands || v.party.length >= 14) break;
      await tap("wager");
      await p.getByRole("button", { name: "+5", exact: true }).tap();
      await tap("deal");
      while ((await state()).phase === "hand")
        await tap(
          Number(await p.locator(".score strong").textContent()) < 18
            ? "draw"
            : "stand",
        );
      if ((await state()).phase === "offer") await tap("pick:0");
    }
    if (n === 11) await seq("team", "select:6", "bag", "gear:6:6", "back");
    if (d === 6 || d === 0 || d === 3) {
      await tap("team");
      if (await find("outfit").count()) await tap("outfit");
      const snapshot = await state();
      for (const h of snapshot.party.filter(
        (h) => snapshot.slots.includes(h.id) && h.xp >= 180 && h.k < 5,
      )) {
        await tap("select:" + h.id);
        const k = h.k + ([0, 1].includes(h.k) ? 15 : 10);
        await seq("previewJob:" + k, "promote:" + h.id + ":" + k);
        while (await find("branch:").count())
          await seq("branch:" + h.id + ":1");
      }
      await tap("back");
    }
    const next = await state();
    const pending = next.party.filter(
      (h) =>
        next.slots.includes(h.id) &&
        h.k >= 10 &&
        !h.practice &&
        h.xp >= [180, 380, 520][h.path?.length || 0],
    );
    if (pending.length) {
      await tap("team");
      for (const h of pending) {
        await tap("select:" + h.id);
        await seq("branch:" + h.id + ":1");
        await shot("growth" + h.id + "-" + (h.path?.length || 0));
      }
      await tap("back");
    }
    for (const h of (await state()).party.filter(
      (h) => h.xp === 850 && h.path?.length === 3 && !h.mastery && !h.practice,
    )) {
      await seq("team", "select:" + h.id);
      const id = (
        await p.locator(".mastery .routecard").last().getAttribute("data-act")
      ).split(":")[1];
      await tap("previewJob:" + id);
      await shot("choice10");
      await seq("master:" + h.id + ":" + id);
      await shot("master10");
      await tap("back");
    }
    await shot("ready" + n);
    await tap("go");
    await p.waitForSelector("#arena canvas");
    await seq("speed", "speed");
    await p.waitForTimeout(1700);
    await shot("combat" + n);
    await p.waitForSelector(".stats", { timeout: 145000 });
    const v = await state();
    console.log(n, v.phase, v.gold, v.note);
    assert.notEqual(v.phase, "lost");
    if (n !== 32) await tap("next");
  }
  assert.equal((await state()).phase, "won");
  await shot("won");
  assert.deepEqual(errors, []);
  await context.close();
  if (process.env.VIDEO) await p.video().saveAs(dir + "/career.webm");
  console.log("PASS");
} finally {
  await browser.close();
}
