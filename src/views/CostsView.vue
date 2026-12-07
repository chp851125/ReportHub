<script setup lang="ts">
import { onMounted, ref } from 'vue'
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
import { useOrders } from '../composables/useOrders'
import { useProfit } from '../composables/useProfit'
import { buildCsvFilename } from '../utils/csv'
import { formatCurrency, formatPercent } from '../utils/format'
import type { CostedOrder } from '../utils/finance'
import type { TableColumn } from '../utils/table'

const { items, rows } = useProfit()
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
    <h3 class="table-title">訂單成本明細</h3>
    <DataTable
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
