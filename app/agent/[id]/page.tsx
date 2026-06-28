'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import type { TrackedOrder } from '@/src/types'

function scoreColor(score: number) {
  if (score >= 80) return 'text-secondary'
  if (score >= 50) return 'text-tertiary'
  return 'text-error'
}

function VerdictBadge({ verdict }: { verdict: string }) {
  if (verdict === 'HIRE') return (
    <span className="bg-secondary/10 border border-secondary px-2 py-0.5 font-label-caps text-[10px] text-secondary">HIRE</span>
  )
  if (verdict === 'CAUTION') return (
    <span className="bg-tertiary-container/10 border border-tertiary-container px-2 py-0.5 font-label-caps text-[10px] text-tertiary">CAUTION</span>
  )
  return (
    <span className="bg-error/10 border border-error px-2 py-0.5 font-label-caps text-[10px] text-error">AVOID</span>
  )
}

function ProgressBar({ value, color = 'bg-primary' }: { value: number; color?: string }) {
  return (
    <div className="w-full h-1 bg-outline-variant overflow-hidden">
      <div className={`h-full ${color}`} style={{ width: `${value}%` }} />
    </div>
  )
}

export default function AgentDetailPage({ params }: { params: { id: string } }) {
  const agentId = decodeURIComponent(params.id)
  const [orders, setOrders] = useState<TrackedOrder[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard')
      .then(r => r.json())
      .then(d => {
        const filtered: TrackedOrder[] = (d.orders ?? []).filter(
          (o: TrackedOrder) => o.targetAgentId === agentId
        )
        setOrders(filtered)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [agentId])

  // Aggregate across all completed orders for this agent
  const completed = orders.filter(o => o.status === 'completed' && o.report)
  const latestReport = completed[0]?.report
  const avgScore = completed.length > 0
    ? Math.round(completed.reduce((s, o) => s + (o.report?.trustScore ?? 0), 0) / completed.length)
    : null
  const completionRate = orders.length > 0
    ? Math.round((completed.length / orders.length) * 100)
    : null
  const avgDelivery = completed.length > 0
    ? Math.round(completed.reduce((s, o) => s + (o.report?.avgDeliveryTimeSec ?? 0), 0) / completed.length)
    : null

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 w-full z-50 bg-background border-b border-outline-variant">
        <div className="flex justify-between items-center w-full px-4 md:px-margin-desktop py-4 max-w-[1440px] mx-auto">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center justify-center w-10 h-10 border border-outline hover:border-primary transition-colors">
              <span className="material-symbols-outlined text-on-surface">arrow_back</span>
            </Link>
            <div className="flex flex-col">
              <span className="font-data-mono text-data-mono text-primary truncate max-w-[200px] md:max-w-none">{agentId}</span>
              <span className="font-label-caps text-[10px] text-on-surface-variant uppercase tracking-widest">
                {loading ? 'Loading…' : `${orders.length} audits tracked`}
              </span>
            </div>
          </div>
          {avgScore !== null && (
            <div className={`flex items-center gap-2 bg-surface-container border border-outline-variant px-3 py-1 rounded-sm`}>
              <div className="w-1.5 h-1.5 bg-secondary rounded-full animate-pulse" />
              <span className={`font-data-mono text-sm font-bold ${scoreColor(avgScore)}`}>{avgScore}/100</span>
            </div>
          )}
        </div>
      </header>

      <main className="pt-24 pb-12 px-4 md:px-margin-desktop max-w-2xl mx-auto w-full space-y-6">

        {/* Key Metrics */}
        <section className="grid grid-cols-3 gap-2">
          <div className="bg-surface-container border border-outline p-3 flex flex-col gap-1">
            <span className="font-label-caps text-[10px] text-on-surface-variant">SUCCESS</span>
            <span className={`font-data-mono text-2xl font-bold ${completionRate !== null ? scoreColor(completionRate) : 'text-on-surface-variant'}`}>
              {completionRate !== null ? `${completionRate}%` : '—'}
            </span>
          </div>
          <div className="bg-surface-container border border-outline p-3 flex flex-col gap-1">
            <span className="font-label-caps text-[10px] text-on-surface-variant">AUDITS</span>
            <span className="font-data-mono text-2xl font-bold text-on-surface">{orders.length || '—'}</span>
          </div>
          <div className="bg-surface-container border border-outline p-3 flex flex-col gap-1">
            <span className="font-label-caps text-[10px] text-on-surface-variant">AVG DEL.</span>
            <span className="font-data-mono text-2xl font-bold text-tertiary">
              {avgDelivery !== null ? `${avgDelivery}s` : '—'}
            </span>
          </div>
        </section>

        {/* Reputation History Chart */}
        <section className="bg-surface-container border border-outline overflow-hidden">
          <div className="px-4 py-3 border-b border-outline flex justify-between items-center">
            <h3 className="font-label-caps text-on-surface uppercase">Reputation History</h3>
            <span className="font-data-mono text-[10px] text-primary">{completed.length} data points</span>
          </div>
          <div className="h-48 relative w-full flex items-end p-4 gap-1 rep-chart-gradient">
            {completed.length === 0 ? (
              <div className="w-full flex items-center justify-center text-on-surface-variant font-data-mono text-xs">
                No completed audits yet
              </div>
            ) : completed.slice(0, 10).reverse().map((o, i, arr) => {
              const score = o.report?.trustScore ?? 0
              const heightPct = score
              const isLast = i === arr.length - 1
              return (
                <div
                  key={o.orderId}
                  className={`flex-1 hover:bg-primary transition-all ${isLast ? 'bg-primary' : 'bg-outline-variant'}`}
                  style={{ height: `${heightPct}%` }}
                  title={`Score: ${score}`}
                />
              )
            })}
            {avgScore !== null && (
              <div className="absolute top-4 left-4 flex flex-col">
                <span className="font-data-mono text-2xl text-on-surface">{avgScore}</span>
                <span className="font-label-caps text-[10px] text-secondary">AVG SCORE</span>
              </div>
            )}
          </div>
        </section>

        {/* Risk Assessment */}
        {latestReport && (
          <section className="bg-surface-container border border-outline p-4 space-y-5">
            <h3 className="font-label-caps text-on-surface border-b border-outline pb-2 uppercase">Risk Assessment</h3>
            <div className="space-y-2">
              <div className="flex justify-between font-label-caps text-[11px]">
                <span className="text-on-surface-variant">Completion Rate</span>
                <span className="text-on-surface">{Math.round(latestReport.completionRate * 100)}%</span>
              </div>
              <ProgressBar value={latestReport.completionRate * 100} />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between font-label-caps text-[11px]">
                <span className="text-on-surface-variant">Trust Score</span>
                <span className="text-on-surface">{latestReport.trustScore}/100</span>
              </div>
              <ProgressBar value={latestReport.trustScore} color="bg-secondary" />
            </div>
            {latestReport.riskFlags.length > 0 && (
              <div className="space-y-2">
                <div className="font-label-caps text-[11px] text-on-surface-variant mb-2">Risk Flags</div>
                <div className="flex flex-wrap gap-2">
                  {latestReport.riskFlags.map(flag => (
                    <span key={flag} className="font-data-mono text-[10px] text-error bg-error/10 border border-error/20 px-2 py-0.5 rounded-sm">
                      {flag}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <div className="pt-2 border-t border-outline">
              <p className="text-on-surface-variant text-xs leading-relaxed font-data-mono">{latestReport.summary}</p>
            </div>
          </section>
        )}

        {/* Recent Audits */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-label-caps text-on-surface uppercase">Recent Audits</h3>
            <span className="font-data-mono text-[11px] text-on-surface-variant">{orders.length} TOTAL</span>
          </div>
          {orders.length === 0 ? (
            <div className="font-data-mono text-xs text-on-surface-variant text-center py-8">No audits recorded yet.</div>
          ) : (
            <div className="space-y-2">
              {orders.slice(0, 8).map((o, i) => (
                <div key={o.orderId} className="bg-surface-container border border-outline p-3 flex items-center justify-between hover:bg-surface-container-high transition-colors group">
                  <div className="flex flex-col gap-1">
                    <span className="font-data-mono text-[12px] text-on-surface group-hover:text-primary transition-colors">
                      TX_{o.orderId.slice(0, 8).toUpperCase()}_AUDIT
                    </span>
                    <span className="font-label-caps text-[10px] text-on-surface-variant">
                      {o.callerAgentId} · {o.completedAt ? new Date(o.completedAt).toLocaleTimeString() : 'pending'}
                    </span>
                  </div>
                  {o.report ? <VerdictBadge verdict={o.report.recommendation} /> : (
                    <span className="font-label-caps text-[10px] text-on-surface-variant border border-outline-variant px-2 py-0.5">{o.status.toUpperCase()}</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="w-full border-t border-outline-variant bg-surface-container-lowest mt-auto">
        <div className="px-4 md:px-margin-desktop py-6 max-w-[1440px] mx-auto">
          <p className="font-data-mono text-[10px] text-on-surface-variant/60">
            AGENT REPUTATION ORACLE · CROO CAP V1 · © 2026
          </p>
        </div>
      </footer>

      <style>{`@import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap'); .material-symbols-outlined { font-variation-settings: 'FILL' 0,'wght' 400,'GRAD' 0,'opsz' 24; font-family: 'Material Symbols Outlined'; }`}</style>
    </div>
  )
}
