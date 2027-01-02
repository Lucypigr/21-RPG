import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { restore } from "../src/core/run";
import { battle, tick, finish } from "../src/core/battle";
for (const mode of [2, 3, 1]) {
  const data = JSON.parse(
    readFileSync(process.argv[2] + "/" + mode + ".json", "utf8"),
  );
  const s = restore(JSON.stringify(data.start));
  const b = battle(s);
  while (!b.end) tick(b);
  const mist = b.history.filter((e) => e.reason === "毒霧");
  if (mode === 3) {
    assert(mist.length);
    assert(mist.every((e) => e.tick % 100 === 0 && e.value <= 12));
  }
  if (mode === 2) assert(b.history.some((e) => e.label === "第二波"));
  assert(finish(s, b));
  assert(!finish(s, b));
  assert.deepEqual(JSON.parse(JSON.stringify(s)), data.end);
  console.log(
    "PASS",
    mode,
    b.time,
    [...new Set(mist.map((e) => e.tick))],
    s.note,
  );
}
