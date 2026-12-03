import { chunkCost } from '../actions/land';
import { simulateMonth } from '../simulate';
import type { CityState, SimEvent } from '../types';

export interface MonthMetrics {
  month: number;
  population: number;
  jobs: number;
  cash: number;
  debt: number;
  net: number;
  approval: number;
  averageLandValue: number;
  /** "Runs to afford" for land: months of current net income to buy the next chunk. */
  monthsToNextChunk: number;
  events: SimEvent[];
  gameOver: boolean;
}

function averageZoneLandValue(state: CityState): number {
  let total = 0;
  let count = 0;
  state.tiles.forEach((tile, i) => {
    if (tile.kind !== 'zone') return;
    total += state.landValue[i];
    count++;
  });
  return count === 0 ? 0 : total / count;
}

export function measure(state: CityState, events: SimEvent[] = []): MonthMetrics {
  const net = state.stats.income - state.stats.expenses;
  return {
    month: state.month,
    population: state.stats.population,
    jobs: state.stats.jobsC + state.stats.jobsI,
    cash: state.cash,
    debt: state.debt,
    net,
    approval: state.approval,
    averageLandValue: averageZoneLandValue(state),
    monthsToNextChunk: net > 0 ? chunkCost(state) / net : Infinity,
    events,
    gameOver: state.gameOver,
  };
}

/** Plays a city month by month, ignoring interruptions, and records metrics. */
export function runTimeline(city: CityState, months: number): MonthMetrics[] {
  const timeline: MonthMetrics[] = [];
  let state = city;
  for (let m = 0; m < months && !state.gameOver; m++) {
    const result = simulateMonth(state);
    state = result.state;
    timeline.push(measure(state, result.events));
  }
  return timeline;
}
