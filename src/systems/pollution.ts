import { POLLUTION_PER_INDUSTRY_DENSITY, POLLUTION_RADIUS, WORLD_SIZE } from '../config';
import { type FieldSource, spreadField } from '../fields';
import type { CityState } from '../types';

/** Occupied industry pollutes its surroundings. */
export function updatePollution(state: CityState): void {
  const sources: FieldSource[] = [];
  state.tiles.forEach((tile, i) => {
    if (tile.kind !== 'zone' || tile.zone !== 'I' || tile.density === 0) return;
    sources.push({
      x: i % WORLD_SIZE,
      y: Math.floor(i / WORLD_SIZE),
      amount: tile.density * POLLUTION_PER_INDUSTRY_DENSITY,
    });
  });
  state.pollution = spreadField(sources, POLLUTION_RADIUS).map((v) => Math.min(100, v));
}
