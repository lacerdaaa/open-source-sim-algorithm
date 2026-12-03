import { describe, expect, it } from 'vitest';
import { buildRoad, bulldoze, paintZone } from '../src/actions/build';
import { COST, STARTING_CASH } from '../src/config';
import { createCity } from '../src/state';
import { ORIGIN, tileAt } from './helpers';

describe('build actions', () => {
  it('builds a road and charges for it', () => {
    const city = createCity();
    const result = buildRoad(city, ORIGIN, ORIGIN);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(tileAt(result.state, ORIGIN, ORIGIN).kind).toBe('road');
    expect(result.state.cash).toBe(STARTING_CASH - COST.road);
    expect(tileAt(city, ORIGIN, ORIGIN).kind).toBe('empty');
  });

  it('paints a zone with zero density', () => {
    const result = paintZone(createCity(), ORIGIN, ORIGIN, 'C');
    expect(result.ok && tileAt(result.state, ORIGIN, ORIGIN)).toMatchObject({
      kind: 'zone',
      zone: 'C',
      density: 0,
    });
  });

  it('rejects building outside owned land', () => {
    expect(buildRoad(createCity(), 0, 0)).toEqual({ ok: false, reason: 'not-owned' });
  });

  it('rejects building on an occupied tile', () => {
    const first = buildRoad(createCity(), ORIGIN, ORIGIN);
    if (!first.ok) throw new Error('setup failed');
    expect(paintZone(first.state, ORIGIN, ORIGIN, 'R')).toEqual({ ok: false, reason: 'occupied' });
  });

  it('rejects building without cash', () => {
    const city = createCity();
    city.cash = 0;
    expect(buildRoad(city, ORIGIN, ORIGIN)).toEqual({ ok: false, reason: 'insufficient-funds' });
  });

  it('bulldozes a tile back to empty', () => {
    const first = buildRoad(createCity(), ORIGIN, ORIGIN);
    if (!first.ok) throw new Error('setup failed');
    const result = bulldoze(first.state, ORIGIN, ORIGIN);
    expect(result.ok && tileAt(result.state, ORIGIN, ORIGIN).kind).toBe('empty');
  });

  it('rejects bulldozing the highway entry', () => {
    const city = createCity();
    expect(bulldoze(city, city.entry.x, city.entry.y)).toEqual({
      ok: false,
      reason: 'highway-entry',
    });
  });

  it('rejects bulldozing an empty tile', () => {
    expect(bulldoze(createCity(), ORIGIN, ORIGIN)).toEqual({ ok: false, reason: 'already-empty' });
  });
});
