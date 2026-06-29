// ── Inbound job schema (what buyers send NEXUS) ───────────────────────────────
export interface NexusRequest {
  task: string           // natural language task description
  budget?: number        // optional max USDC spend on sub-agents (default: 5.00)
  context?: string       // optional extra context / constraints
}

// ── Outbound result schema (what NEXUS delivers) ──────────────────────────────
export interface NexusDelivery {
  task: string
  report: string         // full markdown report
  sources: Array<{ agentName: string; orderId: string; costUsdc: string }>
  failedAgents: Array<{ agentName: string; error: string }>
  totalCostUsdc: number
  durationMs: number
  nexusVersion: string
}

// ── Legacy: Reputation Oracle types (kept for backwards compat) ───────────────
export interface ReputationRequest {
  targetAgentId: string
  context?: string
  callerAgentId?: string
}

export type Recommendation = 'HIRE' | 'CAUTION' | 'AVOID'
export type Confidence = 'HIGH' | 'MEDIUM' | 'LOW'

export interface ReputationReport {
  targetAgentId: string
  trustScore: number
  completionRate: number
  avgDeliveryTimeSec: number
  totalOrders: number
  successfulOrders: number
  riskFlags: string[]
  recommendation: Recommendation
  summary: string
  confidence: Confidence
  analyzedAt: string
  oracleVersion: string
}

// ── Internal order tracking ───────────────────────────────────────────────────
export interface TrackedOrder {
  orderId: string
  negotiationId: string
  callerAgentId: string
  status: 'negotiating' | 'paid' | 'delivering' | 'completed' | 'rejected'
  requestedAt: string
  completedAt?: string
  task?: string
  earnedUsdc?: string
}

export interface CrooOrderSummary {
  orderId: string
  status: 'completed' | 'rejected' | 'expired'
  deliveredAt?: string
  createdAt: string
  deliveryTimeSec?: number
}
