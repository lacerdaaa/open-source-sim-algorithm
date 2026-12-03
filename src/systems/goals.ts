import type { CityState, SimEvent } from '../types';

export interface Goal {
  id: string;
  population: number;
  chunkPermits: number;
}

/** Population milestones. Each one unlocks permits to buy neighboring land. */
export const GOALS: readonly Goal[] = [
  { id: 'hamlet', population: 50, chunkPermits: 1 },
  { id: 'village', population: 200, chunkPermits: 1 },
  { id: 'town', population: 600, chunkPermits: 2 },
  { id: 'city', population: 1500, chunkPermits: 2 },
  { id: 'metropolis', population: 4000, chunkPermits: 3 },
];

export function checkGoals(state: CityState): SimEvent[] {
  const events: SimEvent[] = [];
  for (const goal of GOALS) {
    if (state.goalsReached.includes(goal.id)) continue;
    if (state.stats.population < goal.population) continue;
    state.goalsReached.push(goal.id);
    state.chunkPermits += goal.chunkPermits;
    events.push({ type: 'goalReached', goalId: goal.id, month: state.month });
  }
  return events;
}
