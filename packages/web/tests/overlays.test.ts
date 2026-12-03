import { createCity } from '@city-sim/engine';
import { describe, expect, it } from 'vitest';
import { mix, overlayCell } from '../src/render/overlays';

describe('mix', () => {
  it('blends channels', () => {
    expect(mix(0x000000, 0xffffff, 0)).toBe(0x000000);
    expect(mix(0x000000, 0xffffff, 1)).toBe(0xffffff);
    expect(mix(0x000000, 0x0000ff, 0.5)).toBe(0x000080);
  });
});

describe('overlayCell', () => {
  it('shows nothing without an overlay or on clean air', () => {
    const city = createCity();
    expect(overlayCell(city, 'none', 0)).toBeNull();
    expect(overlayCell(city, 'pollution', 0)).toBeNull();
  });

  it('gets more opaque with more pollution', () => {
    const city = createCity();
    city.pollution[0] = 20;
    city.pollution[1] = 90;
    expect(overlayCell(city, 'pollution', 1)!.alpha).toBeGreaterThan(overlayCell(city, 'pollution', 0)!.alpha);
  });

  it('marks zones with and without road access', () => {
    const city = createCity();
    city.tiles[0] = { kind: 'zone', zone: 'R', density: 0, condition: 100 };
    city.tiles[1] = { kind: 'zone', zone: 'R', density: 0, condition: 100 };
    city.roadAccess[1] = true;
    expect(overlayCell(city, 'access', 0)!.color).not.toBe(overlayCell(city, 'access', 1)!.color);
    expect(overlayCell(city, 'access', 2)).toBeNull();
  });
});
