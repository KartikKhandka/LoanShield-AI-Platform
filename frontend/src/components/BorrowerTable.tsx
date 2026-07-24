
import { useState, useEffect } from 'react'
import { Search, ChevronRight } from 'lucide-react'

export function BorrowerTable({ setActiveTab, onSelectBorrower }: { setActiveTab: any, onSelectBorrower: any }) {
  const [borrowers, setBorrowers] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    fetch('http://localhost:8000/api/v1/borrowers?page_size=200')
      .then(res => res.json())
      .then(data => setBorrowers(data.borrowers || []))
      .catch(console.error)
  }, [])

  const filtered = borrowers.filter(b => {
    const matchesSearch = (b.first_name + " " + b.last_name).toLowerCase().includes(search.toLowerCase()) || b.borrower_id?.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'All' || b.risk_category === filter;
    return matchesSearch && matchesFilter;
  })

  return (
    <div className="space-y-6">
      <div className="card flex justify-between items-center py-4">
        <div className="flex gap-4 w-1/2">
          <div className="relative w-full">
            <Search className="absolute left-3 top-3 text-muted" size={18} />
            <input 
              type="text" 
              placeholder="Search by Name or Loan ID..." 
              className="form-input pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="flex gap-2">
          {['All', 'High Risk', 'Medium Risk', 'Low Risk'].map(f => (
            <button 
              key={f}
              className={`btn ${filter === f ? 'btn-primary' : 'btn-secondary'} text-sm py-1 px-3`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <table className="w-full text-left" style={{ borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: 'rgba(255,255,255,0.02)' }}>
              <th className="p-4 font-semibold text-muted text-sm uppercase tracking-wider">Borrower</th>
              <th className="p-4 font-semibold text-muted text-sm uppercase tracking-wider">Loan ID</th>
              <th className="p-4 font-semibold text-muted text-sm uppercase tracking-wider">Amount</th>
              <th className="p-4 font-semibold text-muted text-sm uppercase tracking-wider">Credit</th>
              <th className="p-4 font-semibold text-muted text-sm uppercase tracking-wider">Risk Level</th>
              <th className="p-4 font-semibold text-muted text-sm uppercase tracking-wider">Probability</th>
              <th className="p-4"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-muted">
                  {borrowers.length === 0 ? "Portfolio is currently empty. Generate predictions to begin." : "No borrowers match your filters."}
                </td>
              </tr>
            ) : filtered.map(b => (
              <tr key={b.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }} className="hover:bg-dark transition-colors">
                <td className="p-4 font-medium">{b.first_name} {b.last_name}</td>
                <td className="p-4 font-mono text-sm text-muted">{b.borrower_id}</td>
                <td className="p-4">${b.loan_amount?.toLocaleString()}</td>
                <td className="p-4">{b.credit_score}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${b.risk_category === 'High Risk' ? 'bg-red text-white' : b.risk_category === 'Medium Risk' ? 'bg-yellow text-black' : 'bg-green text-white'}`}>
                    {b.risk_category}
                  </span>
                </td>
                <td className="p-4">{(b.default_probability * 100).toFixed(1)}%</td>
                <td className="p-4 text-right">
                  <button 
                    className="btn btn-secondary text-xs px-3 py-1 flex items-center ml-auto gap-1 hover:text-primary hover:border-primary"
                    onClick={() => {
                      onSelectBorrower(b.id);
                      setActiveTab('recovery');
                    }}
                  >
                    Action <ChevronRight size={14}/>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
