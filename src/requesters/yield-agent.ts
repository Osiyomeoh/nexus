/**
 * Yield Optimizer Agent — Requester #3
 *
 * Before delegating yield strategy execution to a sub-agent,
 * this agent verifies the sub-agent's reliability track record.
 *
 * Run: npm run requester:yield
 */
import 'dotenv/config'
import { callReputationOracle } from './base-requester'

async function main() {
  const targetAgentId = process.env.DEMO_TARGET_AGENT_ID ?? process.argv[2]
  if (!targetAgentId) {
    console.error('Usage: npm run requester:yield <target-agent-id>')
    process.exit(1)
  }

  console.log('═══════════════════════════════════════════')
  console.log('  Yield Optimizer Agent — Sub-Agent Vetting')
  console.log('═══════════════════════════════════════════')
  console.log(`  Verifying agent ${targetAgentId} before delegating yield rebalancing.\n`)

  const report = await callReputationOracle({
    agentName: 'YieldOptimizerAgent',
    sdkKey: process.env.CROO_SDK_KEY_YIELD ?? process.env.CROO_SDK_KEY!,
    targetAgentId,
    context: 'Considering delegating an automated yield rebalancing job to this agent. It will have permission to move up to $10,000 USDC across Aave, Compound, and Morpho. Slow delivery or SLA breaches in this context are financially damaging — need HIGH confidence rating.',
    oracleServiceId: process.env.CROO_SERVICE_ID!,
    apiUrl: process.env.CROO_API_URL,
    wsUrl: process.env.CROO_WS_URL,
  })

  console.log('\n── Delegation Decision ──────────────────────')
  const needsHighConfidence = report.confidence !== 'HIGH'
  if (report.recommendation === 'HIRE' && !needsHighConfidence) {
    console.log(`✅ DELEGATING — trust score ${report.trustScore}/100 (${report.confidence} confidence)`)
    console.log('   Full $10,000 rebalancing job authorized.')
  } else if (report.recommendation === 'HIRE' && needsHighConfidence) {
    console.log(`⚠️  LIMITED DELEGATION — score ${report.trustScore}/100 but only ${report.confidence} confidence`)
    console.log('   Capping at $1,000 until more order history accumulates.')
  } else {
    console.log(`🚫 NOT DELEGATING — trust score ${report.trustScore}/100`)
    console.log('   Risk too high for autonomous fund management.')
  }
}

main().catch(err => {
  console.error('[YieldAgent] Fatal:', err)
  process.exit(1)
})
