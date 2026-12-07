<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import '../../charts/echarts-setup'
import { buildExpenseShareOption } from '../../charts/buildExpenseShareOption'
import { usePnl } from '../../composables/usePnl'
import { expenseShare } from '../../utils/finance'
import ChartCard from '../ChartCard.vue'

defineProps<{ loading?: boolean }>()

const { slices } = usePnl()
const points = computed(() => expenseShare(slices.value))
const isEmpty = computed(() => slices.value.length === 0)
const option = computed(() => buildExpenseShareOption(points.value))
</script>

<template>
  <ChartCard title="費用類型占比" :loading="loading" :empty="isEmpty">
    <VChart :option="option" autoresize />
  </ChartCard>
</template>
