<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import '../../charts/echarts-setup'
import { buildCategoryShareOption } from '../../charts/buildCategoryShareOption'
import { useFilters } from '../../composables/useFilters'
import { revenueByCategory } from '../../utils/aggregate'
import ChartCard from '../ChartCard.vue'

defineProps<{ loading?: boolean }>()

const { filteredOrders } = useFilters()

const points = computed(() => revenueByCategory(filteredOrders.value))
const isEmpty = computed(() => points.value.every((p) => p.value === 0))
const option = computed(() => buildCategoryShareOption(points.value))
</script>

<template>
  <ChartCard title="類別占比" :loading="loading" :empty="isEmpty">
    <VChart :option="option" autoresize />
  </ChartCard>
</template>
