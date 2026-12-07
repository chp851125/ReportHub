import type { EChartsCoreOption } from 'echarts/core'
import type { LabeledValue } from '../utils/aggregate'
import { formatCurrency } from '../utils/format'

/** 類別占比：環形圖，tooltip 顯示金額與百分比 */
export function buildCategoryShareOption(points: readonly LabeledValue[]): EChartsCoreOption {
  return {
    tooltip: {
      trigger: 'item',
      formatter: (params: unknown) => {
        const p = params as { name?: string; value?: number | string; percent?: number }
        return `${p.name ?? ''}<br/>${formatCurrency(Number(p.value ?? 0))}（${(p.percent ?? 0).toFixed(1)}%）`
      },
    },
    legend: { bottom: 0, type: 'scroll' },
    series: [
      {
        name: '類別占比',
        type: 'pie',
        radius: ['45%', '70%'],
        center: ['50%', '45%'],
        avoidLabelOverlap: true,
        label: { show: false },
        data: points.filter((p) => p.value > 0).map((p) => ({ name: p.label, value: p.value })),
      },
    ],
  }
}
