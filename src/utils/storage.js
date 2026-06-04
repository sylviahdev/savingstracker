// Single source of truth for persistence. Everything is defensive: a corrupt or
// partial localStorage payload should never crash the app — we fall back to and
// merge over sane defaults.

const STORAGE_KEY = 'savings-tracker:v1'

export const DEFAULT_SETTINGS = {
  dailyAmount: 1000,
  splitA: 500,
  splitB: 500,
  monthlyTarget: 30000,
  accountAName: 'Account A',
  accountBName: 'Account B',
  currency: 'KSh',
}

export const defaultData = () => ({
  version: 1,
  settings: { ...DEFAULT_SETTINGS },
  // entries keyed by YYYY-MM-DD -> { a, b }
  entries: {},
})

const isFiniteNumber = (v) => typeof v === 'number' && Number.isFinite(v)

function sanitizeEntries(raw) {
  const clean = {}
  if (!raw || typeof raw !== 'object') return clean
  for (const [key, value] of Object.entries(raw)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) continue
    if (!value || typeof value !== 'object') continue
    const a = isFiniteNumber(value.a) ? Math.max(0, value.a) : 0
    const b = isFiniteNumber(value.b) ? Math.max(0, value.b) : 0
    if (a === 0 && b === 0) continue
    clean[key] = { a, b }
  }
  return clean
}

export function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultData()
    const parsed = JSON.parse(raw)
    return {
      version: 1,
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
      entries: sanitizeEntries(parsed.entries),
    }
  } catch (err) {
    console.warn('Savings Tracker: could not read saved data, starting fresh.', err)
    return defaultData()
  }
}

export function save(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    return true
  } catch (err) {
    console.warn('Savings Tracker: could not persist data.', err)
    return false
  }
}

export function exportData() {
  return JSON.stringify(load(), null, 2)
}
