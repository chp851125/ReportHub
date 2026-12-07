import { addDays, diffDays } from '../utils/date'
import {
  EXPENSE_TYPES,
  MARKETING_RATIO_MAX,
  MARKETING_RATIO_MIN,
  MONTHLY_OTHER,
  MONTHLY_PERSONNEL,
  MONTHLY_RENT,
  PAYMENT_FEE_RATE,
  PRODUCT_COST_RATIO,
  REGIONS,
  SHIPPING_FEE,
  HISTORY_DAYS,
  WAREHOUSE_FEE_PER_ORDER,
} from './constants'
import { mulberry32 } from './generator'
import type { Expense, Order, OrderCost } from './types'

/** 成本與費用使用不同於訂單的亂數流，避免影響既有訂單資料 */
const COST_SEED_SALT = 0x2f6e2b1
const EXPENSE_SEED_SALT = 0x51ed27

/** 取消／退貨以外的訂單才會真正出貨；這裡仍為每筆訂單產生成本，由彙總端依 R1 決定是否計入 */
export function generateOrderCosts(seed: number, orders: readonly Order[]): OrderCost[] {
  const rng = mulberry32((seed ^ COST_SEED_SALT) >>> 0)
  return orders.map((o) => {
    const ratio = (PRODUCT_COST_RATIO[o.product] ?? 0.6) * (0.95 + rng() * 0.1)
    const unitCost = Math.round(o.unitPrice * ratio)
    const ship = SHIPPING_FEE[o.category]
    return {
      orderId: o.id,
      productCost: unitCost * o.quantity,
      shippingCost: ship.base + ship.perUnit * o.quantity,
      paymentFee: Math.round(o.amount * PAYMENT_FEE_RATE),
    }
  })
}

function daysInMonth(month: string): number {
  const [y = 0, m = 1] = month.split('-').map(Number)
  return new Date(Date.UTC(y, m, 0)).getUTCDate()
}

function nextMonth(month: string): string {
  return addDays(`${month}-01`, daysInMonth(month)).slice(0, 7)
}

/**
 * 產生營運費用（月 × 區域 × 類型）。
 * - 人事、租金、其他：固定月額 × 該月落在資料期間的天數比例，微幅浮動。
 * - 倉儲物流：隨該區當月訂單數（含取消）變動。
 * - 行銷廣告：該區當月有效營收的 12%–20%（有效訂單定義同 R1：非 Cancelled、非 Returned）。
 */
export function generateExpenses(seed: number, today: string, orders: readonly Order[]): Expense[] {
  const rng = mulberry32((seed ^ EXPENSE_SEED_SALT) >>> 0)
  const startDate = addDays(today, -(HISTORY_DAYS - 1))

  const stats = new Map<string, { count: number; revenue: number }>()
  for (const o of orders) {
    const key = `${o.orderDate.slice(0, 7)}|${o.region}`
    const s = stats.get(key) ?? { count: 0, revenue: 0 }
    s.count += 1
    if (o.status !== 'Cancelled' && o.status !== 'Returned') s.revenue += o.amount
    stats.set(key, s)
  }

  const expenses: Expense[] = []
  for (let month = startDate.slice(0, 7); month <= today.slice(0, 7); month = nextMonth(month)) {
    const total = daysInMonth(month)
    const first = `${month}-01`
    const last = `${month}-${String(total).padStart(2, '0')}`
    const coveredFrom = first > startDate ? first : startDate
    const coveredTo = last < today ? last : today
    const fraction = (diffDays(coveredTo, coveredFrom) + 1) / total

    for (const region of REGIONS) {
      const s = stats.get(`${month}|${region}`) ?? { count: 0, revenue: 0 }
      const jitter = () => 0.97 + rng() * 0.06
      const amounts: Record<(typeof EXPENSE_TYPES)[number], number> = {
        行銷廣告:
          s.revenue * (MARKETING_RATIO_MIN + rng() * (MARKETING_RATIO_MAX - MARKETING_RATIO_MIN)) +
          400 * fraction,
        人事薪資: MONTHLY_PERSONNEL[region] * fraction * jitter(),
        場地租金: MONTHLY_RENT[region] * fraction,
        倉儲物流: s.count * WAREHOUSE_FEE_PER_ORDER + 300 * fraction,
        其他營運: MONTHLY_OTHER[region] * fraction * (0.8 + rng() * 0.4),
      }
      for (const type of EXPENSE_TYPES) {
        expenses.push({
          id: `EXP-${String(expenses.length + 1).padStart(4, '0')}`,
          month,
          region,
          type,
          amount: Math.round(amounts[type] / 10) * 10,
          coveredFrom,
          coveredTo,
        })
      }
    }
  }
  return expenses
}
