import type { EChartsCoreOption } from 'echarts/core'
import { CATEGORIES, REGIONS } from '../data/constants'
import type { MarginCell } from '../utils/finance'
import { formatPercent } from '../utils/format'

/** 區域×類別毛利率：熱力圖；沒有訂單的格子留白 */
export function buildMarginHeatmapOption(cells: readonly MarginCell[]): EChartsCoreOption {
  const values = cells.map((c) => c[2]).filter((v): v is number => v !== null)
  const min = values.length ? Math.min(...values) : 0
  const max = values.length ? Math.max(...values) : 1
  return {
    grid: { left: 16, right: 24, top: 16, bottom: 56, containLabel: true },
    tooltip: {
      position: 'top',
      formatter: (params: unknown) => {
        const [x = 0, y = 0, margin = null] = (params as { value: (number | null)[] }).value
        return `${REGIONS[x as number] ?? ''}／${CATEGORIES[y as number] ?? ''}<br/>毛利率：${margin === null ? '無訂單' : formatPercent(margin)}`
      },
    },
    xAxis: { type: 'category', data: [...REGIONS], splitArea: { show: true } },
    yAxis: { type: 'category', data: [...CATEGORIES], inverse: true, splitArea: { show: true } },
    visualMap: {
      min,
      max: Math.max(max, min + 0.01),
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: 0,
      formatter: (v: number) => formatPercent(v),
      inRange: { color: ['#fef0f0', '#f3d19e', '#67c23a'] },
    },
    series: [
      {
        name: '毛利率',
        type: 'heatmap',
        data: cells.filter((c) => c[2] !== null),
        label: { show: true, formatter: (p: { value: (number | null)[] }) => formatPercent(Number(p.value[2])) },
        emphasis: { itemStyle: { borderColor: '#333', borderWidth: 1 } },
      },
    ],
  }
}
