<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import '../../charts/echarts-setup'
import { buildRevenueTrendOption } from '../../charts/buildRevenueTrendOption'
import { useFilters } from '../../composables/useFilters'
import { revenueTrend } from '../../utils/aggregate'
import { GRANULARITY_LABELS, trendGranularity } from '../../utils/date'
import ChartCard from '../ChartCard.vue'

defineProps<{ loading?: boolean }>()

const { filters, filteredOrders } = useFilters()

const granularity = computed(() => trendGranularity(filters.value))
const points = computed(() => revenueTrend(filteredOrders.value, filters.value, granularity.value))
const isEmpty = computed(() => points.value.every((p) => p.value === 0))
const option = computed(() => buildRevenueTrendOption(points.value, granularity.value))
const title = computed(() => `營收趨勢（${GRANULARITY_LABELS[granularity.value]}）`)
</script>

<template>
  <ChartCard :title="title" :loading="loading" :empty="isEmpty">
    <VChart :option="option" autoresize />
  </ChartCard>
</template>
