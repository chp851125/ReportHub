// KPI 計算（R1~R4）。純函式、不依賴 Vue。
import type { Order } from '../data/types'

/** R1 有效訂單：狀態不是 Cancelled 且不是 Returned */
export function isValidOrder(order: Order): boolean {
  return order.status !== 'Cancelled' && order.status !== 'Returned'
}

export interface KpiValues {
  /** 總營收（R2）；無任何訂單時為 null */
  revenue: number | null
  /** 訂單數（R2）；無任何訂單時為 null */
  orderCount: number | null
  /** 客單價（R2）；有效訂單數為 0 時為 null */
  averageOrderValue: number | null
  /** 退貨率（R3）；分母為 0 時為 null */
  returnRate: number | null
}

/** 計算一組訂單的 KPI。傳入空陣列時全部為 null（畫面顯示「-」） */
export function computeKpi(orders: readonly Order[]): KpiValues {
  if (orders.length === 0) {
    return { revenue: null, orderCount: null, averageOrderValue: null, returnRate: null }
  }
  let revenue = 0
  let validCount = 0
  let returned = 0
  let shippedBase = 0 // Shipped + Completed + Returned
  for (const o of orders) {
    if (isValidOrder(o)) {
      revenue += o.amount
      validCount += 1
    }
    if (o.status === 'Shipped' || o.status === 'Completed' || o.status === 'Returned') shippedBase += 1
    if (o.status === 'Returned') returned += 1
  }
  return {
    revenue,
    orderCount: validCount,
    averageOrderValue: validCount === 0 ? null : revenue / validCount,
    returnRate: shippedBase === 0 ? null : returned / shippedBase,
  }
}

export type KpiDelta =
  /** 本期無值：不顯示比較 */
  | { kind: 'none' }
  /** 前期為 0 或無值：顯示「無前期資料」 */
  | { kind: 'noPrevious' }
  /** 與前期持平（四捨五入到 0.1% 為 0） */
  | { kind: 'flat' }
  | { kind: 'change'; direction: 'up' | 'down'; percent: number }

/** R4：與前期比較。percent 為正數（相對變動幅度，如 12.3 代表 12.3%） */
export function compareWithPrevious(current: number | null, previous: number | null): KpiDelta {
  if (current === null) return { kind: 'none' }
  if (previous === null || previous === 0) return { kind: 'noPrevious' }
  const percent = Math.round(((current - previous) / previous) * 1000) / 10
  if (percent === 0) return { kind: 'flat' }
  return { kind: 'change', direction: percent > 0 ? 'up' : 'down', percent: Math.abs(percent) }
}
