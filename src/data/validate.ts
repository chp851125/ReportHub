import { addDays, diffDays, isValidDateString } from '../utils/date'
import {
  CATEGORIES,
  EXPENSE_TYPES,
  HISTORY_DAYS,
  ORDER_STATUSES,
  PRODUCTS,
  REGIONS,
  SALES_REPS,
  STATUS_LABELS,
  STATUS_TARGET_RATIO,
} from './constants'
import { generateOrders } from './generator'
import type { Expense, Order, OrderCost, ValidationResult } from './types'

/** 狀態占比與目標的容許誤差（百分點 / 100） */
const RATIO_TOLERANCE = 0.05

function result(name: string, passed: boolean, detail: string): ValidationResult {
  return { name, passed, detail }
}

function atLeast(name: string, actual: number, min: number): ValidationResult {
  return result(name, actual >= min, `共 ${actual} 筆（需 ≥ ${min}）`)
}

/**
 * 驗證訂單資料。
 * @param seed 提供時才能檢查「同種子相同、不同種子不同」；未提供則這兩項判定為未通過。
 */
export function validateOrders(
  orders: readonly Order[],
  today: string,
  seed?: number,
): ValidationResult[] {
  const results: ValidationResult[] = []
  const startDate = addDays(today, -(HISTORY_DAYS - 1))
  const age = (o: Order) => diffDays(today, o.orderDate)

  results.push(
    result(
      '總筆數範圍',
      orders.length >= 800 && orders.length <= 1000,
      `共 ${orders.length} 筆（需 800–1000）`,
    ),
  )

  const ids = new Set(orders.map((o) => o.id))
  const badIdFormat = orders.filter((o) => !/^ORD-\d{6}$/.test(o.id)).length
  results.push(
    result(
      'id 不重複且格式正確',
      ids.size === orders.length && badIdFormat === 0,
      `唯一 id ${ids.size} / ${orders.length}，格式錯誤 ${badIdFormat} 筆`,
    ),
  )

  const badAmount = orders.filter((o) => o.amount !== o.quantity * o.unitPrice).length
  results.push(result('amount = quantity × unitPrice', badAmount === 0, `不一致 ${badAmount} 筆`))

  const badFields = orders.filter(
    (o) =>
      !REGIONS.includes(o.region) ||
      !CATEGORIES.includes(o.category) ||
      !PRODUCTS[o.category]?.some((p) => p.name === o.product) ||
      !SALES_REPS.includes(o.salesRep) ||
      !ORDER_STATUSES.includes(o.status) ||
      !Number.isInteger(o.quantity) ||
      o.quantity < 1 ||
      o.quantity > 5,
  ).length
  results.push(
    result(
      '欄位值合法（區域/類別/產品/業務員/狀態/數量）',
      badFields === 0,
      `不合法 ${badFields} 筆`,
    ),
  )

  const outOfRange = orders.filter(
    (o) => !isValidDateString(o.orderDate) || o.orderDate < startDate || o.orderDate > today,
  ).length
  results.push(
    result(
      '日期都在區間內',
      outOfRange === 0,
      `區間 ${startDate} ~ ${today}，超出 ${outOfRange} 筆`,
    ),
  )

  const mismatch = orders.filter(
    (o) =>
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(o.orderedAt) ||
      o.orderedAt.slice(0, 10) !== o.orderDate,
  ).length
  results.push(result('orderDate 與 orderedAt 一致', mismatch === 0, `不一致 ${mismatch} 筆`))

  const badCompleted = orders.filter((o) => o.status === 'Completed' && age(o) <= 3).length
  results.push(result('3 天內不會有 Completed', badCompleted === 0, `違規 ${badCompleted} 筆`))

  const badReturned = orders.filter((o) => o.status === 'Returned' && age(o) <= 7).length
  results.push(result('7 天內不會有 Returned', badReturned === 0, `違規 ${badReturned} 筆`))

  const ratioParts = ORDER_STATUSES.map((s) => {
    const ratio = orders.filter((o) => o.status === s).length / (orders.length || 1)
    return { s, ratio, ok: Math.abs(ratio - STATUS_TARGET_RATIO[s]) <= RATIO_TOLERANCE }
  })
  results.push(
    result(
      `狀態占比接近目標（±${Math.round(RATIO_TOLERANCE * 100)}%）`,
      ratioParts.every((p) => p.ok),
      ratioParts
        .map(
          (p) =>
            `${STATUS_LABELS[p.s]} ${(p.ratio * 100).toFixed(1)}%（目標 ${Math.round(STATUS_TARGET_RATIO[p.s] * 100)}%）`,
        )
        .join('、'),
    ),
  )

  results.push(atLeast('邊界：取消訂單', orders.filter((o) => o.status === 'Cancelled').length, 3))
  results.push(atLeast('邊界：退貨訂單', orders.filter((o) => o.status === 'Returned').length, 3))

  const mean = orders.reduce((sum, o) => sum + o.amount, 0) / (orders.length || 1)
  const huge = orders.filter((o) => o.amount >= mean * 10).length
  results.push(
    result(
      '邊界：超大金額訂單（≥ 平均 10 倍）',
      huge >= 3,
      `平均 ${Math.round(mean)}，符合者 ${huge} 筆（需 ≥ 3）`,
    ),
  )

  results.push(atLeast('邊界：今天的訂單', orders.filter((o) => o.orderDate === today).length, 3))

  const present = new Set(orders.map((o) => `${o.region}|${o.category}`))
  const emptyCombos = REGIONS.length * CATEGORIES.length - present.size
  results.push(atLeast('邊界：完全沒有訂單的 區域×類別 組合', emptyCombos, 3))

  const perDay = new Map<string, number>()
  for (const o of orders) perDay.set(o.orderDate, (perDay.get(o.orderDate) ?? 0) + 1)
  const busyDays = [...perDay.values()].filter((n) => n >= 10).length
  results.push(atLeast('邊界：單日訂單數 ≥ 10 的日期（天數）', busyDays, 3))

  if (seed === undefined) {
    results.push(result('同一種子兩次產生結果相同', false, '未提供 seed，無法檢查'))
    results.push(result('不同種子結果不同', false, '未提供 seed，無法檢查'))
  } else {
    const a = JSON.stringify(generateOrders(seed, today))
    const b = JSON.stringify(generateOrders(seed, today))
    results.push(
      result('同一種子兩次產生結果相同', a === b && a === JSON.stringify(orders), `seed = ${seed}`),
    )
    const c = JSON.stringify(generateOrders(seed + 1, today))
    results.push(result('不同種子結果不同', c !== a, `seed ${seed} vs ${seed + 1}`))
  }

  return results
}

