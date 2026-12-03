import { type CityState, isOwnedTile, isUsableRoad, neighbors4, tileIndex, WORLD_SIZE } from '@city-sim/engine';
import { Container, Graphics } from 'pixi.js';
import { TILE_H, tileToScreen } from '../iso/projection';
import { fillDiamond } from './draw';
import { COLORS, ZONE_COLORS } from './palette';

/** Draws a city in isometric projection. Holds no game state of its own. */
export class CityRenderer {
  readonly world = new Container();
  private readonly ground = new Graphics();
  private readonly surface = new Graphics();
  private city: CityState | null = null;

  constructor() {
    this.world.addChild(this.ground, this.surface);
  }

  setCity(city: CityState): void {
    const groundChanged = !this.city || this.city.ownedChunks !== city.ownedChunks;
    const tilesChanged = !this.city || this.city.tiles !== city.tiles;
    this.city = city;
    if (groundChanged) this.drawGround();
    if (tilesChanged) this.drawSurface();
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
}
