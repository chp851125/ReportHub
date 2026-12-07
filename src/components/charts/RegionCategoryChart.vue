<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import '../../charts/echarts-setup'
import { buildRegionCategoryOption } from '../../charts/buildRegionCategoryOption'
import { useFilters } from '../../composables/useFilters'
import { revenueByRegionCategory } from '../../utils/aggregate'
import ChartCard from '../ChartCard.vue'

defineProps<{ loading?: boolean }>()

const { filteredOrders } = useFilters()

const data = computed(() => revenueByRegionCategory(filteredOrders.value))
const isEmpty = computed(() => data.value.series.every((s) => s.values.every((v) => v === 0)))
const option = computed(() => buildRegionCategoryOption(data.value))
</script>

<template>
  <ChartCard title="區域×類別營收" :loading="loading" :empty="isEmpty">
    <VChart :option="option" autoresize />
  </ChartCard>
</template>
