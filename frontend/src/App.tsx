import { useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Dashboard } from './components/Dashboard'
import { BorrowerTable } from './components/BorrowerTable'
import { PredictRisk } from './components/PredictRisk'
import { RecoveryView } from './components/RecoveryView'
import { AuditLogView } from './components/AuditLogView'
import './App.css'

function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [selectedBorrower, setSelectedBorrower] = useState<number | null>(null)

  return (
    <motion.div 
      className="app-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
    >
      <div className="bg-orbs">
        <div className="orb-1"></div>
        <div className="orb-2"></div>
      </div>
      
      <motion.nav 
        className="top-nav"
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <div className="nav-brand">
          <ShieldCheck size={28} style={{ color: 'var(--primary-glow)' }} />
          LoanShield AI
        </div>
        <div className="nav-links">
          <button 
            className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard
          </button>
          <button 
            className={`nav-link ${activeTab === 'borrowers' ? 'active' : ''}`}
            onClick={() => { setActiveTab('borrowers'); setSelectedBorrower(null); }}
          >
            Portfolio
          </button>
          <button 
            className={`nav-link ${activeTab === 'predict' ? 'active' : ''}`}
            onClick={() => setActiveTab('predict')}
          >
            Predict Risk
          </button>
          <button 
            className={`nav-link ${activeTab === 'recovery' ? 'active' : ''}`}
            onClick={() => setActiveTab('recovery')}
          >
            Recovery Strategy
          </button>
          <button 
            className={`nav-link ${activeTab === 'audit' ? 'active' : ''}`}
            onClick={() => setActiveTab('audit')}
          >
            Audit Log
          </button>
        </div>
      </motion.nav>
      
      <motion.main 
        className="main-content"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.4 }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === 'dashboard' && <Dashboard setActiveTab={setActiveTab} />}
            {activeTab === 'borrowers' && <BorrowerTable setActiveTab={setActiveTab} onSelectBorrower={setSelectedBorrower} />}
            {activeTab === 'predict' && <PredictRisk />}
            {activeTab === 'recovery' && <RecoveryView initialBorrowerId={selectedBorrower} />}
            {activeTab === 'audit' && <AuditLogView />}
          </motion.div>
        </AnimatePresence>
      </motion.main>
    </motion.div>
  )
}

export default App
