import { useState } from 'react';
import { useGame } from '../game/useGame';

/** First-time instructions; hides once dismissed or once the player has built something. */
export function StartTip() {
  const [dismissed, setDismissed] = useState(false);
  const built = useGame((s) => s.city.tiles.some((t) => t.kind === 'zone'));
  if (dismissed || built) return null;
  return (
    <div className="tip panel">
      <strong>Welcome, mayor.</strong> Your city starts at the highway on the west edge.
      <ol>
        <li>Draw a <strong>road</strong> (2) out from the highway.</li>
        <li>Paint <strong>homes</strong> (3), <strong>shops</strong> (4) and <strong>industry</strong> (5) along it. Keep industry away from homes: smog drives people out.</li>
        <li>Press <strong>Space</strong> to advance a month (Shift + Space for a year).</li>
      </ol>
      Right-drag to pan, scroll to zoom, H to recenter. Hit population goals to unlock new land.
      <div style={{ textAlign: 'right', marginTop: 8 }}>
        <button className="btn" onClick={() => setDismissed(true)}>
          Got it
        </button>
      </div>
    </div>
  );
}
