import { ROAD_FAILURE_CONDITION } from '../config';
import { forEachTile, neighbors4, tileIndex } from '../state';
import type { CityState, Tile } from '../types';

export const isUsableRoad = (tile: Tile): boolean =>
  tile.kind === 'road' && tile.condition >= ROAD_FAILURE_CONDITION;

/** Flood fill over usable roads starting at the highway entry. */
export function reachableRoads(state: CityState): boolean[] {
  const reached = new Array<boolean>(state.tiles.length).fill(false);
  const start = tileIndex(state.entry.x, state.entry.y);
  if (!isUsableRoad(state.tiles[start])) return reached;

  const queue: [number, number][] = [[state.entry.x, state.entry.y]];
  reached[start] = true;
  for (let head = 0; head < queue.length; head++) {
    const [x, y] = queue[head];
    for (const [nx, ny] of neighbors4(x, y)) {
      const i = tileIndex(nx, ny);
      if (reached[i] || !isUsableRoad(state.tiles[i])) continue;
      reached[i] = true;
      queue.push([nx, ny]);
    }
  }
  return reached;
}

/** A zone has road access when it touches a road connected to the highway entry. */
export function updateRoadAccess(state: CityState): void {
  const reached = reachableRoads(state);
  forEachTile(state, (tile, x, y, i) => {
    state.roadAccess[i] = false;
    if (tile.kind !== 'zone') return;
    state.roadAccess[i] = neighbors4(x, y).some(([nx, ny]) => reached[tileIndex(nx, ny)]);
  });
}
