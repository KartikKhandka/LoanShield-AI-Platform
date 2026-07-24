
import { motion } from 'framer-motion'
import { CheckCircle, ShieldCheck } from 'lucide-react'
import { useState, useEffect } from 'react'

export function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0)
  
  const steps = [
    "Initializing Secure Banking Environment...",
    "Database Connected",
    "Loading Portfolio",
    "Prediction Model Loaded",
    "Recovery Engine Ready",
    "Dashboard Initialized"
  ]

  useEffect(() => {
    const timer = setInterval(() => {
      setStep(s => {
        if (s >= steps.length - 1) {
          clearInterval(timer)
          setTimeout(onComplete, 800)
          return s
        }
        return s + 1
      })
    }, 400)
    return () => clearInterval(timer)
  }, [onComplete])

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh]">
      <motion.div 
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mb-8"
      >
        <ShieldCheck size={80} style={{ color: 'var(--primary-glow)' }} />
      </motion.div>
      <h1 className="mb-8 text-2xl font-bold tracking-wider" style={{ color: 'var(--primary-glow)' }}>
        LOANSHIELD AI ENTERPRISE
      </h1>
      
      <div className="w-full max-w-md bg-dark p-6 rounded-lg border border-gray-800" style={{ minHeight: '300px' }}>
        {steps.map((text, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: i <= step ? 1 : 0, x: i <= step ? 0 : -20 }}
            className={`flex items-center gap-3 mb-4 ${i === 0 ? 'text-primary font-bold mb-6 text-lg' : 'text-gray-300'}`}
          >
            {i > 0 && <CheckCircle size={18} className="text-green-500" style={{ color: 'var(--green)' }} />}
            <span className="font-mono">{text}</span>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
