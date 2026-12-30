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
const scale = (u: Unit) => (u.k === 9 ? 2.65 : u.k === 8 ? 2.15 : 1.58);
// Preserve combat coordinates. Project six party sockets into two staggered columns.
function position(u: Unit, s: Run, index: number) {
  const slot = s.slots.indexOf(u.id);
  const row = slot >= 0 ? slot % 4 : index;
  const x =
    u.id > 0
      ? clamp(16 + u.x * 0.57 + (slot < 4 ? 24 : 0), 48, 252)
      : clamp(u.x * 0.55 + 68, 292, 428);
  const rows = s.slots.flatMap((id, i) => (id > 0 ? [i % 4] : []));
  const shift =
    u.id > 0
      ? (2 - Math.max(...rows) - Math.min(...rows)) * 57
      : (3 - foes[s.node].length) * 57;
  const y =
    246 + row * 114 + shift + (slot >= 4 ? 25 : 0) + (u.id < 0 ? 20 : 0);
  return { x, y };
}
export function stage(s: Run, done: (b: Fight) => void) {
  const b = battle(s);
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
    height: 548,
    transparent: true,
    pixelArt: true,
    roundPixels: true,
    banner: false,
    audio: { noAudio: true },
    scene: {
      preload(this: Phaser.Scene) {
        this.load.spritesheet("actor", "./art/actors.png", {
          frameWidth: 96,
          frameHeight: 96,
        });
        this.load.spritesheet("hit", "./art/effects.png", {
          frameWidth: 64,
          frameHeight: 64,
        });
      },
      create(this: Phaser.Scene) {
        const sc = this;
        let enemyIndex = 0;
        status.textContent =
          "自動戰鬥　·　" + foes[s.node].map((k) => names[k]).join("、");
        const figures = b.units.map((u) => {
          const i = u.id < 0 ? enemyIndex++ : 0;
          const { x, y } = position(u, s, i),
            size = scale(u);
          const shadow = sc.add.ellipse(
            x,
            y,
            40 * size,
            10 * size,
            0x090820,
            0.52,
          );
          const sprite = sc.add
            .sprite(x, y, "actor", 20 * u.k)
            .setScale(size)
            .setOrigin(0.5, 84 / 96);
          const bar = sc.add.graphics().setDepth(650);
          const hud = document.getElementById("hp" + u.id);
          return {
            u,
            x,
            y,
            i,
            sprite,
            shadow,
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
          effect.start = now;
          effect.k = k;
          effect.y = f.y - f.size * 48 - 31;
          effect.burst
            .setPosition(f.x, f.y - 34)
            .setScale(actor.u.special ? 1.8 : 1.25)
            .setVisible(true);
          effect.label
            .setText(label)
            .setColor(value < 0 ? "#85ffb9" : to < 0 ? "#fff0bb" : "#ffa592")
            .setPosition(f.x + ((at % 3) - 1) * 12, effect.y)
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
          if (!reduce && actor.u.special && k >= 8)
            sc.cameras.main.shake(120, 0.006);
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
            const dest = position(f.u, s, f.i);
            for (const p of placed)
              if (Math.abs(p.y - dest.y) < 68 && Math.abs(p.x - dest.x) < 66)
                dest.x = clamp(p.x - 76, 45, 433);
            placed.push(dest);
            const blend = clamp((dt * speed) / 52, 0, 1);
            f.x += (dest.x - f.x) * blend;
            f.y += (dest.y - f.y) * blend;
          }
          for (const f of figures) {
            const { u, sprite, shadow, bar, hud, size } = f;
            if (f.last !== u.hp) {
              f.last = u.hp;
              bar.clear();
              if (hud) {
                hud.style.transform = "scaleX(" + u.hp / u.max + ")";
                hud.parentElement!.parentElement!.style.opacity = u.hp
                  ? "1"
                  : ".35";
              }
              if (u.hp) {
                const w = u.k === 9 ? 92 : 54;
                bar
                  .fillStyle(0x161126)
                  .fillRect(-w / 2 - 2, -2, w + 4, 10)
                  .fillStyle(0x52243b)
                  .fillRect(-w / 2, 0, w, 6)
                  .fillStyle(u.id > 0 ? 0x34d8ab : 0xf35461)
                  .fillRect(-w / 2, 0, Math.ceil((w * u.hp) / u.max), 6)
                  .fillStyle(0xfff3c7, 0.65)
                  .fillRect(-w / 2, 0, Math.ceil((w * u.hp) / u.max), 1);
              } else f.death = now;
            }
            const x = Math.round(f.x),
              y = Math.round(f.y),
              z = dir(u);
            const recovery = (now - f.release) * tempo;
            let pose = 0;
            if (!u.hp) {
              const age = now - f.death;
              if (age >= 550) {
                sprite.setVisible(false);
                shadow.setVisible(false);
                continue;
              }
              pose = 17 + Math.min(2, Math.floor(age / 110));
              sprite.setAlpha(clamp((550 - age) / 250, 0, 1));
              shadow.setAlpha(sprite.alpha);
            } else if (f.release >= 0 && recovery < 180)
              pose = recovery < 95 ? 12 : 13;
            else if (u.wind)
              pose = u.wind <= 2 ? 11 : u.wind <= 5 ? 10 : u.wind <= 8 ? 9 : 8;
            else if (f.stun >= 0 && (now - f.stun) * tempo < 145)
              pose = 14 + Math.floor(((now - f.stun) * tempo) / 50);
            else if (u.moving) pose = 4 + (Math.floor(b.time / 2) % 4);
            else if (!reduce) pose = (Math.floor(b.time / 5) + u.k) % 4;
            if (f.frame !== pose) {
              sprite.setFrame(u.k * 20 + pose);
              f.frame = pose;
            }
            const target = byId.get(u.target);
            const strike =
              !reduce &&
              pose >= 11 &&
              pose <= 13 &&
              [0, 3, 5, 8].includes(u.k) &&
              target;
            const arc = pose === 12 ? 1 : 0.45;
            const leap = strike
              ? clamp((strike.x - x - z * 64) * arc, -55, 55)
              : 0;
            const sway = strike ? clamp((strike.y - y) * arc, -40, 40) : 0;
            const hover =
              u.k === 6 && !reduce ? Math.round(6 * Math.sin(now / 190)) : 0;
            sprite.setPosition(x + leap, y + hover + sway).setDepth(y + sway);
            shadow.setPosition(x + leap, y + 1 + sway);
            bar.setPosition(x, y - Math.round(size * 48) - 13);
            if (!u.hp) continue;
            if (u.block)
              fx.lineStyle(3, 0x8bdfff, 0.85).strokeEllipse(x, y - 38, 86, 95);
            if (!u.wind) continue;
            const v = byId.get(u.target)!;
            if (u.special) {
              fx.lineStyle(2, tint[u.k], 0.86).strokeEllipse(x, y, 83, 22);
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
              u.wind <= 7 &&
              [1, 2, 4, 6, 7, 9].includes(u.k) &&
              !(u.k === 4 && u.special)
            ) {
              const a = clamp(1 - (u.wind - elapsed / 50) / 7, 0, 1);
              const px = x + (v.x - x) * a,
                py = y - 42 + (v.y - y) * a - 28 * Math.sin(a * Math.PI);
              const arrow = [2, 7].includes(u.k);
              const angle = Math.atan2(
                v.y - y - 88 * Math.cos(a * Math.PI),
                v.x - x,
              );
              const dx = Math.cos(angle),
                dy = Math.sin(angle);
              fx.lineStyle(arrow ? 3 : 6, tint[u.k]).lineBetween(
                px - dx * 25,
                py - dy * 25,
                px,
                py,
              );
              if (arrow)
                fx.fillStyle(0xffecbe).fillTriangle(
                  px + 8 * dx,
                  py + 8 * dy,
                  px + 5 * dy,
                  py - 5 * dx,
                  px - 5 * dy,
                  py + 5 * dx,
                );
              else
                fx.fillStyle(tint[u.k], 0.52)
                  .fillCircle(px, py, 12)
                  .fillStyle(0xfffdd1)
                  .fillCircle(px, py, 6);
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
