import type { Zone } from '@city-sim/engine';
import type { Graphics } from 'pixi.js';
import { TILE_H, TILE_W } from '../iso/projection';
import { prism, pyramid } from './draw';
import { ZONE_COLORS } from './palette';

const ROOF = { left: 0xb5533c, right: 0x8c3b2a };
const CHIMNEY = { top: 0x8a8781, left: 0x6b6863, right: 0x4f4c48 };

/** Stable pseudo-random number per tile, so buildings don't change look every frame. */
export function tileHash(x: number, y: number): number {
  let h = Math.imul(x, 73856093) ^ Math.imul(y, 19349663);
  h = Math.imul(h ^ (h >>> 13), 0x5bd1e995);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

export interface BuildingInfo {
  /** World position of the chimney top, when the building has one. */
  chimney?: { x: number; y: number };
}

function windowBands(g: Graphics, top: [number, number][], height: number): void {
  const [, r, b, l] = top;
  for (let k = 5; k < height - 2; k += 5) {
    g.moveTo(l[0], l[1] + k).lineTo(b[0], b[1] + k).stroke({ color: 0xffffff, width: 1, alpha: 0.22 });
    g.moveTo(b[0], b[1] + k).lineTo(r[0], r[1] + k).stroke({ color: 0xffffff, width: 1, alpha: 0.14 });
  }
}

/** Draws one building on a tile whose diamond top vertex is at (sx, sy). */
export function drawBuilding(
  g: Graphics,
  zone: Zone,
  density: number,
  sx: number,
  sy: number,
  height: number,
  seed: number,
): BuildingInfo {
  const colors = ZONE_COLORS[zone];
  if (zone === 'R') {
    const inset = 0.5 + seed * 0.15 + density * 0.05;
    const top = prism(g, sx, sy, inset, height, colors);
    if (density <= 1) pyramid(g, top, 7 + seed * 3, ROOF.left, ROOF.right);
    else windowBands(g, top, height);
    return {};
  }
  if (zone === 'C') {
    const top = prism(g, sx, sy, 0.72 + seed * 0.1, height, colors);
    windowBands(g, top, height);
    return {};
  }
  const cx = sx + TILE_W * 0.14;
  const cy = sy - TILE_H * 0.02;
  const chimneyHeight = height + 12 + seed * 6;
  const chimneyTop = prism(g, cx, cy, 0.16, chimneyHeight, CHIMNEY);
  prism(g, sx, sy, 0.84, height, colors);
  const [t, , b] = chimneyTop;
  return { chimney: { x: (t[0] + b[0]) / 2, y: (t[1] + b[1]) / 2 } };
}
