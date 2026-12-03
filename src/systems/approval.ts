import {
  APPROVAL_NEUTRAL_CONDITION,
  APPROVAL_PER_CONDITION_POINT,
  APPROVAL_PER_TAX_POINT,
  APPROVAL_POLLUTION_WEIGHT,
  APPROVAL_SMOOTHING,
  APPROVAL_UNEMPLOYMENT_WEIGHT,
  BASE_APPROVAL,
  NEUTRAL_TAX,
  WORKFORCE_RATE,
} from '../config';
import type { CityState } from '../types';

function averageCondition(state: CityState): number | null {
  let total = 0;
  let count = 0;
  for (const tile of state.tiles) {
    if (tile.kind === 'road' || (tile.kind === 'zone' && tile.density > 0)) {
      total += tile.condition;
      count++;
    }
  }
  return count === 0 ? null : total / count;
}

/** Average pollution breathed by residents, weighted by density. */
export function pollutionExposure(state: CityState): number {
  let total = 0;
  let weight = 0;
  state.tiles.forEach((tile, i) => {
    if (tile.kind !== 'zone' || tile.zone !== 'R' || tile.density === 0) return;
    total += state.pollution[i] * tile.density;
    weight += tile.density;
  });
  return weight === 0 ? 0 : total / weight;
}

export function unemploymentRate(state: CityState): number {
  const workers = state.stats.population * WORKFORCE_RATE;
  if (workers === 0) return 0;
  const jobs = state.stats.jobsC + state.stats.jobsI;
  return Math.max(0, workers - jobs) / workers;
}

/** Where approval is heading, driven by taxes, infrastructure, jobs and pollution. */
export function targetApproval(state: CityState): number {
  const { R, C, I } = state.taxes;
  const averageTaxPoints = ((R + C + I) / 3 - NEUTRAL_TAX) * 100;
  const condition = averageCondition(state);

  const target =
    BASE_APPROVAL -
    averageTaxPoints * APPROVAL_PER_TAX_POINT +
    (condition === null ? 0 : (condition - APPROVAL_NEUTRAL_CONDITION) * APPROVAL_PER_CONDITION_POINT) -
    unemploymentRate(state) * APPROVAL_UNEMPLOYMENT_WEIGHT -
    pollutionExposure(state) * APPROVAL_POLLUTION_WEIGHT;

  return Math.min(100, Math.max(0, target));
}

/** Approval moves gradually toward its target instead of jumping. */
export function updateApproval(state: CityState): void {
  state.approval += (targetApproval(state) - state.approval) * APPROVAL_SMOOTHING;
}
