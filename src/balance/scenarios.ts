import { buildRoad, paintZone } from '../actions/build';
import { setTaxes } from '../actions/policy';
import { createCity } from '../state';
import type { ActionResult, CityState, Zone } from '../types';

const unwrap = (result: ActionResult): CityState => {
  if (!result.ok) throw new Error(`scenario setup failed: ${result.reason}`);
  return result.state;
};

type Step = (city: CityState) => CityState;

const road = (x: number, y: number): Step => (c) => unwrap(buildRoad(c, x, y));
const zone = (x: number, y: number, z: Zone): Step => (c) => unwrap(paintZone(c, x, y, z));
const apply = (city: CityState, steps: Step[]) => steps.reduce((c, step) => step(c), city);

/** Main street east of the entry, homes on one side, mixed industry and shops on the other. */
export function starterTown(seed = 1): CityState {
  const city = createCity(seed);
  const { x, y } = city.entry;
  const steps: Step[] = [];
  for (let i = 0; i < 8; i++) {
    if (i > 0) steps.push(road(x + i, y));
    steps.push(zone(x + i, y - 1, 'R'));
    steps.push(zone(x + i, y + 1, i < 5 ? 'I' : 'C'));
  }
  return apply(city, steps);
}

/** Homes near the entry, shops in the middle, industry pushed to the far corner. */
export function plannedTown(seed = 1): CityState {
  const city = createCity(seed);
  const { x, y } = city.entry;
  const steps: Step[] = [];
  for (let i = 1; i < 8; i++) steps.push(road(x + i, y));
  for (let j = 1; j <= 3; j++) steps.push(road(x + 5, y - j));
  for (let i = 0; i < 5; i++) {
    steps.push(zone(x + i, y - 1, 'R'));
    steps.push(zone(x + i, y + 1, 'R'));
  }
  steps.push(zone(x + 4, y - 2, 'C'), zone(x + 4, y - 3, 'C'), zone(x + 6, y - 1, 'C'));
  for (let j = 2; j <= 4; j++) {
    steps.push(zone(x + 6, y - j, 'I'));
    steps.push(zone(x + 7, y - j, 'I'));
  }
  return apply(city, steps);
}

/** Roads everywhere, very few zones: upkeep without a tax base. */
export function sprawl(seed = 1): CityState {
  const city = createCity(seed);
  const { x, y } = city.entry;
  const steps: Step[] = [];
  for (let i = 1; i < 8; i++) steps.push(road(x + i, y));
  for (let i = 0; i < 8; i += 2) {
    for (let j = 1; j <= 4; j++) {
      steps.push(road(x + i, y - j));
      if (j < 4) steps.push(road(x + i, y + j));
    }
  }
  steps.push(zone(x + 1, y - 1, 'R'), zone(x + 1, y + 1, 'I'));
  return apply(city, steps);
}

/** Starter town with maximum taxes on every sector. */
export function taxHike(seed = 1): CityState {
  return unwrap(setTaxes(starterTown(seed), { R: 0.2, C: 0.2, I: 0.2 }));
}

/** Zones along a road that never reaches the highway entry. */
export function isolatedTown(seed = 1): CityState {
  const city = createCity(seed);
  const { x, y } = city.entry;
  const steps: Step[] = [];
  for (let i = 2; i < 8; i++) {
    steps.push(road(x + i, y - 2));
    steps.push(zone(x + i, y - 3, 'R'));
    steps.push(zone(x + i, y - 1, 'I'));
  }
  return apply(city, steps);
}

export const SCENARIOS = { starterTown, plannedTown, sprawl, taxHike, isolatedTown } as const;
export type ScenarioName = keyof typeof SCENARIOS;
