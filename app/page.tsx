'use client'
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import type { TrackedOrder } from '@/src/types'

interface DashboardData {
  orders: TrackedOrder[]
  totals: { total: number; completed: number; pending: number; totalEarnedUsdc: string }
}

// ── Sub-components ────────────────────────────────────────────────────────────

function PulsingDot({ className = '' }: { className?: string }) {
  return <span className={`inline-block w-2 h-2 rounded-full pulsing-dot ${className}`} />
}

function ScoreBadge({ score }: { score: number }) {
  if (score >= 80) return (
    <span className="bg-secondary/10 text-secondary border border-secondary/20 px-2 py-0.5 rounded-sm font-data-mono text-sm">
      {score}
    </span>
  )
  if (score >= 50) return (
    <span className="bg-tertiary/10 text-tertiary border border-tertiary/20 px-2 py-0.5 rounded-sm font-data-mono text-sm">
      {score}
    </span>
  )
  return (
    <span className="bg-error/10 text-error border border-error/20 px-2 py-0.5 rounded-sm font-data-mono text-sm">
      {score}
    </span>
  )
}

function VerdictBadge({ verdict }: { verdict: string }) {
  if (verdict === 'HIRE') return (
    <span className="bg-secondary text-on-secondary px-2 py-0.5 rounded-sm font-label-caps text-[10px] font-bold">HIRE</span>
  )
  if (verdict === 'CAUTION') return (
    <span className="bg-tertiary text-on-tertiary px-2 py-0.5 rounded-sm font-label-caps text-[10px] font-bold">CAUTION</span>
  )
  return (
    <span className="bg-error text-on-error px-2 py-0.5 rounded-sm font-label-caps text-[10px] font-bold">AVOID</span>
  )
}

function StatusCell({ status }: { status: TrackedOrder['status'] }) {
  const dotColor =
    status === 'completed' ? 'bg-secondary' :
    status === 'rejected'  ? 'bg-error' :
    'bg-primary-container'
  const label =
    status === 'completed'  ? 'Done' :
    status === 'rejected'   ? 'Rejected' :
    status === 'delivering' ? 'Scoring' :
    status === 'paid'       ? 'Paid' :
    'Negotiating'
  return (
    <div className="flex items-center gap-2">
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
      <span className="text-xs text-on-surface-variant capitalize">{label}</span>
    </div>
  )
}

function StatCard({ label, value, icon, valueClass = 'text-on-surface' }: {
  label: string; value: string | number; icon: string; valueClass?: string
}) {
  return (
    <div className="bg-surface-container border border-outline-variant p-4 md:p-5 rounded-sm">
      <div className="flex justify-between items-start mb-1 md:mb-2">
        <span className="font-label-caps text-on-surface-variant uppercase text-[10px] md:text-xs">{label}</span>
        <span className="material-symbols-outlined text-on-surface-variant text-xs md:text-sm">{icon}</span>
      </div>
      <div className={`font-data-mono text-xl md:text-3xl font-bold tracking-tight ${valueClass}`}>{value}</div>
    </div>
  )
}

