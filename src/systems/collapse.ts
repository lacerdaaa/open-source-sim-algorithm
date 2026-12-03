import { WORLD_SIZE } from '../config';
import type { CityState, SimEvent } from '../types';

/** Buildings that reach zero condition collapse back to an empty zone. */
export function collapseRuinedBuildings(state: CityState): SimEvent[] {
  const events: SimEvent[] = [];
  state.tiles.forEach((tile, i) => {
    if (tile.kind !== 'zone' || tile.density === 0 || tile.condition > 0) return;
    tile.density = 0;
    tile.condition = 100;
    events.push({
      type: 'collapse',
      x: i % WORLD_SIZE,
      y: Math.floor(i / WORLD_SIZE),
      month: state.month,
    });
  });
  return events;
}
