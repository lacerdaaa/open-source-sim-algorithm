# city-sim

Turn-based city simulation engine. Pure TypeScript, no UI, deterministic (seeded RNG).

## Design

- **Turns:** one month per turn; the player can advance 1, 3 or 12 months.
  Multi-month advances stop early on goals, warnings, collapses or game over.
- **Map:** 8x8 chunks of 8x8 tiles. The city starts with the center chunk and
  buys adjacent chunks with permits unlocked by population goals. Each chunk
  costs twice as much as the previous one.
- **Highway entry:** every city starts with a highway tile. Zones only grow when
  they touch a road connected to it (roads below 20% condition break the path).
- **Zones:** the player paints R/C/I zones; buildings grow on their own when the
  zone has road access, its sector has demand and the tile is desirable.
- **Pollution:** occupied industry pollutes a radius around it.
- **Land value:** base 30, raised by nearby commerce and established
  neighborhoods, lowered by pollution. Homes and shops need land value 35 to
  reach density 2 and 60 to reach density 3.
- **Desirability:** homes follow land value and avoid pollution, shops follow
  land value with a floor, industry prefers cheap land.
- **Losing:** impeachment after 6 consecutive months over the debt limit or
  below 20% approval (warning at month 3).

## Monthly tick

1. Road access through the network connected to the highway entry
2. Pollution and land value fields
3. Population, jobs and RCI demand
4. Growth (demand > 0.1 and desirability >= 0.25, up to the land value cap) and
   abandonment (demand < -0.3, no access, poor condition, undesirable or over the cap)
5. Decay, maintenance and collapse of ruined buildings
6. Budget: taxes minus upkeep and interest; shortfalls become debt
7. Approval: drifts toward a target driven by taxes, condition, unemployment and pollution
8. Goals and defeat checks

All tuning values live in `src/config.ts`.

## Economy

Balanced with the faucet/sink approach: money in must not outpace money out,
or cash piles up and prices stop meaning anything.

| Faucets (money in) | Sinks (money out) |
| --- | --- |
| Residential tax (scaled by land value) | Road and building upkeep |
| Commercial and industrial tax per job | Administration cost, superlinear in population |
| | Construction and bulldozing |
| | Land chunks (cost doubles each purchase) |
| | Loan interest |

The pacing metric is **months to afford the next chunk** at the current net
income, kept between 8 and 24 for a healthy town.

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

## Balance tooling

`src/balance/scenarios.ts` builds reference cities (`starterTown`, `plannedTown`,
`sprawl`, `taxHike`, `isolatedTown`) and `src/balance/timeline.ts` plays them
month by month recording metrics. `tests/balance.test.ts` locks in the intended
outcomes (sprawl goes broke, max taxes cost the mandate, layout matters...),
so a tuning change that breaks the game fails the build.

## Scripts

```sh
npm test
npm run typecheck
npm run balance [months]   # prints a checkpoint table for every scenario
```
