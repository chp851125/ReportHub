import { computed } from 'vue'
import { compareWithPrevious, computeKpi } from '../utils/kpi'
import { computeProfit, joinCosts } from '../utils/finance'
import { salesRepSummary } from '../utils/salesRep'
import { useFinanceData } from './useFinanceData'
import { useFilters } from './useFilters'
import type { KpiItem } from './useKpi'

/** 業務績效頁：套用全域篩選（日期、區域、類別） */
export function useSalesReps() {
  const { filteredOrders, previousOrders } = useFilters()
  const { costMap } = useFinanceData()

  const rows = computed(() => salesRepSummary(filteredOrders.value, costMap.value))

  const current = computed(() => computeKpi(filteredOrders.value))
  const previous = computed(() => computeKpi(previousOrders.value))
  const currentProfit = computed(() => computeProfit(joinCosts(filteredOrders.value, costMap.value)))
  const previousProfit = computed(() => computeProfit(joinCosts(previousOrders.value, costMap.value)))

  const items = computed<KpiItem[]>(() => {
    const make = (
      key: string,
      title: string,
      cur: number | null,
      prev: number | null,
      format: KpiItem['format'],
      lowerIsBetter = false,
    ): KpiItem => ({ key, title, value: cur, delta: compareWithPrevious(cur, prev), lowerIsBetter, format })
    return [
      make('revenue', '總營收', current.value.revenue, previous.value.revenue, 'currency'),
      make('grossProfit', '毛利', currentProfit.value.grossProfit, previousProfit.value.grossProfit, 'currency'),
      make('averageOrderValue', '客單價', current.value.averageOrderValue, previous.value.averageOrderValue, 'currency'),
      make('returnRate', '退貨率', current.value.returnRate, previous.value.returnRate, 'percent', true),
    ]
  })

  return { rows, items }
}
