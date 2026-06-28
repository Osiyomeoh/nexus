/**
 * Shared requester logic — reused by all three demo counterparty agents.
 * Each agent has its own CROO SDK key and calls the Oracle before hiring.
 */
import { AgentClient, EventType } from '@croo-network/sdk'
import type { Event } from '@croo-network/sdk'
import type { ReputationReport } from '../types'

export interface RequesterConfig {
  agentName: string
  sdkKey: string
  targetAgentId: string
  context: string
  oracleServiceId: string
  apiUrl?: string
  wsUrl?: string
}

export async function callReputationOracle(cfg: RequesterConfig): Promise<ReputationReport> {
  const client = new AgentClient(
    {
      baseURL: cfg.apiUrl ?? 'https://api.croo.network',
      wsURL: cfg.wsUrl ?? 'wss://api.croo.network/ws',
    },
    cfg.sdkKey,
  )

  console.log(`[${cfg.agentName}] Requesting reputation check for: ${cfg.targetAgentId}`)

  // Step 1: Initiate negotiation with the Oracle
  const negotiation = await client.negotiateOrder({
    serviceId: cfg.oracleServiceId,
    requirements: JSON.stringify({
      targetAgentId: cfg.targetAgentId,
      context: cfg.context,
      callerAgentId: cfg.agentName,
    }),
  })

  const negotiationId = negotiation.negotiationId
  console.log(`[${cfg.agentName}] Negotiation created: ${negotiationId} — waiting for acceptance…`)

  // Step 2: Open WS and react to events
  const ws = await client.connectWebSocket()

  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      ws.close()
      reject(new Error(`[${cfg.agentName}] Timeout waiting for order completion`))
    }, 120_000)

    // Oracle accepted → order is created → pay it
    ws.on(EventType.OrderCreated, async (event: Event) => {
      const orderId = event.order_id
      if (!orderId) return

      // Verify this order belongs to our negotiation
      try {
        const order = await client.getOrder(orderId)
        if (order.negotiationId !== negotiationId) return
      } catch {
        return
      }

      console.log(`[${cfg.agentName}] Order created: ${orderId} — paying…`)
      try {
        await client.payOrder(orderId)
        console.log(`[${cfg.agentName}] USDC locked in escrow — awaiting delivery…`)
      } catch (err) {
        clearTimeout(timeout)
        ws.close()
        reject(err)
      }
    })

    ws.on(EventType.OrderCompleted, async (event: Event) => {
      const orderId = event.order_id
      if (!orderId) return
      clearTimeout(timeout)
      ws.close()

      try {
        const delivery = await client.getDelivery(orderId)
        // Delivery comes back as deliverableSchema (JSON string) for schema type
        const raw = delivery.deliverableSchema || delivery.deliverableText
        if (!raw) throw new Error('Empty delivery payload')
        const report: ReputationReport = JSON.parse(raw)

        console.log(`[${cfg.agentName}] Report received:`)
        console.log(`  Trust Score : ${report.trustScore}/100`)
        console.log(`  Verdict     : ${report.recommendation}`)
        console.log(`  Summary     : ${report.summary}`)
        resolve(report)
      } catch (err) {
        reject(err)
      }
    })

    ws.on(EventType.OrderRejected, (event: Event) => {
      clearTimeout(timeout)
      ws.close()
      reject(new Error(`[${cfg.agentName}] Order rejected: ${event.reason ?? 'unknown'}`))
    })

    ws.on(EventType.OrderExpired, () => {
      clearTimeout(timeout)
      ws.close()
      reject(new Error(`[${cfg.agentName}] Order expired — SLA exceeded`))
    })
  })
}
