// 圖表用的彙總（只計有效訂單營收，R1）。純函式、不依賴 Vue。
import { CATEGORIES, PRODUCTS, REGIONS } from '../data/constants'
import type { Category, Order, Region } from '../data/types'
import {
  bucketKey,
  bucketKeys,
  mondayIndex,
  startOfMonth,
  type DateRange,
  type TrendGranularity,
} from './date'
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

/** 區域×類別營收（有效訂單）：每個類別一組序列，values 依 REGIONS 順序 */
export interface StackedRevenue {
  regions: readonly Region[]
  series: { category: Category; values: number[] }[]
}

export function revenueByRegionCategory(orders: readonly Order[]): StackedRevenue {
  const sums = new Map<string, number>()
  for (const o of orders) {
    if (!isValidOrder(o)) continue
    const key = `${o.category}|${o.region}`
    sums.set(key, (sums.get(key) ?? 0) + o.amount)
  }
  return {
    regions: REGIONS,
    series: CATEGORIES.map((category) => ({
      category,
      values: REGIONS.map((region) => sums.get(`${category}|${region}`) ?? 0),
    })),
  }
}

/** 熱力圖格子：[小時 0–23, 星期索引 0=週一…6=週日, 訂單數] */
export type HeatCell = [hour: number, weekday: number, count: number]

/** 星期×小時訂單數（有效訂單）；固定 7×24 格，無資料為 0。小時取自 orderedAt */
export function orderCountByWeekdayHour(orders: readonly Order[]): { cells: HeatCell[]; max: number } {
  const counts = Array.from({ length: 7 * 24 }, () => 0)
  for (const o of orders) {
    if (!isValidOrder(o)) continue
    const hour = Number(o.orderedAt.slice(11, 13))
    const idx = mondayIndex(o.orderDate) * 24 + hour
    counts[idx] = (counts[idx] ?? 0) + 1
  }
  const cells: HeatCell[] = counts.map((count, i) => [i % 24, Math.floor(i / 24), count])
  return { cells, max: counts.reduce((m, c) => Math.max(m, c), 0) }
}

export interface ScatterGroup {
  category: Category
  /** 與 points 同索引的訂單編號（tooltip 用） */
  ids: string[]
  /** [數量, 金額] */
  points: [number, number][]
}

/** 散佈圖資料（有效訂單），依類別分組；固定依 CATEGORIES 順序 */
export function scatterByCategory(orders: readonly Order[]): ScatterGroup[] {
  const groups = new Map<Category, ScatterGroup>(CATEGORIES.map((c) => [c, { category: c, ids: [], points: [] }]))
  for (const o of orders) {
    if (!isValidOrder(o)) continue
    const g = groups.get(o.category)
    if (!g) continue
    g.ids.push(o.id)
    g.points.push([o.quantity, o.amount])
  }
  return [...groups.values()]
}

/** R8 訂單狀態漏斗：下單＝全部；付款＝非 Cancelled；出貨＝Shipped+Completed+Returned；完成＝Completed */
export function statusFunnel(orders: readonly Order[]): LabeledValue[] {
  let paid = 0
  let shipped = 0
  let completed = 0
  for (const o of orders) {
    if (o.status !== 'Cancelled') paid += 1
    if (o.status === 'Shipped' || o.status === 'Completed' || o.status === 'Returned') shipped += 1
    if (o.status === 'Completed') completed += 1
  }
  return [
    { label: '下單', value: orders.length },
    { label: '付款', value: paid },
    { label: '出貨', value: shipped },
    { label: '完成', value: completed },
  ]
}

export interface MonthProgress {
  revenue: number
  target: number
  /** 達成率（0.5 = 50%，可超過 1） */
  rate: number
}

/** R5：全公司「當前日曆月」（月初～今天）累計有效營收 ÷ 月目標；呼叫端須傳入未篩選的全部訂單 */
export function monthProgress(orders: readonly Order[], today: string, target: number): MonthProgress {
  const from = startOfMonth(today)
  let revenue = 0
  for (const o of orders) {
    if (isValidOrder(o) && o.orderDate >= from && o.orderDate <= today) revenue += o.amount
  }
  return { revenue, target, rate: revenue / target }
}

export interface ProductRevenueNode {
  name: string
  value: number
  children: { name: string; value: number }[]
}

/** 類別→產品營收（有效訂單）；營收為 0 的產品／類別略過 */
export function revenueByCategoryProduct(orders: readonly Order[]): ProductRevenueNode[] {
  const sums = new Map<string, number>()
  for (const o of orders) {
    if (!isValidOrder(o)) continue
    const key = `${o.category}|${o.product}`
    sums.set(key, (sums.get(key) ?? 0) + o.amount)
  }
  const nodes: ProductRevenueNode[] = []
  for (const category of CATEGORIES) {
    const children = PRODUCTS[category]
      .map((p) => ({ name: p.name, value: sums.get(`${category}|${p.name}`) ?? 0 }))
      .filter((c) => c.value > 0)
    const value = children.reduce((s, c) => s + c.value, 0)
    if (value > 0) nodes.push({ name: category, value, children })
  }
  return nodes
}

export const RADAR_INDICATORS: readonly string[] = ['營收', '訂單數', '客單價', '完成率']

export interface RegionMetric {
  region: Region
  /** 原始值：有效訂單營收 */
  revenue: number
  /** 原始值：有效訂單數 */
  orderCount: number
  /** 原始值：營收 ÷ 有效訂單數（無有效訂單為 0） */
  averageOrderValue: number
  /** 原始值：Completed ÷ 非 Cancelled（分母為 0 為 0） */
  completionRate: number
  /** R9 標準化（0–100）：[營收, 訂單數, 客單價, 完成率]，每項以各區域最大值為 100，最大值為 0 時全為 0 */
  normalized: [number, number, number, number]
}

/** R9 區域指標與標準化 */
export function regionMetrics(orders: readonly Order[]): RegionMetric[] {
  const acc = new Map(REGIONS.map((r) => [r, { revenue: 0, orderCount: 0, completed: 0, nonCancelled: 0 }]))
  for (const o of orders) {
    const a = acc.get(o.region)
    if (!a) continue
    if (isValidOrder(o)) {
      a.revenue += o.amount
      a.orderCount += 1
    }
    if (o.status !== 'Cancelled') a.nonCancelled += 1
    if (o.status === 'Completed') a.completed += 1
  }
  const rows = REGIONS.map((region) => {
    const a = acc.get(region)
    const revenue = a?.revenue ?? 0
    const orderCount = a?.orderCount ?? 0
    const nonCancelled = a?.nonCancelled ?? 0
    return {
      region,
      revenue,
      orderCount,
      averageOrderValue: orderCount === 0 ? 0 : revenue / orderCount,
      completionRate: nonCancelled === 0 ? 0 : (a?.completed ?? 0) / nonCancelled,
    }
  })
  const maxOf = (pick: (r: (typeof rows)[number]) => number) => rows.reduce((m, r) => Math.max(m, pick(r)), 0)
  const maxes = [
    maxOf((r) => r.revenue),
    maxOf((r) => r.orderCount),
    maxOf((r) => r.averageOrderValue),
    maxOf((r) => r.completionRate),
  ]
  const norm = (value: number, max: number) => (max === 0 ? 0 : (value / max) * 100)
  return rows.map((r) => ({
    ...r,
    normalized: [
      norm(r.revenue, maxes[0] ?? 0),
      norm(r.orderCount, maxes[1] ?? 0),
      norm(r.averageOrderValue, maxes[2] ?? 0),
      norm(r.completionRate, maxes[3] ?? 0),
    ],
  }))
}
