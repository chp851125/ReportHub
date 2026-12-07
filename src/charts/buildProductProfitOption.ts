import type { EChartsCoreOption } from 'echarts/core'
import type { ProductProfit } from '../utils/finance'
import { formatCompactCurrency, formatCurrency, formatPercent } from '../utils/format'
import { CATEGORY_COLORS } from './palette'

/** 產品毛利排行：橫向長條（毛利高者在上），顏色為所屬類別 */
export function buildProductProfitOption(products: readonly ProductProfit[]): EChartsCoreOption {
  const sorted = [...products].reverse() // y 軸由下往上畫，反轉後最高者在最上面
  return {
    grid: { left: 16, right: 56, top: 8, bottom: 8, containLabel: true },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (params: unknown) => {
        const list = (Array.isArray(params) ? params : [params]) as { dataIndex: number }[]
        const p = list[0] ? sorted[list[0].dataIndex] : undefined
        if (!p) return ''
        return `${p.product}（${p.category}）<br/>銷量：${p.quantity} 件<br/>營收：${formatCurrency(p.revenue)}<br/>毛利：${formatCurrency(p.grossProfit)}<br/>毛利率：${p.margin === null ? '-' : formatPercent(p.margin)}`
      },
    },
    xAxis: { type: 'value', axisLabel: { formatter: (v: number) => formatCompactCurrency(v) } },
    yAxis: { type: 'category', data: sorted.map((p) => p.product) },
    series: [
      {
        name: '毛利',
        type: 'bar',
        barMaxWidth: 18,
        label: { show: true, position: 'right', formatter: (p: { value: number }) => formatCompactCurrency(p.value) },
        data: sorted.map((p) => ({ value: p.grossProfit, itemStyle: { color: CATEGORY_COLORS[p.category] } })),
      },
    ],
  }
}
