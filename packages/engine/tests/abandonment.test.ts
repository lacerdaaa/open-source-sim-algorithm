import { describe, expect, it } from 'vitest';
import { createCity } from '../src/state';
import { abandonZones } from '../src/systems/abandonment';
import { updateRoadAccess } from '../src/systems/connectivity';
import { ENTRY, fixedRng, mainStreet, setTile, tileAt, zone } from './helpers';

const X = ENTRY.x + 1;
const Y = ENTRY.y - 1;

function setup({ withRoad = true, demand = 0, condition = 100 } = {}) {
  const city = createCity();
  setTile(city, X, Y, zone('R', 2, condition));
  if (withRoad) mainStreet(city);
  updateRoadAccess(city);
  city.landValue.fill(80);
  city.demand.R = demand;
  return city;
}

const densityAt = (city: ReturnType<typeof createCity>) => {
  const tile = tileAt(city, X, Y);
  return tile.kind === 'zone' ? tile.density : -1;
};

describe('abandonZones', () => {
  it('keeps healthy zones', () => {
    const city = setup();
    abandonZones(city, fixedRng(0));
    expect(densityAt(city)).toBe(2);
  });

  it('abandons zones without road access', () => {
    const city = setup({ withRoad: false });
    abandonZones(city, fixedRng(0));
    expect(densityAt(city)).toBe(1);
  });

  it('abandons zones with very negative demand', () => {
    const city = setup({ demand: -0.5 });
    abandonZones(city, fixedRng(0));
    expect(densityAt(city)).toBe(1);
  });

  it('keeps zones in the hysteresis band', () => {
    const city = setup({ demand: -0.1 });
    abandonZones(city, fixedRng(0));
    expect(densityAt(city)).toBe(2);
  });

  it('abandons homes on undesirable land', () => {
    const city = setup();
    city.landValue.fill(10);
    abandonZones(city, fixedRng(0));
    expect(densityAt(city)).toBe(1);
  });

  it('downgrades zones denser than their land value allows', () => {
    const city = setup();
    city.landValue.fill(40);
    abandonZones(city, fixedRng(0));
    expect(densityAt(city)).toBe(2);
    city.landValue.fill(30);
    abandonZones(city, fixedRng(0));
    expect(densityAt(city)).toBe(1);
  });

  it('abandons buildings in poor condition', () => {
    const city = setup({ condition: 10 });
    abandonZones(city, fixedRng(0));
    expect(densityAt(city)).toBe(1);
  });
});
