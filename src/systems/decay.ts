import { DECAY } from '../config';
import type { CityState } from '../types';

/** Roads and occupied buildings lose condition every month. */
export function decayInfrastructure(state: CityState): void {
  for (const tile of state.tiles) {
    if (tile.kind === 'road') tile.condition = Math.max(0, tile.condition - DECAY.road);
    if (tile.kind === 'zone' && tile.density > 0) {
      tile.condition = Math.max(0, tile.condition - DECAY.building);
    }
  }
}
