<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import '../../charts/echarts-setup'
import { buildProfitTrendOption } from '../../charts/buildProfitTrendOption'
import { useProfit } from '../../composables/useProfit'
import { useFilters } from '../../composables/useFilters'
import { GRANULARITY_LABELS, trendGranularity } from '../../utils/date'
import { profitTrend } from '../../utils/finance'
import ChartCard from '../ChartCard.vue'

defineProps<{ loading?: boolean }>()

const { rows } = useProfit()
const { filters } = useFilters()

const granularity = computed(() => trendGranularity(filters.value))
const points = computed(() => profitTrend(rows.value, filters.value, granularity.value))
const isEmpty = computed(() => rows.value.length === 0)
const option = computed(() => buildProfitTrendOption(points.value, granularity.value))
const title = computed(() => `毛利趨勢（${GRANULARITY_LABELS[granularity.value]}）`)
</script>

<template>
  <ChartCard :title="title" :loading="loading" :empty="isEmpty">
    <VChart :option="option" autoresize />
  </ChartCard>
</template>
