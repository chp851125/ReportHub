<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import '../../charts/echarts-setup'
import { buildRoasOption } from '../../charts/buildRoasOption'
import { usePnl } from '../../composables/usePnl'
import { pnlByRegion } from '../../utils/finance'
import ChartCard from '../ChartCard.vue'

defineProps<{ loading?: boolean }>()

const { rows, slices } = usePnl()
const points = computed(() => pnlByRegion(rows.value, slices.value))
const isEmpty = computed(() => points.value.every((p) => p.roas === null))
const option = computed(() => buildRoasOption(points.value))
</script>

<template>
  <ChartCard title="各區行銷 ROAS（營收 ÷ 行銷廣告費）" :loading="loading" :empty="isEmpty">
    <VChart :option="option" autoresize />
  </ChartCard>
</template>
