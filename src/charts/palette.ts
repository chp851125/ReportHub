import type { Category } from '../data/types'

/** 類別固定配色（堆疊長條、散佈圖、Treemap 共用，同一類別同一顏色） */
export const CATEGORY_COLORS: Record<Category, string> = {
  '3C 電子': '#409eff',
  居家生活: '#67c23a',
  服飾配件: '#e6a23c',
  美妝保養: '#f56c6c',
  食品飲料: '#8e6ad8',
}
