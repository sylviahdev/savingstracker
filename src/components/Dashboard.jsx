import StatsCards from './StatsCards'
import ProgressBar from './ProgressBar'
import StreakCounter from './StreakCounter'
import AddSavingsButton from './AddSavingsButton'
import { monthTotal } from '../utils/finance'
import { monthLabel } from '../utils/date'

// Home tab: streak → stats → monthly target → primary action.
export default function Dashboard({ settings, entries, stats, onSaveToday, onCustom }) {
  const now = new Date()
  const thisMonth = monthTotal(entries, now.getFullYear(), now.getMonth())

  return (
    <div className="dashboard">
      <StreakCounter streak={stats.streak} best={stats.best} savedToday={stats.savedToday} />

      <StatsCards
        total={stats.total}
        a={stats.a}
        b={stats.b}
        days={stats.days}
        settings={settings}
      />

      <ProgressBar
        current={thisMonth.total}
        target={settings.monthlyTarget}
        currency={settings.currency}
        monthName={monthLabel(now.getFullYear(), now.getMonth()).split(' ')[0]}
      />

      <AddSavingsButton
        settings={settings}
        savedToday={stats.savedToday}
        onSave={onSaveToday}
        onCustom={onCustom}
      />
    </div>
  )
}
