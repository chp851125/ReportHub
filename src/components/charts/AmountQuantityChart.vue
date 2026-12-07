<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import '../../charts/echarts-setup'
import { buildAmountQuantityOption } from '../../charts/buildAmountQuantityOption'
import { useFilters } from '../../composables/useFilters'
import { scatterByCategory } from '../../utils/aggregate'
import ChartCard from '../ChartCard.vue'

defineProps<{ loading?: boolean }>()

const { filteredOrders } = useFilters()

const data = computed(() => scatterByCategory(filteredOrders.value))
const isEmpty = computed(() => data.value.every((g) => g.points.length === 0))
const option = computed(() => buildAmountQuantityOption(data.value))
</script>

<template>
  <ChartCard title="訂單金額 vs 數量" :loading="loading" :empty="isEmpty">
    <VChart :option="option" autoresize />
  </ChartCard>
</template>
