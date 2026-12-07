<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import '../../charts/echarts-setup'
import { buildSalesRepReturnOption } from '../../charts/buildSalesRepReturnOption'
import { useSalesReps } from '../../composables/useSalesReps'
import ChartCard from '../ChartCard.vue'

defineProps<{ loading?: boolean }>()

const { rows } = useSalesReps()
const isEmpty = computed(() => rows.value.length === 0)
const option = computed(() => buildSalesRepReturnOption(rows.value))
</script>

<template>
  <ChartCard title="業務員退貨率" :loading="loading" :empty="isEmpty">
    <VChart :option="option" autoresize />
  </ChartCard>
</template>
