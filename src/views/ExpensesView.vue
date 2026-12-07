<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import DataTable from '../components/DataTable.vue'
import FilterBar from '../components/FilterBar.vue'
import KpiCard from '../components/KpiCard.vue'
import ExpenseShareChart from '../components/charts/ExpenseShareChart.vue'
import ExpenseStackChart from '../components/charts/ExpenseStackChart.vue'
import MonthlyPnlChart from '../components/charts/MonthlyPnlChart.vue'
import RegionPnlChart from '../components/charts/RegionPnlChart.vue'
import RoasChart from '../components/charts/RoasChart.vue'
import { EXPENSE_TYPES } from '../data/constants'
import { useFilters } from '../composables/useFilters'
import { useOrders } from '../composables/useOrders'
import { usePnl } from '../composables/usePnl'
import { buildCsvFilename } from '../utils/csv'
import { formatCurrency } from '../utils/format'
import type { ExpenseDetail, ExpenseMonthRow } from '../utils/finance'
import type { TableColumn } from '../utils/table'

const { items, rows, details, matrix } = usePnl()
const { today } = useOrders()

function period(d: ExpenseDetail): string {
  return `${d.expense.coveredFrom} ~ ${d.expense.coveredTo}`
}

const columns: TableColumn<ExpenseDetail>[] = [
  { prop: 'month', label: '月份', minWidth: 90, value: (d) => d.expense.month },
  { prop: 'region', label: '區域', minWidth: 80, value: (d) => d.expense.region },
  { prop: 'type', label: '費用類型', minWidth: 110, value: (d) => d.expense.type },
  { prop: 'amount', label: '金額', minWidth: 120, align: 'right', value: (d) => d.expense.amount, display: (d) => formatCurrency(d.expense.amount) },
  { prop: 'period', label: '涵蓋期間', minWidth: 200, value: (d) => d.expense.coveredFrom, display: period, csv: period },
  { prop: 'counted', label: '依篩選計入金額', minWidth: 140, align: 'right', value: (d) => d.counted, display: (d) => formatCurrency(d.counted), csv: (d) => Math.round(d.counted) },
]
const { filters } = useFilters()

// ───── 月份 × 費用類型匯總與下鑽 ─────
const matrixColumns: TableColumn<ExpenseMonthRow>[] = [
  { prop: 'month', label: '月份', minWidth: 90, value: (r) => r.month },
  ...EXPENSE_TYPES.map((t) => ({
    prop: t,
    label: t,
    minWidth: 110,
    align: 'right' as const,
    value: (r: ExpenseMonthRow) => r.byType[t],
    display: (r: ExpenseMonthRow) => formatCurrency(r.byType[t]),
    csv: (r: ExpenseMonthRow) => Math.round(r.byType[t]),
  })),
  {
    prop: 'total',
    label: '合計',
    minWidth: 120,
    align: 'right',
    value: (r) => r.total,
    display: (r) => formatCurrency(r.total),
    csv: (r) => Math.round(r.total),
  },
]

const matrixTotals = computed<Record<string, string>>(() => {
  const totals: Record<string, string> = {
    total: formatCurrency(matrix.value.reduce((s, r) => s + r.total, 0)),
  }
  for (const t of EXPENSE_TYPES) totals[t] = formatCurrency(matrix.value.reduce((s, r) => s + r.byType[t], 0))
  return totals
})

const detailKeyword = ref('')

/** 下鑽：以該月份搜尋下方費用明細並捲動過去 */
async function drillDown(row: ExpenseMonthRow): Promise<void> {
  detailKeyword.value = row.month
  await nextTick()
  document.getElementById('expense-detail')?.scrollIntoView({ behavior: 'smooth' })
}

const loading = ref(true)
onMounted(() => {
  requestAnimationFrame(() => {
    loading.value = false
  })
})
</script>

<template>
  <section>
    <h2>營運費用與淨利</h2>
    <FilterBar hide-category />
    <p v-if="rows.length > 0" class="summary">
      涵蓋 {{ rows.length }} 筆有效訂單{{ filters.categories.length ? '（營運費用不分類別，類別篩選在此頁不套用）' : '' }}
    </p>
    <el-empty v-else description="沒有符合條件的訂單，請調整篩選條件" />
    <p class="note">
      營運費用依「月份＋區域」與訂單串接，並按篩選區間的天數比例計算。淨利 ＝ 毛利 − 營運費用；ROAS ＝ 營收 ÷ 行銷廣告費。
    </p>
    <div class="kpi-grid">
      <KpiCard v-for="item in items" :key="item.key" :item="item" />
    </div>
    <div class="chart-grid">
      <MonthlyPnlChart class="span-2" :loading="loading" />
      <ExpenseStackChart :loading="loading" />
      <ExpenseShareChart :loading="loading" />
      <RegionPnlChart :loading="loading" />
      <RoasChart :loading="loading" />
    </div>
    <h3 class="table-title">費用匯總（月份 × 費用類型）</h3>
    <p class="note">金額為依篩選計入金額（與營運費用 KPI 同口徑）。點選任一列可在下方費用明細搜尋該月份。</p>
    <DataTable
      :rows="matrix"
      :columns="matrixColumns"
      :row-id="(r: ExpenseMonthRow) => r.month"
      :default-sort="{ prop: 'month', order: 'desc' }"
      :csv-name="buildCsvFilename('expense-summary', today)"
      unit="月份"
      :paged="false"
      :totals="matrixTotals"
      clickable
      @row-click="drillDown"
    />
    <h3 id="expense-detail" class="table-title">費用明細</h3>
    <DataTable
      v-model:keyword="detailKeyword"
      :rows="details"
      :columns="columns"
      :row-id="(d: ExpenseDetail) => d.expense.id"
      :default-sort="{ prop: 'month', order: 'desc' }"
      :csv-name="buildCsvFilename('expenses', today)"
      unit="費用"
      :search-text="(d: ExpenseDetail) => `${d.expense.month} ${d.expense.region} ${d.expense.type}`"
      search-placeholder="搜尋月份、區域、費用類型"
    />
  </section>
</template>

<style scoped src="./dashboard.css"></style>
