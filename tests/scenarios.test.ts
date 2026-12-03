import { describe, expect, it } from 'vitest';
import { SCENARIOS } from '../src/balance/scenarios';

describe('balance scenarios', () => {
  it.each(Object.entries(SCENARIOS))('%s builds within starting cash', (_, build) => {
    const city = build(1);
    expect(city.cash).toBeGreaterThanOrEqual(0);
    expect(city.tiles.some((t) => t.kind === 'zone')).toBe(true);
  });
});
