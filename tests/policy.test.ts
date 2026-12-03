import { describe, expect, it } from 'vitest';
import { setBudget, setTaxes } from '../src/actions/policy';
import { MAX_TAX, NEUTRAL_TAX } from '../src/config';
import { createCity } from '../src/state';

describe('setTaxes', () => {
  it('updates only the given sectors', () => {
    const result = setTaxes(createCity(), { C: 0.1 });
    expect(result.ok && result.state.taxes).toEqual({ R: NEUTRAL_TAX, C: 0.1, I: NEUTRAL_TAX });
  });

  it('clamps rates to the allowed range', () => {
    const result = setTaxes(createCity(), { R: 1, I: -1 });
    expect(result.ok && result.state.taxes).toMatchObject({ R: MAX_TAX, I: 0 });
  });
});

describe('setBudget', () => {
  it('clamps funding between 0 and 1', () => {
    const result = setBudget(createCity(), { roads: 2, buildings: 0.6 });
    expect(result.ok && result.state.budget).toEqual({ roads: 1, buildings: 0.6 });
  });
});
