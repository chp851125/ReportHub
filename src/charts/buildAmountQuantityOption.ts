import type { EChartsCoreOption } from 'echarts/core'
import type { ScatterGroup } from '../utils/aggregate'
import { formatCompactCurrency, formatCurrency } from '../utils/format'
import { CATEGORY_COLORS } from './palette'

/** 超過此點數啟用 large 模式並關閉動畫 */
const LARGE_THRESHOLD = 2000

/** 訂單金額 vs 數量：散佈圖，依類別著色；tooltip 以 seriesIndex／dataIndex 對照訂單編號 */
export function buildAmountQuantityOption(groups: readonly ScatterGroup[]): EChartsCoreOption {
  const total = groups.reduce((n, g) => n + g.points.length, 0)
  const large = total > LARGE_THRESHOLD
  return {
    color: groups.map((g) => CATEGORY_COLORS[g.category]),
    animation: !large,
    grid: { left: 16, right: 24, top: 24, bottom: 40, containLabel: true },
    legend: { bottom: 0, type: 'scroll' },
    tooltip: {
      trigger: 'item',
      formatter: (params: unknown) => {
        const p = params as { seriesIndex: number; dataIndex: number; seriesName?: string; value: number[] }
        const id = groups[p.seriesIndex]?.ids[p.dataIndex] ?? ''
        const [quantity = 0, amount = 0] = p.value
        return `${id}<br/>${p.seriesName ?? ''}<br/>數量：${quantity}　金額：${formatCurrency(amount)}`
      },
    },
    xAxis: {
      type: 'value',
      name: '數量',
      min: 0,
      max: (v: { max: number }) => Math.ceil(v.max) + 1,
      minInterval: 1,
    },
    yAxis: {
      type: 'value',
      name: '金額',
      axisLabel: { formatter: (v: number) => formatCompactCurrency(v) },
    },
    series: groups.map((g) => ({
      name: g.category,
      type: 'scatter',
      symbolSize: 8,
      large,
      largeThreshold: LARGE_THRESHOLD,
      itemStyle: { opacity: 0.7 },
      data: g.points,
    })),
  }
}
