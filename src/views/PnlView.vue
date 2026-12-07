<script setup lang="ts">
import { RouterLink } from 'vue-router'
import FilterBar from '../components/FilterBar.vue'
import KpiCard from '../components/KpiCard.vue'
import { useFilters } from '../composables/useFilters'
import { useOrders } from '../composables/useOrders'
import { usePnl } from '../composables/usePnl'
import { addDays } from '../utils/date'
import { buildCsvFilename, downloadCsv, toCsv } from '../utils/csv'
import { formatCurrency, formatPercent } from '../utils/format'
import type { PnlLine } from '../utils/finance'

const { items, rows, statement } = usePnl()
const { filters, filterQuery } = useFilters()
const { today } = useOrders()

function formatCell(line: PnlLine, value: number | null): string {
  if (value === null) return '-'
  return line.kind === 'ratio' ? formatPercent(value) : formatCurrency(value)
}

function lastDayOfMonth(month: string): string {
  const [y = 0, m = 1] = month.split('-').map(Number)
  const next = m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, '0')}-01`
  return addDays(next, -1)
}

/** 下鑽：到「成本與毛利」頁看該月份（與篩選區間相交的部分）的訂單成本明細 */
function monthLink(month: string) {
  const first = `${month}-01`
  const from = first > filters.value.from ? first : filters.value.from
  const lastDay = lastDayOfMonth(month)
  const to = lastDay < filters.value.to ? lastDay : filters.value.to
  return { path: '/costs', query: { ...filterQuery.value, from, to } }
}

function rowClass({ row }: { row: PnlLine }): string {
  return `pnl-${row.kind}${row.key === 'netProfit' ? ' pnl-net' : ''}`
}

function cellText(line: PnlLine, index: number | 'total'): string {
  return formatCell(line, index === 'total' ? line.total : (line.values[index] ?? null))
}

function negative(line: PnlLine, index: number | 'total'): boolean {
  const v = index === 'total' ? line.total : line.values[index]
  return line.key.endsWith('rofit') && v !== null && v !== undefined && v < 0
}

function exportCsv(): void {
  const { months, lines } = statement.value
  const headers = ['項目', ...months, '合計']
  const body = lines.map((l) => {
    const cell = (v: number | null): string | number =>
      v === null ? '-' : l.kind === 'ratio' ? formatPercent(v) : Math.round(v)
    return [l.label, ...l.values.map(cell), cell(l.total)]
  })
  downloadCsv(buildCsvFilename('pnl', today.value), toCsv(headers, body))
}
</script>

<template>
  <section>
    <h2>損益表</h2>
    <FilterBar hide-category />
    <p v-if="rows.length > 0" class="summary">
      涵蓋 {{ rows.length }} 筆有效訂單{{ filters.categories.length ? '（損益不分類別，類別篩選在此頁不套用）' : '' }}
    </p>
    <el-empty v-else description="沒有符合條件的訂單，請調整篩選條件" />
    <p class="note">
      每月一欄。營收與成本依訂單日期歸月，營運費用依「月份＋區域」並按篩選區間天數比例計入；合計欄為整段區間，比率以合計重算。
    </p>
    <div class="kpi-grid">
      <KpiCard v-for="item in items" :key="item.key" :item="item" />
    </div>

    <div class="bar">
      <h3 class="table-title">月度損益報表</h3>
      <el-button type="primary" :disabled="rows.length === 0" @click="exportCsv">匯出 CSV</el-button>
    </div>
    <el-table :data="statement.lines" :row-class-name="rowClass" class="pnl-table" border>
      <el-table-column label="項目" prop="label" min-width="120" fixed />
      <el-table-column v-for="(month, i) in statement.months" :key="month" min-width="130" align="right">
        <template #header>
          <RouterLink :to="monthLink(month)" title="到成本與毛利頁看該月明細">{{ month }}</RouterLink>
        </template>
        <template #default="{ row }">
          <span :class="{ neg: negative(row as PnlLine, i) }">{{ cellText(row as PnlLine, i) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="合計" min-width="140" align="right" fixed="right">
        <template #default="{ row }">
          <span :class="{ neg: negative(row as PnlLine, 'total') }">{{ cellText(row as PnlLine, 'total') }}</span>
        </template>
      </el-table-column>
    </el-table>
  </section>
</template>

<style scoped src="./dashboard.css"></style>
<style scoped>
.bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin: 24px 0 12px;
}
.bar .table-title {
  margin: 0;
}
.pnl-table {
  width: 100%;
}
.pnl-table :deep(.pnl-subtotal td) {
  font-weight: bold;
  background: #f5f7fa;
}
.pnl-table :deep(.pnl-ratio td) {
  color: #909399;
  font-style: italic;
}
.pnl-table :deep(.pnl-item td:first-child .cell) {
  padding-left: 24px;
}
.pnl-table :deep(.pnl-net td) {
  border-top: 2px solid #303133;
}
.neg {
  color: #f56c6c;
}
</style>
