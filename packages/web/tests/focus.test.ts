import { CHUNK_SIZE, chunkIndex, createCity } from '@city-sim/engine';
import { describe, expect, it } from 'vitest';
import { cityFocus } from '../src/game/focus';

describe('cityFocus', () => {
  it('targets the middle of the starting chunk', () => {
    expect(cityFocus(createCity())).toEqual({ x: 4.5 * CHUNK_SIZE, y: 4.5 * CHUNK_SIZE });
  });

  it('moves toward newly bought land', () => {
    const city = createCity();
    city.ownedChunks[chunkIndex(5, 4)] = true;
    expect(cityFocus(city)).toEqual({ x: 5 * CHUNK_SIZE, y: 4.5 * CHUNK_SIZE });
  });
});
