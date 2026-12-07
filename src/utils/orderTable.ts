// 訂單明細頁用的純函式：搜尋文字、狀態篩選、檔名。排序、搜尋、CSV 欄位由 DataTable 與 utils/table.ts 負責。
import type { Order, OrderStatus } from '../data/types'
import { buildCsvFilename } from './csv'

/** 狀態多選（空 = 全部） */
export function filterOrdersByStatus(orders: readonly Order[], statuses: readonly OrderStatus[]): Order[] {
  return statuses.length === 0 ? [...orders] : orders.filter((o) => statuses.includes(o.status))
}

/** 關鍵字比對範圍：訂單編號、產品、業務員 */
export function orderSearchText(o: Order): string {
  return `${o.id} ${o.product} ${o.salesRep}`
}

/** reporthub-orders-YYYYMMDD.csv（today 為 "yyyy-MM-dd"） */
export function csvFilename(today: string): string {
  return buildCsvFilename('orders', today)
}
