import { computed } from 'vue'
import { compareWithPrevious } from '../utils/kpi'
import {
  buildPnlStatement,
  computePnl,
  expenseDetails,
  expenseMatrix,
  joinCosts,
  prorateExpenses,
  type PnlValues,
} from '../utils/finance'
import { previousRange } from '../utils/date'
import { useFinanceData } from './useFinanceData'
import { useFilters } from './useFilters'
import type { KpiItem } from './useKpi'

/**
 * 營運費用與淨利頁：日期、區域篩選有效；營運費用不分類別，所以不套用類別篩選。
 * 費用依篩選區間按天數比例計算（見 prorateExpenses）。
 */
export function usePnl() {
  const { filters, regionOrders, previousRegionOrders } = useFilters()
  const { costMap, expenses } = useFinanceData()

  const rows = computed(() => joinCosts(regionOrders.value, costMap.value))
  const previousRows = computed(() => joinCosts(previousRegionOrders.value, costMap.value))
  const details = computed(() => expenseDetails(expenses.value, filters.value, filters.value.regions))
  const slices = computed(() => prorateExpenses(expenses.value, filters.value, filters.value.regions))
  const previousSlices = computed(() =>
    prorateExpenses(expenses.value, previousRange(filters.value), filters.value.regions),
  )
  const current = computed(() => computePnl(rows.value, slices.value))
  const previous = computed(() => computePnl(previousRows.value, previousSlices.value))

  const items = computed<KpiItem[]>(() => {
    const cur = current.value
    const prev = previous.value
    const make = (
      key: keyof PnlValues,
      title: string,
      format: KpiItem['format'],
      lowerIsBetter = false,
    ): KpiItem => ({
      key,
      title,
      value: cur[key],
      delta: compareWithPrevious(cur[key], prev[key]),
      lowerIsBetter,
      format,
    })
    return [
      make('expense', '營運費用', 'currency', true),
      make('netProfit', '淨利', 'currency'),
      make('netMargin', '淨利率', 'percent'),
      make('roas', '行銷 ROAS', 'ratio'),
    ]
  })

  const matrix = computed(() => expenseMatrix(slices.value, filters.value))
  const statement = computed(() => buildPnlStatement(rows.value, slices.value, filters.value))

  return { rows, slices, details, matrix, statement, items }
}
