# 🏙️ open-source-sim-algorithm

**A deterministic, turn-based city simulation engine written in TypeScript, with an isometric web client.**

**[▶ Play in the browser](https://lacerdaaa.github.io/open-source-sim-algorithm/)**

![Isometric client](docs/screenshot.png)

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
- **Data-driven:** every number that shapes the game lives in one file, [`packages/engine/src/config.ts`](packages/engine/src/config.ts).
- **Balance-tested:** the intended gameplay outcomes ("sprawl goes broke", "layout matters") are locked in by automated tests.
- **Playable:** an isometric PixiJS + React client lives in [`packages/web`](packages/web).

---

## Table of contents

1. [Quick start](#quick-start)
1. [Isometric client](#isometric-client)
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
npm test            # engine + web tests, including balance scenarios
npm run typecheck
npm run balance     # prints how each reference city evolves over time
npm run dev -w @city-sim/web   # play in the browser at localhost:5173
```

The repo is an npm workspaces monorepo:

| Package | What it is |
| --- | --- |
| [`packages/engine`](packages/engine) | The simulation: pure TypeScript, no DOM |
| [`packages/web`](packages/web) | Isometric client: React for the HUD, PixiJS (WebGL) for the map |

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

## Isometric client

The web client is a thin layer over the engine: it keeps a `CityState` in a tiny store, calls engine actions, and draws whatever state comes back.

**Controls**

| Input | Action |
| --- | --- |
| `1`–`7` | Pan, road, residential, commercial, industrial, bulldoze, buy land |
| Left drag | Use the tool: roads follow an L path, zones and bulldozing fill a rectangle |
| Right / middle drag | Pan |
| Wheel | Zoom toward the cursor |
| `Space` / `Shift + Space` | Advance 1 month / 12 months |
| `H` | Center the camera on the city |
| `Esc` | Back to pan |

**How it renders**

- **Projection:** 2:1 isometric diamonds (64 × 32 px). `tileToScreen` and its inverse `screenToTile` are plain math with unit tests, which also handles mouse picking.
- **Procedural buildings:** no sprites. Each building is an extruded diamond (a *prism*) with three shaded faces. Height comes from density, footprint varies with a per-tile hash, homes get pitched roofs, towers get window bands, and factories get chimneys.
- **Painter's algorithm:** buildings are sorted by `x + y` so the ones in front are drawn last.
- **Layers:** ground → roads and lots → data overlay → buyable land → buildings → smoke → tool preview.
- **Overlays:** pollution, land value and road access are drawn straight from the engine's per-tile layers.
- **Animation:** building heights ease toward their target when a zone grows or empties, and chimneys puff smoke at a rate tied to density.

**Deploy**

Every push to `main` runs [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml): typecheck, tests, build, then publish `packages/web/dist` to GitHub Pages. The build uses a relative base path, so it works under `/<repo>/`.

**Builds**

```sh
npm run build -w @city-sim/web            # regular static build
npm run build:single -w @city-sim/web     # one self-contained index.html
npm run build:artifact -w @city-sim/web   # one index.html, libraries from a CDN via an import map
```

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

Each step is a small pure-ish function in [`packages/engine/src/systems/`](packages/engine/src/systems). They mutate only the cloned state they receive, so they're trivial to unit test in isolation.

### Advancing multiple months

`advance(state, n)` calls `simulateMonth` up to `n` times and **stops early** when something happens that the player should react to:

| Event | Meaning |
| --- | --- |
| `goalReached` | Population milestone hit, new land permits granted |
| `warning` | 3rd straight month over the debt limit or under 20% approval |
| `collapse` | A building hit 0% condition and fell down |
| `gameOver` | Impeached |

So "skip 12 months" feels fast, but you never sleep through a disaster.

---

## Algorithms

### 1. Road connectivity: breadth-first flood fill

A zone only "exists" economically if trucks, workers and customers can reach it from the outside world. Every month:

1. Start a BFS at the **highway entry**.
2. Expand to orthogonal neighbors that are **usable roads** (`condition ≥ 20`).
3. A zone has `roadAccess` if any of its 4 neighbors was reached.

```
 H═══════╗          H = highway entry
 R R R C ║  ✅       ═ = usable road
         ╬═══       ╬ = broken road (condition < 20) → the BFS stops here
         ║ R R  ❌   those homes are cut off and will slowly be abandoned
```

This one rule creates a lot of gameplay. A single neglected road can disconnect a whole neighborhood, and a town painted next to a road that goes nowhere never grows at all. Cost: `O(tiles)` per month.

### 2. Influence fields: the shared building block

Pollution and land value are both **fields**: values that spread from sources to nearby tiles. They use one helper, `spreadField(sources, radius)`, which spreads each source over a diamond (Manhattan distance) with **linear falloff**:

```
contribution = amount × (1 − distance / (radius + 1))      for distance ≤ radius
```

With `radius = 3`, a source contributes 100% on its own tile, then 75%, 50% and 25%, then nothing:

```
            25
        25  50  25
    25  50  75  50  25
25  50  75 100  75  50  25
    25  50  75  50  25
        25  50  25
            25
```

Overlapping sources add up. Cost: `O(sources × radius²)`, which is cheap enough to recompute every month.

### 3. Pollution

Every occupied industrial tile is a source of `10 × density`, spread over radius 3 and capped at 100.

Industry doesn't care about pollution, but everyone else does: it lowers land value, scares off residents, and hurts approval.

### 4. Land value (0–100)

Land value is the engine's notion of *"how nice is it to be here"*:

```
landValue = clamp(
    30                                   // base
  + min(30, commerceField)               // shops nearby: 8 × density, radius 4
  + min(15, homesField)                  // established neighborhood: 3 × density, radius 3
  − 0.8 × pollution
, 0, 100)
```

The caps stop a single giant mall from making the whole map premium. Land value then feeds three things: what density a zone can reach, how desirable a tile is, and how much residents pay in taxes.

### 5. RCI demand

Demand answers *"does the city want more of this sector?"* on a −1…1 scale. The three sectors feed each other, which creates natural growth cycles:

```mermaid
flowchart LR
    R[🏠 Residents] -- need jobs --> I[🏭 Industry]
    R -- need shops --> C[🛍️ Commerce]
    I -- jobs attract --> R
    C -- jobs attract --> R
```

```
workers          = population × 0.6
jobBalance       = clamp((jobs − workers) / max(workers, 20), −1, 1)
commerceBalance  = clamp((population × 0.25 − commerceJobs) / max(population × 0.25, 5), −1, 1)
taxPenalty(t)    = (t − 7%) × 4

demand.R = 0.5 + 0.6 × jobBalance      − taxPenalty(tax.R)
demand.C = 0.0 +       commerceBalance − taxPenalty(tax.C)
demand.I = 0.4 − 0.6 × jobBalance      − taxPenalty(tax.I)
```

- An empty city wants homes and factories, but no shops: there are no customers yet.
- Too many residents and not enough jobs make industry demand rise and residential demand fall.
- Shops follow people.
- Every point of tax above 7% pushes demand down. At 20%, nobody wants to move in.

### 6. Desirability & density caps

Demand says *how much* the city wants a sector. **Desirability** (0–1) says *where* that growth should happen, and each sector has its own taste:

| Sector | Formula | Personality |
| --- | --- | --- |
| 🏠 R | `LV/100 × (1 − 0.5 × pollution/100)` | Wants nice land, hates smog (counted twice: once through land value, once directly) |
| 🛍️ C | `0.3 + 0.7 × LV/100` | Prefers nice areas, but will open a corner store anywhere |
| 🏭 I | `1 − 0.5 × LV/100` | Prefers cheap land and ignores pollution |

Homes and shops also have a **density cap** driven by land value. Industry can always reach density 3.

| Land value | < 35 | 35–59 | ≥ 60 |
| --- | --- | --- | --- |
| Max density (R/C) | 1 | 2 | 3 |

So the path to a dense downtown is: put commerce nearby, keep industry far away, and let the neighborhood mature.

### 7. Growth & abandonment (with hysteresis)

Each month, every zone tile rolls the dice.

**Growth.** A tile gains +1 density with probability:

```
P(grow) = demand × desirability × 0.3
```

It only rolls if **all** of these hold:

- it has road access
- density is below its land-value cap
- the building isn't in poor condition (≥ 30%)
- demand > 0.1
- desirability ≥ 0.25

> *Example:* a home tile with land value 50 and no pollution has desirability 0.5. With residential demand 0.6 it grows with a 9% chance per month, so about once a year.

**Abandonment.** An occupied tile loses 1 density with a **20% chance** if **any** of these holds:

- no road access
- demand < −0.3
- condition < 30%
- desirability < 0.15
- density above its cap (land value dropped)

**Why the thresholds are far apart.** Growth starts above +0.1 demand and abandonment only below −0.3. In the gap between them, buildings just stay put. Without that dead band, a tile sitting right at a single threshold would flicker every month between growing and emptying. The same idea is used in thermostats.

```
 demand  −1 ────────── −0.3 ──────────── +0.1 ────────── +1
          │  abandon    │     stable      │     grow      │
```

The randomness is deliberate: a perfectly zoned street fills in over months, with a natural staggered look, instead of everything popping up at once.

### 8. Decay, maintenance & collapse

Infrastructure wears out every month, and the maintenance budget (0–100% per sector) fixes it:

```
road.condition     += −2   + 4 × budget.roads
building.condition += −1.5 + 3 × budget.buildings
```

That puts the break-even point at **50% funding**. Above it, things recover. Below it, they slowly rot, and the consequences cascade:

| Condition | Effect |
| --- | --- |
| Road < 20% | Road is unusable: BFS stops, neighborhoods get cut off |
| Building < 30% | Stops growing, starts being abandoned |
| Building = 0% | 💥 Collapse: density drops to 0 and a `collapse` event fires |

The highway entry never decays: it's maintained by the "state government".

### 9. Budget

```
income   = Σ(home tiles) density × 10 × 15 × (0.5 + LV/100) × tax.R
         + commerceJobs × 12 × tax.C
         + industryJobs × 12 × tax.I

expenses = roads     × 3 × budget.roads
         + buildings × 1 × budget.buildings
         + population × 0.4 × (1 + population / 2000)     // administration
         + debt × 1%                                      // interest
```

- **Residents on valuable land pay more.** A home with land value 90 yields 2.8× as much as one with land value 0. Good urban planning pays for itself.
- **Administration is superlinear.** Each resident costs a bit more in a bigger city. That keeps money from piling up endlessly as the city grows.
- **Automatic loans.** If cash goes negative, the gap becomes debt instead of a hard stop. Afterwards, 50% of every monthly surplus goes to repaying it.
- **Debt limit** = `5 000 + 20 × population`. A bigger city is allowed to borrow more.

### 10. Approval

Approval doesn't jump. It **drifts** toward a target using exponential smoothing:

```
target = 60
       − 5   × (average tax % − 7)
       + 0.5 × (average infrastructure condition − 75)
       − 40  × unemployment rate
       − 0.4 × residents' average pollution exposure

approval += (target − approval) × 0.2
```

With a smoothing factor of 0.2, approval covers about 90% of the distance to its target in roughly 10 months. Players feel the trend and have time to react; one bad month doesn't end the game.

Pollution exposure is weighted by where people actually live: smog over an empty field doesn't hurt approval, but smog over a dense neighborhood does.

### 11. Goals & expansion

| Goal | Population | Land permits |
| --- | --- | --- |
| hamlet | 50 | +1 |
| village | 200 | +1 |
| town | 600 | +2 |
| city | 1 500 | +2 |
| metropolis | 4 000 | +3 |

To buy a chunk you need **all three**: a permit, a chunk adjacent to land you already own, and the cash. The cost doubles with each purchase. This gates expansion on both progress and money.

### 12. Defeat

Two independent counters track consecutive bad months:

```
over debt limit  → monthsOverDebtLimit++   (reset to 0 on a good month)
approval < 20%   → monthsLowApproval++

month 3 → ⚠️ warning event (stops a multi-month advance)
month 6 → 🏛️ impeached: gameOver
```

---

## Economy & balancing

The economy follows the **faucet / sink** model from [Mekai Games' devlog on balancing a game economy](https://mekaigames.com/pt-br/devlog/balance-game-economy-spreadsheet). Faucets put money in, sinks take it out, and if faucets win for too long the cash pile grows without bound and every price in the game stops meaning anything.

| 🚰 Faucets (money in) | 🕳️ Sinks (money out) |
| --- | --- |
| Residential tax (scaled by land value) | Road & building upkeep |
| Commercial tax per job | Administration (superlinear in population) |
| Industrial tax per job | Construction: road 25, zone 10, bulldoze 5 |
| | Land chunks: 2 000 × 2ⁿ |
| | Loan interest: 1% per month |

### The pacing metric

The devlog's key idea is to measure **"runs to afford"**: how much play the next upgrade takes. Here that becomes:

```
monthsToNextChunk = nextChunkCost / monthlyNetIncome
```

The target band is **8–24 months** for a healthy town. Below that, expansion is trivial. Above it, the player hits a wall.

### Reference scenarios

[`packages/engine/src/balance/scenarios.ts`](packages/engine/src/balance/scenarios.ts) builds five reference cities using the real player actions, so construction costs count. [`packages/engine/src/balance/timeline.ts`](packages/engine/src/balance/timeline.ts) plays them month by month. Current results (`npm run balance`):

| Scenario | What it is | Outcome |
| --- | --- | --- |
| `starterTown` | Homes across the street from factories | 130 pop, ~13 months per chunk, never quite gets dense |
| `plannedTown` | Homes by the entry, shops in the middle, industry in a far corner | **220 pop**, reaches *village* at month 37, ~12 months per chunk |
| `sprawl` | Roads everywhere, almost no zones | Cash runs out at month ~48, debt warning at 94, **impeached at month 97** |
| `taxHike` | Starter town at 20% tax | Nobody moves in, **impeached for low approval at month 12** |
| `isolatedTown` | Zones along a road that never reaches the highway | **0 residents, forever** |

### Balance tests

These outcomes aren't just documented, they're **asserted** in [`tests/balance.test.ts`](packages/engine/tests/balance.test.ts):

- the starter town survives 5 years and hits its first goal within 18 months
- buying a chunk takes 8–24 months of income
- a planned layout outgrows homes built next to industry
- sprawl ends in debt impeachment
- maximum taxes end in approval impeachment
- disconnected towns never grow
- the starter town survives across several random seeds

If a tuning change breaks the intended game feel, CI goes red.

### Before vs after the rebalance

| Metric | v1 | Now |
| --- | --- | --- |
| Months to afford a chunk (mature town) | 4 | 12–14 |
| Starter town cash at year 5 | 33 000 | 11 000 |
| Sprawl | survived forever | impeached at month 97 |
| Max taxes | survived forever | impeached at month 12 |
| Planned layout vs homes next to industry | same | +70% population |

---

## Design principles

**Determinism.** Randomness comes from a seeded Mulberry32 generator, and its internal state is stored *in the city state* (`rngState`). Saving a game is `JSON.stringify(city)`. Reproducing a player's bug report means replaying their seed and actions. Tests can assert exact outcomes.

**Immutability at the boundary.** `simulateMonth` and every action `structuredClone` the input and return a new state. Inside a tick, systems mutate the clone freely, which keeps them fast and simple. Callers never see a half-updated city, and you get undo/redo and replays for free.

**Turn-based, no frame time.** A month is the atomic unit. Nothing depends on wall-clock time or frame rate. "Advance 12 months" is literally a loop.

**Small systems, fixed order.** Each concern (connectivity, pollution, demand, …) is one file with one job. The tick in [`packages/engine/src/simulate.ts`](packages/engine/src/simulate.ts) is a readable list of calls, and reordering or adding a system is a one-line change.

**Errors as data.** Actions return `{ ok: false, reason }` instead of throwing, so a UI can show "Not enough money" without try/catch.

**Config over code.** Every tunable number lives in [`packages/engine/src/config.ts`](packages/engine/src/config.ts). Tests reference those constants instead of hard-coding values, so tuning rarely breaks unit tests. The balance tests catch the cases where it should.

---

## Project structure

```
packages/
├── engine/
│   ├── src/
│   │   ├── config.ts           # every tunable number
│   │   ├── types.ts            # Tile, CityState, SimEvent, ActionResult…
│   │   ├── state.ts            # createCity, cloneCity, grid & chunk helpers
│   │   ├── rng.ts              # seeded Mulberry32
│   │   ├── fields.ts           # spreadField: radial influence with falloff
│   │   ├── simulate.ts         # simulateMonth: the tick pipeline
│   │   ├── advance.ts          # multi-month advance with interruptions
│   │   ├── index.ts            # public api
│   │   ├── systems/            # connectivity, pollution, landValue, demand, growth…
│   │   ├── actions/            # build, policy, land
│   │   └── balance/            # reference scenarios + timeline metrics
│   ├── scripts/balance-report.ts
│   └── tests/
└── web/
    ├── src/
    │   ├── iso/projection.ts   # tile ↔ screen math
    │   ├── render/             # CityRenderer, buildings, camera, input, overlays
    │   ├── game/               # store, tools, drag shapes
    │   ├── components/MapView.tsx
    │   └── ui/                 # top bar, toolbar, policy panel, RCI, events…
    └── tests/
docs/
├── auto-balancer-plan.md
└── screenshot.png
```

---

## Tuning guide

Want a different game feel? These are the knobs that matter most:

| I want… | Change |
| --- | --- |
| Faster / slower growth overall | `GROWTH_CHANCE` |
| A tighter budget | `TAX_BASE_PER_*` ↓ or `UPKEEP` ↑ |
| Big cities to get harder | `ADMIN_COST_SCALE` ↓ (stronger superlinear cost) |
| Players to care less about smog | `POLLUTION_PER_INDUSTRY_DENSITY` ↓ or `LAND_VALUE_POLLUTION_WEIGHT` ↓ |
| Downtowns easier to reach | `DENSITY_LAND_VALUE_STEPS` ↓ |
| Neglect to bite harder | `DECAY` ↑ or `ROAD_FAILURE_CONDITION` ↑ |
| A more forgiving mayor job | `DEFEAT_MONTHS` ↑ or `LOW_APPROVAL` ↓ |
| Expansion to be slower | `CHUNK_BASE_COST` ↑ or fewer `chunkPermits` in `GOALS` |

Workflow: change a number → `npm run balance` → check the tables → `npm test`. The balance tests will tell you if you broke a core promise of the game.

> Treat the scenarios as a way to catch **2× and 10× mistakes**, not to pick final values. Real players play differently from scripted cities, so playtest with people who aren't you.

---

## Roadmap

- [ ] **Late-game sink:** expensive landmark projects (stadium, metro) so cash doesn't pile up once all land is bought
- [ ] **Services:** power, water, police and health, each with coverage fields that feed desirability
- [ ] **Traffic:** road load from commuting, with congestion reducing land value
- [ ] **Parks:** cheap land value boosters
- [ ] **Commute distance:** jobs only count if reachable within N road tiles
- [ ] **Events:** fires, floods, elections
- [x] **UI:** isometric renderer, tools, HUD, overlays, events
- [ ] **Genetic auto-balancer:** see [`docs/auto-balancer-plan.md`](docs/auto-balancer-plan.md)
- [ ] **Save / load** to local storage
- [ ] **Camera rotation** in 90° steps
- [ ] **Performance:** recompute heavy fields every N months on big maps

---

## License

MIT
