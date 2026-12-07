// 圖表用的彙總（只計有效訂單營收，R1）。純函式、不依賴 Vue。
import { CATEGORIES, REGIONS } from '../data/constants'
import type { Category, Order, Region } from '../data/types'
import { bucketKey, bucketKeys, type DateRange, type TrendGranularity } from './date'
import { isValidOrder } from './kpi'

export interface LabeledValue {
  label: string
  value: number
}

/** 區域營收（固定依 REGIONS 順序，無資料為 0） */
export function revenueByRegion(orders: readonly Order[]): LabeledValue[] {
  const sums = new Map<Region, number>(REGIONS.map((r) => [r, 0]))
  for (const o of orders) if (isValidOrder(o)) sums.set(o.region, (sums.get(o.region) ?? 0) + o.amount)
  return REGIONS.map((r) => ({ label: r, value: sums.get(r) ?? 0 }))
}

/** 類別營收（固定依 CATEGORIES 順序，無資料為 0） */
export function revenueByCategory(orders: readonly Order[]): LabeledValue[] {
  const sums = new Map<Category, number>(CATEGORIES.map((c) => [c, 0]))
  for (const o of orders) if (isValidOrder(o)) sums.set(o.category, (sums.get(o.category) ?? 0) + o.amount)
  return CATEGORIES.map((c) => ({ label: c, value: sums.get(c) ?? 0 }))
}

/** 趨勢：區間內每個分組（含無資料者補 0）的營收。label 為分組鍵 */
export function revenueTrend(
  orders: readonly Order[],
  range: DateRange,
  granularity: TrendGranularity,
): LabeledValue[] {
  const sums = new Map<string, number>(bucketKeys(range, granularity).map((k) => [k, 0]))
  for (const o of orders) {
    if (!isValidOrder(o)) continue
    const key = bucketKey(o.orderDate, granularity)
    if (sums.has(key)) sums.set(key, (sums.get(key) ?? 0) + o.amount)
  }
  return [...sums].map(([label, value]) => ({ label, value }))
}
