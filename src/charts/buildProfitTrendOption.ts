import type { EChartsCoreOption } from 'echarts/core'
import { GRANULARITY_LABELS, type TrendGranularity } from '../utils/date'
import type { ProfitPoint } from '../utils/finance'
import { formatCompactCurrency, formatCurrency, formatPercent } from '../utils/format'

/** 毛利趨勢：毛利（長條）＋毛利率（折線，右軸） */
export function buildProfitTrendOption(
  points: readonly ProfitPoint[],
  granularity: TrendGranularity,
): EChartsCoreOption {
  const axisLabel = (key: string): string => (granularity === 'month' ? key : key.slice(5))
  return {
    color: ['#409eff', '#e6a23c'],
    grid: { left: 16, right: 16, top: 40, bottom: 8, containLabel: true },
    legend: { top: 0 },
    tooltip: {
      trigger: 'axis',
      formatter: (params: unknown) => {
        const list = (Array.isArray(params) ? params : [params]) as { axisValue?: string; dataIndex: number }[]
        const first = list[0]
        const p = first ? points[first.dataIndex] : undefined
        if (!p) return ''
        const title = granularity === 'week' ? `${p.label} 起的一週` : p.label
        return `${title}（${GRANULARITY_LABELS[granularity]}）<br/>營收：${formatCurrency(p.revenue)}<br/>毛利：${formatCurrency(p.grossProfit)}<br/>毛利率：${p.margin === null ? '-' : formatPercent(p.margin)}`
      },
    },
    xAxis: {
      type: 'category',
      data: points.map((p) => p.label),
      axisLabel: { formatter: axisLabel, hideOverlap: true },
    },
    yAxis: [
      { type: 'value', axisLabel: { formatter: (v: number) => formatCompactCurrency(v) } },
      { type: 'value', axisLabel: { formatter: (v: number) => `${Math.round(v * 100)}%` }, splitLine: { show: false } },
    ],
    series: [
      { name: '毛利', type: 'bar', barMaxWidth: 32, data: points.map((p) => p.grossProfit) },
      {
        name: '毛利率',
        type: 'line',
        yAxisIndex: 1,
        connectNulls: false,
        showSymbol: points.length <= 40,
        data: points.map((p) => p.margin),
      },
    ],
  }
}
