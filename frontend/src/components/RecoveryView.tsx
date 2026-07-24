
import { useState, useEffect } from 'react'
import { Zap, Users, Copy, Download, AlertTriangle, CheckCircle, Phone, Mail, MessageSquare, Smartphone, Calendar } from 'lucide-react'
import { motion } from 'framer-motion'
import jsPDF from 'jspdf'

export function RecoveryView({ initialBorrowerId }: { initialBorrowerId?: number | null }) {
  const [borrowers, setBorrowers] = useState<any[]>([])
  const [selectedBorrower, setSelectedBorrower] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [plan, setPlan] = useState<any>(null)

  useEffect(() => {
    fetch('http://localhost:8000/api/v1/borrowers?page_size=100')
      .then(res => res.json())
      .then(data => {
        setBorrowers(data.borrowers || []);
        if (initialBorrowerId) {
          const b = (data.borrowers || []).find((b: any) => b.id === initialBorrowerId);
          if (b) setSelectedBorrower(b);
        }
      })
      .catch(console.error)
  }, [initialBorrowerId])

  const generatePDF = (plan: any, borrower: any) => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.text("LoanShield AI - Executive Recovery Report", 14, 22);
    doc.setFontSize(14);
    doc.text(`Borrower: ${borrower.first_name} ${borrower.last_name} | ID: ${borrower.borrower_id}`, 14, 32);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 40);
    
    doc.setFontSize(12);
    doc.text("Executive Summary:", 14, 55);
    const splitSummary = doc.splitTextToSize(plan.executive_summary, 180);
    doc.text(splitSummary, 14, 62);
    
    doc.text(`Risk Category: ${plan.risk_category}`, 14, 90);
    doc.text(`Recovery Priority: ${plan.recovery_priority?.score}/100`, 14, 97);
    doc.text(`Best Next Action: ${plan.best_next_action}`, 14, 104);
    
    doc.save(`${borrower.borrower_id}_Recovery_Report.pdf`);
    
    fetch('http://localhost:8000/api/v1/audit-log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: `Exported PDF Report for ${borrower.borrower_id}` })
    });
  }

  const handleGeneratePlan = async () => {
    if (!selectedBorrower) return;
    setLoading(true);
    try {
      const pRes = await fetch(`http://localhost:8000/api/v1/borrowers/${selectedBorrower.id}`);
      const profile = await pRes.json();
      
      const rRes = await fetch('http://localhost:8000/api/v1/recovery-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile)
      });
      const data = await rRes.json();
      setPlan(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  }

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <h1 className="mb-1 text-center">AI Collections Platform</h1>
      <p className="mb-8 text-center text-muted">Generate multi-channel, SHAP-explained recovery strategies for at-risk accounts.</p>
      
      {!plan && (
        <div className="card mb-8">
          <label className="form-label mb-2 block">Select At-Risk Borrower</label>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <select 
              className="form-input" 
              style={{ flex: 1 }}
              onChange={(e) => {
                const b = borrowers.find(b => b.id.toString() === e.target.value);
                setSelectedBorrower(b);
              }}
              value={selectedBorrower?.id || ""}
            >
              <option value="" disabled>-- Select Borrower from Database --</option>
              {borrowers.map(b => (
                <option key={b.id} value={b.id}>
                  {b.first_name} {b.last_name} | ID: {b.borrower_id} | {b.risk_category} • {(b.default_probability * 100).toFixed(1)}% Risk
                </option>
              ))}
            </select>
            <button 
              className="btn btn-primary" 
              onClick={handleGeneratePlan} 
              disabled={!selectedBorrower || loading}
            >
              {loading ? 'Generating AI Strategy...' : 'Show Recovery Plan'}
            </button>
          </div>
        </div>
      )}

      {loading && (
        <div className="text-center" style={{ padding: '4rem 2rem' }}>
          <Zap size={48} className="animate-pulse mb-4" style={{ color: 'var(--primary-glow)', margin: '0 auto' }} />
          <h3 className="mb-2">Generating AI Recovery Strategy...</h3>
          <p className="text-muted">Analyzing SHAP values and historical data to build a custom plan.</p>
        </div>
      )}

      {!plan && !loading && (
        <div className="card text-center" style={{ padding: '4rem 2rem' }}>
          <div className="icon-wrapper" style={{ marginBottom: '2rem', transform: 'scale(1.5)' }}>
            <Users size={48} style={{ color: 'var(--blue)' }} />
          </div>
          <h3 className="mb-2">Select an at-risk borrower</h3>
          <p className="text-muted">to instantly receive a comprehensive AI-generated recovery plan.</p>
        </div>
      )}

      {plan && !loading && (
        <motion.div variants={container} initial="hidden" animate="show">
          {/* Executive Summary */}
          <motion.div variants={item} className="card mb-6" style={{ background: 'linear-gradient(145deg, rgba(30,30,40,0.8) 0%, rgba(20,20,30,0.9) 100%)', border: '1px solid var(--primary-glow)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h3 className="mb-2" style={{ color: 'var(--primary-glow)' }}>Executive Summary</h3>
                <p style={{ fontSize: '1.1rem', lineHeight: '1.6' }}>{plan.executive_summary}</p>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn-secondary" style={{ padding: '0.5rem', minWidth: '40px' }} title="Copy Summary">
                  <Copy size={18} />
                </button>
                <button className="btn btn-secondary" style={{ padding: '0.5rem', minWidth: '40px' }} title="Download PDF" onClick={() => generatePDF(plan, selectedBorrower)}>
                  <Download size={18} />
                </button>
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-3 mb-6 gap-6">
            <motion.div variants={item} className="card">
              <p className="form-label">Recovery Priority</p>
              <h2 style={{ color: plan.recovery_priority?.score > 80 ? 'var(--red)' : 'var(--yellow)' }}>
                {plan.recovery_priority?.score}/100
              </h2>
              <p className="text-muted text-sm">{plan.recovery_priority?.difficulty} • {plan.recovery_priority?.action_window}</p>
            </motion.div>
            <motion.div variants={item} className="card">
              <p className="form-label">Recovery Cost vs Expected</p>
              <h2>${plan.recovery_cost_vs_expected?.expected.toLocaleString()}</h2>
              <p className="text-muted text-sm">Cost: ${plan.recovery_cost_vs_expected?.cost} • ROI: {plan.recovery_cost_vs_expected?.roi}</p>
            </motion.div>
            <motion.div variants={item} className="card">
              <p className="form-label">AI Confidence</p>
              <h2 style={{ color: 'var(--green)' }}>{plan.ai_confidence?.score}</h2>
              <p className="text-muted text-sm" style={{ fontSize: '0.75rem' }}>{plan.ai_confidence?.reason}</p>
            </motion.div>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-6">
            <motion.div variants={item} className="card">
              <h3 className="mb-4"><AlertTriangle className="inline mr-2" size={20} /> AI Risk Analysis</h3>
              <p className="form-label">Borrower Persona</p>
              <p className="mb-4 px-3 py-2 bg-dark rounded font-semibold">{plan.borrower_persona}</p>
              
              <p className="form-label mb-2">Top Factors Affecting Risk (SHAP)</p>
              <div className="shap-bars">
                {plan.shap_factors?.map((f: any, i: number) => (
                  <div key={i} className="mb-2">
                    <div className="flex justify-between text-sm mb-1">
                      <span>{f.feature}</span>
                      <span className={f.impact === 'High' ? 'text-red' : 'text-yellow'}>{f.impact} Impact</span>
                    </div>
                    <div className="w-full bg-dark rounded h-2">
                      <div className={`h-2 rounded ${f.impact === 'High' ? 'bg-red' : 'bg-yellow'}`} style={{ width: `${Math.min(100, f.value)}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div variants={item} className="card">
              <h3 className="mb-4"><CheckCircle className="inline mr-2" size={20} /> Recommended Strategy</h3>
              <div className="mb-4 p-4 rounded" style={{ background: 'rgba(123, 97, 255, 0.1)', border: '1px solid rgba(123, 97, 255, 0.3)' }}>
                <p className="form-label" style={{ color: 'var(--primary-glow)' }}>Best Next Action</p>
                <p className="font-semibold">{plan.best_next_action}</p>
              </div>
              
              <p className="form-label">Suggested Offer</p>
              <ul className="mb-4 space-y-2">
                {plan.suggested_offer?.map((offer: string, i: number) => (
                  <li key={i} className="flex items-center gap-2"><CheckCircle size={16} style={{ color: 'var(--green)' }}/> {offer}</li>
                ))}
              </ul>
            </motion.div>
          </div>

          <motion.div variants={item} className="card mb-6">
             <h3 className="mb-4"><MessageSquare className="inline mr-2" size={20} /> Communication Strategy</h3>
             <div className="grid grid-cols-4 gap-4">
                {plan.channel_effectiveness?.map((ch: any, i: number) => (
                  <div key={i} className="p-3 bg-dark rounded text-center">
                    <p className="font-bold mb-1">
                      {ch.channel === 'Phone' && <Phone size={16} className="inline mr-1"/>}
                      {ch.channel === 'Email' && <Mail size={16} className="inline mr-1"/>}
                      {ch.channel === 'SMS' && <MessageSquare size={16} className="inline mr-1"/>}
                      {ch.channel === 'WhatsApp' && <Smartphone size={16} className="inline mr-1"/>}
                      {ch.channel}
                    </p>
                    <p style={{ color: parseInt(ch.rate) > 70 ? 'var(--green)' : 'var(--yellow)'}} className="text-xl font-bold">{ch.rate}</p>
                    <p className="text-xs text-muted">Success Rate</p>
                  </div>
                ))}
             </div>
             <div className="mt-4 p-3 bg-dark rounded">
               <p className="form-label text-sm">AI Collection Notes</p>
               <p className="text-sm italic">"{plan.ai_collection_notes}"</p>
             </div>
          </motion.div>

          <motion.div variants={item} className="card mb-6">
            <h3 className="mb-4"><Calendar className="inline mr-2" size={20} /> Collection Timeline</h3>
            <div className="timeline-container">
              {plan.collection_timeline?.map((step: any, i: number) => (
                <div key={i} className="timeline-item flex gap-4 mb-4">
                  <div className="timeline-week font-bold text-primary w-16 pt-1">{step.week}</div>
                  <div className="timeline-dot w-3 h-3 rounded-full bg-primary mt-2"></div>
                  <div className="timeline-action bg-dark p-3 rounded flex-1">{step.action}</div>
                </div>
              ))}
            </div>
          </motion.div>

          <div className="text-center mt-8">
            <button className="btn btn-secondary" onClick={() => { setPlan(null); setSelectedBorrower(null); }}>Start Over</button>
          </div>
        </motion.div>
      )}
    </div>
  )
}
