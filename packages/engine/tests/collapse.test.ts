import { describe, expect, it } from 'vitest';
import { createCity } from '../src/state';
import { collapseRuinedBuildings } from '../src/systems/collapse';
import { ORIGIN, setTile, tileAt, zone } from './helpers';

describe('collapseRuinedBuildings', () => {
  it('collapses buildings at zero condition and reports where', () => {
    const city = createCity();
    setTile(city, ORIGIN, ORIGIN + 1, zone('I', 2, 0));
    const events = collapseRuinedBuildings(city);
    expect(events).toEqual([{ type: 'collapse', x: ORIGIN, y: ORIGIN + 1, month: 0 }]);
    expect(tileAt(city, ORIGIN, ORIGIN + 1)).toMatchObject({ density: 0, condition: 100 });
  });

  it('leaves standing buildings alone', () => {
    const city = createCity();
    setTile(city, ORIGIN, ORIGIN, zone('I', 2, 1));
    expect(collapseRuinedBuildings(city)).toEqual([]);
  });
});
