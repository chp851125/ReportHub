export type Region = '北部' | '中部' | '南部' | '東部'

export type Category = '3C 電子' | '居家生活' | '服飾配件' | '美妝保養' | '食品飲料'

export type OrderStatus = 'Cancelled' | 'Paid' | 'Shipped' | 'Completed' | 'Returned'

export interface Order {
  /** 如 "ORD-000123" */
  id: string
  /** 本地時間字串 "yyyy-MM-ddTHH:mm:ss"，不帶時區 */
  orderedAt: string
  /** "yyyy-MM-dd" */
  orderDate: string
  region: Region
  category: Category
  product: string
  salesRep: string
  quantity: number
  unitPrice: number
  /** = quantity × unitPrice */
  amount: number
  status: OrderStatus
}

export interface ProductDef {
  name: string
  /** 單價下限（含） */
  minPrice: number
  /** 單價上限（含） */
  maxPrice: number
  /** 被選中的相對權重 */
  weight: number
  /** 單筆最大數量（未指定為 5） */
  maxQuantity?: number
}

export interface ValidationResult {
  name: string
  passed: boolean
  detail: string
}
