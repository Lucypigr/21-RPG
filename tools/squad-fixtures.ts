import { restore, start, act } from "../src/core/run";
import { battle, tick } from "../src/core/battle";
import { begin } from "../src/core/eternal";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const dir = process.env.SNAP || "evidence/hero-saves";
mkdirSync(dir, { recursive: true });
const skills = Array.from({ length: 15 }, (_, i) => i + 15);
for (const size of [6, 8]) {
  const s = restore(readFileSync("tests/saves/goal2-eight.json", "utf8"));
  s.trace = begin("fixture", skills, true);
  s.guarded = true;
  if (size === 6) s.slots.splice(6, 2, -1, -1);
  const h = { ...start(2, 2).party[0], id: ++s.serial, xp: 180 };
  s.party.push(h);
  s.field[0] = { x: 255, y: 315 };
  s.field[1] = { x: 195, y: 326 };
  s.party[0].hurt = true;
  const check = restore(JSON.stringify(s));
  for (const [a, x, y] of [
    ["escape", 1],
    ["cover", 1, 5],
    ["reserve", h.id],
    ["go", 0],
  ] as const)
    if (!act(check, a, x, y)) throw Error(a);
  const b = battle(check);
  while (!b.end) tick(b);
  console.log(
    size,
    h.id,
    b.end,
    b.time,
    b.history
      .filter((e) => ["補位", "代受", "撤退"].includes(e.label))
      .map((e) => [e.tick, e.who, e.label]),
  );
  writeFileSync(dir + "/" + size + ".json", JSON.stringify(s));
}
const s = start(34, 0);
s.trace = begin("fixture", skills, true);
s.party[0].k = 10;
s.party[0].xp = 516;
s.party[0].path = [1, 2];
s.party[0].t = 3;
for (let i = 2; i <= 4; i++)
  s.party.push({
    ...start(3, 2).party[0],
    id: ++s.serial,
    xp: 60,
    initial: 60,
    t: i === 3 ? 0 : 7,
  });
writeFileSync(dir + "/feed.json", JSON.stringify(restore(JSON.stringify(s))));
