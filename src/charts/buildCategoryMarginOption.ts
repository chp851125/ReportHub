import type { EChartsCoreOption } from 'echarts/core'
import type { Category } from '../data/types'
import type { MarginPoint } from '../utils/finance'
import { formatCurrency, formatPercent } from '../utils/format'
import { CATEGORY_COLORS } from './palette'

/** 類別毛利率：長條圖，顏色同類別固定配色 */
export function buildCategoryMarginOption(points: readonly MarginPoint[]): EChartsCoreOption {
  return {
    grid: { left: 16, right: 24, top: 24, bottom: 8, containLabel: true },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (params: unknown) => {
        const list = (Array.isArray(params) ? params : [params]) as { dataIndex: number }[]
        const p = list[0] ? points[list[0].dataIndex] : undefined
        if (!p) return ''
        return `${p.label}<br/>毛利率：${p.margin === null ? '-' : formatPercent(p.margin)}<br/>營收：${formatCurrency(p.revenue)}<br/>毛利：${formatCurrency(p.grossProfit)}`
      },
    },
    xAxis: { type: 'category', data: points.map((p) => p.label) },
    yAxis: { type: 'value', axisLabel: { formatter: (v: number) => `${Math.round(v * 100)}%` } },
    series: [
      {
        name: '毛利率',
        type: 'bar',
        barMaxWidth: 48,
        label: { show: true, position: 'top', formatter: (p: { value: number | null }) => (p.value === null ? '' : formatPercent(p.value)) },
        data: points.map((p) => ({
          value: p.margin,
          itemStyle: { color: CATEGORY_COLORS[p.label as Category] },
        })),
      },
    ],
  }
}
