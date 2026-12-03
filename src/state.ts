import {
  CHUNK_SIZE,
  CHUNKS_PER_SIDE,
  ENTRY_OFFSET,
  LAND_VALUE_BASE,
  NEUTRAL_TAX,
  STARTING_APPROVAL,
  STARTING_CASH,
  WORLD_SIZE,
} from './config';
import type { CityState, Tile } from './types';

export const tileIndex = (x: number, y: number): number => y * WORLD_SIZE + x;

export const inBounds = (x: number, y: number): boolean =>
  x >= 0 && y >= 0 && x < WORLD_SIZE && y < WORLD_SIZE;

export const chunkIndex = (cx: number, cy: number): number => cy * CHUNKS_PER_SIDE + cx;

export const chunkOfTile = (x: number, y: number): number =>
  chunkIndex(Math.floor(x / CHUNK_SIZE), Math.floor(y / CHUNK_SIZE));

export const isOwnedTile = (state: CityState, x: number, y: number): boolean =>
  inBounds(x, y) && state.ownedChunks[chunkOfTile(x, y)];

export const isEntryIndex = (state: CityState, index: number): boolean =>
  index === tileIndex(state.entry.x, state.entry.y);

export function neighbors4(x: number, y: number): [number, number][] {
  const candidates: [number, number][] = [
    [x + 1, y],
    [x - 1, y],
    [x, y + 1],
    [x, y - 1],
  ];
  return candidates.filter(([nx, ny]) => inBounds(nx, ny));
}

export function forEachTile(
  state: CityState,
  fn: (tile: Tile, x: number, y: number, index: number) => void,
): void {
  for (let y = 0; y < WORLD_SIZE; y++) {
    for (let x = 0; x < WORLD_SIZE; x++) {
      const i = tileIndex(x, y);
      fn(state.tiles[i], x, y, i);
    }
  }
}

export function createCity(seed = 1): CityState {
  const tileCount = WORLD_SIZE * WORLD_SIZE;
  const ownedChunks = new Array<boolean>(CHUNKS_PER_SIDE * CHUNKS_PER_SIDE).fill(false);
  const center = Math.floor(CHUNKS_PER_SIDE / 2);
  ownedChunks[chunkIndex(center, center)] = true;
  const entry = {
    x: center * CHUNK_SIZE + ENTRY_OFFSET.x,
    y: center * CHUNK_SIZE + ENTRY_OFFSET.y,
  };

  const tiles = Array.from({ length: tileCount }, (): Tile => ({ kind: 'empty' }));
  tiles[tileIndex(entry.x, entry.y)] = { kind: 'road', condition: 100 };

  return {
    month: 0,
    tiles,
    entry,
    roadAccess: new Array<boolean>(tileCount).fill(false),
    pollution: new Array<number>(tileCount).fill(0),
    landValue: new Array<number>(tileCount).fill(LAND_VALUE_BASE),
    ownedChunks,
    chunkPermits: 0,
    cash: STARTING_CASH,
    debt: 0,
    taxes: { R: NEUTRAL_TAX, C: NEUTRAL_TAX, I: NEUTRAL_TAX },
    budget: { roads: 1, buildings: 1 },
    demand: { R: 0, C: 0, I: 0 },
    approval: STARTING_APPROVAL,
    stats: { population: 0, jobsC: 0, jobsI: 0, income: 0, expenses: 0 },
    monthsOverDebtLimit: 0,
    monthsLowApproval: 0,
    goalsReached: [],
    rngState: seed,
    gameOver: false,
  };
}

/** Deep copy of a city, much faster than structuredClone for the tile array. */
export function cloneCity(state: CityState): CityState {
  return {
    ...state,
    // Empty tiles are never mutated in place (actions replace them), so they can be shared.
    tiles: state.tiles.map((tile) => (tile.kind === 'empty' ? tile : { ...tile })),
    entry: { ...state.entry },
    roadAccess: state.roadAccess.slice(),
    pollution: state.pollution.slice(),
    landValue: state.landValue.slice(),
    ownedChunks: state.ownedChunks.slice(),
    taxes: { ...state.taxes },
    budget: { ...state.budget },
    demand: { ...state.demand },
    stats: { ...state.stats },
    goalsReached: state.goalsReached.slice(),
  };
}
