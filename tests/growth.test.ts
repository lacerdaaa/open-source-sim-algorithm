import { describe, expect, it } from 'vitest';
import { MAX_DENSITY } from '../src/config';
import { createCity } from '../src/state';
import { updateRoadAccess } from '../src/systems/connectivity';
import { growZones } from '../src/systems/growth';
import { fixedRng, ORIGIN, road, setTile, tileAt, zone } from './helpers';

function cityWithZone(density = 0, condition = 100, withRoad = true) {
  const city = createCity();
  setTile(city, ORIGIN, ORIGIN, zone('R', density, condition));
  if (withRoad) setTile(city, ORIGIN + 1, ORIGIN, road());
  updateRoadAccess(city);
  city.demand = { R: 1, C: 0, I: 0 };
  return city;
}

const densityAt = (city: ReturnType<typeof createCity>) => {
  const tile = tileAt(city, ORIGIN, ORIGIN);
  return tile.kind === 'zone' ? tile.density : -1;
};

describe('growZones', () => {
  it('grows a connected zone with positive demand', () => {
    const city = cityWithZone();
    growZones(city, fixedRng(0));
    expect(densityAt(city)).toBe(1);
  });

  it('does not grow without road access', () => {
    const city = cityWithZone(0, 100, false);
    growZones(city, fixedRng(0));
    expect(densityAt(city)).toBe(0);
  });

  it('does not grow below the growth threshold', () => {
    const city = cityWithZone();
    city.demand.R = 0.05;
    growZones(city, fixedRng(0));
    expect(densityAt(city)).toBe(0);
  });

  it('does not grow buildings in poor condition', () => {
    const city = cityWithZone(1, 10);
    growZones(city, fixedRng(0));
    expect(densityAt(city)).toBe(1);
  });

  it('caps density', () => {
    const city = cityWithZone(MAX_DENSITY);
    growZones(city, fixedRng(0));
    expect(densityAt(city)).toBe(MAX_DENSITY);
  });

  it('depends on chance', () => {
    const city = cityWithZone();
    growZones(city, fixedRng(0.99));
    expect(densityAt(city)).toBe(0);
  });
});
