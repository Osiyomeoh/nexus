/**
 * NEXUS Orchestrator — core intelligence layer.
 *
 * Flow:
 *  1. Claude Opus reads the buyer's task and the available agent menu
 *  2. Produces a structured execution plan (which agents to hire + what to ask them)
 *  3. We hire those agents in parallel via CAP, paying USDC each
 *  4. Claude Opus composes all results into a unified final report
 *  5. Report is delivered back to the buyer
 */
import OpenAI from 'openai'
import { AgentClient } from '@croo-network/sdk'
import { agentMenuForPrompt, getAgent, availableAgents } from './agent-registry'
import { hireAgentsInParallel } from './sub-agent-client'
import type { HireOutcome } from './sub-agent-client'

const grok = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1',
})

// ── Types ─────────────────────────────────────────────────────────────────────

export interface OrchestratorRequest {
  task: string           // buyer's natural-language task
  budget?: number        // optional max USDC budget
  context?: string       // optional additional context
}

export interface SubtaskPlan {
  agentId: string        // must match AGENT_REGISTRY id
  agentName: string
  requirements: string   // JSON string to send as requirements
  rationale: string      // why this agent was chosen
}

export interface ExecutionPlan {
  summary: string        // one-line plan summary
  subtasks: SubtaskPlan[]
  estimatedCostUsdc: number
}

export interface OrchestratorResult {
  task: string
  plan: ExecutionPlan
  report: string         // final composed report (markdown)
  sources: Array<{ agentName: string; orderId: string; costUsdc: string }>
  failedAgents: Array<{ agentName: string; error: string }>
  totalCostUsdc: number
  durationMs: number
  nexusVersion: string
}

// ── Step 1: Plan ──────────────────────────────────────────────────────────────

async function planExecution(req: OrchestratorRequest): Promise<ExecutionPlan> {
  const menu = agentMenuForPrompt()
  const budget = req.budget ?? 5.00

  const prompt = `You are NEXUS, a multi-agent orchestrator on the CROO decentralized agent marketplace.

A buyer has submitted the following task:
"${req.task}"
${req.context ? `\nAdditional context: ${req.context}` : ''}

Your budget is $${budget.toFixed(2)} USDC total across all sub-agents.

Available specialist agents you can hire (all paid via USDC on CROO):
${menu}

Instructions:
- Select 2–4 agents whose combined output will answer the buyer's task
- Each agent gets a requirements JSON string (see their inputSchema)
- Keep total estimated cost under $${budget.toFixed(2)}
- If no agent is perfectly matched, choose the closest ones and note in rationale
- Do NOT include agents whose serviceId is unknown or unavailable

Respond with ONLY a valid JSON object, no markdown:
{
  "summary": "one-line description of what you will do",
  "subtasks": [
    {
      "agentId": "<registry id>",
      "agentName": "<display name>",
      "requirements": "<JSON string to send as requirements>",
      "rationale": "<why this agent helps answer the task>"
    }
  ],
  "estimatedCostUsdc": <number>
}`

  const response = await grok.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = (response.choices[0].message.content ?? '').trim()
  return JSON.parse(text) as ExecutionPlan
}

// ── Step 2: Execute ───────────────────────────────────────────────────────────

async function executeplan(
  client: AgentClient,
  plan: ExecutionPlan,
): Promise<HireOutcome[]> {
  const jobs = plan.subtasks
    .map(subtask => {
      const agent = getAgent(subtask.agentId)
      if (!agent || !agent.serviceId) {
        console.warn(`[NEXUS] Skipping ${subtask.agentId} — no serviceId configured`)
        return null
      }
      return {
        agentId: subtask.agentId,
        agentName: subtask.agentName,
        serviceId: agent.serviceId,
        requirements: subtask.requirements,
        timeoutMs: 90_000,
      }
    })
    .filter(Boolean) as Array<{
      agentId: string
      agentName: string
      serviceId: string
      requirements: string
      timeoutMs: number
    }>

  if (jobs.length === 0) {
    console.warn('[NEXUS] No executable jobs — all agents missing serviceId. Running in demo mode.')
    return []
  }

  return hireAgentsInParallel(client, jobs)
}

