<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import '../../charts/echarts-setup'
import { buildCostStructureOption } from '../../charts/buildCostStructureOption'
import { useProfit } from '../../composables/useProfit'
import { costStructure } from '../../utils/finance'
import ChartCard from '../ChartCard.vue'

defineProps<{ loading?: boolean }>()

const { rows } = useProfit()
const points = computed(() => costStructure(rows.value))
const isEmpty = computed(() => rows.value.length === 0)
const option = computed(() => buildCostStructureOption(points.value))
</script>

<template>
  <ChartCard title="成本結構" :loading="loading" :empty="isEmpty">
    <VChart :option="option" autoresize />
  </ChartCard>
</template>
