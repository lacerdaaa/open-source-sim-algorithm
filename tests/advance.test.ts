import { describe, expect, it } from 'vitest';
import { advance } from '../src/advance';
import { createCity } from '../src/state';

describe('advance', () => {
  it('simulates the requested number of quiet months', () => {
    const { state, monthsSimulated, events } = advance(createCity(), 12);
    expect(monthsSimulated).toBe(12);
    expect(state.month).toBe(12);
    expect(events).toEqual([]);
  });

  it('stops early on an interrupting event', () => {
    const city = createCity();
    city.debt = 1e9;
    city.cash = 0;
    const { monthsSimulated, events } = advance(city, 12);
    expect(monthsSimulated).toBe(3);
    expect(events.at(-1)).toMatchObject({ type: 'warning', reason: 'debt' });
  });

  it('does not advance after game over', () => {
    const city = createCity();
    city.gameOver = true;
    expect(advance(city, 3).monthsSimulated).toBe(0);
  });
});
