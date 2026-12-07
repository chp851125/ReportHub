<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import DataTable from '../components/DataTable.vue'
import FilterBar from '../components/FilterBar.vue'
import KpiCard from '../components/KpiCard.vue'
import OrderCountSummary from '../components/OrderCountSummary.vue'
import SalesRepReturnChart from '../components/charts/SalesRepReturnChart.vue'
import SalesRepRevenueChart from '../components/charts/SalesRepRevenueChart.vue'
import { useFilters } from '../composables/useFilters'
import { useOrders } from '../composables/useOrders'
import { useSalesReps } from '../composables/useSalesReps'
import { buildCsvFilename } from '../utils/csv'
import { formatCurrency, formatPercent } from '../utils/format'
import type { SalesRepRow } from '../utils/salesRep'
import type { TableColumn } from '../utils/table'

const { items, rows } = useSalesReps()
const { filterQuery } = useFilters()
const { today } = useOrders()
const router = useRouter()

const money = (v: number | null): string => (v === null ? '-' : formatCurrency(v))
const percent = (v: number | null): string => (v === null ? '-' : formatPercent(v))

const columns: TableColumn<SalesRepRow>[] = [
  { prop: 'salesRep', label: '業務員', minWidth: 100, value: (r) => r.salesRep },
  { prop: 'orders', label: '訂單數', minWidth: 90, align: 'right', value: (r) => r.orders },
  { prop: 'revenue', label: '營收', minWidth: 120, align: 'right', value: (r) => r.revenue, display: (r) => formatCurrency(r.revenue) },
  { prop: 'averageOrderValue', label: '客單價', minWidth: 110, align: 'right', value: (r) => r.averageOrderValue ?? -1, display: (r) => money(r.averageOrderValue), csv: (r) => money(r.averageOrderValue) },
  { prop: 'returnRate', label: '退貨率', minWidth: 90, align: 'right', value: (r) => r.returnRate ?? -1, display: (r) => percent(r.returnRate), csv: (r) => percent(r.returnRate) },
  { prop: 'grossProfit', label: '毛利', minWidth: 120, align: 'right', value: (r) => r.grossProfit ?? -Infinity, display: (r) => money(r.grossProfit), csv: (r) => money(r.grossProfit) },
  { prop: 'margin', label: '毛利率', minWidth: 90, align: 'right', value: (r) => r.margin ?? -1, display: (r) => percent(r.margin), csv: (r) => percent(r.margin) },
]

/** 合計列：與 KPI 同口徑（總營收、毛利）；客單價、退貨率不能由各列加總，所以不列 */
const totals = computed<Record<string, string>>(() => {
  const all = rows.value
  const revenue = all.reduce((s, r) => s + r.revenue, 0)
  const profit = all.reduce((s, r) => s + (r.grossProfit ?? 0), 0)
  const orders = all.reduce((s, r) => s + r.orders, 0)
  return {
    orders: String(orders),
    revenue: formatCurrency(revenue),
    averageOrderValue: orders === 0 ? '-' : formatCurrency(revenue / orders),
    returnRate: '',
    grossProfit: formatCurrency(profit),
    margin: revenue === 0 ? '-' : formatPercent(profit / revenue),
  }
})

/** 下鑽：帶著目前篩選跳到訂單明細，並以業務員姓名搜尋 */
function drillDown(row: SalesRepRow): void {
  void router.push({ path: '/orders', query: { ...filterQuery.value, keyword: row.salesRep } })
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
    <h2>業務績效</h2>
    <FilterBar />
    <OrderCountSummary />
    <p class="note">營收、訂單數、客單價、毛利只計有效訂單（非已取消、非已退貨）；退貨率 ＝ 已退貨 ÷（已出貨＋已完成＋已退貨）。</p>
    <div class="kpi-grid">
      <KpiCard v-for="item in items" :key="item.key" :item="item" />
    </div>
    <div class="chart-grid">
      <SalesRepRevenueChart :loading="loading" />
      <SalesRepReturnChart :loading="loading" />
    </div>
    <h3 class="table-title">業務員績效</h3>
    <p class="note">點選任一列可下鑽到訂單明細，並搜尋該業務員的訂單（保留目前篩選，含所有狀態）。</p>
    <DataTable
      :rows="rows"
      :columns="columns"
      :row-id="(r: SalesRepRow) => r.salesRep"
      :default-sort="{ prop: 'revenue', order: 'desc' }"
      :csv-name="buildCsvFilename('sales-reps', today)"
      unit="位業務員"
      :paged="false"
      :totals="totals"
      clickable
      @row-click="drillDown"
    />
  </section>
</template>

<style scoped src="./dashboard.css"></style>
