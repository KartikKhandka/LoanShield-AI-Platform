import { useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Dashboard } from './components/Dashboard'
import { BorrowerTable } from './components/BorrowerTable'
import { PredictRisk } from './components/PredictRisk'
import { RecoveryView } from './components/RecoveryView'
import { ActivityTimeline } from './components/ActivityTimeline'
import { ControlCenter } from './components/ControlCenter'

const tabs = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'borrowers', label: 'Portfolio' },
  { id: 'predict', label: 'Predict' },
  { id: 'recovery', label: 'Recovery' },
  { id: 'timeline', label: 'Activity' },
  { id: 'settings', label: 'Settings' },
]

function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [selectedBorrower, setSelectedBorrower] = useState<number | null>(null)
  const [riskFilter, setRiskFilter] = useState<string>('All')
  const [isScrolled, setIsScrolled] = useState(false)

  return (
    <div className="app-shell">
      <motion.nav
        className={`top-nav ${isScrolled ? 'scrolled' : ''}`}
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="nav-brand">
          <ShieldCheck size={22} />
          LoanShield AI
        </div>
        <div className="nav-links">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`nav-link ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(tab.id)
                if (tab.id === 'borrowers') setSelectedBorrower(null)
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </motion.nav>

      <main
        className="main-scroll-area"
        onScroll={(e) => setIsScrolled((e.target as HTMLElement).scrollTop > 20)}
      >
        <div className="page-container">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeTab === 'dashboard' && <Dashboard setActiveTab={setActiveTab} setRiskFilter={setRiskFilter} />}
              {activeTab === 'borrowers' && <BorrowerTable setActiveTab={setActiveTab} onSelectBorrower={setSelectedBorrower} riskFilter={riskFilter} setRiskFilter={setRiskFilter} />}
              {activeTab === 'predict' && <PredictRisk />}
              {activeTab === 'recovery' && <RecoveryView initialBorrowerId={selectedBorrower} />}
              {activeTab === 'timeline' && <ActivityTimeline />}
              {activeTab === 'settings' && <ControlCenter />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  )
}

export default App
