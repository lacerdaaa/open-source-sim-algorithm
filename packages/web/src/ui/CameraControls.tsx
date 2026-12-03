import { useEffect } from 'react';
import { useStore } from '../game/useGame';

export function CameraControls() {
  const store = useStore();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === 'h' || e.key === 'H') store.centerCamera();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [store]);

  return (
    <div className="time panel">
      <button className="btn" onClick={() => store.centerCamera()} title="H">
        Center city
      </button>
    </div>
  );
}
