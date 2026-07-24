
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Clock } from 'lucide-react'

export function AuditLogView() {
  const [logs, setLogs] = useState<any[]>([])

  useEffect(() => {
    fetch('http://localhost:8000/api/v1/audit-log')
      .then(res => res.json())
      .then(data => setLogs(data.logs || []))
      .catch(console.error)
  }, [])

  return (
    <div className="card max-w-4xl mx-auto">
      <h2 className="mb-6 flex items-center gap-2"><Clock /> System Audit Log</h2>
      <div className="timeline-container">
        {logs.map((log, i) => (
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            key={log.id} 
            className="timeline-item flex gap-6 mb-6"
          >
            <div className="timeline-week text-sm text-muted w-32 pt-1">
              {new Date(log.timestamp).toLocaleTimeString()}
            </div>
            <div className="timeline-dot w-3 h-3 rounded-full bg-primary mt-2 shadow-[0_0_10px_var(--primary-glow)]"></div>
            <div className="timeline-action bg-dark p-4 rounded flex-1 border border-gray-800">
              <p className="font-semibold mb-1">{log.action}</p>
              <p className="text-xs text-muted">User: {log.user} | Status: <span className="text-green-500">{log.status}</span></p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
