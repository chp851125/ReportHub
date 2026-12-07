// 成本、毛利、營運費用與淨利的彙總。純函式、不依賴 Vue。
// 口徑：營收只計有效訂單（R1）；成本以 orderId 串接訂單；營運費用以月份＋區域串接。
import { CATEGORIES, EXPENSE_TYPES, REGIONS } from '../data/constants'
import type { Category, Expense, ExpenseType, Order, OrderCost, Region } from '../data/types'
import { diffDays, bucketKey, bucketKeys, type DateRange, type TrendGranularity } from './date'
import { isValidOrder } from './kpi'
import type { LabeledValue } from './aggregate'

export interface CostedOrder {
  order: Order
  productCost: number
  shippingCost: number
  paymentFee: number
  totalCost: number
  grossProfit: number
}

/** 有效訂單串接成本（找不到成本的訂單略過） */
export function joinCosts(orders: readonly Order[], costs: ReadonlyMap<string, OrderCost>): CostedOrder[] {
  const rows: CostedOrder[] = []
  for (const order of orders) {
    if (!isValidOrder(order)) continue
    const c = costs.get(order.id)
    if (!c) continue
    const totalCost = c.productCost + c.shippingCost + c.paymentFee
    rows.push({
      order,
      productCost: c.productCost,
      shippingCost: c.shippingCost,
      paymentFee: c.paymentFee,
      totalCost,
      grossProfit: order.amount - totalCost,
    })
  }
  return rows
}

function safeRatio(numerator: number, denominator: number): number | null {
  return denominator === 0 ? null : numerator / denominator
}

export interface ProfitValues {
  revenue: number | null
  totalCost: number | null
  grossProfit: number | null
  /** 毛利率 = 毛利 ÷ 營收；營收為 0 時為 null */
  grossMargin: number | null
}

/** 毛利 KPI。沒有任何有效訂單時全為 null（畫面顯示「-」） */
export function computeProfit(rows: readonly CostedOrder[]): ProfitValues {
  if (rows.length === 0) return { revenue: null, totalCost: null, grossProfit: null, grossMargin: null }
  let revenue = 0
  let totalCost = 0
  for (const r of rows) {
    revenue += r.order.amount
    totalCost += r.totalCost
  }
  return {
    revenue,
    totalCost,
    grossProfit: revenue - totalCost,
    grossMargin: safeRatio(revenue - totalCost, revenue),
  }
}

export interface ProfitPoint {
  label: string
  revenue: number
  grossProfit: number
  /** 毛利率；該分組沒有營收為 null */
  margin: number | null
}

/** 毛利趨勢：區間內每個分組（無資料補 0） */
export function profitTrend(
  rows: readonly CostedOrder[],
  range: DateRange,
  granularity: TrendGranularity,
): ProfitPoint[] {
  const sums = new Map<string, { revenue: number; profit: number }>(
    bucketKeys(range, granularity).map((k) => [k, { revenue: 0, profit: 0 }]),
  )
  for (const r of rows) {
    const s = sums.get(bucketKey(r.order.orderDate, granularity))
    if (!s) continue
    s.revenue += r.order.amount
    s.profit += r.grossProfit
  }
  return [...sums].map(([label, s]) => ({
    label,
    revenue: s.revenue,
    grossProfit: s.profit,
    margin: safeRatio(s.profit, s.revenue),
  }))
}

/** 成本結構：商品成本／運費／金流手續費 */
export function costStructure(rows: readonly CostedOrder[]): LabeledValue[] {
  let product = 0
  let shipping = 0
  let fee = 0
  for (const r of rows) {
    product += r.productCost
    shipping += r.shippingCost
    fee += r.paymentFee
  }
  return [
    { label: '商品成本', value: product },
    { label: '運費', value: shipping },
    { label: '金流手續費', value: fee },
  ]
}

export interface MarginPoint {
  label: string
  revenue: number
  grossProfit: number
  margin: number | null
}

/** 類別毛利率（固定依 CATEGORIES 順序） */
export function marginByCategory(rows: readonly CostedOrder[]): MarginPoint[] {
  const sums = new Map<Category, { revenue: number; profit: number }>(
    CATEGORIES.map((c) => [c, { revenue: 0, profit: 0 }]),
  )
  for (const r of rows) {
    const s = sums.get(r.order.category)
    if (!s) continue
    s.revenue += r.order.amount
    s.profit += r.grossProfit
  }
  return CATEGORIES.map((c) => {
    const s = sums.get(c) ?? { revenue: 0, profit: 0 }
    return { label: c, revenue: s.revenue, grossProfit: s.profit, margin: safeRatio(s.profit, s.revenue) }
  })
}

