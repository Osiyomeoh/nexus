'use client'
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'

interface Job {
  id: string
  type: string
  status: 'orchestrating' | 'waiting' | 'delivering' | 'completed' | 'failed'
  progress: number
  cost: string
  startedAt: string
}

interface DashboardData {
  jobs: Job[]
  stats: { completed: number; successRate: string; avgExecution: string; agentsHiredToday: number; usdcEarned: string }
  recentCompleted: Job[]
  topAgents: { id: string; specialty: string; trustScore: number }[]
}

function StatusBadge({ status }: { status: Job['status'] }) {
  const map: Record<Job['status'], { label: string; dot: string; cls: string }> = {
    orchestrating: { label: 'ORCHESTRATING', dot: 'bg-primary dot-pulse', cls: 'border-primary/40 text-primary bg-primary/8' },
    waiting:       { label: 'WAITING',       dot: 'bg-tertiary',          cls: 'border-tertiary/40 text-tertiary bg-tertiary/8' },
    delivering:    { label: 'DELIVERING',    dot: 'bg-primary dot-pulse', cls: 'border-primary/60 text-primary bg-primary/10' },
    completed:     { label: 'COMPLETED',     dot: 'bg-primary',           cls: 'border-primary/40 text-primary bg-primary/8' },
    failed:        { label: 'FAILED',        dot: 'bg-error',             cls: 'border-error/40 text-error bg-error/8' },
  }
  const { label, dot, cls } = map[status]
  return (
    <span className={`inline-flex items-center gap-1.5 border font-mono-label text-[10px] px-2 py-1 ${cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${dot}`} />
      {label}
    </span>
  )
}

