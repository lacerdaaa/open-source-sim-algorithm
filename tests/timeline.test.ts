import { describe, expect, it } from 'vitest';
import { starterTown } from '../src/balance/scenarios';
import { runTimeline } from '../src/balance/timeline';
import { createCity } from '../src/state';

describe('runTimeline', () => {
  it('records one entry per simulated month', () => {
    const timeline = runTimeline(starterTown(), 12);
    expect(timeline.map((m) => m.month)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });

  it('stops at game over', () => {
    const city = createCity();
    city.debt = 1e9;
    expect(runTimeline(city, 24).at(-1)?.gameOver).toBe(true);
  });

  it('reports infinite months to the next chunk without income', () => {
    expect(runTimeline(createCity(), 1)[0].monthsToNextChunk).toBe(Infinity);
  });
});
