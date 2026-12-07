import type { EChartsCoreOption } from 'echarts/core'
import type { LabeledValue } from '../utils/aggregate'
import { formatCurrency } from '../utils/format'

/** 成本結構：環形圖（商品成本／運費／金流手續費） */
export function buildCostStructureOption(points: readonly LabeledValue[]): EChartsCoreOption {
  return {
    color: ['#409eff', '#e6a23c', '#909399'],
    tooltip: {
      trigger: 'item',
      formatter: (params: unknown) => {
        const p = params as { name?: string; value?: number | string; percent?: number }
        return `${p.name ?? ''}<br/>${formatCurrency(Number(p.value ?? 0))}（${(p.percent ?? 0).toFixed(1)}%）`
      },
    },
    legend: { bottom: 0 },
    series: [
      {
        name: '成本結構',
        type: 'pie',
        radius: ['45%', '70%'],
        center: ['50%', '45%'],
        label: { show: false },
        data: points.filter((p) => p.value > 0).map((p) => ({ name: p.label, value: p.value })),
      },
    ],
  }
}
