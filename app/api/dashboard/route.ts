import { NextResponse } from 'next/server'
import { getOrders, getTotals } from '@/src/store'

export const dynamic = 'force-dynamic'

export async function GET() {
  const orders = getOrders().slice(0, 50)
  const totals = getTotals()
  return NextResponse.json({ orders, totals })
}
