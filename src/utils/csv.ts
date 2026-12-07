// CSV 工具（純函式，不依賴 Vue）。

const BOM = '﻿'

/** 單一欄位跳脫：含逗號、雙引號、換行（CR／LF）時以雙引號包起來，內部雙引號重複一次 */
export function escapeCsvCell(value: string | number): string {
  const text = String(value)
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

/** 產生 CSV 文字（含 UTF-8 BOM，列以 CRLF 分隔） */
export function toCsv(headers: readonly string[], rows: readonly (readonly (string | number)[])[]): string {
  const lines = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(','))
  return BOM + lines.join('\r\n') + '\r\n'
}

/** 觸發瀏覽器下載 */
export function downloadCsv(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

/** reporthub-<name>-YYYYMMDD.csv（today 為 "yyyy-MM-dd"） */
export function buildCsvFilename(name: string, today: string): string {
  return `reporthub-${name}-${today.replace(/-/g, '')}.csv`
}
