import { CHUNK_BASE_COST, CHUNKS_PER_SIDE } from '../config';
import { chunkIndex, cloneCity } from '../state';
import type { ActionResult, CityState } from '../types';

/** Each extra chunk costs twice as much as the previous one. */
export function chunkCost(state: CityState): number {
  const owned = state.ownedChunks.filter(Boolean).length;
  return CHUNK_BASE_COST * 2 ** (owned - 1);
}

const chunkInBounds = (cx: number, cy: number) =>
  cx >= 0 && cy >= 0 && cx < CHUNKS_PER_SIDE && cy < CHUNKS_PER_SIDE;

function isAdjacentToOwned(state: CityState, cx: number, cy: number): boolean {
  const neighbors: [number, number][] = [
    [cx + 1, cy],
    [cx - 1, cy],
    [cx, cy + 1],
    [cx, cy - 1],
  ];
  return neighbors.some(
    ([nx, ny]) => chunkInBounds(nx, ny) && state.ownedChunks[chunkIndex(nx, ny)],
  );
}

export function buyChunk(state: CityState, cx: number, cy: number): ActionResult {
  if (state.gameOver) return { ok: false, reason: 'game-over' };
  if (!chunkInBounds(cx, cy)) return { ok: false, reason: 'out-of-bounds' };
  if (state.ownedChunks[chunkIndex(cx, cy)]) return { ok: false, reason: 'already-owned' };
  if (!isAdjacentToOwned(state, cx, cy)) return { ok: false, reason: 'not-adjacent' };
  if (state.chunkPermits <= 0) return { ok: false, reason: 'no-permit' };
  const cost = chunkCost(state);
  if (state.cash < cost) return { ok: false, reason: 'insufficient-funds' };

  const next = cloneCity(state);
  next.ownedChunks[chunkIndex(cx, cy)] = true;
  next.chunkPermits -= 1;
  next.cash -= cost;
  return { ok: true, state: next };
}
