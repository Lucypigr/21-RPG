// Extra passes only for resolved mastery events. Draw below health bars.
const motifs: Record<string, string> = {
  反擊劍士: "cut",
  重裝: "shield",
  吸血: "blood",
  旋風斬: "spin",
  處決: "cut",
  血刃: "blood",
  冰封: "ice",
  碎冰: "ice",
  連鎖雷擊: "bolt",
  雷暴: "bolt",
  召骸: "ghost",
  骷髏: "shot",
  魂盾: "shield",
  毒擴散: "toxin",
  獵印: "hunt",
  狙擊: "shot",
  破甲: "cut",
  多重射擊: "shot",
  火箭: "fire",
  鐵壁: "shield",
  戰旗: "shield",
  皇家護衛: "shield",
  聖盾: "shield",
  荊棘: "thorn",
  引爆: "fire",
  聖泉: "shield",
  淨化: "heal",
  戰禱: "blood",
  奮擊: "cut",
  祝福: "sun",
  復生盾: "revive",
  急救: "heal",
};
type Point = { px: number; py: number };
export function accents(g: CanvasRenderingContext2D) {
  type Burst = { kind: string; t: number; a: Point; v: Point };
  const list: Burst[] = [];
  return {
    add(reason: string, t: number, a: Point, v: Point) {
      const kind = motifs[reason.split(" ")[0]];
      if (!kind) return false;
      if (list.length >= 20) list.shift();
      list.push({ kind, a, v, t });
      return true;
    },
    draw(now: number, reduce: boolean) {
      while (list.length && list[0].t + 460 <= now) list.shift();
      for (const { kind, a, v, t } of list) {
        const f = reduce ? 0.45 : (now - t) / 460;
        const color =
          (
            {
              fire: "#ff912d",
              blood: "#ff5064",
              toxin: "#b4ef51",
              thorn: "#8fde63",
              bolt: "#ede0ff",
              ice: "#92eaff",
              revive: "#ffcbfe",
              heal: "#68ffce",
              shield: "#87dfff",
              ghost: "#7affd9",
            } as Record<string, string>
          )[kind] || "#ffda75";
        g.save();
        g.translate(v.px, v.py - 20);
        g.globalAlpha = (reduce ? 0.45 : 0.9) * (1 - f * f);
        g.fillStyle = g.strokeStyle = color;
        g.lineWidth = 3;
        const path = (...p: number[]) => {
          g.beginPath();
          g.moveTo(p[0], p[1]);
          for (let j = 2; j < p.length; j += 2) g.lineTo(p[j], p[j + 1]);
          g.stroke();
        };
        switch (kind) {
          case "bolt": {
            const shift = (Math.floor(f * 6) % 2) * 7;
            path(10, -99, -8 + shift, -54, 7 + shift, -58, 0, 0);
            g.lineWidth = 1;
            g.strokeStyle = "#fff";
            g.stroke();
            break;
          }
          case "cut":
          case "spin":
            for (let i = 0; i < 2; i++) {
              g.beginPath();
              const angle = i * Math.PI + f * 6;
              g.ellipse(
                0,
                0,
                28 + f * 12,
                12,
                i % 2 ? 0.5 : -0.5,
                angle,
                angle + 2.7,
              );
              g.stroke();
            }
            break;
          case "shield":
          case "revive": {
            const d = 18 + 6 * f;
            path(-d, -14, 0, -19, d, -14, d, 6, 0, 20, -d, 6, -d, -14);
            g.globalAlpha *= 0.24;
            g.fill();
            if (kind === "shield") break;
          }
          // fall through
          case "heal":
          case "sun":
          case "ghost":
            g.fillRect(-3, -7 - 19 * f, 6, 20);
            g.fillRect(-10, -19 * f, 20, 6);
            break;
          case "shot":
          case "toxin": {
            const h = Math.max(0, 1 - f * 3);
            path(
              (a.px - v.px) * h,
              (a.py - v.py) * h,
              (a.px - v.px) * (h + 0.18),
              (a.py - v.py) * (h + 0.18),
            );
            break;
          }
          default:
            for (let i = 0; i < 6; i++) {
              g.rotate(Math.PI / 3);
              const y = 7 + f * 18;
              path(-3, y, 0, y + 9, 3, y);
              g.fill();
            }
        }
        for (let i = 0; i < 7; i++) {
          const d = 8 + f * 20,
            x = Math.sin(i * 4) * d,
            y = Math.cos(i * 4) * d * (kind === "fire" ? 0.5 : 1);
          g.fillRect(
            Math.round(x),
            Math.round(y - (kind === "fire" ? 25 : 8) * f),
            3,
            kind === "fire" ? 8 : 3,
          );
        }
        g.restore();
      }
    },
  };
}
