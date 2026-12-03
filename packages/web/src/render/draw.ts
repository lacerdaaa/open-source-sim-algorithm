import type { Graphics } from 'pixi.js';
import { TILE_H, TILE_W } from '../iso/projection';

type Vec = [number, number];

/** Corners (top, right, bottom, left) of a tile diamond, optionally shrunk toward its center. */
export function diamond(topX: number, topY: number, inset = 1): [Vec, Vec, Vec, Vec] {
  const cx = topX;
  const cy = topY + TILE_H / 2;
  const hw = (TILE_W / 2) * inset;
  const hh = (TILE_H / 2) * inset;
  return [
    [cx, cy - hh],
    [cx + hw, cy],
    [cx, cy + hh],
    [cx - hw, cy],
  ];
}

const lift = ([x, y]: Vec, h: number): Vec => [x, y - h];
const flat = (points: Vec[]): number[] => points.flat();

export function fillDiamond(g: Graphics, topX: number, topY: number, color: number, alpha = 1, inset = 1): void {
  g.poly(flat(diamond(topX, topY, inset))).fill({ color, alpha });
}

export function strokeDiamond(g: Graphics, topX: number, topY: number, color: number, width = 1.5, alpha = 1): void {
  g.poly(flat(diamond(topX, topY))).stroke({ color, width, alpha });
}

export interface PrismColors {
  top: number;
  left: number;
  right: number;
}

/** An extruded diamond: the basic building block. Returns the lifted top corners. */
export function prism(
  g: Graphics,
  topX: number,
  topY: number,
  inset: number,
  height: number,
  colors: PrismColors,
  baseLift = 0,
): [Vec, Vec, Vec, Vec] {
  const [t, r, b, l] = diamond(topX, topY, inset).map((p) => lift(p, baseLift)) as [Vec, Vec, Vec, Vec];
  const top = [t, r, b, l].map((p) => lift(p, height)) as [Vec, Vec, Vec, Vec];
  g.poly(flat([l, b, top[2], top[3]])).fill(colors.left);
  g.poly(flat([b, r, top[1], top[2]])).fill(colors.right);
  g.poly(flat(top)).fill(colors.top);
  return top;
}

/** A four-sided pitched roof sitting on top of a prism. */
export function pyramid(g: Graphics, top: [Vec, Vec, Vec, Vec], peak: number, left: number, right: number): void {
  const [t, r, b, l] = top;
  const apex: Vec = [(t[0] + b[0]) / 2, (t[1] + b[1]) / 2 - peak];
  g.poly(flat([l, b, apex])).fill(left);
  g.poly(flat([b, r, apex])).fill(right);
}
