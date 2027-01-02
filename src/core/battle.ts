import { maxXP, form } from "./mastery";
import { power, artifact, draft, risks, treasures } from "./atlas";
import { adjacent as linked } from "./squad";
import { hasNode } from "./eternal";
import {
  beasts,
  enemies,
  fork,
  area,
  depth,
  boss,
  elite,
  hasRelic,
  endNode,
  pick,
} from "./voyage";
import { enemyPoint, distance, combatDistance, spawnX, axis } from "./field";
import { itemName } from "./build";
import {
  unlockCamp,
  opponents,
  names,
  skills,
  type Run,
  type Hero,
} from "./run";
import { level, has, role, tags, mainSeal, worn } from "./build";
const ranges = [104, 470, 510, 100, 440, 98, 345, 510, 134, 270];
export const attackRange = (k: number) => ranges[role(k)];

// Readiness starts in reach. Back-row archers and mages do not queue by roster index.
const openingWait = (r: number, i: number) =>
  r === 2 ? 1 : r === 1 ? 5 : 10 + i * 3;
const health = [155, 106, 120, 222, 126, 83, 99, 132, 580, 1450];
const attack = [14, 17, 14, 11, 11, 8, 10, 12, 22, 35];
export function stats(s: Run, h: Hero) {
  const r = role(h.k),
    l = level(h.xp),
    factor = 1 + 0.09 * h.q + 0.17 * (l - 1),
    gear = worn(s, h.id),
    p = h.path || [],
    seals = [mainSeal(h), h.mark || 0];
  const a =
    Math.round(
      attack[r] *
        factor *
        (has(h, 13) ? (l >= 4 ? 1.12 : 0.95) : 1) *
        (has(h, 35) ? 1.14 : 1),
    ) + (gear.includes(0) ? 5 : 0);
  const hp =
    Math.round(
      health[r] *
        factor *
        (p[0] === 2 ? 1.25 : 1) *
        (has(h, 7) ? 0.85 : has(h, 36) ? 0.75 : 1) *
        (seals.includes(2) ? 1.12 : 1) *
        (seals.includes(10) ? 0.85 : 1),
    ) + (gear.includes(1) ? 45 : 0);
  return {
    max: hp,
    atk: s.trace?.carrier === h.id ? Math.floor(a * 0.85) : a,
    armor: [8, 1, 4, 14, 3][r] + (gear.includes(10) ? 18 : 0),
    resist: [3, 12, 5, 7, 10][r] + (gear.includes(7) ? 18 : 0),
    crit: has(h, 22)
      ? 0
      : 5 + (gear.includes(8) ? 18 : 0) + (seals.includes(8) ? 10 : 0),
    interval: Math.round(
      [24, 31, 23, 29, 28][r] *
        (gear.includes(2) ? 0.8 : 1) *
        (p[1] === 1 ? 0.82 : 1) *
        (seals.includes(9) ? 0.88 : 1) *
        (has(h, 14) ? (l < 4 ? 0.85 : 1.05) : 1),
    ),
  };
}
type Event = {
  tick: number;
  who: number;
  to: number;
  value: number;
  label: string;
  reason: string;
  spiritOwner?: number;
  x: number;
  y: number;
};
export function battle(s: Run) {
  const mode = s.trace?.atlas.mode ?? 0,
    hard = !!s.trace?.atlas.hard && fork(s);
  const types = fork(s) ? enemies(s) : [];
  const boon = s.voyage?.boon ?? -1;
  const ids = s.slots
    .filter((i) => i > 0)
    .concat(opponents(s).map((k, i) => -k - i * 10));
  function spawn(id: number, i: number, slot?: number) {
    const h = s.party.find((h) => h.id === id),
      k = h ? h.k : -id % 10,
      r = role(k),
      p = slot ?? (h ? s.slots.indexOf(id) : i % 3),
      point = h
        ? s.field[p]
        : enemyPoint(i - ids.length + opponents(s).length, opponents(s).length);
    const st = h
      ? stats(s, h)
      : {
          max: health[k],
          atk: attack[k],
          armor: [2, 0, 6, 12, 8][k - 5],
          resist: k === 9 ? 6 : 3,
          crit: 0,
          interval: [29, 31, 35, 35, 34][k - 5],
        };
    const spec = types[i - ids.length + types.length] ?? -1;
    const suits = h ? h.birth.map((c) => Math.floor(c / 13)) : [];
    const relic = (n: number) => !!h && hasRelic(s, n);
    if (spec >= 0) {
      const tier = area(s),
        d = depth(s);
      const tough = spec >= 19 ? 4.8 : spec >= 12 ? 1.85 : 1;
      st.max = Math.round(
        (490 + tier * 230 + d * 50) * tough * (boon === 3 ? 1.25 : 1),
      );
      st.atk = Math.round(
        (9 +
          tier * 3 +
          d * 0.7 +
          Math.max(0, tier - 1) * (spec >= 12 ? 3 : 1)) *
          (spec >= 19 ? 1.55 : spec >= 12 ? 1.24 : 1) *
          (boon === 1 || boon === 11 ? 1.2 : 1),
      );
      st.armor = Math.max(
        0,
        (tier === 1 ? 32 : 10) + (k === 5 ? 10 : 0) - (boon === 14 ? 20 : 0),
      );
      st.resist = tier === 2 ? 24 : 8;
    } else if (h && relic(14) && ids.length - types.length <= 4)
      st.atk = Math.round(st.atk * 1.3);
    if (spec >= 0) {
      st.max = Math.round(st.max * (hard ? 1.12 : 1) * (mode === 1 ? 1.25 : 1));
      if (mode === 1) st.atk = Math.ceil(st.atk * 1.1);
    }
    const solo = relic(14) && ids.length - types.length <= 4;
    return {
      spec,
      m: h?.mastery ?? 0,
      escort: h?.escort ?? 0,
      hits: 0,
      riposte: 0,
      nextSkill: false,
      executeAt: 0,
      frozen: 0,
      thaw: 0,
      soulEnds: [] as number[],
      skeleton: 0,
      raised: false,
      spread: false,
      rend: 0,
      wall: 0,
      hardened: false,
      interceptions: 0,
      guardAt: 0,
      saved: false,
      grace: false,
      reflectAt: 0,
      fury: false,
      bless: 0,
      reviveShield: 0,
      revivalEnd: 0,
      rescued: false,
      cures: 0,
      immunities: { burn: 0, poison: 0, slow: 0, bleed: 0 },
      wounds: [] as {
        kind: string;
        from: number;
        damage: number;
        next: number;
        left: number;
      }[],
      name:
        form(h?.mastery)?.[2] ??
        (mode === 6 && i === ids.length - 1
          ? "金牙寶箱怪"
          : spec >= 0
            ? beasts[spec][0]
            : names[k]),
      skill: spec >= 0 ? beasts[spec][2] : skills[k].split(" ·")[0],
      thorns: relic(3) && suits.includes(0),
      flame: relic(4) && r === 1,
      frost: relic(10) && r === 3,
      mirror: relic(12) && suits.includes(3),
      leaf: relic(13) && suits.includes(2),
      opening: relic(8) && new Set(suits).size < suits.length,
      id,
      k,
      r,
      p,
      ...st,
      hp: Math.ceil(
        st.max * (h?.hurt ? 0.55 : 1) * (h && boon === 12 ? 0.85 : 1),
      ),
      ts: h ? tags(h) : [],
      gear: h ? worn(s, id) : [],
      seals: h ? [mainSeal(h), h.mark || 0] : [],
      path: h?.path || [],
      shield: h
        ? (solo ? 95 : 0) +
          (boon === 0 ? 75 : 0) +
          (relic(2) && suits.includes(1) ? 45 : 0) +
          (h.borrow ? 35 : 0) +
          (h.scar && has(h, 19) ? 25 : 0) +
          (!fork(s) && s.flags.includes("醫護") ? 12 : 0) +
          (s.gear[11] === id ? 60 : 0)
        : 0,
      x: spawnX(point.x),
      y: point.y,
      front: point.x >= 148,
      wait: openingWait(r, i),
      count: 0,
      block: 0,
      dealt: 0,
      taken: 0,
      heal: 0,
      wind: 0,
      target: 0,
      special: false,
      moving: false,
      casts: 0,
      burn: 0,
      burner: 0,
      bleed: 0,
      bleeder: 0,
      toxin: 0,
      poison: 0,
      slow: 0,
      haste: h && boon === 7 ? 160 : 0,
      spirit: 0,
      exposed: 0,
      retired: false,
      replaced: false,
      revived: false,
      rescue: false,
      first: true,
      protect: 0,
    };
  }
  const units = ids.map((id, i) => spawn(id, i));
  const foes = units.filter((v) => v.id < 0);
  const mage = units.some((u) => u.id > 0 && u.r === 1) && power(s, 4);
  const guard = units.some((u) => u.id > 0 && u.r === 3) && power(s, 6);
  for (const u of units) {
    if (u.id < 0) {
      if (mage) u.slow = 60;
      if (u.spec >= 12 && power(s, 21)) u.exposed = 120;
      if (mode === 5) u.shield = 190;
    } else {
      if (artifact(s, 0)) shield(u, 40);
      if (artifact(s, 3) && u.front) u.haste = Math.max(u.haste, 100);
      if ((u.r === 0 && power(s, 3)) || (!u.gear.length && power(s, 13)))
        u.opening = true;
      if (u.r === 2 && power(s, 5)) u.haste = 160;
      if (!u.front && guard) shield(u, 70);
      if (u.gear.length === 3 && power(s, 12)) shield(u, 90);
    }
  }
  const t = s.trace?.squad;
  const cover =
    t && hasNode(s, 27) && linked(s, t.ward, t.guard)
      ? { ward: t.ward, guard: t.guard, lethal: hasNode(s, 29) && t.lethal }
      : null;
  const reserve =
    t &&
    t.bench > 0 &&
    hasNode(s, 26) &&
    !ids.includes(t.bench) &&
    s.party.some((h) => h.id === t.bench)
      ? spawn(t.bench, 0, 0)
      : null;
  if (reserve && hasNode(s, 28)) reserve.opening = true;
  return {
    units,
    mode,
    night: hard ? foes[0].id : 0,
    chain: power(s, 0),
    rescueShield: power(s, 1),
    wave: (mode === 2 ? foes : mode === 4 ? foes.slice(0, 1) : []).map((u) => ({
      ...u,
      max: Math.ceil(u.max * (mode === 2 ? 0.55 : 0.45)),
      slow: 0,
      exposed: 0,
    })),
    cover,
    reserve,
    escape: hasNode(s, 25) ? t!.flee : 0,
    escaped: 0,
    sub: 0,
    covered: 0,
    time: 0,
    end: "" as "" | "win" | "loss",
    events: [] as Event[],
    fallen: false,
    history: [] as Event[],
    seed: s.seed,
    rng: (s.seed ^ Math.imul(s.node + 1, 0x9e3779b1)) >>> 0,
    rev: s.rev,
    node: s.node,
    lore: !fork(s) && s.flags.includes("藏書"),
  };
}
export type Fight = ReturnType<typeof battle>;
type Unit = Fight["units"][number];
const hasT = (u: Unit, t: number) => u.ts.includes(t);
const shield = (u: Unit, v: number) => {
  u.shield = Math.min(u.max, u.shield + v);
};
const hp = (u: Unit) => u.hp / u.max;
const weak = (a: Unit, b: Unit) => hp(a) - hp(b) || a.id - b.id;
const chill = (u: Unit) => {
  if (!hasT(u, 25) && !u.gear.includes(13)) u.slow = 60;
};
export function tick(b: Fight) {
  if (b.end) return;
  b.time++;
  b.events = [];
  function emit(
    u: Unit,
    v: Unit,
    value: number,
    label: string,
    reason = label,
    spiritOwner?: number,
  ) {
    const e = {
      ...(spiritOwner === undefined ? {} : { spiritOwner }),
      tick: b.time,
      who: u.id,
      to: v.id,
      value,
      label,
      reason,
      x: v.x,
      y: v.y,
    };
    b.events.push(e);
    b.history.push(e);
  }
  function hurt(
    u: Unit,
    v: Unit,
    n: number,
    why: string,
    spiritOwner?: number,
    direct = false,
  ) {
    if (!v.hp) return 0;
    const absorbed = Math.min(n, v.shield);
    v.shield -= absorbed;
    v.reviveShield = Math.max(0, v.reviveShield - absorbed);
    if (direct && v.id > 0 && !v.grace && n - absorbed >= v.hp) {
      const knight = b.units.find(
        (a) =>
          a !== v &&
          a.m === 121 &&
          a.hp &&
          !a.saved &&
          combatDistance(a, v) <= 175,
      );
      if (knight) {
        knight.saved = v.grace = true;
        n = absorbed + v.hp - 1;
        emit(knight, v, 0, "聖盾");
      }
    }
    if (v.id > 0 && v.id === b.escape && n - absorbed >= v.hp) {
      v.hp = 0;
      v.retired = true;
      v.wind = 0;
      b.escaped = v.id;
      b.escape = 0;
      emit(v, v, 0, "撤退");
      return 0;
    }
    const amount = Math.min(v.hp, n - absorbed);
    v.hp -= amount;
    if (!v.hp && v.id > 0) {
      if (!b.fallen && b.rescueShield)
        for (const a of b.units)
          if (a.id > 0 && a.hp) {
            shield(a, 95);
            emit(a, a, 0, "最後援手");
          }
      b.fallen = true;
    }
    v.taken += amount;
    u.dealt += amount;
    if (amount) emit(u, v, amount, "−" + amount, why, spiritOwner);
    else emit(v, v, 0, "護盾抵擋", "護盾抵擋", spiritOwner);
    if (amount && v.hp && v.id > 0) {
      if (v.m === 118 && !v.hardened && hp(v) < 0.3) {
        v.hardened = true;
        v.wall = b.time + 60;
        emit(v, v, 0, "鐵壁");
      }
      if (!v.rescued && hp(v) < 0.2) {
        const priest = b.units.find(
          (a) => a !== v && a.m === 129 && a.hp && a.cures < 2,
        );
        if (priest) {
          v.rescued = true;
          priest.cures++;
          const value = Math.round(v.max * 0.2);
          v.hp += value;
          priest.heal += value;
          emit(priest, v, -value, "急救");
        }
      }
    }
    if (!v.hp && v.id === b.night) {
      b.night = 0;
      v.hp = Math.ceil(v.max * 0.25);
      emit(v, v, -v.hp, "夜行復起");
    }
    if (!v.hp && v.id < 0) {
      if (u.hp && why !== "連鎖反應" && !spiritOwner) {
        if (u.m === 104 && b.time >= u.executeAt) {
          u.nextSkill = true;
          u.executeAt = b.time + 120;
          emit(u, u, 0, "處決");
        }
        if (u.m === 110 && !u.raised) {
          u.raised = true;
          u.skeleton = 120;
          emit(u, u, 0, "召骸");
        }
      }
      if (v.poison && !v.spread) {
        const owner = b.units.find((a) => a.id === v.toxin && a.m === 112);
        if (owner)
          for (const a of b.units
            .filter((a) => a.id < 0 && a.hp && combatDistance(a, v) <= 175)
            .slice(0, 2)) {
            if (!a.poison || a.spread) {
              a.poison = 81;
              a.spread = true;
              a.toxin = owner.id;
              wound(a, owner, "毒擴散", 4, 4);
            }
          }
      }
    }
    if (!v.hp && v.id < 0 && b.chain) {
      b.chain = false;
      for (const a of b.units)
        if (a.id < 0 && a.hp && combatDistance(a, v) <= 210)
          hurt(u, a, 180, "連鎖反應");
    }
    if (!v.hp && v.path[2] === 2 && !v.revived) {
      v.revived = true;
      v.hp = Math.ceil(0.4 * v.max);
      emit(v, v, -v.hp, "+" + v.hp, "不屈");
    }
    if (!v.hp) {
      v.wind = 0;
      v.moving = false;
      if (u.gear.includes(23) && u.hp)
        u.hp = Math.min(u.max, u.hp + Math.ceil(u.max * 0.2));
    }
    return amount;
  }
  function wound(
    a: Unit,
    from: Unit,
    kind: string,
    damage: number,
    left: number,
  ) {
    a.wounds = a.wounds.filter((w) => w.kind !== kind);
    a.wounds.push({
      from: from.id,
      kind,
      damage: Math.round(damage),
      next: b.time + 20,
      left,
    });
    emit(from, a, 0, kind);
  }
  const ailments = ["burn", "bleed", "poison", "slow"] as const;
  for (const a of b.units) {
    if (a.reviveShield && a.revivalEnd <= b.time) {
      a.shield = Math.max(0, a.shield - a.reviveShield);
      a.reviveShield = 0;
    }
    if (!a.hp) {
      a.soulEnds.length = 0;
      a.skeleton = 0;
      continue;
    }
    if (a.skeleton && --a.skeleton % 20 === 0) {
      const target = b.units.find((v) => v.id < 0 && v.hp);
      if (target) hurt(a, target, Math.round(a.atk * 0.3), "骷髏", a.id);
    }
    // Faster recasts refresh the attack animation, not the previous soul's deadline.
    if (a.m === 111 && a.soulEnds[0] === b.time) {
      a.soulEnds.shift();
      const ally =
        b.units.filter((f) => f.id > 0 && f.hp && f !== a).sort(weak)[0] ?? a;
      shield(ally, Math.round(a.atk * 1.2));
      emit(a, ally, 0, "魂盾");
    }
    for (const w of a.wounds)
      if (w.next === b.time) {
        hurt(b.units.find((f) => f.id === w.from)!, a, w.damage, w.kind);
        w.left--;
        w.next += 20;
      }
    if (a.wounds.length) a.wounds = a.wounds.filter((w) => w.left > 0);
  }
  for (const u of b.units) {
    if (!u.hp) continue;
    const t = (i: number) => hasT(u, i),
      eq = (i: number) => u.gear.includes(i),
      seal = (i: number) => u.seals.includes(i);
    u.moving = false;
    for (const key of [
      "block",
      "burn",
      "bleed",
      "poison",
      "slow",
      "haste",
      "spirit",
      "exposed",
    ] as const)
      if (u[key]) u[key]--;
    if (u.frozen > b.time) continue;
    // Wind-up locks the action. Recovery limits attacks, not pursuit.
    if (u.wind > 1) {
      u.wind--;
      continue;
    }
    if (u.wait > 1 && u.count && !u.wind) {
      if (
        b.units.some(
          (v) =>
            v.hp > 0 &&
            v.id * u.id < 0 &&
            combatDistance(u, v) <= attackRange(u.k),
        )
      ) {
        u.wait--;
        continue;
      }
    }
    const living = b.units.filter((v) => v.hp > 0),
      enemy = living.filter((v) => u.id * v.id < 0),
      friends = living.filter((v) => u.id * v.id > 0).sort(weak);
    if (!enemy.length) break;
    const space = (v: Unit) =>
      distance({ x: u.x / axis.x, y: u.y }, { x: v.x / axis.x, y: v.y });
    const adjacent = friends.some((v) => v !== u && space(v) <= 145);
    // Prefer a reachable wounded ally when health ratios are close.
    if (u.r === 4 || u.r === 3) {
      const urgency = (a: Unit) =>
        (hp(a) >= 1 ? 2 : hp(a)) + Math.min(0.18, space(a) / 1800);
      friends.sort((a, b) => urgency(a) - urgency(b) || weak(a, b));
    }
    const low = friends[0];
    if (t(26) && !u.rescue && hp(low) < 0.35) {
      u.rescue = true;
      shield(low, 30);
      emit(u, low, 0, "救急");
    }
    const dist = (v: Unit) => combatDistance(u, v);
    const priority = (v: Unit) =>
      (v.block ? -2000 : 0) +
      dist(v) +
      (t(20) ? v.armor * 120 : 0) +
      (t(4) || u.r === 2 ? hp(v) * 900 : hp(v) * 36) -
      Math.min(55, (v.dealt + v.heal * 2) * 0.13);
    const range = attackRange(u.k);
    const preferred = enemy.sort(
      (a, c) =>
        (u.m === 114 ? hp(a) - hp(c) : 0) ||
        priority(a) - priority(c) ||
        a.id - c.id,
    )[0];
    // Rank targets within reach before chasing anyone outside the circle.
    const reachable = enemy.find((v) => dist(v) <= range);
    const target = reachable ?? preferred;
    if (!u.wind) {
      if (!reachable) {
        const speed =
          (t(3) && b.time <= 100 ? 6 : u.k === 5 ? 5 : 3) * (u.slow ? 0.6 : 1);
        const d = dist(target);
        // Leave a sub-pixel margin to avoid floating-point stalls at the rim.
        const fraction = Math.min(speed, d - range + 1e-7) / d;
        u.x += (target.x - u.x) * fraction;
        u.y += (target.y - u.y) * fraction;
        u.moving = true;
        if (u.count && u.wait > 1) u.wait--;
        continue;
      }
      u.target = target.id;
      if (--u.wait > 0) continue;
      u.count++;
      u.special =
        u.nextSkill ||
        u.count % 3 === 0 ||
        (u.count === 1 && (u.path[2] === 1 || u.opening));
      u.wind = u.special ? (u.k === 9 ? 27 : 13) : 7;
      if (u.special) {
        u.casts++;
        if (u.r === 3) u.block = u.k === 13 ? 92 : 56;
        if (u.path[1] === 2) shield(u, 30);
        if (u.leaf) shield(low, 20);
        if (u.frost) enemy.forEach(chill);
        if (u.flame) {
          target.burn = 100;
          target.burner = u.id;
        }
        if (t(21)) shield(low, 12);
        if ((t(23) && u.casts === 1) || eq(6)) chill(target);
        emit(u, target, 0, u.skill);
      }
      continue;
    }
    if (--u.wind) continue;
    const locked = enemy.find((e) => e.id === u.target && dist(e) <= range);
    // Check the release too. Never transfer a strike to a distant replacement.
    if (!reachable) {
      u.target = 0;
      u.wait = 1;
      continue;
    }
    const v = u.m === 114 ? reachable : (locked ?? reachable);
    const special = u.special;
    if (special) u.nextSkill = false;
    let skillDamage = 0;
    const fury = u.fury;
    let struck = false;
    const boost = special
      ? (u.path[1] ? 1.1 : 1) *
        (u.path[0] === 1 ? 1.25 : 1) *
        (u.path.length && t(16) ? 1.12 : 1) *
        (t(37) ? 1.25 : 1) *
        (t(40) && u.path[2] ? 1.2 : 1) *
        (seal(4) ? 1.18 : 1) *
        (seal(6) && u.casts === 1 ? 1.6 : 1)
      : 1;
    const heal = (ally: Unit, n: number, reason = "治療") => {
      if (!ally.hp) return;
      const max = Math.round(
        n *
          boost *
          (seal(2) ? 1.12 : 1) *
          (eq(5) ? 1.35 : 1) *
          (ally.gear.includes(19) ? 1.4 : 1),
      );
      const value = Math.min(ally.max - ally.hp, max);
      if (u.m === 124 && max > value) {
        shield(ally, Math.min(max - value, Math.floor(ally.max * 0.15)));
        emit(u, ally, 0, "聖泉");
      }
      if (t(25)) shield(ally, Math.min(18, max - value));
      if (value) {
        if (u.m === 126 && special && reason === "治療") {
          ally.fury = true;
          emit(u, ally, 0, "戰禱");
        }
        ally.hp += value;
        u.heal += value;
        emit(u, ally, -value, "+" + value, reason);
      }
    };
    const hit = (
      enemy: Unit,
      power: number,
      why = special ? u.skill : "普攻",
    ) => {
      if (!enemy.hp || !u.hp) return;
      let w = enemy.protect
        ? b.units.find((f) => f.id === enemy.protect && f.hp && f.block) ||
          enemy
        : enemy;
      const roll =
        (b.rng = (Math.imul(b.rng, 1664525) + 1013904223) >>> 0) % 100;
      const crit = roll < u.crit;
      const damage = (w: Unit) => {
        const magic = u.r === 1 || u.r === 4 || u.k === 9 || u.k === 6;
        const armor = magic
          ? w.resist
          : Math.max(0, w.armor - (w.rend > b.time ? 25 : w.exposed ? 15 : 0)) *
            (u.m === 114 && special ? 0.7 : 1);
        const mult =
          boost *
          (fury ? 1.3 : 1) *
          (u.mirror && w.slow ? 1.3 : 1) *
          (w.spec === 19 && b.units.some((a) => a !== w && a.id < 0 && a.hp)
            ? 0.67
            : 1) *
          (w.spec === 22 &&
          ((w.casts % 3 === 0 && !magic) || (w.casts % 3 === 1 && magic))
            ? 0.55
            : 1) *
          (crit
            ? eq(18)
              ? 2.1
              : 1.5
            : t(22) || u.id < 0
              ? 1
              : 0.96 + (roll % 9) / 100) *
          (t(18) && !adjacent ? 1.16 : 1) *
          (eq(20) && adjacent ? 1.15 : 1) *
          (t(24) && w.burn ? 1.16 : 1) *
          (t(39) ? (u.front ? 1.15 : 0.9) : 1) *
          (seal(1) && !magic ? 1.12 : 1) *
          (seal(10) ? 1.25 : 1) *
          (eq(9) && hp(w) < 0.4 ? 1.4 : 1) *
          (b.lore && w.k === 9 ? 1.08 : 1) *
          (w.wall > b.time ? 0.4 : w.block ? 0.45 : 1) *
          (hasT(w, 35) ? 1.15 : 1) *
          (w.first && hasT(w, 5) ? 0.5 : 1) *
          (w.first && w.gear.includes(16) ? 0.35 : 1) *
          (w.gear.includes(22) && hp(w) < 0.4 ? 0.75 : 1);
        return Math.max(
          1,
          Math.round((u.atk * power * mult * 100) / (100 + armor)),
        );
      };
      let amount = damage(w);
      const cover = b.cover;
      // Area, multi-target, reflected and periodic damage bypass the tactical link.
      const multi =
        special &&
        (u.spec >= 0
          ? [4, 6, 12, 16, 17, 18, 19, 20, 21, 22].includes(u.spec)
          : [8, 9].includes(u.k));
      if (
        cover &&
        w === enemy &&
        w.id === cover.ward &&
        !multi &&
        (!cover.lethal || amount >= w.hp + w.shield)
      ) {
        const ally = b.units.find((f) => f.id === cover.guard && f.hp);
        if (ally) {
          b.cover = null;
          b.covered = ally.id;
          emit(ally, w, 0, "代受");
          w = ally;
          amount = damage(w);
        }
      }
      if (w === enemy && !multi && w.id > 0) {
        const knight = b.units.find(
          (a) =>
            a.m === 120 &&
            a.hp &&
            a.escort === w.id &&
            !a.block &&
            a.interceptions < 2 &&
            a.guardAt <= b.time &&
            combatDistance(a, w) <= 175,
        );
        if (knight) {
          knight.interceptions++;
          knight.guardAt = b.time + 100;
          emit(knight, w, 0, "皇家護衛");
          w = knight;
          amount = damage(w);
        }
      }
      if (!struck && fury) {
        u.fury = false;
        emit(u, w, 0, "奮擊");
      }
      struck = true;
      w.first = false;
      const dealt = hurt(
        u,
        w,
        amount,
        why + (crit ? " 暴擊" : ""),
        undefined,
        true,
      );
      skillDamage += dealt;
      if (
        w.m === 122 &&
        dealt &&
        attackRange(u.k) <= 175 &&
        w.reflectAt <= b.time
      ) {
        w.reflectAt = b.time + 20;
        hurt(w, u, Math.round(dealt * 0.2), "荊棘");
      }
      if (w.hp && w.slow) {
        if (u.m === 106 && w.thaw <= b.time) {
          w.thaw = b.time + 120;
          if (w.spec >= 19 || w.k === 9)
            w.slow = Math.max(special ? 60 : 0, w.slow) + 20;
          else w.frozen = b.time + 20;
          emit(u, w, 0, "冰封");
        }
        if (u.m === 107)
          hurt(u, w, Math.round((u.atk * 60) / (100 + w.resist)), "碎冰");
      }
      if (
        w.hp &&
        special &&
        u.m === 113 &&
        (w.spec >= 12 || w.k === 8 || w.k === 9)
      )
        wound(w, u, "獵印", u.atk * 0.2, 5);
      if (w.hp && special && u.m === 117) {
        w.burn = 80;
        w.burner = u.id;
        wound(w, u, "火箭", u.atk * 0.2, 4);
      }
      if (w.hp && w.m === 101 && ++w.hits <= 9 && w.hits % 3 === 0) {
        shield(w, 40);
        emit(w, w, 0, "重裝");
      }
      if (!special && eq(3)) {
        w.burn = 100;
        w.burner = u.id;
      }
      if (!special && eq(12)) {
        w.spread = false;
        w.wounds = w.wounds.filter((a) => a.kind !== "毒擴散");
        w.poison = 120;
        w.toxin = u.id;
      }
      if (eq(21)) w.exposed = 100;
      if (!special && eq(14)) heal(u, u.atk * 0.15);
      if (w.hp && w.thorns) hurt(w, u, Math.ceil(w.atk * 0.2), "鐵棘");
      if (w.hp && (w.gear.includes(4) || (w.k === 10 && w.block))) {
        hurt(w, u, Math.ceil(w.atk * (w.k === 10 ? 0.8 : 0.25)), "反擊");
        if (w.riposte) {
          w.riposte--;
          const other = b.units.find(
            (a) => a.id < 0 && a !== u && a.hp && combatDistance(w, a) <= 175,
          );
          if (other) hurt(w, other, Math.round(w.atk * 0.6), "反擊劍士");
        }
      }
      if (w.k === 23 && w.block) {
        u.burn = 100;
        u.burner = w.id;
      }
    };
    const aoe = [1, 8, 9, 11, 15, 16, 22, 23].includes(u.k);
    const area = (n: number) =>
      enemy.forEach((e) => hit(e, n * (eq(15) ? 1.25 : 1)));
    if (!special) {
      hit(v, 1);
      if (u.m === 116) {
        const second = enemy.find((a) => a !== v && a.hp && dist(a) <= range);
        if (second) hurt(u, second, Math.round(u.atk * 0.5), "多重射擊");
      }
    } else if (u.spec >= 0) {
      const burn = (a: Unit) => {
        a.burn = 105;
        a.burner = u.id;
      };
      switch (u.spec) {
        case 0:
          shield(low, 90);
          hit(v, 1);
          break;
        case 1:
          v.bleed = 80;
          v.bleeder = u.id;
          hit(v, 1);
          break;
        case 2:
          heal(low, u.atk * 5);
          hit(v, 1);
          break;
        case 3:
          hit(enemy.filter((a) => dist(a) <= range).sort(weak)[0], 1.7);
          break;
        case 4:
          for (const a of enemy) {
            a.toxin = u.id;
            a.poison = 60;
          }
          area(0.45);
          break;
        case 5:
          chill(v);
          shield(u, 90);
          hit(v, 1);
          break;
        case 6:
          enemy.forEach(burn);
          area(0.45);
          break;
        case 7:
          hit(enemy.find((a) => a.burn && dist(a) <= range) || v, 1.8);
          break;
        case 8:
          v.exposed = 110;
          hit(v, 1.45);
          break;
        case 9:
          v.wait += 22;
          hit(v, 1);
          break;
        case 10:
          friends.forEach((a) => (a.haste = 60));
          hit(v, 1);
          break;
        case 11:
          v.reviveShield = v.shield = 0;
          hit(v, 1.3);
          break;
        case 12:
          u.block = 45;
          area(0.65);
          break;
        case 13:
          shield(u, v.shield);
          v.reviveShield = v.shield = 0;
          hit(v, 1.5);
          break;
        case 14:
          enemy.forEach(chill);
          hit(v, 1.55);
          break;
        case 15:
          for (const a of friends) {
            heal(a, u.atk * 2);
            a.haste = 45;
          }
          break;
        case 16:
          for (const a of enemy) {
            hit(a, a.burn ? 1.35 : 0.55);
            a.burn = 0;
          }
          break;
        case 17:
          for (const a of enemy) {
            burn(a);
            a.exposed = 80;
          }
          area(0.4);
          break;
        case 18:
          enemy
            .sort(weak)
            .slice(0, 2)
            .forEach((a) => hit(a, 1.15));
          break;
        case 19:
          friends.forEach((a) => shield(a, 100));
          area(0.65);
          break;
        case 20:
          for (const a of enemy) {
            if (u.casts % 2) {
              chill(a);
              if (a.slow) a.slow = 210;
              hit(a, 0.6, "冰封");
            } else hit(a, a.slow ? 1.55 : 0.55, "碎冰");
          }
          break;
        case 21:
          for (const a of enemy) {
            hit(a, hp(u) < 0.5 && a.burn ? 1.5 : 0.65);
            burn(a);
            a.burn = 185;
          }
          break;
        case 22:
          if (u.casts % 3 === 0)
            enemy.forEach((a) => (a.reviveShield = a.shield = 0));
          area(1);
          emit(u, u, 0, ["物理屏障", "法術屏障", "屏障破碎"][u.casts % 3]);
          break;
      }
    } else
      switch (u.k) {
        case 0:
          hit(v, 1);
          hit(v, 1);
          break;
        case 1:
          area(1.55);
          enemy.forEach((e) => {
            e.burn = 75;
            e.burner = u.id;
          });
          break;
        case 2:
          hit(v, 2.6);
          break;
        case 4:
          if (hp(low) < 1) heal(low, u.atk * 3);
          else hit(v, 1);
          break;
        case 8:
          area(0.75);
          break;
        case 9:
          area(1);
          break;
        case 10:
          if (u.m === 100) u.riposte = 2;
          u.block = 44;
          shield(u, Math.round(15 * boost));
          hit(v, 1.25);
          break;
        case 11:
          area(1.1);
          enemy.forEach((a) => {
            const old = a.slow;
            chill(a);
            if (a.thaw > b.time && a.k === 9) a.slow = Math.max(old, a.slow);
          });
          break;
        case 12:
          v.toxin = u.id;
          v.spread = false;
          v.wounds = v.wounds.filter((a) => a.kind !== "毒擴散");
          v.poison = 160;
          hit(v, 1.8 + Math.min(0.65, v.max / 2000));
          break;
        case 13:
          if (u.m === 119)
            for (const f of friends
              .filter((a) => a !== u && dist(a) <= 175)
              .slice(0, 3)) {
              shield(f, u.atk);
              emit(u, f, 0, "戰旗");
            }
          shield(u, Math.round(35 * boost));
          hit(v, 0.9);
          break;
        case 14:
          friends.slice(0, 2).forEach((f) => {
            if (u.m === 125)
              for (const key of ailments)
                if (f[key]) {
                  f.immunities[key] = b.time + 60;
                  emit(u, f, 0, "淨化");
                }
            f.bleed = f.burn = f.poison = f.slow = 0;
            heal(f, u.atk * 1.8);
          });
          if (hp(low) === 1) hit(v, 0.85);
          break;
        case 15:
          area(1.15);
          if (u.m === 103 && u.casts % 3 === 0)
            for (const e of enemy) if (dist(e) <= 175) hit(e, 0.8, "旋風斬");
          if (u.m === 102 && u.hp) {
            const value = Math.min(
              u.max - u.hp,
              Math.floor(u.max * 0.15),
              Math.round(skillDamage * 0.15),
            );
            u.hp += value;
            u.heal += value;
            emit(u, u, -value, "吸血");
          }
          heal(u, u.atk * (0.7 + 0.3 * Math.min(4, enemy.length)));
          break;
        case 16:
          if (u.m === 109 && u.casts === 1) {
            for (const a of enemy) hit(a, 1.15, "雷暴");
            break;
          }
          for (let i = 0; i < (u.m === 108 ? 4 : 3); i++) {
            // Preserve the original three targets. Only the added bolt must find a survivor.
            const aimed = enemy[i % enemy.length];
            const a = i === 3 && !aimed.hp ? enemy.find((e) => e.hp) : aimed;
            if (a)
              hit(
                a,
                (i === 3 ? 0.5 : 1.15 - i * 0.27) * (eq(15) ? 1.25 : 1),
                i === 3 ? "連鎖雷擊" : u.skill,
              );
          }
          break;
        case 17:
          if (u.m === 115) {
            v.rend = b.time + 120;
            emit(u, v, 0, "破甲");
          } else v.exposed = 110;
          if (u.m === 114) emit(u, v, 0, "狙擊");
          hit(v, hp(v) < 0.45 ? 3.4 : 1.75);
          break;
        case 18: {
          const ally = friends.find((f) => f !== u);
          if (ally) ally.protect = u.id;
          shield(u, 18);
          hit(v, 1.15);
          break;
        }
        case 19:
          friends.forEach((f) => {
            f.haste = 62;
            if (u.m === 127) f.bless = b.time + 62;
          });
          heal(low, u.atk * 1.7);
          hit(v, 0.6);
          break;
        case 20:
          hit(v, hp(v) < 0.45 || v.poison ? 3 : 1.7);
          v.bleed = 90;
          if (u.m === 105 && hp(u) < 0.4) {
            v.bleed = 80;
            wound(v, u, "血刃", u.atk * 0.25, 4);
          }
          v.bleeder = u.id;
          break;
        case 21:
          if (u.m === 111) u.soulEnds.push(b.time + 120);
          u.spirit = 120;
          shield(low, 15);
          hit(v, 1.35);
          break;
        case 22:
          area(1.35);
          hit(v, 0.6);
          break;
        case 23:
          if (u.m === 123)
            for (const a of enemy)
              if (a.burn) {
                a.burn = 0;
                a.wounds = a.wounds.filter((w) => w.kind !== "火箭");
                hurt(u, a, Math.round((u.atk * 80) / (100 + a.resist)), "引爆");
              }
          area(0.85);
          enemy.forEach((e) => {
            e.burn = 90;
            e.burner = u.id;
          });
          break;
        case 24: {
          const dead = b.units.find(
            (f) => f.id > 0 && !f.hp && !f.revived && !f.retired && !f.replaced,
          );
          if (dead && !u.revived) {
            u.revived = dead.revived = true;
            dead.hp = Math.ceil(dead.max * 0.35);
            if (u.m === 128) {
              const prev = dead.shield;
              shield(dead, Math.round(dead.max * 0.25));
              dead.reviveShield = dead.shield - prev;
              dead.revivalEnd = b.time + 100;
              emit(u, dead, 0, "復生盾");
            }
            u.heal += dead.hp;
            emit(u, dead, -dead.hp, "+" + dead.hp, "返照");
          } else {
            friends.forEach((f) => heal(f, u.atk));
            hit(v, 0.65);
          }
          break;
        }
        default:
          hit(v, 1);
      }
    if (special && seal(5)) {
      hit(v, 0.4, "三重");
      hit(v, 0.4, "三重");
    }
    if (special && seal(3)) heal(u, u.max * 0.08, "梅花");
    if (seal(7) && u.count % 4 === 0) heal(low, low.max * 0.1, "細流");
    if (special && aoe && t(27) && enemy.length > 1) hit(v, 0.35, "餘震");
    if (special && t(28) && u.casts % 2 === 0) {
      if (u.r === 4 && hp(low) < 1) heal(low, u.atk * 0.6, "回聲");
      else hit(v, 0.6, "回聲");
    }
    u.wait = Math.round(
      u.interval *
        (u.slow ? 1.4 : 1) *
        (u.haste ? 0.75 : 1) *
        (t(17) && adjacent ? 0.88 : 1) *
        (t(38) ? (b.time < 160 ? 1.3 : 0.88) : 1) *
        (eq(17) && v.slow ? 0.7 : 1) *
        (v.slow && u.r === 2 ? 0.9 : 1) *
        (special && t(37) ? 1.4 : 1) *
        (u.k === 9 && hp(u) < 0.5 ? 0.72 : 1),
    );
    if (struck && u.bless > b.time) {
      u.bless = 0;
      u.wait = Math.ceil(u.wait / 2);
      emit(u, u, 0, "祝福");
    }
    if (u.id < 0)
      for (const f of enemy)
        for (const key of ailments) if (f.immunities[key] > b.time) f[key] = 0;
  }
  if (b.time % 20 === 0)
    for (const f of b.units) {
      const other = b.units.find((e) => e.hp && e.id * f.id < 0);
      if (!other || !f.hp) continue;
      if (f.burn && !f.wounds.some((w) => w.kind === "火箭"))
        hurt(b.units.find((e) => e.id === f.burner)!, f, 3, "燃燒");
      if (f.poison && !f.spread)
        hurt(b.units.find((e) => e.id === f.toxin)!, f, 4, "毒傷");
      if (f.bleed && !f.wounds.some((w) => w.kind === "血刃"))
        hurt(b.units.find((e) => e.id === f.bleeder)!, f, 5, "流血");
      if (f.hp && f.spirit)
        hurt(f, other, Math.round(f.atk * 0.42), "影僕", f.id);
    }
  if (b.mode === 3 && b.time % 100 === 0) {
    const source = b.units.find((u) => u.id < 0 && u.hp);
    if (source)
      for (const a of b.units)
        if (a.id > 0 && a.hp) hurt(source, a, 12, "毒霧");
  }
  // Reuse the enemy slots so projectiles, UI and replay share stable IDs.
  if (b.wave.length && !b.units.some((u) => u.id < 0 && u.hp)) {
    for (const template of b.wave) {
      const u = b.units.find((a) => a.id === template.id)!;
      Object.assign(u, template, { hp: template.max, wait: 16 });
      emit(u, u, 0, b.mode === 4 ? "王影降臨" : "第二波");
    }
    b.wave = [];
  }
  // Resolve the vacancy after resurrection and the complete damage batch.
  if (b.reserve && b.time < 1800 && b.units.some((v) => v.id < 0 && v.hp)) {
    const out = b.units.find((v) => v.id > 0 && !v.hp && !v.replaced);
    if (out) {
      const incoming = b.reserve;
      out.replaced = true;
      incoming.x = out.x;
      incoming.y = out.y;
      incoming.p = out.p;
      incoming.front = out.front;
      b.units.push(incoming);
      b.reserve = null;
      b.sub = incoming.id;
      emit(incoming, out, 0, "補位");
    }
  }
  if (!b.units.some((v) => v.hp && v.id < 0)) b.end = "win";
  else if (!b.units.some((v) => v.hp && v.id > 0) || b.time >= 1800)
    b.end = "loss";
}
export function finish(s: Run, b: Fight) {
  if (
    s.phase !== "fight" ||
    !b.end ||
    b.rev !== s.rev ||
    b.node !== s.node ||
    s.seed !== b.seed
  )
    return false;
  s.replay = JSON.stringify({ ...s, replay: "", summary: "", log: "" });
  const team = b.units.filter((u) => u.id > 0);
  const e = s.trace;
  if (e && b.time > 0) {
    e.squad.lastSub = b.sub;
    e.squad.lastExit = b.escaped;
    e.squad.lastGuard = b.covered;
    if (b.escaped) e.squad.flee = -1;
    if (b.sub) e.squad.bench = -1;
    e.round++;
    e.died ||= b.fallen || team.some((u) => !u.retired && (!u.hp || u.revived));
    if (team.some((u) => u.id === e.carrier && u.dealt > 0))
      e.worked = e.carrier;
    if (b.end === "win") {
      e.progress += fork(s)
        ? 1 + area(s) + (boss(s) ? 3 : elite(s, s.voyage!.side) ? 1 : 0)
        : 1 + Number(s.node === 4 && s.guarded);
      if (fork(s)) {
        e.progress += Number(e.atlas.hard) + Number(!!e.atlas.mode);
        if (boss(s) && power(s, 19)) e.atlas.gleam = true;
      }
      if (s.node === 4 && s.voyage && e.skills.includes(14)) e.edit = true;
    }
  }
  const leader = team.slice().sort((a, b) => b.dealt - a.dealt)[0];
  const cause = b.history.filter((e) => e.value > 0 && e.to > 0).pop();
  s.log =
    (b.time / 20).toFixed(1) +
    " 秒 · 主力 " +
    leader.name +
    " " +
    leader.dealt +
    " 傷 · " +
    team.filter((u) => u.hp).length +
    " 人生還" +
    (cause ? " · 末次受擊 " + cause.reason : "") +
    " · " +
    team.map((u) => u.skill + " ×" + u.casts).join("、");
  s.summary = team
    .map(
      (u) =>
        u.name +
        " · 傷 " +
        u.dealt +
        "　承 " +
        u.taken +
        "　療 " +
        u.heal +
        (u.retired ? "　撤退" : u.hp ? "" : "　倒下") +
        (b.sub === u.id ? " · 補位" : "") +
        (b.covered === u.id ? " · 代受" : ""),
    )
    .join("\n");
  s.hands = 0;
  s.stake = 0;
  if (b.end === "loss") {
    s.phase = "lost";
    s.note =
      b.time >= 1800
        ? "超過 90 秒 · 試著提高輸出"
        : b.escaped
          ? "隊伍已離場 · 撤退不計死亡"
          : "全隊倒下 · 試著讓守衛站在前排";
  } else {
    for (const u of team) {
      const h = s.party.find((h) => h.id === u.id)!;
      h.hurt = !u.hp && !u.retired;
      const win = fork(s) ? 12 : 3;
      h.xp = Math.min(
        maxXP,
        h.xp + (has(h, 15) ? Math.floor(win / 2) : win) + (h.spark ? 25 : 0),
      );
      delete h.practice;
      delete h.spark;
      h.scar = u.taken > 0;
      h.borrow = false;
    }
    if (s.node === 4 || (fork(s) && boss(s))) s.growth.earned += 2;
    if (fork(s)) {
      const v = s.voyage!,
        major = boss(s),
        danger = elite(s, v.side);
      const m = e?.atlas;
      const mode = m?.mode ?? 0;
      const gold =
        (major ? 25 : danger ? 17 + Number(hasRelic(s, 11)) * 6 : 11) +
        risks[mode][2] +
        (artifact(s, 2) ? 3 : 0) +
        (s.gold < 5 && power(s, 20) ? 5 : 0) +
        (danger && power(s, 18) && !b.fallen ? 8 : 0);
      s.gold += gold;
      s.note = b.units.find((u) => u.id < 0)!.name + " 討伐 · 金 +" + gold;
      if (m) {
        if (mode) s.note += " · " + risks[mode][0];
        if (mode === 5) {
          s.shards += 2;
          s.note += " · 碎片 +2";
        }
        const relic = mode === 6 ? 2 : mode === 4 ? 3 : -1;
        if (relic >= 0 && !artifact(s, relic)) {
          m.relics.push(relic);
          s.note += " · " + treasures[Number(relic)][0];
        }
        m.mode = 0;
      }
      const loot = equipmentIndex(s);
      if (danger && loot < 0 && power(s, 14)) {
        s.shards += 3;
        s.note += " · 碎片 +3";
      }
      if (loot >= 0 && (major || danger || depth(s) === 2)) {
        const second = s.gear.findIndex((v, i) => v < 0 && i !== loot);
        if (danger && power(s, 2) && second >= 0 && m) {
          m.loot = [loot, second];
          s.note += " · 待挑裝備";
        } else {
          s.gear[loot] = 0;
          s.note += " · " + itemName(loot);
        }
      }
      if (major) s.note += " · 永久碎片 +2";
      if (major || (power(s, 7) && team.some((h) => h.r === 4)))
        s.party.forEach((h) => (h.hurt = false));
      else if (hasRelic(s, 7)) {
        const h = s.party.find((h) => h.hurt);
        if (h) h.hurt = false;
      }
      Object.assign(v, { side: -1, done: false, boon: -1, roll: 0 });
      const completed = area(s) + 1;
      s.phase = ++s.node === endNode ? "won" : "report";
      if (
        major &&
        completed % 3 === 0 &&
        hasNode(s, 30) &&
        s.phase === "report"
      )
        draft(s);
      s.rev++;
      return true;
    }
    s.note = [
      "解鎖守衛 · 取得杉甲",
      "解鎖祭司 · 七人上陣",
      "八人上陣 · 魂爐 ×4 · 取得星環",
      "",
      "鹿王的王冠化作星塵。",
    ][s.node];
    if (s.node === 0) s.gear[1] = 0;
    if (s.node === 2) s.gear[2] = 0;
    const purse = [20, 25, 32, 0, s.guarded ? 55 : 40][s.node];
    s.gold += purse;
    s.note += " · 金 +" + purse;
    if (s.node === 4) s.note += " · 永久碎片 +2";
    if (s.node < 4) {
      const loot = 3 + (((s.seed >>> 0) + s.node * 5 + 1) % 21);
      if (s.gear[loot] < 0) {
        s.gear[loot] = 0;
        s.note += " · " + itemName(loot);
      }
    }
    s.phase = ++s.node === 5 && !s.voyage ? "won" : "report";
    unlockCamp(s);
  }
  s.rev++;
  return true;
}

function equipmentIndex(s: Run) {
  const free = s.gear.map((g, i) => (g < 0 ? i : -1)).filter((i) => i >= 0);
  return free[pick(s, 950, free.length)] ?? -1;
}
