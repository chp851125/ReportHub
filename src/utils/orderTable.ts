// 訂單明細頁用的純函式：篩選、排序、CSV 列、檔名。
import { STATUS_LABELS } from '../data/constants'
import type { Order, OrderStatus } from '../data/types'

export type SortKey = 'id' | 'orderedAt' | 'region' | 'category' | 'product' | 'salesRep' | 'quantity' | 'unitPrice' | 'amount' | 'status'
export type SortOrder = 'asc' | 'desc'

/** 狀態多選（空 = 全部）與關鍵字（比對訂單編號、產品、業務員；不分大小寫） */
export function filterOrdersExtra(orders: readonly Order[], statuses: readonly OrderStatus[], keyword: string): Order[] {
  const kw = keyword.trim().toLowerCase()
  return orders.filter(
    (o) =>
      (statuses.length === 0 || statuses.includes(o.status)) &&
      (kw === '' ||
        o.id.toLowerCase().includes(kw) ||
        o.product.toLowerCase().includes(kw) ||
        o.salesRep.toLowerCase().includes(kw)),
  )
}

/** 排序全部資料（不修改輸入）；同值以訂單編號作次要排序，確保分頁穩定 */
export function sortOrders(orders: readonly Order[], key: SortKey, order: SortOrder): Order[] {
  const dir = order === 'asc' ? 1 : -1
  return [...orders].sort((a, b) => {
    const av = a[key]
    const bv = b[key]
    const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv), 'zh-Hant')
    return cmp !== 0 ? cmp * dir : a.id.localeCompare(b.id)
  })
}

export const CSV_HEADERS: readonly string[] = [
  '訂單編號', '日期時間', '區域', '類別', '產品', '業務員', '數量', '單價', '金額', '狀態',
]

export function orderToCsvRow(o: Order): (string | number)[] {
  return [
    o.id,
    o.orderedAt.replace('T', ' ').slice(0, 16),
    o.region,
    o.category,
    o.product,
    o.salesRep,
    o.quantity,
    o.unitPrice,
    o.amount,
    STATUS_LABELS[o.status],
  ]
}

/** reporthub-orders-YYYYMMDD.csv（today 為 "yyyy-MM-dd"） */
export function csvFilename(today: string): string {
  return `reporthub-orders-${today.replace(/-/g, '')}.csv`
}
