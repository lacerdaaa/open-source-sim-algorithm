import { describe, expect, it } from 'vitest';
import { createCity, tileIndex } from '../src/state';
import { reachableRoads } from '../src/systems/connectivity';
import { ENTRY, mainStreet, road, setTile } from './helpers';

describe('reachableRoads', () => {
  it('reaches every road connected to the entry', () => {
    const city = createCity();
    mainStreet(city, 4);
    setTile(city, ENTRY.x + 3, ENTRY.y + 1, road());
    const reached = reachableRoads(city);
    expect(reached[tileIndex(ENTRY.x + 3, ENTRY.y)]).toBe(true);
    expect(reached[tileIndex(ENTRY.x + 3, ENTRY.y + 1)]).toBe(true);
  });

  it('skips disconnected roads', () => {
    const city = createCity();
    setTile(city, ENTRY.x + 3, ENTRY.y, road());
    expect(reachableRoads(city)[tileIndex(ENTRY.x + 3, ENTRY.y)]).toBe(false);
  });

  it('stops at broken roads', () => {
    const city = createCity();
    mainStreet(city, 4);
    setTile(city, ENTRY.x + 1, ENTRY.y, road(5));
    expect(reachableRoads(city)[tileIndex(ENTRY.x + 3, ENTRY.y)]).toBe(false);
  });
});
