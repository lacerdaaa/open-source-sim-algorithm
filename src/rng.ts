export interface Rng {
  next(): number;
  readonly state: number;
}

/**
 * Mulberry32 generator. The internal state is exposed so it can be stored
 * in the city state, keeping the simulation deterministic and serializable.
 */
export function createRng(seed: number): Rng {
  let s = seed | 0;
  return {
    next() {
      s = (s + 0x6d2b79f5) | 0;
      let r = Math.imul(s ^ (s >>> 15), 1 | s);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    },
    get state() {
      return s;
    },
  };
}
