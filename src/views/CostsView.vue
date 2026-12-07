<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import DataTable from '../components/DataTable.vue'
import FilterBar from '../components/FilterBar.vue'
import KpiCard from '../components/KpiCard.vue'
import OrderCountSummary from '../components/OrderCountSummary.vue'
import CategoryMarginChart from '../components/charts/CategoryMarginChart.vue'
import CostStructureChart from '../components/charts/CostStructureChart.vue'
import MarginHeatmapChart from '../components/charts/MarginHeatmapChart.vue'
import ProductMarginScatterChart from '../components/charts/ProductMarginScatterChart.vue'
import ProductProfitChart from '../components/charts/ProductProfitChart.vue'
import ProfitTrendChart from '../components/charts/ProfitTrendChart.vue'
import { useFilters } from '../composables/useFilters'
import { useOrders } from '../composables/useOrders'
import { useProfit } from '../composables/useProfit'
import { buildCsvFilename } from '../utils/csv'
import { formatCurrency, formatPercent } from '../utils/format'
import type { CostedOrder, ProfitDimension, ProfitSummaryRow } from '../utils/finance'
import type { Category, Region } from '../data/types'
import type { TableColumn } from '../utils/table'

const { items, rows, byProduct, byCategory, byRegion } = useProfit()
const { update } = useFilters()
const { today } = useOrders()

function margin(r: CostedOrder): string {
  return r.order.amount === 0 ? '-' : formatPercent(r.grossProfit / r.order.amount)
}

const columns: TableColumn<CostedOrder>[] = [
  { prop: 'id', label: '訂單編號', minWidth: 120, value: (r) => r.order.id },
  { prop: 'orderDate', label: '日期', minWidth: 110, value: (r) => r.order.orderedAt, display: (r) => r.order.orderDate, csv: (r) => r.order.orderDate },
  { prop: 'region', label: '區域', minWidth: 80, value: (r) => r.order.region },
  { prop: 'product', label: '產品', minWidth: 120, value: (r) => r.order.product },
  { prop: 'revenue', label: '營收', minWidth: 120, align: 'right', value: (r) => r.order.amount, display: (r) => formatCurrency(r.order.amount) },
  { prop: 'productCost', label: '商品成本', minWidth: 120, align: 'right', value: (r) => r.productCost, display: (r) => formatCurrency(r.productCost) },
  { prop: 'shippingCost', label: '運費', minWidth: 100, align: 'right', value: (r) => r.shippingCost, display: (r) => formatCurrency(r.shippingCost) },
  { prop: 'paymentFee', label: '手續費', minWidth: 100, align: 'right', value: (r) => r.paymentFee, display: (r) => formatCurrency(r.paymentFee) },
  { prop: 'grossProfit', label: '毛利', minWidth: 120, align: 'right', value: (r) => r.grossProfit, display: (r) => formatCurrency(r.grossProfit) },
  { prop: 'margin', label: '毛利率', minWidth: 90, align: 'right', value: (r) => (r.order.amount === 0 ? 0 : r.grossProfit / r.order.amount), display: margin, csv: margin },
]

// ───── 毛利匯總與下鑽 ─────
const dimension = ref<ProfitDimension>('product')
const DIMENSIONS: { name: ProfitDimension; label: string }[] = [
  { name: 'product', label: '依產品' },
  { name: 'category', label: '依類別' },
  { name: 'region', label: '依區域' },
]
const DIMENSION_LABEL: Record<ProfitDimension, string> = { product: '產品', category: '類別', region: '區域' }
const summaryData = computed(() =>
  dimension.value === 'product' ? byProduct.value : dimension.value === 'category' ? byCategory.value : byRegion.value,
)

function summaryMargin(r: ProfitSummaryRow): string {
  return r.margin === null ? '-' : formatPercent(r.margin)
}

