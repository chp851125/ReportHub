import type { EChartsCoreOption } from 'echarts/core'
import { CATEGORIES } from '../data/constants'
import type { ProductProfit } from '../utils/finance'
import { formatCompactCurrency, formatCurrency, formatPercent } from '../utils/format'
import { CATEGORY_COLORS } from './palette'

/** 產品「營收 vs 毛利率」散佈圖：每個點是一項產品，依類別著色，點大小為銷量 */
export function buildProductMarginScatterOption(products: readonly ProductProfit[]): EChartsCoreOption {
  const maxQty = Math.max(1, ...products.map((p) => p.quantity))
  const bySeries = CATEGORIES.map((category) => products.filter((p) => p.category === category))
  return {
    color: CATEGORIES.map((c) => CATEGORY_COLORS[c]),
    grid: { left: 16, right: 24, top: 40, bottom: 24, containLabel: true },
    legend: { top: 0 },
    tooltip: {
      trigger: 'item',
      formatter: (params: unknown) => {
        const q = params as { seriesIndex: number; dataIndex: number }
        const p = bySeries[q.seriesIndex]?.[q.dataIndex]
        if (!p) return ''
        return `${p.product}（${p.category}）<br/>營收：${formatCurrency(p.revenue)}<br/>毛利率：${p.margin === null ? '-' : formatPercent(p.margin)}<br/>銷量：${p.quantity} 件`
      },
    },
    xAxis: { type: 'value', name: '營收', axisLabel: { formatter: (v: number) => formatCompactCurrency(v) } },
    yAxis: { type: 'value', name: '毛利率', axisLabel: { formatter: (v: number) => `${Math.round(v * 100)}%` } },
    series: CATEGORIES.map((category, i) => ({
      name: category,
      type: 'scatter',
      symbolSize: (value: number[]) => 10 + ((value[2] ?? 0) / maxQty) * 26,
      data: (bySeries[i] ?? []).map((p) => [p.revenue, p.margin ?? 0, p.quantity]),
    })),
  }
}
