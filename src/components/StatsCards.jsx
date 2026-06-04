import { formatMoney } from '../utils/finance'

// The three headline numbers: total balance (hero) + the two account cards.
export default function StatsCards({ total, a, b, days, settings }) {
  const { currency, accountAName, accountBName } = settings

  return (
    <div className="stats">
      <section className="card balance-card">
        <p className="card-label">Total balance</p>
        <p className="balance-value">{formatMoney(total, currency)}</p>
        <p className="balance-meta">
          {days} {days === 1 ? 'day' : 'days'} saved
        </p>
      </section>

      <div className="account-grid">
        <section className="card account-card account-a">
          <div className="account-dot" aria-hidden="true" />
          <p className="card-label">{accountAName}</p>
          <p className="account-value">{formatMoney(a, currency)}</p>
        </section>

        <section className="card account-card account-b">
          <div className="account-dot" aria-hidden="true" />
          <p className="card-label">{accountBName}</p>
          <p className="account-value">{formatMoney(b, currency)}</p>
        </section>
      </div>
    </div>
  )
}
