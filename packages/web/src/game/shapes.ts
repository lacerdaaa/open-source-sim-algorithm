import type { Point } from '@city-sim/engine';

/** L-shaped path: walk along x first, then along y. Used for roads. */
export function lPath(a: Point, b: Point): Point[] {
  const points: Point[] = [];
  const sx = Math.sign(b.x - a.x);
  for (let x = a.x; ; x += sx) {
    points.push({ x, y: a.y });
    if (x === b.x) break;
  }
  const sy = Math.sign(b.y - a.y);
  for (let y = a.y; y !== b.y; ) {
    y += sy;
    points.push({ x: b.x, y });
  }
  return points;
}

/** Every tile in the rectangle spanned by two corners. Used for zones and bulldozing. */
export function rectangle(a: Point, b: Point): Point[] {
  const points: Point[] = [];
  for (let y = Math.min(a.y, b.y); y <= Math.max(a.y, b.y); y++) {
    for (let x = Math.min(a.x, b.x); x <= Math.max(a.x, b.x); x++) points.push({ x, y });
  }
  return points;
}
