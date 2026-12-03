import { debtLimit, LOW_APPROVAL } from '@city-sim/engine';
import { useEffect, useState } from 'react';
import { useGame, useStore } from '../game/useGame';
import { formatDate, formatMoney, formatSigned } from './format';

export function TopBar() {
  const store = useStore();
  const city = useGame((s) => s.city);
  const net = city.stats.income - city.stats.expenses;
  const approvalClass = city.approval < LOW_APPROVAL ? 'bad' : city.approval < 40 ? 'warn' : 'good';
  const debtClass = city.debt > debtLimit(city) ? 'bad' : 'warn';

  return (
    <div className="hud-top panel">
      <div className="stat">
        <span className="stat-label">Date</span>
        <span className="stat-value">{formatDate(city.month)}</span>
      </div>
      <div className="stat">
        <span className="stat-label">Cash</span>
        <span className="stat-value">{formatMoney(city.cash)}</span>
        <span className={`stat-sub ${net >= 0 ? 'good' : 'bad'}`}>{formatSigned(net)}/mo</span>
      </div>
      {city.debt > 0 && (
        <div className="stat">
          <span className="stat-label">Debt</span>
          <span className={`stat-value ${debtClass}`}>{formatMoney(city.debt)}</span>
          <span className="stat-sub">limit {formatMoney(debtLimit(city))}</span>
        </div>
      )}
      <div className="stat">
        <span className="stat-label">Population</span>
        <span className="stat-value">{city.stats.population.toLocaleString('en-US')}</span>
        <span className="stat-sub">{(city.stats.jobsC + city.stats.jobsI).toLocaleString('en-US')} jobs</span>
      </div>
      <div className="stat">
        <span className="stat-label">Approval</span>
        <span className={`stat-value ${approvalClass}`}>{Math.round(city.approval)}%</span>
      </div>
      <div className="stat" style={{ justifyContent: 'center' }}>
        <NewCityButton onConfirm={() => store.newGame()} />
      </div>
    </div>
  );
}

/** Two-step button: the first click asks, the second (within 3 s) confirms. */
function NewCityButton({ onConfirm }: { onConfirm: () => void }) {
  const [asking, setAsking] = useState(false);
  useEffect(() => {
    if (!asking) return;
    const timer = setTimeout(() => setAsking(false), 3000);
    return () => clearTimeout(timer);
  }, [asking]);
  return (
    <button
      className={`btn ${asking ? 'primary' : ''}`}
      onClick={() => {
        if (asking) onConfirm();
        setAsking(!asking);
      }}
    >
      {asking ? 'Sure? Click again' : 'New city'}
    </button>
  );
}
