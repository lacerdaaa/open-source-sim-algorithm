import { DEFEAT_MONTHS, LOW_APPROVAL, WARNING_MONTHS } from '../config';
import type { CityState, DefeatReason, SimEvent } from '../types';
import { debtLimit } from './economy';

function track(
  state: CityState,
  reason: DefeatReason,
  failing: boolean,
  counter: 'monthsOverDebtLimit' | 'monthsLowApproval',
): SimEvent[] {
  state[counter] = failing ? state[counter] + 1 : 0;
  if (state[counter] >= DEFEAT_MONTHS) {
    state.gameOver = true;
    return [{ type: 'gameOver', reason, month: state.month }];
  }
  if (state[counter] === WARNING_MONTHS) {
    return [{ type: 'warning', reason, month: state.month }];
  }
  return [];
}

/** Impeachment after too many consecutive months of excess debt or low approval. */
export function checkDefeat(state: CityState): SimEvent[] {
  return [
    ...track(state, 'debt', state.debt > debtLimit(state), 'monthsOverDebtLimit'),
    ...track(state, 'approval', state.approval < LOW_APPROVAL, 'monthsLowApproval'),
  ];
}
