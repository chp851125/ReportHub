import type { EChartsCoreOption } from 'echarts/core'
import type { LabeledValue } from '../utils/aggregate'
import { GRANULARITY_LABELS, type TrendGranularity } from '../utils/date'
import { formatCompactCurrency, formatCurrency } from '../utils/format'

/** 營收趨勢：折線＋面積。points 的 label 為分組鍵（日/週一/月） */
export function buildRevenueTrendOption(points: readonly LabeledValue[], granularity: TrendGranularity): EChartsCoreOption {
  const axisLabel = (key: string): string => (granularity === 'month' ? key : key.slice(5))
  const tooltipTitle = (key: string): string =>
    granularity === 'week' ? `${key} 起的一週` : granularity === 'month' ? key : key
  return {
    color: ['#409eff'],
    grid: { left: 16, right: 24, top: 24, bottom: 8, containLabel: true },
    tooltip: {
      trigger: 'axis',
      formatter: (params: unknown) => {
        const list = Array.isArray(params) ? params : [params]
        const first = list[0] as { axisValue?: string; value?: number | string } | undefined
        if (!first) return ''
        return `${tooltipTitle(String(first.axisValue ?? ''))}（${GRANULARITY_LABELS[granularity]}）<br/>營收：${formatCurrency(Number(first.value ?? 0))}`
      },
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: points.map((p) => p.label),
      axisLabel: { formatter: axisLabel, hideOverlap: true },
    },
    yAxis: { type: 'value', axisLabel: { formatter: (v: number) => formatCompactCurrency(v) } },
    series: [
      {
        name: '營收',
        type: 'line',
        smooth: false,
        showSymbol: points.length <= 40,
        areaStyle: { opacity: 0.2 },
        data: points.map((p) => p.value),
      },
    ],
  }
}
