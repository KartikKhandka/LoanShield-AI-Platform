
import { useState } from 'react'
import { Zap, ShieldCheck } from 'lucide-react'

export function PredictRisk() {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    loan_amount: '',
    annual_income: '',
    employment_length_years: '5',
    credit_score: '',
    debt_to_income_ratio: '',
    open_accounts: '5',
    payment_history_score: '0.9',
    loan_term_months: '36',
    interest_rate: '10.5'
  })
  
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('http://localhost:8000/api/v1/predict', {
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
          interest_rate: parseFloat(formData.interest_rate)
        })
      })
      const data = await res.json()
      setResult(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1 className="mb-1 text-center">Predictive Risk Engine</h1>
      <p className="mb-8 text-center text-muted">Input borrower details to evaluate default risk using our neural network.</p>
      
      <div className="card">
        {result ? (
          <div className="text-center" style={{ padding: '2rem 0' }}>
            <h2 className="mb-4" style={{ 
              color: result.risk_category === 'High Risk' ? 'var(--red)' : 
                     result.risk_category === 'Medium Risk' ? 'var(--yellow)' : 'var(--green)' 
            }}>
              {result.risk_category}
            </h2>
            <p className="mb-4">{result.explanation}</p>
            <p className="mb-4 text-muted">Probability of default: {(result.default_probability * 100).toFixed(1)}%</p>
            <button className="btn btn-secondary" onClick={() => setResult(null)}>Analyze Another</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input type="text" name="first_name" value={formData.first_name} onChange={handleChange} className="form-input" required />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input type="text" name="last_name" value={formData.last_name} onChange={handleChange} className="form-input" required />
              </div>
            </div>
            
            <div className="form-group mb-4">
              <label className="form-label">Loan Amount ($)</label>
              <input type="number" name="loan_amount" value={formData.loan_amount} onChange={handleChange} className="form-input" required />
            </div>
            
            <div className="form-group mb-4">
              <label className="form-label">Annual Income ($)</label>
              <input type="number" name="annual_income" value={formData.annual_income} onChange={handleChange} className="form-input" required />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">Credit Score</label>
                <input type="number" name="credit_score" value={formData.credit_score} onChange={handleChange} className="form-input" required />
              </div>
              <div className="form-group">
                <label className="form-label">Debt-to-Income Ratio</label>
                <input type="number" step="0.01" name="debt_to_income_ratio" value={formData.debt_to_income_ratio} onChange={handleChange} className="form-input" required />
              </div>
            </div>
            
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '2rem' }} disabled={loading}>
              {loading ? <Zap className="animate-pulse inline mr-2" /> : <ShieldCheck className="inline mr-2" />}
              {loading ? 'Analyzing Neural Network...' : 'Generate AI Prediction'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
