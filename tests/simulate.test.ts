import { describe, expect, it } from 'vitest';
import { simulateMonth } from '../src/simulate';
import { createCity } from '../src/state';
import { ORIGIN, road, setTile, zone } from './helpers';

function smallCity(seed = 1) {
  const city = createCity(seed);
  for (let i = 0; i < 8; i++) {
    setTile(city, ORIGIN + i, ORIGIN + 1, road());
    setTile(city, ORIGIN + i, ORIGIN, zone('R'));
    setTile(city, ORIGIN + i, ORIGIN + 2, zone('I'));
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

  it('does nothing after game over', () => {
    const city = createCity();
    city.gameOver = true;
    const { state, events } = simulateMonth(city);
    expect(state.month).toBe(0);
    expect(events).toEqual([]);
  });
});
