import { MAX_TAX } from '../config';
import { cloneCity } from '../state';
import type { ActionResult, Budget, CityState, Taxes } from '../types';

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function setTaxes(state: CityState, taxes: Partial<Taxes>): ActionResult {
  const next = cloneCity(state);
  for (const key of ['R', 'C', 'I'] as const) {
    const value = taxes[key];
    if (value !== undefined) next.taxes[key] = clamp(value, 0, MAX_TAX);
  }
  return { ok: true, state: next };
}

export function setBudget(state: CityState, budget: Partial<Budget>): ActionResult {
  const next = cloneCity(state);
  for (const key of ['roads', 'buildings'] as const) {
    const value = budget[key];
    if (value !== undefined) next.budget[key] = clamp(value, 0, 1);
  }
  return { ok: true, state: next };
}
