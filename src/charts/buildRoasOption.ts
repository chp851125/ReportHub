import type { EChartsCoreOption } from 'echarts/core'
import type { RegionPnl } from '../utils/finance'
import { formatCurrency } from '../utils/format'

/** 各區行銷 ROAS（營收 ÷ 行銷廣告費）：長條圖，tooltip 附上行銷費用與營收 */
export function buildRoasOption(points: readonly RegionPnl[]): EChartsCoreOption {
  return {
    color: ['#8e6ad8'],
    grid: { left: 16, right: 24, top: 24, bottom: 8, containLabel: true },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (params: unknown) => {
        const list = (Array.isArray(params) ? params : [params]) as { dataIndex: number }[]
        const p = list[0] ? points[list[0].dataIndex] : undefined
        if (!p) return ''
        return `${p.region}<br/>ROAS：${p.roas === null ? '-' : `${p.roas.toFixed(1)} 倍`}<br/>營收：${formatCurrency(p.revenue)}<br/>行銷廣告費：${formatCurrency(p.marketing)}`
      },
    },
    xAxis: { type: 'category', data: points.map((p) => p.region) },
    yAxis: { type: 'value', axisLabel: { formatter: (v: number) => `${v} 倍` } },
    series: [
      {
        name: 'ROAS',
        type: 'bar',
        barMaxWidth: 48,
        label: { show: true, position: 'top', formatter: (p: { value: number | null }) => (p.value === null ? '' : `${p.value.toFixed(1)} 倍`) },
        data: points.map((p) => (p.roas === null ? null : Math.round(p.roas * 10) / 10)),
      },
    ],
  }
}
