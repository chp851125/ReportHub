import type { EChartsCoreOption } from 'echarts/core'
import type { MonthlyPnl } from '../utils/finance'
import { formatCompactCurrency, formatCurrency } from '../utils/format'

/** 月度損益：毛利與營運費用（長條）＋淨利（折線） */
export function buildMonthlyPnlOption(points: readonly MonthlyPnl[]): EChartsCoreOption {
  return {
    color: ['#409eff', '#e6a23c', '#67c23a'],
    grid: { left: 16, right: 24, top: 40, bottom: 8, containLabel: true },
    legend: { top: 0 },
    tooltip: {
      trigger: 'axis',
      valueFormatter: (value: unknown) => formatCurrency(Number(value)),
    },
    xAxis: { type: 'category', data: points.map((p) => p.month) },
    yAxis: { type: 'value', axisLabel: { formatter: (v: number) => formatCompactCurrency(v) } },
    series: [
      { name: '毛利', type: 'bar', barMaxWidth: 28, data: points.map((p) => Math.round(p.grossProfit)) },
      { name: '營運費用', type: 'bar', barMaxWidth: 28, data: points.map((p) => Math.round(p.expense)) },
      { name: '淨利', type: 'line', data: points.map((p) => Math.round(p.netProfit)) },
    ],
  }
}
