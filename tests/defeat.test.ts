import { describe, expect, it } from 'vitest';
import { DEFEAT_MONTHS, WARNING_MONTHS } from '../src/config';
import { createCity } from '../src/state';
import { checkDefeat } from '../src/systems/defeat';
import type { SimEvent } from '../src/types';

function runMonths(months: number, setup: (c: ReturnType<typeof createCity>) => void) {
  const city = createCity();
  setup(city);
  const events: SimEvent[] = [];
  for (let i = 0; i < months; i++) events.push(...checkDefeat(city));
  return { city, events };
}

describe('checkDefeat', () => {
  it('warns about debt after the warning period', () => {
    const { events, city } = runMonths(WARNING_MONTHS, (c) => (c.debt = 1e9));
    expect(events).toContainEqual({ type: 'warning', reason: 'debt', month: 0 });
    expect(city.gameOver).toBe(false);
  });

  it('ends the game after the defeat period', () => {
    const { events, city } = runMonths(DEFEAT_MONTHS, (c) => (c.debt = 1e9));
    expect(events.at(-1)).toEqual({ type: 'gameOver', reason: 'debt', month: 0 });
    expect(city.gameOver).toBe(true);
  });

  it('tracks low approval separately', () => {
    const { events } = runMonths(WARNING_MONTHS, (c) => (c.approval = 5));
    expect(events).toEqual([{ type: 'warning', reason: 'approval', month: 0 }]);
  });

  it('resets the counter when the city recovers', () => {
    const city = createCity();
    city.debt = 1e9;
    checkDefeat(city);
    checkDefeat(city);
    city.debt = 0;
    checkDefeat(city);
    expect(city.monthsOverDebtLimit).toBe(0);
  });
});
