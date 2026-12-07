import type { EChartsCoreOption } from 'echarts/core'
import type { HeatCell } from '../utils/aggregate'
import { WEEKDAY_LABELS } from '../utils/date'

const HOURS = Array.from({ length: 24 }, (_, h) => `${h}`)

/** 星期×小時訂單數：熱力圖（x = 0–23 點，y = 週一到週日），含 visualMap */
export function buildWeekdayHourOption(cells: readonly HeatCell[], max: number): EChartsCoreOption {
  return {
    grid: { left: 16, right: 24, top: 16, bottom: 56, containLabel: true },
    tooltip: {
      position: 'top',
      formatter: (params: unknown) => {
        const [hour = 0, weekday = 0, count = 0] = (params as { value: number[] }).value
        return `${WEEKDAY_LABELS[weekday] ?? ''} ${hour}:00–${hour}:59<br/>訂單數：${count}`
      },
    },
    xAxis: { type: 'category', data: HOURS, name: '時', splitArea: { show: true } },
    yAxis: { type: 'category', data: [...WEEKDAY_LABELS], inverse: true, splitArea: { show: true } },
    visualMap: {
      min: 0,
      max: Math.max(max, 1),
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: 0,
      inRange: { color: ['#ecf5ff', '#409eff', '#1d4f91'] },
    },
    series: [
      {
        name: '訂單數',
        type: 'heatmap',
        data: cells,
        emphasis: { itemStyle: { borderColor: '#333', borderWidth: 1 } },
      },
    ],
  }
}
