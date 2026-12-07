<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import '../../charts/echarts-setup'
import { buildCategoryProductOption } from '../../charts/buildCategoryProductOption'
import { useFilters } from '../../composables/useFilters'
import { revenueByCategoryProduct } from '../../utils/aggregate'
import ChartCard from '../ChartCard.vue'

defineProps<{ loading?: boolean }>()

const { filteredOrders } = useFilters()

const data = computed(() => revenueByCategoryProduct(filteredOrders.value))
const isEmpty = computed(() => data.value.length === 0)
const option = computed(() => buildCategoryProductOption(data.value))
</script>

<template>
  <ChartCard title="類別→產品營收" :loading="loading" :empty="isEmpty">
    <VChart :option="option" autoresize />
  </ChartCard>
</template>
