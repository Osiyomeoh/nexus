'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

const TEMPLATES = [
  { label: 'DEFI RISK ANALYSIS',   text: 'Analyze the risk profile of my Aave V3 position: $50,000 USDC split between ETH and WBTC collateral. Evaluate utilization rates, health factor, and liquidation risk if ETH drops 20%.' },
  { label: 'MARKET INTELLIGENCE',  text: 'Research the top 5 emerging liquid staking protocols on Ethereum. Compare APY, validator decentralization, treasury health, and smart contract audit status.' },
  { label: 'CONTRACT AUDIT',       text: 'Audit the following Solidity contract for common vulnerabilities including reentrancy, integer overflow, access control issues, and gas optimization opportunities.' },
  { label: 'YIELD STRATEGY',       text: 'Identify the highest-yield USDC opportunities across DeFi with TVL > $50M, audit score ≥ 8/10, and APY > 8%. Include risk assessment for each protocol.' },
]

const COST_ITEMS = [
  ['Reputation Oracle (×specialists)', 1.50],
  ['Data Agent compute',                1.25],
  ['Analysis Agent compute',            2.00],
  ['Writer / Assembly Agent',           0.50],
  ['NEXUS Coordination Margin',         1.00],
] as const

export default function NewJob() {
  const router = useRouter()
  const [text, setText] = useState('')
  const [priority, setPriority] = useState<'economy' | 'standard' | 'express'>('standard')
  const [trust, setTrust] = useState(85)
  const [submitting, setSubmitting] = useState(false)

  const mult = priority === 'express' ? 1.5 : priority === 'economy' ? 0.8 : 1
  const totalEst = COST_ITEMS.reduce((a, [, v]) => a + (v as number), 0) * mult

  async function deploy() {
    if (!text.trim()) return
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 800))
    router.push('/jobs/JOB_7F2A')
  }

  return (
    <div className="min-h-screen bg-background">

      {/* ── Nav ──────────────────────────────────────────────── */}
      <header className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center px-gutter"
        style={{ height: 52, background: 'rgba(5,9,5,0.9)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(51,212,116,0.12)' }}>
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2">
            <div style={{ width: 24, height: 24, background: '#33D474', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontFamily: 'JetBrains Mono', fontWeight: 900, fontSize: 10, color: '#020902' }}>NX</span>
            </div>
            <span style={{ fontFamily: 'Hanken Grotesk', fontWeight: 900, fontSize: 18, color: '#D9FFE6', letterSpacing: '-0.02em' }}>NEXUS</span>
          </Link>
          <div className="hidden md:flex items-center gap-5">
            <Link href="/" className="nav-link">Dashboard</Link>
            <Link href="/jobs" className="nav-link">Active Jobs</Link>
            <span className="nav-link active">New Job</span>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5" style={{ border: '1px solid rgba(51,212,116,0.2)', background: 'rgba(51,212,116,0.06)' }}>
          <span className="material-symbols-outlined text-primary text-[16px]">account_balance_wallet</span>
          <span style={{ fontFamily: 'JetBrains Mono', fontSize: 12, color: '#D9FFE6' }}>5,240.50 USDC</span>
        </div>
      </header>

      <main className="flex justify-center px-gutter py-10" style={{ paddingTop: 72 }}>
        <div className="w-full" style={{ maxWidth: 680 }}>

          {/* Page Header */}
          <div className="mb-7" style={{ borderLeft: '3px solid #33D474', paddingLeft: 14 }}>
            <h1 style={{ fontFamily: 'Hanken Grotesk', fontWeight: 900, fontSize: 28, color: '#D9FFE6', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
              New Orchestration Job
            </h1>
            <p style={{ fontFamily: 'Hanken Grotesk', fontSize: 14, color: '#7AAE8A', marginTop: 6, lineHeight: 1.5 }}>
              Describe the task in plain language. NEXUS will decompose it, verify specialists via the Reputation Oracle, and execute with on-chain USDC settlement.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Objective */}
            <div>
              <label style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#33D474', letterSpacing: '0.07em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>
                Execution Objective
              </label>
              <div style={{ position: 'relative' }}>
                <textarea
                  className="w-full"
                  maxLength={2000}
                  placeholder="e.g. Analyze the risk profile of the top 5 emerging liquid staking protocols on Solana, including treasury health and validator decentralization metrics..."
                  value={text}
                  onChange={e => setText(e.target.value)}
                  style={{
                    height: 148, resize: 'none', outline: 'none', padding: 14,
                    background: '#080E09', color: '#D9FFE6',
                    fontFamily: 'Hanken Grotesk', fontSize: 14, lineHeight: 1.6,
                    border: '1px solid rgba(51,212,116,0.2)',
                    transition: 'border-color 0.2s',
                  }}
                  onFocus={e => (e.target.style.borderColor = 'rgba(51,212,116,0.5)')}
                  onBlur={e => (e.target.style.borderColor = 'rgba(51,212,116,0.2)')}
                />
                <span style={{ position: 'absolute', bottom: 10, right: 12, fontFamily: 'JetBrains Mono', fontSize: 10, color: '#3F6B4A' }}>
                  {text.length}/2000
                </span>
              </div>
            </div>

            {/* Templates */}
            <div>
              <label style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#3F6B4A', letterSpacing: '0.07em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>
                Quick Templates
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {TEMPLATES.map(t => (
                  <button key={t.label} onClick={() => setText(t.text)}
                    style={{
                      fontFamily: 'JetBrains Mono', fontSize: 10, fontWeight: 700, letterSpacing: '0.06em',
                      padding: '4px 12px', borderRadius: 9999, cursor: 'pointer', transition: 'all 0.15s',
                      border: `1px solid ${text === t.text ? '#33D474' : 'rgba(51,212,116,0.2)'}`,
                      background: text === t.text ? 'rgba(51,212,116,0.12)' : 'rgba(51,212,116,0.04)',
                      color: text === t.text ? '#33D474' : '#7AAE8A',
                    }}>
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Settings */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#3F6B4A', letterSpacing: '0.07em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>
                  Priority
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', background: '#080E09', border: '1px solid rgba(51,212,116,0.15)', padding: 3 }}>
                  {(['economy', 'standard', 'express'] as const).map(p => (
                    <button key={p} onClick={() => setPriority(p)}
                      style={{
                        padding: '7px 0', fontFamily: 'JetBrains Mono', fontSize: 10, fontWeight: 700, letterSpacing: '0.05em', cursor: 'pointer', transition: 'all 0.15s',
                        background: priority === p ? 'rgba(51,212,116,0.15)' : 'transparent',
                        color: priority === p ? '#33D474' : '#3F6B4A',
                        border: priority === p ? '1px solid rgba(51,212,116,0.3)' : '1px solid transparent',
                      }}>
                      {p.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <label style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#3F6B4A', letterSpacing: '0.07em', textTransform: 'uppercase' }}>
                    Min Trust Threshold
                  </label>
                  <span style={{ fontFamily: 'JetBrains Mono', fontSize: 12, fontWeight: 700, color: '#33D474' }}>{trust}%</span>
                </div>
                <input type="range" min={50} max={100} value={trust}
                  onChange={e => setTrust(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#33D474', cursor: 'pointer' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'JetBrains Mono', fontSize: 9, color: '#1A2A1B', marginTop: 4 }}>
                  <span>PERMISSIVE</span><span>STRICT</span>
                </div>
              </div>
            </div>

            {/* Cost Estimate */}
            <div style={{ background: '#080E09', border: '1px solid rgba(51,212,116,0.2)', padding: 16, position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: 0, right: 0, padding: 8, opacity: 0.06, pointerEvents: 'none' }}>
                <span className="material-symbols-outlined" style={{ fontSize: 80 }}>receipt_long</span>
              </div>
              <label style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#3F6B4A', letterSpacing: '0.07em', textTransform: 'uppercase', display: 'block', marginBottom: 12 }}>
                Cost Estimate
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
                {COST_ITEMS.map(([label, base]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'JetBrains Mono', fontSize: 11 }}>
                    <span style={{ color: '#7AAE8A' }}>{label}</span>
                    <span style={{ color: '#D9FFE6' }}>${((base as number) * mult).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div style={{ borderTop: '1px solid rgba(51,212,116,0.12)', paddingTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#3F6B4A', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3 }}>Estimated Total</div>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 22, fontWeight: 700, color: '#33D474', textShadow: '0 0 12px rgba(51,212,116,0.5)' }}>
                    ~${totalEst.toFixed(2)} <span style={{ fontSize: 12, fontWeight: 400, color: '#3F6B4A' }}>USDC</span>
                  </div>
                </div>
                <div style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#3F6B4A', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 12 }}>info</span>
                  Final cost may vary ±10%
                </div>
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button
                onClick={deploy}
                disabled={!text.trim() || submitting}
                style={{
                  width: '100%', padding: '14px 0', fontFamily: 'JetBrains Mono', fontSize: 14, fontWeight: 700,
                  letterSpacing: '0.06em', textTransform: 'uppercase', cursor: text.trim() && !submitting ? 'pointer' : 'not-allowed',
                  background: text.trim() && !submitting ? '#33D474' : 'rgba(51,212,116,0.2)',
                  color: text.trim() && !submitting ? '#020902' : '#3F6B4A',
                  border: 'none', transition: 'all 0.2s',
                  boxShadow: text.trim() && !submitting ? '0 0 24px rgba(51,212,116,0.35)' : 'none',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                }}>
                {submitting
                  ? <><span className="material-symbols-outlined animate-spin" style={{ fontSize: 18 }}>refresh</span>Deploying...</>
                  : <><span className="material-symbols-outlined" style={{ fontSize: 18 }}>rocket_launch</span>Deploy Job</>
                }
              </button>
              <button style={{
                width: '100%', padding: '11px 0', fontFamily: 'JetBrains Mono', fontSize: 11, fontWeight: 700,
                letterSpacing: '0.07em', textTransform: 'uppercase', cursor: 'pointer',
                background: 'transparent', color: '#3F6B4A',
                border: '1px solid rgba(51,212,116,0.15)', transition: 'all 0.2s',
              }}>
                Preview Execution Plan
              </button>
            </div>

            {/* Footer Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
              {[['NETWORK LOAD', '14.2%'], ['AVG EXECUTION', '47s'], ['AGENTS ONLINE', '2,841']].map(([label, val]) => (
                <div key={label} className="stat-card p-4">
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#3F6B4A', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{label}</div>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 18, fontWeight: 700, color: '#33D474' }}>{val}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
