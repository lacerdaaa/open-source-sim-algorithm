import { describe, expect, it } from 'vitest';
import { lPath, rectangle } from '../src/game/shapes';

describe('lPath', () => {
  it('is a single tile when start equals end', () => {
    expect(lPath({ x: 2, y: 2 }, { x: 2, y: 2 })).toEqual([{ x: 2, y: 2 }]);
  });

  it('walks x then y', () => {
    expect(lPath({ x: 0, y: 0 }, { x: 2, y: 1 })).toEqual([
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 2, y: 1 },
    ]);
  });

  it('handles negative directions and vertical lines', () => {
    expect(lPath({ x: 3, y: 3 }, { x: 3, y: 1 })).toEqual([
      { x: 3, y: 3 },
      { x: 3, y: 2 },
      { x: 3, y: 1 },
    ]);
    expect(lPath({ x: 2, y: 0 }, { x: 0, y: 0 })).toHaveLength(3);
  });
});

describe('rectangle', () => {
  it('covers the area between corners in any order', () => {
    expect(rectangle({ x: 1, y: 1 }, { x: 0, y: 0 })).toHaveLength(4);
    expect(rectangle({ x: 0, y: 0 }, { x: 2, y: 0 })).toHaveLength(3);
  });
});
