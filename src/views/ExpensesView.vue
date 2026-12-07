<script setup lang="ts">
import { onMounted, ref } from 'vue'
import FilterBar from '../components/FilterBar.vue'
import KpiCard from '../components/KpiCard.vue'
import ExpenseShareChart from '../components/charts/ExpenseShareChart.vue'
import ExpenseStackChart from '../components/charts/ExpenseStackChart.vue'
import MonthlyPnlChart from '../components/charts/MonthlyPnlChart.vue'
import RegionPnlChart from '../components/charts/RegionPnlChart.vue'
import RoasChart from '../components/charts/RoasChart.vue'
import { useFilters } from '../composables/useFilters'
import { usePnl } from '../composables/usePnl'

const { items, rows } = usePnl()
const { filters } = useFilters()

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
  </section>
</template>

<style scoped src="./dashboard.css"></style>
