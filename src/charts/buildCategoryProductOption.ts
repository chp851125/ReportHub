import type { EChartsCoreOption } from 'echarts/core'
import type { ProductRevenueNode } from '../utils/aggregate'
import type { Category } from '../data/types'
import { formatCurrency } from '../utils/format'
import { CATEGORY_COLORS } from './palette'

/** 類別→產品營收：Treemap（第一層類別、第二層產品，同類別同色） */
export function buildCategoryProductOption(nodes: readonly ProductRevenueNode[]): EChartsCoreOption {
  return {
    tooltip: {
      formatter: (params: unknown) => {
        const p = params as { name: string; value: number; treePathInfo?: { name: string }[] }
        const path = (p.treePathInfo ?? []).map((t) => t.name).filter(Boolean).join(' / ')
        return `${path || p.name}<br/>${formatCurrency(p.value)}`
      },
    },
    series: [
      {
        name: '類別→產品營收',
        type: 'treemap',
        roam: false,
        top: 8,
        bottom: 8,
        left: 8,
        right: 8,
        breadcrumb: { show: false },
        nodeClick: false,
        label: { show: true, formatter: '{b}', overflow: 'truncate' },
        upperLabel: { show: true, height: 24, color: '#fff' },
        itemStyle: { borderColor: '#fff', borderWidth: 1, gapWidth: 1 },
        levels: [
          { itemStyle: { borderWidth: 0, gapWidth: 2 } },
          { itemStyle: { borderColor: '#fff', borderWidth: 2, gapWidth: 2 } },
          { colorSaturation: [0.35, 0.6], itemStyle: { gapWidth: 1 } },
        ],
        data: nodes.map((n) => ({
          name: n.name,
          value: n.value,
          itemStyle: { color: CATEGORY_COLORS[n.name as Category] },
          children: n.children.map((c) => ({ name: c.name, value: c.value })),
        })),
      },
    ],
  }
}
