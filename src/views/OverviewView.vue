<script setup lang="ts">
import FilterBar from '../components/FilterBar.vue'
import KpiCard from '../components/KpiCard.vue'
import OrderCountSummary from '../components/OrderCountSummary.vue'
import CategoryShareChart from '../components/charts/CategoryShareChart.vue'
import RegionRevenueChart from '../components/charts/RegionRevenueChart.vue'
import RevenueTrendChart from '../components/charts/RevenueTrendChart.vue'
import { useKpi } from '../composables/useKpi'

const { items } = useKpi()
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
      <RevenueTrendChart class="span-2" />
      <RegionRevenueChart />
      <CategoryShareChart />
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

@media (max-width: 768px) {
  .chart-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .span-2 {
    grid-column: span 1;
  }
}
</style>
