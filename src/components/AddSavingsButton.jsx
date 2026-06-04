import { formatMoney } from '../utils/finance'

// Primary one-tap action. Disabled (and confirmed) once today is saved.
export default function AddSavingsButton({ settings, savedToday, onSave, onCustom }) {
  const { dailyAmount, currency, splitA, splitB, accountAName, accountBName } = settings

  return (
    <div className="add-zone">
      <button
        type="button"
        className={`add-btn ${savedToday ? 'is-done' : ''}`}
        onClick={onSave}
        disabled={savedToday}
      >
        {savedToday ? (
          <>
            <span className="add-check" aria-hidden="true">✓</span>
            Saved {formatMoney(dailyAmount, currency)} today
          </>
        ) : (
          <>
            <span className="add-plus" aria-hidden="true">+</span>
            Save {formatMoney(dailyAmount, currency)} today
          </>
        )}
      </button>
      <div className="add-split-hint">
        <span>{accountAName} {formatMoney(splitA, currency)}</span>
        <span className="dot-sep">·</span>
        <span>{accountBName} {formatMoney(splitB, currency)}</span>
      </div>
      <button type="button" className="link-btn" onClick={onCustom}>
        Log a custom amount or past day
      </button>
    </div>
  )
}
