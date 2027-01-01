import type { Run } from "./run";
export type Point = { x: number; y: number };
export const zone = { left: 40, right: 256, top: 110, bottom: 550, gap: 16 };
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
// Position and attack geometry differ from the unscaled formation spacing.
// Both views fit the 480 × 600 saved anchors into a square of 720 combat units.
export const axis = { x: 1.5, y: 1.2 };
export const radius = (range: number) => range / axis.x;
export const spawnX = (x: number) => x * axis.x - 20;
export const combatDistance = (a: Point, b: Point) =>
  Math.hypot(b.x - a.x, (b.y - a.y) * axis.y);
export const openingDistance = (a: Point, b: Point) =>
  combatDistance({ x: spawnX(a.x), y: a.y }, { x: spawnX(b.x), y: b.y });
export function validField(points: Point[], slots: number[]) {
  return (
    Array.isArray(points) &&
    points.length === 8 &&
    points.every(
      (p, i) =>
        p &&
        inside(p) &&
        (slots[i] <= 0 ||
          points
            .slice(0, i)
            .every((q, j) => slots[j] <= 0 || distance(p, q) >= zone.gap)),
    )
  );
}
export function neighbor(s: Run, id: number, p: Point) {
  return s.field.findIndex(
    (q, i) => s.slots[i] > 0 && s.slots[i] !== id && distance(p, q) < zone.gap,
  );
}
// Only joining a squad needs a spawn hint. Two columns of four points
// more than two gaps apart guarantee a vacancy against seven occupants.
export function freeSpawn(s: Run, i: number) {
  const hint = s.field[i];
  if (neighbor(s, 0, hint) < 0) return hint;
  let best: Point | undefined;
  for (let x = zone.left; x <= zone.right; x += 12)
    for (let y = zone.top; y <= zone.bottom; y += 146) {
      const p = { x, y };
      if (
        neighbor(s, 0, p) < 0 &&
        (!best || distance(p, hint) < distance(best, hint))
      )
        best = p;
    }
  return best!;
}
export function place(s: Run, id: number, p: Point) {
  if (
    s.phase !== "map" ||
    !inside(p) ||
    !s.party.some((h) => h.id === id) ||
    neighbor(s, id, p) >= 0
  )
    return false;
  const old = s.slots.indexOf(id),
    i = old < 0 ? s.slots.indexOf(0) : old;
  if (i < 0) return false;
  s.field[i] = { ...p };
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
