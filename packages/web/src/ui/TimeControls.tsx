import { useEffect } from 'react';
import { useStore } from '../game/useGame';

export function TimeControls() {
  const store = useStore();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        store.advance(e.shiftKey ? 12 : 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [store]);

  return (
    <div className="time panel">
      <button className="btn primary" onClick={() => store.advance(1)} title="Space">
        +1 month
      </button>
      <button className="btn" onClick={() => store.advance(3)}>
        +3
      </button>
      <button className="btn" onClick={() => store.advance(12)} title="Shift + Space">
        +12
      </button>
    </div>
  );
}
