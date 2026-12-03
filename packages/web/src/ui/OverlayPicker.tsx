import { useEffect } from 'react';
import type { Overlay } from '../game/store';
import { useGame, useStore } from '../game/useGame';

const OPTIONS: { value: Overlay; label: string; low?: string; high?: string; scale?: string }[] = [
  { value: 'none', label: 'Normal' },
  { value: 'pollution', label: 'Pollution', low: 'clean', high: 'toxic', scale: 'linear-gradient(90deg,#f5a524,#8b1e3f)' },
  { value: 'landValue', label: 'Land value', low: 'low', high: 'high', scale: 'linear-gradient(90deg,#e5484d,#f5d90a,#46a758)' },
  { value: 'access', label: 'Road access', low: 'cut off', high: 'connected', scale: 'linear-gradient(90deg,#e5484d 50%,#46a758 50%)' },
];

export function OverlayPicker() {
  const store = useStore();
  const overlay = useGame((s) => s.overlay);
  const active = OPTIONS.find((o) => o.value === overlay)!;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === 'h' || e.key === 'H') store.centerCamera();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [store]);
  return (
    <div className="overlays panel">
      <button className="btn" onClick={() => store.centerCamera()} title="H">
        Center city
      </button>
      {OPTIONS.map((o) => (
        <button key={o.value} className={`btn ${overlay === o.value ? 'active' : ''}`} onClick={() => store.setOverlay(o.value)}>
          {o.label}
        </button>
      ))}
      {active.scale && (
        <div className="legend">
          {active.low}
          <div className="legend-scale" style={{ background: active.scale }} />
          {active.high}
        </div>
      )}
    </div>
  );
}
