export interface Camera {
  /** Screen position of the world origin. */
  x: number;
  y: number;
  zoom: number;
}

export const MIN_ZOOM = 0.35;
export const MAX_ZOOM = 2.5;

export const clampZoom = (zoom: number): number => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));

/** Converts a screen point to world coordinates. */
export function screenToWorld(camera: Camera, sx: number, sy: number) {
  return { x: (sx - camera.x) / camera.zoom, y: (sy - camera.y) / camera.zoom };
}

/** Zooms keeping the world point under the cursor fixed on screen. */
export function zoomAt(camera: Camera, sx: number, sy: number, factor: number): Camera {
  const zoom = clampZoom(camera.zoom * factor);
  const world = screenToWorld(camera, sx, sy);
  return { zoom, x: sx - world.x * zoom, y: sy - world.y * zoom };
}

export function pan(camera: Camera, dx: number, dy: number): Camera {
  return { ...camera, x: camera.x + dx, y: camera.y + dy };
}

/** Places a world point at the center of a viewport. */
export function centerOn(wx: number, wy: number, width: number, height: number, zoom = 1): Camera {
  return { zoom, x: width / 2 - wx * zoom, y: height / 2 - wy * zoom };
}

/** Keeps the world point at the viewport center fixed when the viewport resizes. */
export function keepCenterOnResize(camera: Camera, oldW: number, oldH: number, newW: number, newH: number): Camera {
  return { ...camera, x: camera.x + (newW - oldW) / 2, y: camera.y + (newH - oldH) / 2 };
}
