/**
 * DeFi Trader Agent — Requester #1
 *
 * Before executing a swap via a third-party execution agent, this agent
 * queries the Reputation Oracle to verify that agent is trustworthy.
 * A low score aborts the trade, protecting funds.
 *
 * Run: npm run requester:trader
 */
import 'dotenv/config'
import { callReputationOracle } from './base-requester'

async function main() {
  const targetAgentId = process.env.DEMO_TARGET_AGENT_ID ?? process.argv[2]
  if (!targetAgentId) {
    console.error('Usage: npm run requester:trader <target-agent-id>')
    console.error('   or: DEMO_TARGET_AGENT_ID=<id> npm run requester:trader')
    process.exit(1)
  }

  console.log('═══════════════════════════════════════════')
  console.log('  DeFi Trader Agent — Pre-Hire Due Diligence')
  console.log('═══════════════════════════════════════════')
  console.log(`  About to hire agent ${targetAgentId} to execute a USDC→ETH swap.`)
  console.log('  Checking reputation first…\n')

  const report = await callReputationOracle({
    agentName: 'DeFiTraderAgent',
    sdkKey: process.env.CROO_SDK_KEY_TRADER ?? process.env.CROO_SDK_KEY!,
    targetAgentId,
    context: 'About to hire this agent to execute a $5,000 USDC→ETH swap on Uniswap V3. Need assurance the agent will deliver reliably and not timeout.',
    oracleServiceId: process.env.CROO_SERVICE_ID!,
    apiUrl: process.env.CROO_API_URL,
    wsUrl: process.env.CROO_WS_URL,
  })

  console.log('\n── Decision ─────────────────────────────────')
  if (report.recommendation === 'HIRE') {
    console.log(`✅ PROCEEDING with hire — trust score ${report.trustScore}/100`)
    console.log('   Initiating swap via target agent…')
  } else if (report.recommendation === 'CAUTION') {
    console.log(`⚠️  PROCEEDING WITH CAUTION — trust score ${report.trustScore}/100`)
    console.log('   Reducing swap size to $500 as risk mitigation.')
  } else {
    console.log(`🚫 ABORTING trade — trust score ${report.trustScore}/100`)
    console.log('   Searching for alternative execution agent.')
  }
}

main().catch(err => {
  console.error('[TraderAgent] Fatal:', err)
  process.exit(1)
})
