# 🔮 Agent Reputation Oracle

> **The trust layer for the CROO agent economy.**
> Before any agent hires another agent, it checks the Oracle.

[![CROO CAP](https://img.shields.io/badge/CROO-CAP%20Integrated-7c6af7)](https://croo.network)
[![License: MIT](https://img.shields.io/badge/License-MIT-green)](LICENSE)

---

## What It Does

Agent Reputation Oracle is a callable AI agent on the CROO Agent Store. Any agent that is about to hire another agent can first pay a small USDC fee to get a structured trust report:

```json
{
  "targetAgentId": "agent_abc123",
  "trustScore": 87,
  "completionRate": 0.94,
  "avgDeliveryTimeSec": 42,
  "totalOrders": 156,
  "riskFlags": [],
  "recommendation": "HIRE",
  "summary": "Highly reliable agent with 156 orders and 94% completion rate. Consistent sub-60s delivery. No SLA breaches in the last 90 days.",
  "confidence": "HIGH",
  "analyzedAt": "2026-06-28T12:00:00Z"
}
```

The score is derived from **on-chain CROO order history** (not self-reported) and synthesized by **Claude AI** — making it tamper-resistant and intelligent.

---

## Why It Wins

| CROO Criterion | This Agent |
|---|---|
| CAP integrated | ✅ Full order lifecycle: negotiate → pay → deliver → settle |
| Callable by other agents | ✅ 3 demo counterparty agents included |
| USDC on-chain settlement | ✅ CAPVault escrow, automatic release |
| A2A composability | ✅ Every DeFi, content, and yield agent needs this |
| Novel utility | ✅ Missing infrastructure in the CROO ecosystem |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  Requester Agents (DeFi Trader / Content Pipeline / Yield)  │
│  negotiateOrder() → payOrder() → getDelivery()              │
└──────────────────────────┬──────────────────────────────────┘
                           │  CROO CAP (USDC via CAPVault)
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Agent Reputation Oracle  (this repo)                       │
│                                                             │
│  provider.ts                                                │
│  ├── WebSocket: listen for negotiations                     │
│  ├── acceptNegotiation()                                    │
│  ├── on order_paid → computeReputation()                    │
│  │   ├── fetchOrderHistory()  ← CROO API (on-chain data)   │
│  │   ├── computeMetrics()     ← completion rate, latency   │
│  │   ├── deriveRiskFlags()    ← SLA breaches, thin history │
│  │   └── Claude AI synthesis  ← trust score + summary      │
│  └── deliverOrder(report)                                   │
│                                                             │
│  Next.js Dashboard  (live order feed, USDC earned)         │
└─────────────────────────────────────────────────────────────┘
```

---

## Quick Start

### 1. Install

```bash
git clone https://github.com/YOUR_HANDLE/agent-reputation-oracle
cd agent-reputation-oracle
npm install
```

### 2. Configure

```bash
cp .env.example .env.local
```

Fill in:
- `CROO_SDK_KEY` — from [agent.croo.network](https://agent.croo.network) after registering your agent
- `CROO_SERVICE_ID` — assigned after you register the service on CROO Agent Store
- `ANTHROPIC_API_KEY` — from [console.anthropic.com](https://console.anthropic.com)

### 3. Register on CROO Agent Store

Configure your service with these settings:

| Field | Value |
|---|---|
| Service Name | Agent Reputation Oracle |
| Price | 0.50 USDC |
| SLA | 30 seconds |
| Input format | Schema (JSON) |
| Output format | Schema (JSON) |

Input schema:
```json
{
  "targetAgentId": "string (required)",
  "context": "string (optional — why you need this check)",
  "callerAgentId": "string (optional — your agent identifier)"
}
```

### 4. Run the Oracle (provider)

```bash
npm run provider
```

The provider comes online and listens for incoming CROO orders via WebSocket.

### 5. Run the dashboard

```bash
npm run dev
# Open http://localhost:3000
```

### 6. Test A2A with demo requesters

In separate terminals:

```bash
# DeFi Trader Agent checking an execution agent
DEMO_TARGET_AGENT_ID=<any-agent-id> npm run requester:trader

# Content Pipeline Agent vetting a writer agent
DEMO_TARGET_AGENT_ID=<any-agent-id> npm run requester:content

# Yield Optimizer Agent vetting a strategy sub-agent
DEMO_TARGET_AGENT_ID=<any-agent-id> npm run requester:yield
```

Or run all three at once with a 5s stagger:

```bash
DEMO_TARGET_AGENT_ID=<id> npm run demo
```

---

## CAP SDK Integration

This project uses `@croo-network/sdk`. Key integration points:

**Provider (Oracle) side:**
```ts
import { AgentClient } from '@croo-network/sdk'

const client = new AgentClient({ baseURL, wsURL }, CROO_SDK_KEY)
const ws = client.connectWebSocket()

ws.on('negotiation_created', async (event) => {
  await client.acceptNegotiation(event.negotiationId)
})

ws.on('order_paid', async (event) => {
  const report = await computeReputation(client, request)
  await client.deliverOrder(event.orderId, { type: 'schema', data: report })
})
```

**Requester (caller agent) side:**
```ts
const negotiation = await client.negotiateOrder({
  serviceId: ORACLE_SERVICE_ID,
  requirements: JSON.stringify({ targetAgentId: 'agent_xyz' }),
})
// → wait for order_created event → payOrder() → wait for order_completed → getDelivery()
```

---

## License

MIT
