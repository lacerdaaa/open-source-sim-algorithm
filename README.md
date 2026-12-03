# 🏙️ open-source-sim-algorithm

**A deterministic, turn-based city simulation engine written in TypeScript.**

Paint zones, lay roads, set taxes, and watch a town grow, or rot. This repo is the *brain* of a city-builder: no rendering, no UI, just the rules that decide where people move in, where shops open, when a street crumbles, and when the mayor gets impeached.

```
  month 1        month 12           month 37            month 97
  ┌──────┐       ┌──────┐           ┌──────┐            ┌──────┐
  │ ░░░░ │  ──▶  │ ▓░▓░ │   ──▶     │ ███▓ │   or  ──▶  │ ░ ░  │
  │ ════ │       │ ════ │           │ ════ │            │ ═ ═  │
  └──────┘       └──────┘           └──────┘            └──────┘
  empty zones    first houses       "village" goal      sprawl went broke 💸
```

- **Pure & deterministic:** same seed + same actions = same city, every time.
- **Immutable state:** every action and every month returns a brand-new state, which makes undo, replays and save files trivial.
- **Data-driven:** every number that shapes the game lives in one file, [`src/config.ts`](src/config.ts).
- **Balance-tested:** the intended gameplay outcomes ("sprawl goes broke", "layout matters") are locked in by automated tests.

---

## Table of contents

1. [Quick start](#quick-start)
2. [The game in one minute](#the-game-in-one-minute)
3. [World model](#world-model)
4. [The monthly tick](#the-monthly-tick)
5. [Algorithms](#algorithms)
6. [Economy & balancing](#economy--balancing)
7. [Design principles](#design-principles)
8. [Project structure](#project-structure)
9. [Tuning guide](#tuning-guide)
10. [Roadmap](#roadmap)

---

## Quick start

```sh
npm install
npm test            # 137 tests, including balance scenarios
npm run typecheck
npm run balance     # prints how each reference city evolves over time
```

### Using the engine

```ts
import { createCity } from './src/state';
import { buildRoad, paintZone } from './src/actions/build';
import { setTaxes } from './src/actions/policy';
import { advance } from './src/advance';

let city = createCity(42); // seed

// Every action returns { ok: true, state } or { ok: false, reason }
const { x, y } = city.entry; // the highway tile
for (let i = 1; i < 6; i++) {
  const road = buildRoad(city, x + i, y);
  if (road.ok) city = road.state;

  const home = paintZone(city, x + i, y - 1, 'R');
  if (home.ok) city = home.state;
}

const taxed = setTaxes(city, { R: 0.08 });
if (taxed.ok) city = taxed.state;

// Fast-forward a year. Stops early if something needs the player's attention.
const { state, events, monthsSimulated } = advance(city, 12);
console.log(state.stats.population, events, monthsSimulated);
```

Available actions: `buildRoad`, `paintZone`, `bulldoze`, `setTaxes`, `setBudget`, `buyChunk`.
Failures come back as data (`not-owned`, `occupied`, `insufficient-funds`, `no-permit`, …), never as exceptions.

---

## The game in one minute

You are the mayor. Each **turn is one month**, and you can advance 1, 3 or 12 months at once.

| You control | The simulation decides |
| --- | --- |
| Where roads go | Which zones are reachable |
| Where to paint **R**esidential, **C**ommercial and **I**ndustrial zones | Whether buildings appear, densify, or get abandoned |
| Tax rate per sector (0–20%) | Demand, income, and how much people like you |
| Maintenance budget (roads / buildings) | How fast infrastructure decays |
| When to buy new land | When you're *allowed* to (population goals) |

**You win** by growing: population milestones unlock permits to buy neighboring land.
**You lose** by impeachment: 6 straight months over the debt limit, or 6 straight months below 20% approval (you get a warning at month 3).

The fun is in the tension between the two. Raising taxes saves your budget but makes people unhappy. Cutting maintenance saves money today, but the roads break tomorrow. Putting industry near homes brings jobs, and it also brings smog.

---

## World model

```
 world = 8 × 8 chunks, chunk = 8 × 8 tiles  →  64 × 64 tiles

 ┌───┬───┬───┬───┬───┬───┬───┬───┐
 │   │   │   │   │   │   │   │   │      ■ owned at start (center chunk)
 ├───┼───┼───┼───┼───┼───┼───┼───┤      ▢ buyable: adjacent + permit + cash
 │   │   │   │ ▢ │   │   │   │   │
 ├───┼───┼───┼───┼───┼───┼───┼───┤      Each chunk costs 2× the previous one:
 │   │   │ ▢ │ ■ │ ▢ │   │   │   │      2 000 → 4 000 → 8 000 → …
 ├───┼───┼───┼───┼───┼───┼───┼───┤
 │   │   │   │ ▢ │   │   │   │   │
 └───┴───┴───┴───┴───┴───┴───┴───┘
```

Each tile is one of:

```ts
type Tile =
  | { kind: 'empty' }
  | { kind: 'road'; condition: number }                                 // 0..100
  | { kind: 'zone'; zone: 'R' | 'C' | 'I'; density: number; condition: number }; // density 0..3
```

A zone at density 0 is just painted land. Density 1–3 means there are buildings on it:

| Density | Residential | Commercial | Industrial |
| --- | --- | --- | --- |
| 1 | 10 residents | 6 jobs | 10 jobs |
| 2 | 20 residents | 12 jobs | 20 jobs |
| 3 | 30 residents | 18 jobs | 30 jobs |

Besides the tiles, the state carries three **per-tile layers** that are recomputed every month: `roadAccess`, `pollution` and `landValue`.

The city starts with one special tile: the **highway entry**, on the west edge of the starting chunk. It is the city's only link to the outside world. It never decays, costs nothing to maintain, and can't be bulldozed.

---

## The monthly tick

`simulateMonth(state)` clones the state and runs the systems in a fixed order. **Order matters**: each system reads what the previous ones wrote.

```mermaid
flowchart TD
    A[📅 month += 1] --> B[🛣️ Road access<br/>flood fill from highway]
    B --> C[🏭 Pollution field]
    C --> D[💎 Land value field]
    D --> E[📊 Population, jobs & RCI demand]
    E --> F[🏗️ Growth]
    F --> G[🏚️ Abandonment]
    G --> H[⏳ Decay]
    H --> I[🔧 Maintenance]
    I --> J[💥 Collapse]
    J --> K[💰 Budget: taxes − upkeep − admin − interest]
    K --> L[🙂 Approval]
    L --> M[🎯 Goals]
    M --> N[⚖️ Defeat checks]
    N --> O{events?}
```

Each step is a small pure-ish function in [`src/systems/`](src/systems). They mutate only the cloned state they receive, so they're trivial to unit test in isolation.

### Advancing multiple months

`advance(state, n)` calls `simulateMonth` up to `n` times and **stops early** when something happens that the player should react to:

| Event | Meaning |
| --- | --- |
| `goalReached` | Population milestone hit, new land permits granted |
| `warning` | 3rd straight month over the debt limit or under 20% approval |
| `collapse` | A building hit 0% condition and fell down |
| `gameOver` | Impeached |

So "skip 12 months" feels fast, but you never sleep through a disaster.
