import { describe, expect, it } from 'vitest';
import { createCity } from '../src/state';
import { desirability } from '../src/systems/desirability';

function cityWith(landValue: number, pollution = 0) {
  const city = createCity();
  city.landValue.fill(landValue);
  city.pollution.fill(pollution);
  return city;
}

describe('residential desirability', () => {
  it('follows land value', () => {
    expect(desirability(cityWith(80), 0, 'R')).toBeGreaterThan(desirability(cityWith(30), 0, 'R'));
  });

  it('is hurt by pollution beyond its land value effect', () => {
    expect(desirability(cityWith(50, 60), 0, 'R')).toBeLessThan(desirability(cityWith(50), 0, 'R'));
  });
});

describe('commercial desirability', () => {
  it('has a floor and grows with land value', () => {
    expect(desirability(cityWith(0), 0, 'C')).toBeGreaterThan(0);
    expect(desirability(cityWith(90), 0, 'C')).toBeGreaterThan(desirability(cityWith(20), 0, 'C'));
  });
});

describe('industrial desirability', () => {
  it('prefers cheap land and ignores pollution', () => {
    expect(desirability(cityWith(10), 0, 'I')).toBeGreaterThan(desirability(cityWith(90), 0, 'I'));
    expect(desirability(cityWith(30, 100), 0, 'I')).toBe(desirability(cityWith(30), 0, 'I'));
  });
});
