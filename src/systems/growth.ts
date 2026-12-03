import {
  GROWTH_CHANCE,
  GROWTH_THRESHOLD,
  MAX_DENSITY,
  MIN_DESIRABILITY_TO_GROW,
  POOR_CONDITION,
} from '../config';
import type { Rng } from '../rng';
import type { CityState } from '../types';
import { desirability } from './desirability';

/** Zones with road access, good condition and positive demand may densify; desirable land grows faster. */
export function growZones(state: CityState, rng: Rng): void {
  state.tiles.forEach((tile, i) => {
    if (tile.kind !== 'zone' || !state.roadAccess[i]) return;
    if (tile.density >= MAX_DENSITY) return;
    if (tile.density > 0 && tile.condition < POOR_CONDITION) return;
    const demand = state.demand[tile.zone];
    if (demand <= GROWTH_THRESHOLD) return;
    const appeal = desirability(state, i, tile.zone);
    if (appeal < MIN_DESIRABILITY_TO_GROW) return;
    const chance = demand * appeal * GROWTH_CHANCE;
    if (rng.next() < chance) {
      if (tile.density === 0) tile.condition = 100;
      tile.density += 1;
    }
  });
}
