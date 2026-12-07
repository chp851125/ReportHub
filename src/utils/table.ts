// 資料表共用的純函式與型別（排序、搜尋、欄位定義）。不依賴 Vue。
export type SortOrder = 'asc' | 'desc'

/** DataTable 的欄位定義 */
export interface TableColumn<T> {
  /** 欄位識別（也是排序識別與具名插槽 `cell-<prop>` 的名稱） */
  prop: string
  label: string
  minWidth?: number
  align?: 'left' | 'right'
  /** 排序用的原始值；預設也是 CSV 與畫面顯示的來源 */
  value: (row: T) => string | number
  /** 畫面顯示文字（預設為 value） */
  display?: (row: T) => string
  /** CSV 輸出值（預設為 value） */
  csv?: (row: T) => string | number
}

/** 排序全部資料（不修改輸入）；同值以 tieBreak 作次要排序，確保分頁穩定 */
export function sortRows<T>(
  rows: readonly T[],
  getValue: (row: T) => string | number,
  order: SortOrder,
  tieBreak: (row: T) => string,
): T[] {
  const dir = order === 'asc' ? 1 : -1
  return [...rows].sort((a, b) => {
    const av = getValue(a)
    const bv = getValue(b)
    const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv), 'zh-Hant')
    return cmp !== 0 ? cmp * dir : tieBreak(a).localeCompare(tieBreak(b))
  })
}

/** 關鍵字搜尋（不分大小寫；空白關鍵字回傳全部） */
export function searchRows<T>(rows: readonly T[], keyword: string, searchText: (row: T) => string): T[] {
  const kw = keyword.trim().toLowerCase()
  return kw === '' ? [...rows] : rows.filter((r) => searchText(r).toLowerCase().includes(kw))
}
