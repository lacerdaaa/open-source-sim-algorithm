import { describe, expect, it } from 'vitest';
import { RECOVERY } from '../src/config';
import { createCity } from '../src/state';
import { decayInfrastructure } from '../src/systems/decay';
import { maintainInfrastructure } from '../src/systems/maintenance';
import { ORIGIN, road, setTile, tileAt, zone } from './helpers';

const conditionAt = (city: ReturnType<typeof createCity>, x: number) => {
  const tile = tileAt(city, x, ORIGIN);
  return tile.kind === 'empty' ? -1 : tile.condition;
};

describe('maintainInfrastructure', () => {
  it('recovers condition proportionally to funding', () => {
    const city = createCity();
    setTile(city, ORIGIN, ORIGIN, road(50));
    city.budget.roads = 0.5;
    maintainInfrastructure(city);
    expect(conditionAt(city, ORIGIN)).toBe(50 + RECOVERY.road * 0.5);
  });

  it('caps condition at 100', () => {
    const city = createCity();
    setTile(city, ORIGIN, ORIGIN, zone('C', 1, 99));
    maintainInfrastructure(city);
    expect(conditionAt(city, ORIGIN)).toBe(100);
  });

  it('lets infrastructure degrade over time without funding', () => {
    const city = createCity();
    setTile(city, ORIGIN, ORIGIN, road());
    city.budget.roads = 0;
    for (let i = 0; i < 12; i++) {
      decayInfrastructure(city);
      maintainInfrastructure(city);
    }
    expect(conditionAt(city, ORIGIN)).toBeLessThan(100);
  });

  it('keeps infrastructure stable with full funding', () => {
    const city = createCity();
    setTile(city, ORIGIN, ORIGIN, road());
    for (let i = 0; i < 12; i++) {
      decayInfrastructure(city);
      maintainInfrastructure(city);
    }
    expect(conditionAt(city, ORIGIN)).toBe(100);
  });
});
