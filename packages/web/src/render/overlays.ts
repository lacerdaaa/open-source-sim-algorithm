import type { CityState } from '@city-sim/engine';
import type { Overlay } from '../game/store';

/** Linear blend between two RGB colors. */
export function mix(a: number, b: number, t: number): number {
  const k = Math.min(1, Math.max(0, t));
  const ch = (c: number, s: number) => (c >> s) & 0xff;
  const lerp = (s: number) => Math.round(ch(a, s) + (ch(b, s) - ch(a, s)) * k);
  return (lerp(16) << 16) | (lerp(8) << 8) | lerp(0);
}

export interface OverlayCell {
  color: number;
  alpha: number;
}

const LOW = 0xe5484d;
const MID = 0xf5d90a;
const HIGH = 0x46a758;

/** Color for one tile under the given overlay, or null when the tile shows nothing. */
export function overlayCell(city: CityState, overlay: Overlay, index: number): OverlayCell | null {
  switch (overlay) {
    case 'pollution': {
      const p = city.pollution[index];
      return p < 1 ? null : { color: mix(0xf5a524, 0x8b1e3f, p / 100), alpha: 0.25 + (p / 100) * 0.5 };
    }
    case 'landValue': {
      const v = city.landValue[index] / 100;
      return { color: v < 0.5 ? mix(LOW, MID, v * 2) : mix(MID, HIGH, (v - 0.5) * 2), alpha: 0.55 };
    }
    case 'access': {
      const tile = city.tiles[index];
      if (tile.kind !== 'zone') return null;
      return { color: city.roadAccess[index] ? HIGH : LOW, alpha: 0.6 };
    }
    default:
      return null;
  }
}
