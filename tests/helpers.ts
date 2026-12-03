import { CHUNK_SIZE, CHUNKS_PER_SIDE } from '../src/config';
import type { Rng } from '../src/rng';
import { tileIndex } from '../src/state';
import type { CityState, Tile, Zone } from '../src/types';

/** Top-left tile of the starting (center) chunk. */
export const ORIGIN = Math.floor(CHUNKS_PER_SIDE / 2) * CHUNK_SIZE;

export const fixedRng = (value: number): Rng => ({ next: () => value, state: 0 });

export function setTile(state: CityState, x: number, y: number, tile: Tile): void {
  state.tiles[tileIndex(x, y)] = tile;
}

export const road = (condition = 100): Tile => ({ kind: 'road', condition });

export const zone = (type: Zone, density = 0, condition = 100): Tile => ({
  kind: 'zone',
  zone: type,
  density,
  condition,
});

export const tileAt = (state: CityState, x: number, y: number): Tile =>
  state.tiles[tileIndex(x, y)];
