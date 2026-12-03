import { type CityState, CHUNK_SIZE, CHUNKS_PER_SIDE, chunkIndex, isOwnedTile, type Point, isUsableRoad, neighbors4, tileIndex, WORLD_SIZE } from '@city-sim/engine';
import { Container, Graphics } from 'pixi.js';
import { depthOf, TILE_H, tileToScreen } from '../iso/projection';
import type { Overlay } from '../game/store';
import { diamond, fillDiamond, strokeDiamond } from './draw';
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
  private readonly smoke = new Graphics();
  private particles: { x: number; y: number; age: number; life: number; drift: number }[] = [];
  private readonly land = new Graphics();
  private showingLand = false;
  /** Building tiles sorted back to front. */
  private drawOrder: number[] = [];
  protected buildingInfo = new Map<number, BuildingInfo>();
  /** Animated building heights, easing toward the target for each tile. */
  private heights = new Map<number, number>();
  private animating = false;
  private city: CityState | null = null;

  constructor() {
    this.world.addChild(this.ground, this.surface, this.overlay, this.land, this.buildings, this.smoke, this.preview);
  }

  setCity(city: CityState, overlay: Overlay = 'none', showLand = false): void {
    const landChanged = this.showingLand !== showLand || !this.city || this.city.ownedChunks !== city.ownedChunks;
    this.showingLand = showLand;
    const overlayChanged = !this.city || this.city !== city || this.overlayMode !== overlay;
    this.overlayMode = overlay;
    const groundChanged = !this.city || this.city.ownedChunks !== city.ownedChunks;
    const tilesChanged = !this.city || this.city.tiles !== city.tiles;
    this.city = city;
    if (groundChanged) this.drawGround();
    if (tilesChanged) {
      this.drawSurface();
      this.sortBuildings();
      for (const key of this.heights.keys()) if (city.tiles[key].kind !== 'zone') this.heights.delete(key);
      this.animating = true;
      this.drawBuildings();
    }
    if (overlayChanged) this.drawOverlay();
    if (landChanged) this.drawBuyableLand();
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
        const colors = ZONE_COLORS[tile.zone];
        fillDiamond(g, sx, sy, colors.lot, 1, 0.9);
        g.poly(diamond(sx, sy, 0.9).flat()).stroke({ color: colors.left, width: 1, alpha: 0.7 });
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
    return this.heights.get(index) ?? 0;
  }

  /** Advances animations; call every frame with elapsed seconds. */
  tick(dt: number): void {
    if (!this.city) return;
    this.updateSmoke(Math.min(dt, 0.1));
    if (!this.animating) return;
    let moving = false;
    for (const i of this.drawOrder) {
      const target = this.targetHeight(i);
      const current = this.heights.get(i) ?? 0;
      if (Math.abs(target - current) < 0.3) {
        this.heights.set(i, target);
        continue;
      }
      this.heights.set(i, current + (target - current) * Math.min(1, dt * 5));
      moving = true;
    }
    this.drawBuildings();
    this.animating = moving;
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
      if (this.city && isOwnedTile(this.city, hover.x, hover.y)) return;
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

  /** Outlines chunks that can be bought (adjacent to owned land) while the land tool is active. */
  private drawBuyableLand(): void {
    const city = this.city!;
    const g = this.land.clear();
    if (!this.showingLand) return;
    const owned = (cx: number, cy: number) =>
      cx >= 0 && cy >= 0 && cx < CHUNKS_PER_SIDE && cy < CHUNKS_PER_SIDE && city.ownedChunks[chunkIndex(cx, cy)];
    for (let cy = 0; cy < CHUNKS_PER_SIDE; cy++) {
      for (let cx = 0; cx < CHUNKS_PER_SIDE; cx++) {
        if (owned(cx, cy)) continue;
        if (!owned(cx + 1, cy) && !owned(cx - 1, cy) && !owned(cx, cy + 1) && !owned(cx, cy - 1)) continue;
        const a = tileToScreen(cx * CHUNK_SIZE, cy * CHUNK_SIZE);
        const b = tileToScreen((cx + 1) * CHUNK_SIZE, cy * CHUNK_SIZE);
        const c = tileToScreen((cx + 1) * CHUNK_SIZE, (cy + 1) * CHUNK_SIZE);
        const d = tileToScreen(cx * CHUNK_SIZE, (cy + 1) * CHUNK_SIZE);
        g.poly([a.x, a.y, b.x, b.y, c.x, c.y, d.x, d.y])
          .fill({ color: COLORS.buyable, alpha: 0.12 })
          .stroke({ color: COLORS.buyable, width: 2, alpha: 0.8 });
      }
    }
  }

  /** Industrial chimneys puff smoke proportional to their density. */
  private updateSmoke(dt: number): void {
    for (const [i, info] of this.buildingInfo) {
      const tile = this.city!.tiles[i];
      if (!info.chimney || tile.kind !== 'zone' || tile.density === 0) continue;
      if (this.particles.length < 400 && Math.random() < dt * tile.density * 0.9) {
        this.particles.push({ ...info.chimney, age: 0, life: 2.5 + Math.random() * 1.5, drift: 4 + Math.random() * 6 });
      }
    }
    const g = this.smoke.clear();
    this.particles = this.particles.filter((p) => (p.age += dt) < p.life);
    for (const p of this.particles) {
      const t = p.age / p.life;
      g.circle(p.x + p.drift * p.age, p.y - 16 * p.age, 2 + t * 5).fill({ color: COLORS.smoke, alpha: (1 - t) * 0.45 });
    }
  }
}
