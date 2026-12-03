import { useGame, useStore } from '../game/useGame';
import { describeEvent } from './eventText';

const TONE_COLOR = { good: '#8fd16a', warn: '#ffd166', bad: '#ff7b72' } as const;

export function EventModal() {
  const store = useStore();
  const events = useGame((s) => s.events);
  const gameOver = useGame((s) => s.city.gameOver);
  if (events.length === 0) return null;

  // Several collapses in one month read as one message.
  const messages = events
    .map(describeEvent)
    .filter((m, i, all) => all.findIndex((o) => o.title === m.title) === i);

  return (
    <div className="modal-backdrop" onClick={() => !gameOver && store.dismissEvents()}>
      <div className="modal panel" onClick={(e) => e.stopPropagation()}>
        {messages.map((m) => (
          <div key={m.title}>
            <h2 style={{ color: TONE_COLOR[m.tone] }}>{m.title}</h2>
            <p>{m.body}</p>
          </div>
        ))}
        <div className="actions">
          {gameOver ? (
            <button className="btn primary" onClick={() => store.newGame()}>
              New city
            </button>
          ) : (
            <button className="btn primary" onClick={() => store.dismissEvents()} autoFocus>
              Continue
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
