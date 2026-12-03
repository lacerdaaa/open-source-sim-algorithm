import { describe, expect, it } from 'vitest';
import { LAND_VALUE_BASE } from '../src/config';
import { createCity } from '../src/state';
import { updateLandValue } from '../src/systems/landValue';

describe('updateLandValue', () => {
  it('uses the base value on untouched land', () => {
    const city = createCity();
    updateLandValue(city);
    expect(city.landValue.every((v) => v === LAND_VALUE_BASE)).toBe(true);
  });
});
