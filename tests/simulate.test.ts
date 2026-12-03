import { describe, expect, it } from 'vitest';
import { simulateMonth } from '../src/simulate';
import { createCity } from '../src/state';
import { ENTRY, mainStreet, setTile, zone } from './helpers';

function smallCity(seed = 1) {
  const city = createCity(seed);
  mainStreet(city);
  for (let i = 0; i < 8; i++) {
    setTile(city, ENTRY.x + i, ENTRY.y - 1, zone('R'));
    setTile(city, ENTRY.x + i, ENTRY.y + 1, zone('I'));
  }
  return city;
}

describe('simulateMonth', () => {
  it('advances the month', () => {
    const { state } = simulateMonth(createCity());
    expect(state.month).toBe(1);
  });

  it('does not mutate the input state', () => {
    const city = smallCity();
    const snapshot = structuredClone(city);
    simulateMonth(city);
    expect(city).toEqual(snapshot);
  });

  it('is deterministic for the same seed', () => {
    const a = simulateMonth(smallCity(9)).state;
    const b = simulateMonth(smallCity(9)).state;
    expect(a).toEqual(b);
  });

  it('advances the random state', () => {
    const city = smallCity();
    expect(simulateMonth(city).state.rngState).not.toBe(city.rngState);
  });

  it('refreshes pollution from industry', () => {
    const city = smallCity();
    setTile(city, ENTRY.x + 2, ENTRY.y + 1, zone('I', 2));
    const { state } = simulateMonth(city);
    expect(Math.max(...state.pollution)).toBeGreaterThan(0);
  });

  it('refreshes land value from commerce', () => {
    const city = smallCity();
    setTile(city, ENTRY.x + 2, ENTRY.y + 1, zone('C', 2));
    const { state } = simulateMonth(city);
    expect(Math.max(...state.landValue)).toBeGreaterThan(state.landValue[0]);
  });

  it('does nothing after game over', () => {
    const city = createCity();
    city.gameOver = true;
    const { state, events } = simulateMonth(city);
    expect(state.month).toBe(0);
    expect(events).toEqual([]);
  });
});
