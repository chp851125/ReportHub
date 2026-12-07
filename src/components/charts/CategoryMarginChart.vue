<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import '../../charts/echarts-setup'
import { buildCategoryMarginOption } from '../../charts/buildCategoryMarginOption'
import { useProfit } from '../../composables/useProfit'
import { marginByCategory } from '../../utils/finance'
import ChartCard from '../ChartCard.vue'

defineProps<{ loading?: boolean }>()

const { rows } = useProfit()
const points = computed(() => marginByCategory(rows.value))
const isEmpty = computed(() => rows.value.length === 0)
const option = computed(() => buildCategoryMarginOption(points.value))
</script>

<template>
  <ChartCard title="類別毛利率" :loading="loading" :empty="isEmpty">
    <VChart :option="option" autoresize />
  </ChartCard>
</template>
