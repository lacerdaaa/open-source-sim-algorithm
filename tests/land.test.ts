import { describe, expect, it } from 'vitest';
import { buyChunk, chunkCost } from '../src/actions/land';
import { CHUNK_BASE_COST, CHUNKS_PER_SIDE, STARTING_CASH } from '../src/config';
import { createCity } from '../src/state';

const C = Math.floor(CHUNKS_PER_SIDE / 2);

function cityWithPermits(permits = 1) {
  const city = createCity();
  city.chunkPermits = permits;
  return city;
}

describe('buyChunk', () => {
  it('buys an adjacent chunk with a permit', () => {
    const result = buyChunk(cityWithPermits(), C + 1, C);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.state.ownedChunks.filter(Boolean)).toHaveLength(2);
    expect(result.state.chunkPermits).toBe(0);
    expect(result.state.cash).toBe(STARTING_CASH - CHUNK_BASE_COST);
  });

  it('requires a permit', () => {
    expect(buyChunk(createCity(), C + 1, C)).toEqual({ ok: false, reason: 'no-permit' });
  });

  it('requires adjacency to owned land', () => {
    expect(buyChunk(cityWithPermits(), C + 2, C)).toEqual({ ok: false, reason: 'not-adjacent' });
  });

  it('rejects already owned chunks', () => {
    expect(buyChunk(cityWithPermits(), C, C)).toEqual({ ok: false, reason: 'already-owned' });
  });

  it('doubles the cost for each chunk owned', () => {
    const first = buyChunk(cityWithPermits(2), C + 1, C);
    if (!first.ok) throw new Error('setup failed');
    expect(chunkCost(first.state)).toBe(CHUNK_BASE_COST * 2);
  });
});
