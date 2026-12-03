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
