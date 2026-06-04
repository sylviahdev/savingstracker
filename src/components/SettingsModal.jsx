import { useState } from 'react'
import Modal from './Modal'

// Edit the savings plan: the A/B split, monthly target, account labels and
// currency. The daily amount is derived from the split. The form is a child that
// only mounts while open, so it always starts from the current settings.
export default function SettingsModal({ open, settings, onClose, onSave }) {
  return (
    <Modal open={open} onClose={onClose} title="Savings plan">
      <SettingsForm settings={settings} onClose={onClose} onSave={onSave} />
    </Modal>
  )
}

function SettingsForm({ settings, onClose, onSave }) {
  const [form, setForm] = useState(settings)

  const set = (key) => (e) => {
    const value = e.target.type === 'number' ? Number(e.target.value) : e.target.value
    setForm((f) => ({ ...f, [key]: value }))
  }

  const submit = (e) => {
    e.preventDefault()
    onSave({
      ...form,
      dailyAmount: (Number(form.splitA) || 0) + (Number(form.splitB) || 0),
    })
    onClose()
  }

  return (
    <form onSubmit={submit} className="form">
      <div className="field-row">
        <label className="field">
          <span>{form.accountAName} split</span>
          <input type="number" min="0" value={form.splitA} onChange={set('splitA')} />
        </label>
        <label className="field">
          <span>{form.accountBName} split</span>
          <input type="number" min="0" value={form.splitB} onChange={set('splitB')} />
        </label>
      </div>

      <label className="field">
        <span>Monthly target</span>
        <input type="number" min="0" value={form.monthlyTarget} onChange={set('monthlyTarget')} />
      </label>

      <div className="field-row">
        <label className="field">
          <span>Account A name</span>
          <input type="text" value={form.accountAName} onChange={set('accountAName')} />
        </label>
        <label className="field">
          <span>Account B name</span>
          <input type="text" value={form.accountBName} onChange={set('accountBName')} />
        </label>
      </div>

      <label className="field">
        <span>Currency symbol</span>
        <input type="text" value={form.currency} onChange={set('currency')} maxLength={6} />
      </label>

      <p className="field-note">
        Daily total will be {form.currency} {(Number(form.splitA) || 0) + (Number(form.splitB) || 0)}
      </p>

      <div className="modal-actions">
        <button type="submit" className="btn btn-primary">Save plan</button>
      </div>
    </form>
  )
}
