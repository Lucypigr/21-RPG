import Phaser from "phaser";
import { battle, tick, type Fight } from "./core/battle";
import { opponents, names, type Run } from "./core/run";
import { sound } from "./sound";

type Unit = Fight["units"][number];
const tint = [
  0xffda8a, 0xff7447, 0x71ffc5, 0x8fdcff, 0xffdd70, 0xff7866, 0xd98afa,
  0xffde96, 0xff5533, 0xc483ff, 0xffc875, 0x7aefff, 0x96e14a, 0xdbaa73,
  0x74ede0, 0xb2e2ff, 0xee8aff, 0x65bdff, 0xe2edff, 0xffc557, 0xdf6134,
  0xa972ff, 0xffe8aa, 0xff6821, 0xff8adf,
];
const clamp = Phaser.Math.Clamp;
const dir = (u: Unit) => (u.id > 0 ? 1 : -1);
export function stage(s: Run, done: (b: Fight) => void) {
  const b = battle(s);
  const slots = s.slots.filter((id) => id > 0),
    opposition = opponents(s);
  const duel = slots.length <= 2 && opposition.length === 1;
  function position(u: Unit) {
    return { x: clamp((u.x + 20) / 1.5, 52, 428), y: u.y };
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
        if (b.units.some((u) => u.k >= 10))
          this.load.spritesheet("guild", "./art/guild.png", {
            frameWidth: 144,
            frameHeight: 128,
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
          opposition.length +
          " 名敵人";
        const figures = b.units.map((u) => {
          const i = u.id < 0 ? enemyIndex++ : 0;
          const { x, y } = position(u),
            size = duel
              ? 3
              : u.k === 9
                ? 2.55
                : opposition.length === 6
                  ? 1.86
                  : b.units.length <= 6
                    ? 2.35
                    : 2;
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
            .sprite(
              x,
              y,
              u.k >= 10 ? "guild" : "actor",
              40 * (u.k >= 10 ? u.k - 10 : u.k),
            )
            .setScale(size)
            .setOrigin(0.5, 86 / 128);
          const bar = sc.add.graphics().setDepth(650);
          const hud = document.getElementById("hp" + u.id);
          return {
            u,
            dest: position(u),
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
            stride: 0,
            running: false,
            facing: dir(u),
            echo: undefined as Phaser.GameObjects.Sprite | undefined,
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
          reason: string,
        ) => {
          const f = byId.get(to)!,
            actor = byId.get(who)!,
            lingering = ["燃燒", "流血", "毒傷"].includes(reason),
            special = actor.u.special && actor.release === now && !lingering,
            k = reason === "護盾抵擋" ? 3 : value < 0 ? 4 : actor.u.r;

          if (value > 0 && !lingering) f.stun = now;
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
          effect.k =
            value > 0 && !f.u.hp
              ? 10
              : lingering
                ? 2
                : special && actor.u.k >= 10
                  ? actor.u.k + 1
                  : value > 0 && k === 4
                    ? 3
                    : k;
          effect.y = Math.max(
            65,
            f.y - f.size * 48 - 34 - 31 * Math.floor(lane / 2),
          );
          effect.burst
            .setPosition(f.x, f.y - f.size * 21)
            .setFlipX(actor.x > f.x)
            .setAlpha(lingering ? 0.6 : 0.92)
            .setScale(f.size * (lingering ? 0.36 : special ? 0.87 : 0.61))
            .setVisible(true);
          effect.label
            .setText(label)
            .setColor(value < 0 ? "#85ffb9" : to < 0 ? "#fff0bb" : "#ffa592")
            .setPosition(f.x + (lane % 2 ? 27 : -24), effect.y)
            .setVisible(true);
          if (!lingering && now - lastSfx >= 45) {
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
          if (!reduce && special && (k >= 8 || k === 0 || k === 1))
            sc.cameras.main.shake(105, k >= 8 ? 0.006 : 0.003);
        };
        let layoutTick = -1;
        sc.events.on("update", (_time: number, dt: number) => {
          if (paused || over || document.hidden) return;
          now += Math.min(100, dt);
          const tempo = Math.sqrt(speed);
          if (!b.end) {
            elapsed += Math.min(100, dt) * speed;
            while (elapsed >= 50 && !b.end) {
              elapsed -= 50;
              // Resolve the release once per swing, including misses and area attacks.
              for (const f of figures)
                if (f.u.hp && f.u.wind === 1) f.release = now;
                else if (
                  f.u.hp &&
                  f.u.wind === 4 &&
                  !f.u.special &&
                  [2, 7].includes(f.u.r)
                )
                  sound("release");
              tick(b);
              for (const e of b.events) {
                const u = byId.get(e.who)!.u;
                if (e.value) impact(e.who, e.to, e.value, e.label, e.reason);
                else if (e.reason === "護盾抵擋")
                  impact(e.who, e.to, 0, "擋", e.reason);
                else {
                  status.textContent = names[u.k] + "　·　" + e.label;
                  if (u.k === 9) sound("danger");
                  else if (u.r === 1 || u.r === 4) sound("invoke");
                  else if (u.r === 2 || u.k === 7) sound("release");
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
          // The simulation can move actors only once per tick.
          if (layoutTick !== b.time) {
            layoutTick = b.time;
            // Relax pairs together. A target change must never reorder the whole formation.
            const active = figures.filter((f) => f.u.hp);
            for (const f of active) {
              const p = position(f.u);
              f.dest.x += (p.x - f.dest.x) * 0.19;
              f.dest.y += (p.y - f.dest.y) * 0.19;
            }
            for (let pass = 0; pass < 5; pass++) {
              for (let j = 0; j < active.length; j++) {
                const a = active[j];
                for (let h = 0; h < j; h++) {
                  const b = active[h];
                  const gap = duel
                    ? 142
                    : Math.min(102, 24 * (a.size + b.size));
                  const dx = a.dest.x - b.dest.x || 0.01,
                    dy = a.dest.y - b.dest.y;
                  const distance = Math.sqrt(dx * dx + dy * dy);
                  if (distance >= gap) continue;
                  const push = ((gap - distance) / distance) * 0.5;
                  a.dest.x += dx * push;
                  a.dest.y += dy * push;
                  b.dest.x -= dx * push;
                  b.dest.y -= dy * push;
                }
              }
              for (const { dest } of active) {
                dest.x = clamp(dest.x, 52, 428);
                dest.y = clamp(dest.y, 122, 550);
              }
            }
          }
          for (const f of figures) {
            if (!f.u.hp) continue;
            const dx = f.dest.x - f.x,
              dy = f.dest.y - f.y;
            const distance = Math.hypot(dx, dy);
            const step = Math.min(distance, Math.min(dt, 70) * speed * 0.145);
            if (distance > 0.1) {
              f.x += (step * dx) / distance;
              f.y += (step * dy) / distance;
              if (distance > 3 || f.u.moving) f.stride += step;
            }
            f.running = distance > 3 || f.u.moving;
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
                if (f.death >= 0) {
                  f.death = -1;
                  sprite.setVisible(true).setAlpha(1);
                  f.contact.setVisible(true);
                  shadow.setVisible(true).setAlpha(0.44);
                }

                const w = duel ? 78 : u.k === 9 ? 74 : 50;
                if (u.hp < u.max || u.k === 9)
                  bar
                    .fillStyle(0x151228, 0.93)
                    .fillRect(-w / 2 - 2, -2, w + 4, 8)
                    .fillStyle(0x532639)
                    .fillRect(-w / 2, 0, w, 4)
                    .fillStyle(u.id > 0 ? 0x58ebbd : 0xff7159)
                    .fillRect(-w / 2, 0, Math.ceil((w * u.hp) / u.max), 4)
                    .fillStyle(0xfff3c7, 0.55)
                    .fillRect(-w / 2, 0, Math.ceil((w * u.hp) / u.max), 1);
              } else f.death = now;
            }
            const x = Math.round(f.x),
              y = Math.round(f.y),
              aim = byId.get(u.target);
            if (u.hp && u.wind && aim && Math.abs(aim.x - x) > 12)
              f.facing = Math.sign(aim.x - x);
            else if (u.hp && f.running && !u.wind && Math.abs(f.dest.x - x) > 2)
              f.facing = Math.sign(f.dest.x - x);
            const z = f.facing;
            sprite.setFlipX(dir(u) !== z);
            const recovery = (now - f.release) * tempo;
            // Each source action occupies eight chronological cells. Contact is tied to the simulation event.
            let pose = 0;
            const hitAge = (now - f.stun) * tempo;
            if (!u.hp) {
              f.echo?.setVisible(false);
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
            else if (f.running)
              pose = 8 + (Math.floor(f.stride / (size * 2.4)) % 8);
            else if (!reduce) pose = (Math.floor(now / 125) + u.k) % 8;
            if (f.frame !== pose) {
              sprite.setFrame((u.k >= 10 ? u.k - 10 : u.k) * 40 + pose);
              f.frame = pose;
            }
            const target = byId.get(u.target);
            const strike =
              !reduce &&
              pose >= 18 &&
              pose <= 23 &&
              [0, 3, 5, 8].includes(u.r) &&
              target;
            const arc =
              pose <= 20
                ? clamp((3 - u.wind + elapsed / 50) / 3, 0, 1)
                : clamp(1 - Math.max(0, recovery - 44) / 162, 0, 1);
            const leap = strike
              ? clamp(strike.x - x - z * size * 35, -65, 65) * arc
              : 0;
            const sway = strike ? clamp(strike.y - y, -112, 112) * arc : 0;
            const hover =
              u.k === 6 && !reduce ? Math.round(6 * Math.sin(now / 190)) : 0;
            const footX = Math.round(x + leap),
              footY = Math.round(y + sway);
            const hop = strike ? Math.round(7 * Math.sin(arc * Math.PI)) : 0;
            const recoil =
              pose >= 24 && pose <= 31 && !reduce ? (32 - pose) * z : 0;
            if (u.k === 21) {
              f.echo ??= sc.add
                .sprite(x, y, "actor", 6 * 40)
                .setScale(1.35)
                .setFlipX(true)
                .setAlpha(0.8);
              f.echo
                .setVisible(!!u.spirit)
                .setFrame(240 + (Math.floor(now / 95) % 8))
                .setDepth(footY + 1)
                .setPosition(x + 39, y - 69);
            }
            sprite
              .setPosition(footX - recoil, footY + hover - hop)
              .setDepth(footY);
            f.contact
              .setPosition(footX, footY)
              .setAlpha((u.k === 6 ? 0.24 : 0.65) * sprite.alpha);
            shadow.setPosition(x + leap, y + 1 + sway);
            bar.setPosition(
              footX,
              Math.max(
                10,
                footY -
                  Math.round(size * (u.k === 5 ? 33 : u.k === 9 ? 50 : 48)) -
                  13,
              ),
            );
            if (!u.hp) continue;
            if (u.shield)
              fx.fillStyle(0x8aecff).fillRect(
                bar.x - 25,
                bar.y - 5,
                Math.min(50, (50 * u.shield) / u.max),
                4,
              );
            if (u.slow || u.burn || u.poison || u.bleed || u.haste) {
              const col = u.slow
                ? 0x76dfff
                : u.poison
                  ? 0xbcef49
                  : u.burn
                    ? 0xff9324
                    : u.bleed
                      ? 0xff5358
                      : 0x6dfbde;
              fx.fillStyle(col).fillTriangle(
                bar.x + 37,
                bar.y - 4,
                bar.x + 49,
                bar.y - 4,
                bar.x + 43,
                bar.y + 8,
              );
            }
            if (u.block)
              fx.fillStyle(0x8bdfff).fillRect(bar.x - 31, bar.y - 2, 4, 8);
            if (!u.wind) continue;
            const v = byId.get(u.target)!;
            if (u.special) {
              const w = reduce
                ? 24
                : Math.floor(30 * (1 - u.wind / (u.k === 9 ? 27 : 13)));
              fx.fillStyle(tint[u.k]).fillRect(x - w, y + 6, 2 * w, 3);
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
              [1, 2, 4, 6, 7, 9].includes(u.r) &&
              !(u.r === 4 && u.special)
            ) {
              const a = clamp(1 - (u.wind - elapsed / 50) / 4, 0, 1);
              const sx = x + z * size * 13,
                sy = y - size * 25,
                dy = v.y - v.size * 22 - sy;
              const arcHeight = [2, 7].includes(u.r) ? 18 : 42;
              const px = sx + (v.x - sx) * a,
                py = sy + dy * a - arcHeight * Math.sin(Math.PI * a);
              const angle = Math.atan2(
                dy - arcHeight * Math.PI * Math.cos(a * Math.PI),
                v.x - sx,
              );
              f.bolt
                .setFrame(8 * u.r + (Math.floor(8 * a) % 8))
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
