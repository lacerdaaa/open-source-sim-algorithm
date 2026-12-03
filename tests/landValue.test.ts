import { describe, expect, it } from 'vitest';
import { LAND_VALUE_BASE, LAND_VALUE_COMMERCE_CAP } from '../src/config';
import { createCity, tileIndex } from '../src/state';
import { updateLandValue } from '../src/systems/landValue';
import { updatePollution } from '../src/systems/pollution';
import { ORIGIN, setTile, zone } from './helpers';

const at = (city: ReturnType<typeof createCity>, x: number, y: number) =>
  city.landValue[tileIndex(x, y)];

describe('updateLandValue', () => {
  it('uses the base value on untouched land', () => {
    const city = createCity();
    updateLandValue(city);
    expect(city.landValue.every((v) => v === LAND_VALUE_BASE)).toBe(true);
  });

  it('rises near commerce', () => {
    const city = createCity();
    setTile(city, ORIGIN, ORIGIN, zone('C', 1));
    updateLandValue(city);
    expect(at(city, ORIGIN + 1, ORIGIN)).toBeGreaterThan(LAND_VALUE_BASE);
  });

  it('caps the commerce bonus', () => {
    const city = createCity();
    for (let i = 0; i < 8; i++) setTile(city, ORIGIN + i, ORIGIN, zone('C', 3));
    updateLandValue(city);
    expect(at(city, ORIGIN + 3, ORIGIN + 1)).toBe(LAND_VALUE_BASE + LAND_VALUE_COMMERCE_CAP);
  });

  it('rises slightly in established neighborhoods', () => {
    const city = createCity();
    setTile(city, ORIGIN, ORIGIN, zone('R', 2));
    updateLandValue(city);
    expect(at(city, ORIGIN + 1, ORIGIN)).toBeGreaterThan(LAND_VALUE_BASE);
  });

  it('drops near polluting industry', () => {
    const city = createCity();
    setTile(city, ORIGIN, ORIGIN, zone('I', 3));
    updatePollution(city);
    updateLandValue(city);
    expect(at(city, ORIGIN + 1, ORIGIN)).toBeLessThan(LAND_VALUE_BASE);
  });

  it('never goes below zero', () => {
    const city = createCity();
    city.pollution.fill(100);
    updateLandValue(city);
    expect(Math.min(...city.landValue)).toBe(0);
  });
});
