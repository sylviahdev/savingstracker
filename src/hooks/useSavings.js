import { useCallback, useEffect, useMemo, useState } from 'react'
import { load, save } from '../utils/storage'
import { todayKey } from '../utils/date'
import {
  totals,
  currentStreak,
  longestStreak,
  toSortedList,
} from '../utils/finance'

// Central app state. Owns the persisted data object and exposes derived stats
// plus the small set of mutations the UI needs. Persists on every change so a
// refresh never loses data.
export function useSavings() {
  const [data, setData] = useState(() => load())

  useEffect(() => {
    save(data)
  }, [data])

  // Keep tabs/windows in sync if the app is open twice.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'savings-tracker:v1') setData(load())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const setEntry = useCallback((dateKey, a, b) => {
    setData((prev) => {
      const entries = { ...prev.entries }
      if (a <= 0 && b <= 0) delete entries[dateKey]
      else entries[dateKey] = { a: Math.max(0, a), b: Math.max(0, b) }
      return { ...prev, entries }
    })
  }, [])

  const removeEntry = useCallback((dateKey) => {
    setData((prev) => {
      const entries = { ...prev.entries }
      delete entries[dateKey]
      return { ...prev, entries }
    })
  }, [])

  const saveToday = useCallback(() => {
    setData((prev) => {
      const key = todayKey()
      if (prev.entries[key]) return prev // already saved today — no double-count
      return {
        ...prev,
        entries: {
          ...prev.entries,
          [key]: { a: prev.settings.splitA, b: prev.settings.splitB },
        },
      }
    })
  }, [])

  const updateSettings = useCallback((patch) => {
    setData((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }))
  }, [])

  const stats = useMemo(() => {
    const t = totals(data.entries)
    return {
      ...t,
      streak: currentStreak(data.entries),
      best: longestStreak(data.entries),
      savedToday: Boolean(data.entries[todayKey()]),
      list: toSortedList(data.entries),
    }
  }, [data.entries])

  return {
    settings: data.settings,
    entries: data.entries,
    stats,
    saveToday,
    setEntry,
    removeEntry,
    updateSettings,
  }
}
