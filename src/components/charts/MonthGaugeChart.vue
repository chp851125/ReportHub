<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import '../../charts/echarts-setup'
import { buildMonthGaugeOption } from '../../charts/buildMonthGaugeOption'
import { MONTHLY_TARGET } from '../../data/constants'
import { useOrders } from '../../composables/useOrders'
import { monthProgress } from '../../utils/aggregate'
import ChartCard from '../ChartCard.vue'

defineProps<{ loading?: boolean }>()

// R5：使用全部訂單（不套用任何篩選）
const { orders, today } = useOrders()

const progress = computed(() => monthProgress(orders.value, today.value, MONTHLY_TARGET))
const option = computed(() => buildMonthGaugeOption(progress.value))
</script>

<template>
  <ChartCard title="本月達成率（不受篩選影響）" :loading="loading">
    <VChart :option="option" autoresize />
  </ChartCard>
</template>
