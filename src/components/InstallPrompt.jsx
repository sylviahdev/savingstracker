// Dismissible "Install App" banner shown only when the browser offers it.
export default function InstallPrompt({ canInstall, onInstall, onDismiss }) {
  if (!canInstall) return null
  return (
    <div className="install-banner">
      <div className="install-icon" aria-hidden="true">⬇️</div>
      <div className="install-text">
        <p className="install-title">Install Savings Tracker</p>
        <p className="install-sub">Add to your home screen for one-tap saving, offline.</p>
      </div>
      <div className="install-actions">
        <button type="button" className="btn btn-primary btn-sm" onClick={onInstall}>Install</button>
        <button type="button" className="install-x" aria-label="Dismiss" onClick={onDismiss}>✕</button>
      </div>
    </div>
  )
}
