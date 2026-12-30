import Phaser from "phaser";
import { battle, tick, type Fight } from "./core/battle";
import { names, type Run } from "./core/run";
import { sound } from "./sound";
export function stage(s: Run, done: (b: Fight) => void) {
  const b = battle(s);
  let speed = 1,
    paused = false,
    elapsed = 0,
    over = false;
  const clock = document.querySelector("#clock")!,
    status = document.querySelector("#status")!;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent: "arena",
    width: 720,
    height: 568,
    backgroundColor: "#171326",
    audio: { noAudio: true },
    banner: false,
    scene: {
      preload(this: Phaser.Scene) {
        this.load.image("bg", "./forest.webp");
        for (const u of b.units)
          if (!this.textures.exists("u" + u.k))
            this.load.image("u" + u.k, "./" + u.k + ".png");
      },
      create(this: Phaser.Scene) {
        const sc = this;
        sc.add.image(360, 235, "bg").setDisplaySize(900, 700);
        const figures = b.units.map((u) => {
          const size = u.k === 9 ? 190 : u.k === 8 ? 153 : 109;
          const shade = sc.add.ellipse(
            u.x,
            u.y,
            size * 0.77,
            19,
            0x100921,
            0.61,
          );
          const sprite = sc.add
            .image(u.x, u.y, "u" + u.k)
            .setOrigin(0.5, 1)
            .setDisplaySize(size, size);
          const bar = sc.add.graphics().setDepth(700);
          return { sprite, shade, bar, size, dead: false };
        });
        const fx = sc.add.graphics().setDepth(650);
        const sparks = sc.add.graphics().setDepth(660);
        function flash(i: number, label: string, color: string, cast: boolean) {
          const u = b.units[i];
          const text = sc.add
            .text(u.x, u.y - (cast ? 132 : 76), label, {
              fontFamily: "sans-serif",
              fontSize: cast ? "24px" : "29px",
              fontStyle: "bold",
              color,
              stroke: "#170f21",
              strokeThickness: 6,
            })
            .setOrigin(0.5)
            .setDepth(800);
          text.x = Phaser.Math.Clamp(
            text.x,
            text.width / 2,
            720 - text.width / 2,
          );
          sc.tweens.add({
            targets: text,
            y: text.y - 45,
            alpha: 0,
            duration: 790 / Math.sqrt(speed),
            onComplete: () => text.destroy(),
          });
        }
        sc.events.on("update", (_time: number, dt: number) => {
          if (over || paused || document.hidden) return;
          elapsed += Math.min(100, dt) * speed;
          while (elapsed >= 50 && !b.end) {
            elapsed -= 50;
            tick(b);
            for (const e of b.events) {
              const i = b.units.findIndex(
                  (v) => v.id === (e.value ? e.to : e.who),
                ),
                u = b.units[i];
              if (!e.value) {
                status.textContent = names[u.k] + " · " + e.label;
                if (u.k === 9) sound("danger");
                flash(i, e.label, "#ffe69c", true);
              } else {
                flash(
                  i,
                  e.label,
                  e.value < 0 ? "#8affbc" : e.to > 0 ? "#ff9990" : "#ffffdc",
                  false,
                );
                sound(e.value < 0 ? "heal" : "hit");
                const actor = b.units.find((v) => v.id === e.who)!;
                const color =
                  e.value < 0
                    ? 0x61ffd5
                    : actor.k === 1
                      ? 0xff6336
                      : actor.k === 9
                        ? 0xd080ff
                        : 0xffdc84;
                const burst = sc.add
                  .star(u.x, u.y - 55, 8, 8, 46, color, 0.9)
                  .setDepth(670);
                sc.tweens.add({
                  targets: burst,
                  scale: reduce ? 1 : 1.7,
                  angle: 45,
                  alpha: 0,
                  duration: 260,
                  onComplete: () => burst.destroy(),
                });
              }
            }
          }
          clock.textContent = (b.time / 20).toFixed(1) + " s";
          fx.clear();
          sparks.clear();
          if (!reduce)
            for (let i = 0; i < 28; i++)
              sparks
                .fillStyle(0xffdf86, 0.65)
                .fillCircle(
                  (i * 91 + b.time * 0.47) % 720,
                  250 + 112 * Math.sin(i * 27 + b.time * 0.029),
                  (i % 3) + 1,
                );
          b.units.forEach((u, i) => {
            const { sprite, shade, bar, size } = figures[i];
            bar.clear();
            if (!u.hp) {
              if (!figures[i].dead) {
                figures[i].dead = true;
                shade.destroy();
                sc.tweens.add({
                  targets: sprite,
                  alpha: 0,
                  y: sprite.y + 21,
                  angle: u.id > 0 ? -48 : 48,
                  duration: 410,
                });
              }
              return;
            }
            const dir = u.id > 0 ? 1 : -1,
              wind = u.wind ? Math.sin(Math.min(1, u.wind / 7) * Math.PI) : 0;
            const bob = reduce
              ? 0
              : Math.sin(
                  (b.time + elapsed / 50) * (u.moving ? 0.68 : 0.14) + i,
                ) * (u.moving ? 6 : 2);
            sprite
              .setPosition(u.x + dir * wind * 19, u.y + bob)
              .setDepth(u.y)
              .setAngle(reduce ? 0 : dir * (wind * 17 + (u.wind > 6 ? -8 : 0)));
            shade.setPosition(u.x, u.y);
            const x = u.x - 40,
              y = u.y - size - 10;
            bar
              .fillStyle(0x130c1f)
              .fillRoundedRect(x - 3, y - 3, 86, 14, 4)
              .fillStyle(u.id > 0 ? 0x69f2cc : 0xff6a68)
              .fillRect(x, y, (80 * u.hp) / u.max, 8);
            if (u.block)
              fx.lineStyle(4, 0x8cdbff, 0.8).strokeEllipse(
                u.x,
                u.y - 58,
                120,
                132,
              );
            if (u.wind) {
              const v = b.units.find((v) => v.id === u.target)!;
              if (u.k === 9 && u.special)
                for (const a of b.units.filter((a) => a.id > 0 && a.hp))
                  fx.lineStyle(4, 0xff684c).strokeEllipse(a.x, a.y, 110, 32);
              const f = 1 - Math.min(u.wind, 7) / 8;
              if ([1, 2, 4, 6, 7, 9].includes(u.k) && u.wind <= 7) {
                const px = u.x + (v.x - u.x) * f,
                  py = u.y - 52 + (v.y - u.y) * f;
                fx.lineStyle(6, u.k === 1 ? 0xff813d : 0xffebad)
                  .lineBetween(px - dir * 37, py, px, py)
                  .fillStyle(0xfffcc4)
                  .fillCircle(px, py, 8);
              } else if (u.wind < 5)
                fx.lineStyle(8, 0xfff4c0).lineBetween(
                  v.x - 29,
                  v.y - 21,
                  v.x + 25,
                  v.y - 101,
                );
            }
          });
          if (b.end) {
            over = true;
            setTimeout(() => {
              game.destroy(true);
              done(b);
            }, 650);
          }
        });
      },
    },
  });
  return {
    pause() {
      paused = !paused;
      game.scene.scenes[0]?.tweens[paused ? "pauseAll" : "resumeAll"]();
      return paused;
    },
    faster() {
      speed = speed === 4 ? 1 : speed * 2;
      return speed;
    },
  };
}
