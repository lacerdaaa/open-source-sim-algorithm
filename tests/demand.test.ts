import { describe, expect, it } from 'vitest';
import { createCity } from '../src/state';
import { computeDemand, computeStats, updateDemand } from '../src/systems/demand';
import { ORIGIN, setTile, zone } from './helpers';

describe('computeStats', () => {
  it('counts residents and jobs by density', () => {
    const city = createCity();
    setTile(city, ORIGIN, ORIGIN, zone('R', 2));
    setTile(city, ORIGIN + 1, ORIGIN, zone('C', 1));
    setTile(city, ORIGIN + 2, ORIGIN, zone('I', 3));
    computeStats(city);
    expect(city.stats.population).toBe(20);
    expect(city.stats.jobsC).toBe(6);
    expect(city.stats.jobsI).toBe(30);
  });
});

describe('computeDemand', () => {
  it('wants residents and industry but no commerce in an empty city', () => {
    const city = createCity();
    updateDemand(city);
    expect(city.demand.R).toBeGreaterThan(0);
    expect(city.demand.I).toBeGreaterThan(0);
    expect(city.demand.C).toBe(0);
  });

  it('raises industry and commerce demand when residents lack jobs', () => {
    const city = createCity();
    for (let i = 0; i < 5; i++) setTile(city, ORIGIN + i, ORIGIN, zone('R', 3));
    updateDemand(city);
    const empty = computeDemand(createCity());
    expect(city.demand.I).toBeGreaterThan(empty.I);
    expect(city.demand.C).toBeGreaterThan(0);
    expect(city.demand.R).toBeLessThan(empty.R);
  });

  it('lowers demand when taxes are high', () => {
    const low = createCity();
    const high = createCity();
    high.taxes.R = 0.15;
    expect(computeDemand(high).R).toBeLessThan(computeDemand(low).R);
  });

  it('keeps demand within [-1, 1]', () => {
    const city = createCity();
    city.taxes = { R: 0.2, C: 0.2, I: 0.2 };
    for (let i = 0; i < 8; i++) setTile(city, ORIGIN + i, ORIGIN, zone('I', 3));
    updateDemand(city);
    for (const v of Object.values(city.demand)) {
      expect(v).toBeGreaterThanOrEqual(-1);
      expect(v).toBeLessThanOrEqual(1);
    }
  });
});
