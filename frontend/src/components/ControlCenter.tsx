import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Brain, Sliders, Link as LinkIcon, 
  Database, Sparkles, Activity, 
  Cpu, Info, ChevronDown 
} from 'lucide-react'

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } }
const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }

function ExpandableCard({ title, icon: Icon, children, defaultOpen = false }: { title: string, icon: any, children: React.ReactNode, defaultOpen?: boolean }) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <motion.div variants={item} className="card" style={{ padding: 0, overflow: 'hidden' }}>
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        style={{ 
          width: '100%', padding: 'var(--space-5) var(--space-6)', display: 'flex', alignItems: 'center', 
          justifyContent: 'space-between', background: 'transparent', border: 'none', cursor: 'pointer',
          color: 'var(--text-primary)'
        }}
      >
        <div className="flex items-center gap-3">
          <div style={{ color: 'var(--accent)', padding: 'var(--space-2)', background: 'rgba(139, 92, 246, 0.1)', borderRadius: 8 }}>
            <Icon size={18} />
          </div>
          <span className="font-medium">{title}</span>
        </div>
        <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown size={18} style={{ color: 'var(--text-tertiary)' }} />
        </motion.div>
      </button>
      
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <div style={{ padding: '0 var(--space-6) var(--space-6) var(--space-6)', borderTop: '1px solid var(--border)' }}>
              <div style={{ paddingTop: 'var(--space-5)' }}>
                {children}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function Toggle({ label, defaultChecked = true }: { label: string, defaultChecked?: boolean }) {
  const [checked, setChecked] = useState(defaultChecked)
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm">{label}</span>
      <button 
        onClick={() => setChecked(!checked)}
        style={{
          width: 36, height: 20, borderRadius: 10, position: 'relative',
          background: checked ? 'var(--accent)' : 'var(--bg-card)',
          border: `1px solid ${checked ? 'var(--accent)' : 'var(--border)'}`,
          transition: 'all 0.2s'
        }}
      >
        <div style={{
          width: 14, height: 14, borderRadius: 7, background: '#fff',
          position: 'absolute', top: 2, left: checked ? 18 : 2,
          transition: 'all 0.2s'
        }} />
      </button>
    </div>
  )
}

function StatusIndicator({ label, status = 'Healthy' }: { label: string, status?: string }) {
  const color = status === 'Healthy' || status === 'Connected' || status === 'Online' || status === 'Loaded' 
    ? 'var(--success)' : status === 'Disconnected' ? 'var(--text-tertiary)' : 'var(--warning)';
  return (
    <div className="flex items-center justify-between py-2 border-b border-border last:border-0">
      <span className="text-sm">{label}</span>
      <div className="flex items-center gap-2">
        <div style={{ width: 6, height: 6, borderRadius: 3, background: color, boxShadow: `0 0 8px ${color}` }} />
        <span className="text-xs" style={{ color }}>{status}</span>
      </div>
    </div>
  )
}

function CustomSelect({ options, value, onChange }: { options: string[], value?: string, onChange?: (val: string) => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState(value || options[0]);
  const [hoveredOpt, setHoveredOpt] = useState<string | null>(null);

  return (
    <div style={{ position: 'relative', width: '100%' }}>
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
        <span>{selected}</span>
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
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
              background: '#151520', 
              border: '1px solid var(--border)',
              boxShadow: '0 10px 25px rgba(0,0,0,0.8)'
            }}
          >
            {options.map((opt) => (
              <div 
                key={opt}
                onMouseEnter={() => setHoveredOpt(opt)}
                onMouseLeave={() => setHoveredOpt(null)}
                onClick={() => { setSelected(opt); setIsOpen(false); if(onChange) onChange(opt); }}
                style={{ 
                  padding: 'var(--space-3) var(--space-4)',
                  fontSize: 'var(--text-sm)',
                  cursor: 'pointer',
                  transition: 'background 0.2s',
                  color: selected === opt ? 'var(--accent)' : 'var(--text-primary)',
                  background: selected === opt 
                    ? 'rgba(139, 92, 246, 0.1)' 
                    : (hoveredOpt === opt ? 'rgba(255, 255, 255, 0.05)' : 'transparent')
                }}
              >
                {opt}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      {isOpen && <div onClick={() => setIsOpen(false)} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 40 }} />}
    </div>
  )
}