/** 區域×類別毛利率：[x = 區域索引, y = 類別索引, 毛利率或 null]，沒有營收的格子為 null */
export type MarginCell = [number, number, number | null]

export function marginByRegionCategory(rows: readonly CostedOrder[]): MarginCell[] {
  const sums = new Map<string, { revenue: number; profit: number }>()
  for (const r of rows) {
    const key = `${r.order.region}|${r.order.category}`
    const s = sums.get(key) ?? { revenue: 0, profit: 0 }
    s.revenue += r.order.amount
    s.profit += r.grossProfit
    sums.set(key, s)
  }
  const cells: MarginCell[] = []
  CATEGORIES.forEach((category, y) => {
    REGIONS.forEach((region, x) => {
      const s = sums.get(`${region}|${category}`)
      cells.push([x, y, s ? safeRatio(s.profit, s.revenue) : null])
    })
  })
  return cells
}

export interface ProductProfit {
  product: string
  category: Category
  quantity: number
  revenue: number
  grossProfit: number
  margin: number | null
}

/** 產品獲利：毛利由高到低（同值以產品名稱排序） */
export function productProfit(rows: readonly CostedOrder[]): ProductProfit[] {
  const map = new Map<string, ProductProfit>()
  for (const r of rows) {
    const p = map.get(r.order.product) ?? {
      product: r.order.product,
      category: r.order.category,
      quantity: 0,
      revenue: 0,
      grossProfit: 0,
      margin: null,
    }
    p.quantity += r.order.quantity
    p.revenue += r.order.amount
    p.grossProfit += r.grossProfit
    map.set(r.order.product, p)
  }
  return [...map.values()]
    .map((p) => ({ ...p, margin: safeRatio(p.grossProfit, p.revenue) }))
    .sort((a, b) => b.grossProfit - a.grossProfit || a.product.localeCompare(b.product, 'zh-Hant'))
}

// ───────── 營運費用 ─────────

export interface ExpenseSlice {
  month: string
  region: Region
  type: ExpenseType
  amount: number
}

/** 兩段日期（含頭含尾）重疊的天數 */
export function overlapDays(range: DateRange, from: string, to: string): number {
  const start = range.from > from ? range.from : from
  const end = range.to < to ? range.to : to
  return start > end ? 0 : diffDays(end, start) + 1
}

export interface ExpenseDetail {
  expense: Expense
  /** 與篩選區間重疊的天數 */
  overlap: number
  /** 依篩選計入金額 = 金額 × 重疊天數 ÷ 涵蓋天數 */
  counted: number
}

/**
 * 依篩選期間按天數比例取費用：費用金額代表 coveredFrom～coveredTo，
 * 只取與篩選區間重疊的部分，才不會拿整月費用去對照幾天的營收。
 * 沒有重疊的費用不列入。
 */
export function expenseDetails(
  expenses: readonly Expense[],
  range: DateRange,
  regions: readonly Region[],
): ExpenseDetail[] {
  const details: ExpenseDetail[] = []
  for (const e of expenses) {
    if (regions.length > 0 && !regions.includes(e.region)) continue
    const overlap = overlapDays(range, e.coveredFrom, e.coveredTo)
    if (overlap === 0) continue
    const covered = diffDays(e.coveredTo, e.coveredFrom) + 1
    details.push({ expense: e, overlap, counted: (e.amount * overlap) / covered })
  }
  return details
}

export function prorateExpenses(
  expenses: readonly Expense[],
  range: DateRange,
  regions: readonly Region[],
): ExpenseSlice[] {
  return expenseDetails(expenses, range, regions).map(({ expense: e, counted }) => ({
    month: e.month,
    region: e.region,
    type: e.type,
    amount: counted,
  }))
}

export interface PnlValues {
  expense: number | null
  netProfit: number | null
  /** 淨利率 = 淨利 ÷ 營收 */
  netMargin: number | null
  /** 行銷投資報酬 ROAS = 營收 ÷ 行銷廣告費；沒有行銷費用為 null */
  roas: number | null
}

/** 損益 KPI；沒有任何有效訂單時全為 null */
export function computePnl(rows: readonly CostedOrder[], expenses: readonly ExpenseSlice[]): PnlValues {
  if (rows.length === 0) return { expense: null, netProfit: null, netMargin: null, roas: null }
  const profit = computeProfit(rows)
  let expense = 0
  let marketing = 0
  for (const e of expenses) {
    expense += e.amount
    if (e.type === '行銷廣告') marketing += e.amount
  }
  const netProfit = (profit.grossProfit ?? 0) - expense
  return {
    expense,
    netProfit,
    netMargin: safeRatio(netProfit, profit.revenue ?? 0),
    roas: safeRatio(profit.revenue ?? 0, marketing),
  }
}

