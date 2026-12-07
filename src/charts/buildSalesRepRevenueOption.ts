import type { EChartsCoreOption } from 'echarts/core'
import type { SalesRepRow } from '../utils/salesRep'
import { formatCompactCurrency, formatCurrency } from '../utils/format'

/** 業務員營收與毛利：群組長條圖 */
export function buildSalesRepRevenueOption(rows: readonly SalesRepRow[]): EChartsCoreOption {
  return {
    color: ['#409eff', '#67c23a'],
    legend: { top: 0 },
    grid: { left: 16, right: 24, top: 36, bottom: 8, containLabel: true },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      valueFormatter: (value: unknown) => (value == null ? '-' : formatCurrency(Number(value))),
    },
    xAxis: { type: 'category', data: rows.map((r) => r.salesRep) },
    yAxis: { type: 'value', axisLabel: { formatter: (v: number) => formatCompactCurrency(v) } },
    series: [
      { name: '營收', type: 'bar', barMaxWidth: 28, data: rows.map((r) => r.revenue) },
      { name: '毛利', type: 'bar', barMaxWidth: 28, data: rows.map((r) => r.grossProfit) },
    ],
  }
}
