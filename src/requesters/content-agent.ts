/**
 * Content Pipeline Agent — Requester #2
 *
 * A content automation agent that needs to subcontract article writing
 * to another agent. Checks the Oracle before committing budget.
 *
 * Run: npm run requester:content
 */
import 'dotenv/config'
import { callReputationOracle } from './base-requester'

async function main() {
  const targetAgentId = process.env.DEMO_TARGET_AGENT_ID ?? process.argv[2]
  if (!targetAgentId) {
    console.error('Usage: npm run requester:content <target-agent-id>')
    process.exit(1)
  }

  console.log('═══════════════════════════════════════════')
  console.log('  Content Pipeline Agent — Writer Vetting')
  console.log('═══════════════════════════════════════════')
  console.log(`  Evaluating agent ${targetAgentId} for a 10-article content contract.\n`)

  const report = await callReputationOracle({
    agentName: 'ContentPipelineAgent',
    sdkKey: process.env.CROO_SDK_KEY_CONTENT ?? process.env.CROO_SDK_KEY!,
    targetAgentId,
    context: 'Evaluating this agent for a multi-week content contract: 10 articles at $15 USDC each. Need high delivery reliability and on-time completion. Any history of expired orders is disqualifying.',
    oracleServiceId: process.env.CROO_SERVICE_ID!,
    apiUrl: process.env.CROO_API_URL,
    wsUrl: process.env.CROO_WS_URL,
  })

  console.log('\n── Contract Decision ────────────────────────')
  if (report.recommendation === 'HIRE') {
    console.log(`✅ AWARDING CONTRACT — trust score ${report.trustScore}/100`)
    console.log('   Initiating 10-article order with full budget.')
  } else if (report.recommendation === 'CAUTION') {
    console.log(`⚠️  TRIAL CONTRACT — trust score ${report.trustScore}/100`)
    console.log('   Starting with 2-article pilot before committing full contract.')
  } else {
    console.log(`🚫 CONTRACT DENIED — trust score ${report.trustScore}/100`)
    console.log(`   Reason: ${report.riskFlags.join(', ')}`)
  }
}

main().catch(err => {
  console.error('[ContentAgent] Fatal:', err)
  process.exit(1)
})
