import { ABANDON_CHANCE, ABANDON_DESIRABILITY, ABANDON_THRESHOLD, POOR_CONDITION } from '../config';
import type { Rng } from '../rng';
import type { CityState } from '../types';
import { desirability } from './desirability';

/** Occupied zones without access, demand or upkeep may lose density. */
export function abandonZones(state: CityState, rng: Rng): void {
  state.tiles.forEach((tile, i) => {
    if (tile.kind !== 'zone' || tile.density === 0) return;
    const unhealthy =
      !state.roadAccess[i] ||
      state.demand[tile.zone] < ABANDON_THRESHOLD ||
      tile.condition < POOR_CONDITION ||
      desirability(state, i, tile.zone) < ABANDON_DESIRABILITY;
    if (unhealthy && rng.next() < ABANDON_CHANCE) tile.density -= 1;
  });
}
