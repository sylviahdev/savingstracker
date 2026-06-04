import { useState } from 'react'
import { todayKey, formatLong, isFuture } from '../utils/date'
import { formatMoney } from '../utils/finance'
import Modal from './Modal'

// Add or edit a single day's split. Used both by the "custom amount" button and
// by tapping a day in the calendar. The form lives in a child that only mounts
// while the modal is open, so it always initialises fresh from props (no effect
// needed) — `key` also remounts it when the picked date changes.
export default function EntryModal({ open, dateKey, entries, settings, onClose, onSave, onDelete }) {
  const initialKey = dateKey || todayKey()
  return (
    <Modal open={open} onClose={onClose} title={entries[initialKey] ? 'Edit entry' : 'Add entry'}>
      <EntryForm
        key={initialKey}
        initialKey={initialKey}
        entries={entries}
        settings={settings}
        onClose={onClose}
        onSave={onSave}
        onDelete={onDelete}
      />
    </Modal>
  )
}

function EntryForm({ initialKey, entries, settings, onClose, onSave, onDelete }) {
  const existing = entries[initialKey]
  const [date, setDate] = useState(initialKey)
  const [a, setA] = useState(existing ? existing.a : settings.splitA)
  const [b, setB] = useState(existing ? existing.b : settings.splitB)

  const total = (Number(a) || 0) + (Number(b) || 0)
  const future = isFuture(date)

  const submit = (e) => {
    e.preventDefault()
    if (future) return
    onSave(date, Number(a) || 0, Number(b) || 0)
    onClose()
  }

  return (
    <form onSubmit={submit} className="form">
      <label className="field">
        <span>Date</span>
        <input
          type="date"
          value={date}
          max={todayKey()}
          onChange={(e) => setDate(e.target.value)}
        />
      </label>
      <p className="field-note">{formatLong(date)}</p>

      <div className="field-row">
        <label className="field">
          <span>{settings.accountAName}</span>
          <input type="number" min="0" inputMode="numeric" value={a}
            onChange={(e) => setA(e.target.value)} />
        </label>
        <label className="field">
          <span>{settings.accountBName}</span>
          <input type="number" min="0" inputMode="numeric" value={b}
            onChange={(e) => setB(e.target.value)} />
        </label>
      </div>

      <div className="quick-fill">
        <button type="button" onClick={() => { setA(settings.splitA); setB(settings.splitB) }}>
          Default split
        </button>
        <button type="button" onClick={() => { setA(settings.dailyAmount); setB(0) }}>
          All to {settings.accountAName}
        </button>
        <button type="button" onClick={() => { setA(0); setB(settings.dailyAmount) }}>
          All to {settings.accountBName}
        </button>
      </div>

      <p className="entry-total">Total: <strong>{formatMoney(total, settings.currency)}</strong></p>
      {future && <p className="field-error">You can’t log a future date.</p>}

      <div className="modal-actions">
        {existing && (
          <button type="button" className="btn btn-danger"
            onClick={() => { onDelete(date); onClose() }}>
            Delete
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={future || total <= 0}>
          {existing ? 'Save changes' : 'Add entry'}
        </button>
      </div>
    </form>
  )
}
