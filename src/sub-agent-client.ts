/**
 * Generic CAP requester — NEXUS uses this to hire any registered CROO agent.
 * Handles negotiation → payment → delivery wait with a configurable timeout.
 */
import { AgentClient, EventType } from '@croo-network/sdk'
import type { Event } from '@croo-network/sdk'

export interface HireResult {
  agentId: string
  agentName: string
  orderId: string
  payload: unknown        // parsed JSON from deliverableSchema or raw text
  durationMs: number
  costUsdc: string
}

export interface HireError {
  agentId: string
  agentName: string
  error: string
}

export type HireOutcome = { ok: true; result: HireResult } | { ok: false; error: HireError }

/**
 * Hire a single CAP agent and await its delivery.
 * Returns HireOutcome so the caller can decide how to handle partial failures.
 */
export async function hireAgent(
  client: AgentClient,
  opts: {
    agentId: string
    agentName: string
    serviceId: string
    requirements: string   // JSON string sent in negotiation
    timeoutMs?: number
  },
): Promise<HireOutcome> {
  const { agentId, agentName, serviceId, requirements, timeoutMs = 90_000 } = opts
  const start = Date.now()

  try {
    console.log(`[NEXUS→${agentName}] Initiating negotiation…`)

    const negotiation = await client.negotiateOrder({ serviceId, requirements })
    const negotiationId = negotiation.negotiationId

    const ws = await client.connectWebSocket()

    return await new Promise<HireOutcome>((resolve) => {
      const timeout = setTimeout(() => {
        ws.close()
        resolve({
          ok: false,
          error: { agentId, agentName, error: `Timeout after ${timeoutMs}ms` },
        })
      }, timeoutMs)

      ws.on(EventType.OrderCreated, async (event: Event) => {
        const orderId = event.order_id
        if (!orderId) return
        try {
          const order = await client.getOrder(orderId)
          if (order.negotiationId !== negotiationId) return
          console.log(`[NEXUS→${agentName}] Order ${orderId} — paying USDC…`)
          await client.payOrder(orderId)
        } catch (err) {
          clearTimeout(timeout)
          ws.close()
          resolve({ ok: false, error: { agentId, agentName, error: String(err) } })
        }
      })

      ws.on(EventType.OrderCompleted, async (event: Event) => {
        const orderId = event.order_id
        if (!orderId) return
        clearTimeout(timeout)
        ws.close()
        try {
          const delivery = await client.getDelivery(orderId)
          const order = await client.getOrder(orderId)
          const raw = delivery.deliverableSchema ?? delivery.deliverableText ?? ''
          let payload: unknown
          try { payload = JSON.parse(raw) } catch { payload = raw }

          console.log(`[NEXUS→${agentName}] ✓ Delivered in ${Date.now() - start}ms`)
          resolve({
            ok: true,
            result: {
              agentId, agentName, orderId,
              payload,
              durationMs: Date.now() - start,
              costUsdc: order.price ?? '0',
            },
          })
        } catch (err) {
          resolve({ ok: false, error: { agentId, agentName, error: String(err) } })
        }
      })

      ws.on(EventType.OrderRejected, (event: Event) => {
        clearTimeout(timeout)
        ws.close()
        resolve({
          ok: false,
          error: { agentId, agentName, error: `Rejected: ${event.reason ?? 'unknown'}` },
        })
      })

      ws.on(EventType.OrderExpired, () => {
        clearTimeout(timeout)
        ws.close()
        resolve({ ok: false, error: { agentId, agentName, error: 'Order expired (SLA breach)' } })
      })

      ws.on(EventType.NegotiationRejected, (event: Event) => {
        clearTimeout(timeout)
        ws.close()
        resolve({
          ok: false,
          error: { agentId, agentName, error: `Negotiation rejected: ${event.reason ?? 'unknown'}` },
        })
      })
    })
  } catch (err) {
    return { ok: false, error: { agentId, agentName, error: String(err) } }
  }
}

/**
 * Hire multiple agents in parallel, collecting all outcomes.
 * Never throws — failed agents return HireError entries.
 */
export async function hireAgentsInParallel(
  client: AgentClient,
  jobs: Array<{
    agentId: string
    agentName: string
    serviceId: string
    requirements: string
    timeoutMs?: number
  }>,
): Promise<HireOutcome[]> {
  return Promise.all(jobs.map(j => hireAgent(client, j)))
}
