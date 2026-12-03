import {
  LAND_VALUE_BASE,
  LAND_VALUE_COMMERCE_CAP,
  LAND_VALUE_COMMERCE_RADIUS,
  LAND_VALUE_HOME_CAP,
  LAND_VALUE_HOME_RADIUS,
  LAND_VALUE_PER_COMMERCE_DENSITY,
  LAND_VALUE_PER_HOME_DENSITY,
  LAND_VALUE_POLLUTION_WEIGHT,
  WORLD_SIZE,
} from '../config';
import { type FieldSource, spreadField } from '../fields';
import type { CityState, Zone } from '../types';

const clamp = (v: number) => Math.min(100, Math.max(0, v));

function zoneSources(state: CityState, zone: Zone, perDensity: number): FieldSource[] {
  const sources: FieldSource[] = [];
  state.tiles.forEach((tile, i) => {
    if (tile.kind !== 'zone' || tile.zone !== zone || tile.density === 0) return;
    sources.push({
      x: i % WORLD_SIZE,
      y: Math.floor(i / WORLD_SIZE),
      amount: tile.density * perDensity,
    });
  });
  return sources;
}

/** Commerce and neighborhoods raise land value; pollution lowers it. Expects fresh pollution. */
export function updateLandValue(state: CityState): void {
  const commerce = spreadField(
    zoneSources(state, 'C', LAND_VALUE_PER_COMMERCE_DENSITY),
    LAND_VALUE_COMMERCE_RADIUS,
  );
  const homes = spreadField(
    zoneSources(state, 'R', LAND_VALUE_PER_HOME_DENSITY),
    LAND_VALUE_HOME_RADIUS,
  );
  state.landValue = state.tiles.map((_, i) =>
    clamp(
      LAND_VALUE_BASE +
        Math.min(LAND_VALUE_COMMERCE_CAP, commerce[i]) +
        Math.min(LAND_VALUE_HOME_CAP, homes[i]) -
        state.pollution[i] * LAND_VALUE_POLLUTION_WEIGHT,
    ),
  );
}
