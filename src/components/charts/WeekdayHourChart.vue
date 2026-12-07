<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import '../../charts/echarts-setup'
import { buildWeekdayHourOption } from '../../charts/buildWeekdayHourOption'
import { useFilters } from '../../composables/useFilters'
import { orderCountByWeekdayHour } from '../../utils/aggregate'
import ChartCard from '../ChartCard.vue'

defineProps<{ loading?: boolean }>()

const { filteredOrders } = useFilters()

const data = computed(() => orderCountByWeekdayHour(filteredOrders.value))
const isEmpty = computed(() => data.value.max === 0)
const option = computed(() => buildWeekdayHourOption(data.value.cells, data.value.max))
</script>

<template>
  <ChartCard title="星期×小時訂單數" :loading="loading" :empty="isEmpty">
    <VChart :option="option" autoresize />
  </ChartCard>
</template>
