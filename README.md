# city-sim

Turn-based city simulation engine. Pure TypeScript, no UI, deterministic (seeded RNG).

## Design

- **Turns:** one month per turn; the player can advance 1, 3 or 12 months.
  Multi-month advances stop early on goals, warnings, collapses or game over.
- **Map:** 8x8 chunks of 8x8 tiles. The city starts with the center chunk and
  buys adjacent chunks with permits unlocked by population goals. Each chunk
  costs twice as much as the previous one.
- **Zones:** the player paints R/C/I zones; buildings grow on their own when the
  zone touches a usable road and its sector has demand.
- **Losing:** impeachment after 6 consecutive months over the debt limit or
  below 20% approval (warning at month 3).

## Monthly tick

1. Road access (roads below 20% condition stop working)
2. Population, jobs and RCI demand
3. Growth (demand > 0.1) and abandonment (demand < -0.3, no access or poor condition)
4. Decay, maintenance and collapse of ruined buildings
5. Budget: taxes minus upkeep and interest; shortfalls become debt
6. Approval: drifts toward a target driven by taxes, condition and unemployment
7. Goals and defeat checks

All tuning values live in `src/config.ts`.

## Usage

```ts
import { createCity } from './src/state';
import { buildRoad, paintZone } from './src/actions/build';
import { advance } from './src/advance';

let city = createCity(42);
const result = buildRoad(city, 32, 35);
if (result.ok) city = result.state;

const { state, events, monthsSimulated } = advance(city, 12);
```

## Scripts

```sh
npm test
npm run typecheck
```
