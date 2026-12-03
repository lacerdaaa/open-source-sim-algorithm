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
});
