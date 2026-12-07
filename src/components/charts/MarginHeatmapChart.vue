<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import '../../charts/echarts-setup'
import { buildMarginHeatmapOption } from '../../charts/buildMarginHeatmapOption'
import { useProfit } from '../../composables/useProfit'
import { marginByRegionCategory } from '../../utils/finance'
import ChartCard from '../ChartCard.vue'

defineProps<{ loading?: boolean }>()

const { rows } = useProfit()
const cells = computed(() => marginByRegionCategory(rows.value))
const isEmpty = computed(() => rows.value.length === 0)
const option = computed(() => buildMarginHeatmapOption(cells.value))
</script>

<template>
  <ChartCard title="區域×類別毛利率" :loading="loading" :empty="isEmpty">
    <VChart :option="option" autoresize />
  </ChartCard>
</template>
