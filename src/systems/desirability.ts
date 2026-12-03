import { RESIDENTIAL_POLLUTION_PENALTY } from '../config';
import type { CityState, Zone } from '../types';

/** How attractive a tile is for a given sector, from 0 to 1. */
export function desirability(state: CityState, index: number, zone: Zone): number {
  const landValue = state.landValue[index] / 100;
  const pollution = state.pollution[index] / 100;
  switch (zone) {
    case 'R':
      return landValue * (1 - pollution * RESIDENTIAL_POLLUTION_PENALTY);
    default:
      return 0;
  }
}
