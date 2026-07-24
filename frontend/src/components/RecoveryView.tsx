import { useState, useEffect } from 'react'
import type { BorrowerProfile, RecoveryPlan } from '../types'
import toast from 'react-hot-toast'
import { Download, FileText, Database, Phone, Mail, MessageSquare, Smartphone, ChevronDown } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import jsPDF from 'jspdf'

const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }

const tooltipStyle = {
  background: 'rgba(8, 8, 15, 0.95)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '8px',
  color: '#f0f0f5',
  fontSize: '12px',
  boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
}

function CustomBorrowerSelect({ borrowers, selected, onSelect }: { borrowers: BorrowerProfile[], selected: BorrowerProfile | null, onSelect: (b: BorrowerProfile) => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredOpt, setHoveredOpt] = useState<number | null>(null);

  return (
    <div style={{ position: 'relative', flex: 1, minWidth: 300 }}>
      <button 
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="form-input text-sm"
        style={{ 
          cursor: 'pointer', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          width: '100%', 
          textAlign: 'left'
        }}
      >
        <span>
          {selected 
            ? `${selected.first_name} ${selected.last_name} • ${selected.borrower_id} • ${selected.risk_category}`
            : "— Select an at-risk borrower —"
          }
        </span>
        <ChevronDown size={16} className="text-tertiary" style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
      </button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.15 }}
            style={{ 
              position: 'absolute',
              left: 0,
              right: 0,
              zIndex: 50,
              marginTop: 4,
              maxHeight: 300,
              overflowY: 'auto',
              borderRadius: 'var(--radius-md)',
              background: '#151520', 
              border: '1px solid var(--border)',
              boxShadow: '0 10px 25px rgba(0,0,0,0.8)'
            }}
          >
            {borrowers.map((b) => (
              <div 
                key={b.id}
                onMouseEnter={() => setHoveredOpt(b.id || null)}
                onMouseLeave={() => setHoveredOpt(null)}
                onClick={() => { onSelect(b); setIsOpen(false); }}
                style={{ 
                  padding: 'var(--space-3) var(--space-4)',
                  fontSize: 'var(--text-sm)',
                  cursor: 'pointer',
                  transition: 'background 0.2s',
                  color: selected?.id === b.id ? 'var(--accent)' : 'var(--text-primary)',
                  background: selected?.id === b.id 
                    ? 'rgba(139, 92, 246, 0.1)' 
                    : (hoveredOpt === b.id ? 'rgba(255, 255, 255, 0.05)' : 'transparent')
                }}
              >
                {b.first_name} {b.last_name} • {b.borrower_id} • <span style={{ color: b.risk_category === 'High Risk' ? 'var(--danger)' : b.risk_category === 'Medium Risk' ? 'var(--warning)' : 'var(--success)'}}>{b.risk_category}</span> • {((b.default_probability || 0) * 100).toFixed(1)}%
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      {isOpen && <div onClick={() => setIsOpen(false)} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 40 }} />}
    </div>
  )
}

