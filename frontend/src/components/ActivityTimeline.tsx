import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Clock, Download, ShieldAlert, Zap } from 'lucide-react'

interface AuditLogEntry {
  id: string
  timestamp: string
  action: string
  user: string
  status: string
}

const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }

export function ActivityTimeline() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(import.meta.env.VITE_API_URL + '/api/v1/audit/logs')
      .then(res => res.json())
      .then(data => {
        setLogs(data.logs || [])
        setLoading(false)
      })
      .catch(err => {
        console.error("Failed to fetch logs:", err)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="skeleton" style={{ height: 28, width: 200 }} />
        {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 60 }} />)}
      </div>
    )
  }

  const getIcon = (action: string) => {
    if (action.includes('Prediction') || action.includes('analysis')) return <Zap size={14} style={{ color: 'var(--accent)' }} />
    if (action.includes('Recovery')) return <ShieldAlert size={14} style={{ color: 'var(--danger)' }} />
    if (action.includes('Export')) return <Download size={14} style={{ color: 'var(--success)' }} />
    return <Clock size={14} style={{ color: 'var(--text-tertiary)' }} />
  }

  return (
    <motion.div
      variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } }}
      initial="hidden"
      animate="show"
      style={{ maxWidth: 720, margin: '0 auto' }}
    >
      <motion.div variants={item} className="page-header">
        <h1>Activity</h1>
        <p>System events and AI model actions.</p>
      </motion.div>

      {logs.length === 0 ? (
        <motion.div variants={item} className="card text-center p-6">
          <p className="text-sm text-tertiary">No activity recorded yet.</p>
        </motion.div>
      ) : (
        <div className="timeline">
          {logs.map((log) => (
            <motion.div
              key={log.id}
              className="timeline-entry"
              variants={item}
            >
              <div className="timeline-dot" />
              <div className="timeline-content">
                <div className="flex items-center gap-2 mb-1">
                  {getIcon(log.action)}
                  <span className="timeline-time">{new Date(log.timestamp).toLocaleString()}</span>
                </div>
                <div className="timeline-action">{log.action}</div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  )
}
