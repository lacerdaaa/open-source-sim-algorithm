import type { Zone } from '@city-sim/engine';
import { useGame } from '../game/useGame';

const COLORS: Record<Zone, string> = { R: '#8fd16a', C: '#6aaef0', I: '#f2b45a' };

/** Classic RCI meter: bars grow up for positive demand, down for negative. */
export function DemandBars() {
  const demand = useGame((s) => s.city.demand);
  return (
    <div className="rci panel" title="Demand: residential, commercial, industrial">
      {(['R', 'C', 'I'] as const).map((zone) => {
        const value = demand[zone];
        const size = Math.abs(value) * 50;
        const style = value >= 0 ? { bottom: '50%', height: `${size}%` } : { top: '50%', height: `${size}%` };
        return (
          <div key={zone} className="rci-bar">
            <div className="rci-track">
              <div className="rci-fill" style={{ ...style, background: COLORS[zone] }} />
            </div>
            <span style={{ color: COLORS[zone] }}>{zone}</span>
          </div>
        );
      })}
    </div>
  );
}