const summaryColumns = computed<TableColumn<ProfitSummaryRow>[]>(() => [
  { prop: 'key', label: DIMENSION_LABEL[dimension.value], minWidth: 120, value: (r) => r.key },
  ...(dimension.value === 'product'
    ? [{ prop: 'category', label: '類別', minWidth: 100, value: (r: ProfitSummaryRow) => r.category ?? '' }]
    : []),
  { prop: 'orders', label: '訂單數', minWidth: 90, align: 'right', value: (r) => r.orders },
  { prop: 'revenue', label: '營收', minWidth: 120, align: 'right', value: (r) => r.revenue, display: (r) => formatCurrency(r.revenue) },
  { prop: 'totalCost', label: '總成本', minWidth: 120, align: 'right', value: (r) => r.totalCost, display: (r) => formatCurrency(r.totalCost) },
  { prop: 'grossProfit', label: '毛利', minWidth: 120, align: 'right', value: (r) => r.grossProfit, display: (r) => formatCurrency(r.grossProfit) },
  { prop: 'margin', label: '毛利率', minWidth: 90, align: 'right', value: (r) => r.margin ?? -1, display: summaryMargin, csv: summaryMargin },
])

const summaryTotals = computed<Record<string, string>>(() => {
  const all = summaryData.value
  const revenue = all.reduce((s, r) => s + r.revenue, 0)
  const profit = all.reduce((s, r) => s + r.grossProfit, 0)
  return {
    orders: String(all.reduce((s, r) => s + r.orders, 0)),
    revenue: formatCurrency(revenue),
    totalCost: formatCurrency(all.reduce((s, r) => s + r.totalCost, 0)),
    grossProfit: formatCurrency(profit),
    margin: revenue === 0 ? '-' : formatPercent(profit / revenue),
  }
})

const detailKeyword = ref('')

/** 下鑽：區域／類別列 → 套用為全域篩選；產品列 → 以產品名稱搜尋明細。最後捲動到明細表 */
async function drillDown(row: ProfitSummaryRow): Promise<void> {
  if (dimension.value === 'region') await update({ regions: [row.key as Region] })
  else if (dimension.value === 'category') await update({ categories: [row.key as Category] })
  else detailKeyword.value = row.key
  await nextTick()
  document.getElementById('order-cost-detail')?.scrollIntoView({ behavior: 'smooth' })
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
    <h2>成本與毛利</h2>
    <FilterBar />
    <OrderCountSummary />
    <p class="note">成本資料以訂單編號串接訂單；只計有效訂單（非已取消、非已退貨）。毛利 ＝ 營收 − 商品成本 − 運費 − 金流手續費。</p>
    <div class="kpi-grid">
      <KpiCard v-for="item in items" :key="item.key" :item="item" />
    </div>
    <div class="chart-grid">
      <ProfitTrendChart class="span-2" :loading="loading" />
      <CostStructureChart :loading="loading" />
      <CategoryMarginChart :loading="loading" />
      <ProductProfitChart :loading="loading" />
      <ProductMarginScatterChart :loading="loading" />
      <MarginHeatmapChart class="span-2" :loading="loading" />
    </div>
    <h3 class="table-title">毛利匯總</h3>
    <p class="note">點選任一列可下鑽：區域、類別會套用成全域篩選，產品會在下方明細搜尋該產品。</p>
    <el-tabs v-model="dimension" class="summary-tabs">
      <el-tab-pane v-for="d in DIMENSIONS" :key="d.name" :label="d.label" :name="d.name" />
    </el-tabs>
    <DataTable
      :key="dimension"
      :rows="summaryData"
      :columns="summaryColumns"
      :row-id="(r: ProfitSummaryRow) => r.key"
      :default-sort="{ prop: 'grossProfit', order: 'desc' }"
      :csv-name="buildCsvFilename(`cost-summary-${dimension}`, today)"
      :unit="DIMENSION_LABEL[dimension]"
      :paged="false"
      :totals="summaryTotals"
      clickable
      @row-click="drillDown"
    />
    <h3 id="order-cost-detail" class="table-title">訂單成本明細</h3>
    <DataTable
      v-model:keyword="detailKeyword"
      :rows="rows"
      :columns="columns"
      :row-id="(r: CostedOrder) => r.order.id"
      :default-sort="{ prop: 'orderDate', order: 'desc' }"
      :csv-name="buildCsvFilename('order-costs', today)"
      unit="訂單"
      :search-text="(r: CostedOrder) => `${r.order.id} ${r.order.product} ${r.order.region} ${r.order.category}`"
      search-placeholder="搜尋訂單編號、產品、區域、類別"
    />
  </section>
</template>

<style scoped src="./dashboard.css"></style>
