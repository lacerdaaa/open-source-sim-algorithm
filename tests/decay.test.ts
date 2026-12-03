import { describe, expect, it } from 'vitest';
import { DECAY } from '../src/config';
import { createCity } from '../src/state';
import { decayInfrastructure } from '../src/systems/decay';
import { ORIGIN, road, setTile, tileAt, zone } from './helpers';

const conditionAt = (city: ReturnType<typeof createCity>, x: number) => {
  const tile = tileAt(city, x, ORIGIN);
  return tile.kind === 'empty' ? -1 : tile.condition;
};

describe('decayInfrastructure', () => {
  it('decays roads and occupied buildings', () => {
    const city = createCity();
    setTile(city, ORIGIN, ORIGIN, road());
    setTile(city, ORIGIN + 1, ORIGIN, zone('R', 1));
    decayInfrastructure(city);
    expect(conditionAt(city, ORIGIN)).toBe(100 - DECAY.road);
    expect(conditionAt(city, ORIGIN + 1)).toBe(100 - DECAY.building);
  });

  it('does not decay empty zones', () => {
    const city = createCity();
    setTile(city, ORIGIN, ORIGIN, zone('R', 0));
    decayInfrastructure(city);
    expect(conditionAt(city, ORIGIN)).toBe(100);
  });

  it('keeps the highway entry intact', () => {
    const city = createCity();
    setTile(city, city.entry.x, city.entry.y, road());
    decayInfrastructure(city);
    expect(tileAt(city, city.entry.x, city.entry.y)).toMatchObject({ condition: 100 });
  });

  it('never goes below zero', () => {
    const city = createCity();
    setTile(city, ORIGIN, ORIGIN, road(1));
    decayInfrastructure(city);
    expect(conditionAt(city, ORIGIN)).toBe(0);
  });
});
