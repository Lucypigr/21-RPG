// Compare recorded player saves through the production combat engine after a build.
import { restore } from "../src/core/run";
import { battle, tick, finish } from "../src/core/battle";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const dir = process.argv[2] || "evidence/growth-quest-chromium-390";
for (let i = 5; i <= 32; i++) {
  const next = restore(readFileSync(dir + "/point" + i + ".json", "utf8"));
  const s = restore(next.replay!);
  const b = battle(s);
  while (!b.end) tick(b);
  assert.equal(b.end, "win");
  assert(finish(s, b));
  assert.equal(s.node, i);
  assert.deepEqual(s.party, next.party);
  assert.deepEqual(s.gear, next.gear);
  assert.equal(s.log.split(" 秒")[0], next.log.split(" 秒")[0]);
  console.log(
    i,
    b.time,
    s.party[0].xp,
    s.party[0].mastery ?? "-",
    b.history.filter((e) => e.reason.startsWith("旋風斬")).length,
  );
}
