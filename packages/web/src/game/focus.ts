import { CHUNK_SIZE, CHUNKS_PER_SIDE, type CityState } from '@city-sim/engine';

/** Tile at the center of the land the city owns. */
export function cityFocus(city: CityState): { x: number; y: number } {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  city.ownedChunks.forEach((owned, i) => {
    if (!owned) return;
    const cx = i % CHUNKS_PER_SIDE;
    const cy = Math.floor(i / CHUNKS_PER_SIDE);
    minX = Math.min(minX, cx);
    minY = Math.min(minY, cy);
    maxX = Math.max(maxX, cx + 1);
    maxY = Math.max(maxY, cy + 1);
  });
  return { x: ((minX + maxX) / 2) * CHUNK_SIZE, y: ((minY + maxY) / 2) * CHUNK_SIZE };
}
