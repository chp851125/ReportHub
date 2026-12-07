<script setup lang="ts">
import { onMounted, ref } from 'vue'
import FilterBar from '../components/FilterBar.vue'
import KpiCard from '../components/KpiCard.vue'
import OrderCountSummary from '../components/OrderCountSummary.vue'
import CategoryMarginChart from '../components/charts/CategoryMarginChart.vue'
import CostStructureChart from '../components/charts/CostStructureChart.vue'
import MarginHeatmapChart from '../components/charts/MarginHeatmapChart.vue'
import ProductMarginScatterChart from '../components/charts/ProductMarginScatterChart.vue'
import ProductProfitChart from '../components/charts/ProductProfitChart.vue'
import ProfitTrendChart from '../components/charts/ProfitTrendChart.vue'
import { useProfit } from '../composables/useProfit'

const { items } = useProfit()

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
  </section>
</template>

<style scoped src="./dashboard.css"></style>
