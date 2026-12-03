import { describe, expect, it } from 'vitest';
import { depthOf, screenToTile, TILE_H, TILE_W, tileCenter, tileToScreen } from '../src/iso/projection';

describe('isometric projection', () => {
  it('places the origin tile at the origin', () => {
    expect(tileToScreen(0, 0)).toEqual({ x: 0, y: 0 });
  });

  it('moves right-down along x and left-down along y', () => {
    expect(tileToScreen(1, 0)).toEqual({ x: TILE_W / 2, y: TILE_H / 2 });
    expect(tileToScreen(0, 1)).toEqual({ x: -TILE_W / 2, y: TILE_H / 2 });
  });

  it('round-trips tile centers', () => {
    for (const [x, y] of [[0, 0], [5, 3], [31, 40], [63, 0]]) {
      const c = tileCenter(x, y);
      expect(screenToTile(c.x, c.y)).toEqual({ x, y });
    }
  });

  it('picks the right tile near diamond edges', () => {
    const c = tileCenter(10, 10);
    expect(screenToTile(c.x + TILE_W / 2 - 2, c.y)).toEqual({ x: 10, y: 10 });
    expect(screenToTile(c.x + TILE_W / 2 + 2, c.y)).toEqual({ x: 11, y: 9 });
  });

  it('draws back rows before front rows', () => {
    expect(depthOf(0, 0)).toBeLessThan(depthOf(1, 0));
    expect(depthOf(5, 0)).toBeLessThan(depthOf(0, 6));
  });
});
