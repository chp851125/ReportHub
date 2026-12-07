<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import '../../charts/echarts-setup'
import { buildRegionRadarOption } from '../../charts/buildRegionRadarOption'
import { useFilters } from '../../composables/useFilters'
import { regionMetrics } from '../../utils/aggregate'
import ChartCard from '../ChartCard.vue'

defineProps<{ loading?: boolean }>()

const { filteredOrders } = useFilters()

const data = computed(() => regionMetrics(filteredOrders.value))
const isEmpty = computed(() => data.value.every((r) => r.normalized.every((v) => v === 0)))
const option = computed(() => buildRegionRadarOption(data.value))
</script>

<template>
  <ChartCard title="區域指標對比" :loading="loading" :empty="isEmpty">
    <VChart :option="option" autoresize />
  </ChartCard>
</template>
