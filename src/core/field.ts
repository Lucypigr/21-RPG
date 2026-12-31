import type { Run } from "./run";
export type Point = { x: number; y: number };
export const zone = { left: 52, right: 232, top: 128, bottom: 550, gap: 96 };
export const formation = (): Point[] =>
  [
    [196, 326],
    [218, 198],
    [223, 454],
    [155, 548],
    [74, 352],
    [78, 225],
    [63, 483],
    [112, 129],
  ].map(([x, y]) => ({ x, y }));
export const inside = ({ x, y }: Point) =>
  Number.isInteger(x) &&
  Number.isInteger(y) &&
  x >= zone.left &&
  x <= zone.right &&
  y >= zone.top &&
  y <= zone.bottom;
export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.y - b.y);
export function validField(points: Point[]) {
  return (
    Array.isArray(points) &&
    points.length === 8 &&
    points.every(
      (p, i) =>
        p &&
        inside(p) &&
        points.slice(0, i).every((q) => distance(p, q) >= zone.gap),
    )
  );
}
// Empty roster entries are only spawn hints. Moving a hero never displaces a teammate.
export function place(s: Run, id: number, p: Point) {
  if (s.phase !== "map" || !inside(p) || !s.party.some((h) => h.id === id))
    return false;
  const old = s.slots.indexOf(id),
    i = old < 0 ? s.slots.indexOf(0) : old;
  if (i < 0) return false;
  const next = s.field.slice(),
    taken = next.filter((_, j) => s.slots[j] > 0 && j !== i);
  if (taken.some((q) => distance(p, q) < zone.gap)) return false;
  next[i] = { ...p };
  taken.push(p);
  for (let j = 0; j < 8; j++) {
    if (i === j || s.slots[j] > 0) continue;
    const room = (v: Point) => Math.min(...taken.map((q) => distance(q, v)));
    if (room(next[j]) < zone.gap) {
      let best = 0;
      for (let x = zone.left; x <= zone.right; x += 6)
        for (let y = zone.top; y <= zone.bottom; y += 6) {
          const d = room({ x, y });
          if (d > best) {
            best = d;
            next[j] = { x, y };
          }
        }
      if (best < zone.gap) return false;
    }
    taken.push(next[j]);
  }
  s.field = next;
  s.slots[i] = id;
  s.rev++;
  return true;
}
export function enemyPoint(i: number, n: number) {
  return {
    x: n > 3 ? (i < 3 ? 419 : 320) : 386,
    y:
      n === 1
        ? 336
        : n === 2
          ? 240 + i * 180
          : [324, 169, 479][i % 3] + (i >= 3 ? 46 : 0),
  };
}