/** 驗證訂單成本與營運費用（與訂單串接是否完整、數值是否合理） */
export function validateFinance(
  orders: readonly Order[],
  costs: readonly OrderCost[],
  expenses: readonly Expense[],
  today: string,
): ValidationResult[] {
  const results: ValidationResult[] = []
  const orderIds = new Set(orders.map((o) => o.id))
  const costIds = new Set(costs.map((c) => c.orderId))

  results.push(
    result(
      '成本與訂單一對一',
      costs.length === orders.length && costIds.size === costs.length && costs.every((c) => orderIds.has(c.orderId)),
      `訂單 ${orders.length} 筆、成本 ${costs.length} 筆`,
    ),
  )

  const byId = new Map(orders.map((o) => [o.id, o]))
  const lossMaking = costs.filter((c) => {
    const o = byId.get(c.orderId)
    return o ? c.productCost + c.shippingCost + c.paymentFee > o.amount : false
  }).length
  results.push(
    result('成本皆為非負整數', costs.every((c) => [c.productCost, c.shippingCost, c.paymentFee].every((v) => Number.isInteger(v) && v >= 0)), `共 ${costs.length} 筆`),
  )
  results.push(result('虧損訂單占比 < 10%', lossMaking / Math.max(orders.length, 1) < 0.1, `虧損 ${lossMaking} 筆`))

  const startDate = addDays(today, -(HISTORY_DAYS - 1))
  const months = new Set(expenses.map((e) => e.month))
  results.push(
    result(
      '費用涵蓋每個月、每區、每類型',
      expenses.length === months.size * REGIONS.length * EXPENSE_TYPES.length,
      `${months.size} 個月 × ${REGIONS.length} 區 × ${EXPENSE_TYPES.length} 類型 = ${expenses.length} 筆`,
    ),
  )
  results.push(
    result(
      '費用期間落在資料涵蓋範圍內',
      expenses.every((e) => e.coveredFrom >= startDate && e.coveredTo <= today && e.coveredFrom <= e.coveredTo),
      `${startDate} ～ ${today}`,
    ),
  )
  results.push(result('費用金額皆為非負整數', expenses.every((e) => Number.isInteger(e.amount) && e.amount >= 0), `共 ${expenses.length} 筆`))
  return results
}
