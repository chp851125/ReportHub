import type { EChartsCoreOption } from 'echarts/core'
import type { SalesRepRow } from '../utils/salesRep'
import { formatPercent } from '../utils/format'

/** 業務員退貨率：長條圖（分母為 0 的業務員不畫） */
export function buildSalesRepReturnOption(rows: readonly SalesRepRow[]): EChartsCoreOption {
  return {
    color: ['#f56c6c'],
    grid: { left: 16, right: 24, top: 24, bottom: 8, containLabel: true },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      valueFormatter: (value: unknown) => (value == null ? '-' : formatPercent(Number(value))),
    },
    xAxis: { type: 'category', data: rows.map((r) => r.salesRep) },
    yAxis: { type: 'value', axisLabel: { formatter: (v: number) => `${Math.round(v * 100)}%` } },
    series: [
      {
        name: '退貨率',
        type: 'bar',
        barMaxWidth: 36,
        label: { show: true, position: 'top', formatter: (p: { value: number | null }) => (p.value === null ? '' : formatPercent(p.value)) },
        data: rows.map((r) => r.returnRate),
      },
    ],
  }
}
