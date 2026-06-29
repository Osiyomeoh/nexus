/**
 * Catalog of known CROO Agent Store services NEXUS can hire.
 * serviceId values are filled from the Agent Store listing page.
 * Set the env var override to swap in a real ID without code changes.
 */

export interface RegisteredAgent {
  id: string          // human-readable internal key
  name: string        // display name matching CROO Agent Store
  serviceId: string   // CROO service ID — set via env or hardcode after registering
  description: string
  category: string
  priceUsdc: number   // approximate price per call
  inputSchema: string // what to put in `requirements`
  outputSummary: string
}

// ── Live agents we can actually hire ─────────────────────────────────────────
// Fill serviceId from: https://agent.croo.network → agent listing → "Service ID"
export const AGENT_REGISTRY: RegisteredAgent[] = [
  {
    id: 'btc_forecast',
    name: 'BtcForecast',
    serviceId: process.env.SERVICE_ID_BTCFORECAST ?? '',
    description: 'Polymarket BTC Up/Down market data and AI analysis',
    category: 'data',
    priceUsdc: 0.10,
    inputSchema: '{ "question": "Will BTC be higher in 24h?" }',
    outputSummary: 'BTC direction forecast with confidence and rationale',
  },
  {
    id: 'dca_signal',
    name: 'DCA Signal AI Agent',
    serviceId: process.env.SERVICE_ID_DCA_SIGNAL ?? '',
    description: 'Bitcoin market signal using Binance data + Fear & Greed + AHR999',
    category: 'data',
    priceUsdc: 0.10,
    inputSchema: '{}',
    outputSummary: 'DCA signal: BUY / WAIT / SELL with supporting metrics',
  },
  {
    id: 'whale_scope',
    name: 'WhaleScope',
    serviceId: process.env.SERVICE_ID_WHALESCOPE ?? '',
    description: 'Real-time whale intelligence on large Hyperliquid openings',
    category: 'data',
    priceUsdc: 0.10,
    inputSchema: '{ "asset": "BTC", "minSizeUsd": 100000 }',
    outputSummary: 'Top whale positions and behavioral patterns',
  },
  {
    id: 'chain_guard',
    name: 'ChainGuard',
    serviceId: process.env.SERVICE_ID_CHAINGUARD ?? '',
    description: 'Smart contract security auditor — vulnerability findings + score',
    category: 'security',
    priceUsdc: 0.10,
    inputSchema: '{ "contractAddress": "0x...", "chain": "base" }',
    outputSummary: 'Security score 0-100, vulnerability list, gas optimizations',
  },
  {
    id: 'token_sentinel',
    name: 'TokenSentinel',
    serviceId: process.env.SERVICE_ID_TOKENSENTINEL ?? '',
    description: 'Token safety audit using RugCheck, GoPlus, DexScreener',
    category: 'security',
    priceUsdc: 0.10,
    inputSchema: '{ "tokenAddress": "0x...", "chain": "base" }',
    outputSummary: 'Risk score 0-100 with specific risk findings',
  },
  {
    id: 'veris',
    name: 'VERIS',
    serviceId: process.env.SERVICE_ID_VERIS ?? '',
    description: 'Trust infrastructure — due diligence on projects and agents',
    category: 'trust',
    priceUsdc: 0.10,
    inputSchema: '{ "target": "project name or agent ID", "type": "agent|project" }',
    outputSummary: 'Trust report with risk flags and recommendation',
  },
  {
    id: 'web3_address_intel',
    name: 'Web3 Address Intel & Risk Agent',
    serviceId: process.env.SERVICE_ID_WEB3_INTEL ?? '',
    description: 'Multi-chain address intelligence — labels, blacklist, contract risk',
    category: 'data',
    priceUsdc: 0.10,
    inputSchema: '{ "address": "0x..." }',
    outputSummary: 'Risk badge (SAFE/WARN/DANGER) with on-chain evidence',
  },
  {
    id: 'summarizer',
    name: 'Summarizer',
    serviceId: process.env.SERVICE_ID_SUMMARIZER ?? '',
    description: 'Condenses text or agent output into a short, clear summary',
    category: 'utility',
    priceUsdc: 0.01,
    inputSchema: '{ "text": "...", "maxWords": 100 }',
    outputSummary: 'Concise summary paragraph',
  },
  {
    id: 'alpha_track',
    name: 'AlphaTrack',
    serviceId: process.env.SERVICE_ID_ALPHATRACK ?? '',
    description: 'Monitors top Binance traders — positions, alerts, behavioral analysis',
    category: 'data',
    priceUsdc: 0.10,
    inputSchema: '{ "asset": "BTC" }',
    outputSummary: 'Top trader positions and smart money signals',
  },
  {
    id: 'depeg_guard',
    name: 'DepegGuard Signal API',
    serviceId: process.env.SERVICE_ID_DEPEGGUARD ?? '',
    description: 'Stablecoin depeg monitoring — HOLD/WATCH/HEDGE/EXIT signals',
    category: 'defi',
    priceUsdc: 0.05,
    inputSchema: '{ "stablecoin": "USDC" }',
    outputSummary: 'Depeg signal with confidence score and dual-source data',
  },
]

// Quick lookup by internal id
export function getAgent(id: string): RegisteredAgent | undefined {
  return AGENT_REGISTRY.find(a => a.id === id)
}

// Filter to only agents with a configured serviceId
export function availableAgents(): RegisteredAgent[] {
  return AGENT_REGISTRY.filter(a => a.serviceId.length > 0)
}

// Return a compact description for the planner prompt
export function agentMenuForPrompt(): string {
  const avail = availableAgents()
  if (avail.length === 0) {
    // Fallback: show all so Claude can still produce a plan (won't execute)
    return AGENT_REGISTRY.map(a =>
      `- ${a.id}: ${a.name} — ${a.description} [price: $${a.priceUsdc} USDC]`
    ).join('\n')
  }
  return avail.map(a =>
    `- ${a.id}: ${a.name} — ${a.description} [price: $${a.priceUsdc} USDC]`
  ).join('\n')
}
