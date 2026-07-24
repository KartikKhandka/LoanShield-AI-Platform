import { useState } from 'react'
import type { PredictionResponse } from '../types'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'

const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }

const fields = [
  { name: 'first_name', label: 'First Name', type: 'text' },
  { name: 'last_name', label: 'Last Name', type: 'text' },
  { name: 'loan_amount', label: 'Loan Amount ($)', type: 'number' },
  { name: 'annual_income', label: 'Annual Income ($)', type: 'number' },
  { name: 'credit_score', label: 'Credit Score', type: 'number' },
  { name: 'debt_to_income_ratio', label: 'Debt-to-Income Ratio', type: 'number' },
  { name: 'employment_length_years', label: 'Employment (Years)', type: 'number' },
  { name: 'open_accounts', label: 'Open Accounts', type: 'number' },
  { name: 'payment_history_score', label: 'Payment History Score', type: 'number' },
  { name: 'loan_term_months', label: 'Loan Term (Months)', type: 'number' },
  { name: 'interest_rate', label: 'Interest Rate (%)', type: 'number' },
]

export function PredictRisk() {
  const [formData, setFormData] = useState({
    first_name: '', last_name: '', loan_amount: '', annual_income: '',
    employment_length_years: '5', credit_score: '', debt_to_income_ratio: '',
    open_accounts: '5', payment_history_score: '0.9', loan_term_months: '36', interest_rate: '10.5',
  })
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<PredictionResponse | null>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch(import.meta.env.VITE_API_URL + '/api/v1/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          loan_amount: parseFloat(formData.loan_amount),
          annual_income: parseFloat(formData.annual_income),
          employment_length_years: parseFloat(formData.employment_length_years),
          credit_score: parseInt(formData.credit_score),
          debt_to_income_ratio: parseFloat(formData.debt_to_income_ratio),
          open_accounts: parseInt(formData.open_accounts),
          payment_history_score: parseFloat(formData.payment_history_score),
          loan_term_months: parseInt(formData.loan_term_months),
          interest_rate: parseFloat(formData.interest_rate),
        }),
      })
      const data = await res.json()
      setResult(data)
      toast.success('Prediction generated successfully!')
    } catch (err) {
      console.error(err)
      toast.error('Failed to generate prediction.')
    } finally {
      setLoading(false)
    }
  }

  const riskColor = result?.risk_category === 'High Risk' ? 'var(--danger)' : result?.risk_category === 'Medium Risk' ? 'var(--warning)' : 'var(--success)'

  return (
    <motion.div
      variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } }}
      initial="hidden"
      animate="show"
      style={{ maxWidth: 800, margin: '0 auto' }}
    >
      <motion.div variants={item} className="page-header">
        <h1>Predict Risk</h1>
        <p>Evaluate borrower default probability using the neural network model.</p>
      </motion.div>

      <motion.div variants={item} className="card">
        {result ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="text-center"
            style={{ padding: 'var(--space-10) 0' }}
          >
            {/* Risk Gauge */}
            <div style={{ margin: '0 auto var(--space-6)', width: 140, height: 140, borderRadius: '50%', border: `3px solid ${riskColor}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
              <span className="font-mono font-bold" style={{ fontSize: 'var(--text-3xl)', color: riskColor }}>
                {(result.default_probability * 100).toFixed(0)}%
              </span>
              <span className="text-xs text-tertiary">Default</span>
            </div>

            <h2 style={{ color: riskColor, marginBottom: 'var(--space-3)' }}>{result.risk_category}</h2>

            {result.explanation && (
              <p className="text-sm text-secondary" style={{ maxWidth: 500, margin: '0 auto var(--space-6)' }}>
                {result.explanation}
              </p>
            )}

            <button className="btn btn-ghost" onClick={() => setResult(null)}>Analyze Another Borrower</button>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="grid grid-2 gap-4 mb-6">
              {fields.map(f => (
                <div key={f.name} className="form-group">
                  <label className="form-label">{f.label}</label>
                  <input
                    type={f.type}
                    name={f.name}
                    value={(formData as any)[f.name]}
                    onChange={handleChange}
                    className="form-input"
                    required={f.name === 'first_name' || f.name === 'last_name' || f.name === 'loan_amount' || f.name === 'annual_income' || f.name === 'credit_score' || f.name === 'debt_to_income_ratio'}
                    step={f.type === 'number' ? 'any' : undefined}
                  />
                </div>
              ))}
            </div>
            <button className="btn btn-primary w-full" type="submit" disabled={loading} style={{ padding: 'var(--space-4) var(--space-8)' }}>
              {loading ? 'Analyzing...' : 'Run Prediction Model'}
            </button>
          </form>
        )}
      </motion.div>
    </motion.div>
  )
}