export interface MonthlyPnl {
  month: string
  revenue: number
  grossProfit: number
  expense: number
  netProfit: number
}

/** 月度損益：區間涵蓋的每個月（無資料補 0） */
export function monthlyPnl(
  rows: readonly CostedOrder[],
  expenses: readonly ExpenseSlice[],
  range: DateRange,
): MonthlyPnl[] {
  const map = new Map<string, MonthlyPnl>(
    bucketKeys(range, 'month').map((m) => [m, { month: m, revenue: 0, grossProfit: 0, expense: 0, netProfit: 0 }]),
  )
  for (const r of rows) {
    const m = map.get(r.order.orderDate.slice(0, 7))
    if (!m) continue
    m.revenue += r.order.amount
    m.grossProfit += r.grossProfit
  }
  for (const e of expenses) {
    const m = map.get(e.month)
    if (m) m.expense += e.amount
  }
  return [...map.values()].map((m) => ({ ...m, netProfit: m.grossProfit - m.expense }))
}

export interface MonthlyExpenses {
  months: string[]
  series: { type: ExpenseType; values: number[] }[]
}

/** 月度費用（依類型堆疊） */
export function expensesByMonthType(expenses: readonly ExpenseSlice[], range: DateRange): MonthlyExpenses {
  const months = bucketKeys(range, 'month')
  const index = new Map(months.map((m, i) => [m, i]))
  const series = EXPENSE_TYPES.map((type) => ({ type, values: months.map(() => 0) }))
  for (const e of expenses) {
    const i = index.get(e.month)
    const s = series.find((x) => x.type === e.type)
    if (i !== undefined && s) s.values[i] = (s.values[i] ?? 0) + e.amount
  }
  return { months, series }
}

/** 費用類型占比 */
export function expenseShare(expenses: readonly ExpenseSlice[]): LabeledValue[] {
  return EXPENSE_TYPES.map((type) => ({
    label: type,
    value: expenses.filter((e) => e.type === type).reduce((sum, e) => sum + e.amount, 0),
  }))
}

export interface RegionPnl {
  region: Region
  revenue: number
  grossProfit: number
  expense: number
  netProfit: number
  marketing: number
  roas: number | null
}

/** 區域損益（固定依 REGIONS 順序） */
export function pnlByRegion(rows: readonly CostedOrder[], expenses: readonly ExpenseSlice[]): RegionPnl[] {
  return REGIONS.map((region) => {
    let revenue = 0
    let grossProfit = 0
    for (const r of rows) {
      if (r.order.region !== region) continue
      revenue += r.order.amount
      grossProfit += r.grossProfit
    }
    let expense = 0
    let marketing = 0
    for (const e of expenses) {
      if (e.region !== region) continue
      expense += e.amount
      if (e.type === '行銷廣告') marketing += e.amount
    }
    return {
      region,
      revenue,
      grossProfit,
      expense,
      netProfit: grossProfit - expense,
      marketing,
      roas: safeRatio(revenue, marketing),
    }
  })
}

// ───────── 匯總表（階段 9） ─────────

export type ProfitDimension = 'product' | 'category' | 'region'

export interface ProfitSummaryRow {
  /** 分組識別（產品名稱／類別／區域） */
  key: string
  /** 產品列才有：所屬類別 */
  category: Category | null
  orders: number
  revenue: number
  totalCost: number
  grossProfit: number
  /** 毛利率；營收為 0 時為 null */
  margin: number | null
}

/** 毛利匯總：依產品／類別／區域分組，只列有有效訂單的分組；預設依毛利由高到低 */
export function profitSummary(rows: readonly CostedOrder[], by: ProfitDimension): ProfitSummaryRow[] {
  const map = new Map<string, ProfitSummaryRow>()
  for (const r of rows) {
    const key = by === 'product' ? r.order.product : by === 'category' ? r.order.category : r.order.region
    const s = map.get(key) ?? {
      key,
      category: by === 'product' ? r.order.category : null,
      orders: 0,
      revenue: 0,
      totalCost: 0,
      grossProfit: 0,
      margin: null,
    }
    s.orders += 1
    s.revenue += r.order.amount
    s.totalCost += r.totalCost
    s.grossProfit += r.grossProfit
    map.set(key, s)
  }
  return [...map.values()]
    .map((s) => ({ ...s, margin: safeRatio(s.grossProfit, s.revenue) }))
    .sort((a, b) => b.grossProfit - a.grossProfit || a.key.localeCompare(b.key, 'zh-Hant'))
}

