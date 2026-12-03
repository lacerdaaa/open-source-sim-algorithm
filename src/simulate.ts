import { createRng } from './rng';
import { cloneCity } from './state';
import { abandonZones } from './systems/abandonment';
import { updateApproval } from './systems/approval';
import { collapseRuinedBuildings } from './systems/collapse';
import { updateRoadAccess } from './systems/connectivity';
import { computeStats, updateDemand } from './systems/demand';
import { decayInfrastructure } from './systems/decay';
import { checkDefeat } from './systems/defeat';
import { settleBudget } from './systems/economy';
import { checkGoals } from './systems/goals';
import { updateLandValue } from './systems/landValue';
import { growZones } from './systems/growth';
import { maintainInfrastructure } from './systems/maintenance';
import { updatePollution } from './systems/pollution';
import type { CityState, SimEvent } from './types';

export interface MonthResult {
  state: CityState;
  events: SimEvent[];
}

/** Runs one month without mutating the input state. */
export function simulateMonth(input: CityState): MonthResult {
  const state = cloneCity(input);
  if (state.gameOver) return { state, events: [] };

  const rng = createRng(state.rngState);
  state.month += 1;

  updateRoadAccess(state);
  updatePollution(state);
  updateLandValue(state);
  updateDemand(state);
  growZones(state, rng);
  abandonZones(state, rng);
  decayInfrastructure(state);
  maintainInfrastructure(state);
  const collapses = collapseRuinedBuildings(state);
  computeStats(state);
  settleBudget(state);
  updateApproval(state);
  const goals = checkGoals(state);
  const defeat = checkDefeat(state);

  state.rngState = rng.state;
  return { state, events: [...collapses, ...goals, ...defeat] };
}
