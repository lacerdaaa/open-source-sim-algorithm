import { describe, expect, it } from 'vitest';
import { POLLUTION_PER_INDUSTRY_DENSITY } from '../src/config';
import { createCity, tileIndex } from '../src/state';
import { updatePollution } from '../src/systems/pollution';
import { ORIGIN, setTile, zone } from './helpers';

describe('updatePollution', () => {
  it('starts clean', () => {
    const city = createCity();
    updatePollution(city);
    expect(city.pollution.every((v) => v === 0)).toBe(true);
  });

  it('spreads pollution from occupied industry', () => {
    const city = createCity();
    setTile(city, ORIGIN, ORIGIN, zone('I', 2));
    updatePollution(city);
    expect(city.pollution[tileIndex(ORIGIN, ORIGIN)]).toBe(2 * POLLUTION_PER_INDUSTRY_DENSITY);
    expect(city.pollution[tileIndex(ORIGIN + 1, ORIGIN)]).toBeGreaterThan(0);
  });

  it('ignores empty industrial zones and other sectors', () => {
    const city = createCity();
    setTile(city, ORIGIN, ORIGIN, zone('I', 0));
    setTile(city, ORIGIN + 1, ORIGIN, zone('C', 3));
    updatePollution(city);
    expect(city.pollution.every((v) => v === 0)).toBe(true);
  });

  it('caps pollution at 100', () => {
    const city = createCity();
    for (let i = 0; i < 8; i++) setTile(city, ORIGIN + i, ORIGIN, zone('I', 3));
    updatePollution(city);
    expect(Math.max(...city.pollution)).toBe(100);
  });
});
