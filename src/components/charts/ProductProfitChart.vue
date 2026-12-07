<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import '../../charts/echarts-setup'
import { buildProductProfitOption } from '../../charts/buildProductProfitOption'
import { useProfit } from '../../composables/useProfit'
import { productProfit } from '../../utils/finance'
import ChartCard from '../ChartCard.vue'

defineProps<{ loading?: boolean }>()

const { rows } = useProfit()
const products = computed(() => productProfit(rows.value))
const isEmpty = computed(() => products.value.length === 0)
const option = computed(() => buildProductProfitOption(products.value))
</script>

<template>
  <ChartCard title="產品毛利排行" :loading="loading" :empty="isEmpty" :height="420">
    <VChart :option="option" autoresize />
  </ChartCard>
</template>
