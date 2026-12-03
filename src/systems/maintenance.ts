import { RECOVERY } from '../config';
import type { CityState } from '../types';

/**
 * Funding recovers condition proportionally. With the default tuning,
 * roughly 50% funding breaks even with monthly decay.
 */
export function maintainInfrastructure(state: CityState): void {
  const roadGain = RECOVERY.road * state.budget.roads;
  const buildingGain = RECOVERY.building * state.budget.buildings;
  for (const tile of state.tiles) {
    if (tile.kind === 'road') tile.condition = Math.min(100, tile.condition + roadGain);
    if (tile.kind === 'zone' && tile.density > 0) {
      tile.condition = Math.min(100, tile.condition + buildingGain);
    }
  }
}
