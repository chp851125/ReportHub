<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import '../../charts/echarts-setup'
import { buildStatusFunnelOption } from '../../charts/buildStatusFunnelOption'
import { useFilters } from '../../composables/useFilters'
import { statusFunnel } from '../../utils/aggregate'
import ChartCard from '../ChartCard.vue'

defineProps<{ loading?: boolean }>()

const { filteredOrders } = useFilters()

const data = computed(() => statusFunnel(filteredOrders.value))
const isEmpty = computed(() => (data.value[0]?.value ?? 0) === 0)
const option = computed(() => buildStatusFunnelOption(data.value))
</script>

<template>
  <ChartCard title="訂單狀態流程" :loading="loading" :empty="isEmpty">
    <VChart :option="option" autoresize />
  </ChartCard>
</template>
