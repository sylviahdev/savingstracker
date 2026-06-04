// Pure derivations over the entries map. Kept framework-free so they're trivial
// to reason about and unit-test.

import { todayKey, addDays, fromKey, formatShort } from './date'

export function toSortedList(entries) {
  return Object.entries(entries)
    .map(([date, v]) => ({ date, a: v.a, b: v.b, total: v.a + v.b }))
    .sort((x, y) => (x.date < y.date ? -1 : 1))
}

export function totals(entries) {
  let a = 0
  let b = 0
  for (const v of Object.values(entries)) {
    a += v.a
    b += v.b
  }
  return { a, b, total: a + b, days: Object.keys(entries).length }
}

// Consecutive days saved, ending today (or yesterday — one grace day so the
// streak doesn't read as "broken" before you've saved today).
export function currentStreak(entries) {
  const today = todayKey()
  let anchor = today
  if (!entries[today]) {
    const yesterday = addDays(today, -1)
    if (!entries[yesterday]) return 0
    anchor = yesterday
  }
  let streak = 0
  let cursor = anchor
  while (entries[cursor]) {
    streak += 1
    cursor = addDays(cursor, -1)
  }
  return streak
}

export function longestStreak(entries) {
  const keys = Object.keys(entries).sort()
  let best = 0
  let run = 0
  let prev = null
  for (const k of keys) {
    if (prev && addDays(prev, 1) === k) run += 1
    else run = 1
    if (run > best) best = run
    prev = k
  }
  return best
}

export function monthTotal(entries, year, month) {
  let a = 0
  let b = 0
  const prefix = `${year}-${String(month + 1).padStart(2, '0')}`
  for (const [date, v] of Object.entries(entries)) {
    if (date.startsWith(prefix)) {
      a += v.a
      b += v.b
    }
  }
  return { a, b, total: a + b }
}

// Cumulative running total per save date — feeds the growth area chart.
export function cumulativeSeries(entries) {
  const list = toSortedList(entries)
  let running = 0
  return list.map((e) => {
    running += e.total
    return { date: e.date, label: formatShort(e.date), total: running }
  })
}

// Account A vs B grouped by month — feeds the comparison bar chart.
export function monthlyComparison(entries, monthsBack = 6) {
  const buckets = new Map()
  for (const [date, v] of Object.entries(entries)) {
    const ym = date.slice(0, 7)
    const cur = buckets.get(ym) || { a: 0, b: 0 }
    cur.a += v.a
    cur.b += v.b
    buckets.set(ym, cur)
  }
  const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return [...buckets.entries()]
    .sort((x, y) => (x[0] < y[0] ? -1 : 1))
    .slice(-monthsBack)
    .map(([ym, v]) => {
      const [, m] = ym.split('-')
      return { label: SHORT[Number(m) - 1], a: v.a, b: v.b }
    })
}

export function formatMoney(amount, currency = 'KSh') {
  return `${currency} ${Math.round(amount).toLocaleString('en-KE')}`
}

export const relativeDayName = (key) => {
  const t = todayKey()
  if (key === t) return 'Today'
  if (key === addDays(t, -1)) return 'Yesterday'
  const d = fromKey(key)
  return d.toLocaleDateString('en-KE', { weekday: 'short', day: 'numeric', month: 'short' })
}
