import { GOALS, MAX_TAX } from '@city-sim/engine';
import { useGame, useStore } from '../game/useGame';
import { formatMoney, formatPercent, formatSigned } from './format';

const SECTOR_NAMES = { R: 'Residential', C: 'Commercial', I: 'Industrial' } as const;

export function PolicyPanel() {
  const store = useStore();
  const city = useGame((s) => s.city);
  const next = GOALS.find((g) => !city.goalsReached.includes(g.id));
  const net = city.stats.income - city.stats.expenses;

  return (
    <div className="side panel">
      <section>
        <h3>Taxes</h3>
        {(['R', 'C', 'I'] as const).map((zone) => (
          <label key={zone} className="slider">
            <span>{SECTOR_NAMES[zone]}</span>
            <input
              type="range"
              min={0}
              max={MAX_TAX * 100}
              step={1}
              value={Math.round(city.taxes[zone] * 100)}
              onChange={(e) => store.setTaxes({ [zone]: Number(e.target.value) / 100 })}
            />
            <output>{formatPercent(city.taxes[zone])}</output>
          </label>
        ))}
      </section>
      <section>
        <h3>Maintenance</h3>
        {(['roads', 'buildings'] as const).map((key) => (
          <label key={key} className="slider">
            <span>{key === 'roads' ? 'Roads' : 'Buildings'}</span>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={Math.round(city.budget[key] * 100)}
              onChange={(e) => store.setBudget({ [key]: Number(e.target.value) / 100 })}
            />
            <output>{formatPercent(city.budget[key])}</output>
          </label>
        ))}
      </section>
      <section>
        <h3>Last month</h3>
        <div className="row">
          <span>Income</span>
          <span className="good">{formatMoney(city.stats.income)}</span>
        </div>
        <div className="row">
          <span>Expenses</span>
          <span className="bad">{formatMoney(city.stats.expenses)}</span>
        </div>
        <div className="row">
          <span>Net</span>
          <span className={net >= 0 ? 'good' : 'bad'}>{formatSigned(net)}</span>
        </div>
      </section>
      <section>
        <h3>Next goal</h3>
        {next ? (
          <>
            <div className="row">
              <span style={{ textTransform: 'capitalize' }}>{next.id}</span>
              <span>
                {city.stats.population} / {next.population}
              </span>
            </div>
            <div className="progress">
              <div style={{ width: `${Math.min(100, (city.stats.population / next.population) * 100)}%` }} />
            </div>
            <div className="row" style={{ color: '#9a978f' }}>
              <span>Reward</span>
              <span>
                +{next.chunkPermits} land permit{next.chunkPermits > 1 ? 's' : ''}
              </span>
            </div>
          </>
        ) : (
          <div className="row">All goals reached</div>
        )}
      </section>
    </div>
  );
}
