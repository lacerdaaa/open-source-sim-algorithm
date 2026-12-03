import { describe, expect, it } from 'vitest';
import { createCity, tileIndex } from '../src/state';
import { updateRoadAccess } from '../src/systems/connectivity';
import { ORIGIN, road, setTile, zone } from './helpers';

const x = ORIGIN + 2;
const y = ORIGIN + 2;

describe('updateRoadAccess', () => {
  it('grants access to zones next to a road', () => {
    const city = createCity();
    setTile(city, x, y, zone('R'));
    setTile(city, x + 1, y, road());
    updateRoadAccess(city);
    expect(city.roadAccess[tileIndex(x, y)]).toBe(true);
  });

  it('ignores diagonal roads', () => {
    const city = createCity();
    setTile(city, x, y, zone('R'));
    setTile(city, x + 1, y + 1, road());
    updateRoadAccess(city);
    expect(city.roadAccess[tileIndex(x, y)]).toBe(false);
  });

  it('ignores broken roads', () => {
    const city = createCity();
    setTile(city, x, y, zone('R'));
    setTile(city, x + 1, y, road(5));
    updateRoadAccess(city);
    expect(city.roadAccess[tileIndex(x, y)]).toBe(false);
  });

  it('never marks non-zone tiles', () => {
    const city = createCity();
    setTile(city, x, y, road());
    setTile(city, x + 1, y, road());
    updateRoadAccess(city);
    expect(city.roadAccess[tileIndex(x, y)]).toBe(false);
  });
});
