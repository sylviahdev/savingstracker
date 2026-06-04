// Compact streak banner. Shows the live streak plus the personal best.
export default function StreakCounter({ streak, best, savedToday }) {
  return (
    <section className={`streak ${streak > 0 ? 'is-active' : ''}`}>
      <span className="streak-flame" aria-hidden="true">
        {streak > 0 ? '🔥' : '🌱'}
      </span>
      <div className="streak-body">
        <p className="streak-count">
          {streak > 0 ? (
            <>
              Current Streak: <strong>{streak}</strong> {streak === 1 ? 'day' : 'days'}
            </>
          ) : (
            'Start your streak today'
          )}
        </p>
        <p className="streak-sub">
          {savedToday
            ? "Nice — you've saved today ✓"
            : streak > 0
              ? 'Save today to keep it alive'
              : `Best so far: ${best} ${best === 1 ? 'day' : 'days'}`}
        </p>
      </div>
      {best > 0 && (
        <div className="streak-best">
          <span className="streak-best-num">{best}</span>
          <span className="streak-best-label">best</span>
        </div>
      )}
    </section>
  )
}
