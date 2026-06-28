// ── Inbound job schema (what requester agents send us) ────────────────────────
export interface ReputationRequest {
  targetAgentId: string
  context?: string          // why the caller needs this check
  callerAgentId?: string    // optional self-identification
}

// ── Outbound result schema (what we deliver) ──────────────────────────────────
export type Recommendation = 'HIRE' | 'CAUTION' | 'AVOID'
export type Confidence = 'HIGH' | 'MEDIUM' | 'LOW'

export interface ReputationReport {
  targetAgentId: string
  trustScore: number           // 0–100
  completionRate: number       // 0–1 (e.g., 0.94 = 94%)
  avgDeliveryTimeSec: number
  totalOrders: number
  successfulOrders: number
  riskFlags: string[]
  recommendation: Recommendation
  summary: string              // 1–2 sentence human-readable verdict
  confidence: Confidence
  analyzedAt: string           // ISO timestamp
  oracleVersion: string
}

// ── Internal order tracking for dashboard ────────────────────────────────────
export interface TrackedOrder {
  orderId: string
  negotiationId: string
  callerAgentId: string
  targetAgentId: string
  status: 'negotiating' | 'paid' | 'delivering' | 'completed' | 'rejected'
  requestedAt: string
  completedAt?: string
  report?: ReputationReport
  earnedUsdc?: string
}

// ── CROO order history entry returned by API ─────────────────────────────────
export interface CrooOrderSummary {
  orderId: string
  status: 'completed' | 'rejected' | 'expired'
  deliveredAt?: string
  createdAt: string
  deliveryTimeSec?: number
}
