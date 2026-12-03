import { describe, expect, it } from 'vitest';
import { spreadField } from '../src/fields';
import { tileIndex } from '../src/state';

describe('spreadField', () => {
  it('is strongest at the source and fades with distance', () => {
    const field = spreadField([{ x: 10, y: 10, amount: 40 }], 3);
    expect(field[tileIndex(10, 10)]).toBe(40);
    expect(field[tileIndex(11, 10)]).toBe(30);
    expect(field[tileIndex(12, 11)]).toBe(10);
    expect(field[tileIndex(14, 10)]).toBe(0);
  });

  it('adds overlapping sources', () => {
    const field = spreadField(
      [
        { x: 10, y: 10, amount: 10 },
        { x: 10, y: 10, amount: 5 },
      ],
      1,
    );
    expect(field[tileIndex(10, 10)]).toBe(15);
  });

  it('clips at the world border', () => {
    expect(() => spreadField([{ x: 0, y: 0, amount: 10 }], 4)).not.toThrow();
  });
});
