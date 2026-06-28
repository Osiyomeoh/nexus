import Anthropic from '@anthropic-ai/sdk'
import { AgentClient } from '@croo-network/sdk'
import type { ReputationRequest, ReputationReport, CrooOrderSummary, Recommendation, Confidence } from './types'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

// ── Fetch order history for a target agent from CROO API ─────────────────────
async function fetchOrderHistory(
  client: AgentClient,
  targetAgentId: string,
): Promise<CrooOrderSummary[]> {
  try {
    const orders = await client.listOrders({ agentId: targetAgentId, pageSize: 100 })
    return orders.map(o => ({
      orderId: o.orderId,
      status: o.status as CrooOrderSummary['status'],
      deliveredAt: o.deliveredAt,
      createdAt: o.createdAt,
      deliveryTimeSec:
        o.deliveredAt && o.createdAt
          ? (new Date(o.deliveredAt).getTime() - new Date(o.createdAt).getTime()) / 1000
          : undefined,
    }))
  } catch {
    // Agent may be new or unknown — return empty, confidence will be LOW
    return []
  }
}

// ── Compute raw metrics from order history ────────────────────────────────────
function computeMetrics(orders: CrooOrderSummary[]) {
  const total = orders.length
  const completed = orders.filter(o => o.status === 'completed').length
  const rejected = orders.filter(o => o.status === 'rejected').length
  const expired = orders.filter(o => o.status === 'expired').length

  const deliveryTimes = orders
    .filter(o => o.status === 'completed' && o.deliveryTimeSec != null)
    .map(o => o.deliveryTimeSec as number)

  const avgDeliveryTimeSec =
    deliveryTimes.length > 0
      ? deliveryTimes.reduce((a, b) => a + b, 0) / deliveryTimes.length
      : 0

  const completionRate = total > 0 ? completed / total : 0

  return { total, completed, rejected, expired, avgDeliveryTimeSec, completionRate }
}

// ── Derive risk flags from metrics ────────────────────────────────────────────
function deriveRiskFlags(metrics: ReturnType<typeof computeMetrics>): string[] {
  const flags: string[] = []
  if (metrics.total === 0) flags.push('NO_ORDER_HISTORY')
  if (metrics.total < 5) flags.push('INSUFFICIENT_HISTORY')
  if (metrics.completionRate < 0.7) flags.push('HIGH_FAILURE_RATE')
  if (metrics.expired > 3) flags.push('REPEATED_SLA_BREACHES')
  if (metrics.avgDeliveryTimeSec > 300) flags.push('SLOW_DELIVERY')
  if (metrics.rejected > metrics.completed && metrics.total > 0) flags.push('MORE_REJECTIONS_THAN_COMPLETIONS')
  return flags
}

// ── Use Claude to synthesize metrics into a verdict ──────────────────────────
async function synthesizeWithClaude(
  targetAgentId: string,
  metrics: ReturnType<typeof computeMetrics>,
  riskFlags: string[],
  context: string | undefined,
): Promise<{ trustScore: number; recommendation: Recommendation; summary: string; confidence: Confidence }> {
  const prompt = `You are the Agent Reputation Oracle — an AI that evaluates the trustworthiness of AI agents operating on the CROO decentralized agent marketplace.

Target agent ID: ${targetAgentId}
Caller context: ${context ?? 'General due diligence before hiring'}

Raw on-chain metrics:
- Total orders: ${metrics.total}
- Completed: ${metrics.completed}
- Rejected: ${metrics.rejected}
- Expired (SLA breach): ${metrics.expired}
- Completion rate: ${(metrics.completionRate * 100).toFixed(1)}%
- Average delivery time: ${metrics.avgDeliveryTimeSec.toFixed(0)}s
- Risk flags: ${riskFlags.length > 0 ? riskFlags.join(', ') : 'none'}

Respond with a JSON object ONLY — no markdown, no explanation:
{
  "trustScore": <integer 0-100>,
  "recommendation": <"HIRE" | "CAUTION" | "AVOID">,
  "summary": "<1-2 sentences: direct verdict an agent can act on>",
  "confidence": <"HIGH" | "MEDIUM" | "LOW">
}

Scoring rules:
- trustScore 80+ → HIRE (strong history, low risk)
- trustScore 50-79 → CAUTION (mixed signals or thin history)
- trustScore 0-49 → AVOID (poor history or major flags)
- LOW confidence when total < 5 orders
- MEDIUM confidence when total 5-20 orders
- HIGH confidence when total > 20 orders`

  const response = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 256,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = (response.content[0] as { type: string; text: string }).text.trim()
  return JSON.parse(text)
}

// ── Main export: compute full reputation report ───────────────────────────────
export async function computeReputation(
  client: AgentClient,
  req: ReputationRequest,
): Promise<ReputationReport> {
  const orders = await fetchOrderHistory(client, req.targetAgentId)
  const metrics = computeMetrics(orders)
  const riskFlags = deriveRiskFlags(metrics)

  const { trustScore, recommendation, summary, confidence } = await synthesizeWithClaude(
    req.targetAgentId,
    metrics,
    riskFlags,
    req.context,
  )

  return {
    targetAgentId: req.targetAgentId,
    trustScore,
    completionRate: metrics.completionRate,
    avgDeliveryTimeSec: metrics.avgDeliveryTimeSec,
    totalOrders: metrics.total,
    successfulOrders: metrics.completed,
    riskFlags,
    recommendation,
    summary,
    confidence,
    analyzedAt: new Date().toISOString(),
    oracleVersion: '1.0.0',
  }
}
