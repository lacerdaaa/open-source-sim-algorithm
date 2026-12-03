import {
  type ActionResult,
  buildRoad,
  bulldoze,
  buyChunk,
  CHUNK_SIZE,
  type CityState,
  paintZone,
  type Point,
} from '@city-sim/engine';
import { lPath, rectangle } from './shapes';

export type Tool = 'inspect' | 'road' | 'R' | 'C' | 'I' | 'bulldoze' | 'land';

export function tilesForDrag(tool: Tool, from: Point, to: Point): Point[] {
  if (tool === 'road') return lPath(from, to);
  if (tool === 'R' || tool === 'C' || tool === 'I' || tool === 'bulldoze') return rectangle(from, to);
  return [to];
}

function applyAt(city: CityState, tool: Tool, { x, y }: Point): ActionResult {
  switch (tool) {
    case 'road':
      return buildRoad(city, x, y);
    case 'R':
    case 'C':
    case 'I':
      return paintZone(city, x, y, tool);
    case 'bulldoze':
      return bulldoze(city, x, y);
    case 'land':
      return buyChunk(city, Math.floor(x / CHUNK_SIZE), Math.floor(y / CHUNK_SIZE));
    default:
      return { ok: false, reason: 'no-op' };
  }
}

export interface ToolOutcome {
  city: CityState;
  applied: number;
  /** First failure reason, if any tile could not be changed. */
  failure?: string;
}

/** Applies a tool to many tiles, keeping successes and skipping failures. */
export function applyTool(city: CityState, tool: Tool, tiles: Point[]): ToolOutcome {
  let current = city;
  let applied = 0;
  let failure: string | undefined;
  for (const tile of tiles) {
    const result = applyAt(current, tool, tile);
    if (result.ok) {
      current = result.state;
      applied++;
    } else if (!failure && result.reason !== 'occupied' && result.reason !== 'already-empty') {
      failure = result.reason;
    }
  }
  return { city: current, applied, failure };
}
