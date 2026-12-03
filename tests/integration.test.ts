import { describe, expect, it } from 'vitest';
import { advance } from '../src/advance';
import { buildRoad, paintZone } from '../src/actions/build';
import { createCity } from '../src/state';
import type { ActionResult, CityState, Zone } from '../src/types';
import { ENTRY } from './helpers';

const unwrap = (r: ActionResult): CityState => {
  if (!r.ok) throw new Error(r.reason);
  return r.state;
};

/** Road through the middle, homes above, industry and commerce below. */
function starterTown(seed: number): CityState {
  let city = createCity(seed);
  for (let i = 0; i < 8; i++) {
    if (i > 0) city = unwrap(buildRoad(city, ENTRY.x + i, ENTRY.y));
    const below: Zone = i < 5 ? 'I' : 'C';
    city = unwrap(paintZone(city, ENTRY.x + i, ENTRY.y - 1, 'R'));
    city = unwrap(paintZone(city, ENTRY.x + i, ENTRY.y + 1, below));
  }
  return city;
}

function playMonths(city: CityState, months: number): CityState {
  let state = city;
  while (state.month < months && !state.gameOver) {
    state = advance(state, months - state.month).state;
  }
  return state;
}

describe('starter town', () => {
  it('grows population and stays solvent over two years', () => {
    const city = playMonths(starterTown(1), 24);
    expect(city.gameOver).toBe(false);
    expect(city.stats.population).toBeGreaterThan(0);
    expect(city.stats.jobsI).toBeGreaterThan(0);
    expect(city.goalsReached).toContain('hamlet');
  });

  it('is reproducible with the same seed', () => {
    expect(playMonths(starterTown(5), 12)).toEqual(playMonths(starterTown(5), 12));
  });
});
