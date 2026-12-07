import type { EChartsCoreOption } from 'echarts/core'
import type { StackedRevenue } from '../utils/aggregate'
import { formatCompactCurrency, formatCurrency } from '../utils/format'
import { CATEGORY_COLORS } from './palette'

/** 區域×類別營收：堆疊長條（x = 區域，每個類別一層） */
export function buildRegionCategoryOption(data: StackedRevenue): EChartsCoreOption {
  return {
    color: data.series.map((s) => CATEGORY_COLORS[s.category]),
    grid: { left: 16, right: 24, top: 24, bottom: 40, containLabel: true },
    legend: { bottom: 0, type: 'scroll' },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      valueFormatter: (value: unknown) => formatCurrency(Number(value)),
    },
    xAxis: { type: 'category', data: [...data.regions] },
    yAxis: { type: 'value', axisLabel: { formatter: (v: number) => formatCompactCurrency(v) } },
    series: data.series.map((s) => ({
      name: s.category,
      type: 'bar',
      stack: 'revenue',
      barMaxWidth: 56,
      emphasis: { focus: 'series' },
      data: s.values,
    })),
  }
}
