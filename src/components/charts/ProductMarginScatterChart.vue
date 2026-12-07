<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import '../../charts/echarts-setup'
import { buildProductMarginScatterOption } from '../../charts/buildProductMarginScatterOption'
import { useProfit } from '../../composables/useProfit'
import { productProfit } from '../../utils/finance'
import ChartCard from '../ChartCard.vue'

defineProps<{ loading?: boolean }>()

const { rows } = useProfit()
const products = computed(() => productProfit(rows.value))
const isEmpty = computed(() => products.value.length === 0)
const option = computed(() => buildProductMarginScatterOption(products.value))
</script>

<template>
  <ChartCard title="產品營收 vs 毛利率（點大小＝銷量）" :loading="loading" :empty="isEmpty" :height="420">
    <VChart :option="option" autoresize />
  </ChartCard>
</template>
