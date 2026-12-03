import { GROWTH_CHANCE, GROWTH_THRESHOLD, MAX_DENSITY, POOR_CONDITION } from '../config';
import type { Rng } from '../rng';
import type { CityState } from '../types';

/** Zones with road access, good condition and positive demand may densify. */
export function growZones(state: CityState, rng: Rng): void {
  state.tiles.forEach((tile, i) => {
    if (tile.kind !== 'zone' || !state.roadAccess[i]) return;
    if (tile.density >= MAX_DENSITY) return;
    if (tile.density > 0 && tile.condition < POOR_CONDITION) return;
    const demand = state.demand[tile.zone];
    if (demand <= GROWTH_THRESHOLD) return;
    if (rng.next() < demand * GROWTH_CHANCE) {
      if (tile.density === 0) tile.condition = 100;
      tile.density += 1;
    }
  });
}
