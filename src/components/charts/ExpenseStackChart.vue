<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import '../../charts/echarts-setup'
import { buildExpenseStackOption } from '../../charts/buildExpenseStackOption'
import { usePnl } from '../../composables/usePnl'
import { useFilters } from '../../composables/useFilters'
import { expensesByMonthType } from '../../utils/finance'
import ChartCard from '../ChartCard.vue'

defineProps<{ loading?: boolean }>()

const { slices } = usePnl()
const { filters } = useFilters()

const data = computed(() => expensesByMonthType(slices.value, filters.value))
const isEmpty = computed(() => slices.value.length === 0)
const option = computed(() => buildExpenseStackOption(data.value))
</script>

<template>
  <ChartCard title="月度營運費用（依類型）" :loading="loading" :empty="isEmpty">
    <VChart :option="option" autoresize />
  </ChartCard>
</template>
