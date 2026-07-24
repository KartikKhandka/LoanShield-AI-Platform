

import { useState, useEffect } from 'react'
import { motion, animate } from 'framer-motion'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts'
import { Users, AlertTriangle, ShieldCheck, Activity, BrainCircuit } from 'lucide-react'

function AnimatedCounter({ value, prefix = "", suffix = "", decimals = 0 }: { value: number, prefix?: string, suffix?: string, decimals?: number }) {
  const [displayValue, setDisplayValue] = useState(0)

  useEffect(() => {
    const controls = animate(0, value, {
      duration: 2,
      ease: "easeOut",
      onUpdate: (v) => {
        setDisplayValue(v)
      }
    })
    return controls.stop
  }, [value])

  const formatted = displayValue.toLocaleString(undefined, { 
    minimumFractionDigits: decimals, 
    maximumFractionDigits: decimals 
  })

  return <>{prefix}{formatted}{suffix}</>
}


export function Dashboard({ setActiveTab }: { setActiveTab: (tab: string) => void }) {
  const [metrics, setMetrics] = useState<any>(null)
  
  useEffect(() => {
    fetch('http://localhost:8000/api/v1/dashboard/metrics')
      .then(res => res.json())
      .then(data => setMetrics(data))
      .catch(console.error)
  }, [])

  if (!metrics) return <div className="text-center p-12 text-muted">Loading Analytics...</div>

  const pieData = [
    { name: 'High Risk', value: metrics.risk_distribution['High Risk'] || 0, color: '#ff3366' },
    { name: 'Medium Risk', value: metrics.risk_distribution['Medium Risk'] || 0, color: '#ffcc00' },
    { name: 'Low Risk', value: metrics.risk_distribution['Low Risk'] || 0, color: '#00cc66' },
  ]

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      
      {/* AI Summary */}
      <div className="card" style={{ background: 'linear-gradient(90deg, rgba(30,30,40,0.8) 0%, rgba(20,20,30,0.9) 100%)', borderLeft: '4px solid var(--primary-glow)' }}>
        <h3 className="mb-2 flex items-center gap-2"><BrainCircuit size={20} className="text-primary"/> AI Portfolio Summary</h3>
        <p className="text-lg leading-relaxed">{metrics.executive_summary}</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        <div className="card cursor-pointer hover:border-primary transition-colors" onClick={() => setActiveTab('borrowers')}>
          <div className="flex justify-between items-start mb-2">
            <p className="form-label mb-0">Total Borrowers</p>
            <Users size={18} className="text-muted"/>
          </div>
          <h2 className="metric-value"><AnimatedCounter value={metrics.total_borrowers} /></h2>
        </div>
        <div className="card cursor-pointer hover:border-red-500 transition-colors" onClick={() => setActiveTab('borrowers')}>
          <div className="flex justify-between items-start mb-2">
            <p className="form-label mb-0 text-red">High Risk Accounts</p>
            <AlertTriangle size={18} className="text-red"/>
          </div>
          <h2 className="text-red metric-value"><AnimatedCounter value={metrics.high_risk_count} /></h2>
        </div>
        <div className="card">
          <div className="flex justify-between items-start mb-2">
            <p className="form-label mb-0">Total Portfolio Value</p>
            <ShieldCheck size={18} className="text-muted"/>
          </div>
          <h2 className="metric-value"><AnimatedCounter value={metrics.total_loan_portfolio || 0} prefix='$' /></h2>
        </div>
        <div className="card">
          <div className="flex justify-between items-start mb-2">
            <p className="form-label mb-0">Model Accuracy</p>
            <Activity size={18} className="text-primary"/>
          </div>
          <h2 className="text-primary metric-value"><AnimatedCounter value={(metrics.model_performance?.accuracy || 0) * 100} decimals={1} suffix="%" /></h2>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-2 gap-6">
        <div className="card">
          <h3 className="mb-4 text-sm font-bold text-muted uppercase tracking-wider">Portfolio Risk Distribution</h3>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={80} outerRadius={110} paddingAngle={5} dataKey="value">
                  {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#1a1a24', border: 'none', borderRadius: '8px' }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 className="mb-4 text-sm font-bold text-muted uppercase tracking-wider">Default Probability Histogram</h3>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.probability_histogram}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                <XAxis dataKey="name" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip contentStyle={{ background: '#1a1a24', border: 'none', borderRadius: '8px' }} cursor={{fill: '#2a2a35'}} />
                <Bar dataKey="count" fill="var(--primary-glow)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-2 gap-6">
        <div className="card">
          <h3 className="mb-4 text-sm font-bold text-muted uppercase tracking-wider">Monthly Recovery Performance</h3>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.monthly_recovery_performance}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                <XAxis dataKey="name" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip contentStyle={{ background: '#1a1a24', border: 'none', borderRadius: '8px' }} cursor={{fill: '#2a2a35'}} />
                <Legend />
                <Bar dataKey="Recovered" stackId="a" fill="var(--green)" />
                <Bar dataKey="Outstanding" stackId="a" fill="var(--red)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 className="mb-4 text-sm font-bold text-muted uppercase tracking-wider">Risk Trend (Historical)</h3>
          <div className="flex items-center justify-center h-full text-muted">
            <p>Not enough historical data to plot trend line.</p>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
