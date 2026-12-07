<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import '../../charts/echarts-setup'
import { buildRegionPnlOption } from '../../charts/buildRegionPnlOption'
import { usePnl } from '../../composables/usePnl'
import { pnlByRegion } from '../../utils/finance'
import ChartCard from '../ChartCard.vue'

defineProps<{ loading?: boolean }>()

const { rows, slices } = usePnl()
const points = computed(() => pnlByRegion(rows.value, slices.value))
const isEmpty = computed(() => rows.value.length === 0)
const option = computed(() => buildRegionPnlOption(points.value))
</script>

<template>
  <ChartCard title="區域損益" :loading="loading" :empty="isEmpty">
    <VChart :option="option" autoresize />
  </ChartCard>
</template>