export function ControlCenter() {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      style={{ maxWidth: 1000, margin: '0 auto' }}
    >
      <motion.div variants={item} className="page-header">
        <h1>Control Center</h1>
        <p>Enterprise administration, AI configuration, and system monitoring.</p>
      </motion.div>

      <div className="grid grid-2 gap-6">
        
        <ExpandableCard title="AI Prediction Model" icon={Brain} defaultOpen={true}>
          <div className="space-y-4">
            <div className="form-group">
              <label className="form-label">Active Model Version</label>
              <CustomSelect options={[
                "LoanShield-XGBoost-v3.2",
                "LoanShield-RandomForest-v2.8",
                "LoanShield-LightGBM-v1.5",
                "LoanShield-Ensemble-Beta"
              ]} />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-tertiary">Prediction Threshold</span>
                <span className="font-mono text-accent">70%</span>
              </div>
              <div style={{ height: 6, background: 'var(--bg-card)', borderRadius: 3, overflow: 'hidden', display: 'flex' }}>
                <div style={{ width: '40%', background: 'var(--success)' }} />
                <div style={{ width: '30%', background: 'var(--warning)' }} />
                <div style={{ width: '30%', background: 'var(--danger)' }} />
              </div>
              <div className="flex justify-between text-xs mt-2 text-tertiary">
                <span>Low Risk &lt;40%</span>
                <span>Medium 40-69%</span>
                <span>High &ge;70%</span>
              </div>
            </div>
            <button className="btn btn-primary btn-sm w-full mt-2">Save Configuration</button>
          </div>
        </ExpandableCard>


        <ExpandableCard title="Risk Thresholds" icon={Sliders}>
          <div className="space-y-5">
            {[ { label: 'High Risk Threshold', val: '80%', color: 'var(--danger)' },
               { label: 'Medium Risk Threshold', val: '55%', color: 'var(--warning)' },
               { label: 'Low Risk Threshold', val: '30%', color: 'var(--success)' } 
            ].map(t => (
              <div key={t.label}>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-tertiary">{t.label}</span>
                  <span className="font-mono" style={{ color: t.color }}>{t.val}</span>
                </div>
                <input type="range" className="w-full" style={{ accentColor: t.color }} />
              </div>
            ))}
          </div>
        </ExpandableCard>


        <ExpandableCard title="API Integrations" icon={LinkIcon}>
          <div className="space-y-1">
            <StatusIndicator label="Core Banking DB" status="Connected" />
            <StatusIndicator label="Redis Cache" status="Connected" />
            <StatusIndicator label="Prediction Engine" status="Healthy" />
            <StatusIndicator label="OpenAI GPT (LLM)" status="Online" />
            <StatusIndicator label="Credit Bureau API" status="Rate Limited" />
          </div>
        </ExpandableCard>


        <ExpandableCard title="Data Management" icon={Database}>
          <div className="grid grid-2 gap-3">
            <button className="btn btn-ghost text-xs">Export Database</button>
            <button className="btn btn-ghost text-xs">Backup Now</button>
            <button className="btn btn-ghost text-xs">Import Borrowers</button>
            <button className="btn btn-ghost text-xs">Restore Backup</button>
            <button className="btn btn-ghost text-xs" style={{ gridColumn: 'span 2' }}>Download Audit Logs</button>
          </div>
        </ExpandableCard>

        <ExpandableCard title="AI Explainability (XAI)" icon={Sparkles}>
          <div className="space-y-4">
            <Toggle label="Generate SHAP Values" />
            <div>
              <label className="form-label mb-2">Confidence Threshold</label>
              <div className="flex justify-between items-center">
                <input type="range" className="flex-1 mr-4" />
                <span className="font-mono text-xs text-accent">85%</span>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Explanation Depth</label>
              <CustomSelect options={[
                "Simple (Customer Facing)",
                "Detailed (Analyst Level)",
                "Expert (Data Science)"
              ]} />
            </div>
          </div>
        </ExpandableCard>

        <ExpandableCard title="Model Monitoring" icon={Activity}>
          <div className="grid grid-2 gap-4">
            <div className="card-inset p-3 text-center">
              <div className="text-xl font-mono font-bold text-success">94.8%</div>
              <div className="text-xs text-tertiary mt-1">Prediction Accuracy</div>
            </div>
            <div className="card-inset p-3 text-center">
              <div className="text-xl font-mono font-bold text-warning">1.2%</div>
              <div className="text-xs text-tertiary mt-1">Model Drift</div>
            </div>
          </div>
          <div className="flex justify-between items-center mt-4 pt-4 border-t border-border">
            <span className="text-xs text-tertiary">Last Retrained</span>
            <span className="text-xs font-medium">5 days ago</span>
          </div>
          <div className="flex justify-between items-center mt-2">
            <span className="text-xs text-tertiary">Current Version</span>
            <span className="text-xs font-medium font-mono text-accent">v3.2.1</span>
          </div>
        </ExpandableCard>

        <ExpandableCard title="System Performance" icon={Cpu}>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-tertiary">CPU Usage</span>
                <span className="font-mono">24%</span>
              </div>
              <div style={{ height: 4, background: 'var(--bg-card)', borderRadius: 2 }}><div style={{ width: '24%', height: '100%', background: 'var(--accent)', borderRadius: 2 }} /></div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-tertiary">Memory Usage</span>
                <span className="font-mono">4.2 GB</span>
              </div>
              <div style={{ height: 4, background: 'var(--bg-card)', borderRadius: 2 }}><div style={{ width: '65%', height: '100%', background: 'var(--warning)', borderRadius: 2 }} /></div>
            </div>
            <div className="grid grid-3 gap-2 mt-4">
              <div className="text-center p-2 rounded bg-dark">
                <div className="text-xs font-mono text-success mb-1">12ms</div>
                <div className="text-[10px] text-tertiary uppercase">DB Latency</div>
              </div>
              <div className="text-center p-2 rounded bg-dark">
                <div className="text-xs font-mono text-accent mb-1">45ms</div>
                <div className="text-[10px] text-tertiary uppercase">Inference</div>
              </div>
              <div className="text-center p-2 rounded bg-dark">
                <div className="text-xs font-mono text-primary mb-1">128ms</div>
                <div className="text-[10px] text-tertiary uppercase">Avg Res</div>
              </div>
            </div>
          </div>
        </ExpandableCard>


        <ExpandableCard title="About LoanShield AI" icon={Info}>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-tertiary">Product</span><span className="font-medium">LoanShield AI Enterprise</span></div>
            <div className="flex justify-between"><span className="text-tertiary">Version</span><span className="font-mono text-accent">2.1.0-stable</span></div>
            <div className="flex justify-between"><span className="text-tertiary">Built by</span><span className="font-medium">Kartik Khandka</span></div>
            <div className="pt-3 mt-1 border-t border-border grid grid-2 gap-y-2">
              <div className="text-xs"><span className="text-tertiary block mb-1">Backend</span>FastAPI</div>
              <div className="text-xs"><span className="text-tertiary block mb-1">Frontend</span>React + Vite</div>
              <div className="text-xs"><span className="text-tertiary block mb-1">Database</span>PostgreSQL</div>
              <div className="text-xs"><span className="text-tertiary block mb-1">AI Engine</span>XGBoost + SHAP</div>
            </div>
          </div>
        </ExpandableCard>

      </div>
    </motion.div>
  )
}
