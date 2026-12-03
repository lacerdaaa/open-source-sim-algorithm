import { describe, expect, it } from 'vitest';
import { MAX_DENSITY } from '../src/config';
import { createCity } from '../src/state';
import { updateRoadAccess } from '../src/systems/connectivity';
import { growZones } from '../src/systems/growth';
import { ENTRY, fixedRng, mainStreet, setTile, tileAt, zone } from './helpers';

const X = ENTRY.x + 1;
const Y = ENTRY.y - 1;

function cityWithZone(density = 0, condition = 100, withRoad = true) {
  const city = createCity();
  setTile(city, X, Y, zone('R', density, condition));
  if (withRoad) mainStreet(city);
  updateRoadAccess(city);
  city.landValue.fill(80);
  city.demand = { R: 1, C: 0, I: 0 };
  return city;
}

const densityAt = (city: ReturnType<typeof createCity>) => {
  const tile = tileAt(city, X, Y);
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

  it('grows faster on desirable land', () => {
    const rich = cityWithZone();
    const poor = cityWithZone();
    poor.landValue.fill(40);
    growZones(rich, fixedRng(0.15));
    growZones(poor, fixedRng(0.15));
    expect(densityAt(rich)).toBe(1);
    expect(densityAt(poor)).toBe(0);
  });

  it('does not grow on undesirable land', () => {
    const city = cityWithZone();
    city.pollution.fill(100);
    city.landValue.fill(20);
    growZones(city, fixedRng(0));
    expect(densityAt(city)).toBe(0);
  });

  it('stops at the density allowed by land value', () => {
    const city = cityWithZone(1);
    city.landValue.fill(30);
    growZones(city, fixedRng(0));
    expect(densityAt(city)).toBe(1);
  });

  it('depends on chance', () => {
    const city = cityWithZone();
    growZones(city, fixedRng(0.99));
    expect(densityAt(city)).toBe(0);
  });
});
