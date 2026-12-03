import {
  COMMERCE_BASE_DESIRABILITY,
  DENSITY_LAND_VALUE_STEPS,
  MAX_DENSITY,
  INDUSTRY_LAND_VALUE_AVERSION,
  RESIDENTIAL_POLLUTION_PENALTY,
} from '../config';
import type { CityState, Zone } from '../types';

/** How attractive a tile is for a given sector, from 0 to 1. */
export function desirability(state: CityState, index: number, zone: Zone): number {
  const landValue = state.landValue[index] / 100;
  const pollution = state.pollution[index] / 100;
  switch (zone) {
    case 'R':
      return landValue * (1 - pollution * RESIDENTIAL_POLLUTION_PENALTY);
    case 'C':
      return COMMERCE_BASE_DESIRABILITY + (1 - COMMERCE_BASE_DESIRABILITY) * landValue;
    case 'I':
      return 1 - landValue * INDUSTRY_LAND_VALUE_AVERSION;
  }
}

/** Homes and commerce need higher land value to densify; industry does not. */
export function maxDensityFor(zone: Zone, landValue: number): number {
  if (zone === 'I') return MAX_DENSITY;
  return 1 + DENSITY_LAND_VALUE_STEPS.filter((step) => landValue >= step).length;
}
