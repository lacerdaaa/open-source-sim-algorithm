import { simulateMonth } from './simulate';
import type { CityState, SimEvent } from './types';

export interface AdvanceResult {
  state: CityState;
  events: SimEvent[];
  monthsSimulated: number;
}

/** Events that should stop a multi-month advance so the player can react. */
export const isInterrupting = (event: SimEvent): boolean =>
  event.type === 'gameOver' ||
  event.type === 'warning' ||
  event.type === 'collapse' ||
  event.type === 'goalReached';

/** Simulates up to `months` months, stopping early on interrupting events. */
export function advance(input: CityState, months: number): AdvanceResult {
  let state = input;
  let monthsSimulated = 0;
  const events: SimEvent[] = [];

  while (monthsSimulated < months && !state.gameOver) {
    const result = simulateMonth(state);
    state = result.state;
    monthsSimulated++;
    events.push(...result.events);
    if (result.events.some(isInterrupting)) break;
  }
  return { state, events, monthsSimulated };
}
