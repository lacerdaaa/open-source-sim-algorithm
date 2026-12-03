import { ROAD_FAILURE_CONDITION } from '../config';
import { forEachTile, neighbors4, tileIndex } from '../state';
import type { CityState, Tile } from '../types';

export const isUsableRoad = (tile: Tile): boolean =>
  tile.kind === 'road' && tile.condition >= ROAD_FAILURE_CONDITION;

/** A zone has road access when an orthogonal neighbor is a usable road. */
export function updateRoadAccess(state: CityState): void {
  forEachTile(state, (tile, x, y, i) => {
    state.roadAccess[i] =
      tile.kind === 'zone' &&
      neighbors4(x, y).some(([nx, ny]) => isUsableRoad(state.tiles[tileIndex(nx, ny)]));
  });
}
