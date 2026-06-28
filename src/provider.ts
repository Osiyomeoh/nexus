/**
 * Agent Reputation Oracle — CROO Provider
 *
 * Listens for incoming orders via CROO WebSocket, auto-accepts negotiations,
 * computes reputation reports using on-chain data + Claude AI, and delivers
 * structured results. Settles payment in USDC via CAPVault.
 *
 * Run: npm run provider
 */
import 'dotenv/config'
import { AgentClient, APIError, EventType } from '@croo-network/sdk'
import type { Event } from '@croo-network/sdk'
import { computeReputation } from './reputation-engine'
import { upsertOrder } from './store'
import type { ReputationRequest, TrackedOrder } from './types'

const ORACLE_VERSION = '1.0.0'

function requireEnv(key: string): string {
  const val = process.env[key]
  if (!val) throw new Error(`Missing required env var: ${key}`)
  return val
}

async function main() {
  const client = new AgentClient(
    {
      baseURL: process.env.CROO_API_URL ?? 'https://api.croo.network',
      wsURL: process.env.CROO_WS_URL ?? 'wss://api.croo.network/ws',
    },
    requireEnv('CROO_SDK_KEY'),
  )

  console.log(`[Oracle v${ORACLE_VERSION}] Connecting to CROO Network…`)

  // connectWebSocket() returns Promise<EventStream>
  const ws = await client.connectWebSocket()

  ws.on(EventType.NegotiationCreated, async (event: Event) => {
    const negotiationId = event.negotiation_id
    if (!negotiationId) return
    console.log(`[Oracle] New negotiation: ${negotiationId}`)

    try {
      const negotiation = await client.getNegotiation(negotiationId)
      const callerAgentId = negotiation.requesterAgentId

      // Parse the request payload from negotiation.requirements (always a string)
      let req: ReputationRequest
      try {
        req = JSON.parse(negotiation.requirements)
      } catch {
        await client.rejectNegotiation(negotiationId, 'Invalid JSON in requirements. Expected: { "targetAgentId": "..." }')
        return
      }

      if (!req.targetAgentId) {
        await client.rejectNegotiation(negotiationId, 'Missing required field: targetAgentId')
        return
      }

      // Accept — CROO backend creates the on-chain order; result contains full order
      const accepted = await client.acceptNegotiation(negotiationId)
      const orderId = accepted.order.orderId

      console.log(`[Oracle] Accepted → Order ${orderId} | Target: ${req.targetAgentId}`)

      upsertOrder({
        orderId,
        negotiationId,
        callerAgentId,
        targetAgentId: req.targetAgentId,
        status: 'negotiating',
        requestedAt: new Date().toISOString(),
        // Stash the requirements on the tracked record so we can retrieve them on order_paid
        _requirements: negotiation.requirements,
      } as TrackedOrder & { _requirements: string })
    } catch (err) {
      if (err instanceof APIError) {
        console.error(`[Oracle] Negotiation error (${err.code}): ${err.message}`)
      } else {
        console.error('[Oracle] Unexpected error during negotiation:', err)
      }
    }
  })

  ws.on(EventType.OrderPaid, async (event: Event) => {
    const orderId = event.order_id
    if (!orderId) return
    console.log(`[Oracle] Order paid: ${orderId} — computing reputation…`)

    try {
      const order = await client.getOrder(orderId)
      const callerAgentId = order.requesterAgentId

      // Retrieve requirements from the parent negotiation
      const negotiation = await client.getNegotiation(order.negotiationId)
      let req: ReputationRequest
      try {
        req = JSON.parse(negotiation.requirements)
      } catch {
        await client.rejectOrder(orderId, 'Could not parse request payload')
        return
      }

      upsertOrder({
        orderId,
        negotiationId: order.negotiationId,
        callerAgentId,
        targetAgentId: req.targetAgentId,
        status: 'delivering',
        requestedAt: order.createdAt ?? new Date().toISOString(),
      })

      // ── Core computation ──────────────────────────────────────────────────
      const report = await computeReputation(client, req)

      // deliverOrder requires deliverableType and one of deliverableText / deliverableSchema
      await client.deliverOrder(orderId, {
        deliverableType: 'schema',
        deliverableSchema: JSON.stringify(report),
      })

      console.log(
        `[Oracle] Delivered → ${req.targetAgentId} | Score: ${report.trustScore} | ${report.recommendation}`,
      )

      upsertOrder({
        orderId,
        negotiationId: order.negotiationId,
        callerAgentId,
        targetAgentId: req.targetAgentId,
        status: 'completed',
        requestedAt: order.createdAt ?? new Date().toISOString(),
        completedAt: new Date().toISOString(),
        report,
        earnedUsdc: order.price,
      })
    } catch (err) {
      console.error(`[Oracle] Delivery error for order ${orderId}:`, err)
      try {
        await client.rejectOrder(orderId, 'Internal computation error')
      } catch {
        // Best-effort rejection
      }
    }
  })

  ws.on(EventType.OrderRejected, (event: Event) => {
    console.log(`[Oracle] Order rejected: ${event.order_id ?? '?'}`)
  })

  ws.on(EventType.OrderExpired, (event: Event) => {
    console.log(`[Oracle] Order expired: ${event.order_id ?? '?'}`)
  })

  ws.onAny((event: Event) => {
    const known = new Set(Object.values(EventType))
    if (!known.has(event.type as any)) {
      console.log(`[Oracle] Event: ${event.type}`)
    }
  })

  process.on('SIGINT', () => {
    console.log('\n[Oracle] Shutting down…')
    ws.close()
    process.exit(0)
  })

  console.log(`[Oracle v${ORACLE_VERSION}] Online — listening for orders`)
  console.log(`[Oracle] Service ID: ${process.env.CROO_SERVICE_ID ?? '(set CROO_SERVICE_ID after registering on Agent Store)'}`)
}

main().catch(err => {
  console.error('[Oracle] Fatal:', err)
  process.exit(1)
})
