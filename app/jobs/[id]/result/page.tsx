'use client'
import Link from 'next/link'
import { useParams } from 'next/navigation'

const AGENTS = [
  { id: 'ANALYST_01', icon: 'psychology', score: 0.98,  specialty: 'Risk Analysis' },
  { id: 'SCRAPER_99', icon: 'data_object', score: 0.94, specialty: 'Data Retrieval' },
  { id: 'AUDIT_BOT',  icon: 'security',   score: 0.89,  specialty: 'Contract Audit' },
]
const SOURCES = [
  { name: 'Aave V3 Protocol Oracle',  hash: '0x72...9b1a' },
  { name: 'Chainlink Price Feeds',    hash: '0xf4...2c90' },
  { name: 'Dune Analytics Snapshot',  hash: '0xab...77ef' },
]
const COSTS = [
  ['Reputation Oracle (×3)',       1.50],
  ['Data Agent (agnt_data_44x)',   1.25],
  ['Simulation (agnt_sim_89z)',    2.00],
  ['Writer (agnt_write_12a)',      0.50],
  ['NEXUS Margin',                 1.00],
] as const

const G = '#33D474'
const GA = 'rgba(51,212,116,'

export default function JobResult() {
  const { id } = useParams<{ id: string }>()
  const total = COSTS.reduce((a, [, v]) => a + (v as number), 0)

  return (
    <div className="min-h-screen bg-background flex flex-col" style={{ fontFamily: 'Hanken Grotesk, sans-serif' }}>

      {/* ── Top Bar ──────────────────────────────────────────── */}
      <header className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center px-gutter"
        style={{ height: 52, background: 'rgba(5,9,5,0.9)', backdropFilter: 'blur(16px)', borderBottom: `1px solid ${GA}0.12)` }}>
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2">
            <div style={{ width: 24, height: 24, background: G, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontFamily: 'JetBrains Mono', fontWeight: 900, fontSize: 10, color: '#020902' }}>NX</span>
            </div>
            <span style={{ fontFamily: 'Hanken Grotesk', fontWeight: 900, fontSize: 18, color: '#D9FFE6', letterSpacing: '-0.02em' }}>NEXUS</span>
          </Link>
          <span style={{ color: G, fontFamily: 'JetBrains Mono', fontSize: 11 }}>/</span>
          <span style={{ fontFamily: 'JetBrains Mono', fontSize: 12, color: '#7AAE8A' }}>{id}</span>
          <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, fontWeight: 700, border: `1px solid ${G}`, color: G, padding: '2px 8px', background: `${GA}0.08)`, letterSpacing: '0.06em', textTransform: 'uppercase' }}>COMPLETED</span>
        </div>
        <div className="flex items-center gap-4">
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#3F6B4A', textTransform: 'uppercase', letterSpacing: '0.05em' }}>TOTAL COST</div>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 14, fontWeight: 700, color: G, textShadow: `0 0 10px ${GA}0.5)` }}>${total.toFixed(2)} USDC</div>
          </div>
          <div style={{ width: 1, height: 32, background: `${GA}0.15)` }} />
          <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: '#7AAE8A' }}>DURATION: 47s</span>
        </div>
      </header>

      {/* ── Body ─────────────────────────────────────────────── */}
      <main style={{ paddingTop: 52, flex: 1 }}>
        <div className="grid grid-cols-12 gap-5 p-5" style={{ maxWidth: '100%' }}>

          {/* Left Sidebar */}
          <aside className="col-span-12 lg:col-span-3 flex flex-col gap-4">

            {/* Cost Breakdown */}
            <div className="glass p-4">
              <h3 style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#3F6B4A', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>Cost Breakdown</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                {COSTS.map(([label, val]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'JetBrains Mono', fontSize: 11 }}>
                    <span style={{ color: '#7AAE8A' }}>{label}</span>
                    <span style={{ color: '#D9FFE6' }}>${(val as number).toFixed(2)}</span>
                  </div>
                ))}
                <div style={{ borderTop: `1px solid ${GA}0.15)`, paddingTop: 8, display: 'flex', justifyContent: 'space-between', fontFamily: 'JetBrains Mono', fontSize: 13, fontWeight: 700 }}>
                  <span style={{ color: '#D9FFE6' }}>TOTAL</span>
                  <span style={{ color: G, textShadow: `0 0 10px ${GA}0.5)` }}>${total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Agents */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <h3 style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#3F6B4A', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Agents (3)</h3>
              {AGENTS.map((agent, i) => (
                <div key={agent.id} style={{
                  padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 10,
                  background: i === 0 ? `${GA}0.06)` : '#080E09',
                  border: `1px solid ${i === 0 ? GA + '0.3)' : GA + '0.08)'}`,
                }}>
                  <div style={{ width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${GA}0.1)`, flexShrink: 0 }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 16, color: i === 0 ? G : '#7AAE8A' }}>{agent.icon}</span>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, fontWeight: 700, color: '#D9FFE6' }}>{agent.id}</span>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: G }} />
                    </div>
                    <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#3F6B4A' }}>Trust: {agent.score.toFixed(2)} · {agent.specialty}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Settlement */}
            <div className="glass p-4" style={{ marginTop: 'auto' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 18, color: G }}>account_balance_wallet</span>
                <h3 style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: G, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Settlement</h3>
              </div>
              <p style={{ fontFamily: 'Hanken Grotesk', fontSize: 12, color: '#7AAE8A', lineHeight: 1.5, marginBottom: 10 }}>
                Proof of execution settled on Base Mainnet via CAPVault escrow.
              </p>
              <a href="#" style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: G, display: 'flex', alignItems: 'center', gap: 4 }}>
                View on BaseScan <span className="material-symbols-outlined" style={{ fontSize: 13 }}>open_in_new</span>
              </a>
            </div>
          </aside>

          {/* Main */}
          <div className="col-span-12 lg:col-span-9 flex flex-col gap-5">

            {/* Risk Banner */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
              <div style={{ padding: 20, background: '#080E09', border: `1px solid ${GA}0.15)`, position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, right: 0, opacity: 0.04, pointerEvents: 'none' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 140 }}>shield</span>
                </div>
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#3F6B4A', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>Risk Status</div>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, marginBottom: 14 }}>
                    <div style={{ fontFamily: 'Hanken Grotesk', fontWeight: 900, fontSize: 60, lineHeight: 1, color: '#FFB020' }}>
                      72<span style={{ fontSize: 24, fontWeight: 400, color: '#3F6B4A' }}>/100</span>
                    </div>
                    <div style={{ paddingBottom: 4, fontFamily: 'JetBrains Mono', fontSize: 11, fontWeight: 700, border: '1px solid rgba(255,176,32,0.4)', color: '#FFB020', padding: '4px 12px', background: 'rgba(255,176,32,0.08)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                      Medium Risk
                    </div>
                  </div>
                  <p style={{ fontFamily: 'Hanken Grotesk', fontSize: 13, color: '#7AAE8A', lineHeight: 1.6, maxWidth: 440 }}>
                    <span style={{ color: G, fontWeight: 700 }}>Recommendation:</span> Current position carries moderate liquidation risk. WBTC collateral is approaching the 1.30 health factor threshold. Consider adding collateral or reducing exposure.
                  </p>
                </div>
              </div>
              <div style={{ padding: 20, background: '#080E09', border: `1px solid ${GA}0.2)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, textAlign: 'center' }}>
                <span className="material-symbols-outlined" style={{ fontSize: 40, color: G }}>description</span>
                <div>
                  <div style={{ fontFamily: 'Hanken Grotesk', fontWeight: 700, fontSize: 14, color: '#D9FFE6', marginBottom: 4 }}>Risk Analysis Report</div>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#3F6B4A' }}>JSON · 47s ago · 12KB</div>
                </div>
                <button style={{
                  width: '100%', padding: '10px 0', fontFamily: 'JetBrains Mono', fontSize: 12, fontWeight: 700, letterSpacing: '0.06em',
                  background: G, color: '#020902', border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  boxShadow: `0 0 16px ${GA}0.3)`,
                }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>download</span>DOWNLOAD
                </button>
              </div>
            </div>

            {/* Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              {[
                { label: 'ETH COLLATERAL',  value: '12.45 ETH',  delta: '+0.2%',       good: true  },
                { label: 'WBTC COLLATERAL', value: '0.82 WBTC',  delta: '-1.4%',       good: false },
                { label: 'HEALTH FACTOR',   value: '1.34',        delta: 'Limit: 1.15', warn: true  },
              ].map(m => (
                <div key={m.label} style={{
                  padding: 16,
                  background: '#080E09',
                  border: `1px solid ${m.warn ? GA + '0.3)' : GA + '0.1)'}`,
                }}>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: m.warn ? G : '#3F6B4A', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>{m.label}</div>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 22, fontWeight: 700, color: m.warn ? '#FFB020' : '#D9FFE6', marginBottom: 3 }}>{m.value}</div>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: m.warn ? '#3F6B4A' : m.good ? G : '#FF4B6E' }}>{m.delta}</div>
                </div>
              ))}
            </div>

            {/* Verification Sources */}
            <div className="glass" style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 16px', borderBottom: `1px solid ${GA}0.1)` }}>
                <h3 style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#D9FFE6', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Verification & Data Sources</h3>
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: G, fontWeight: 700 }}>3/3 VERIFIED</span>
              </div>
              <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {SOURCES.map(s => (
                  <div key={s.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: '#080E09', border: `1px solid ${GA}0.08)` }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 15, color: G }}>link</span>
                      <span style={{ fontFamily: 'JetBrains Mono', fontSize: 12, color: '#D9FFE6' }}>{s.name}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#3F6B4A' }}>{s.hash}</span>
                      <span className="material-symbols-outlined" style={{ fontSize: 16, color: G }}>verified</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Actions */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 4 }}>
              <div style={{ display: 'flex', gap: 10 }}>
                {['share', 'code'].map(icon => (
                  <button key={icon} style={{
                    display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', cursor: 'pointer',
                    fontFamily: 'JetBrains Mono', fontSize: 11, fontWeight: 700, letterSpacing: '0.06em',
                    background: '#080E09', color: '#7AAE8A', border: `1px solid ${GA}0.15)`, textTransform: 'uppercase',
                  }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 15 }}>{icon}</span>
                    {icon === 'share' ? 'Share' : 'Export JSON'}
                  </button>
                ))}
              </div>
              <Link href="/jobs/new" style={{
                display: 'flex', alignItems: 'center', gap: 6, padding: '10px 20px', cursor: 'pointer',
                fontFamily: 'JetBrains Mono', fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', textDecoration: 'none',
                background: G, color: '#020902', textTransform: 'uppercase',
                boxShadow: `0 0 16px ${GA}0.3)`,
              }}>
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>replay</span>RUN AGAIN
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
