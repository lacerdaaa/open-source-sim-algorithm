import { DECAY } from '../config';
import { isEntryIndex } from '../state';
import type { CityState } from '../types';

/** Roads and occupied buildings lose condition every month. The highway entry never decays. */
export function decayInfrastructure(state: CityState): void {
  state.tiles.forEach((tile, i) => {
    if (tile.kind === 'road' && !isEntryIndex(state, i)) tile.condition = Math.max(0, tile.condition - DECAY.road);
    if (tile.kind === 'zone' && tile.density > 0) {
      tile.condition = Math.max(0, tile.condition - DECAY.building);
    }
  });
}
