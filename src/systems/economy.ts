import {
  ADMIN_COST_PER_RESIDENT,
  ADMIN_COST_SCALE,
  DEBT_LIMIT_BASE,
  DEBT_LIMIT_PER_RESIDENT,
  LOAN_INTEREST,
  RESIDENTIAL_TAX_LAND_VALUE_FLOOR,
  RESIDENTS_PER_DENSITY,
  SURPLUS_REPAYMENT_SHARE,
  TAX_BASE_PER_JOB,
  TAX_BASE_PER_RESIDENT,
  UPKEEP,
} from '../config';
import { isEntryIndex } from '../state';
import type { CityState } from '../types';

/** Residents on valuable land earn (and pay) more. */
function residentialTaxBase(state: CityState): number {
  let base = 0;
  state.tiles.forEach((tile, i) => {
    if (tile.kind !== 'zone' || tile.zone !== 'R' || tile.density === 0) return;
    const wealth = RESIDENTIAL_TAX_LAND_VALUE_FLOOR + state.landValue[i] / 100;
    base += tile.density * RESIDENTS_PER_DENSITY * TAX_BASE_PER_RESIDENT * wealth;
  });
  return base;
}

export function monthlyIncome(state: CityState): number {
  const { jobsC, jobsI } = state.stats;
  return (
    residentialTaxBase(state) * state.taxes.R +
    jobsC * TAX_BASE_PER_JOB * state.taxes.C +
    jobsI * TAX_BASE_PER_JOB * state.taxes.I
  );
}

/** Sink that scales superlinearly: each resident costs more in a bigger city. */
export function administrationCost(state: CityState): number {
  const { population } = state.stats;
  return population * ADMIN_COST_PER_RESIDENT * (1 + population / ADMIN_COST_SCALE);
}

export function monthlyExpenses(state: CityState): number {
  let roads = 0;
  let buildings = 0;
  state.tiles.forEach((tile, i) => {
    if (tile.kind === 'road' && !isEntryIndex(state, i)) roads++;
    if (tile.kind === 'zone' && tile.density > 0) buildings++;
  });
  return (
    roads * UPKEEP.road * state.budget.roads +
    buildings * UPKEEP.building * state.budget.buildings +
    administrationCost(state) +
    state.debt * LOAN_INTEREST
  );
}

export const debtLimit = (state: CityState): number =>
  DEBT_LIMIT_BASE + state.stats.population * DEBT_LIMIT_PER_RESIDENT;

/**
 * Applies the month's balance. Shortfalls become debt automatically;
 * part of any surplus is used to repay it.
 */
export function settleBudget(state: CityState): void {
  const income = monthlyIncome(state);
  const expenses = monthlyExpenses(state);
  const balance = income - expenses;
  state.stats.income = income;
  state.stats.expenses = expenses;
  state.cash += balance;

  if (state.cash < 0) {
    state.debt += -state.cash;
    state.cash = 0;
    return;
  }
  if (state.debt > 0 && balance > 0) {
    const payment = Math.min(state.debt, state.cash, balance * SURPLUS_REPAYMENT_SHARE);
    state.debt -= payment;
    state.cash -= payment;
  }
}
