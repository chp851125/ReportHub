// 日期工具：全部以 "yyyy-MM-dd" 本地日期字串運算。
// 內部以 Date.UTC 換算「天序號」，只做整數天數加減，不受執行環境時區影響。
// 純函式、不依賴 Vue。

const MS_PER_DAY = 86_400_000

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

/** 本地時間的 Date 轉成 "yyyy-MM-dd" */
export function formatLocalDate(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

/** 執行當天（本地時間）的 "yyyy-MM-dd" */
export function todayString(): string {
  return formatLocalDate(new Date())
}

/** "yyyy-MM-dd" → 天序號（1970-01-01 為 0） */
export function toDayNumber(date: string): number {
  const [y = 0, m = 1, d = 1] = date.split('-').map(Number)
  return Math.round(Date.UTC(y, m - 1, d) / MS_PER_DAY)
}

/** 天序號 → "yyyy-MM-dd" */
export function fromDayNumber(n: number): string {
  const d = new Date(n * MS_PER_DAY)
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`
}

export function addDays(date: string, days: number): string {
  return fromDayNumber(toDayNumber(date) + days)
}

/** a − b 的天數差（a 晚於 b 為正） */
export function diffDays(a: string, b: string): number {
  return toDayNumber(a) - toDayNumber(b)
}

/** 星期幾：0 = 週日 … 6 = 週六 */
export function dayOfWeek(date: string): number {
  return (((toDayNumber(date) + 4) % 7) + 7) % 7
}

/** 是否為合法的 "yyyy-MM-dd" */
export function isValidDateString(date: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && fromDayNumber(toDayNumber(date)) === date
}
