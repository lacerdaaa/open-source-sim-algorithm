import { describe, expect, it } from 'vitest';
import { createCity } from '../src/state';
import { checkGoals, GOALS } from '../src/systems/goals';

describe('checkGoals', () => {
  it('grants permits once when a milestone is reached', () => {
    const city = createCity();
    city.stats.population = GOALS[0].population;
    const events = checkGoals(city);
    expect(events).toEqual([{ type: 'goalReached', goalId: GOALS[0].id, month: 0 }]);
    expect(city.chunkPermits).toBe(GOALS[0].chunkPermits);
    expect(checkGoals(city)).toEqual([]);
    expect(city.chunkPermits).toBe(GOALS[0].chunkPermits);
  });

  it('can reach several milestones in the same month', () => {
    const city = createCity();
    city.stats.population = GOALS[2].population;
    expect(checkGoals(city)).toHaveLength(3);
  });

  it('does nothing below the first milestone', () => {
    const city = createCity();
    city.stats.population = GOALS[0].population - 1;
    expect(checkGoals(city)).toEqual([]);
  });
});
