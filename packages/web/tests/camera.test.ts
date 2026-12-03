import { describe, expect, it } from 'vitest';
import { centerOn, keepCenterOnResize, MAX_ZOOM, pan, screenToWorld, zoomAt } from '../src/render/camera';

describe('camera', () => {
  it('converts screen to world', () => {
    expect(screenToWorld({ x: 100, y: 50, zoom: 2 }, 120, 70)).toEqual({ x: 10, y: 10 });
  });

  it('keeps the point under the cursor fixed while zooming', () => {
    const cam = { x: 30, y: 40, zoom: 1 };
    const before = screenToWorld(cam, 200, 150);
    const after = screenToWorld(zoomAt(cam, 200, 150, 1.5), 200, 150);
    expect(after.x).toBeCloseTo(before.x);
    expect(after.y).toBeCloseTo(before.y);
  });

  it('clamps zoom', () => {
    expect(zoomAt({ x: 0, y: 0, zoom: 2 }, 0, 0, 10).zoom).toBe(MAX_ZOOM);
  });

  it('pans and centers', () => {
    expect(pan({ x: 0, y: 0, zoom: 1 }, 5, -5)).toEqual({ x: 5, y: -5, zoom: 1 });
    expect(centerOn(10, 20, 200, 100)).toEqual({ x: 90, y: 30, zoom: 1 });
  });

  it('keeps the centered world point centered after a resize', () => {
    const cam = centerOn(100, 50, 300, 150, 1.2);
    const resized = keepCenterOnResize(cam, 300, 150, 1280, 800);
    const center = screenToWorld(resized, 640, 400);
    expect(center.x).toBeCloseTo(100);
    expect(center.y).toBeCloseTo(50);
  });
});
