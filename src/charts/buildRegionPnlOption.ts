import type { EChartsCoreOption } from 'echarts/core'
import type { RegionPnl } from '../utils/finance'
import { formatCompactCurrency, formatCurrency } from '../utils/format'

/** 區域損益：毛利／營運費用／淨利 並列長條 */
export function buildRegionPnlOption(points: readonly RegionPnl[]): EChartsCoreOption {
  return {
    color: ['#409eff', '#e6a23c', '#67c23a'],
    grid: { left: 16, right: 24, top: 40, bottom: 8, containLabel: true },
    legend: { top: 0 },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      valueFormatter: (value: unknown) => formatCurrency(Number(value)),
    },
    xAxis: { type: 'category', data: points.map((p) => p.region) },
    yAxis: { type: 'value', axisLabel: { formatter: (v: number) => formatCompactCurrency(v) } },
    series: [
      { name: '毛利', type: 'bar', barMaxWidth: 28, data: points.map((p) => Math.round(p.grossProfit)) },
      { name: '營運費用', type: 'bar', barMaxWidth: 28, data: points.map((p) => Math.round(p.expense)) },
      { name: '淨利', type: 'bar', barMaxWidth: 28, data: points.map((p) => Math.round(p.netProfit)) },
    ],
  }
}
