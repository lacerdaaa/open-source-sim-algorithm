import { type CityState, CHUNK_SIZE, isOwnedTile, type Point, isUsableRoad, neighbors4, tileIndex, WORLD_SIZE } from '@city-sim/engine';
import { Container, Graphics } from 'pixi.js';
import { depthOf, TILE_H, tileToScreen } from '../iso/projection';
import type { Overlay } from '../game/store';
import { fillDiamond, strokeDiamond } from './draw';
import { overlayCell } from './overlays';
import { type BuildingInfo, drawBuilding, tileHash } from './buildings';
import { COLORS, HEIGHT_PER_DENSITY, ZONE_COLORS } from './palette';

/** Draws a city in isometric projection. Holds no game state of its own. */
export class CityRenderer {
  readonly world = new Container();
  private readonly ground = new Graphics();
  private readonly surface = new Graphics();
  private readonly overlay = new Graphics();
  private readonly buildings = new Graphics();
  private overlayMode: Overlay = 'none';
  private readonly preview = new Graphics();
  /** Building tiles sorted back to front. */
  private drawOrder: number[] = [];
  protected buildingInfo = new Map<number, BuildingInfo>();
  private city: CityState | null = null;

  constructor() {
    this.world.addChild(this.ground, this.surface, this.overlay, this.buildings, this.preview);
  }

  setCity(city: CityState, overlay: Overlay = 'none'): void {
    const overlayChanged = !this.city || this.city !== city || this.overlayMode !== overlay;
    this.overlayMode = overlay;
    const groundChanged = !this.city || this.city.ownedChunks !== city.ownedChunks;
    const tilesChanged = !this.city || this.city.tiles !== city.tiles;
    this.city = city;
    if (groundChanged) this.drawGround();
    if (tilesChanged) {
      this.drawSurface();
      this.sortBuildings();
      this.drawBuildings();
    }
    if (overlayChanged) this.drawOverlay();
    this.buildings.alpha = overlay === 'none' ? 1 : 0.3;
  }

  private drawGround(): void {
    const city = this.city!;
    const g = this.ground.clear();
    for (let y = 0; y < WORLD_SIZE; y++) {
      for (let x = 0; x < WORLD_SIZE; x++) {
        const { x: sx, y: sy } = tileToScreen(x, y);
        const owned = isOwnedTile(city, x, y);
        const color = owned ? ((x + y) % 2 === 0 ? COLORS.grass : COLORS.grassAlt) : COLORS.grassLocked;
        fillDiamond(g, sx, sy, color);
      }
    }
  }

  /** Flat things on the ground: roads with lane markings and painted zone lots. */
  private drawSurface(): void {
    const city = this.city!;
    const g = this.surface.clear();
    this.drawHighwayApproach(g);
    city.tiles.forEach((tile, i) => {
      if (tile.kind === 'empty') return;
      const x = i % WORLD_SIZE;
      const y = Math.floor(i / WORLD_SIZE);
      const { x: sx, y: sy } = tileToScreen(x, y);
      if (tile.kind === 'zone') {
        fillDiamond(g, sx, sy, ZONE_COLORS[tile.zone].lot, 1, 0.92);
        return;
      }
      const usable = isUsableRoad(tile);
      fillDiamond(g, sx, sy, usable ? COLORS.road : COLORS.roadBroken);
      this.drawLaneMarkings(g, x, y, usable);
    });
  }

  /** Center lines from the tile center toward each connected road neighbor. */
  private drawLaneMarkings(g: Graphics, x: number, y: number, usable: boolean): void {
    const city = this.city!;
    const { x: cx, y: top } = tileToScreen(x, y);
    const cy = top + TILE_H / 2;
    const isEntry = x === city.entry.x && y === city.entry.y;
    const links = neighbors4(x, y).filter(([nx, ny]) => city.tiles[tileIndex(nx, ny)].kind === 'road');
    if (isEntry) links.push([x - 1, y]);
    for (const [nx, ny] of links) {
      const n = tileToScreen(nx, ny);
      const mx = (cx + n.x) / 2;
      const my = (cy + n.y + TILE_H / 2) / 2;
      g.moveTo(cx, cy).lineTo(mx, my).stroke({ color: COLORS.roadMarking, width: 1.2, alpha: usable ? 0.8 : 0.3 });
    }
  }

