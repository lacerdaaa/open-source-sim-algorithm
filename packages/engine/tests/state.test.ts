import { describe, expect, it } from 'vitest';
import { CHUNK_SIZE, STARTING_CASH, WORLD_SIZE } from '../src/config';
import {
  chunkOfTile,
  cloneCity,
  createCity,
  isEntryIndex,
  isOwnedTile,
  neighbors4,
  tileIndex,
} from '../src/state';
import { ORIGIN } from './helpers';

describe('createCity', () => {
  it('creates an empty world with starting cash', () => {
    const city = createCity();
    expect(city.tiles).toHaveLength(WORLD_SIZE * WORLD_SIZE);
    expect(city.tiles.filter((t) => t.kind !== 'empty')).toHaveLength(1);
    expect(city.cash).toBe(STARTING_CASH);
    expect(city.month).toBe(0);
  });

  it('places the highway entry inside the starting chunk', () => {
    const city = createCity();
    expect(isOwnedTile(city, city.entry.x, city.entry.y)).toBe(true);
    expect(city.tiles[tileIndex(city.entry.x, city.entry.y)].kind).toBe('road');
  });

  it('owns only the center chunk', () => {
    const city = createCity();
    expect(city.ownedChunks.filter(Boolean)).toHaveLength(1);
    expect(isOwnedTile(city, ORIGIN, ORIGIN)).toBe(true);
    expect(isOwnedTile(city, ORIGIN + CHUNK_SIZE - 1, ORIGIN + CHUNK_SIZE - 1)).toBe(true);
    expect(isOwnedTile(city, ORIGIN - 1, ORIGIN)).toBe(false);
    expect(isOwnedTile(city, ORIGIN + CHUNK_SIZE, ORIGIN)).toBe(false);
  });
});

describe('grid helpers', () => {
  it('maps tiles to their chunk', () => {
    expect(chunkOfTile(0, 0)).toBe(0);
    expect(chunkOfTile(CHUNK_SIZE, 0)).toBe(1);
  });

  it('identifies the entry tile index', () => {
    const city = createCity();
    expect(isEntryIndex(city, tileIndex(city.entry.x, city.entry.y))).toBe(true);
    expect(isEntryIndex(city, tileIndex(city.entry.x + 1, city.entry.y))).toBe(false);
  });

  it('returns only in-bounds orthogonal neighbors', () => {
    expect(neighbors4(0, 0)).toHaveLength(2);
    expect(neighbors4(5, 5)).toHaveLength(4);
  });
});

describe('cloneCity', () => {
  it('produces an equal but fully independent copy', () => {
    const city = createCity();
    city.tiles[0] = { kind: 'zone', zone: 'R', density: 1, condition: 80 };
    const copy = cloneCity(city);
    expect(copy).toEqual(structuredClone(city));
    (copy.tiles[0] as { density: number }).density = 3;
    copy.pollution[0] = 99;
    copy.taxes.R = 0.2;
    copy.goalsReached.push('x');
    copy.entry.x = -1;
    expect(city).toEqual(createCityWithZone());
  });
});

function createCityWithZone() {
  const city = createCity();
  city.tiles[0] = { kind: 'zone', zone: 'R', density: 1, condition: 80 };
  return city;
}
