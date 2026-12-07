import type { Category, ExpenseType, OrderStatus, ProductDef, Region } from './types'

export const REGIONS: readonly Region[] = ['北部', '中部', '南部', '東部']

/** 各區域下單權重 */
export const REGION_WEIGHTS: Record<Region, number> = {
  北部: 0.38,
  中部: 0.22,
  南部: 0.27,
  東部: 0.13,
}

export const CATEGORIES: readonly Category[] = [
  '3C 電子',
  '居家生活',
  '服飾配件',
  '美妝保養',
  '食品飲料',
]

/** 各類別下單權重 */
export const CATEGORY_WEIGHTS: Record<Category, number> = {
  '3C 電子': 0.25,
  居家生活: 0.22,
  服飾配件: 0.22,
  美妝保養: 0.17,
  食品飲料: 0.14,
}

/** 每類 3 個產品；各類別單價範圍不同 */
export const PRODUCTS: Record<Category, readonly ProductDef[]> = {
  '3C 電子': [
    { name: '藍牙耳機', minPrice: 1200, maxPrice: 4500, weight: 0.45 },
    { name: '智慧手錶', minPrice: 3000, maxPrice: 9000, weight: 0.35 },
    { name: '輕薄筆電', minPrice: 22000, maxPrice: 48000, weight: 0.2, maxQuantity: 1 },
  ],
  居家生活: [
    { name: '香氛蠟燭', minPrice: 300, maxPrice: 900, weight: 0.4 },
    { name: '收納組', minPrice: 400, maxPrice: 1500, weight: 0.4 },
    { name: '空氣清淨機', minPrice: 3500, maxPrice: 9000, weight: 0.2 },
  ],
  服飾配件: [
    { name: '圓領 T 恤', minPrice: 400, maxPrice: 1200, weight: 0.4 },
    { name: '牛仔褲', minPrice: 900, maxPrice: 2500, weight: 0.35 },
    { name: '運動鞋', minPrice: 1800, maxPrice: 4500, weight: 0.25 },
  ],
  美妝保養: [
    { name: '保濕精華液', minPrice: 600, maxPrice: 2200, weight: 0.35 },
    { name: '防曬乳', minPrice: 300, maxPrice: 800, weight: 0.4 },
    { name: '面膜組', minPrice: 200, maxPrice: 700, weight: 0.25 },
  ],
  食品飲料: [
    { name: '精品咖啡豆', minPrice: 350, maxPrice: 900, weight: 0.35 },
    { name: '零食禮盒', minPrice: 300, maxPrice: 1000, weight: 0.4 },
    { name: '氣泡水箱', minPrice: 250, maxPrice: 600, weight: 0.25 },
  ],
}

/** 8 位虛構業務員 */
export const SALES_REPS: readonly string[] = [
  '陳怡君',
  '林志豪',
  '黃雅婷',
  '張家銘',
  '李佩珊',
  '王建宏',
  '吳宜蓁',
  '劉俊廷',
]

export const ORDER_STATUSES: readonly OrderStatus[] = [
  'Cancelled',
  'Paid',
  'Shipped',
  'Completed',
  'Returned',
]

export const STATUS_LABELS: Record<OrderStatus, string> = {
  Cancelled: '已取消',
  Paid: '已付款',
  Shipped: '已出貨',
  Completed: '已完成',
  Returned: '已退貨',
}

/** 整體目標狀態占比（產生器依此抽樣，驗證容許誤差見 validate.ts） */
export const STATUS_TARGET_RATIO: Record<OrderStatus, number> = {
  Completed: 0.7,
  Shipped: 0.1,
  Paid: 0.08,
  Cancelled: 0.07,
  Returned: 0.05,
}

/** 本月達成率（Gauge）使用的月目標：NT$ 3,000,000 */
export const MONTHLY_TARGET = 3_000_000

/** 每小時（0–23）下單權重：12–13 點、20–22 點為尖峰 */
export const HOUR_WEIGHTS: readonly number[] = [
  1, 0.5, 0.3, 0.2, 0.2, 0.3, 0.8, 1.5, 2, 3, 3.5, 4, 7, 7, 4, 3.5, 3.5, 4, 4.5, 5, 8, 9, 8, 3,
]

/** 數量 1–5 的加權（索引 0 對應數量 1） */
export const QUANTITY_WEIGHTS: readonly number[] = [0.5, 0.25, 0.13, 0.07, 0.05]

/** 產生資料的筆數與涵蓋天數（含今天） */
export const TOTAL_ORDERS = 900
export const HISTORY_DAYS = 365

/** 單位成本占單價的比例（依產品；每筆訂單另有 ±5% 浮動） */
export const PRODUCT_COST_RATIO: Record<string, number> = {
  藍牙耳機: 0.62,
  智慧手錶: 0.68,
  輕薄筆電: 0.82,
  香氛蠟燭: 0.38,
  收納組: 0.45,
  空氣清淨機: 0.66,
  '圓領 T 恤': 0.35,
  牛仔褲: 0.48,
  運動鞋: 0.58,
  保濕精華液: 0.3,
  防曬乳: 0.33,
  面膜組: 0.36,
  精品咖啡豆: 0.52,
  零食禮盒: 0.55,
  氣泡水箱: 0.7,
}

/** 運費：每筆基本費＋每件加收（依類別） */
export const SHIPPING_FEE: Record<Category, { base: number; perUnit: number }> = {
  '3C 電子': { base: 80, perUnit: 20 },
  居家生活: { base: 120, perUnit: 40 },
  服飾配件: { base: 70, perUnit: 10 },
  美妝保養: { base: 60, perUnit: 8 },
  食品飲料: { base: 100, perUnit: 30 },
}

/** 金流手續費率 */
export const PAYMENT_FEE_RATE = 0.022

export const EXPENSE_TYPES: readonly ExpenseType[] = [
  '行銷廣告',
  '人事薪資',
  '場地租金',
  '倉儲物流',
  '其他營運',
]

/** 每月固定費用（整月金額，依區域）；資料期間不足一個月時按天數比例計 */
export const MONTHLY_PERSONNEL: Record<Region, number> = { 北部: 6500, 中部: 3500, 南部: 4200, 東部: 1800 }
export const MONTHLY_RENT: Record<Region, number> = { 北部: 2400, 中部: 1200, 南部: 1500, 東部: 600 }
export const MONTHLY_OTHER: Record<Region, number> = { 北部: 1200, 中部: 700, 南部: 800, 東部: 300 }

/** 倉儲物流：每筆訂單（含取消）處理費 */
export const WAREHOUSE_FEE_PER_ORDER = 40
/** 行銷廣告占該區當月有效營收的比例範圍 */
export const MARKETING_RATIO_MIN = 0.12
export const MARKETING_RATIO_MAX = 0.2
