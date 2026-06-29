'use client'
import { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'

interface Step { num: string; title: string; desc: string; status: 'done' | 'active' | 'pending'; agent?: string; progress?: number; elapsed?: string }
interface LogEntry { time: string; level: string; color: string; msg: string }

const STEPS: Step[] = [
  { num: '01', title: 'PLANNING & TRUST VERIFICATION', desc: 'NEXUS decomposed the job into subtasks via Claude AI. Reputation Oracle checked 3 specialist agents.', status: 'done', elapsed: '2.1s' },
  { num: '02', title: 'DATA ACQUISITION',              desc: 'Fetching on-chain metrics, utilization rates, and collateral data from protocol subgraph.', status: 'active', agent: 'agnt_data_44x', progress: 70 },
  { num: '03', title: 'RISK SIMULATION ENGINE',        desc: 'Running Monte Carlo simulations for price volatility scenarios across 1,000 paths.', status: 'pending' },
  { num: '04', title: 'SYNTHESIS & REPORTING',         desc: 'Aggregating agent outputs into final structured result + executive summary.', status: 'pending' },
]

const INIT_LOGS: LogEntry[] = [
  { time: '14:23:18', level: 'NEXUS',    color: '#33D474', msg: 'Initializing job JOB_7F2A...' },
  { time: '14:23:19', level: 'NEXUS',    color: '#33D474', msg: 'Wallet approved. CAPVault escrow locked. $6.25 USDC.' },
  { time: '14:23:20', level: 'ORACLE',   color: '#A8FFD0', msg: 'Trust checks passed — 3/3 agents approved (threshold: 85%).' },
  { time: '14:23:21', level: 'NEXUS',    color: '#33D474', msg: 'Planning complete. Dispatching 3 specialist agents.' },
  { time: '14:23:22', level: 'DISPATCH', color: '#7AAE8A', msg: 'Deploying agnt_data_44x on CROO network...' },
  { time: '14:23:23', level: 'DATA',     color: '#D9FFE6', msg: 'agnt_data_44x connected. Querying Aave V3 pool reserves...' },
  { time: '14:23:24', level: 'DATA',     color: '#D9FFE6', msg: 'Received 144 data points. Calculating weighted averages...' },
]
const ROLLING_LOGS: Omit<LogEntry,'time'>[] = [
  { level: 'DATA',     color: '#D9FFE6', msg: 'Fetching wstETH collateral ratio from Chainlink oracle...' },
  { level: 'DATA',     color: '#D9FFE6', msg: 'Indexing GHO liquidity providers — 1,204 positions found.' },
  { level: 'NEXUS',    color: '#33D474', msg: 'Balancing agent cluster — redistributing 2 subtasks.' },
  { level: 'DATA',     color: '#D9FFE6', msg: 'Computing weighted collateral ratios across pools...' },
  { level: 'ORACLE',   color: '#A8FFD0', msg: 'Health factor snapshot: 1.34 — within safe range.' },
  { level: 'NEXUS',    color: '#33D474', msg: 'Step 2 progress: 72%. ETA < 30s.' },
]

export default function JobExecution() {
  const { id } = useParams<{ id: string }>()
  const [logs, setLogs] = useState<LogEntry[]>(INIT_LOGS)
  const [elapsed, setElapsed] = useState(0)
  const [progress, setProgress] = useState(70)
  const termRef = useRef<HTMLDivElement>(null)
  const logIdx = useRef(0)

  useEffect(() => { const t = setInterval(() => setElapsed(e => e + 1), 1000); return () => clearInterval(t) }, [])
  useEffect(() => {
    const t = setInterval(() => {
      const entry = ROLLING_LOGS[logIdx.current % ROLLING_LOGS.length]
      logIdx.current++
      const now = new Date()
      const time = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}:${String(now.getSeconds()).padStart(2,'0')}`
      setLogs(l => [...l.slice(-60), { ...entry, time }])
      setProgress(p => Math.min(95, p + Math.random() * 1.5))
    }, 2200)
    return () => clearInterval(t)
  }, [])
  useEffect(() => { if (termRef.current) termRef.current.scrollTop = termRef.current.scrollHeight }, [logs])

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2,'0')}:${String(s % 60).padStart(2,'0')}`
  const r = 38
  const circumference = 2 * Math.PI * r
  const offset = circumference - (circumference * progress / 100)

  const COSTS = [
    ['Reputation Oracle (×3)',       1.50],
    ['Data Agent (agnt_data_44x)',    1.25],
    ['Simulation (agnt_sim_89z)',     2.00],
    ['Writer (agnt_write_12a)',       0.50],
    ['NEXUS Coordination Margin',     1.00],
  ] as const
  const total = COSTS.reduce((a, [,v]) => a + v, 0)

  return (
    <div className="min-h-screen bg-background flex flex-col" style={{ fontFamily: 'Hanken Grotesk, sans-serif' }}>

      {/* ── Top Bar ──────────────────────────────────────────── */}
      <header className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center px-gutter h-13"
        style={{ height: 52, background: 'rgba(5,9,5,0.9)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(51,212,116,0.12)' }}>
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2">
            <div style={{ width: 24, height: 24, background: '#33D474', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontFamily: 'JetBrains Mono', fontWeight: 900, fontSize: 10, color: '#020902' }}>NX</span>
            </div>
            <span className="font-display-lg text-[18px] font-black text-on-surface tracking-tight">NEXUS</span>
          </Link>
          <span style={{ color: '#33D474', fontFamily: 'JetBrains Mono', fontSize: 11 }}>/</span>
          <span style={{ fontFamily: 'JetBrains Mono', fontSize: 12, color: '#7AAE8A' }}>{id}</span>
          <span className="croo-badge">DeFi Risk Analysis</span>
        </div>
        <div className="flex items-center gap-4">
          <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: '#7AAE8A' }}>ELAPSED: {fmt(elapsed)}</span>
          <div className="flex items-center gap-2 px-3 py-1.5 border border-primary/30 bg-primary/5">
            <span className="w-2 h-2 rounded-full bg-primary dot-pulse" />
            <span className="font-mono-label text-[11px] text-primary">ORCHESTRATING</span>
          </div>
        </div>
      </header>

      {/* ── Body ─────────────────────────────────────────────── */}
      <section className="grid grid-cols-12 gap-5 p-5 flex-1" style={{ paddingTop: 68, height: 'calc(100vh - 180px)' }}>

        {/* Left Panel */}
        <div className="col-span-12 lg:col-span-5 flex flex-col gap-4 overflow-y-auto pr-1">

          {/* Request */}
          <div className="glass p-4" style={{ borderLeft: '2px solid #33D474' }}>
            <label style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#3F6B4A', letterSpacing: '0.06em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Input Request</label>
            <p style={{ fontFamily: 'Hanken Grotesk', fontSize: 14, color: '#D9FFE6', lineHeight: 1.6, fontStyle: 'italic' }}>
              &ldquo;Perform a comprehensive risk assessment on Aave V3&apos;s GHO stablecoin integration. Evaluate current utilization rates, collateralization ratios, and potential liquidation cascades if ETH drops by 20%.&rdquo;
            </p>
          </div>

          {/* Progress Ring + Controls */}
          <div className="grid grid-cols-2 gap-4">
            <div className="glass p-5 flex flex-col items-center justify-center gap-3">
              <svg width="90" height="90" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx="45" cy="45" r={r} fill="none" stroke="rgba(51,212,116,0.12)" strokeWidth="5" />
                <circle cx="45" cy="45" r={r} fill="none" stroke="#33D474" strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  style={{ filter: 'drop-shadow(0 0 6px rgba(51,212,116,0.6))', transition: 'stroke-dashoffset 1.2s ease' }}
                />
              </svg>
              <div style={{ marginTop: -60, fontFamily: 'JetBrains Mono', fontSize: 20, fontWeight: 700, color: '#33D474', textAlign: 'center', lineHeight: 1 }}>
                {Math.round(progress)}%
              </div>
              <div style={{ marginTop: 40 }} />
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#3F6B4A', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Progress</span>
            </div>
            <div className="flex flex-col gap-3">
              <Link href="/"
                className="flex-1 flex items-center justify-center gap-2 font-mono-label text-[11px] transition-all"
                style={{ border: '1px solid rgba(255,75,110,0.4)', color: '#FF4B6E', background: 'rgba(255,75,110,0.06)', padding: '12px 0' }}>
                <span className="material-symbols-outlined text-[16px]">close</span>Cancel
              </Link>
              <button className="flex-1 flex items-center justify-center gap-2 font-mono-label text-[11px] transition-all"
                style={{ border: '1px solid rgba(51,212,116,0.2)', color: '#7AAE8A', background: 'rgba(51,212,116,0.04)', padding: '12px 0' }}>
                <span className="material-symbols-outlined text-[16px]">pause</span>Pause
              </button>
            </div>
          </div>

          {/* Cost Breakdown */}
          <div className="glass p-4">
            <label style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#3F6B4A', letterSpacing: '0.06em', textTransform: 'uppercase', display: 'block', marginBottom: 12 }}>Cost Attribution</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {COSTS.map(([label, val]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: '#7AAE8A' }}>{label}</span>
                  <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: '#D9FFE6' }}>${(val as number).toFixed(2)}</span>
                </div>
              ))}
              <div style={{ borderTop: '1px solid rgba(51,212,116,0.15)', paddingTop: 8, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 12, fontWeight: 700, color: '#D9FFE6' }}>TOTAL</span>
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 14, fontWeight: 700, color: '#33D474', textShadow: '0 0 10px rgba(51,212,116,0.5)' }}>${total.toFixed(2)} USDC</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel — Pipeline */}
        <div className="col-span-12 lg:col-span-7 flex flex-col gap-4 overflow-hidden">
          <div className="glass flex-1 flex flex-col overflow-hidden">
            <div className="flex justify-between items-center px-5 py-3" style={{ borderBottom: '1px solid rgba(51,212,116,0.1)' }}>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px] text-primary">account_tree</span>
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, letterSpacing: '0.06em', color: '#D9FFE6' }}>EXECUTION PIPELINE</span>
              </div>
              <div className="flex gap-2">
                <div className="w-2 h-2 rounded-full bg-primary" />
                <div className="w-2 h-2 rounded-full bg-primary dot-pulse" />
                <div className="w-2 h-2 rounded-full" style={{ background: 'rgba(51,212,116,0.2)' }} />
                <div className="w-2 h-2 rounded-full" style={{ background: 'rgba(51,212,116,0.2)' }} />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-0">
              {STEPS.map((step, i) => (
                <div key={step.num} className="relative pl-8 pb-7" style={{
                  borderLeft: i < STEPS.length - 1
                    ? step.status === 'done' ? '1px solid #33D474' : step.status === 'active' ? '1px solid rgba(51,212,116,0.5)' : '1px solid rgba(51,212,116,0.12)'
                    : 'none'
                }}>
                  {/* dot */}
                  <div style={{
                    position: 'absolute', left: -8, top: 0, width: 15, height: 15,
                    borderRadius: '50%',
                    border: `2px solid ${step.status === 'done' ? '#33D474' : step.status === 'active' ? '#33D474' : 'rgba(51,212,116,0.2)'}`,
                    background: step.status === 'done' ? '#33D474' : '#050905',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: step.status !== 'pending' ? '0 0 10px rgba(51,212,116,0.4)' : 'none',
                  }}>
                    {step.status === 'done' && <span className="material-symbols-outlined text-on-primary" style={{ fontSize: 10 }}>check</span>}
                    {step.status === 'active' && <div className="w-2 h-2 rounded-full bg-primary dot-pulse" />}
                  </div>

                  {step.status === 'active' ? (
                    <div className="p-4" style={{ background: 'rgba(51,212,116,0.04)', border: '1px solid rgba(51,212,116,0.25)', boxShadow: '0 0 16px rgba(51,212,116,0.06)' }}>
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 style={{ fontFamily: 'JetBrains Mono', fontSize: 12, fontWeight: 700, color: '#33D474', letterSpacing: '0.04em' }}>STEP {step.num}: {step.title}</h4>
                          {step.agent && (
                            <div className="flex items-center gap-2 mt-1">
                              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#7AAE8A' }}>AGENT: {step.agent}</span>
                              <span className="w-1.5 h-1.5 rounded-full bg-primary dot-pulse" />
                            </div>
                          )}
                        </div>
                        <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: '#33D474' }}>ACTIVE</span>
                      </div>
                      <div className="progress-track mb-3">
                        <div className="progress-fill" style={{ width: `${progress}%` }} />
                      </div>
                      <p style={{ fontFamily: 'Hanken Grotesk', fontSize: 12, color: '#7AAE8A', lineHeight: 1.5 }}>{step.desc}</p>
                    </div>
                  ) : (
                    <div style={{ opacity: step.status === 'pending' ? 0.4 : 1 }}>
                      <div className="flex justify-between items-start">
                        <h4 style={{ fontFamily: 'JetBrains Mono', fontSize: 11, fontWeight: 700, color: step.status === 'done' ? '#33D474' : '#3F6B4A', letterSpacing: '0.04em' }}>
                          STEP {step.num}: {step.title}
                        </h4>
                        {step.elapsed && <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#3F6B4A' }}>{step.elapsed}</span>}
                      </div>
                      <p style={{ fontFamily: 'Hanken Grotesk', fontSize: 12, color: '#4A7A5A', marginTop: 4 }}>{step.desc}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Terminal Footer ───────────────────────────────────── */}
      <footer style={{ height: 180, borderTop: '1px solid rgba(51,212,116,0.15)', flexShrink: 0 }}>
        <div className="flex items-center justify-between px-4 py-2 scanline-overlay" style={{ borderBottom: '1px solid rgba(51,212,116,0.1)', background: '#030603' }}>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[15px] text-primary">terminal</span>
            <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, letterSpacing: '0.06em', color: '#3F6B4A', textTransform: 'uppercase' }}>System Terminal</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-primary dot-pulse" />
            <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#33D474' }}>STREAM: LIVE</span>
          </div>
        </div>
        <div ref={termRef} className="terminal p-4 overflow-y-auto" style={{ height: 'calc(180px - 38px)' }}>
          {logs.map((log, i) => (
            <p key={i} style={{ margin: 0, fontFamily: 'JetBrains Mono', fontSize: 11, lineHeight: 1.6 }}>
              <span style={{ color: 'rgba(51,212,116,0.35)' }}>[{log.time}]</span>{' '}
              <span style={{ color: log.color, fontWeight: 700 }}>{log.level}:</span>{' '}
              <span style={{ color: 'rgba(217,255,230,0.7)' }}>{log.msg}</span>
            </p>
          ))}
          <p style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: '#33D474' }} className="dot-pulse">█</p>
        </div>
      </footer>
    </div>
  )
}
