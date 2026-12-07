import type { EChartsCoreOption } from 'echarts/core'
import type { LabeledValue } from '../utils/aggregate'
import { formatCompactCurrency, formatCurrency } from '../utils/format'

/** 區域營收：長條圖 */
export function buildRegionRevenueOption(points: readonly LabeledValue[]): EChartsCoreOption {
  return {
    color: ['#409eff'],
    grid: { left: 16, right: 24, top: 24, bottom: 8, containLabel: true },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      valueFormatter: (value: unknown) => formatCurrency(Number(value)),
    },
    xAxis: { type: 'category', data: points.map((p) => p.label) },
    yAxis: { type: 'value', axisLabel: { formatter: (v: number) => formatCompactCurrency(v) } },
    series: [{ name: '營收', type: 'bar', barMaxWidth: 48, data: points.map((p) => p.value) }],
  }
}
