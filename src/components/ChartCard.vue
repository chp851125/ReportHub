<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    loading?: boolean
    empty?: boolean
    emptyText?: string
    /** 圖表區固定高度（px） */
    height?: number
  }>(),
  { loading: false, empty: false, emptyText: '沒有符合條件的資料', height: 320 },
)
</script>

<template>
  <el-card shadow="never" class="chart-card">
    <template #header>
      <span class="chart-title">{{ title }}</span>
    </template>
    <div v-loading="loading" class="chart-body" :style="{ height: `${height}px` }">
      <el-empty v-if="empty" :description="emptyText" />
      <slot v-else />
    </div>
  </el-card>
</template>

<style scoped>
.chart-title {
  font-weight: bold;
}

.chart-body {
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart-body > :deep(.echarts) {
  width: 100%;
  height: 100%;
}
</style>
