import type { EChartsCoreOption } from 'echarts/core'
import { RADAR_INDICATORS, type RegionMetric } from '../utils/aggregate'
import { formatCurrency, formatPercent } from '../utils/format'

/** 區域指標對比：雷達圖（R9）；圖形用標準化值（0–100），tooltip 顯示原始值 */
export function buildRegionRadarOption(rows: readonly RegionMetric[]): EChartsCoreOption {
  return {
    color: ['#409eff', '#67c23a', '#e6a23c', '#f56c6c'],
    legend: { bottom: 0 },
    tooltip: {
      trigger: 'item',
      formatter: (params: unknown) => {
        const row = rows.find((r) => r.region === (params as { name: string }).name)
        if (!row) return ''
        return [
          row.region,
          `營收：${formatCurrency(row.revenue)}`,
          `訂單數：${row.orderCount}`,
          `客單價：${formatCurrency(row.averageOrderValue)}`,
          `完成率：${formatPercent(row.completionRate)}`,
        ].join('<br/>')
      },
    },
    radar: {
      radius: '62%',
      center: ['50%', '46%'],
      indicator: RADAR_INDICATORS.map((name) => ({ name, max: 100 })),
    },
    series: [
      {
        name: '區域指標',
        type: 'radar',
        areaStyle: { opacity: 0.15 },
        data: rows.map((r) => ({ name: r.region, value: r.normalized })),
      },
    ],
  }
}
