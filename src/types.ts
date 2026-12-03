export type Zone = 'R' | 'C' | 'I';

export type Tile =
  | { kind: 'empty' }
  | { kind: 'road'; condition: number }
  | { kind: 'zone'; zone: Zone; density: number; condition: number };

export interface Point {
  x: number;
  y: number;
}

export type ZoneRecord<T> = Record<Zone, T>;

/** Tax rate per sector, from 0 to MAX_TAX. */
export type Taxes = ZoneRecord<number>;

/** Maintenance funding as a fraction of the ideal amount (0 to 1). */
export interface Budget {
  roads: number;
  buildings: number;
}

/** Demand per sector, from -1 (shrinking) to 1 (growing). */
export type Demand = ZoneRecord<number>;

export interface CityStats {
  population: number;
  jobsC: number;
  jobsI: number;
  income: number;
  expenses: number;
}

export type DefeatReason = 'debt' | 'approval';

export type SimEvent =
  | { type: 'goalReached'; goalId: string; month: number }
  | { type: 'warning'; reason: DefeatReason; month: number }
  | { type: 'collapse'; x: number; y: number; month: number }
  | { type: 'gameOver'; reason: DefeatReason; month: number };

export interface CityState {
  month: number;
  tiles: Tile[];
  /** Highway tile connecting the city to the outside world. */
  entry: Point;
  roadAccess: boolean[];
  /** Pollution per tile, from 0 to 100. */
  pollution: number[];
  /** Land value per tile, from 0 to 100. */
  landValue: number[];
  ownedChunks: boolean[];
  chunkPermits: number;
  cash: number;
  debt: number;
  taxes: Taxes;
  budget: Budget;
  demand: Demand;
  approval: number;
  stats: CityStats;
  monthsOverDebtLimit: number;
  monthsLowApproval: number;
  goalsReached: string[];
  rngState: number;
  gameOver: boolean;
}

export type ActionResult = { ok: true; state: CityState } | { ok: false; reason: string };
