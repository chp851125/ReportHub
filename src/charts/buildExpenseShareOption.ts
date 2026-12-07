import type { EChartsCoreOption } from 'echarts/core'
import type { LabeledValue } from '../utils/aggregate'
import { formatCurrency } from '../utils/format'

/** 費用類型占比：環形圖 */
export function buildExpenseShareOption(points: readonly LabeledValue[]): EChartsCoreOption {
  return {
    color: ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399'],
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
        name: '費用占比',
        type: 'pie',
        radius: ['45%', '70%'],
        center: ['50%', '45%'],
        label: { show: false },
        data: points.filter((p) => p.value > 0).map((p) => ({ name: p.label, value: Math.round(p.value) })),
      },
    ],
  }
}