// ── Step 3: Compose ───────────────────────────────────────────────────────────

async function composeReport(
  task: string,
  plan: ExecutionPlan,
  outcomes: HireOutcome[],
): Promise<string> {
  const successfulResults = outcomes
    .filter(o => o.ok)
    .map(o => {
      if (!o.ok) return ''
      return `### ${o.result.agentName} (Order: ${o.result.orderId})
${JSON.stringify(o.result.payload, null, 2)}`
    })
    .join('\n\n')

  const failedAgents = outcomes
    .filter(o => !o.ok)
    .map(o => (!o.ok ? `- ${o.error.agentName}: ${o.error.error}` : ''))
    .join('\n')

  // Demo mode: no real agent results available
  const isDemoMode = outcomes.length === 0

  const prompt = `You are NEXUS, a multi-agent AI orchestrator. You hired specialist agents on the CROO marketplace to answer a buyer's task and must now synthesize their outputs into a clear, actionable report.

BUYER TASK:
"${task}"

EXECUTION PLAN:
${plan.summary}
Agents hired: ${plan.subtasks.map(s => s.agentName).join(', ')}

${isDemoMode ? `NOTE: Running in DEMO MODE — agent serviceIds not configured yet. Generate a realistic example report showing what NEXUS would produce when live.` : `AGENT OUTPUTS:
${successfulResults || '(no successful deliveries)'}

${failedAgents ? `FAILED AGENTS (excluded from report):\n${failedAgents}` : ''}`}

Write a professional, structured report in Markdown. Include:
1. **Executive Summary** (3-4 sentences, direct answer to the task)
2. **Findings** (one section per agent, key data points)
3. **Risk Flags** (if any)
4. **Recommendation** (clear action for the buyer)
5. **Sources** (list which agents provided which data)

Be specific with numbers and data. Do not pad with generic disclaimers.`

  const response = await grok.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    max_tokens: 2048,
    messages: [{ role: 'user', content: prompt }],
  })

  return (response.choices[0].message.content ?? '').trim()
}

// ── Main export ───────────────────────────────────────────────────────────────

export async function runOrchestration(
  client: AgentClient,
  req: OrchestratorRequest,
): Promise<OrchestratorResult> {
  const start = Date.now()
  console.log(`[NEXUS] Starting orchestration: "${req.task.slice(0, 80)}…"`)

  // 1. Plan
  console.log('[NEXUS] Planning with Claude Opus…')
  const plan = await planExecution(req)
  console.log(`[NEXUS] Plan: ${plan.summary} | ${plan.subtasks.length} subtasks | ~$${plan.estimatedCostUsdc} USDC`)

  // 2. Execute (parallel agent hiring)
  console.log('[NEXUS] Hiring specialist agents in parallel…')
  const outcomes = await executeplan(client, plan)

  const successful = outcomes.filter(o => o.ok).map(o => o as Extract<typeof o, { ok: true }>)
  const failed = outcomes.filter(o => !o.ok).map(o => o as Extract<typeof o, { ok: false }>)

  console.log(`[NEXUS] Deliveries: ${successful.length} succeeded, ${failed.length} failed`)

  // 3. Compose
  console.log('[NEXUS] Composing final report with Claude Opus…')
  const report = await composeReport(req.task, plan, outcomes)

  const totalCostUsdc = successful.reduce((sum, o) => sum + parseFloat(o.result.costUsdc || '0'), 0)

  return {
    task: req.task,
    plan,
    report,
    sources: successful.map(o => ({
      agentName: o.result.agentName,
      orderId: o.result.orderId,
      costUsdc: o.result.costUsdc,
    })),
    failedAgents: failed.map(o => ({
      agentName: o.error.agentName,
      error: o.error.error,
    })),
    totalCostUsdc,
    durationMs: Date.now() - start,
    nexusVersion: '1.0.0',
  }
}
