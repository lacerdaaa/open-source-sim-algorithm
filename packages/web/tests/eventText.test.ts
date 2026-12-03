import { describe, expect, it } from 'vitest';
import { describeEvent } from '../src/ui/eventText';

describe('describeEvent', () => {
  it('celebrates goals with the permit count', () => {
    const msg = describeEvent({ type: 'goalReached', goalId: 'hamlet', month: 5 });
    expect(msg.tone).toBe('good');
    expect(msg.body).toContain('1 land permit');
  });

  it('explains warnings and defeats', () => {
    expect(describeEvent({ type: 'warning', reason: 'debt', month: 3 }).tone).toBe('warn');
    expect(describeEvent({ type: 'gameOver', reason: 'approval', month: 9 }).title).toContain('impeached');
  });
});
