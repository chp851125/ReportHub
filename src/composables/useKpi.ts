import { computed } from 'vue'
import { compareWithPrevious, computeKpi, type KpiDelta, type KpiValues } from '../utils/kpi'
import { useFilters } from './useFilters'

export interface KpiItem {
  key: string
  title: string
  /** 本期數值；null 表示無法計算，顯示「-」 */
  value: number | null
  delta: KpiDelta
  /** 數值越低越好（退貨率） */
  lowerIsBetter: boolean
  format: 'currency' | 'count' | 'percent' | 'ratio'
}

/** 4 個 KPI（R1~R3）與前期比較（R4），皆跟隨全域篩選 */
export function useKpi() {
  const { filteredOrders, previousOrders } = useFilters()

  const current = computed(() => computeKpi(filteredOrders.value))
  const previous = computed(() => computeKpi(previousOrders.value))

  const items = computed<KpiItem[]>(() => {
    const cur = current.value
    const prev = previous.value
    const make = (
      key: keyof KpiValues,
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
      make('revenue', '總營收', 'currency'),
      make('orderCount', '訂單數', 'count'),
      make('averageOrderValue', '客單價', 'currency'),
      make('returnRate', '退貨率', 'percent', true),
    ]
  })

  return { items, current, previous }
}
