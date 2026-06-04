// Mobile-style bottom tab bar. Icons are inline SVG so they need no assets and
// inherit currentColor for the active state.
const TABS = [
  {
    id: 'home',
    label: 'Home',
    icon: (
      <path d="M3 10.5 12 3l9 7.5M5 9.5V20h5v-6h4v6h5V9.5" />
    ),
  },
  {
    id: 'history',
    label: 'History',
    icon: (
      <>
        <rect x="3" y="4.5" width="18" height="16" rx="2.5" />
        <path d="M3 9h18M8 3v3M16 3v3" />
      </>
    ),
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: (
      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
    ),
  },
]

export default function BottomNav({ active, onChange }) {
  return (
    <nav className="bottom-nav" aria-label="Primary">
      {TABS.map((t) => (
        <button
          key={t.id}
          type="button"
          className={`nav-tab ${active === t.id ? 'is-active' : ''}`}
          onClick={() => onChange(t.id)}
          aria-current={active === t.id ? 'page' : undefined}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {t.icon}
          </svg>
          <span>{t.label}</span>
        </button>
      ))}
    </nav>
  )
}
