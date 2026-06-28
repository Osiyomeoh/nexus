import { readFileSync, writeFileSync, existsSync } from 'fs'
import { join } from 'path'
import type { TrackedOrder } from './types'

// Simple file-based store so the dashboard can read live state.
// In production this would be a database.
const STORE_PATH = join(process.cwd(), '.orders.json')

function load(): TrackedOrder[] {
  if (!existsSync(STORE_PATH)) return []
  try { return JSON.parse(readFileSync(STORE_PATH, 'utf8')) } catch { return [] }
}

function save(orders: TrackedOrder[]) {
  writeFileSync(STORE_PATH, JSON.stringify(orders, null, 2))
}

export function upsertOrder(order: TrackedOrder) {
  const orders = load()
  const idx = orders.findIndex(o => o.orderId === order.orderId)
  if (idx >= 0) orders[idx] = order
  else orders.unshift(order)
  save(orders)
}

export function getOrders(): TrackedOrder[] {
  return load()
}

export function getTotals() {
  const orders = load()
  const completed = orders.filter(o => o.status === 'completed')
  const totalEarned = completed.reduce((sum, o) => sum + parseFloat(o.earnedUsdc ?? '0'), 0)
  return {
    total: orders.length,
    completed: completed.length,
    pending: orders.filter(o => ['negotiating', 'paid', 'delivering'].includes(o.status)).length,
    totalEarnedUsdc: totalEarned.toFixed(4),
  }
}
