import Phaser from "phaser";
import { battle, tick, type Fight } from "./core/battle";
import { foes, names, type Run } from "./core/run";
import { sound } from "./sound";

type Unit = Fight["units"][number];
const tint = [
  0xffda8a, 0xff7447, 0x71ffc5, 0x8fdcff, 0xffdd70, 0xff7866, 0xd98afa,
  0xffde96, 0xff5533, 0xc483ff,
];
const clamp = Phaser.Math.Clamp;
const dir = (u: Unit) => (u.id > 0 ? 1 : -1);
export function stage(s: Run, done: (b: Fight) => void) {
  const b = battle(s);
  // Project combat onto fixed lanes. Never write presentation spacing back to the simulation.
  const slots = s.slots.flatMap((id, i) => (id > 0 ? [i] : []));
  const rows = Array.from(new Set(slots.map((i) => i % 4))).sort();
  const duel = slots.length <= 2 && foes[s.node].length === 1;
  function position(u: Unit, index: number) {
    const slot = s.slots.indexOf(u.id);
    if (slot < 0) {
      const lane = foes[s.node].length === 3 ? [1, 0, 2][index] : index;
      return {
        x: duel
          ? clamp(u.x * 0.47 + 159, 319, 390)
          : clamp(u.x * 0.37 + 202, 348, 413),
        y: duel ? 406 : 382 + (lane - (foes[s.node].length - 1) / 2) * 157,
      };
    }
    const lane = duel
      ? slots.indexOf(slot) - (slots.length - 1) / 2
      : rows.indexOf(slot % 4) - (rows.length - 1) / 2;
    const x = duel
      ? clamp(u.x * 0.55 + 30, 82, 161)
      : clamp(u.x * 0.5 + (slot < 4 ? 86 : 34), 64, 216);
    return {
      x,
      y: (duel ? 378 : 366) + lane * (duel ? 172 : 150) + (slot >= 4 ? 21 : 0),
    };
  }
  const foeBar = document.querySelector<HTMLElement>("#enemyhp")!;
  const foeName = document.querySelector(".enemy span")!;
  const foePercent = document.querySelector("#foepercent")!;
  let speed = 1,
    paused = false,
    over = false,
    elapsed = 0;
  const clock = document.querySelector("#clock")!,
    status = document.querySelector("#status")!;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent: "arena",
    width: 480,
    height: 600,
    transparent: true,
    pixelArt: true,
    roundPixels: true,
    banner: false,
    audio: { noAudio: true },
    scene: {
      preload(this: Phaser.Scene) {
        this.load.spritesheet("bolt", "./art/bolts.png", {
          frameWidth: 64,
          frameHeight: 32,
        });
        this.load.spritesheet("actor", "./art/company.png", {
          frameWidth: 144,
          frameHeight: 128,
        });
        this.load.spritesheet("hit", "./art/impacts.png", {
          frameWidth: 64,
          frameHeight: 64,
        });
      },
      create(this: Phaser.Scene) {
        const sc = this;
        let enemyIndex = 0,
          focusId = 0;
        status.textContent =
          "我方 " +
          slots.length +
          " 人　對陣　" +
          foes[s.node].length +
          " 名敵人";
        const figures = b.units.map((u) => {
          const i = u.id < 0 ? enemyIndex++ : 0;
          const { x, y } = position(u, i),
            size = duel ? 3 : u.k === 9 ? 2.7 : u.k === 8 ? 2.5 : 2;
          const bolt = sc.add
            .image(0, 0, "bolt")
            .setOrigin(0.76, 0.5)
            .setDepth(637)
            .setVisible(false);
          const contact = sc.add.ellipse(
            x,
            y,
            26 * size,
            5 * size,
            0x070515,
            0.68,
          );
          const num = document.getElementById("num" + u.id);
          const shadow = sc.add.ellipse(
            x,
            y,
            44 * size,
            10 * size,
            0x090820,
            0.44,
          );
          const sprite = sc.add
            .sprite(x, y, "actor", 40 * u.k)
            .setScale(size)
            .setOrigin(0.5, 86 / 128);
          const bar = sc.add.graphics().setDepth(650);
          const hud = document.getElementById("hp" + u.id);
          return {
            u,
            x,
            y,
            i,
            sprite,
            shadow,
            contact,
            bolt,
            num,
            bar,
            hud,
            size,
            death: -1,
            stun: -1,
            release: -1,
            last: -1,
            frame: -1,
          };
        });
        const byId = new Map(figures.map((f) => [f.u.id, f]));
        const fx = sc.add.graphics().setDepth(630);
        const pool = Array.from({ length: 16 }, () => ({
          burst: sc.add.image(0, 0, "hit").setVisible(false).setDepth(660),
          label: sc.add
            .text(0, 0, "", {
              fontFamily: "sans-serif",
              fontSize: "20px",
              fontStyle: "bold",
              stroke: "#160c23",
              strokeThickness: 5,
            })
            .setOrigin(0.5)
            .setVisible(false)
            .setDepth(700),
          start: -1,
          target: 0,
          lane: 0,
          k: 0,
          y: 0,
        }));
        let at = 0,
          now = 0,
          lastSfx = -1000,
          clockTick = -1,
          settle = -1;
        const impact = (
          who: number,
          to: number,
          value: number,
          label: string,
        ) => {
          const f = byId.get(to)!,
            actor = byId.get(who)!,
            k = value < 0 ? 4 : actor.u.k;
          actor.release = now;
          if (value > 0) f.stun = now;
          const effect = pool[at++ % pool.length];
          const lane =
            [0, 1, 2, 3].find(
              (j) =>
                !pool.some(
                  (p) =>
                    p.target === to &&
                    p.start >= 0 &&
                    now - p.start < 540 / Math.sqrt(speed) &&
                    p.lane === j,
                ),
            ) ?? 0;
          effect.target = to;
          effect.lane = lane;
          effect.start = now;
          effect.k = value > 0 && !f.u.hp ? 10 : value > 0 && k === 4 ? 3 : k;
          effect.y = Math.max(
            65,
            f.y - f.size * 48 - 34 - 31 * Math.floor(lane / 2),
          );
          effect.burst
            .setPosition(f.x, f.y - f.size * 21)
            .setScale(f.size * (actor.u.special ? 1.02 : 0.72))
            .setVisible(true);
          effect.label
            .setText(label)
            .setColor(value < 0 ? "#85ffb9" : to < 0 ? "#fff0bb" : "#ffa592")
            .setPosition(f.x + (lane % 2 ? 27 : -24), effect.y)
            .setVisible(true);
          if (now - lastSfx > 52) {
            sound(
              value < 0
                ? "heal"
                : k === 2 || k === 7
                  ? "arrow"
                  : k === 1 || k === 9
                    ? "flame"
                    : k === 3
                      ? "shield"
                      : "hit",
            );
            lastSfx = now;
          }
          if (!reduce && actor.u.special && (k >= 8 || k === 0 || k === 1))
            sc.cameras.main.shake(105, k >= 8 ? 0.006 : 0.003);
        };
        sc.events.on("update", (_time: number, dt: number) => {
          if (paused || over || document.hidden) return;
          now += Math.min(100, dt);
          const tempo = Math.sqrt(speed);
          if (!b.end) {
            elapsed += Math.min(100, dt) * speed;
            while (elapsed >= 50 && !b.end) {
              elapsed -= 50;
              tick(b);
              for (const e of b.events) {
                const u = byId.get(e.who)!.u;
                if (e.value) impact(e.who, e.to, e.value, e.label);
                else {
                  status.textContent = names[u.k] + "　·　" + e.label;
                  if (u.k === 9) sound("danger");
                  else if (u.k === 1 || u.k === 4) sound("invoke");
                  else if (u.k === 2 || u.k === 7) sound("release");
                  else sound("swing");
                }
              }
            }
            if (clockTick !== Math.floor(b.time / 2)) {
              clockTick = Math.floor(b.time / 2);
              clock.textContent = (clockTick / 10).toFixed(1) + " s";
            }
          } else if (settle < 0) settle = now;
          fx.clear();
          const order = figures
            .filter((f) => f.u.hp)
            .sort((a, b) => b.u.x - a.u.x);
          // Local spacing in the presentation layer only.
          const placed: { x: number; y: number }[] = [];
          for (const f of order) {
            const dest = position(f.u, f.i);
            for (const p of placed)
              if (
                Math.abs(p.y - dest.y) < 85 &&
                Math.abs(p.x - dest.x) < (duel ? 136 : 106)
              )
                dest.x = clamp(p.x - (duel ? 138 : 110), duel ? 76 : 56, 422);
            placed.push(dest);
            const blend = clamp((dt * speed) / 52, 0, 1);
            f.x += (dest.x - f.x) * blend;
            f.y += (dest.y - f.y) * blend;
          }
          const focus = figures.find((f) => f.u.id < 0 && f.u.hp > 0);
          if (
            focusId !== (focus?.u.id ?? 0) ||
            (focus && focus.u.hp !== focus.last)
          ) {
            focusId = focus?.u.id ?? 0;
            const ratio = focus ? focus.u.hp / focus.u.max : 0;
            foeBar.style.transform = "scaleX(" + ratio + ")";
            foePercent.textContent = Math.ceil(ratio * 100) + "%";
            if (focus) foeName.textContent = names[focus.u.k];
          }
          for (const f of figures) {
            f.bolt.setVisible(false);
            const { u, sprite, shadow, bar, hud, size } = f;
            if (f.last !== u.hp) {
              f.last = u.hp;
              bar.clear();
              if (hud) {
                f.num!.textContent =
                  slots.length <= 2
                    ? u.hp + " / " + u.max
                    : Math.ceil((u.hp / u.max) * 100) + "%";
                hud.style.transform = "scaleX(" + u.hp / u.max + ")";
                hud.parentElement!.parentElement!.parentElement!.style.opacity =
                  u.hp ? "1" : ".35";
              }
              if (u.hp) {
                const w = duel ? 104 : u.k === 9 ? 96 : 74;
                bar
                  .fillStyle(0x161126)
                  .fillRect(-w / 2 - 2, -2, w + 4, 10)
                  .fillStyle(0x52243b)
                  .fillRect(-w / 2, 0, w, 6)
                  .fillStyle(u.id > 0 ? 0x34d8ab : 0xf35461)
                  .fillRect(-w / 2, 0, Math.ceil((w * u.hp) / u.max), 6)
                  .fillStyle(0xfff3c7, 0.65)
                  .fillRect(-w / 2, 0, Math.ceil((w * u.hp) / u.max), 2);
                for (let j = 1; j < 4; j++)
                  bar
                    .fillStyle(0x0f0e21, 0.64)
                    .fillRect(Math.round(w * (j / 4 - 0.5)), 0, 2, 6);
                bar
                  .fillStyle(u.id > 0 ? 0x8fffe6 : 0xffb89c)
                  .fillTriangle(-w / 2 - 8, 3, -w / 2 - 2, -1, -w / 2 - 2, 7);
              } else f.death = now;
            }
            const x = Math.round(f.x),
              y = Math.round(f.y),
              z = dir(u);
            const recovery = (now - f.release) * tempo;
            // Each source action occupies eight chronological cells. Contact is tied to the simulation event.
            let pose = 0;
            const hitAge = (now - f.stun) * tempo;
            if (!u.hp) {
              const age = now - f.death;
              if (age >= 610) {
                sprite.setVisible(false);
                shadow.setVisible(false);
                f.contact.setVisible(false);
                continue;
              }
              pose = 32 + Math.min(7, Math.floor(age / 68));
              sprite.setAlpha(clamp((610 - age) / 174, 0, 1));
              shadow.setAlpha(sprite.alpha * 0.44);
            } else if (f.release >= 0 && recovery < 213)
              pose = 21 + Math.floor(recovery / 71);
            else if (u.wind) {
              const duration = u.special ? (u.k === 9 ? 27 : 13) : 7;
              pose =
                16 +
                clamp(
                  Math.floor(5 * (1 - (u.wind - elapsed / 50) / duration)),
                  0,
                  4,
                );
            } else if (f.stun >= 0 && hitAge < 210)
              pose = 24 + Math.floor(hitAge / 27);
            else if (u.moving) pose = 8 + (Math.floor((now * tempo) / 74) % 8);
            else if (!reduce) pose = (Math.floor(now / 125) + u.k) % 8;
            if (f.frame !== pose) {
              sprite.setFrame(u.k * 40 + pose);
              f.frame = pose;
            }
            const target = byId.get(u.target);
            const strike =
              !reduce &&
              pose >= 19 &&
              pose <= 23 &&
              [0, 3, 5, 8].includes(u.k) &&
              target;
            const arc =
              pose <= 20
                ? 0.8 * clamp((3 - u.wind + elapsed / 50) / 3, 0, 1)
                : clamp(1 - Math.max(0, recovery - 62) / 118, 0, 1);
            const leap = strike
              ? clamp((strike.x - x - z * size * 35) * arc, -115, 115)
              : 0;
            const sway = strike ? clamp((strike.y - y) * arc, -155, 155) : 0;
            const hover =
              u.k === 6 && !reduce ? Math.round(6 * Math.sin(now / 190)) : 0;
            const footX = Math.round(x + leap),
              footY = Math.round(y + sway);
            const hop = strike ? Math.round(12 * Math.sin(arc * Math.PI)) : 0;
            const recoil =
              pose >= 24 && pose <= 31 && !reduce ? (32 - pose) * z : 0;
            sprite
              .setPosition(footX - recoil, footY + hover - hop)
              .setDepth(footY);
            f.contact
              .setPosition(footX, footY)
              .setAlpha((u.k === 6 ? 0.24 : 0.65) * sprite.alpha);
            shadow.setPosition(x + leap, y + 1 + sway);
            bar.setPosition(
              x,
              y -
                Math.round(size * (u.k === 5 ? 33 : u.k === 9 ? 50 : 48)) -
                13,
            );
            if (!u.hp) continue;
            if (u.block)
              fx.lineStyle(3, 0x8bdfff, 0.85).strokeEllipse(
                x,
                y - 22 * size,
                49 * size,
                53 * size,
              );
            if (!u.wind) continue;
            const v = byId.get(u.target)!;
            if (u.special) {
              const r = size * 26;
              fx.fillStyle(tint[u.k], 0.16).fillEllipse(x, y, 2 * r, r * 0.59);
              fx.lineStyle(2, tint[u.k], 0.95)
                .strokeEllipse(x, y, 2 * r, r * 0.59)
                .strokeEllipse(x, y, r * 1.7, r * 0.47);
              for (let m = 0; m < 6; m++) {
                const a = (m * Math.PI) / 3 + (reduce ? 0 : now * 0.004);
                const X = x + r * Math.cos(a),
                  Y = y + r * 0.29 * Math.sin(a);
                fx.fillStyle(tint[u.k])
                  .fillTriangle(X - 4, Y, X, Y - 7, X + 4, Y)
                  .fillStyle(0xfff0bc)
                  .fillTriangle(X - 4, Y, X, Y + 6, X + 4, Y);
              }
              if (u.k === 9 || u.k === 8)
                for (const ally of figures.filter(
                  (g) => g.u.hp && g.u.id > 0,
                )) {
                  fx.lineStyle(3, 0xff7462, 0.9).strokeEllipse(
                    ally.x,
                    ally.y,
                    80,
                    24,
                  );
                  fx.fillStyle(0xff4223, 0.25).fillEllipse(
                    ally.x,
                    ally.y,
                    78,
                    22,
                  );
                }
            }
            if (
              u.wind <= 4 &&
              [1, 2, 4, 6, 7, 9].includes(u.k) &&
              !(u.k === 4 && u.special)
            ) {
              const a = clamp(1 - (u.wind - elapsed / 50) / 4, 0, 1);
              const sx = x + z * size * 13,
                sy = y - size * 25,
                dy = v.y - v.size * 22 - sy;
              const arcHeight = [2, 7].includes(u.k) ? 18 : 42;
              const px = sx + (v.x - sx) * a,
                py = sy + dy * a - arcHeight * Math.sin(Math.PI * a);
              const angle = Math.atan2(
                dy - arcHeight * Math.PI * Math.cos(a * Math.PI),
                v.x - sx,
              );
              f.bolt
                .setFrame(8 * u.k + (Math.floor(8 * a) % 8))
                .setVisible(true)
                .setPosition(Math.round(px), Math.round(py))
                .setScale(u.special ? 1.65 : 1.25)
                .setRotation(angle);
            }
          }
          for (const effect of pool) {
            if (effect.start < 0) continue;
            const age = (now - effect.start) * tempo;
            if (age >= 620) {
              effect.label.setVisible(false);
              effect.burst.setVisible(false);
              effect.start = -1;
              continue;
            }
            effect.burst
              .setVisible(age < 320)
              .setFrame(8 * effect.k + Math.min(7, Math.floor(age / 40)));
            effect.label
              .setY(effect.y - (reduce ? 0 : age * 0.068))
              .setAlpha(clamp((620 - age) / 230, 0, 1));
          }
          if (settle >= 0 && now - settle >= 620) {
            over = true;
            game.destroy(true);
            done(b);
          }
        });
      },
    },
  });
  return {
    pause() {
      paused = !paused;
      return paused;
    },
    faster() {
      speed = speed === 4 ? 1 : speed * 2;
      return speed;
    },
  };
}