export function RecoveryView({ initialBorrowerId }: { initialBorrowerId?: number | null }) {
  const [borrowers, setBorrowers] = useState<BorrowerProfile[]>([])
  const [selectedBorrower, setSelectedBorrower] = useState<BorrowerProfile | null>(null)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [plan, setPlan] = useState<RecoveryPlan | null>(null)

  useEffect(() => {
    fetch(import.meta.env.VITE_API_URL + '/api/v1/borrowers?page_size=100')
      .then(res => res.json())
      .then(data => {
        setBorrowers(data.borrowers || [])
        if (initialBorrowerId) {
          const b = (data.borrowers || []).find((b: any) => b.id === initialBorrowerId)
          if (b) setSelectedBorrower(b)
        }
      })
      .catch(console.error)
  }, [initialBorrowerId])

  const generatePDF = (plan: any, borrower: any) => {
    const doc = new jsPDF()
    doc.setFontSize(22)
    doc.text("LoanShield AI - Executive Recovery Report", 14, 22)
    doc.setFontSize(14)
    doc.text(`Borrower: ${borrower.first_name} ${borrower.last_name} | ID: ${borrower.borrower_id}`, 14, 32)
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 40)
    doc.setFontSize(12)
    doc.text("Executive Summary:", 14, 55)
    const splitSummary = doc.splitTextToSize(plan.executive_summary, 180)
    doc.text(splitSummary, 14, 62)
    doc.text(`Risk Category: ${plan.risk_category}`, 14, 90)
    doc.text(`Recovery Priority: ${plan.recovery_priority?.score}/100`, 14, 97)
    doc.text(`Best Next Action: ${plan.best_next_action}`, 14, 104)
    doc.save(`${borrower.borrower_id}_Recovery_Report.pdf`)
    logExport(borrower, 'PDF')
  }

  const generateCSV = (plan: any, borrower: any) => {
    const csvContent = "data:text/csv;charset=utf-8," + "Borrower,Loan ID,Risk Category,Best Next Action\n" + `"${borrower.first_name} ${borrower.last_name}",${borrower.borrower_id},${plan.risk_category},"${plan.best_next_action}"`
    const link = document.createElement("a")
    link.setAttribute("href", encodeURI(csvContent))
    link.setAttribute("download", `${borrower.borrower_id}_Recovery.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    logExport(borrower, 'CSV')
  }

  const generateJSON = (plan: any, borrower: any) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ borrower, plan }, null, 2))
    const link = document.createElement("a")
    link.setAttribute("href", dataStr)
    link.setAttribute("download", `${borrower.borrower_id}_Recovery.json`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    logExport(borrower, 'JSON')
  }

  const logExport = (borrower: any, format: string) => {
    fetch(import.meta.env.VITE_API_URL + '/api/v1/audit-log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: `Exported ${format} Report for ${borrower.borrower_id}` }),
    })
  }

  const handleGeneratePlan = async () => {
    if (!selectedBorrower) return
    setLoading(true)
    try {
      const pRes = await fetch(`${import.meta.env.VITE_API_URL}/api/v1/borrowers/${selectedBorrower.id}`)
      const profile = await pRes.json()
      const rRes = await fetch(import.meta.env.VITE_API_URL + '/api/v1/recovery-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      })
      const data = await rRes.json()
      setPlan(data)
      toast.success('Recovery strategy generated!')
    } catch (err) {
      console.error(err)
      toast.error('Failed to generate recovery plan.')
    } finally {
      setLoading(false)
    }
  }

  const channelIcon = (ch: string) => {
    if (ch === 'Phone') return <Phone size={16} />
    if (ch === 'Email') return <Mail size={16} />
    if (ch === 'SMS') return <MessageSquare size={16} />
    if (ch === 'WhatsApp') return <Smartphone size={16} />
    return null
  }

  return (
    <motion.div
      variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } }}
      initial="hidden"
      animate="show"
    >
      <motion.div variants={item} className="page-header">
        <h1>Recovery Strategy</h1>
        <p>AI-generated recovery plans with SHAP explanations and multi-channel communication.</p>
      </motion.div>

      {!plan && (
        <motion.div variants={item} className="card mb-8">
          <div className="form-label mb-3">Select Borrower</div>
          <div className="flex gap-4" style={{ flexWrap: 'wrap' }}>
            <CustomBorrowerSelect 
              borrowers={borrowers} 
              selected={selectedBorrower} 
              onSelect={setSelectedBorrower} 
            />
            <button className="btn btn-primary" onClick={handleGeneratePlan} disabled={!selectedBorrower || loading}>
              {loading ? 'Generating...' : 'Generate Plan'}
            </button>
          </div>
        </motion.div>
      )}

      {loading && (
        <div className="text-center" style={{ padding: 'var(--space-16) 0' }}>
          <div className="loading-pulse mb-4">
            <div style={{ width: 48, height: 48, borderRadius: '50%', border: '2px solid var(--accent)', margin: '0 auto' }} />
          </div>
          <h3 className="mb-2">Generating AI Recovery Strategy</h3>
          <p className="text-sm text-tertiary">Analyzing SHAP values and historical recovery data...</p>
        </div>
      )}

      {!plan && !loading && (
        <motion.div variants={item} className="card text-center" style={{ padding: 'var(--space-16) var(--space-8)' }}>
          <h3 className="mb-2 text-secondary">Select a borrower above</h3>
          <p className="text-sm text-tertiary">to generate a comprehensive AI-powered recovery strategy.</p>
        </motion.div>
      )}

      {plan && !loading && (
        <motion.div
          variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } }}
          initial="hidden"
          animate="show"
          className="space-y-6"
        >
          <motion.div variants={item} className="card-accent">
            <div className="flex justify-between items-start gap-4" style={{ flexWrap: 'wrap' }}>
              <div className="flex-1" style={{ minWidth: 300 }}>
                <div className="text-xs uppercase font-medium text-accent mb-3" style={{ letterSpacing: '0.08em' }}>Executive Summary</div>
                <p style={{ color: 'var(--text-primary)', lineHeight: 1.7, fontSize: 'var(--text-base)' }}>{plan.executive_summary}</p>
              </div>
              <div className="flex gap-2">
                <button className="btn btn-ghost btn-sm" onClick={() => generateJSON(plan, selectedBorrower)}><Database size={14} /> JSON</button>
                <button className="btn btn-ghost btn-sm" onClick={() => generateCSV(plan, selectedBorrower)}><FileText size={14} /> CSV</button>
                <button className="btn btn-primary btn-sm" onClick={() => generatePDF(plan, selectedBorrower)}><Download size={14} /> PDF</button>
              </div>
            </div>
          </motion.div>

          <div className="grid grid-3">
            <motion.div variants={item} className="card">
              <div className="metric-label">Recovery Priority</div>
              <div className="metric-value" style={{ color: (plan.recovery_priority?.score || 0) > 80 ? 'var(--danger)' : 'var(--warning)', fontSize: 'var(--text-3xl)' }}>
                {plan.recovery_priority?.score}/100
              </div>
              <div className="metric-sub">{plan.recovery_priority?.difficulty} • {plan.recovery_priority?.action_window}</div>
            </motion.div>
            <motion.div variants={item} className="card">
              <div className="metric-label">Expected Recovery</div>
              <div className="metric-value" style={{ fontSize: 'var(--text-3xl)' }}>
                ${plan.recovery_cost_vs_expected?.expected?.toLocaleString()}
              </div>
              <div className="metric-sub">Cost: ${plan.recovery_cost_vs_expected?.cost} • ROI: {plan.recovery_cost_vs_expected?.roi}</div>
            </motion.div>
            <motion.div variants={item} className="card">
              <div className="metric-label">AI Confidence</div>
              <div className="metric-value" style={{ color: 'var(--success)', fontSize: 'var(--text-3xl)' }}>
                {plan.ai_confidence?.score}
              </div>
              <div className="metric-sub" style={{ fontSize: 'var(--text-xs)' }}>{plan.ai_confidence?.reason}</div>
            </motion.div>
          </div>

          <div className="grid grid-2">
            <motion.div variants={item} className="card">
              <div className="metric-label mb-4">AI Risk Analysis</div>
              <div className="card-inset mb-4">
                <div className="text-xs text-tertiary mb-1">Borrower Persona</div>
                <div className="font-medium text-sm">{plan.borrower_persona}</div>
              </div>
              <div className="text-xs text-tertiary uppercase mb-3" style={{ letterSpacing: '0.06em' }}>SHAP Feature Impact</div>
              <div style={{ height: 220 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={plan.shap_factors || []} layout="vertical" margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
                    <XAxis type="number" stroke="transparent" hide />
                    <YAxis dataKey="feature" type="category" stroke="transparent" tick={{ fill: '#7a7a90', fontSize: 11 }} width={100} />
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.02)' }} formatter={(val: any, _: any, props: any) => [`${props.payload.impact} Impact`, val]} />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]} animationDuration={1200}>
                      {(plan.shap_factors || []).map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={entry.impact === 'High' ? 'var(--danger)' : 'var(--warning)'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            <motion.div variants={item} className="card">
              <div className="metric-label mb-4">Recommended Strategy</div>
              <div className="card-inset mb-4" style={{ borderLeft: '2px solid var(--accent)' }}>
                <div className="text-xs text-accent uppercase mb-1" style={{ letterSpacing: '0.06em' }}>Best Next Action</div>
                <div className="font-medium text-sm">{plan.best_next_action}</div>
              </div>

              <div className="text-xs text-tertiary uppercase mb-3" style={{ letterSpacing: '0.06em' }}>Suggested Offers</div>
              <div className="space-y-3 mb-6">
                {plan.suggested_offer?.map((offer: string, i: number) => (
                  <div key={i} className="flex items-start gap-2 text-sm">
                    <span style={{ color: 'var(--success)', marginTop: 2 }}>✓</span>
                    <span>{offer}</span>
                  </div>
                ))}
              </div>

              <div className="text-xs text-tertiary uppercase mb-3" style={{ letterSpacing: '0.06em' }}>Escalation Risk</div>
              <div className="flex items-center gap-3">
                <span className={`badge ${plan.escalation_risk?.level === 'HIGH' ? 'badge-danger' : plan.escalation_risk?.level === 'MEDIUM' ? 'badge-warning' : 'badge-success'}`}>
                  {plan.escalation_risk?.level}
                </span>
                <span className="text-xs text-tertiary">within {plan.escalation_risk?.days}</span>
              </div>
            </motion.div>
          </div>

          <motion.div variants={item} className="card">
            <div className="metric-label mb-4">Channel Effectiveness</div>
            <div className="grid grid-4">
              {plan.channel_effectiveness?.map((ch: any, i: number) => (
                <div key={i} className="card-inset text-center" style={{ padding: 'var(--space-5)' }}>
                  <div className="flex justify-center items-center gap-2 mb-2 text-secondary">
                    {channelIcon(ch.channel)}
                    <span className="text-xs font-medium">{ch.channel}</span>
                  </div>
                  <div className="font-mono font-bold text-xl" style={{ color: parseInt(ch.rate) > 70 ? 'var(--success)' : 'var(--warning)' }}>
                    {ch.rate}
                  </div>
                  <div className="text-xs text-tertiary mt-1">Success Rate</div>
                </div>
              ))}
            </div>
            <div className="card-inset mt-4">
              <div className="text-xs text-tertiary uppercase mb-2" style={{ letterSpacing: '0.06em' }}>AI Collection Notes</div>
              <p className="text-sm" style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>"{plan.ai_collection_notes}"</p>
            </div>
          </motion.div>

          <motion.div variants={item} className="card">
            <div className="metric-label mb-6">Collection Timeline</div>
            <div className="timeline">
              {plan.collection_timeline?.map((step: any, i: number) => (
                <div key={i} className="timeline-entry">
                  <div className="timeline-dot" />
                  <div className="timeline-content">
                    <div className="text-xs font-mono text-accent mb-1">{step.week}</div>
                    <div className="text-sm">{step.action}</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <div className="text-center mt-8">
            <button className="btn btn-ghost" onClick={() => { setPlan(null); setSelectedBorrower(null); }}>
              Analyze Another Borrower
            </button>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}
