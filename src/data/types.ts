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

/** 訂單成本（以 orderId 與 Order 一對一串接） */
export interface OrderCost {
  orderId: string
  /** 商品成本 = 數量 × 單位成本 */
  productCost: number
  /** 運費 */
  shippingCost: number
  /** 金流手續費 */
  paymentFee: number
}

export type ExpenseType = '行銷廣告' | '人事薪資' | '場地租金' | '倉儲物流' | '其他營運'

/** 營運費用（月 × 區域 × 費用類型；與訂單以月份＋區域串接） */
export interface Expense {
  id: string
  /** "yyyy-MM" */
  month: string
  region: Region
  type: ExpenseType
  amount: number
  /** 該月落在資料涵蓋期間內的第一天／最後一天（"yyyy-MM-dd"），金額只代表這段期間 */
  coveredFrom: string
  coveredTo: string
}
