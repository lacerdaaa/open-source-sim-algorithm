import {
  BASE_DEMAND,
  COMMERCE_JOBS_PER_RESIDENT,
  JOB_BALANCE_WEIGHT,
  JOBS_PER_DENSITY,
  NEUTRAL_TAX,
  RESIDENTS_PER_DENSITY,
  TAX_SENSITIVITY,
  WORKFORCE_RATE,
} from '../config';
import type { CityState, Demand } from '../types';

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function computeStats(state: CityState): void {
  let population = 0;
  let jobsC = 0;
  let jobsI = 0;
  for (const tile of state.tiles) {
    if (tile.kind !== 'zone') continue;
    if (tile.zone === 'R') population += tile.density * RESIDENTS_PER_DENSITY;
    if (tile.zone === 'C') jobsC += tile.density * JOBS_PER_DENSITY.C;
    if (tile.zone === 'I') jobsI += tile.density * JOBS_PER_DENSITY.I;
  }
  state.stats.population = population;
  state.stats.jobsC = jobsC;
  state.stats.jobsI = jobsI;
}

export const taxPenalty = (rate: number): number => (rate - NEUTRAL_TAX) * TAX_SENSITIVITY;

/**
 * RCI demand. Residents follow jobs, commerce follows residents and
 * industry absorbs the unemployed workforce.
 */
export function computeDemand(state: CityState): Demand {
  const { population, jobsC, jobsI } = state.stats;
  const workers = population * WORKFORCE_RATE;
  const jobs = jobsC + jobsI;
  const jobBalance = clamp((jobs - workers) / Math.max(workers, 20), -1, 1);
  const commerceNeed = population * COMMERCE_JOBS_PER_RESIDENT;
  const commerceBalance = clamp((commerceNeed - jobsC) / Math.max(commerceNeed, 5), -1, 1);

  const demand: Demand = {
    R: BASE_DEMAND.R + jobBalance * JOB_BALANCE_WEIGHT - taxPenalty(state.taxes.R),
    C: BASE_DEMAND.C + commerceBalance - taxPenalty(state.taxes.C),
    I: BASE_DEMAND.I - jobBalance * JOB_BALANCE_WEIGHT - taxPenalty(state.taxes.I),
  };
  return { R: clamp(demand.R, -1, 1), C: clamp(demand.C, -1, 1), I: clamp(demand.I, -1, 1) };
}

export function updateDemand(state: CityState): void {
  computeStats(state);
  state.demand = computeDemand(state);
}
