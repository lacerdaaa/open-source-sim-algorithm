import { WORLD_SIZE } from './config';
import { tileIndex } from './state';

export interface FieldSource {
  x: number;
  y: number;
  amount: number;
}

/**
 * Spreads each source's amount over a diamond of the given radius with
 * linear falloff (full at the source, fading to zero just past the radius).
 */
export function spreadField(sources: FieldSource[], radius: number): number[] {
  const field = new Array<number>(WORLD_SIZE * WORLD_SIZE).fill(0);
  for (const { x, y, amount } of sources) {
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const distance = Math.abs(dx) + Math.abs(dy);
        const nx = x + dx;
        const ny = y + dy;
        if (distance > radius || nx < 0 || ny < 0 || nx >= WORLD_SIZE || ny >= WORLD_SIZE) continue;
        field[tileIndex(nx, ny)] += amount * (1 - distance / (radius + 1));
      }
    }
  }
  return field;
}
