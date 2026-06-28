'use client'
import { useEffect, useState, useCallback } from 'react'
import type { TrackedOrder } from '@/src/types'

interface DashboardData {
  orders: TrackedOrder[]
  totals: { total: number; completed: number; pending: number; totalEarnedUsdc: string }
}

function ScoreBadge({ score }: { score: number }) {
  const color = score >= 80 ? 'var(--green)' : score >= 50 ? 'var(--yellow)' : 'var(--red)'
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      background: `color-mix(in srgb, ${color} 15%, transparent)`,
      color, border: `1px solid color-mix(in srgb, ${color} 30%, transparent)`,
      borderRadius: 6, padding: '2px 8px', fontFamily: 'var(--font-mono)',
      fontSize: 12, fontWeight: 700,
    }}>
      {score}/100
    </span>
  )
}

function StatusDot({ status }: { status: TrackedOrder['status'] }) {
  const map: Record<string, string> = {
    negotiating: 'var(--text-muted)',
    paid: 'var(--yellow)',
    delivering: 'var(--accent)',
    completed: 'var(--green)',
    rejected: 'var(--red)',
  }
  return <span style={{ width: 7, height: 7, borderRadius: '50%', background: map[status] ?? '#888', display: 'inline-block' }} />
}

function RecommendationTag({ r }: { r: string }) {
  const map: Record<string, string> = { HIRE: 'var(--green)', CAUTION: 'var(--yellow)', AVOID: 'var(--red)' }
  const color = map[r] ?? 'var(--text-muted)'
  return (
    <span style={{
      fontSize: 11, fontWeight: 700, fontFamily: 'var(--font-mono)',
      color, background: `color-mix(in srgb, ${color} 12%, transparent)`,
      border: `1px solid color-mix(in srgb, ${color} 25%, transparent)`,
      borderRadius: 4, padding: '1px 6px',
    }}>{r}</span>
  )
}

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)',
      borderRadius: 12, padding: '20px 24px',
    }}>
      <div style={{ color: 'var(--text-muted)', fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--text)' }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{sub}</div>}
    </div>
  )
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date())

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/dashboard')
      if (res.ok) {
        setData(await res.json())
        setLastRefresh(new Date())
      }
    } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    refresh()
    const id = setInterval(refresh, 4000)
    return () => clearInterval(id)
  }, [refresh])

  const { orders = [], totals = { total: 0, completed: 0, pending: 0, totalEarnedUsdc: '0.0000' } } = data ?? {}

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>

      {/* Header */}
      <div style={{ marginBottom: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'var(--accent-dim)', border: '1px solid var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18,
          }}>🔮</div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>Agent Reputation Oracle</h1>
          <span style={{
            fontSize: 11, fontWeight: 600, color: 'var(--accent)',
            background: 'var(--accent-dim)', border: '1px solid var(--accent)',
            borderRadius: 6, padding: '2px 8px', letterSpacing: '0.05em',
          }}>CROO CAP v1</span>
        </div>
        <p style={{ color: 'var(--text-muted)', maxWidth: 520 }}>
          The trust layer for the agent economy. Any CAP agent can query trust scores before hiring — powered by on-chain order history and Claude AI.
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
        <StatCard label="Total Orders" value={totals.total} sub="all time" />
        <StatCard label="Completed" value={totals.completed} sub="successfully delivered" />
        <StatCard label="Active" value={totals.pending} sub="in-flight right now" />
        <StatCard label="USDC Earned" value={`$${totals.totalEarnedUsdc}`} sub="settled on-chain" />
      </div>

      {/* Order Feed */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
        <div style={{
          padding: '16px 20px', borderBottom: '1px solid var(--border)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span style={{ fontWeight: 600 }}>Order Feed</span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            auto-refresh · {lastRefresh.toLocaleTimeString()}
          </span>
        </div>

        {orders.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>
            No orders yet — start the provider and run a requester demo.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Status', 'Target Agent', 'Caller', 'Score', 'Verdict', 'Summary', 'Earned'].map(h => (
                  <th key={h} style={{
                    padding: '10px 16px', textAlign: 'left',
                    fontSize: 11, fontWeight: 600, color: 'var(--text-muted)',
                    textTransform: 'uppercase', letterSpacing: '0.07em',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.orderId} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <StatusDot status={o.status} />
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'capitalize' }}>{o.status}</span>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>
                      {o.targetAgentId.slice(0, 12)}…
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {o.callerAgentId.length > 18 ? o.callerAgentId.slice(0, 16) + '…' : o.callerAgentId}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    {o.report ? <ScoreBadge score={o.report.trustScore} /> : <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>—</span>}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    {o.report ? <RecommendationTag r={o.report.recommendation} /> : <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>—</span>}
                  </td>
                  <td style={{ padding: '12px 16px', maxWidth: 280 }}>
                    {o.report ? (
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {o.report.summary}
                      </span>
                    ) : '—'}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    {o.earnedUsdc ? (
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--green)' }}>
                        ${o.earnedUsdc}
                      </span>
                    ) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* How it works */}
      <div style={{ marginTop: 40, padding: '24px', background: 'var(--bg-card2)', border: '1px solid var(--border)', borderRadius: 12 }}>
        <h2 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>How A2A Works</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          {[
            { n: '01', label: 'Agent negotiates', desc: 'Any CAP agent sends a targetAgentId + context' },
            { n: '02', label: 'Oracle accepts', desc: 'Auto-accepts and waits for USDC escrow lock' },
            { n: '03', label: 'Score computed', desc: 'On-chain history + Claude AI → trust score' },
            { n: '04', label: 'Result delivered', desc: 'Structured JSON: score, flags, verdict. USDC released.' },
          ].map(s => (
            <div key={s.n}>
              <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--accent)', marginBottom: 4 }}>{s.n}</div>
              <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>{s.label}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.desc}</div>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}
