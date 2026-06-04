import { formatMoney } from '../utils/finance'

// Monthly target progress. Pure presentational — caller passes current/target.
export default function ProgressBar({ current, target, currency, monthName }) {
  const pct = target > 0 ? Math.min(100, (current / target) * 100) : 0
  const reached = current >= target && target > 0
  const remaining = Math.max(0, target - current)

  return (
    <section className="card progress-card">
      <div className="progress-head">
        <div>
          <p className="card-label">Monthly target · {monthName}</p>
          <p className="progress-amount">
            {formatMoney(current, currency)}
            <span className="progress-target"> / {formatMoney(target, currency)}</span>
          </p>
        </div>
        <span className={`progress-pct ${reached ? 'is-done' : ''}`}>
          {Math.round(pct)}%
        </span>
      </div>

      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className={`progress-fill ${reached ? 'is-done' : ''}`} style={{ width: `${pct}%` }} />
      </div>

      <p className="progress-foot">
        {reached
          ? '🎉 Target reached for this month!'
          : `${formatMoney(remaining, currency)} to go`}
      </p>
    </section>
  )
}
