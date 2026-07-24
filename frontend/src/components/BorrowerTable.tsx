import { useState, useEffect } from 'react'
import type { BorrowerProfile } from '../types'
import { Search, Eye, RefreshCw, ShieldAlert, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }

export function BorrowerTable({ setActiveTab, onSelectBorrower, riskFilter, setRiskFilter }: { setActiveTab: any; onSelectBorrower: any; riskFilter?: string; setRiskFilter?: any }) {
  const [borrowers, setBorrowers] = useState<BorrowerProfile[]>([])
  const [search, setSearch] = useState('')
  const filter = riskFilter || 'All'
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerBorrower, setDrawerBorrower] = useState<any | null>(null)

  useEffect(() => {
    fetch(import.meta.env.VITE_API_URL + '/api/v1/borrowers?page_size=200')
      .then(res => res.json())
      .then(data => setBorrowers(data.borrowers || []))
      .catch(console.error)
  }, [])

  const handleFilterChange = (f: string) => {
    if (setRiskFilter) setRiskFilter(f)
  }

  const filtered = borrowers.filter(b => {
    const matchesSearch = (b.first_name + " " + b.last_name).toLowerCase().includes(search.toLowerCase()) || b.borrower_id?.toLowerCase().includes(search.toLowerCase())
    const matchesFilter = filter === 'All' || b.risk_category === filter
    return matchesSearch && matchesFilter
  })

  const openDrawer = (borrower: any) => {
    setDrawerBorrower(borrower)
    setDrawerOpen(true)
  }

  const riskBadge = (category: string | undefined) => {
    if (category === 'High Risk') return <span className="badge badge-danger">{category}</span>
    if (category === 'Medium Risk') return <span className="badge badge-warning">{category}</span>
    return <span className="badge badge-success">{category || 'Unknown'}</span>
  }

  return (
    <motion.div
      variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } }}
      initial="hidden"
      animate="show"
    >
      {/* Page Header */}
      <motion.div variants={item} className="page-header">
        <h1>Portfolio</h1>
        <p>Analyze and manage all borrower profiles and risk assessments.</p>
      </motion.div>

      {/* Toolbar */}
      <motion.div variants={item} className="flex justify-between items-center mb-6 gap-4" style={{ flexWrap: 'wrap' }}>
        <div className="search-wrap" style={{ width: 320 }}>
          <Search size={16} />
          <input
            type="text"
            placeholder="Search by name or loan ID..."
            className="form-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {['All', 'High Risk', 'Medium Risk', 'Low Risk'].map(f => (
            <button
              key={f}
              className={`btn btn-ghost btn-sm ${filter === f ? 'active' : ''}`}
              onClick={() => handleFilterChange(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Table */}
      <motion.div variants={item} className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Borrower</th>
              <th>Loan ID</th>
              <th className="col-right">Amount</th>
              <th className="col-right">Balance</th>
              <th className="col-center">Credit</th>
              <th className="col-center">Probability</th>
              <th>Risk</th>
              <th className="col-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((b) => (
              <tr key={b.id}>
                <td>
                  <span className="font-medium">{b.first_name} {b.last_name}</span>
                </td>
                <td className="col-mono" style={{ color: 'var(--text-secondary)' }}>{b.borrower_id}</td>
                <td className="col-right col-mono">${(b.loan_amount || 0).toLocaleString()}</td>
                <td className="col-right col-mono">${(b.outstanding_balance || Math.round(b.loan_amount * 0.85)).toLocaleString()}</td>
                <td className="col-center col-mono">{b.credit_score}</td>
                <td className="col-center col-mono">
                  {b.default_probability ? (b.default_probability * 100).toFixed(1) + '%' : '—'}
                </td>
                <td>{riskBadge(b.risk_category)}</td>
                <td className="col-center">
                  <div className="flex justify-center gap-1">
                    <button className="btn-icon" onClick={() => openDrawer(b)} title="View details"><Eye size={15} /></button>
                    <button className="btn-icon" onClick={() => setActiveTab('predict')} title="Re-predict"><RefreshCw size={15} /></button>
                    <button className="btn-icon" style={{ color: 'var(--accent)' }} onClick={() => { onSelectBorrower(b.id); setActiveTab('recovery'); }} title="Recovery"><ShieldAlert size={15} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="p-6 text-center text-secondary text-sm">
            No borrowers match the current criteria.
          </div>
        )}
      </motion.div>

      <div className="mt-4 text-xs text-tertiary">
        Showing {filtered.length} of {borrowers.length} borrowers
      </div>

      {/* Drawer */}
      <AnimatePresence>
        {drawerOpen && drawerBorrower && (
          <>
            <motion.div
              className="drawer-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
            />
            <motion.div
              className="drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 250 }}
            >
              <div className="drawer-header">
                <div>
                  <h3 style={{ marginBottom: 2 }}>{drawerBorrower.first_name} {drawerBorrower.last_name}</h3>
                  <span className="text-xs font-mono text-secondary">{drawerBorrower.borrower_id}</span>
                </div>
                <button className="btn-icon" onClick={() => setDrawerOpen(false)}><X size={20} /></button>
              </div>

              <div className="drawer-body space-y-6">
                <div className="card-inset">
                  <div className="metric-label mb-3">Risk Assessment</div>
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="text-xs text-tertiary mb-1">Risk Level</div>
                      {riskBadge(drawerBorrower.risk_category)}
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-tertiary mb-1">Default Probability</div>
                      <div className="font-mono text-xl font-bold">{((drawerBorrower.default_probability || 0) * 100).toFixed(1)}%</div>
                    </div>
                  </div>
                </div>

                <div className="card-inset">
                  <div className="metric-label mb-3">Financial Profile</div>
                  <div className="grid grid-2 gap-4">
                    <div>
                      <div className="text-xs text-tertiary">Credit Score</div>
                      <div className="font-mono font-medium">{drawerBorrower.credit_score}</div>
                    </div>
                    <div>
                      <div className="text-xs text-tertiary">Loan Amount</div>
                      <div className="font-mono font-medium">${(drawerBorrower.loan_amount || 0).toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-xs text-tertiary">Annual Income</div>
                      <div className="font-mono font-medium">${(drawerBorrower.annual_income || 0).toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-xs text-tertiary">DTI Ratio</div>
                      <div className="font-mono font-medium">{(drawerBorrower.debt_to_income_ratio || 0).toFixed(2)}</div>
                    </div>
                  </div>
                </div>

                <div className="card-inset">
                  <div className="metric-label mb-3">SHAP Summary</div>
                  <p className="text-xs text-tertiary mb-4">Key factors influencing this prediction</p>
                  <div className="space-y-4">
                    {[
                      { name: 'Credit Score', w: 70, val: '+0.15', neg: true },
                      { name: 'Debt-to-Income', w: 45, val: '+0.08', neg: true },
                      { name: 'Payment History', w: 30, val: '-0.05', neg: false },
                    ].map(f => (
                      <div key={f.name} className="flex items-center gap-3 text-xs">
                        <span className="text-secondary" style={{ width: 100 }}>{f.name}</span>
                        <div className="flex-1" style={{ height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
                          <div style={{ width: `${f.w}%`, height: '100%', background: f.neg ? 'var(--danger)' : 'var(--success)', borderRadius: 2 }} />
                        </div>
                        <span className="font-mono" style={{ color: f.neg ? 'var(--danger)' : 'var(--success)', width: 40, textAlign: 'right' }}>{f.val}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="drawer-footer">
                <button className="btn btn-primary w-full" onClick={() => { onSelectBorrower(drawerBorrower.id); setActiveTab('recovery'); setDrawerOpen(false); }}>
                  Generate Recovery Strategy
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
