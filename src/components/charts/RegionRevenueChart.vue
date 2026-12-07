<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import '../../charts/echarts-setup'
import { buildRegionRevenueOption } from '../../charts/buildRegionRevenueOption'
import { useFilters } from '../../composables/useFilters'
import { revenueByRegion } from '../../utils/aggregate'
import ChartCard from '../ChartCard.vue'

defineProps<{ loading?: boolean }>()

const { filteredOrders } = useFilters()

const points = computed(() => revenueByRegion(filteredOrders.value))
const isEmpty = computed(() => points.value.every((p) => p.value === 0))
const option = computed(() => buildRegionRevenueOption(points.value))
</script>

<template>
  <ChartCard title="區域營收" :loading="loading" :empty="isEmpty">
    <VChart :option="option" autoresize />
  </ChartCard>
</template>
