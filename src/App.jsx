import { useState } from 'react'
import { useSavings } from './hooks/useSavings'
import { usePWAInstall } from './hooks/usePWAInstall'
import Dashboard from './components/Dashboard'
import HistoryView from './components/HistoryView'
import Charts from './components/Charts'
import BottomNav from './components/BottomNav'
import EntryModal from './components/EntryModal'
import SettingsModal from './components/SettingsModal'
import InstallPrompt from './components/InstallPrompt'
import './App.css'

export default function App() {
  const { settings, entries, stats, saveToday, setEntry, removeEntry, updateSettings } = useSavings()
  const { canInstall, installed, promptInstall } = usePWAInstall()

  const [tab, setTab] = useState('home')
  const [entryModal, setEntryModal] = useState({ open: false, date: null })
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [installDismissed, setInstallDismissed] = useState(false)

  const openEntry = (date = null) => setEntryModal({ open: true, date })
  const closeEntry = () => setEntryModal((s) => ({ ...s, open: false }))

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"
              strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 16l5-5 3 3 7-8" />
              <path d="M16 6h4v4" />
            </svg>
          </div>
          <div>
            <h1>Savings Tracker</h1>
            <p>{installed ? 'Installed · offline ready' : 'Build the habit, daily'}</p>
          </div>
        </div>
        <button type="button" className="icon-btn" aria-label="Settings" onClick={() => setSettingsOpen(true)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
            strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.2.62.78 1.05 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
        </button>
      </header>

      {!installDismissed && (
        <InstallPrompt
          canInstall={canInstall}
          onInstall={promptInstall}
          onDismiss={() => setInstallDismissed(true)}
        />
      )}

      <main className="app-main">
        {tab === 'home' && (
          <Dashboard
            settings={settings}
            entries={entries}
            stats={stats}
            onSaveToday={saveToday}
            onCustom={() => openEntry(null)}
          />
        )}
        {tab === 'history' && (
          <HistoryView settings={settings} entries={entries} onPickDate={(d) => openEntry(d)} />
        )}
        {tab === 'analytics' && <Charts entries={entries} settings={settings} />}
      </main>

      <BottomNav active={tab} onChange={setTab} />

      <EntryModal
        open={entryModal.open}
        dateKey={entryModal.date}
        entries={entries}
        settings={settings}
        onClose={closeEntry}
        onSave={setEntry}
        onDelete={removeEntry}
      />
      <SettingsModal
        open={settingsOpen}
        settings={settings}
        onClose={() => setSettingsOpen(false)}
        onSave={updateSettings}
      />
    </div>
  )
}
