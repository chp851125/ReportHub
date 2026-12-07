import type { EChartsCoreOption } from 'echarts/core'
import type { MonthProgress } from '../utils/aggregate'
import { formatCurrency, formatPercent } from '../utils/format'

/** 本月達成率：Gauge（R5）；圖上標示「不受篩選影響」。達成率可超過 100%，指針停在滿格 */
export function buildMonthGaugeOption(progress: MonthProgress): EChartsCoreOption {
  return {
    title: {
      text: '不受篩選影響',
      subtext: `${formatCurrency(progress.revenue)} / ${formatCurrency(progress.target)}`,
      left: 'center',
      top: 0,
      textStyle: { fontSize: 12, fontWeight: 'normal', color: '#909399' },
      subtextStyle: { fontSize: 12, color: '#606266' },
    },
    series: [
      {
        name: '本月達成率',
        type: 'gauge',
        min: 0,
        max: 100,
        center: ['50%', '62%'],
        radius: '80%',
        splitNumber: 5,
        axisLine: {
          lineStyle: {
            width: 16,
            color: [
              [0.5, '#f56c6c'],
              [0.8, '#e6a23c'],
              [1, '#67c23a'],
            ],
          },
        },
        axisLabel: { formatter: (v: number) => `${v}%` },
        detail: {
          valueAnimation: true,
          offsetCenter: [0, '60%'],
          fontSize: 22,
          formatter: (v: number) => formatPercent(v / 100),
        },
        data: [{ value: progress.rate * 100, name: '本月累計營收' }],
        title: { offsetCenter: [0, '85%'], fontSize: 12 },
      },
    ],
  }
}
