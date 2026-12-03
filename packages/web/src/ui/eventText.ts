import { GOALS, type SimEvent } from '@city-sim/engine';
import { formatDate } from './format';

export interface EventMessage {
  title: string;
  body: string;
  tone: 'good' | 'warn' | 'bad';
}

/** Player-facing text for a simulation event. */
export function describeEvent(event: SimEvent): EventMessage {
  switch (event.type) {
    case 'goalReached': {
      const goal = GOALS.find((g) => g.id === event.goalId);
      const permits = goal?.chunkPermits ?? 0;
      return {
        title: `Your city is now a ${event.goalId}!`,
        body: `You earned ${permits} land permit${permits === 1 ? '' : 's'}. Use the Buy land tool to expand next to your city.`,
        tone: 'good',
      };
    }
    case 'warning':
      return event.reason === 'debt'
        ? {
            title: 'The council is worried about debt',
            body: 'Debt has been over the limit for 3 months. Three more and you will be impeached. Cut costs or raise taxes.',
            tone: 'warn',
          }
        : {
            title: 'Approval is collapsing',
            body: 'Approval has been under 20% for 3 months. Three more and you will be impeached. Lower taxes, fix roads, fight pollution.',
            tone: 'warn',
          };
    case 'collapse':
      return {
        title: 'A building collapsed',
        body: `Neglected for too long, a building fell down in ${formatDate(event.month)}. Raise the building maintenance budget.`,
        tone: 'bad',
      };
    case 'gameOver':
      return {
        title: 'You have been impeached',
        body:
          event.reason === 'debt'
            ? 'Six straight months over the debt limit. The city is bankrupt.'
            : 'Six straight months under 20% approval. The people have spoken.',
        tone: 'bad',
      };
  }
}