export interface ExpenseMonthRow {
  month: string
  byType: Record<ExpenseType, number>
  total: number
}

/** 費用匯總：月份 × 費用類型（金額為依篩選計入金額），區間涵蓋的每個月都有一列 */
export function expenseMatrix(expenses: readonly ExpenseSlice[], range: DateRange): ExpenseMonthRow[] {
  const empty = (): Record<ExpenseType, number> =>
    Object.fromEntries(EXPENSE_TYPES.map((t) => [t, 0])) as Record<ExpenseType, number>
  const map = new Map<string, ExpenseMonthRow>(
    bucketKeys(range, 'month').map((m) => [m, { month: m, byType: empty(), total: 0 }]),
  )
  for (const e of expenses) {
    const row = map.get(e.month)
    if (!row) continue
    row.byType[e.type] += e.amount
    row.total += e.amount
  }
  return [...map.values()]
}

export type PnlLineKind = 'item' | 'subtotal' | 'ratio'

export interface PnlLine {
  key: string
  label: string
  kind: PnlLineKind
  /** 每個月一個值，順序同 months；比率列分母為 0 時為 null */
  values: (number | null)[]
  /** 合計欄（整段區間） */
  total: number | null
}

export interface PnlStatement {
  months: string[]
  lines: PnlLine[]
}

/** 月度損益表：每月一欄，列為營收、成本、毛利、各項費用、淨利；合計欄由各月加總（比率列以合計重算） */
export function buildPnlStatement(
  rows: readonly CostedOrder[],
  expenses: readonly ExpenseSlice[],
  range: DateRange,
): PnlStatement {
  const months = bucketKeys(range, 'month')
  const index = new Map(months.map((m, i) => [m, i]))
  const zeros = (): number[] => months.map(() => 0)
  const revenue = zeros()
  const productCost = zeros()
  const shipping = zeros()
  const fee = zeros()
  for (const r of rows) {
    const i = index.get(r.order.orderDate.slice(0, 7))
    if (i === undefined) continue
    revenue[i] = (revenue[i] ?? 0) + r.order.amount
    productCost[i] = (productCost[i] ?? 0) + r.productCost
    shipping[i] = (shipping[i] ?? 0) + r.shippingCost
    fee[i] = (fee[i] ?? 0) + r.paymentFee
  }
  const byType = new Map<ExpenseType, number[]>(EXPENSE_TYPES.map((t) => [t, zeros()]))
  for (const e of expenses) {
    const i = index.get(e.month)
    const arr = byType.get(e.type)
    if (i !== undefined && arr) arr[i] = (arr[i] ?? 0) + e.amount
  }

  const sum = (a: readonly number[]): number => a.reduce((s, v) => s + v, 0)
  const add = (...arrs: readonly (readonly number[])[]): number[] =>
    months.map((_, i) => arrs.reduce((s, a) => s + (a[i] ?? 0), 0))
  const sub = (a: readonly number[], b: readonly number[]): number[] => months.map((_, i) => (a[i] ?? 0) - (b[i] ?? 0))
  const line = (key: string, label: string, kind: PnlLineKind, values: number[]): PnlLine => ({
    key,
    label,
    kind,
    values,
    total: sum(values),
  })
  const ratio = (key: string, label: string, num: readonly number[], den: readonly number[]): PnlLine => ({
    key,
    label,
    kind: 'ratio',
    values: months.map((_, i) => safeRatio(num[i] ?? 0, den[i] ?? 0)),
    total: safeRatio(sum(num), sum(den)),
  })

  const totalCost = add(productCost, shipping, fee)
  const grossProfit = sub(revenue, totalCost)
  const expenseArrs = EXPENSE_TYPES.map((t) => byType.get(t) ?? zeros())
  const totalExpense = add(...expenseArrs)
  const netProfit = sub(grossProfit, totalExpense)

  return {
    months,
    lines: [
      line('revenue', '營收', 'subtotal', revenue),
      line('productCost', '商品成本', 'item', productCost),
      line('shippingCost', '運費', 'item', shipping),
      line('paymentFee', '金流手續費', 'item', fee),
      line('totalCost', '總成本', 'subtotal', totalCost),
      line('grossProfit', '毛利', 'subtotal', grossProfit),
      ratio('grossMargin', '毛利率', grossProfit, revenue),
      ...EXPENSE_TYPES.map((t, i) => line(`expense-${t}`, t, 'item', expenseArrs[i] ?? zeros())),
      line('totalExpense', '營運費用', 'subtotal', totalExpense),
      line('netProfit', '淨利', 'subtotal', netProfit),
      ratio('netMargin', '淨利率', netProfit, revenue),
    ],
  }
}
