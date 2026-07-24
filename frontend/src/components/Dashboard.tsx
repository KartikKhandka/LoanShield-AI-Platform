import { useState, useEffect } from 'react'
import type { DashboardMetrics } from '../types'
import { motion, animate } from 'framer-motion'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

function AnimatedCounter({ value, prefix = "", suffix = "", decimals = 0 }: { value: number; prefix?: string; suffix?: string; decimals?: number }) {
  const [displayValue, setDisplayValue] = useState(0)

  useEffect(() => {
    const controls = animate(0, value, {
      duration: 1.8,
      ease: "easeOut",
      onUpdate: (v) => setDisplayValue(v),
    })
    return controls.stop
  }, [value])

  const formatted = displayValue.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })

  return <>{prefix}{formatted}{suffix}</>
}

const tooltipStyle = {
  background: 'rgba(8, 8, 15, 0.95)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '8px',
  color: '#f0f0f5',
  fontSize: '12px',
  boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
}

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 },
}

export function Dashboard({ setActiveTab, setRiskFilter }: { setActiveTab: (tab: string) => void; setRiskFilter: (filter: string) => void }) {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null)

  useEffect(() => {
    fetch(import.meta.env.VITE_API_URL + '/api/v1/dashboard/metrics')
      .then(res => res.json())
      .then(data => setMetrics(data))
      .catch(console.error)
  }, [])

  if (!metrics) {
    return (
      <div className="space-y-6">
        <div style={{ height: 32, width: 240 }} className="skeleton" />
        <div className="grid grid-4">
          {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height: 120, borderRadius: 16 }} />)}
        </div>
      </div>
    )
  }

  const pieData = [
    { name: 'High Risk', value: metrics.risk_distribution['High Risk'] || 0, color: '#ef4444' },
    { name: 'Medium Risk', value: metrics.risk_distribution['Medium Risk'] || 0, color: '#f59e0b' },
    { name: 'Low Risk', value: metrics.risk_distribution['Low Risk'] || 0, color: '#22c55e' },
  ]

  return (
    <motion.div
      variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } }}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      {/* Page Header */}
      <motion.div variants={item} className="page-header">
        <h1>Portfolio Overview</h1>
        <p>Real-time risk analytics and AI-driven portfolio intelligence.</p>
      </motion.div>

      {/* AI Executive Summary */}
      <motion.div variants={item} className="card-accent">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs uppercase font-medium text-accent" style={{ letterSpacing: '0.08em' }}>AI Insight</span>
        </div>
        <p style={{ color: 'var(--text-primary)', fontSize: 'var(--text-base)', lineHeight: 1.7 }}>
          {metrics.executive_summary}
        </p>
        <div className="flex gap-8 mt-4" style={{ flexWrap: 'wrap' }}>
          <span className="text-xs text-tertiary">Avg Credit Score <span className="font-mono text-primary" style={{ marginLeft: 4 }}>{Math.round(metrics.average_credit_score)}</span></span>
          <span className="text-xs text-tertiary">Avg Loan <span className="font-mono text-primary" style={{ marginLeft: 4 }}>${Math.round(metrics.avg_loan_amount).toLocaleString()}</span></span>
          <span className="text-xs text-tertiary">Default Rate <span className="font-mono text-primary" style={{ marginLeft: 4 }}>{(metrics.default_rate * 100).toFixed(1)}%</span></span>
          <span className="text-xs text-tertiary">Recovery Rate <span className="font-mono text-primary" style={{ marginLeft: 4 }}>{metrics.estimated_recovery_success_rate}%</span></span>
        </div>
      </motion.div>

      {/* KPI Cards */}
      <div className="grid grid-4">
        <motion.div variants={item} className="metric-card" onClick={() => { setActiveTab('borrowers'); setRiskFilter('All'); }}>
          <div className="metric-label">Total Borrowers</div>
          <div className="metric-value"><AnimatedCounter value={metrics.total_borrowers} /></div>
        </motion.div>
        <motion.div variants={item} className="metric-card" onClick={() => { setActiveTab('borrowers'); setRiskFilter('High Risk'); }}>
          <div className="metric-label" style={{ color: 'var(--danger)' }}>High Risk</div>
          <div className="metric-value" style={{ color: 'var(--danger)' }}><AnimatedCounter value={metrics.high_risk_count} /></div>
        </motion.div>
        <motion.div variants={item} className="metric-card" onClick={() => { setActiveTab('borrowers'); setRiskFilter('Medium Risk'); }}>
          <div className="metric-label" style={{ color: 'var(--warning)' }}>Medium Risk</div>
          <div className="metric-value" style={{ color: 'var(--warning)' }}><AnimatedCounter value={metrics.medium_risk_count} /></div>
        </motion.div>
        <motion.div variants={item} className="metric-card" onClick={() => { setActiveTab('borrowers'); setRiskFilter('Low Risk'); }}>
          <div className="metric-label" style={{ color: 'var(--success)' }}>Low Risk</div>
          <div className="metric-value" style={{ color: 'var(--success)' }}><AnimatedCounter value={metrics.low_risk_count} /></div>
        </motion.div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-2">
        <motion.div variants={item} className="card">
          <div className="metric-label mb-6">Risk Distribution</div>
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={75}
                  outerRadius={105}
                  paddingAngle={4}
                  dataKey="value"
                  onClick={(entry: any) => { setActiveTab('borrowers'); setRiskFilter(entry.name || 'All'); }}
                  style={{ cursor: 'pointer' }}
                >
                  {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-4">
            {pieData.map(d => (
              <div key={d.name} className="flex items-center gap-2 text-xs text-secondary">
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: d.color, display: 'inline-block' }} />
                {d.name} ({d.value})
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div variants={item} className="card">
          <div className="metric-label mb-6">Default Probability Histogram</div>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.probability_histogram}>
                <XAxis dataKey="name" stroke="transparent" tick={{ fill: '#4a4a60', fontSize: 11 }} />
                <YAxis stroke="transparent" tick={{ fill: '#4a4a60', fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                <Bar dataKey="count" fill="var(--accent)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-2">
        <motion.div variants={item} className="card">
          <div className="metric-label mb-6">Credit Score Distribution</div>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.credit_score_distribution}>
                <XAxis dataKey="name" stroke="transparent" tick={{ fill: '#4a4a60', fontSize: 11 }} />
                <YAxis stroke="transparent" tick={{ fill: '#4a4a60', fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div variants={item} className="card">
          <div className="metric-label mb-6">Loan Portfolio by Risk</div>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.loan_portfolio_distribution} layout="vertical">
                <XAxis type="number" stroke="transparent" tick={{ fill: '#4a4a60', fontSize: 11 }} tickFormatter={(v) => `$${v / 1000}k`} />
                <YAxis type="category" dataKey="name" stroke="transparent" tick={{ fill: '#4a4a60', fontSize: 11 }} width={90} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.02)' }} formatter={(val) => `$${Number(val).toLocaleString()}`} />
                <Bar dataKey="amount" radius={[0, 4, 4, 0]}>
                  {metrics.loan_portfolio_distribution?.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.name === 'High Risk' ? '#ef4444' : entry.name === 'Medium Risk' ? '#f59e0b' : '#22c55e'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
