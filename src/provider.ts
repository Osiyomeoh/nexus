/**
 * NEXUS Orchestrator — CROO CAP Provider
 *
 * Accepts natural-language tasks from buyers, hires specialist agents
 * from the CROO Agent Store, composes their outputs with Claude Opus,
 * and delivers a unified report settled in USDC via CAPVault.
 *
 * Run: npm run provider
 */
import 'dotenv/config'
import { AgentClient, APIError, EventType } from '@croo-network/sdk'
import type { Event } from '@croo-network/sdk'
import { runOrchestration } from './orchestrator'
import { upsertOrder } from './store'
import type { NexusRequest, TrackedOrder } from './types'

const NEXUS_VERSION = '1.0.0'

function requireEnv(key: string): string {
  const val = process.env[key]
  if (!val) throw new Error(`Missing required env var: ${key}`)
  return val
}

async function main() {
  const client = new AgentClient(
    {
      baseURL: process.env.CROO_API_URL ?? 'https://api.croo.network',
      wsURL:   process.env.CROO_WS_URL  ?? 'wss://api.croo.network/ws',
    },
    requireEnv('CROO_SDK_KEY'),
  )

  console.log(`╔════════════════════════════════════════╗`)
  console.log(`║  NEXUS Orchestrator v${NEXUS_VERSION}             ║`)
  console.log(`║  Multi-Agent Orchestrator on CROO      ║`)
  console.log(`╚════════════════════════════════════════╝`)
  console.log(`Service ID: ${process.env.CROO_SERVICE_ID ?? '(set CROO_SERVICE_ID)'}`)
  console.log()

  const ws = await client.connectWebSocket()

  // ── Negotiation received — validate and accept ────────────────────────────
  ws.on(EventType.NegotiationCreated, async (event: Event) => {
    const negotiationId = event.negotiation_id
    if (!negotiationId) return
    console.log(`[NEXUS] Negotiation: ${negotiationId}`)

    try {
      const negotiation = await client.getNegotiation(negotiationId)

      // Parse and validate the request
      let req: NexusRequest
      try {
        const parsed = JSON.parse(negotiation.requirements)
        if (!parsed.task || typeof parsed.task !== 'string') {
          throw new Error('Missing required field: task (string)')
        }
        req = {
          task:    parsed.task,
          budget:  typeof parsed.budget === 'number' ? parsed.budget : 5.00,
          context: parsed.context,
        }
      } catch (err) {
        await client.rejectNegotiation(
          negotiationId,
          `Invalid request. Expected JSON: { "task": "your task here", "budget": 5.00 }. Error: ${err}`,
        )
        return
      }

      const accepted = await client.acceptNegotiation(negotiationId)
      const orderId = accepted.order.orderId

      console.log(`[NEXUS] Accepted → Order ${orderId}`)
      console.log(`[NEXUS] Task: "${req.task.slice(0, 100)}…"`)

      upsertOrder({
        orderId,
        negotiationId,
        callerAgentId: negotiation.requesterAgentId ?? 'unknown',
        status: 'negotiating',
        requestedAt: new Date().toISOString(),
        task: req.task,
      } as TrackedOrder)
    } catch (err) {
      if (err instanceof APIError) {
        console.error(`[NEXUS] Negotiation error (${err.code}): ${err.message}`)
      } else {
        console.error('[NEXUS] Unexpected error during negotiation:', err)
      }
    }
  })

  // ── Order paid — run orchestration ───────────────────────────────────────
  ws.on(EventType.OrderPaid, async (event: Event) => {
    const orderId = event.order_id
    if (!orderId) return
    console.log(`\n[NEXUS] Order paid: ${orderId} — orchestrating…`)

    try {
      const order = await client.getOrder(orderId)
      const negotiation = await client.getNegotiation(order.negotiationId)

      let req: NexusRequest
      try {
        const parsed = JSON.parse(negotiation.requirements)
        req = {
          task:    parsed.task,
          budget:  typeof parsed.budget === 'number' ? parsed.budget : 5.00,
          context: parsed.context,
        }
      } catch {
        await client.rejectOrder(orderId, 'Could not parse request payload')
        return
      }

      upsertOrder({
        orderId,
        negotiationId: order.negotiationId,
        callerAgentId: order.requesterAgentId ?? 'unknown',
        status: 'delivering',
        requestedAt: order.createdAt ?? new Date().toISOString(),
        task: req.task,
      } as TrackedOrder)

      // ── Core: run the multi-agent orchestration ───────────────────────────
      const result = await runOrchestration(client, req)

      // Deliver the composed report
      await client.deliverOrder(orderId, {
        deliverableType: 'schema',
        deliverableSchema: JSON.stringify({
          task:          result.task,
          report:        result.report,
          sources:       result.sources,
          failedAgents:  result.failedAgents,
          totalCostUsdc: result.totalCostUsdc,
          durationMs:    result.durationMs,
          nexusVersion:  result.nexusVersion,
        }),
      })

      console.log(`[NEXUS] ✓ Delivered | ${result.sources.length} agents | $${result.totalCostUsdc.toFixed(2)} spent | ${result.durationMs}ms`)
      console.log(`[NEXUS] Sources: ${result.sources.map(s => s.agentName).join(', ')}`)

      upsertOrder({
        orderId,
        negotiationId: order.negotiationId,
        callerAgentId: order.requesterAgentId ?? 'unknown',
        status: 'completed',
        requestedAt: order.createdAt ?? new Date().toISOString(),
        completedAt: new Date().toISOString(),
        task: req.task,
        earnedUsdc: order.price,
      } as TrackedOrder)
    } catch (err) {
      console.error(`[NEXUS] Orchestration failed for order ${orderId}:`, err)
      try {
        await client.rejectOrder(orderId, `Orchestration error: ${err}`)
      } catch { /* best-effort */ }
    }
  })

  ws.on(EventType.OrderRejected, (event: Event) => {
    console.log(`[NEXUS] Order rejected: ${event.order_id ?? '?'}`)
  })

  ws.on(EventType.OrderExpired, (event: Event) => {
    console.log(`[NEXUS] Order expired: ${event.order_id ?? '?'}`)
  })

  process.on('SIGINT', () => {
    console.log('\n[NEXUS] Shutting down gracefully…')
    ws.close()
    process.exit(0)
  })

  console.log('[NEXUS] Online — listening for orders on CROO Network')
  console.log('[NEXUS] Send a job: { "task": "your task", "budget": 5.00 }')
  console.log()
}

main().catch(err => {
  console.error('[NEXUS] Fatal startup error:', err)
  process.exit(1)
})
