import { computed } from 'vue'
import { compareWithPrevious } from '../utils/kpi'
import { computeProfit, joinCosts, profitSummary, type ProfitValues } from '../utils/finance'
import { useFinanceData } from './useFinanceData'
import { useFilters } from './useFilters'
import type { KpiItem } from './useKpi'

/** 成本與毛利頁：套用全域篩選（日期、區域、類別）的訂單串接成本 */
export function useProfit() {
  const { filteredOrders, previousOrders } = useFilters()
  const { costMap } = useFinanceData()

  const rows = computed(() => joinCosts(filteredOrders.value, costMap.value))
  const previousRows = computed(() => joinCosts(previousOrders.value, costMap.value))
  const current = computed(() => computeProfit(rows.value))
  const previous = computed(() => computeProfit(previousRows.value))

  const items = computed<KpiItem[]>(() => {
    const cur = current.value
    const prev = previous.value
    const make = (
      key: keyof ProfitValues,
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
      make('revenue', '營收', 'currency'),
      make('totalCost', '總成本', 'currency', true),
      make('grossProfit', '毛利', 'currency'),
      make('grossMargin', '毛利率', 'percent'),
    ]
  })

  const byProduct = computed(() => profitSummary(rows.value, 'product'))
  const byCategory = computed(() => profitSummary(rows.value, 'category'))
  const byRegion = computed(() => profitSummary(rows.value, 'region'))

  return { rows, items, byProduct, byCategory, byRegion }
}
