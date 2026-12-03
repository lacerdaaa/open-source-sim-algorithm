/** Width and height of one tile's diamond in screen pixels (2:1 isometric). */
export const TILE_W = 64;
export const TILE_H = 32;

export interface ScreenPoint {
  x: number;
  y: number;
}

/** Screen position of the top vertex of a tile's diamond. */
export function tileToScreen(tx: number, ty: number): ScreenPoint {
  return { x: (tx - ty) * (TILE_W / 2), y: (tx + ty) * (TILE_H / 2) };
}

/** Center of a tile's diamond. */
export function tileCenter(tx: number, ty: number): ScreenPoint {
  const top = tileToScreen(tx, ty);
  return { x: top.x, y: top.y + TILE_H / 2 };
}

/** Inverse projection: which tile contains a screen point (in world space). */
export function screenToTile(sx: number, sy: number): { x: number; y: number } {
  const a = sx / (TILE_W / 2);
  const b = sy / (TILE_H / 2);
  return { x: Math.floor((a + b) / 2), y: Math.floor((b - a) / 2) };
}

/** Painter's algorithm key: tiles further back are drawn first. */
export const depthOf = (tx: number, ty: number): number => (tx + ty) * 1024 + tx;
