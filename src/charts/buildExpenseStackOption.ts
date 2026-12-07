import type { EChartsCoreOption } from 'echarts/core'
import type { MonthlyExpenses } from '../utils/finance'
import { formatCompactCurrency, formatCurrency } from '../utils/format'

/** 月度營運費用：依費用類型堆疊長條 */
export function buildExpenseStackOption(data: MonthlyExpenses): EChartsCoreOption {
  return {
    color: ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399'],
    grid: { left: 16, right: 24, top: 56, bottom: 8, containLabel: true },
    legend: { top: 0 },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      valueFormatter: (value: unknown) => formatCurrency(Number(value)),
    },
    xAxis: { type: 'category', data: data.months },
    yAxis: { type: 'value', axisLabel: { formatter: (v: number) => formatCompactCurrency(v) } },
    series: data.series.map((s) => ({
      name: s.type,
      type: 'bar',
      stack: 'expense',
      barMaxWidth: 36,
      data: s.values.map((v) => Math.round(v)),
    })),
  }
}
