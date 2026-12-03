import { describe, expect, it } from 'vitest';
import { SCENARIOS } from '../src/balance/scenarios';
import { runTimeline } from '../src/balance/timeline';

const at = (timeline: ReturnType<typeof runTimeline>, month: number) =>
  timeline.find((m) => m.month === month)!;

describe('balance: starter town', () => {
  const timeline = runTimeline(SCENARIOS.starterTown(1), 60);

  it('survives five years', () => {
    expect(timeline.at(-1)?.gameOver).toBe(false);
    expect(timeline.at(-1)?.month).toBe(60);
  });

  it('reaches the first goal within 18 months', () => {
    const hit = timeline.find((m) => m.events.some((e) => e.type === 'goalReached'));
    expect(hit?.month).toBeLessThanOrEqual(18);
  });
});

describe('balance: land pacing', () => {
  // Mekai-style "runs to afford": months of net income needed for the next chunk.
  it.each(['starterTown', 'plannedTown'] as const)('%s affords a chunk in 8-24 months', (name) => {
    const months = at(runTimeline(SCENARIOS[name](1), 36), 36).monthsToNextChunk;
    expect(months).toBeGreaterThanOrEqual(8);
    expect(months).toBeLessThanOrEqual(24);
  });
});

describe('balance: layout matters', () => {
  it('a planned layout houses more people than homes next to industry', () => {
    const planned = runTimeline(SCENARIOS.plannedTown(1), 60).at(-1)!;
    const starter = runTimeline(SCENARIOS.starterTown(1), 60).at(-1)!;
    expect(planned.population).toBeGreaterThan(starter.population);
  });
});

describe('balance: failure modes', () => {
  it('sprawl goes broke and loses the mandate', () => {
    const timeline = runTimeline(SCENARIOS.sprawl(1), 120);
    const end = timeline.at(-1)!;
    expect(end.gameOver).toBe(true);
    expect(end.events).toContainEqual(expect.objectContaining({ type: 'gameOver', reason: 'debt' }));
  });

  it('maximum taxes cost the mandate within two years', () => {
    const timeline = runTimeline(SCENARIOS.taxHike(1), 24);
    const end = timeline.at(-1)!;
    expect(end.gameOver).toBe(true);
    expect(end.events).toContainEqual(
      expect.objectContaining({ type: 'gameOver', reason: 'approval' }),
    );
  });

  it('a town cut off from the highway never grows', () => {
    const timeline = runTimeline(SCENARIOS.isolatedTown(1), 36);
    expect(Math.max(...timeline.map((m) => m.population))).toBe(0);
  });
});

describe('balance: seed robustness', () => {
  it.each([2, 3, 4, 5, 6])('starter town survives with seed %i', (seed) => {
    const end = runTimeline(SCENARIOS.starterTown(seed), 60).at(-1)!;
    expect(end.gameOver).toBe(false);
    expect(end.population).toBeGreaterThan(0);
  });
});
