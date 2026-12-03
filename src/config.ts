// World
export const CHUNK_SIZE = 8;
export const CHUNKS_PER_SIDE = 8;
export const WORLD_SIZE = CHUNK_SIZE * CHUNKS_PER_SIDE;
/** Highway entry position inside the starting chunk (west edge, middle). */
export const ENTRY_OFFSET = { x: 0, y: 4 } as const;

// Zones
export const MAX_DENSITY = 3;
export const RESIDENTS_PER_DENSITY = 10;
export const JOBS_PER_DENSITY = { C: 6, I: 10 } as const;

// Demand
export const WORKFORCE_RATE = 0.6;
export const COMMERCE_JOBS_PER_RESIDENT = 0.25;
export const BASE_DEMAND = { R: 0.5, C: 0, I: 0.4 } as const;
export const JOB_BALANCE_WEIGHT = 0.6;
export const NEUTRAL_TAX = 0.07;
export const MAX_TAX = 0.2;
export const TAX_SENSITIVITY = 4;

// Growth and abandonment (thresholds apart on purpose: hysteresis)
export const GROWTH_THRESHOLD = 0.1;
export const GROWTH_CHANCE = 0.3;
export const ABANDON_THRESHOLD = -0.3;
export const ABANDON_CHANCE = 0.2;
export const POOR_CONDITION = 30;

// Infrastructure
export const ROAD_FAILURE_CONDITION = 20;
export const DECAY = { road: 2, building: 1.5 } as const;
export const RECOVERY = { road: 4, building: 3 } as const;

// Economy (money per month)
export const STARTING_CASH = 10_000;
export const TAX_BASE_PER_RESIDENT = 15;
export const TAX_BASE_PER_JOB = 12;
/** Residential tax base multiplier is this plus land value / 100. */
export const RESIDENTIAL_TAX_LAND_VALUE_FLOOR = 0.5;
export const UPKEEP = { road: 2, building: 1 } as const;
/** City administration cost per resident, growing with city size. */
export const ADMIN_COST_PER_RESIDENT = 0.5;
export const ADMIN_COST_SCALE = 2_000;
export const LOAN_INTEREST = 0.01;
export const SURPLUS_REPAYMENT_SHARE = 0.5;
export const DEBT_LIMIT_BASE = 5_000;
export const DEBT_LIMIT_PER_RESIDENT = 20;

// Approval
export const STARTING_APPROVAL = 60;
export const BASE_APPROVAL = 60;
export const APPROVAL_PER_TAX_POINT = 4;
export const APPROVAL_PER_CONDITION_POINT = 0.5;
/** Infrastructure condition residents consider normal; below it approval drops. */
export const APPROVAL_NEUTRAL_CONDITION = 75;
export const APPROVAL_UNEMPLOYMENT_WEIGHT = 40;
export const APPROVAL_POLLUTION_WEIGHT = 0.4;
export const APPROVAL_SMOOTHING = 0.2;
export const LOW_APPROVAL = 20;

// Defeat
export const WARNING_MONTHS = 3;
export const DEFEAT_MONTHS = 6;

// Construction costs
export const COST = { road: 10, zone: 5, bulldoze: 2 } as const;
export const CHUNK_BASE_COST = 2_000;

// Pollution
export const POLLUTION_PER_INDUSTRY_DENSITY = 10;
export const POLLUTION_RADIUS = 3;

// Land value (0 to 100)
export const LAND_VALUE_BASE = 30;
export const LAND_VALUE_PER_COMMERCE_DENSITY = 8;
export const LAND_VALUE_COMMERCE_RADIUS = 4;
export const LAND_VALUE_COMMERCE_CAP = 30;
export const LAND_VALUE_PER_HOME_DENSITY = 3;
export const LAND_VALUE_HOME_RADIUS = 3;
export const LAND_VALUE_HOME_CAP = 15;
export const LAND_VALUE_POLLUTION_WEIGHT = 0.8;

// Desirability (0 to 1)
export const MIN_DESIRABILITY_TO_GROW = 0.25;
export const ABANDON_DESIRABILITY = 0.15;
export const RESIDENTIAL_POLLUTION_PENALTY = 0.5;
export const COMMERCE_BASE_DESIRABILITY = 0.3;
export const INDUSTRY_LAND_VALUE_AVERSION = 0.5;
/** Land value needed to reach density 2 and 3 for homes and commerce. */
export const DENSITY_LAND_VALUE_STEPS = [35, 60] as const;
