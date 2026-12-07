<script setup lang="ts">
import FilterBar from '../components/FilterBar.vue'
import KpiCard from '../components/KpiCard.vue'
import OrderCountSummary from '../components/OrderCountSummary.vue'
import CategoryShareChart from '../components/charts/CategoryShareChart.vue'
import RegionRevenueChart from '../components/charts/RegionRevenueChart.vue'
import RevenueTrendChart from '../components/charts/RevenueTrendChart.vue'
import AmountQuantityChart from '../components/charts/AmountQuantityChart.vue'
import CategoryProductChart from '../components/charts/CategoryProductChart.vue'
import MonthGaugeChart from '../components/charts/MonthGaugeChart.vue'
import RegionCategoryChart from '../components/charts/RegionCategoryChart.vue'
import RegionRadarChart from '../components/charts/RegionRadarChart.vue'
import StatusFunnelChart from '../components/charts/StatusFunnelChart.vue'
import WeekdayHourChart from '../components/charts/WeekdayHourChart.vue'
import { onMounted, ref } from 'vue'
import { useKpi } from '../composables/useKpi'

const { items } = useKpi()

// 首次載入：先讓卡片顯示 loading，圖表於下一個畫面更新後才顯示
const loading = ref(true)
onMounted(() => {
  requestAnimationFrame(() => {
    loading.value = false
  })
})
</script>

<template>
  <section>
    <h2>總覽</h2>
    <FilterBar />
    <OrderCountSummary />
    <div class="kpi-grid">
      <KpiCard v-for="item in items" :key="item.key" :item="item" />
    </div>
    <div class="chart-grid">
      <RevenueTrendChart class="span-2" :loading="loading" />
      <RegionRevenueChart :loading="loading" />
      <RegionCategoryChart :loading="loading" />
      <CategoryShareChart :loading="loading" />
      <CategoryProductChart :loading="loading" />
      <WeekdayHourChart :loading="loading" />
      <AmountQuantityChart :loading="loading" />
      <StatusFunnelChart :loading="loading" />
      <MonthGaugeChart :loading="loading" />
      <RegionRadarChart class="span-2" :loading="loading" />
    </div>
  </section>
</template>

<style scoped>
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin: 16px 0;
}

.chart-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.span-2 {
  grid-column: span 2;
}

@media (max-width: 767px) {
  .kpi-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .chart-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .span-2 {
    grid-column: span 1;
  }
}
</style>
