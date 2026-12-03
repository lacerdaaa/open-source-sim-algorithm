import { COST, createCity } from '@city-sim/engine';
import { describe, expect, it } from 'vitest';
import { applyTool, tilesForDrag } from '../src/game/tools';

describe('tilesForDrag', () => {
  it('uses an L path for roads and a rectangle for zones', () => {
    const a = { x: 0, y: 0 };
    const b = { x: 2, y: 2 };
    expect(tilesForDrag('road', a, b)).toHaveLength(5);
    expect(tilesForDrag('R', a, b)).toHaveLength(9);
    expect(tilesForDrag('land', a, b)).toEqual([b]);
  });
});

describe('applyTool', () => {
  it('builds a road segment from the entry and charges for each tile', () => {
    const city = createCity();
    const { x, y } = city.entry;
    const out = applyTool(city, 'road', tilesForDrag('road', { x, y }, { x: x + 3, y }));
    expect(out.applied).toBe(3);
    expect(out.city.cash).toBe(city.cash - 3 * COST.road);
    expect(out.failure).toBeUndefined();
  });

  it('reports the first meaningful failure', () => {
    const out = applyTool(createCity(), 'road', [{ x: 0, y: 0 }]);
    expect(out.applied).toBe(0);
    expect(out.failure).toBe('not-owned');
  });
});
