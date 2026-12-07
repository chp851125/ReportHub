import type { EChartsCoreOption } from 'echarts/core'
import type { LabeledValue } from '../utils/aggregate'

/** 訂單狀態流程：漏斗圖（R8）；tooltip／標籤顯示筆數與占「下單」百分比 */
export function buildStatusFunnelOption(steps: readonly LabeledValue[]): EChartsCoreOption {
  const base = steps[0]?.value ?? 0
  const ratio = (v: number) => (base === 0 ? '-' : `${((v / base) * 100).toFixed(1)}%`)
  return {
    color: ['#409eff', '#67c23a', '#e6a23c', '#8e6ad8'],
    tooltip: {
      trigger: 'item',
      formatter: (params: unknown) => {
        const p = params as { name: string; value: number }
        return `${p.name}：${p.value} 筆（占下單 ${ratio(p.value)}）`
      },
    },
    series: [
      {
        name: '訂單狀態流程',
        type: 'funnel',
        sort: 'none',
        left: '10%',
        right: '10%',
        top: 16,
        bottom: 16,
        minSize: '8%',
        gap: 2,
        label: {
          show: true,
          position: 'inside',
          formatter: (params: unknown) => {
            const p = params as { name: string; value: number }
            return `${p.name} ${p.value}（${ratio(p.value)}）`
          },
        },
        data: steps.map((s) => ({ name: s.label, value: s.value })),
      },
    ],
  }
}
