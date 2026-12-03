import { describe, expect, it } from 'vitest';
import { createCity, tileIndex } from '../src/state';
import { updateRoadAccess } from '../src/systems/connectivity';
import { ENTRY, mainStreet, road, setTile, zone } from './helpers';

const x = ENTRY.x + 2;
const y = ENTRY.y - 1;

describe('updateRoadAccess', () => {
  it('grants access to zones next to a connected road', () => {
    const city = createCity();
    mainStreet(city);
    setTile(city, x, y, zone('R'));
    updateRoadAccess(city);
    expect(city.roadAccess[tileIndex(x, y)]).toBe(true);
  });

  it('ignores roads that do not lead to the entry', () => {
    const city = createCity();
    setTile(city, x, y, zone('R'));
    setTile(city, x + 1, y, road());
    updateRoadAccess(city);
    expect(city.roadAccess[tileIndex(x, y)]).toBe(false);
  });

  it('ignores diagonal roads', () => {
    const city = createCity();
    mainStreet(city);
    setTile(city, x, y - 1, zone('R'));
    setTile(city, x + 1, y, road());
    updateRoadAccess(city);
    expect(city.roadAccess[tileIndex(x, y - 1)]).toBe(false);
  });

  it('ignores broken roads', () => {
    const city = createCity();
    mainStreet(city, 8, 5);
    setTile(city, x, y, zone('R'));
    updateRoadAccess(city);
    expect(city.roadAccess[tileIndex(x, y)]).toBe(false);
  });

  it('never marks non-zone tiles', () => {
    const city = createCity();
    mainStreet(city);
    updateRoadAccess(city);
    expect(city.roadAccess[tileIndex(x, ENTRY.y)]).toBe(false);
  });
});