const MOCK: DashboardData = {
  stats: { completed: 1284, successRate: '94.2%', avgExecution: '47s', agentsHiredToday: 38, usdcEarned: '$12,480' },
  jobs: [
    { id: 'JOB_7F2A', type: 'DeFi Protocol Analysis',      status: 'orchestrating', progress: 65, cost: '$124.00', startedAt: '14:23' },
    { id: 'JOB_3B9C', type: 'Market Intelligence Report',  status: 'waiting',       progress: 38, cost: '$82.50',  startedAt: '14:19' },
    { id: 'JOB_1D4E', type: 'Smart Contract Audit',        status: 'delivering',    progress: 90, cost: '$450.00', startedAt: '13:58' },
  ],
  recentCompleted: [
    { id: 'JOB_99F1', type: 'Sentiment Analysis Cluster',  status: 'completed', progress: 100, cost: '$45.12',  startedAt: '12m ago' },
    { id: 'JOB_44A2', type: 'Liquidity Pool Monitor',      status: 'completed', progress: 100, cost: '$112.50', startedAt: '45m ago' },
    { id: 'JOB_82B7', type: 'Cross-Chain Arbitrage Run',   status: 'completed', progress: 100, cost: '$88.00',  startedAt: '1h ago' },
  ],
  topAgents: [
    { id: 'AGENT_X9_BRAVO', specialty: 'Quantitative Data',  trustScore: 0.992 },
    { id: 'AGENT_Y2_ALFA',  specialty: 'Natural Language',   trustScore: 0.985 },
    { id: 'AGENT_Z4_DELTA', specialty: 'Protocol Security',  trustScore: 0.978 },
  ],
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData>(MOCK)
  const [tick, setTick] = useState(0)

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/dashboard')
      if (res.ok) {
        const raw = await res.json()
        if (raw?.totals) {
          setData(d => ({
            ...d,
            stats: {
              ...d.stats,
              completed:   raw.totals.completed ?? d.stats.completed,
              usdcEarned:  raw.totals.totalEarnedUsdc ? `$${raw.totals.totalEarnedUsdc}` : d.stats.usdcEarned,
            },
          }))
        }
      }
    } catch { /* keep mock */ }
  }, [])

  useEffect(() => { refresh(); const t = setInterval(refresh, 5000); return () => clearInterval(t) }, [refresh])
  useEffect(() => { const t = setInterval(() => setTick(n => n + 1), 1000); return () => clearInterval(t) }, [])

  const STATS = [
    { label: 'JOBS COMPLETED',    value: data.stats.completed.toLocaleString(), icon: 'check_circle',  accent: true },
    { label: 'SUCCESS RATE',      value: data.stats.successRate,                icon: 'trending_up',   accent: false },
    { label: 'AVG EXECUTION',     value: data.stats.avgExecution,               icon: 'bolt',          accent: false },
    { label: 'AGENTS HIRED TODAY',value: String(data.stats.agentsHiredToday),   icon: 'hub',           accent: false },
    { label: 'USDC EARNED',       value: data.stats.usdcEarned,                 icon: 'paid',          accent: true },
  ]

  return (
    <div className="min-h-screen bg-background">

      {/* ── Top Nav ──────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-gutter h-14"
        style={{ background: 'rgba(5,9,5,0.85)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(51,212,116,0.12)' }}>

        <div className="flex items-center gap-3">
          <div style={{ width: 28, height: 28, background: '#33D474', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontFamily: 'JetBrains Mono', fontWeight: 900, fontSize: 13, color: '#020902' }}>NX</span>
          </div>
          <span className="font-display-lg text-[22px] font-black text-on-surface tracking-tight">NEXUS</span>
          <span className="croo-badge ml-1">ORCHESTRATOR</span>
        </div>

        <div className="hidden md:flex items-center gap-6">
          <span className="nav-link active">Dashboard</span>
          <Link href="/jobs"     className="nav-link">Active Jobs</Link>
          <Link href="/jobs/new" className="nav-link">New Job</Link>
          <Link href="/history"  className="nav-link">History</Link>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 border border-primary/20 bg-primary/5">
            <span className="w-2 h-2 rounded-full bg-primary dot-pulse" />
            <span className="font-mono-label text-[10px] text-primary">LIVE</span>
          </div>
          <span className="font-mono-data text-on-surface text-[13px]">{data.stats.usdcEarned}</span>
        </div>
      </nav>

      <main className="pt-14">

        {/* ── Hero ─────────────────────────────────────────────── */}
        <section className="hex-bg relative overflow-hidden" style={{ minHeight: 220, borderBottom: '1px solid rgba(51,212,116,0.12)' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(51,212,116,0.04) 0%, transparent 60%)' }} />
          <div className="relative z-10 max-w-7xl mx-auto px-gutter flex flex-col md:flex-row items-center justify-between py-12 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="croo-badge">on croo protocol</span>
                <span className="font-mono-label text-[10px] text-on-surface-variant">· BASE MAINNET</span>
              </div>
              <h1 className="font-display-lg text-display-lg leading-none mb-3">
                <span className="grad-hero">Deploy Intelligence</span><br/>
                <span className="text-on-surface-variant" style={{ fontSize: '0.65em', fontWeight: 600 }}>at scale, on-chain</span>
              </h1>
              <p className="text-on-surface-variant font-body-lg max-w-lg">
                Submit one job. NEXUS hires specialist agents, verifies trust via the Reputation Oracle, and settles every payment in USDC.
              </p>
            </div>
            <div className="flex flex-col items-end gap-3">
              <Link href="/jobs/new"
                className="flex items-center gap-2 px-6 py-3 font-mono-label text-[13px] font-bold text-on-primary transition-all"
                style={{ background: '#33D474', letterSpacing: '0.06em', boxShadow: '0 0 24px rgba(51,212,116,0.4)' }}>
                <span className="material-symbols-outlined text-[18px]">add</span>
                NEW JOB
              </Link>
              <span className="font-mono-label text-[10px] text-on-surface-variant">
                {tick % 2 === 0 ? '◆' : '◇'} {data.jobs.length} jobs running now
              </span>
            </div>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-gutter py-8 space-y-8">

          {/* ── Stats Grid ───────────────────────────────────────── */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {STATS.map(({ label, value, icon, accent }) => (
              <div key={label} className="stat-card p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono-label text-[10px] text-on-surface-variant">{label}</span>
                  <span className={`material-symbols-outlined text-[16px] ${accent ? 'text-primary' : 'text-on-surface-variant'}`}>{icon}</span>
                </div>
                <div className={`font-mono-data text-[26px] font-bold leading-none ${accent ? 'text-glow' : 'text-on-surface'}`}
                  style={accent ? { color: '#33D474' } : {}}>
                  {value}
                </div>
              </div>
            ))}
          </div>

          {/* ── Active Jobs ──────────────────────────────────────── */}
          <div className="glass" style={{ borderRadius: 2 }}>
            <div className="flex justify-between items-center px-5 py-3" style={{ borderBottom: '1px solid rgba(51,212,116,0.1)' }}>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-primary">terminal</span>
                <h2 className="font-mono-label text-[13px] text-on-surface" style={{ letterSpacing: '0.05em' }}>ACTIVE ORCHESTRATIONS</h2>
              </div>
              <Link href="/jobs" className="font-mono-label text-[10px] text-primary flex items-center gap-1 hover:opacity-80">
                VIEW ALL <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(51,212,116,0.06)' }}>
                    {['JOB ID', 'TYPE', 'STATUS', 'PROGRESS', 'COST', 'STARTED'].map(h => (
                      <th key={h} className="px-5 py-2.5 font-mono-label text-[10px] text-on-surface-variant">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.jobs.map(job => (
                    <tr key={job.id} className="table-row">
                      <td className="px-5 py-4">
                        <Link href={`/jobs/${job.id}`} className="font-mono-data text-primary hover:underline text-[13px]">
                          {job.id}
                        </Link>
                      </td>
                      <td className="px-5 py-4 text-on-surface text-[13px]">{job.type}</td>
                      <td className="px-5 py-4"><StatusBadge status={job.status} /></td>
                      <td className="px-5 py-4 min-w-[180px]">
                        <div className="flex items-center gap-3">
                          <div className="flex-1 progress-track">
                            <div className="progress-fill" style={{ width: `${job.progress}%` }} />
                          </div>
                          <span className="font-mono-data text-[11px] text-on-surface-variant w-8 text-right">{job.progress}%</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 font-mono-data text-on-surface text-[13px]">{job.cost}</td>
                      <td className="px-5 py-4 font-mono-data text-[11px] text-on-surface-variant">{job.startedAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── Bottom Grid ──────────────────────────────────────── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* Recent Completed */}
            <div className="glass" style={{ borderRadius: 2 }}>
              <div className="flex justify-between items-center px-5 py-3" style={{ borderBottom: '1px solid rgba(51,212,116,0.1)' }}>
                <h3 className="font-mono-label text-[12px] text-on-surface">RECENT COMPLETED</h3>
                <span className="material-symbols-outlined text-[18px] text-on-surface-variant">history</span>
              </div>
              <div className="p-5 space-y-4">
                {data.recentCompleted.map(job => (
                  <div key={job.id} className="flex items-center justify-between group">
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 flex items-center justify-center" style={{ background: 'rgba(51,212,116,0.1)', border: '1px solid rgba(51,212,116,0.2)' }}>
                        <span className="material-symbols-outlined text-[14px] text-primary">check</span>
                      </div>
                      <div>
                        <div className="text-on-surface text-[13px]">{job.type}</div>
                        <div className="font-mono-label text-[10px] text-on-surface-variant">{job.id} · {job.startedAt}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono-data text-[12px] text-primary">{job.cost}</div>
                      <div className="font-mono-label text-[9px] text-on-surface-variant">USDC</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Agents */}
            <div className="glass" style={{ borderRadius: 2 }}>
              <div className="flex justify-between items-center px-5 py-3" style={{ borderBottom: '1px solid rgba(51,212,116,0.1)' }}>
                <h3 className="font-mono-label text-[12px] text-on-surface">TOP AGENTS</h3>
                <span className="material-symbols-outlined text-[18px] text-on-surface-variant">hub</span>
              </div>
              <div className="p-5 space-y-3">
                {data.topAgents.map((agent, i) => (
                  <div key={agent.id} className="flex items-center justify-between p-3 transition-all"
                    style={{
                      background: i === 0 ? 'rgba(51,212,116,0.06)' : 'rgba(10,20,10,0.5)',
                      border: `1px solid ${i === 0 ? 'rgba(51,212,116,0.3)' : 'rgba(51,212,116,0.08)'}`,
                    }}>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 flex items-center justify-center font-mono-data font-bold text-primary text-[12px]"
                        style={{ background: 'rgba(51,212,116,0.1)', border: '1px solid rgba(51,212,116,0.2)' }}>
                        #{i+1}
                      </div>
                      <div>
                        <div className="font-mono-data text-on-surface text-[12px]">{agent.id}</div>
                        <div className="font-mono-label text-[10px] text-on-surface-variant">{agent.specialty}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono-data text-primary text-[14px]" style={i === 0 ? { textShadow: '0 0 12px rgba(51,212,116,0.6)' } : {}}>
                        {agent.trustScore.toFixed(3)}
                      </div>
                      <div className="font-mono-label text-[9px] text-on-surface-variant">TRUST</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── CROO Protocol Footer ─────────────────────────────── */}
          <div className="flex items-center justify-between pt-4" style={{ borderTop: '1px solid rgba(51,212,116,0.08)' }}>
            <div className="flex items-center gap-3">
              <div style={{ width: 20, height: 20, background: '#33D474', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontFamily: 'JetBrains Mono', fontWeight: 900, fontSize: 9, color: '#020902' }}>C</span>
              </div>
              <span className="font-mono-label text-[10px] text-on-surface-variant">POWERED BY CROO AGENT PROTOCOL · BASE MAINNET</span>
            </div>
            <span className="font-mono-data text-[11px] text-on-surface-variant">
              CAP v1.0 · CAPVault escrow · USDC settlement
            </span>
          </div>
        </div>
      </main>
    </div>
  )
}