// ── Main Dashboard ────────────────────────────────────────────────────────────

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [lastRefresh, setLastRefresh] = useState(new Date())

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/dashboard')
      if (res.ok) { setData(await res.json()); setLastRefresh(new Date()) }
    } catch { /* ignore */ }
  }, [])

  useEffect(() => { refresh(); const id = setInterval(refresh, 4000); return () => clearInterval(id) }, [refresh])

  const orders = data?.orders ?? []
  const totals = data?.totals ?? { total: 0, completed: 0, pending: 0, totalEarnedUsdc: '0.0000' }

  // Format earned as compact number
  const earned = parseFloat(totals.totalEarnedUsdc)
  const earnedFmt = earned >= 1000 ? `$${(earned / 1000).toFixed(1)}k` : `$${earned.toFixed(2)}`

  return (
    <div className="flex flex-col min-h-screen">
      {/* ── Header ── */}
      <header className="fixed top-0 left-0 w-full z-50 glass-header border-b border-outline-variant">
        <div className="flex justify-between items-center w-full px-4 md:px-margin-desktop py-4 max-w-[1440px] mx-auto">
          <div className="flex items-center gap-3">
            <span className="text-xl">🔮</span>
            <h1 className="font-headline-md text-lg md:text-[24px] font-bold text-on-surface truncate max-w-[140px] md:max-w-none">
              Agent Oracle
            </h1>
            <span className="bg-primary text-on-primary px-1.5 py-0.5 font-label-caps text-[8px] md:text-[10px] rounded-sm uppercase tracking-tighter shrink-0">
              CROO CAP v1
            </span>
          </div>
          <div className="flex items-center gap-3 md:gap-6">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-secondary/10 border border-secondary/20 rounded-sm">
              <PulsingDot className="bg-secondary" />
              <span className="font-label-caps text-secondary uppercase text-[10px]">Online</span>
            </div>
            <span className="font-data-mono text-[10px] text-on-surface-variant hidden md:block">
              {lastRefresh.toLocaleTimeString()}
            </span>
          </div>
        </div>
      </header>

      <main className="mt-20 md:mt-24 pb-12 px-4 md:px-margin-desktop max-w-[1440px] mx-auto w-full">

        {/* ── Stat Cards ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-gutter mb-6 md:mb-8">
          <StatCard label="Orders"  value={totals.total.toLocaleString()}     icon="analytics"     />
          <StatCard label="Done"    value={totals.completed.toLocaleString()}  icon="check_circle"  valueClass="text-on-surface" />
          <div className="bg-surface-container border border-outline-variant p-4 md:p-5 rounded-sm">
            <div className="flex justify-between items-start mb-1 md:mb-2">
              <span className="font-label-caps text-on-surface-variant uppercase text-[10px] md:text-xs">Active</span>
              <PulsingDot className="bg-secondary mt-1" />
            </div>
            <div className="font-data-mono text-xl md:text-3xl font-bold text-on-surface tracking-tight">{totals.pending}</div>
          </div>
          <StatCard label="Earned"  value={earnedFmt}  icon="payments"  valueClass="text-secondary" />
        </div>

        {/* ── Trust Score Trend (SVG sparkline) ── */}
        <section className="bg-surface-container border border-outline-variant p-5 rounded-sm mb-6 md:mb-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-headline-md text-base md:text-lg text-on-surface">Trust Score Trend</h3>
              <p className="font-data-mono text-[10px] md:text-xs text-on-surface-variant uppercase">Last 7 Cycles</p>
            </div>
            <div className="text-right">
              <div className="text-secondary font-data-mono text-lg md:text-xl font-bold">88.4</div>
              <div className="font-label-caps text-[10px] text-secondary/70">+2.1% AVG</div>
            </div>
          </div>
          <div className="h-24 md:h-32 w-full relative">
            <svg className="w-full h-full" viewBox="0 0 400 100" preserveAspectRatio="none">
              <defs>
                <linearGradient id="trend-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#7c6af7" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#7c6af7" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0 80 Q 25 70, 50 75 T 100 85 T 150 72 T 200 78 T 250 65 T 300 70 T 350 62 T 400 68 V 100 H 0 Z"
                fill="url(#trend-gradient)"
              />
              <path
                d="M0 80 Q 25 70, 50 75 T 100 85 T 150 72 T 200 78 T 250 65 T 300 70 T 350 62 T 400 68"
                fill="none" stroke="#7c6af7" strokeWidth="2" strokeLinecap="round"
              />
              {[0, 66, 132, 198, 264, 330, 400].map((cx, i) => (
                <circle key={i} cx={cx} cy={[80, 78, 74, 78, 67, 65, 68][i]} r={i === 6 ? 3 : 2} fill="#7c6af7" />
              ))}
            </svg>
            <div className="flex justify-between mt-2 font-data-mono text-[9px] text-on-surface-variant/60">
              {['05/22', '05/24', '05/26', '05/28', '06/01', '06/15', 'TODAY'].map(d => <span key={d}>{d}</span>)}
            </div>
          </div>
        </section>

        {/* ── Live Order Feed ── */}
        <section className="bg-surface-container border border-outline-variant rounded-sm overflow-hidden mb-12">
          <div className="px-5 py-4 border-b border-outline-variant flex justify-between items-center">
            <h2 className="font-headline-md text-base md:text-[24px] text-on-surface">Live Order Feed</h2>
            <button
              onClick={refresh}
              className="bg-primary hover:bg-primary-container text-on-primary font-label-caps px-3 py-1.5 md:px-4 transition-all text-[9px] md:text-[11px] rounded-sm"
            >
              REFRESH
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-surface-container-high border-b border-outline-variant">
                  {['Status', 'Target Agent', 'Caller', 'Score', 'Verdict', 'Summary', 'Earned'].map(h => (
                    <th key={h} className="px-5 py-3 font-label-caps text-on-surface-variant uppercase text-[10px]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="font-data-mono text-sm">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center text-on-surface-variant font-data-mono text-xs">
                      No orders yet — run <span className="text-primary">npm run provider</span> then a requester demo.
                    </td>
                  </tr>
                ) : orders.map(o => (
                  <tr key={o.orderId} className="border-b border-outline-variant hover:bg-surface-container-low transition-colors">
                    <td className="px-5 py-4"><StatusCell status={o.status} /></td>
                    <td className="px-5 py-4">
                      {o.report ? (
                        <Link href={`/agent/${encodeURIComponent(o.targetAgentId)}`}
                          className="text-on-surface-variant hover:text-primary transition-colors">
                          {o.targetAgentId.slice(0, 14)}…
                        </Link>
                      ) : (
                        <span className="text-on-surface-variant">{o.targetAgentId.slice(0, 14)}…</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-on-surface-variant text-xs">
                      {o.callerAgentId.length > 18 ? o.callerAgentId.slice(0, 16) + '…' : o.callerAgentId}
                    </td>
                    <td className="px-5 py-4">
                      {o.report ? <ScoreBadge score={o.report.trustScore} /> : <span className="text-on-surface-variant">—</span>}
                    </td>
                    <td className="px-5 py-4">
                      {o.report ? <VerdictBadge verdict={o.report.recommendation} /> : <span className="text-on-surface-variant">—</span>}
                    </td>
                    <td className="px-5 py-4 text-xs text-on-surface-variant max-w-[200px] truncate">
                      {o.report?.summary ?? '—'}
                    </td>
                    <td className="px-5 py-4 text-secondary">
                      {o.earnedUsdc ? `$${o.earnedUsdc}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ── How It Works ── */}
        <section className="mb-12">
          <h3 className="font-headline-md text-base md:text-[24px] text-on-surface mb-6 border-l-4 border-primary pl-4">
            How It Works
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-gutter">
            {[
              { n: '01', title: 'Negotiate', desc: 'Any CAP agent sends targetAgentId + context to initiate an audit.' },
              { n: '02', title: 'Accept',    desc: 'Oracle auto-accepts and waits for USDC escrow lock via CAPVault.' },
              { n: '03', title: 'Score',     desc: 'On-chain order history + Claude AI synthesize a 0–100 trust score.' },
              { n: '04', title: 'Deliver',   desc: 'Structured JSON delivered on-chain. USDC released. Caller acts.' },
            ].map(s => (
              <div key={s.n} className="bg-surface-container-low border border-outline-variant p-6 rounded-sm relative overflow-hidden group">
                <div className="text-4xl font-bold text-outline-variant/30 absolute -top-2 -right-2 group-hover:text-primary/20 transition-all">{s.n}</div>
                <h4 className="font-bold text-on-surface mb-2 flex items-center gap-2">
                  <span className="font-data-mono text-primary">{s.n}</span> {s.title}
                </h4>
                <p className="text-on-surface-variant text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="bg-surface-container-lowest border-t border-outline-variant mt-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-gutter px-4 md:px-margin-desktop py-8 max-w-[1440px] mx-auto">
          <div className="col-span-2 md:col-span-1">
            <div className="font-label-caps text-on-surface-variant mb-4 uppercase tracking-widest text-[10px]">Agent Oracle</div>
            <p className="text-on-surface-variant text-xs mb-4">The trust layer for the decentralized agent economy, powered by CROO CAP.</p>
            <p className="font-data-mono text-[10px] text-outline-variant">© 2026 Agent Reputation Oracle · v1.0.0</p>
          </div>
          <div className="flex flex-col gap-2">
            <div className="font-label-caps text-on-surface-variant uppercase text-[10px] mb-2">Docs</div>
            <a className="font-data-mono text-xs text-secondary hover:text-primary transition-all" href="https://docs.croo.network">CROO Docs</a>
            <a className="font-data-mono text-xs text-on-surface-variant hover:text-primary transition-all" href="#">README</a>
          </div>
          <div className="flex flex-col gap-2">
            <div className="font-label-caps text-on-surface-variant uppercase text-[10px] mb-2">Legal</div>
            <a className="font-data-mono text-xs text-on-surface-variant hover:text-primary transition-all" href="#">MIT License</a>
          </div>
          <div className="flex flex-col gap-4 col-span-2 md:col-span-1">
            <div className="font-label-caps text-on-surface-variant uppercase text-[10px]">Network Load</div>
            <div className="w-full bg-surface-variant h-1 rounded-full overflow-hidden">
              <div className="bg-primary h-full" style={{ width: '64%' }} />
            </div>
            <span className="font-data-mono text-[10px] text-on-surface-variant">Ops Efficiency: 99.98%</span>
          </div>
        </div>
      </footer>

      {/* Material Symbols */}
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap'); .material-symbols-outlined { font-variation-settings: 'FILL' 0,'wght' 400,'GRAD' 0,'opsz' 24; font-family: 'Material Symbols Outlined'; }`}</style>
    </div>
  )
}
