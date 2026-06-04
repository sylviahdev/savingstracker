import { useMemo, useState } from 'react'
import {
  getMonthMatrix,
  monthLabel,
  weekdayLabels,
  todayKey,
  isFuture,
} from '../utils/date'
import { monthTotal, formatMoney, relativeDayName } from '../utils/finance'

// Calendar-first history. Saved days are filled + dotted; missed past days read
// muted; future days are disabled. Tapping any non-future day opens the editor.
export default function HistoryView({ entries, settings, onPickDate }) {
  const now = new Date()
  const [view, setView] = useState({ year: now.getFullYear(), month: now.getMonth() })
  const today = todayKey()

  const weeks = useMemo(() => getMonthMatrix(view.year, view.month), [view])
  const mTotal = useMemo(
    () => monthTotal(entries, view.year, view.month),
    [entries, view],
  )

  const shift = (delta) => {
    setView((v) => {
      const d = new Date(v.year, v.month + delta, 1)
      return { year: d.getFullYear(), month: d.getMonth() }
    })
  }

  const savedCount = weeks
    .flat()
    .filter((c) => c.inMonth && entries[c.key]).length

  return (
    <section className="card calendar-card">
      <div className="cal-head">
        <button type="button" className="cal-nav" aria-label="Previous month" onClick={() => shift(-1)}>‹</button>
        <div className="cal-title">
          <h2>{monthLabel(view.year, view.month)}</h2>
          <p>{savedCount} {savedCount === 1 ? 'day' : 'days'} · {formatMoney(mTotal.total, settings.currency)}</p>
        </div>
        <button type="button" className="cal-nav" aria-label="Next month" onClick={() => shift(1)}>›</button>
      </div>

      <div className="cal-grid cal-weekdays">
        {weekdayLabels.map((d) => (
          <span key={d} className="cal-weekday">{d}</span>
        ))}
      </div>

      <div className="cal-grid">
        {weeks.flat().map((cell) => {
          const saved = Boolean(entries[cell.key])
          const isToday = cell.key === today
          const future = isFuture(cell.key)
          const missed = cell.inMonth && !saved && !future
          const cls = [
            'cal-cell',
            !cell.inMonth && 'is-out',
            saved && 'is-saved',
            isToday && 'is-today',
            missed && 'is-missed',
            future && 'is-future',
          ].filter(Boolean).join(' ')

          return (
            <button
              key={cell.key}
              type="button"
              className={cls}
              disabled={future}
              onClick={() => onPickDate(cell.key)}
              aria-label={`${cell.key}${saved ? ', saved' : ''}`}
            >
              <span className="cal-day">{cell.day}</span>
              {saved && <span className="cal-dot" aria-hidden="true" />}
            </button>
          )
        })}
      </div>

      <div className="cal-legend">
        <span><i className="lg lg-saved" /> Saved</span>
        <span><i className="lg lg-missed" /> Missed</span>
        <span><i className="lg lg-today" /> Today</span>
      </div>

      <RecentList entries={entries} settings={settings} onPickDate={onPickDate} />
    </section>
  )
}

function RecentList({ entries, settings, onPickDate }) {
  const recent = useMemo(
    () =>
      Object.entries(entries)
        .sort((a, b) => (a[0] < b[0] ? 1 : -1))
        .slice(0, 5),
    [entries],
  )
  if (recent.length === 0) return null

  return (
    <div className="recent">
      <p className="recent-title">Recent activity</p>
      <ul className="recent-list">
        {recent.map(([key, v]) => (
          <li key={key}>
            <button type="button" className="recent-item" onClick={() => onPickDate(key)}>
              <span className="recent-day">{relativeDayName(key)}</span>
              <span className="recent-amt">{formatMoney(v.a + v.b, settings.currency)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
