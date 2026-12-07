// 顯示格式工具（純函式）。

/** 金額：NT$ 千分位，無小數 */
export function formatCurrency(value: number): string {
  return `NT$ ${Math.round(value).toLocaleString('en-US')}`
}

/** 圖表座標軸用的精簡金額：≥ 1 萬以「萬」表示 */
export function formatCompactCurrency(value: number): string {
  if (Math.abs(value) >= 10_000) return `${Math.round((value / 10_000) * 10) / 10} 萬`
  return String(value)
}

/** 百分比，保留 1 位小數（ratio 0.123 → "12.3%"） */
export function formatPercent(ratio: number): string {
  return `${(ratio * 100).toFixed(1)}%`
}
