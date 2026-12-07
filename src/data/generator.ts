import { addDays, dayOfWeek, diffDays } from '../utils/date'
import {
  CATEGORIES,
  CATEGORY_WEIGHTS,
  HISTORY_DAYS,
  HOUR_WEIGHTS,
  ORDER_STATUSES,
  PRODUCTS,
  QUANTITY_WEIGHTS,
  REGIONS,
  REGION_WEIGHTS,
  SALES_REPS,
  STATUS_TARGET_RATIO,
  TOTAL_ORDERS,
} from './constants'
import type { Category, Order, OrderStatus, Region } from './types'

type Rng = () => number

/** 可播種的亂數（mulberry32），回傳 [0, 1) */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pickWeighted(rng: Rng, weights: readonly number[]): number {
  let total = 0
  for (const w of weights) total += w
  let r = rng() * total
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i] ?? 0
    if (r < 0) return i
  }
  return weights.length - 1
}

function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    const tmp = arr[i] as T
    arr[i] = arr[j] as T
    arr[j] = tmp
  }
  return arr
}

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

/** 是否為該月最後 3 天 */
function isMonthEnd(date: string): boolean {
  return addDays(date, 2).slice(0, 7) !== date.slice(0, 7)
}

/** 狀態需與下單日期（距今天數）一致：3 天內無 Completed、7 天內無 Returned */
function pickStatus(rng: Rng, age: number): OrderStatus {
  const weights = ORDER_STATUSES.map((s) => {
    if (age <= 3 && s === 'Completed') return 0
    if (age <= 7 && s === 'Returned') return 0
    // 剛下單的訂單，付款中的比例較高
    if (age <= 3 && s === 'Paid') return STATUS_TARGET_RATIO[s] * 4
    return STATUS_TARGET_RATIO[s]
  })
  return ORDER_STATUSES[pickWeighted(rng, weights)] as OrderStatus
}

interface ComboKey {
  region: Region
  category: Category
}

/**
 * 產生模擬訂單（純函式）。同一組 seed + today 一定得到相同結果。
 * @param seed 亂數種子
 * @param today 執行當天，本地日期字串 "yyyy-MM-dd"
 */
export function generateOrders(seed: number, today: string): Order[] {
  const rng = mulberry32(seed)

  const startDate = addDays(today, -(HISTORY_DAYS - 1))
  const dates = Array.from({ length: HISTORY_DAYS }, (_, i) => addDays(startDate, i))

  // 日權重：緩慢成長趨勢，週末與月底略多
  const dayWeights = dates.map((d, i) => {
    let w = 1 + (0.6 * i) / (HISTORY_DAYS - 1)
    const dow = dayOfWeek(d)
    if (dow === 0 || dow === 6) w *= 1.3
    if (isMonthEnd(d)) w *= 1.3
    return w
  })

  // 先挑 3 組「完全沒有訂單」的 區域×類別
  const allCombos: ComboKey[] = REGIONS.flatMap((region) =>
    CATEGORIES.map((category) => ({ region, category })),
  )
  const shuffled = shuffle(rng, allCombos)
  const usable = shuffled.slice(3)
  const comboWeights = usable.map((c) => REGION_WEIGHTS[c.region] * CATEGORY_WEIGHTS[c.category])

  // 預先分配日期：今天 4 筆、3 個忙碌日各 11 筆（單日 ≥ 10），其餘依權重
  const assigned: string[] = []
  for (let i = 0; i < 4; i++) assigned.push(today)

  const busyIndexes = new Set<number>()
  while (busyIndexes.size < 3) busyIndexes.add(20 + Math.floor(rng() * (HISTORY_DAYS - 40)))
  for (const idx of busyIndexes) {
    for (let i = 0; i < 11; i++) assigned.push(dates[idx] as string)
  }
  while (assigned.length < TOTAL_ORDERS) {
    assigned.push(dates[pickWeighted(rng, dayWeights)] as string)
  }

  const drafts: Omit<Order, 'id'>[] = assigned.map((orderDate) => {
    const hour = pickWeighted(rng, HOUR_WEIGHTS)
    const minute = Math.floor(rng() * 60)
    const second = Math.floor(rng() * 60)
    const combo = usable[pickWeighted(rng, comboWeights)] as ComboKey
    const products = PRODUCTS[combo.category]
    const product =
      products[
        pickWeighted(
          rng,
          products.map((p) => p.weight),
        )
      ]!
    const unitPrice =
      Math.round((product.minPrice + rng() * (product.maxPrice - product.minPrice)) / 10) * 10
    const quantity = Math.min(pickWeighted(rng, QUANTITY_WEIGHTS) + 1, product.maxQuantity ?? 5)
    const status = pickStatus(rng, diffDays(today, orderDate))
    return {
      orderedAt: `${orderDate}T${pad2(hour)}:${pad2(minute)}:${pad2(second)}`,
      orderDate,
      region: combo.region,
      category: combo.category,
      product: product.name,
      salesRep: SALES_REPS[Math.floor(rng() * SALES_REPS.length)] as string,
      quantity,
      unitPrice,
      amount: quantity * unitPrice,
      status,
    }
  })

  const age = (o: Omit<Order, 'id'>) => diffDays(today, o.orderDate)

  // 邊界保證：取消、退貨至少各 3 筆（隨機抽樣通常已足夠，這裡是保險）
  ensureAtLeast(rng, drafts, 'Cancelled', 3, (o) => o.status === 'Paid' || o.status === 'Shipped')
  ensureAtLeast(rng, drafts, 'Returned', 3, (o) => o.status === 'Completed' && age(o) > 7)

  // 超大金額訂單 3 筆：金額約為平均的 15 倍，狀態為已完成
  const mean = drafts.reduce((sum, o) => sum + o.amount, 0) / drafts.length
  const completedOld = drafts.filter((o) => o.status === 'Completed' && age(o) > 7)
  const pool3c = completedOld.filter((o) => o.category === '3C 電子')
  const pool = pool3c.length >= 3 ? pool3c : completedOld
  for (const o of shuffle(rng, pool).slice(0, 3)) {
    o.quantity = 5
    o.unitPrice = Math.ceil((15 * mean) / 5 / 100) * 100
    o.amount = o.quantity * o.unitPrice
  }

  drafts.sort((a, b) => (a.orderedAt < b.orderedAt ? -1 : a.orderedAt > b.orderedAt ? 1 : 0))
  return drafts.map((o, i) => ({ id: `ORD-${String(i + 1).padStart(6, '0')}`, ...o }))
}

function ensureAtLeast(
  rng: Rng,
  drafts: Omit<Order, 'id'>[],
  status: OrderStatus,
  min: number,
  eligible: (o: Omit<Order, 'id'>) => boolean,
): void {
  const missing = min - drafts.filter((o) => o.status === status).length
  if (missing <= 0) return
  for (const o of shuffle(rng, drafts.filter(eligible)).slice(0, missing)) o.status = status
}
