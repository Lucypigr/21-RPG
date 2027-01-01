// Pair identical formations, traits and seeds. Only the tested promotion changes.
import { start, act, names } from "../src/core/run";
import { battle, tick } from "../src/core/battle";
for (let k = 10; k <= 24; k++) {
  const data = [];
  for (const challenge of [false, true]) {
    let wins = 0,
      time = 0,
      remaining = 0,
      casts = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const s = start(seed, 0);
      s.node = 4;
      s.guarded = challenge;
      const h = s.party[0];
      h.k = k % 5;
      h.xp = 180;
      for (let j = 0; j < 5; j++) {
        const id = ++s.serial;
        s.party.push({
          ...h,
          id,
          k: (seed + j) % 5,
          t: (seed + j) % 36,
          q: seed % 2,
          xp: 25,
        });
        s.slots[s.slots.indexOf(0)] = id;
      }
      if (!act(s, "promote", 1, k)) throw Error("promotion");
      act(s, "branch", 1, 1);
      act(s, "branch", 1, 1);
      act(s, "go");
      const b = battle(s);
      while (!b.end) tick(b);
      wins += Number(b.end === "win");
      time += b.time;
      casts += b.units.find((u) => u.id === 1)!.casts;
      remaining += b.units.reduce((n, u) => n + (u.id > 0 ? u.hp : 0), 0);
    }
    data.push([wins, time / 800, Math.round(remaining / 40), casts]);
  }
  console.log(names[k], JSON.stringify(data));
}
