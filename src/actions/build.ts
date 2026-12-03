import { COST } from '../config';
import { cloneCity, isOwnedTile, tileIndex } from '../state';
import type { ActionResult, CityState, Tile, Zone } from '../types';

function placeTile(state: CityState, x: number, y: number, tile: Tile, cost: number): ActionResult {
  if (state.gameOver) return { ok: false, reason: 'game-over' };
  if (!isOwnedTile(state, x, y)) return { ok: false, reason: 'not-owned' };
  if (state.cash < cost) return { ok: false, reason: 'insufficient-funds' };
  const next = cloneCity(state);
  next.tiles[tileIndex(x, y)] = tile;
  next.cash -= cost;
  return { ok: true, state: next };
}

const isEmpty = (state: CityState, x: number, y: number) =>
  state.tiles[tileIndex(x, y)]?.kind === 'empty';

export function buildRoad(state: CityState, x: number, y: number): ActionResult {
  if (isOwnedTile(state, x, y) && !isEmpty(state, x, y)) return { ok: false, reason: 'occupied' };
  return placeTile(state, x, y, { kind: 'road', condition: 100 }, COST.road);
}

export function paintZone(state: CityState, x: number, y: number, zone: Zone): ActionResult {
  if (isOwnedTile(state, x, y) && !isEmpty(state, x, y)) return { ok: false, reason: 'occupied' };
  return placeTile(state, x, y, { kind: 'zone', zone, density: 0, condition: 100 }, COST.zone);
}

export function bulldoze(state: CityState, x: number, y: number): ActionResult {
  if (x === state.entry.x && y === state.entry.y) return { ok: false, reason: 'highway-entry' };
  if (isOwnedTile(state, x, y) && isEmpty(state, x, y)) return { ok: false, reason: 'already-empty' };
  return placeTile(state, x, y, { kind: 'empty' }, COST.bulldoze);
}
