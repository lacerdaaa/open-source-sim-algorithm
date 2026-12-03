import { describe, expect, it } from 'vitest';
import { LOAN_INTEREST, TAX_BASE_PER_RESIDENT, UPKEEP } from '../src/config';
import { createCity } from '../src/state';
import { computeStats } from '../src/systems/demand';
import {
  administrationCost,
  monthlyExpenses,
  monthlyIncome,
  settleBudget,
} from '../src/systems/economy';
import { ORIGIN, road, setTile, zone } from './helpers';

describe('monthlyIncome', () => {
  it('taxes residents by the residential rate', () => {
    const city = createCity();
    setTile(city, ORIGIN, ORIGIN, zone('R', 1));
    computeStats(city);
    city.taxes.R = 0.1;
    city.landValue.fill(50);
    expect(monthlyIncome(city)).toBeCloseTo(10 * TAX_BASE_PER_RESIDENT * 0.1);
  });

  it('collects more from residents on valuable land', () => {
    const cheap = createCity();
    const rich = createCity();
    for (const city of [cheap, rich]) {
      setTile(city, ORIGIN, ORIGIN, zone('R', 1));
      computeStats(city);
    }
    cheap.landValue.fill(10);
    rich.landValue.fill(90);
    expect(monthlyIncome(rich)).toBeGreaterThan(monthlyIncome(cheap));
  });
});

describe('monthlyExpenses', () => {
  it('scales upkeep with funding and adds interest', () => {
    const city = createCity();
    setTile(city, ORIGIN, ORIGIN, road());
    setTile(city, ORIGIN + 1, ORIGIN, zone('R', 1));
    city.budget = { roads: 0.5, buildings: 1 };
    city.debt = 1000;
    expect(monthlyExpenses(city)).toBeCloseTo(
      UPKEEP.road * 0.5 + UPKEEP.building + 1000 * LOAN_INTEREST,
    );
  });
});

describe('administrationCost', () => {
  it('costs more per resident as the city grows', () => {
    const city = createCity();
    city.stats.population = 100;
    const small = administrationCost(city) / 100;
    city.stats.population = 4000;
    expect(administrationCost(city) / 4000).toBeGreaterThan(small);
  });
});

describe('highway entry upkeep', () => {
  it('is paid by the state, not the city', () => {
    const city = createCity();
    setTile(city, city.entry.x, city.entry.y, road());
    expect(monthlyExpenses(city)).toBe(0);
  });
});

describe('settleBudget', () => {
  it('turns a shortfall into debt', () => {
    const city = createCity();
    city.cash = 0;
    setTile(city, ORIGIN, ORIGIN, road());
    settleBudget(city);
    expect(city.cash).toBe(0);
    expect(city.debt).toBeCloseTo(UPKEEP.road);
  });

  it('uses part of the surplus to repay debt', () => {
    const city = createCity();
    city.cash = 0;
    city.debt = 1000;
    for (let i = 0; i < 8; i++) setTile(city, ORIGIN + i, ORIGIN, zone('R', 3));
    computeStats(city);
    settleBudget(city);
    expect(city.debt).toBeLessThan(1000);
    expect(city.cash).toBeGreaterThan(0);
  });

  it('records income and expenses', () => {
    const city = createCity();
    setTile(city, ORIGIN, ORIGIN, zone('R', 1));
    computeStats(city);
    settleBudget(city);
    expect(city.stats.income).toBeGreaterThan(0);
    expect(city.stats.expenses).toBeGreaterThan(0);
  });
});
