<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import '../../charts/echarts-setup'
import { buildMonthlyPnlOption } from '../../charts/buildMonthlyPnlOption'
import { usePnl } from '../../composables/usePnl'
import { useFilters } from '../../composables/useFilters'
import { monthlyPnl } from '../../utils/finance'
import ChartCard from '../ChartCard.vue'

defineProps<{ loading?: boolean }>()

const { rows, slices } = usePnl()
const { filters } = useFilters()

const points = computed(() => monthlyPnl(rows.value, slices.value, filters.value))
const isEmpty = computed(() => rows.value.length === 0)
const option = computed(() => buildMonthlyPnlOption(points.value))
</script>

<template>
  <ChartCard title="月度損益（毛利、營運費用、淨利）" :loading="loading" :empty="isEmpty">
    <VChart :option="option" autoresize />
  </ChartCard>
</template>
