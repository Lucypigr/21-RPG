import { foes, level, names, skills, type Run } from "./run";
const health = [155, 106, 120, 222, 126, 83, 99, 132, 580, 1450];
const attack = [14, 17, 14, 11, 11, 8, 10, 12, 22, 35];
export function battle(s: Run) {
  const ids = s.slots.filter((i) => i > 0).concat(foes[s.node].map((k) => -k));
  const units = ids.map((id, i) => {
    const h = s.party.find((h) => h.id === id),
      k = h ? h.k : -id,
      p = h ? s.slots.indexOf(id) : i % 3;
    const factor = h ? 1 + 0.18 * h.q + 0.17 * (level(h.xp) - 1) : 1;
    const max = Math.round(health[k] * factor) + (s.gear[1] === id ? 45 : 0);
    return {
      id,
      k,
      max,
      hp: h?.hurt ? Math.ceil(max * 0.55) : max,
      atk: Math.round(attack[k] * factor) + (s.gear[0] === id ? 5 : 0),
      x: h ? (p < 4 ? 174 : 66) : k === 7 ? 658 : 556,
      y: 315 + (p % 4) * 72 + (p >= 4 ? 19 : 0),
      wait: 10 + i * 3,
      count: 0,
      t: h?.t,
      ring: s.gear[2] === id,
      block: 0,
      dealt: 0,
      taken: 0,
      heal: 0,
      wind: 0,
      target: 0,
      special: false,
      moving: false,
    };
  });
  return {
    units,
    time: 0,
    end: "" as "" | "win" | "loss",
    events: [] as { who: number; to: number; value: number; label: string }[],
  };
}
export type Fight = ReturnType<typeof battle>;
export function tick(b: Fight) {
  if (b.end) return;
  b.time++;
  b.events = [];
  for (const u of b.units) {
    if (u.hp <= 0) continue;
    u.moving = false;
    u.block = Math.max(0, u.block - 1);
    const living = b.units.filter((v) => v.hp > 0),
      enemy = living.filter((v) => u.id * v.id < 0),
      friends = living.filter((v) => u.id * v.id > 0);
    if (!enemy.length) break;
    const dist = (v: typeof u) => Math.hypot(v.x - u.x, (v.y - u.y) * 0.32);
    const priority = (v: typeof u) =>
      v.block ? -1 : u.t === 4 || u.k === 2 ? v.hp / v.max : dist(v);
    const target = enemy.sort((a, c) => priority(a) - priority(c))[0];
    if (!u.wind) {
      const range = [104, 470, 510, 100, 440, 98, 345, 510, 134, 270][u.k];
      if (dist(target) > range) {
        const speed = u.t === 3 ? 6 : u.k === 5 ? 5 : 3;
        const sign = Math.sign(target.x - u.x);
        u.x += sign * speed;
        if (u.id < 0)
          u.y +=
            Math.sign(target.y - u.y) * Math.min(1, Math.abs(target.y - u.y));
        u.moving = true;
        continue;
      }
      if (--u.wait > 0) continue;
      u.special = ++u.count % 3 === 0;
      u.wind = u.special ? (u.k === 9 ? 27 : 13) : 7;
      u.target = target.id;
      if (u.special && u.k === 3) u.block = 56;
      if (u.special)
        b.events.push({
          who: u.id,
          to: target.id,
          value: 0,
          label: skills[u.k].split(" ·")[0],
        });
      continue;
    }
    if (--u.wind) continue;
    const v = enemy.find((e) => e.id === u.target) || target;
    const hit = (victim: typeof u, power: number) => {
      if (!victim.hp) return;
      const amount = Math.min(
        victim.hp,
        Math.max(
          1,
          Math.round(
            u.atk *
              power *
              (victim.block ? 0.45 : 1) *
              (victim.t === 5 && !victim.taken ? 0.5 : 1),
          ),
        ),
      );
      victim.hp -= amount;
      victim.taken += amount;
      u.dealt += amount;
      b.events.push({
        who: u.id,
        to: victim.id,
        value: amount,
        label: "−" + amount,
      });
    };
    if (u.special && u.k === 4) {
      const low = friends.sort((a, c) => a.hp / a.max - c.hp / c.max)[0];
      const value = Math.min(low.max - low.hp, u.atk * 3);
      low.hp += value;
      u.heal += value;
      if (value)
        b.events.push({
          who: u.id,
          to: low.id,
          value: -value,
          label: "+" + value,
        });
      else hit(v, 1);
    } else if (u.special && [1, 8, 9].includes(u.k))
      enemy.forEach((e) => hit(e, u.k === 1 ? 1.55 : u.k === 8 ? 0.75 : 1));
    else {
      hit(v, u.special && u.k === 2 ? 2.6 : 1);
      if (u.special && u.k === 0) hit(v, 1);
    }
    u.wait = Math.round(
      [24, 31, 23, 29, 28, 29, 31, 35, 35, 34][u.k] *
        (u.ring ? 0.8 : 1) *
        (u.k === 9 && u.hp < u.max / 2 ? 0.72 : 1),
    );
  }
  if (!b.units.some((v) => v.hp && v.id < 0)) b.end = "win";
  else if (!b.units.some((v) => v.hp && v.id > 0) || b.time >= 1800)
    b.end = "loss";
}
export function finish(s: Run, b: Fight) {
  if (s.phase !== "fight" || !b.end) return false;
  const team = b.units.filter((u) => u.id > 0);
  s.summary = team
    .map(
      (u) =>
        names[u.k] +
        " · 傷 " +
        u.dealt +
        "　承 " +
        u.taken +
        "　療 " +
        u.heal +
        (u.hp ? "" : "　倒下"),
    )
    .join("\n");
  if (b.end === "loss") {
    s.phase = "lost";
    s.note =
      b.time >= 1800
        ? "超過 90 秒 · 試著提高輸出"
        : "全隊倒下 · 試著讓守衛站在前排";
  } else {
    for (const u of team) {
      const h = s.party.find((h) => h.id === u.id)!;
      h.hurt = !u.hp;
      h.xp = Math.min(520, h.xp + 3);
    }
    s.note = [
      "召喚券 +2 · 取得杉甲",
      "召喚券 +2",
      "召喚券 +2 · 取得星環",
      "",
      "鹿王的王冠化作星塵。",
    ][s.node];
    if (s.node === 0) s.gear[1] = 0;
    if (s.node === 2) s.gear[2] = 0;
    if (s.node < 4) s.tickets += 2;
    s.phase = ++s.node === 5 ? "won" : "report";
  }
  s.rev++;
  return true;
}