  /** Decorative highway running from the entry off the west edge of the map. */
  private drawHighwayApproach(g: Graphics): void {
    const { x: ex, y: ey } = this.city!.entry;
    for (let x = ex - 1; x >= 0; x--) {
      const { x: sx, y: sy } = tileToScreen(x, ey);
      fillDiamond(g, sx, sy, COLORS.highway);
      const c = tileToScreen(x, ey);
      const next = tileToScreen(x + 1, ey);
      g.moveTo(c.x, c.y + TILE_H / 2)
        .lineTo(next.x, next.y + TILE_H / 2)
        .stroke({ color: COLORS.roadMarking, width: 1.2, alpha: 0.5 });
    }
  }

  private sortBuildings(): void {
    const order: number[] = [];
    this.city!.tiles.forEach((tile, i) => {
      if (tile.kind === 'zone') order.push(i);
    });
    const depth = (i: number) => depthOf(i % WORLD_SIZE, Math.floor(i / WORLD_SIZE));
    this.drawOrder = order.sort((a, b) => depth(a) - depth(b));
  }

  protected targetHeight(index: number): number {
    const tile = this.city!.tiles[index];
    if (tile.kind !== 'zone' || tile.density === 0) return 0;
    return tile.density * HEIGHT_PER_DENSITY[tile.zone] + 4;
  }

  protected heightOf(index: number): number {
    return this.targetHeight(index);
  }

  protected drawBuildings(): void {
    const g = this.buildings.clear();
    this.buildingInfo.clear();
    for (const i of this.drawOrder) {
      const tile = this.city!.tiles[i];
      const height = this.heightOf(i);
      if (tile.kind !== 'zone' || height < 0.5) continue;
      const x = i % WORLD_SIZE;
      const y = Math.floor(i / WORLD_SIZE);
      const { x: sx, y: sy } = tileToScreen(x, y);
      const density = Math.max(1, tile.density);
      this.buildingInfo.set(i, drawBuilding(g, tile.zone, density, sx, sy, height, tileHash(x, y)));
    }
  }

  /** Highlights the hovered tile and the tiles a drag would affect. */
  setPreview(tiles: Point[], color: number, hover: Point | null, chunk = false): void {
    const g = this.preview.clear();
    for (const { x, y } of tiles) {
      if (x < 0 || y < 0 || x >= WORLD_SIZE || y >= WORLD_SIZE) continue;
      const { x: sx, y: sy } = tileToScreen(x, y);
      fillDiamond(g, sx, sy, color, 0.45);
    }
    if (!hover) return;
    if (chunk) {
      const cx = Math.floor(hover.x / CHUNK_SIZE) * CHUNK_SIZE;
      const cy = Math.floor(hover.y / CHUNK_SIZE) * CHUNK_SIZE;
      for (let y = cy; y < cy + CHUNK_SIZE; y++) {
        for (let x = cx; x < cx + CHUNK_SIZE; x++) {
          const { x: sx, y: sy } = tileToScreen(x, y);
          fillDiamond(g, sx, sy, color, 0.3);
        }
      }
      return;
    }
    const { x: sx, y: sy } = tileToScreen(hover.x, hover.y);
    strokeDiamond(g, sx, sy, COLORS.hover, 1.5, 0.9);
  }

  private drawOverlay(): void {
    const city = this.city!;
    const g = this.overlay.clear();
    if (this.overlayMode === 'none') return;
    for (let y = 0; y < WORLD_SIZE; y++) {
      for (let x = 0; x < WORLD_SIZE; x++) {
        if (!isOwnedTile(city, x, y)) continue;
        const cell = overlayCell(city, this.overlayMode, tileIndex(x, y));
        if (!cell) continue;
        const { x: sx, y: sy } = tileToScreen(x, y);
        fillDiamond(g, sx, sy, cell.color, cell.alpha);
      }
    }
  }
}
