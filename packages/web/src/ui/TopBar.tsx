import { debtLimit, LOW_APPROVAL } from '@city-sim/engine';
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
        <button className="btn" onClick={() => confirm('Start a new city? This one will be lost.') && store.newGame()}>
          New city
        </button>
      </div>
    </div>
  );
}
