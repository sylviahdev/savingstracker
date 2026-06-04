import { useMemo } from 'react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { cumulativeSeries, monthlyComparison, formatMoney } from '../utils/finance'

const A_COLOR = '#6366f1'
const B_COLOR = '#22c55e'
const compact = (n) => {
  if (n >= 1000) return `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k`
  return `${n}`
}

function ChartTooltip({ active, payload, label, currency }) {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tip">
      <p className="chart-tip-label">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.color || p.fill }}>
          {p.name}: {formatMoney(p.value, currency)}
        </p>
      ))}
    </div>
  )
}

export default function Charts({ entries, settings }) {
  const growth = useMemo(() => cumulativeSeries(entries), [entries])
  const comparison = useMemo(() => monthlyComparison(entries), [entries])
  const hasData = growth.length > 0

  if (!hasData) {
    return (
      <section className="card empty-state">
        <span className="empty-emoji" aria-hidden="true">📈</span>
        <p className="empty-title">No analytics yet</p>
        <p className="empty-sub">Save for a few days and your growth charts will appear here.</p>
      </section>
    )
  }

  return (
    <div className="charts">
      <section className="card chart-card">
        <p className="card-label">Savings growth</p>
        <p className="chart-hint">Cumulative total over time</p>
        <div className="chart-box">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={growth} margin={{ top: 8, right: 6, left: -8, bottom: 0 }}>
              <defs>
                <linearGradient id="growthFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={A_COLOR} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={A_COLOR} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--grid)" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                tickLine={false} axisLine={false} minTickGap={24} />
              <YAxis tickFormatter={compact} tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                tickLine={false} axisLine={false} width={40} />
              <Tooltip content={<ChartTooltip currency={settings.currency} />} />
              <Area type="monotone" dataKey="total" name="Total" stroke={A_COLOR}
                strokeWidth={2.5} fill="url(#growthFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="card chart-card">
        <p className="card-label">{settings.accountAName} vs {settings.accountBName}</p>
        <p className="chart-hint">Monthly contributions</p>
        <div className="chart-box">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparison} margin={{ top: 8, right: 6, left: -8, bottom: 0 }} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--grid)" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                tickLine={false} axisLine={false} />
              <YAxis tickFormatter={compact} tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                tickLine={false} axisLine={false} width={40} />
              <Tooltip cursor={{ fill: 'var(--grid)', opacity: 0.4 }}
                content={<ChartTooltip currency={settings.currency} />} />
              <Legend wrapperStyle={{ fontSize: 12 }} iconType="circle" />
              <Bar dataKey="a" name={settings.accountAName} fill={A_COLOR} radius={[4, 4, 0, 0]} />
              <Bar dataKey="b" name={settings.accountBName} fill={B_COLOR} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  )
}
