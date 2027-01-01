import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
import { readFileSync, mkdirSync } from "node:fs";
const [engine = "chromium", w = "390", url = "http://127.0.0.1:4173/"] =
  process.argv.slice(2);
const dir = "evidence/read66-" + engine + w;
mkdirSync(dir, { recursive: true });
const b = await { chromium, webkit }[engine].launch();
try {
  const p = await b.newPage({
    viewport: { width: +w, height: w === "320" ? 568 : 844 },
    isMobile: true,
    hasTouch: true,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(6500);
  const tap = async (a) => {
    await p
      .locator('[data-act="' + a + '"]')
      .first()
      .tap();
    await p.waitForTimeout(160);
  };
  const shot = async (sel, name) => {
    await p
      .locator(sel)
      .first()
      .evaluate((el) =>
        el.scrollIntoView({
          block: el.matches(".detail,.career") ? "start" : "center",
        }),
      );
    await p.waitForTimeout(200);
    await p.screenshot({ path: dir + "/" + name + ".png" });
  };
  const data = JSON.parse(readFileSync("tests/saves/map4.json"));
  const colors = new Set(),
    traits = new Set();
  await p.goto(url);
  for (let i = 0; i < 41; i++) {
    const k = i < 5 ? i : i < 20 ? i + 5 : 10,
      q = i % 4,
      t = i;
    Object.assign(data.party[0], {
      k,
      xp: i < 5 ? 180 : 520,
      q,
      path: i < 5 ? [] : [1, 2, 1],
      birth: [],
      t,
      extra: q === 3 ? [(i + 1) % 41] : [],
    });
    await p.evaluate(
      (d) => localStorage.setItem("fatecards-act1-v1", JSON.stringify(d)),
      data,
    );
    await p.reload();
    await tap("continue");
    await tap("team");
    if (i === 0) {
      await tap("select:11");
      await tap("select:1");
      assert(
        await p.evaluate(
          () =>
            document.querySelector(".detail b").getBoundingClientRect().top >=
            document.querySelector(".sheet header").getBoundingClientRect()
              .bottom,
        ),
      );
    }
    const hero = p.locator(".powers");
    assert.doesNotMatch(
      await p.locator(".team").innerText(),
      /無契|追擊弱敵|能力與命契/,
    );
    assert.match(await hero.locator(".ordinary").innerText(), /普攻.*100%/);
    const desc = await hero.locator(".moves .ability").innerText();
    assert.match(desc, /技能/);
    assert.match(desc, i < 5 ? /每第 3 次攻擊/ : /首次及每第 3 次攻擊/);
    assert.match(desc, /%/);
    if (k === 2) assert.match(desc, /穿心.*\n.*260%/s);
    const facts = await hero.locator(".facts p:not(.bond)").allInnerTexts();
    assert.equal(facts.length, q === 3 ? 2 : 1);
    facts.forEach((x) => {
      assert(x.length > 7);
      traits.add(x);
    });
    assert.equal(await hero.locator(".bond").count(), 0);
    assert.equal(
      await p.locator(".detail .tier").first().innerText(),
      ["普通", "精良", "史詩", "傳說"][q],
    );
    const color = (sel) =>
      p
        .locator(sel)
        .first()
        .evaluate((el) => getComputedStyle(el).color);
    const c = await color(".detail .tier");
    assert.equal(c, await color(".detail b"));
    colors.add(c);
    assert.deepEqual(
      await p
        .locator(".moves,.facts,.routecard,.team")
        .evaluateAll((els) =>
          els
            .filter((e) => e.scrollWidth > e.clientWidth + 2)
            .map((e) => e.className),
        ),
      [],
    );
    await shot(".detail", "hero" + String(k).padStart(2, "0"));
    if (i < 5) {
      const rows = await p.locator(".routecard .ability").allInnerTexts();
      assert.equal(rows.length, 3);
      rows.forEach((r) => assert.match(r, /每第 3 次攻擊.*%/s));
      await shot(".career", "family" + k);
    }
    console.log(k, c, desc.split("\n")[0]);
  }
  assert.equal(colors.size, 4);
  assert.equal(traits.size, 41);
  await tap("book");
  await p
    .locator(".book details")
    .evaluateAll((ds) => ds.forEach((d) => (d.open = true)));
  assert.equal(await p.locator(".pages .ability").count(), 20);
  assert.equal(await p.locator(".book .receipt>b").count(), 41);
  assert.equal(await p.locator(".book .receipt .tier").count(), 24);
  assert.equal(
    await p.locator(".book .receipt").first().locator("p").count(),
    11,
  );
  assert.match(
    await p.locator(".book").innerText(),
    /異域知識.*不同基礎職業.*8 XP/s,
  );
  await shot(".book .receipt", "seals");
  assert.deepEqual(errors, []);
  console.log(
    "PASS 20 heroes, 15 routes, 41 traits, 10 seals, 24 items, 4 colors",
  );
} finally {
  await b.close();
}
