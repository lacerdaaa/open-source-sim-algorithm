import { type CityState, isOwnedTile, WORLD_SIZE } from '@city-sim/engine';
import { Container, Graphics } from 'pixi.js';
import { tileToScreen } from '../iso/projection';
import { fillDiamond } from './draw';
import { COLORS } from './palette';

/** Draws a city in isometric projection. Holds no game state of its own. */
export class CityRenderer {
  readonly world = new Container();
  private readonly ground = new Graphics();
  private city: CityState | null = null;

  constructor() {
    this.world.addChild(this.ground);
  }

  setCity(city: CityState): void {
    const groundChanged = !this.city || this.city.ownedChunks !== city.ownedChunks;
    this.city = city;
    if (groundChanged) this.drawGround();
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
}
