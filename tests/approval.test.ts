import { describe, expect, it } from 'vitest';
import { createCity, tileIndex } from '../src/state';
import {
  pollutionExposure,
  targetApproval,
  unemploymentRate,
  updateApproval,
} from '../src/systems/approval';
import { computeStats } from '../src/systems/demand';
import { ORIGIN, road, setTile, zone } from './helpers';

describe('targetApproval', () => {
  it('drops with high taxes', () => {
    const city = createCity();
    const baseline = targetApproval(city);
    city.taxes = { R: 0.15, C: 0.15, I: 0.15 };
    expect(targetApproval(city)).toBeLessThan(baseline);
  });

  it('drops with poor infrastructure', () => {
    const good = createCity();
    const bad = createCity();
    setTile(good, ORIGIN, ORIGIN, road(100));
    setTile(bad, ORIGIN, ORIGIN, road(10));
    expect(targetApproval(bad)).toBeLessThan(targetApproval(good));
  });

  it('drops with unemployment', () => {
    const city = createCity();
    const baseline = targetApproval(city);
    setTile(city, ORIGIN, ORIGIN, zone('R', 3, 50));
    computeStats(city);
    expect(unemploymentRate(city)).toBe(1);
    expect(targetApproval(city)).toBeLessThan(baseline);
  });
});

describe('pollutionExposure', () => {
  it('weights pollution by where residents live', () => {
    const city = createCity();
    setTile(city, ORIGIN, ORIGIN, zone('R', 3));
    setTile(city, ORIGIN + 5, ORIGIN, zone('R', 1));
    city.pollution[tileIndex(ORIGIN, ORIGIN)] = 40;
    expect(pollutionExposure(city)).toBe(30);
  });

  it('lowers approval', () => {
    const city = createCity();
    setTile(city, ORIGIN, ORIGIN, zone('R', 1));
    const clean = targetApproval(city);
    city.pollution.fill(80);
    expect(targetApproval(city)).toBeLessThan(clean);
  });
});

describe('updateApproval', () => {
  it('moves gradually toward the target', () => {
    const city = createCity();
    city.taxes = { R: 0.2, C: 0.2, I: 0.2 };
    const before = city.approval;
    const target = targetApproval(city);
    updateApproval(city);
    expect(city.approval).toBeLessThan(before);
    expect(city.approval).toBeGreaterThan(target);
  });
});
