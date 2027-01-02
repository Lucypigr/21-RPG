import { accents } from "./master-fx";
import { area, fork } from "./core/voyage";
import { bounds } from "./bounds";
import { axis, radius } from "./core/field";
import { attackRange, battle, tick, type Fight } from "./core/battle";
import { type Run } from "./core/run";
import { prefs, reduced, pulse } from "./preferences";
import { sound } from "./sound";

type Unit = Fight["units"][number];
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const round = Math.round;
const ease = (p: number) => p * p * (3 - 2 * p);
const side = (u: Unit) => (u.id > 0 ? 1 : -1);
const close = (u: Unit) => [0, 3, 5, 8].includes(u.r);
const flightTicks = (u: Unit) => (u.r === 1 || u.r === 2 ? 5 : 4);
async function sheet(url: string) {
  const res = await fetch(url, { cache: "no-cache" });
  if (!res.ok) throw Error(url);
  const blob = URL.createObjectURL(await res.blob());
  const im = new Image();
  try {
    im.src = blob;
    await im.decode();
    return im;
  } finally {
    URL.revokeObjectURL(blob);
  }
}
function surface(w: number, h: number, opaque = false) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d", { alpha: !opaque })!;
  g.imageSmoothingEnabled = false;
  return g;
}

export function stage(
  s: Run,
  done: (b: Fight) => void,
  measure?: (ms: number) => void,
  selected = 0,
) {
  const arena = document.getElementById("arena")!;
  const clock = document.getElementById("clock")!,
    status = document.getElementById("status")!;
  const enemy = document.querySelector(".enemy span")!,
    percent = document.getElementById("foepercent")!,
    life = document.getElementById("enemyhp")!;
  const b = battle(s),
    n = b.units.length;
  let reduce = reduced();
  let paused = false,
    speed = 1,
    now = 0,
    rest = 0,
    last = 0,
    end = -1,
    orderUntil = 0,
    shock = -1000,
    lastSound = -1000;
  // Match each actor pixel to one raster cell. Keep text at 2× resolution.
  const pixel = 1.6;
  const snap = (v: number) => round(v / pixel) * pixel;
  const g = surface(300, 375, true);
  g.scale(1 / pixel, 1 / pixel);

  const makeActor = (u: Unit) => {
    const x = (u.x + 20) / 1.5,
      y = u.y;
    const scale = pixel * (u.k === 9 ? 1.35 : 1);
    return {
      u,
      x,
      y,
      dx: x,
      dy: y,
      px: x,
      py: y,
      scale,
      z: side(u),
      step: 0,
      hit: -900,
      release: -900,
      spiritStrike: -900,
      spiritTarget: 0,
      death: -1,
      joined: -1000,
      covered: -1000,
      hp: -1,
      pose: 0,
      hud: document.getElementById("hp" + u.id),
      num: document.getElementById("num" + u.id),
    };
  };
  const actors = b.units.map(makeActor),
    order = actors.slice();
  type Actor = (typeof actors)[number];
  const bursts = accents(g);
  const ids = new Map(actors.map((a) => [a.u.id, a]));
  const hits: {
    a: Actor;
    t: number;
    k: number;
    label: string;
    number?: HTMLCanvasElement;
    color: string;
    scale: number;
    dir: number;
    crit: boolean;
    x: number;
    y: number;
  }[] = [];
  const foes = actors.filter((a) => a.u.id < 0);
  const count = n - foes.length;
  const matchup = "我方 " + count + " 人　對陣　" + foes.length + " 名敵人";
  const enemyBar = enemy.parentElement!;
  // Use the same world scale and formation projection for every party.
  function block() {
    // The ground anchors are authoritative. Never push sprites apart in
    // presentation alone, since it would put reachable foes outside the ring.
    for (const a of actors) {
      a.dx = (a.u.x + 20) / axis.x;
      a.dy = 114 + (a.u.y * axis.y) / axis.x;
    }
  }
  block();
  // Travel belongs to presentation. Never tick combat before the camera stops.
  // Leave space for both silhouettes at the starting edges. Enemies are
  // stationary in world space, so the approach pan is limited by that gutter.
  const lead = 40,
    pan = 20,
    encounter = 230,
    departure = 64;
  const approachMs = reduce ? 0 : 1400;
  const onwardMs = reduce ? 0 : 1500;
  let marching = approachMs,
    onward = 0,
    camera = reduce ? encounter : encounter - pan;
  const walking = () => marching > 0 || onward > 0;
  for (const a of actors) {
    a.x = a.dx;
    a.y = a.dy;
  }
  function travelPose(a: Actor) {
    const hero = a.u.id > 0;
    const remaining = (encounter - camera) / pan;
    // Track the survivors as the rear catches up, keeping the vanguard in view.
    const offset = onward
      ? (258 - a.x) * 0.36 * ((camera - encounter) / departure)
      : hero
        ? -lead * remaining
        : 2 * pan * remaining;
    a.px = snap(a.x + offset);
    a.py = snap(a.y);
    a.z = side(a.u);
    if (hero) {
      // Anchor the gait to distance over the ground, including camera motion.
      a.step = camera * 2 + offset + lead + (a.u.id % 5) * 14;
      a.pose = 8 + (Math.floor(a.step / 6) % 8);
    } else {
      a.pose = Math.floor(now / 124 + a.u.k) % 8;
    }
  }
  function banner() {
    enemyBar.style.visibility = walking() ? "hidden" : "";
    status.textContent = onward
      ? "戰鬥勝利　·　繼續前進"
      : marching
        ? "隊伍行進中"
        : matchup;
    clock.textContent = onward ? "再出發" : marching ? "行進中" : "0.0 s";
  }
  banner();
  function contact(e: Fight["events"][number]) {
    const a = ids.get(e.to)!,
      source = ids.get(e.spiritOwner ?? e.who)!,
      u = source.u;
    const familiar = e.spiritOwner !== undefined;
    if (familiar && e.reason !== "骷髏") {
      source.spiritTarget = e.to;
      source.spiritStrike = now;
    }
    const dot = [
        "燃燒",
        "毒傷",
        "流血",
        "火箭",
        "血刃",
        "獵印",
        "毒擴散",
      ].includes(e.reason),
      crit = e.reason.includes("暴擊"),
      heal = e.value < 0,
      block = e.reason === "護盾抵擋";
    const special = !familiar && !dot && u.special && source.release === now;
    const k = block
      ? 26
      : dot
        ? 2
        : !a.u.hp
          ? 10
          : heal
            ? 29
            : familiar
              ? 22
              : special && u.k >= 10
                ? u.k + 1
                : u.r === 4
                  ? 2
                  : u.r;
    if (e.value > 0 && !dot) a.hit = now;
    if (!dot && (crit || special || !a.u.hp) && now - shock > 300 * speed)
      shock = now;
    if (crit && u.id > 0 && speed === 1 && !reduce) pulse(10);
    if (now - lastSound >= 46 && !dot) {
      sound(
        block
          ? "shield"
          : heal
            ? "heal"
            : crit
              ? "heavy"
              : [1, 9, 8].includes(u.r)
                ? "flame"
                : [2, 7].includes(u.r)
                  ? "arrow"
                  : "hit",
      );
      lastSound = now;
    }
    const prior = hits.find(
      (h) =>
        h.a === a &&
        h.t === now &&
        h.color ===
          (heal
            ? "#83ffd2"
            : crit
              ? "#ffca4f"
              : a.u.id < 0
                ? "#fff1bf"
                : "#ffac8c") &&
        /^[-+]/.test(h.label),
    );
    if (prior && e.value) {
      prior.label =
        (heal ? "+" : "-") +
        (Math.abs(Number(prior.label)) + Math.abs(e.value));
      if (!a.u.hp) prior.k = 10;
      return;
    }
    const x = clamp(a.px + (a.u.id > 0 ? -12 : 12), 32, 448);
    let y = Math.max(50, a.py - a.scale * (a.u.k === 5 ? 30 : 44) - 18);
    for (
      let i = 0;
      i < 4 &&
      hits.some(
        (h) =>
          now - h.t < 600 &&
          Math.abs(h.x - x) < 62 &&
          Math.abs(h.y - (now - h.t) * 0.075 - y) < 27,
      );
      i++
    )
      y -= 28;
    hits.push({
      a,
      t: now,
      k,
      label: block ? "擋" : (heal ? "+" : "-") + Math.abs(e.value),
      color: heal
        ? "#83ffd2"
        : crit
          ? "#ffca4f"
          : a.u.id < 0
            ? "#fff1bf"
            : "#ffac8c",
      scale: (dot ? 0.65 : special ? 1.1 : 0.95) * 0.8,
      dir: source.z,
      crit,
      x,
      y: Math.max(38, y),
    });
  }
  function advance() {
    for (const f of actors)
      if (f.u.hp) {
        if (f.u.wind === 1) f.release = now;
        if (f.u.wind === flightTicks(f.u) && !f.u.special) {
          if ([2, 7].includes(f.u.r)) sound("release");
          if (f.u.r === 1) sound("invoke");
        }
      }
    tick(b);
    if (b.time <= 12) {
      const opener = actors.find(
        ({ u }) =>
          u.count === 1 &&
          u.wind === 7 &&
          !u.special &&
          (u.r === 1 || u.r === 2),
      );
      if (opener)
        status.textContent =
          opener.u.name +
          (opener.u.r === 2 ? "　·　先手射擊" : "　·　遠程施法");
    }
    for (const e of b.events) {
      if (["夜行復起", "第二波", "王影降臨", "最後援手"].includes(e.label)) {
        const a = ids.get(e.who)!;
        a.death = -1;
        a.joined = now;
        if (status.textContent !== e.label)
          sound(
            e.label === "最後援手"
              ? "shield"
              : e.label === "王影降臨"
                ? "echo"
                : "reinforce",
          );
        status.textContent = e.label;
        orderUntil = now + 1100 * speed;
        continue;
      }
      if (e.label === "補位") {
        const out = ids.get(e.to)!,
          unit = b.units.find((v) => v.id === e.who)!;
        const tile = out.hud?.closest<HTMLElement>(".vital")?.parentElement;
        if (tile) {
          const hero = s.party.find((h) => h.id === unit.id)!;
          tile.className = "q" + hero.q;
          tile.innerHTML =
            '<div class="face"><img src="./art/' +
            (unit.m ? "forms/" + unit.m + "-face" : "unit" + unit.k) +
            '.png" alt="' +
            unit.name +
            '"></div><div class="vital">' +
            (count <= 2 ? unit.name : "") +
            '<div class="health"><i id="hp' +
            unit.id +
            '"></i></div><span id="num' +
            unit.id +
            '"></span></div>';
          out.hud = out.num = null;
        }
        const a = makeActor(unit);
        a.x = a.px = a.dx = (unit.x + 20) / axis.x;
        a.y = a.py = a.dy = 114 + (unit.y * axis.y) / axis.x;
        a.joined = now;
        actors.push(a);
        order.push(a);
        ids.set(unit.id, a);
      }
      if (["補位", "撤退", "代受"].includes(e.label)) {
        const a = ids.get(e.who)!;
        if (e.label === "代受") a.covered = now;
        status.textContent =
          e.label === "補位"
            ? ids.get(e.to)!.u.name +
              (ids.get(e.to)!.u.retired ? " 撤退" : " 倒下") +
              " → " +
              a.u.name +
              " 補位"
            : a.u.name + " · " + e.label;
        orderUntil = now + 1200 * speed;
        sound(
          e.label === "補位"
            ? "reinforce"
            : e.label === "撤退"
              ? "escape"
              : "shield",
        );
        continue;
      }
      const extra = bursts.add(e.reason, now, ids.get(e.who)!, ids.get(e.to)!);
      if (extra && !e.value) continue;
      const u = ids.get(e.who)!.u;
      if (e.value || e.reason === "護盾抵擋") contact(e);
      else {
        if (now >= orderUntil) status.textContent = u.name + "　·　" + e.label;
        sound(
          u.k === 9
            ? "danger"
            : close(u)
              ? "swing"
              : u.r === 2
                ? "release"
                : "invoke",
        );
      }
    }
    for (const a of actors) {
      if (a.u.hp) a.death = -1;
      else if (a.death < 0) {
        a.death = now;
        if (!a.u.retired) sound("death");
      }
    }
    if (b.end) end = now;
  }
  function update(a: Actor, dt: number) {
    const { u, scale } = a;
    if (walking() && u.hp) return travelPose(a);
    const target = ids.get(u.target),
      dx = a.dx - a.x,
      dy = a.dy - a.y,
      d = Math.hypot(dx, dy);
    const step = Math.min(dt * 0.17, d);
    if (u.hp && d > 0.05) {
      a.x += (dx * step) / d;
      a.y += (dy * step) / d;
      a.step += step;
    }
    if (u.hp && now - a.release > 225) {
      if (u.wind && target)
        a.z =
          Math.abs(target.x - a.x) > 8 ? Math.sign(target.x - a.x) : side(u);
      else if (u.moving && Math.abs(dx) > 1.5) a.z = Math.sign(dx);
      else if (!u.moving) a.z = side(u);
    }
    const recovery = now - a.release,
      age = now - a.hit;
    const duration = u.special ? (u.k === 9 ? 27 : 13) : 7;
    const wind = u.wind ? clamp(1 - (u.wind - rest / 50) / duration) : 0;
    // Finish drawing the bow or raising the staff as the projectile leaves.
    const aim =
      u.r === 1 || u.r === 2
        ? clamp((wind * duration) / (duration - flightTicks(u) + 1))
        : wind;
    if (u.retired) {
      a.px = snap(a.x - (reduce ? 0 : (now - a.death) * 0.18));
      a.py = snap(a.y);
      a.z = -1;
      a.pose = 8 + (Math.floor((now - a.death) / 55) % 8);
      return;
    }
    a.pose = !u.hp
      ? 32 + Math.min(7, Math.floor((now - a.death) / 70))
      : recovery < 218
        ? 21 + Math.floor(recovery / 73)
        : u.wind
          ? 16 + Math.min(4, Math.floor(aim * 5))
          : age < 205
            ? 24 + Math.floor(age / 26)
            : u.moving || d > 4
              ? 8 + (Math.floor(a.step / (scale * 3.2)) % 8)
              : reduce
                ? 0
                : Math.floor(now / 124 + u.k) % 8;
    if (!u.hp) return;
    // Attack poses move the weapon while feet stay on the combat anchor.
    a.px = snap(a.x);
    a.py = snap(a.y);
  }
  async function start() {
    const costumes = new Map<number, HTMLImageElement>();
    const idsToLoad = new Set(
      [...b.units, b.reserve].map((a) => a?.m).filter((m): m is number => !!m),
    );
    const [im, hitsheet, bolts, bg, monsterSheet] = await Promise.all([
      sheet("./art/troupe.png"),
      sheet("./art/impacts.png"),
      sheet("./art/bolts.png"),
      sheet(fork(s) ? "./art/land" + area(s) + ".png" : "./art/journey.png"),
      fork(s) ? sheet("./art/adversaries.png") : null,
      Promise.all(
        [...idsToLoad].map(async (m) =>
          costumes.set(m, await sheet("./art/forms/" + m + ".png")),
        ),
      ),
    ]);
    if (!arena.isConnected) return;

    arena.replaceChildren(g.canvas);

    g.canvas.onclick = (event) => {
      const box = g.canvas.getBoundingClientRect();
      const scale = Math.min(box.width / 480, box.height / 600);
      const x = 240 + (event.clientX - box.left - box.width / 2) / scale;
      const y = 300 + (event.clientY - box.top - box.height / 2) / scale;
      let pick = 0,
        best = 48;
      for (const a of actors) {
        if (a.u.id <= 0 || !a.u.hp) continue;
        const d = Math.hypot(a.px - x, a.py - 25 - y);
        if (d < best) {
          pick = a.u.id;
          best = d;
        }
      }
      selected = selected === pick ? 0 : pick;
      if (paused) paint();
    };
    // Battle-local, bounded caches. Preserve the original glyphs and hit masks.
    const flashes = new Map<number, HTMLCanvasElement>();
    const captions = new Map<string, HTMLCanvasElement>();

    const shade = surface(90, 24);
    const gradient = shade.createRadialGradient(45, 12, 1, 45, 12, 45);
    gradient.addColorStop(0, "#150c20dd");
    gradient.addColorStop(0.65, "#170e2588");
    gradient.addColorStop(1, "#110c2100");
    shade.scale(1, 0.26);
    shade.fillStyle = gradient;
    shade.fillRect(0, 0, 90, 92);
    function model(a: Actor) {
      const { u, scale, px, py, z, pose } = a;
      if (a.death >= 0 && now - a.death > 635) return;
      if (monsterSheet && u.spec >= 0) {
        const cycle = pose < 24 ? pose : pose % 8;
        const t = a.death < 0 ? 0 : clamp((now - a.death) / 600);
        const glide =
          [2, 6, 8, 9, 11, 18, 20, 21].includes(u.spec) && !reduce
            ? round(4 * Math.sin(now / 211))
            : 0;
        g.save();
        g.globalAlpha = 1 - t;
        g.translate(px + round(clamp(1 - (now - a.hit) / 115) * 9), py + glide);
        g.scale(-scale * z, scale);
        if (t) g.rotate(t * 1.3);
        g.drawImage(
          monsterSheet,
          cycle * 96,
          u.spec * 80,
          96,
          80,
          -48,
          -72,
          96,
          80,
        );
        g.restore();
        return;
      }
      const spell = pose >= 16 && pose < 24 && u.special;
      const frame = spell ? pose + 24 : pose;
      const texture = costumes.get(u.m) ?? im;
      const [sx, sy, w, h, ox, oy, body] = u.m
        ? [
            (frame % 8) * 192,
            Math.floor(frame / 8) * 160,
            192,
            160,
            -96,
            -118,
            118,
          ]
        : bounds[u.k * 48 + frame];
      const opacity = a.death < 0 ? 1 : clamp((635 - now + a.death) / 165);
      const hover = u.k === 6 && !reduce ? round(5 * Math.sin(now / 167)) : 0;
      const hit = now - a.hit,
        dx = reduce ? 0 : round(clamp(1 - hit / 140) * z * 11);
      g.save();
      g.translate(px - dx, py + hover);
      g.scale(scale * side(u) * z, scale);
      g.globalAlpha = opacity;
      g.drawImage(texture, sx, sy, w, h, ox, oy, w, h);
      if (hit < 85 && !reduce && prefs.shake) {
        const key = (u.m || u.k) * 48 + (spell ? pose + 24 : pose);
        let mask = flashes.get(key);
        if (!mask) {
          const flash = surface(w, h);
          flash.drawImage(texture, sx, sy, w, body, 0, 0, w, body);
          flash.globalCompositeOperation = "source-in";
          flash.fillStyle = "#fff6d1";
          flash.fillRect(0, 0, w, h);
          mask = flash.canvas;
          if (flashes.size >= 48) flashes.delete(flashes.keys().next().value!);
          flashes.set(key, mask);
        }
        g.globalAlpha = 0.84 * opacity * (1 - hit / 85);
        g.drawImage(mask, ox, oy);
      }
      g.restore();
    }
    function hud(a: Actor) {
      const { u, px, py, scale } = a;
      if ((refresh || !u.hp) && a.hp !== u.hp) {
        a.hp = u.hp;
        if (a.hud && a.num) {
          const alive = u.hp > 0;
          a.hud.style.transform = "scaleX(" + u.hp / u.max + ")";
          a.num.textContent = u.retired
            ? "已撤退"
            : count <= 2
              ? u.hp + " / " + u.max
              : Math.ceil((u.hp / u.max) * 100) + "%";
          const tile = a.hud.closest<HTMLElement>(".vital")!.parentElement!;
          tile.classList.toggle("fallenUnit", !alive);
          tile.classList.toggle("wounded", alive && u.hp / u.max < 0.3);
        }
      }
      if (!u.hp) return;
      const x = px - 23,
        y = py - round(scale * (u.k === 5 ? 30 : 45)) - 10;
      if (u.hp < u.max || (u.id < 0 && !walking())) {
        g.fillStyle = "#150f22";
        g.fillRect(x - 1, y - 1, 48, 6);
        g.fillStyle = u.id > 0 ? "#77f8ce" : "#ff7863";
        g.fillRect(x, y, Math.ceil((46 * u.hp) / u.max), 4);
      }
      if (u.shield || u.block) {
        g.fillStyle = "#98ddff";
        g.fillRect(x, y - 5, Math.max(6, clamp(u.shield / u.max) * 46), 3);
      }
      if (u.burn || u.bleed || u.poison || u.haste || u.slow) {
        g.fillStyle = u.burn
          ? "#ff9438"
          : u.poison
            ? "#b8e35d"
            : u.bleed
              ? "#ff5275"
              : u.slow
                ? "#7cd5ff"
                : "#85ffd9";
        g.fillRect(x + 48, y - 1, 5, 6);
      }
    }
    const landscape = surface(240, 300, true);
    let lastColumn = -1;
    function paint() {
      const shake = reduce || !prefs.shake ? 0 : clamp(1 - (now - shock) / 130);
      g.save();
      const column = round(camera);
      if (column !== lastColumn) {
        lastColumn = column;
        landscape.drawImage(
          bg,
          round(41 + (column - encounter) * 0.075),
          0,
          240,
          300,
          0,
          0,
          240,
          300,
        );
        landscape.drawImage(
          bg,
          round(column * 0.36),
          300,
          240,
          108,
          0,
          0,
          240,
          108,
        );
        landscape.drawImage(bg, column, 408, 240, 300, 0, 0, 240, 300);
      }
      g.drawImage(landscape.canvas, 0, 0, 480, 600);
      if (monsterSheet && !reduce) {
        const a = area(s);
        g.fillStyle = ["", "#ffe69488", "#d7f4ffad", "#ff9e5799", "#e697ffa1"][
          a
        ];
        for (let j = 0; j < 24; j++) {
          const x =
            (j * 163 +
              Math.floor(now / 68) +
              Math.round(12 * Math.sin(j + now / 500))) %
            480;
          const y = (j * 187 + Math.floor(now / (a === 2 ? 16 : 29))) % 600;
          g.fillRect(x, a === 2 ? y : 600 - y, 2, a === 3 ? 4 : 2);
        }
      }
      g.translate(
        round(4 * shake * Math.sin(now * 0.16)),
        round(3 * shake * Math.cos(now * 0.12)),
      );
      const focus = ids.get(selected);
      if (focus?.u.hp && !walking() && !b.end) {
        g.save();
        g.beginPath();
        g.arc(
          focus.px,
          focus.py,
          radius(attackRange(focus.u.k)),
          0,
          Math.PI * 2,
        );
        g.fillStyle = "#ffda381f";
        g.fill();
        g.strokeStyle = "#ffe56dbf";
        g.lineWidth = 1.5;
        g.stroke();
        g.restore();
      }
      if (b.mode === 3 && !walking() && !reduce) {
        g.save();
        g.fillStyle = "#b5ef84";
        g.globalAlpha = 0.15 + (0.32 * (b.time % 100)) / 100;
        for (let i = 0; i < 28; i++)
          g.fillRect(
            (i * 83 + now * 0.025) % 480,
            570 - ((i * 13 + now * 0.045) % 155),
            4 + (i % 4),
            4,
          );
        g.restore();
      }
      order.sort((a, c) => a.py - c.py);
      for (const a of order)
        if (a.u.hp) {
          const w = round(42 * a.scale);
          g.drawImage(shade.canvas, round(a.px - w / 2), a.py - 6, w, 18);
          if (
            !reduce &&
            a.u.k !== 6 &&
            (a.u.moving || (now - a.release < 170 && close(a.u)))
          ) {
            const frame = a.u.moving
              ? Math.floor(a.step / 8) % 4
              : Math.floor((now - a.release) / 58);
            if (frame < 3)
              g.drawImage(
                hitsheet,
                64 * (frame * 3),
                27 * 64,
                64,
                64,
                a.px - 36,
                a.py - 34,
                72,
                48,
              );
          }
        }
      for (const a of order) {
        model(a);
        if (a.u.hp && a.u.spec >= 19 && b.mode === 4 && !b.wave.length) {
          g.save();
          g.translate(a.px, a.py - 83);
          g.fillStyle = "#431d64";
          g.fillRect(-14, -7, 28, 9);
          g.fillStyle = "#e799ff";
          for (let i = -2; i <= 2; i++) {
            const h = i % 2 ? 5 : 11;
            g.fillRect(i * 5 - 2, -h, 5, h);
          }
          g.fillStyle = "#fff5aa";
          g.fillRect(-2, -9, 4, 5);
          if (!reduce)
            for (let i = 0; i < 7; i++)
              g.fillRect(i * 7 - 21, -(now * 0.045 + i * 13) % 26, 2, 2);
          g.restore();
        }
        const age = now - Math.max(a.joined, a.covered);
        if (age < 620 && a.u.hp) {
          const guard = a.covered > a.joined;
          g.save();
          g.globalAlpha = clamp(1 - age / 620);
          g.fillStyle = guard ? "#8edbff" : "#ffe586";
          for (let i = 0; i < 9; i++) {
            const dx = (i - 4) * 6,
              dy = guard ? Math.abs(dx) * 0.6 + 7 : (age * 0.12 + i * 13) % 62;
            g.fillRect(a.px + dx, a.py - dy, 4, guard ? 9 : 5);
          }
          g.restore();
        }
      }
      for (const a of order) {
        if (!walking() && a.u.skeleton && a.u.hp) {
          const t = (120 - a.u.skeleton) % 20;
          const pose = reduce ? 0 : t >= 12 ? t + 4 : Math.floor(t * 0.6);
          const [sx, sy, w, , ox, oy, h] = bounds[7 * 48 + pose];
          g.save();
          g.translate(a.px + 20, a.py + 7);
          g.scale(0.72, 0.72);
          g.globalAlpha = 0.88;
          g.drawImage(im, sx, sy, w, h, ox, oy, w, h);
          g.restore();
        }
        if (!walking() && a.u.spirit && a.u.hp) {
          // The familiar strikes the first living opponent at global one-second
          // boundaries. The caster's own target can be completely different.
          const since = now - a.spiritStrike;
          const until = (20 - (b.time % 20)) * 50 - rest;
          const returning = since < 330;
          const diving =
            !returning && until < 300 && a.u.spirit > 20 - (b.time % 20);
          const victim = returning
            ? ids.get(a.spiritTarget)
            : foes.find((f) => f.u.hp);
          const travel = returning
            ? 1 - ease((since - 48) / 282)
            : diving
              ? ease((300 - until) / 300)
              : 0;
          const facing = victim && victim.px < a.px ? -1 : 1;
          const originX = clamp(a.px + 40 * facing, 45, 435),
            originY = a.py - 118;
          const x =
            originX +
            ((victim?.px ?? originX) - facing * 42 - originX) * travel;
          const y =
            originY +
            ((victim?.py ?? originY) - 58 - originY) * travel -
            48 * Math.sin(Math.PI * travel);
          const remaining = a.u.spirit * 50 - rest;
          const elapsed = 6000 - remaining;
          const [row, phase] = returning
            ? [35, since / 330]
            : diving
              ? [34, 1 - until / 300]
              : remaining < 350
                ? [36, 1 - remaining / 350]
                : elapsed < 300
                  ? [32, elapsed / 300]
                  : [33, (now % 870) / 870];
          g.save();
          g.translate(round(x), round(y));
          const zoom = 0.75 * pixel;
          g.scale(-facing * zoom, zoom);
          g.drawImage(
            hitsheet,
            64 * Math.min(7, Math.floor(8 * phase)),
            row * 64,
            64,
            64,
            -32,
            -32,
            64,
            64,
          );
          g.restore();
        }
      }
      bursts.draw(now, reduce);
      for (const a of actors) {
        hud(a);
        const { u, px, py, z, scale } = a;
        if (!u.hp || walking()) continue;
        if (u.wind && u.special) {
          const ratio = clamp(1 - (u.wind - rest / 50) / (u.k === 9 ? 27 : 13));
          if (u.id < 0) {
            // The cue is anchored to the attacker's feet, never an input prompt.
            g.fillStyle = "#38182b";
            g.fillRect(px - 25, py + 7, 50, 6);
            g.fillStyle = "#ff8253";
            g.fillRect(px - 24, py + 8, round(48 * ratio), 4);
          }
          const guard = [3, 10, 13, 18, 23].includes(u.k);
          const row = guard
            ? 26
            : u.r === 4
              ? 29
              : u.r === 9 || u.r === 1
                ? 28
                : 30;
          const phase = Math.min(7, Math.floor(8 * ratio));
          g.drawImage(
            hitsheet,
            64 * phase,
            64 * row,
            64,
            64,
            px - 54,
            py - 92,
            108,
            108,
          );
          if (u.k === 9 || u.k === 8) {
            for (const ally of actors)
              if (ally.u.id > 0 && ally.u.hp) {
                g.drawImage(
                  hitsheet,
                  64 * (((phase + 2) % 6) + 1),
                  30 * 64,
                  64,
                  64,
                  ally.px - 43,
                  ally.py - 17,
                  86,
                  34,
                );
              }
          }
        }
        const v = ids.get(u.target);
        if (
          !v ||
          !u.wind ||
          u.wind > flightTicks(u) ||
          close(u) ||
          (u.r === 4 && u.special)
        )
          continue;
        const p = clamp(1 - (u.wind - rest / 50) / flightTicks(u));
        const x = px + z * scale * 12,
          y = py - scale * 22,
          dx = v.px - x,
          dy = v.py - v.scale * 22 - y;
        const h = u.r === 2 || u.r === 7 ? 15 : 42;
        g.save();
        g.translate(
          round(x + p * dx),
          round(y + p * dy - h * Math.sin(p * Math.PI)),
        );
        g.rotate(Math.atan2(dy - Math.PI * h * Math.cos(p * Math.PI), dx));
        g.drawImage(
          bolts,
          64 * Math.floor(7 * p),
          32 * u.r,
          64,
          32,
          -73,
          -24,
          96,
          48,
        );
        g.restore();
      }
      for (let i = hits.length - 1; i >= 0; i--) {
        const e = hits[i],
          age = now - e.t;
        if (age > (n > 7 ? 480 : 610)) {
          hits.splice(i, 1);
          continue;
        }
        if (age < 300) {
          const crowded = n > 7 && hits.length > 5;
          const w = round(64 * e.scale);
          if ((e.k === 9 || e.k === 17) && !crowded) {
            g.drawImage(
              hitsheet,
              64 * Math.floor(age / 38),
              64 * 28,
              64,
              64,
              e.a.px - 55,
              e.a.py - 210,
              110,
              224,
            );
          }
          g.save();
          if (crowded) g.globalAlpha = 0.74;
          g.translate(e.a.px, e.a.py - round((crowded ? 14 : 21) * e.a.scale));
          g.scale(e.dir, 1);
          g.drawImage(
            hitsheet,
            64 * Math.floor(age / 38),
            64 * e.k,
            64,
            64,
            -w / 2,
            -w / 2,
            w,
            w,
          );
          g.restore();
        }
      }
      for (const e of hits) {
        // Rasterize each caption once, avoiding DOM layout and composited
        // text layers on every animation frame during crowded encounters.
        const key = e.color + (e.crit ? "!" : "") + e.label;
        e.number ??= captions.get(key);
        if (!e.number) {
          const layer = surface(60, 22);
          layer.font = (e.crit ? "bold 16px" : "bold 12px") + " system-ui";
          layer.textAlign = "center";
          layer.lineJoin = "round";
          layer.lineWidth = 3;
          layer.strokeStyle = "#1c1229";
          const value = e.crit ? e.label + "!" : e.label;
          layer.strokeText(value, 30, 16, 56);
          layer.fillStyle = e.label === "擋" ? "#96e8ff" : e.color;
          layer.fillText(value, 30, 16, 56);
          e.number = layer.canvas;
          if (captions.size >= 96)
            captions.delete(captions.keys().next().value!);
          captions.set(key, e.number);
        }
        const age = now - e.t;
        const rise = reduce ? 0 : round(age * 0.075);
        g.globalAlpha = clamp(((n > 7 ? 480 : 610) - age) / 180);
        g.drawImage(
          e.number,
          snap(clamp(e.x, 44, 436) - 48),
          snap(Math.max(0, e.y - 32 - rise)),
          96,
          35.2,
        );
        if (!reduce && prefs.shake && e.crit && age < 190) {
          for (let j = 0; j < 5; j++) {
            const theta = j * 1.256;
            g.fillStyle = j % 2 ? "#ffbe52" : "#fff2ab";
            g.fillRect(
              round(e.a.px + Math.cos(theta) * (15 + age * 0.18)),
              round(e.a.py - 34 + Math.sin(theta) * (16 + age * 0.14)),
              4,
              4,
            );
          }
        }
      }
      g.restore();
    }
    const resetClock = () => {
      last = 0;
    };
    document.addEventListener("visibilitychange", resetClock);
    // The simulation stays at 20 Hz. At fast-forward, batch DOM updates in
    // real time while the canvas still paints attacks and health each frame.
    let refresh = true,
      nextHud = 0;
    let shown = -1,
      lastRatio = -1;
    function frame(t: number) {
      if (!arena.isConnected) {
        document.removeEventListener("visibilitychange", resetClock);
        return;
      }
      const elapsed = last ? t - last : 0;
      const dt = Math.min(200, elapsed);
      last = t;
      reduce = reduced();
      if (!paused && !document.hidden) {
        if (reduce && marching) {
          camera = encounter;
          marching = 0;
          banner();
        }
        if (!b.end) measure?.(elapsed);
        now += dt * speed;
        if (!b.end) {
          const travel = Math.min(marching, dt * speed);
          if (marching > 0) {
            marching -= travel;
            const t = 1 - marching / approachMs;
            // Brake over the final fifth as the party sights the encounter.
            camera =
              encounter -
              pan +
              (pan * (t < 0.8 ? t : 0.9 - 2.5 * (1 - t) ** 2)) / 0.9;
            if (!marching) banner();
          }
          rest += dt * speed - travel;
          // Fast-forward may simulate
          // several ticks but paints just the last set of world coordinates.
          const moved = rest >= 50;
          while (rest >= 50 && !b.end) {
            rest -= 50;
            advance();
          }
          if (moved) block();
        }
        if (!reduce && b.end === "win" && onwardMs && now - end > 670) {
          const starting = !onward;
          onward = Math.min(onwardMs, now - end - 670);
          const t = onward / onwardMs;
          camera =
            encounter + (departure * (t < 0.2 ? 2.5 * t * t : t - 0.1)) / 0.9;
          if (starting) banner();
        }
        for (const a of actors) update(a, dt * speed);
        refresh = speed === 1 || t >= nextHud || !!b.end;
        if (refresh) nextHud = t + 90;
        if (refresh && !walking() && shown !== Math.floor(b.time / 2)) {
          shown = Math.floor(b.time / 2);
          clock.textContent = (shown / 10).toFixed(1) + " s";
          const foe = foes.find((a) => a.u.hp)?.u,
            ratio = foe ? foe.hp / foe.max : 0;
          if (foe && enemy.textContent !== foe.name)
            enemy.textContent = foe.name;
          const hp = Math.ceil(ratio * 100) + "%";
          if (percent.textContent !== hp) percent.textContent = hp;
          if (lastRatio !== ratio) {
            life.style.transform = "scaleX(" + ratio + ")";
            lastRatio = ratio;
          }
        }
        paint();
        if (
          end >= 0 &&
          now - end >= (reduce ? 160 : 670 + (b.end === "win" ? onwardMs : 0))
        ) {
          document.removeEventListener("visibilitychange", resetClock);
          done(b);
          return;
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  void start().catch(() => {
    arena.textContent = "戰場載入失敗，請重新整理以重試。";
  });
  return {
    paused: () => paused,
    pause: () => {
      last = 0;
      return (paused = !paused);
    },
    faster: () => (speed = speed === 4 ? 1 : speed * 2),
  };
}
