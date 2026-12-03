# Plan: genetic auto-balancer

Status: **planned**, not started. Performance groundwork is done.

## Goal

Evolve the tunable numbers until the reference scenarios hit the design
targets, instead of tuning `src/config.ts` by hand.

## Steps

1. **Tuning in state:** move tunable parameters from module constants into
   `CityState.tuning` (`createCity(seed, tuning = DEFAULT_TUNING)`), one
   parameter per commit. Structural constants (world size, densities) stay const.
   Bonus: saves carry their own rules and the engine stays pure.
2. **Generic GA engine** (`src/evolution/genetic.ts`), independent of the sim:
   - genome = numbers in `[0, 1]` mapped to per-gene bounds
   - tournament selection (k = 3), elitism (top 2)
   - uniform crossover, gaussian mutation (σ ≈ 0.1, rate ≈ 1/n)
   - seeded RNG, so runs are reproducible
   - tested on a toy problem (sphere function)
3. **Fitness** = weighted penalties for every balance target missed:
   - starter town survives 60 months (also seeds 2 and 3)
   - first goal within 18 months
   - months to the next chunk at month 36 in `[8, 24]` (starter and planned)
   - planned population ≥ 1.3× starter at month 60
   - sprawl impeached for debt within 120 months
   - max taxes impeached for approval within 24 months
   - cash at month 60 ≤ 6× the next chunk cost (anti-inflation)
   - small penalty for drifting far from the current defaults
4. **CLI:** `npm run evolve -- --population 40 --generations 30 --seed 1`
   prints the fitness curve, the per-objective report and a diff against the
   defaults, and writes `tuning/evolved.json`.
5. **Docs:** README section with the learning curve.

## Candidate genes and bounds

| Gene | Bounds |
| --- | --- |
| `GROWTH_CHANCE` | 0.1 – 0.6 |
| `ABANDON_CHANCE` | 0.05 – 0.4 |
| `TAX_BASE_PER_RESIDENT` | 5 – 40 |
| `TAX_BASE_PER_JOB` | 5 – 40 |
| `UPKEEP.road` / `UPKEEP.building` | 1 – 8 / 0.2 – 4 |
| `ADMIN_COST_PER_RESIDENT` | 0.1 – 1.5 |
| `ADMIN_COST_SCALE` | 500 – 8 000 |
| `STARTING_CASH` | 2 000 – 20 000 |
| `COST.road` / `COST.zone` | 5 – 80 / 2 – 40 |
| `CHUNK_BASE_COST` | 500 – 8 000 |
| `POLLUTION_PER_INDUSTRY_DENSITY` | 3 – 25 |
| `LAND_VALUE_POLLUTION_WEIGHT` | 0.2 – 1.5 |
| `APPROVAL_PER_TAX_POINT` | 1 – 10 |

## Performance budget

One fitness evaluation simulates ~420 months.

| Version | ms per evaluation |
| --- | --- |
| `structuredClone` per month | ~1 970 |
| hand-written clone, shared empty tiles | ~610 |

Remaining hot spots: land value (~0.5 ms/month) and road access (~0.4 ms/month).
Next ideas: iterate only owned chunks, avoid per-tile neighbor arrays, and run
evaluations in `worker_threads`. Target: < 100 ms per evaluation, so 40 × 30
evaluations finish in a couple of minutes.
