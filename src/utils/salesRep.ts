// 業務績效彙總（R20）。純函式、不依賴 Vue。
import type { Order, OrderCost } from '../data/types'
import { computeProfit, joinCosts } from './finance'
import { computeKpi } from './kpi'

export interface SalesRepRow {
  salesRep: string
  /** 有效訂單數（R2） */
  orders: number
  /** 營收（R2，只計有效訂單） */
  revenue: number
  /** 客單價；沒有有效訂單為 null */
  averageOrderValue: number | null
  /** 退貨率（R3）；分母為 0 為 null */
  returnRate: number | null
  /** 毛利（R13，只計有效訂單）；沒有可串接成本的訂單為 null */
  grossProfit: number | null
  /** 毛利率；營收為 0 為 null */
  margin: number | null
}

/** 依業務員彙總；只列有訂單的業務員，預設依營收由高到低（同值依姓名） */
export function salesRepSummary(orders: readonly Order[], costs: ReadonlyMap<string, OrderCost>): SalesRepRow[] {
  const groups = new Map<string, Order[]>()
  for (const o of orders) {
    const list = groups.get(o.salesRep)
    if (list) list.push(o)
    else groups.set(o.salesRep, [o])
  }
  const rows: SalesRepRow[] = []
  for (const [salesRep, list] of groups) {
    const kpi = computeKpi(list)
    const profit = computeProfit(joinCosts(list, costs))
    rows.push({
      salesRep,
      orders: kpi.orderCount ?? 0,
      revenue: kpi.revenue ?? 0,
      averageOrderValue: kpi.averageOrderValue,
      returnRate: kpi.returnRate,
      grossProfit: profit.grossProfit,
      margin: profit.grossMargin,
    })
  }
  return rows.sort((a, b) => b.revenue - a.revenue || a.salesRep.localeCompare(b.salesRep, 'zh-Hant'))
}
