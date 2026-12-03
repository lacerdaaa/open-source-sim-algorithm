import { LAND_VALUE_BASE } from '../config';
import type { CityState } from '../types';

const clamp = (v: number) => Math.min(100, Math.max(0, v));

export function updateLandValue(state: CityState): void {
  state.landValue = state.tiles.map(() => clamp(LAND_VALUE_BASE));
}
