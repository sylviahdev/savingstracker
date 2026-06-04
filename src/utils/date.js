// Local-timezone-safe date helpers. All "keys" are YYYY-MM-DD strings built
// from the *local* calendar date so a save at 11pm never lands on tomorrow.

const pad = (n) => String(n).padStart(2, '0')

export function toKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function todayKey() {
  return toKey(new Date())
}

export function fromKey(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(key, delta) {
  const d = fromKey(key)
  d.setDate(d.getDate() + delta)
  return toKey(d)
}

export function diffDays(aKey, bKey) {
  const a = fromKey(aKey)
  const b = fromKey(bKey)
  return Math.round((a - b) / 86400000)
}

export function isFuture(key) {
  return diffDays(key, todayKey()) > 0
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export const weekdayLabels = WEEKDAYS

export function monthLabel(year, month) {
  return `${MONTHS[month]} ${year}`
}

export function formatLong(key) {
  const d = fromKey(key)
  return `${WEEKDAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
}

export function formatShort(key) {
  const d = fromKey(key)
  return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`
}

// Returns weeks (Sun-first) of { key, day, inMonth } cells covering the month grid.
export function getMonthMatrix(year, month) {
  const first = new Date(year, month, 1)
  const startOffset = first.getDay() // 0 = Sunday
  const start = new Date(year, month, 1 - startOffset)
  const weeks = []
  let cursor = start
  for (let w = 0; w < 6; w++) {
    const week = []
    for (let d = 0; d < 7; d++) {
      week.push({
        key: toKey(cursor),
        day: cursor.getDate(),
        inMonth: cursor.getMonth() === month,
      })
      cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 1)
    }
    weeks.push(week)
    // stop early if the next week is entirely in the following month
    if (cursor.getMonth() !== month && cursor > new Date(year, month + 1, 0)) break
  }
  return weeks
}
